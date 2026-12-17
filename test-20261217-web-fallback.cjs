// 2026-12-17 使用者：「先讓 API 理解問題，站內沒有答案就去找網路答案再回覆民眾」
// 法條擬答沒過 → Claude 搜尋 gov.tw；只採用 gov.tw 來源、電話只能是總機、NO_BASIS 不顯示。不連網。
const assert=require('node:assert/strict');
const zlib=require('zlib');
(async()=>{
 const W=(await import('./worker/unanswered-relay.js')).default;
 const ORIGIN='https://t8661360-jpg.github.io';
 const STAT=zlib.gzipSync(JSON.stringify({laws:{人民團體法:{name:'人民團體法',articles:{27:'人民團體之理事、監事應親自出席會議。'}}}}));
 let replies=[],calls=[];
 global.fetch=async(url,init)=>{url=String(url);
  if(url.includes('statutes.json.gz'))return new Response(STAT);
  if(url.includes('keyword-questions.json'))return new Response(JSON.stringify({questions:[]}));
  if(url.includes('api.anthropic.com')){calls.push(JSON.parse(init.body));const n=replies.shift();if(typeof n==='number')return new Response('{}',{status:n});return new Response(JSON.stringify(n));}
  throw new Error('unexpected '+url)};
 const T=t=>({content:[{type:'text',text:t}]});
 const WEB=(t,urls)=>({content:[{type:'server_tool_use'},{type:'web_search_tool_result'},{type:'text',text:t,citations:urls.map(u=>({type:'web_search_result_location',url:u,title:'來源'}))}]});
 const call=async(q,env={})=>{const r=await W.fetch(new Request('https://w.dev/route',{method:'POST',headers:{Origin:ORIGIN,'Content-Type':'application/json'},body:JSON.stringify({q,phase:'answer'})}),{ANTHROPIC_API_KEY:'k',...env});return r.json()};
 const Q='社區活動中心可以租給別人辦喜宴嗎';
 // 法條擬答 NO_BASIS → 改查政府網站
 replies=[WEB('活動中心要依管理單位訂的使用管理規定辦理，請先洽管理單位。',['https://www.pthg.gov.tw/a.html','https://evil.example.com/x'])];
 let j=await call(Q);
 assert.equal(j.answer.web,true);assert.equal(j.answer.saved,false);
 assert.deepEqual(j.answer.sources.map(s=>s.url),['https://www.pthg.gov.tw/a.html']);
 const w=calls[calls.length-1];assert.equal(w.tools[0].type,'web_search_20250305');assert.deepEqual(w.tools[0].allowed_domains,['gov.tw']);
 // 沒有 gov.tw 來源、NO_BASIS、非總機電話 → 不顯示
 for(const bad of [WEB('有答案但來源不對的長一點的說明文字。',['https://example.com/a']),WEB('NO_BASIS',['https://www.pthg.gov.tw/a']),WEB('請打 08-7654321 問承辦人員比較清楚喔。',['https://www.pthg.gov.tw/a'])]){
  replies=[bad];j=await call(Q);assert.equal(j.answer,null);}
 // 總機可以
 replies=[WEB('依管理規定辦理，請洽縣府總機 08-7320415 轉社會處。',['https://www.pthg.gov.tw/a'])];j=await call(Q);assert.equal(j.answer.web,true);
 // API 錯誤 → 維持難倒
 replies=[529];j=await call(Q);assert.equal(j.answer,null);
 // WEB_SEARCH=off、稅務 → 不搜尋
 let n=calls.length;j=await call(Q,{WEB_SEARCH:'off'});assert.equal(j.answer,null);assert.equal(calls.length,n);
 n=calls.length;j=await call('協會要怎麼報稅才免稅');assert.equal(j.answer,null);assert.equal(calls.length,n);
 // 每日上限
 const m=new Map(),KV={get:async k=>m.get(k)??null,put:async(k,v)=>m.set(k,v)};
 replies=[WEB('依管理規定辦理，請先洽管理單位確認。',['https://www.pthg.gov.tw/a'])];await call(Q,{RATE:KV,WEB_DAILY:'1'});
 n=calls.length;j=await call('社區活動中心可以收場地費嗎',{RATE:KV,WEB_DAILY:'1'});assert.equal(j.answer,null);assert.equal(calls.length,n);
 // 法條有檢索到但擬答 NO_BASIS → 再查政府網站
 replies=[T('NO_BASIS'),WEB('理事、監事要親自出席，詳細請看縣府說明頁面。',['https://www.pthg.gov.tw/b'])];j=await call('理事出席會議可以視訊嗎');
 assert.equal(j.answer.web,true);assert.equal(calls[calls.length-2].tools,undefined);
 console.log('政府網站備援：來源限 gov.tw、電話限總機、上限與關閉都正確');
})().catch(e=>{console.error(e);process.exit(1)});
