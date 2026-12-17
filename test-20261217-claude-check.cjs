// 2026-12-17 使用者：「恢復由 Claude API 先檢視及理解所有問題及把關」→ Worker /check 由 Claude 判斷答案有沒有對題。不連網。
const assert=require('node:assert/strict');
(async()=>{
 const W=(await import('./worker/unanswered-relay.js')).default;
 const ORIGIN='https://t8661360-jpg.github.io',BANK=['會員可以除名嗎','理事長可以連任幾次','協會的會計年度和決算期間怎麼算？'];
 let replies=[],calls=[];
 global.fetch=async(url,init)=>{url=String(url);
  if(url.includes('keyword-questions.json'))return new Response(JSON.stringify({questions:BANK}));
  if(url.includes('api.anthropic.com')){calls.push(JSON.parse(init.body));const n=replies.shift();if(typeof n==='number')return new Response('{}',{status:n});return new Response(JSON.stringify({content:[{type:'text',text:n}]}));}
  throw new Error('unexpected '+url)};
 const call=async(b,env={},origin=ORIGIN)=>{const r=await W.fetch(new Request('https://w.dev/check',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(b)}),{ANTHROPIC_API_KEY:'k',...env});return {status:r.status,j:await r.json().catch(()=>null)}};
 const B={q:'115年12月開大會決算要做哪一年',t:'財務報表怎麼填',s:'社會團體的會計報告包含…'};
 replies=['{"ok":true,"pick":0,"near":[]}'];let r=await call({cq:B.q,t:B.t,s:B.s});assert.deepEqual([r.j.ok,r.j.verdict,r.j.by],[true,'ok','claude']);
 const c=calls[0];assert.ok(c.system[1].text.includes('3. 協會的會計年度和決算期間怎麼算？')&&c.system[1].cache_control);assert.match(c.messages[0].content,/^<q>115年12月開大會/);
 replies=['{"ok":false,"pick":3,"near":[3,1,99]}'];r=await call(B);assert.equal(r.j.verdict,'swap');assert.equal(r.j.pick,'協會的會計年度和決算期間怎麼算？');assert.deepEqual(r.j.top.map(x=>x.q),['協會的會計年度和決算期間怎麼算？','會員可以除名嗎']);
 replies=['{"ok":false,"pick":0,"near":[2]}'];r=await call(B);assert.deepEqual([r.j.verdict,r.j.pick],['none','']);
 for(const bad of ['亂講',529]){replies=[bad];r=await call(B);assert.equal(r.j.ok,false);}
 const n=calls.length;
 r=await call(B,{ANTHROPIC_API_KEY:''});assert.equal(r.j.why,'off');
 r=await call(B,{},'https://evil.example');assert.equal(r.status,403);
 r=await call({q:'短',t:'x'});assert.equal(r.status,400);
 assert.equal(calls.length,n);
 const m=new Map(),KV={get:async k=>m.get(k)??null,put:async(k,v)=>m.set(k,v)};
 replies=['{"ok":true}'];await call(B,{RATE:KV,CHECK_DAILY:'1'});r=await call(B,{RATE:KV,CHECK_DAILY:'1'});assert.equal(r.j.why,'cap');assert.equal(calls.length,n+1);
 console.log('Claude 把關 /check：對題、換題、列選單、失敗退回、上限都正確');
})().catch(e=>{console.error(e);process.exit(1)});
