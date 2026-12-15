// 把「需要驗證的問題」交給 AI 初審，再由本程式自動核對（法條存在、引文逐字、數字一致）。
// 2026-12-15 起：Claude 優先，Gemini 只當備援（順序與呼叫上限都在 scripts/ai-provider.cjs）。
// AI 的結論只當草稿，不會寫進網站；通過核對的才標「可人工採用」，其餘一律「待人工」。
// 用法：ANTHROPIC_API_KEY=... node scripts/gpt-verify.cjs verify/queue.json [report.json]
// 測試：GPT_MOCK=verify/mock-replies.json node scripts/gpt-verify.cjs verify/queue.json
// 檔名沿用 gpt-verify.cjs（最早是給 GPT 用的），workflow 與舊紀錄都用這個檔名，不改名。
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const {createAI}=require('./ai-provider.cjs');
const ROOT=path.join(__dirname,'..');
const laws=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'data/statutes.json.gz')))).laws;
const byName={};for(const [k,v] of Object.entries(laws))byName[v.name]={pcode:k,articles:v.articles};
const norm=s=>String(s||'').normalize('NFKC').replace(/\s+/g,'');
const CNN=/(?:百分之)?[一二三四五六七八九十]+(?:分之[一二三四五六七八九十]+)?|\d+/g;
const artNo=a=>String(a).normalize('NFKC').replace(/^第/,'').replace(/條$/,'').replace(/之/,'-').trim();
function artText(law,art){const L=byName[law];if(!L)return null;const a=L.articles[artNo(art)];return a==null?null:String(a);}

const SYS='你是台灣人民團體法規審查助手。只能依「提供的法條原文」回答，原文沒有寫的就說「法規無明文」，不得臆測，不得引用函釋、新聞或你記得的其他資料，也不得代替縣府、國稅局等機關表示意見。回覆必須是 JSON：{"conclusion":"一至三句結論","cites":[{"law":"法規全名","article":"條號","quote":"自原文逐字摘錄的一段"}],"confidence":"high|medium|low","gaps":"原文不足之處或需承辦確認的事"}。';
// Claude 用這份格式保證回覆一定是合法 JSON；Gemini 用 responseMimeType
const REPLY_SCHEMA={type:'object',properties:{
 conclusion:{type:'string',description:'一至三句結論'},
 cites:{type:'array',items:{type:'object',properties:{law:{type:'string',description:'法規全名'},article:{type:'string',description:'條號'},quote:{type:'string',description:'自原文逐字摘錄的一段'}},required:['law','article','quote'],additionalProperties:false}},
 confidence:{type:'string',enum:['high','medium','low']},
 gaps:{type:'string',description:'原文不足之處或需承辦確認的事'}
},required:['conclusion','cites','confidence','gaps'],additionalProperties:false};

function contextOf(it){return (it.statutes||[]).map(s=>{const t=artText(s.law,s.article);return t==null?`【${s.law}第${s.article}條：資料庫查無】`:`【${s.law}第${s.article}條】\n${t}`;}).join('\n\n')||'（未提供，請說明法規無明文）';}
function userPrompt(it,ctx){return '問題：'+it.question+(it.claim?'\n待驗證的現行說法：'+it.claim:'')+'\n\n可用法條原文：\n'+ctx;}

function check(item,reply){
 const prob=[];if(!reply)return{status:'待人工',problems:['沒有取得回覆']};
 const cites=Array.isArray(reply.cites)?reply.cites:[];
 if(!cites.length)prob.push('沒有引用任何法條');
 const given=new Set((item.statutes||[]).map(s=>s.law+'|'+artNo(s.article)));
 let citedText='';
 for(const c of cites){
  const t=artText(c.law,c.article);
  if(t==null){prob.push(`查無此條：${c.law}第${c.article}條`);continue;}
  citedText+=t;
  if(!given.has(c.law+'|'+artNo(c.article)))prob.push(`引用了未提供的條文：${c.law}第${c.article}條（已核對存在，仍需人工看是否相關）`);
  if(c.quote&&!norm(t).includes(norm(c.quote)))prob.push(`引文不是原文逐字：${c.law}第${c.article}條「${String(c.quote).slice(0,24)}…」`);
 }
 const ct=norm(citedText);
 for(const m of norm(reply.conclusion).match(CNN)||[]){if(!ct.includes(m)&&!/^\d{1,2}$/.test(m)&&m!=='一')prob.push(`結論中的「${m}」不在所引條文內`);}
 if(item.mustInclude)for(const w of item.mustInclude)if(!norm(reply.conclusion).includes(norm(w)))prob.push(`結論缺少關鍵詞：${w}`);
 if(String(reply.confidence||'').toLowerCase()==='low')prob.push('AI 自評信心低');
 const hard=prob.some(p=>/查無此條|不是原文逐字|沒有引用|不在所引條文|缺少關鍵詞/.test(p));
 return{status:hard?'待人工':(prob.length?'可人工採用（有提醒）':'可人工採用'),problems:prob};
}

// 逐題初審。ai＝createAI() 的回傳；mock＝{題目id:回覆}（有 mock 就不呼叫任何 API）
async function review(items,{ai,mock,log=console.log}={}){
 const report=[];let fatal='';
 for(const it of items){
  let reply=null,err=null,meta={};
  if(mock)reply=mock[it.id]||null;
  else if(fatal)err='前面已停止：'+fatal;
  else{
   try{const r=await ai.ask({system:SYS,user:userPrompt(it,contextOf(it)),json:true,schema:REPLY_SCHEMA});
    reply=r.data;if(reply&&typeof reply==='object'){reply._model=r.model;reply._provider=r.provider;}
    meta={provider:r.provider,model:r.model,fellBackFrom:r.tried.length?r.tried.map(t=>t.provider+'：'+t.error).join('；'):undefined};
   }catch(e){err=e.message;if(e.fatal)fatal=e.message;}
  }
  const v=err?{status:'待人工',problems:['呼叫失敗：'+err]}:check(it,reply);
  report.push({id:it.id,question:it.question,provider:meta.provider||null,model:meta.model||null,...(meta.fellBackFrom?{fellBackFrom:meta.fellBackFrom}:{}),gpt:reply,...v});
  log(`[${v.status}] ${it.id} ${it.question}${meta.provider?'（'+meta.provider+(meta.fellBackFrom?'，備援':'')+'）':''}${v.problems.length?'\n   - '+v.problems.join('\n   - '):''}`);
 }
 return{report,fatal};
}

async function main(){
 const args=process.argv.slice(2).filter(a=>!a.startsWith('--'));const BRIEF=process.argv.includes('--brief');
 const [inFile,outFile='verify/report.json']=args;
 if(!inFile){console.error('用法：node scripts/gpt-verify.cjs <queue.json> [report.json]');process.exit(2);}
 const items=JSON.parse(fs.readFileSync(inFile));
 if(BRIEF){ // 沒有 API 時：產生可直接貼給 ChatGPT 的題單；把回覆存成 {題目id:回覆JSON} 後用 GPT_MOCK=回覆檔 重跑核對
  let md='# 請 ChatGPT 初審（貼整份）\n\n規則：只能依下方「法條原文」回答；原文沒寫就說「法規無明文」，不得臆測。每題回覆一個 JSON 物件：{"conclusion":"一至三句結論","cites":[{"law":"法規全名","article":"條號","quote":"自原文逐字摘錄"}],"confidence":"high|medium|low","gaps":"原文不足或需承辦確認之處"}。最後把所有題目合成一個 JSON：{"題目id": 該題物件, ...}，用程式碼區塊輸出。\n\n';
  for(const it of items)md+=`---\n## 題目id：${it.id}\n問題：${it.question}\n`+(it.claim?`待驗證的現行說法：${it.claim}\n`:'')+`\n可用法條原文：\n${contextOf(it)}\n\n`;
  fs.writeFileSync('verify/brief.md',md);console.log('已產生 verify/brief.md');return;}
 const mock=process.env.GPT_MOCK?JSON.parse(fs.readFileSync(process.env.GPT_MOCK)):null;
 const ai=mock?null:createAI();
 if(ai)console.log('AI 順序：'+ai.order.join(' → ')+(ai.explicit?'（明確指定）':'（預設：Claude 優先；備援方式 '+ai.fallback+'）'));
 const {report,fatal}=await review(items,{ai,mock});
 fs.writeFileSync(outFile,JSON.stringify(report,null,1));
 const sum=ai?ai.summary():'使用預先存好的回覆（沒有呼叫任何 API）';
 console.log('\n報告已寫入',outFile);console.log(sum);
 const ok=report.filter(r=>r.gpt).length;
 if(process.env.GITHUB_STEP_SUMMARY){
  const rows=report.map(r=>`| ${r.id} | ${r.provider||'—'} | ${r.status} |`).join('\n');
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,`## AI 初審\n\n- ${sum}\n- 取得回覆 ${ok}／${report.length} 題\n${fatal?'- **已停止：'+fatal+'**\n':''}\n| 題目 | 回覆來源 | 自動核對 |\n|---|---|---|\n${rows}\n`);
 }
 // 讓沒有登入的人也能從檢查結果的註記看到摘要（不含任何金鑰）
 if(process.env.GITHUB_ACTIONS==='true')console.log(`::${fatal?'error':'notice'} title=AI 初審::${(fatal?'已停止：'+fatal+'｜':'')+sum}｜取得回覆 ${ok}／${report.length} 題`.replace(/\n/g,' '));
 console.log('REPORT_JSON_BEGIN');console.log(JSON.stringify(report));console.log('REPORT_JSON_END');
 if(fatal){console.error('\n已停止：'+fatal);process.exitCode=1;}
}

module.exports={check,review,contextOf,userPrompt,SYS,REPLY_SCHEMA};
if(require.main===module)main().catch(e=>{console.error(e&&e.message||e);process.exit(1);});
