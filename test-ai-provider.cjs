// 外部 AI 呼叫順序：Claude 優先，Gemini 只當備援（使用者 2026-12-15 指示：減少 Gemini API 的呼叫）。
// 全部用模擬的 API 回應，不連網、不需要任何金鑰。
const assert=require('node:assert/strict');
const fs=require('node:fs'),zlib=require('node:zlib');
const {createAI,resolveOrder}=require('./scripts/ai-provider.cjs');
const V=require('./scripts/gpt-verify.cjs');

const CK='sk-ant-test-CLAUDEKEY-000111',GK='AIza-test-GEMINIKEY-222333';
const res=(status,body,headers={})=>({ok:status>=200&&status<300,status,headers:{get:k=>headers[String(k).toLowerCase()]??null},json:async()=>body,text:async()=>JSON.stringify(body)});
const claudeOK=(text,extra={})=>res(200,{model:'claude-haiku-5-5',stop_reason:'end_turn',content:[{type:'thinking',thinking:'（思考）'},{type:'text',text}],usage:{input_tokens:900,output_tokens:300},...extra});
const geminiOK=text=>res(200,{candidates:[{content:{parts:[{text:'（思考）',thought:true},{text}]}}]});
const geminiDaily=()=>res(429,{error:{message:'You exceeded your current quota, please check your plan and billing details.',details:[{quotaId:'GenerateRequestsPerDayPerProjectPerModel-FreeTier'}]}});
// script(call) 回傳模擬回應；call＝{provider,url,model,headers,body}
function harness(env,script,opts={}){
 const calls=[],sleeps=[];
 const fetch=async(url,init)=>{
  const provider=/anthropic\.com/.test(url)?'claude':/generativelanguage/.test(url)?'gemini':'openai';
  const body=JSON.parse(init.body);
  const call={provider,url,headers:init.headers,body,model:provider==='gemini'?(/v1beta\/(.+):generateContent/.exec(url)||[])[1]:body.model,n:calls.filter(c=>c.provider===provider).length+1};
  calls.push(call);
  const r=await script(call);
  if(r instanceof Error)throw r;
  return r;
 };
 const ai=createAI({env,fetch,sleep:async ms=>{sleeps.push(ms);},log:()=>{},now:()=>0,...opts});
 const count=p=>calls.filter(c=>c.provider===p).length;
 return{ai,calls,sleeps,count};
}
const both={ANTHROPIC_API_KEY:CK,GEMINI_API_KEY:GK};
const fails=async(p,re)=>{let e=null;try{await p;}catch(x){e=x;}assert.ok(e,'應該要失敗');if(re)assert.match(e.message,re);return e;};

(async()=>{
 // 1. 預設順序：Claude 在前；只有明確指定才改
 assert.deepEqual(resolveOrder(both).order,['claude','gemini']);
 assert.deepEqual(resolveOrder({GEMINI_API_KEY:GK}).order,['claude','gemini'],'只有 Gemini 金鑰時，順序仍是 Claude 在前（由 ask 提醒要先設定 Claude）');
 assert.equal(resolveOrder(both).fallback,'auto');
 assert.deepEqual(resolveOrder({...both,AI_FALLBACK:'no'}).order,['claude']);
 assert.equal(resolveOrder({...both,AI_FALLBACK:'always'}).fallback,'always');
 assert.deepEqual(resolveOrder({...both,PROVIDER:'gemini'}).order,['gemini']);
 assert.deepEqual(resolveOrder({...both,PROVIDER:'anthropic, gemini'}).order,['claude','gemini']);
 assert.deepEqual(resolveOrder({OPENAI_API_KEY:'sk-x'}).order,['openai'],'舊的 gpt-verify 流程維持原樣');
 assert.deepEqual(resolveOrder({}).order,['claude','gemini']);

 // 2. Claude 有回覆 → 完全不呼叫 Gemini；請求格式正確
 {const h=harness(both,c=>c.provider==='claude'?claudeOK('{"a":1}'):geminiOK('{"a":2}'));
  const r=await h.ai.ask({system:'S',user:'U',json:true,schema:{type:'object'},temperature:0});
  assert.equal(r.provider,'claude');assert.deepEqual(r.data,{a:1});assert.equal(h.count('gemini'),0);assert.equal(h.count('claude'),1);
  const c=h.calls[0];
  assert.equal(c.url,'https://api.anthropic.com/v1/messages');
  assert.equal(c.headers['x-api-key'],CK);assert.equal(c.headers['anthropic-version'],'2023-06-01');
  assert.equal(c.body.model,'claude-haiku-5-5');assert.equal(c.body.system,'S');
  assert.deepEqual(c.body.messages,[{role:'user',content:'U'}]);
  assert.ok(!('temperature' in c.body),'不對 Claude 送 temperature');
  assert.deepEqual(c.body.output_config,{format:{type:'json_schema',schema:{type:'object'}}});
  assert.ok(c.body.max_tokens>=4096,'思考也算在 max_tokens 內，上限要給夠');
  assert.match(h.ai.summary(),/Claude 回覆 1 題（呼叫 1 次）｜Gemini 回覆 0 題（呼叫 0 次）/);
  assert.deepEqual(h.ai.stats().claude.usage,{input:900,output:300});}

 // 3. Claude 暫時過載（529）→ 重試後成功，仍然不呼叫 Gemini
 {const h=harness(both,c=>c.provider==='claude'?(c.n<3?res(529,{error:{message:'Overloaded'}}):claudeOK('好')):geminiOK('不該被呼叫'));
  const r=await h.ai.ask({user:'U'});
  assert.equal(r.provider,'claude');assert.equal(r.text,'好');assert.equal(h.count('claude'),3);assert.equal(h.count('gemini'),0);}

 // 4. Claude 已設定好但這一題一直失敗 → 這一題才問 Gemini；下一題還是先問 Claude
 {let bad=true;const h=harness(both,c=>c.provider==='claude'?(bad?res(500,{error:{message:'x'}}):claudeOK('C')):geminiOK('G'));
  const r1=await h.ai.ask({user:'U1'});
  assert.equal(r1.provider,'gemini');assert.equal(r1.text,'G');assert.equal(r1.tried.length,1);assert.equal(r1.tried[0].provider,'claude');
  assert.equal(h.count('gemini'),1);
  bad=false;const r2=await h.ai.ask({user:'U2'});
  assert.equal(r2.provider,'claude');assert.equal(h.count('gemini'),1,'Claude 恢復後不再呼叫 Gemini');}

 // 5. 還沒設定 Claude 金鑰（預設 auto）→ 直接停，Gemini 一次都不呼叫
 {const h=harness({GEMINI_API_KEY:GK},()=>geminiOK('G'));
  const e=await fails(h.ai.ask({user:'U'}),/尚未設定 Claude/);
  assert.equal(e.fatal,true);assert.match(e.message,/不會改用 Gemini/);assert.equal(h.calls.length,0);
  await fails(h.ai.ask({user:'U'}),/尚未設定 Claude/);assert.equal(h.calls.length,0);}

 // 6. Claude 金鑰無效（401）→ 當成「還沒設定好」：停下來，不改用 Gemini，之後也不再打 Claude
 {const h=harness(both,c=>c.provider==='claude'?res(401,{error:{type:'authentication_error',message:'invalid x-api-key'}}):geminiOK('G'));
  const e=await fails(h.ai.ask({user:'U'}),/金鑰無效/);assert.equal(e.fatal,true);
  await fails(h.ai.ask({user:'U'}),/金鑰無效/);
  assert.equal(h.count('claude'),1);assert.equal(h.count('gemini'),0);}

 // 7. 明確指定 AI_FALLBACK=always：Claude 沒設定也用 Gemini，但每次執行最多 12 次
 {const h=harness({GEMINI_API_KEY:GK,AI_FALLBACK:'always'},()=>geminiOK('G'));
  for(let i=0;i<12;i++)assert.equal((await h.ai.ask({user:'U'+i})).provider,'gemini');
  const e=await fails(h.ai.ask({user:'U13'}),/呼叫上限（12 次）/);
  assert.equal(h.count('gemini'),12);assert.equal(h.count('claude'),0);
  await fails(h.ai.ask({user:'U14'}));assert.equal(h.count('gemini'),12,'到上限後不再呼叫');
  assert.ok(e);}

 // 8. Claude 額度或花費上限已到 → 不是設定問題：改用 Gemini 備援，之後不再打 Claude
 {const h=harness(both,c=>c.provider==='claude'?res(400,{error:{type:'invalid_request_error',message:'Your credit balance is too low to access the Anthropic API.'}}):geminiOK('G'));
  assert.equal((await h.ai.ask({user:'U1'})).provider,'gemini');
  assert.equal((await h.ai.ask({user:'U2'})).provider,'gemini');
  assert.equal(h.count('claude'),1);assert.equal(h.count('gemini'),2);
  assert.match(h.ai.stats().claude.off,/額度或花費上限/);}

 // 9. Gemini 回報今日額度用完 → 每個模型只問一次就放棄，之後整次執行都不再呼叫 Gemini
 {const h=harness(both,c=>c.provider==='claude'?res(500,{error:{message:'x'}}):geminiDaily());
  await fails(h.ai.ask({user:'U1'}),/沒有取得 AI 回覆/);
  const n=h.count('gemini');assert.equal(n,3,'三個候選模型各一次');
  assert.equal(new Set(h.calls.filter(c=>c.provider==='gemini').map(c=>c.model)).size,3);
  await fails(h.ai.ask({user:'U2'}));assert.equal(h.count('gemini'),n,'額度用完後不再呼叫 Gemini');
  assert.match(h.ai.stats().gemini.off,/不再呼叫/);}

 // 10. Gemini 一直過載 → 每題最多 3 次
 {const h=harness(both,c=>c.provider==='claude'?res(503,{error:{message:'x'}}):res(503,{error:{message:'overloaded'}}));
  await fails(h.ai.ask({user:'U1'}));assert.equal(h.count('gemini'),3);}

 // 11. AI_FALLBACK=no → 只用 Claude
 {const h=harness({...both,AI_FALLBACK:'no'},c=>c.provider==='claude'?res(500,{error:{message:'x'}}):geminiOK('G'));
  await fails(h.ai.ask({user:'U'}));assert.equal(h.count('gemini'),0);}

 // 12. 明確指定 PROVIDER=gemini → 只用 Gemini、沒有每次執行上限；確定能用的模型之後直接沿用
 {const h=harness({...both,PROVIDER:'gemini',GEMINI_MODEL:'models/custom-a'},c=>c.model==='models/custom-a'?res(404,{error:{message:'not found'}}):geminiOK('G'));
  assert.equal(h.ai.limits.geminiPerRun,Infinity);
  assert.equal((await h.ai.ask({user:'U1',temperature:0.9,json:false})).provider,'gemini');
  assert.equal(h.count('gemini'),2,'第一個模型 404，換下一個');
  await h.ai.ask({user:'U2'});assert.equal(h.count('gemini'),3,'第二題直接用上次成功的模型，只呼叫一次');
  assert.equal(h.count('claude'),0);
  const g=h.calls[1];assert.equal(g.headers['x-goog-api-key'],GK);assert.equal(g.body.generationConfig.temperature,0.9);}

 // 12b. Gemini 只是一時太頻繁（不是今日額度）→ 照它說的秒數等一次再問同一個模型；再不行就換模型，不一直重試
 {const perMin=sec=>res(429,{error:{message:'You exceeded your current quota',details:[{quotaId:'GenerateRequestsPerMinutePerProjectPerModel-FreeTier'},{retryDelay:sec+'s'}]}});
  const h=harness({...both,PROVIDER:'gemini'},c=>c.n===1?perMin(5):geminiOK('G'));
  assert.equal((await h.ai.ask({user:'U'})).provider,'gemini');assert.equal(h.count('gemini'),2);assert.deepEqual(h.sleeps,[5000]);
  assert.equal(h.calls[0].model,h.calls[1].model);
  const h2=harness({...both,PROVIDER:'gemini'},c=>c.model==='models/gemini-flash-latest'?perMin(90):geminiOK('G'));
  assert.equal((await h2.ai.ask({user:'U'})).model,'models/gemini-3.8-flash');assert.equal(h2.count('gemini'),3);
  assert.deepEqual(h2.sleeps,[40000],'最多等 40 秒');
  await h2.ai.ask({user:'U2'});assert.equal(h2.count('gemini'),4,'之後直接用能用的模型');}
 // 12c. Gemini 金鑰無效 → 停用，不再呼叫
 {const h=harness({...both,PROVIDER:'gemini'},()=>res(403,{error:{message:'PERMISSION_DENIED'}}));
  await fails(h.ai.ask({user:'U1'}),/金鑰無效/);await fails(h.ai.ask({user:'U2'}));assert.equal(h.count('gemini'),1);}
 // 12d. 備援呼叫 Gemini 時，兩次呼叫之間照設定間隔（免費額度每分鐘次數有限）
 {let t=1000;const h=harness({...both,AI_FALLBACK:'always',ANTHROPIC_API_KEY:''},()=>geminiOK('G'),{geminiGapMs:6500,now:()=>t});
  await h.ai.ask({user:'U1'});t+=2000;await h.ai.ask({user:'U2'});
  assert.deepEqual(h.sleeps,[4500]);}
 // 12e. Claude 模型名稱打錯（404）或沒有回答（refusal）
 {const h=harness({...both,CLAUDE_MODEL:'claude-typo'},c=>c.provider==='claude'?res(404,{error:{message:'model: claude-typo'}}):geminiOK('G'));
  const e=await fails(h.ai.ask({user:'U'}),/找不到 Claude 模型「claude-typo」/);assert.equal(e.fatal,true);assert.equal(h.count('gemini'),0);
  assert.equal(h.calls[0].body.model,'claude-typo');}
 {const h=harness(both,c=>c.provider==='claude'?claudeOK('',{stop_reason:'refusal'}):geminiOK('G'));
  const r=await h.ai.ask({user:'U'});assert.equal(r.provider,'gemini');assert.equal(h.count('claude'),1,'refusal 不重試');
  assert.equal((await h.ai.ask({user:'U2'})).provider,'gemini');assert.equal(h.count('claude'),2,'下一題仍先問 Claude');}

 // 12f. 沒有 GitHub 金鑰時改走 Cloudflare Worker 中繼（金鑰放在 Worker）
 {const DK='draft-key-test-778899';const env={CLAUDE_RELAY_URL:'https://relay.example.dev/',DRAFT_KEY:DK,GEMINI_API_KEY:GK};
  const h=harness(env,c=>c.provider==='openai'?claudeOK('經中繼'):geminiOK('G'));
  const r=await h.ai.ask({user:'U'});
  assert.equal(r.text,'經中繼');assert.equal(h.calls[0].url,'https://relay.example.dev/claude');
  assert.equal(h.calls[0].headers['x-draft-key'],DK);assert.ok(!('x-api-key' in h.calls[0].headers));assert.equal(h.count('gemini'),0);
  // 舊版 Worker 沒有 /claude（回 403）→ 當成還沒設定好：停下來，不改用 Gemini
  const h2=harness(env,c=>c.provider==='openai'?res(403,'forbidden'):geminiOK('G'));
  const e=await fails(h2.ai.ask({user:'U'}),/中繼無法使用（403）/);assert.equal(e.fatal,true);assert.equal(h2.count('gemini'),0);
  assert.ok(!e.message.includes(DK));
  const h3=harness(env,c=>c.provider==='openai'?res(503,{type:'error',error:{type:'relay_not_configured',message:'relay has no ANTHROPIC_API_KEY'}}):geminiOK('G'));
  await fails(h3.ai.ask({user:'U'}),/中繼無法使用/);assert.equal(h3.count('openai'),1,'不重試');
  // 有直接的金鑰時優先直接呼叫
  const h4=harness({...env,ANTHROPIC_API_KEY:CK},()=>claudeOK('直接'));await h4.ai.ask({user:'U'});
  assert.equal(h4.calls[0].url,'https://api.anthropic.com/v1/messages');}

 // 13. Claude 不接受指定輸出格式 → 自動改用一般輸出重試一次，之後不再帶
 {const h=harness(both,c=>c.body.output_config?res(400,{error:{message:'output_config.format: json_schema is not supported'}}):claudeOK('```json\n{"ok":true}\n```'));
  const r=await h.ai.ask({user:'U',json:true,schema:{type:'object'}});
  assert.deepEqual(r.data,{ok:true});assert.equal(h.count('claude'),2);
  await h.ai.ask({user:'U',json:true,schema:{type:'object'}});assert.equal(h.count('claude'),3);
  assert.ok(!h.calls[2].body.output_config);}

 // 14. 任何訊息都不能出現金鑰
 {const h=harness({...both,AI_FALLBACK:'always'},c=>c.provider==='claude'?res(418,{error:{message:'bad key '+CK}}):res(418,{error:{message:'bad key '+GK}}));
  const e=await fails(h.ai.ask({user:'U'}));
  const all=e.message+JSON.stringify(e.tried)+h.ai.summary()+JSON.stringify(h.ai.stats());
  assert.ok(!all.includes(CK)&&!all.includes(GK),'訊息含金鑰');assert.match(e.message,/\*\*\*/);}

 // 15. 回覆被長度上限截斷 → 加大上限重試
 {const h=harness(both,c=>c.n===1?claudeOK('',{stop_reason:'max_tokens'}):claudeOK('完整'));
  const r=await h.ai.ask({user:'U',maxTokens:1000});
  assert.equal(r.text,'完整');assert.equal(h.calls[0].body.max_tokens,1000);assert.equal(h.calls[1].body.max_tokens,2000);}

 // 16. Claude 429：有 retry-after 就照等再試；沒有（多半是花費上限）確認兩次後停用，改備援
 {const h=harness(both,c=>c.provider==='claude'?(c.n===1?res(429,{error:{message:'rate'}},{'retry-after':'7'}):claudeOK('C')):geminiOK('G'));
  assert.equal((await h.ai.ask({user:'U'})).provider,'claude');assert.deepEqual(h.sleeps,[7000]);}
 {const h=harness(both,c=>c.provider==='claude'?res(429,{error:{message:'cap'}}):geminiOK('G'));
  assert.equal((await h.ai.ask({user:'U1'})).provider,'gemini');assert.equal(h.count('claude'),2);
  assert.equal((await h.ai.ask({user:'U2'})).provider,'gemini');assert.equal(h.count('claude'),2,'停用後不再打 Claude');}

 // 17. 初審流程：記錄每題是誰回覆的；Claude 沒設定好就整批停下來，不會一題一題改問 Gemini
 const laws=JSON.parse(zlib.gunzipSync(fs.readFileSync('data/statutes.json.gz'))).laws;
 const law=Object.values(laws).find(l=>l.name==='人民團體法');assert.ok(law,'法規庫要有人民團體法');
 const art=Object.keys(law.articles).find(k=>String(law.articles[k]).replace(/\s/g,'').length>=20);
 const quote=String(law.articles[art]).replace(/\s/g,'').slice(0,12);
 const items=[{id:'t1',question:'測試一',statutes:[{law:'人民團體法',article:art}]},{id:'t2',question:'測試二',statutes:[{law:'人民團體法',article:art}]}];
 const good=JSON.stringify({conclusion:'法規有明文。',cites:[{law:'人民團體法',article:art,quote}],confidence:'High',gaps:''});
 const badq=JSON.stringify({conclusion:'法規有明文。',cites:[{law:'人民團體法',article:art,quote:'這不是原文裡的句子'}],confidence:'high',gaps:''});
 {const h=harness(both,c=>c.provider==='claude'?claudeOK(c.body.messages[0].content.includes('測試一')?good:badq):geminiOK(good));
  const {report,fatal}=await V.review(items,{ai:h.ai,log:()=>{}});
  assert.equal(fatal,'');assert.equal(h.count('gemini'),0);
  assert.equal(report[0].provider,'claude');assert.equal(report[0].status,'可人工採用');assert.equal(report[0].gpt._provider,'claude');
  assert.equal(report[1].status,'待人工');assert.ok(report[1].problems.some(p=>/不是原文逐字/.test(p)));
  const c=h.calls[0];assert.equal(c.body.system,V.SYS);assert.ok(c.body.messages[0].content.includes(String(law.articles[art]).slice(0,10)),'把法條原文交給 AI');
  assert.deepEqual(c.body.output_config.format.schema,V.REPLY_SCHEMA);}
 {const h=harness({GEMINI_API_KEY:GK},()=>geminiOK(good));
  const {report,fatal}=await V.review(items,{ai:h.ai,log:()=>{}});
  assert.match(fatal,/尚未設定 Claude/);assert.equal(h.calls.length,0,'沒有任何 API 呼叫');
  assert.ok(report.every(r=>r.status==='待人工'&&r.gpt===null));assert.match(report[1].problems[0],/前面已停止/);}
 {const h=harness(both,c=>c.provider==='claude'?res(500,{error:{message:'x'}}):geminiOK(good));
  const {report}=await V.review(items.slice(0,1),{ai:h.ai,log:()=>{}});
  assert.equal(report[0].provider,'gemini');assert.match(report[0].fellBackFrom,/claude：/);assert.equal(report[0].status,'可人工採用');}
 // 預先存好的回覆（GPT_MOCK）不呼叫任何 API
 {const {report}=await V.review(items,{mock:{t1:JSON.parse(good)},log:()=>{}});
  assert.equal(report[0].status,'可人工採用');assert.equal(report[1].status,'待人工');}

 // 18. 自動流程設定：三個會用到外部 AI 的 workflow 都帶 Claude 金鑰，而且沒有把 Gemini 指定成唯一來源
 for(const f of ['gemini-verify.yml','judge-eval.yml','llm-eval.yml']){
  const y=fs.readFileSync('.github/workflows/'+f,'utf8');
  assert.ok(y.includes('ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}'),f+' 沒有帶 Claude 金鑰');
  assert.ok(!/PROVIDER:\s*gemini/.test(y),f+' 不可以把 Gemini 指定成唯一來源');
  assert.ok(!/echo[^\n]*\$\{?(ANTHROPIC|GEMINI)_API_KEY/.test(y),f+' 不可以印出金鑰');
 }
 for(const f of ['scripts/judge-eval.mjs','scripts/llm-rewrite-eval.mjs','scripts/gpt-verify.cjs']){
  const s=fs.readFileSync(f,'utf8');
  assert.ok(s.includes('ai-provider.cjs'),f+' 要走共用呼叫層');
  assert.ok(!s.includes('generativelanguage.googleapis.com'),f+' 不可以自己直接呼叫 Gemini');
 }
 console.log('AI 呼叫順序：Claude 優先、Gemini 只當備援且有上限（24 組檢查通過）');
})().catch(e=>{console.error(e);process.exit(1);});
