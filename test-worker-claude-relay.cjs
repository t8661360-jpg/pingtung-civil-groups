// Worker 的 /claude 中繼：需 X-Draft-Key、限 claude-* 模型、只轉送允許的欄位、回應原樣傳回。不連網（攔截 fetch）。
const assert=require('node:assert/strict');
(async()=>{
 const {default:W}=await import('./worker/unanswered-relay.js');
 const env={DRAFT_KEY:'dk-1',ANTHROPIC_API_KEY:'sk-ant-x'};
 const sent=[];const real=globalThis.fetch;
 globalThis.fetch=async(url,init)=>{sent.push({url,init});return new Response(JSON.stringify({content:[{type:'text',text:'ok'}],stop_reason:'end_turn'}),{status:200,headers:{'retry-after':'3'}});};
 const call=(body,key='dk-1',e=env)=>W.fetch(new Request('https://w.dev/claude',{method:'POST',headers:{'X-Draft-Key':key,'content-type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body)}),e,{});
 try{
  let r=await call({model:'claude-haiku-5-5',messages:[{role:'user',content:'Q'}]},'wrong');assert.equal(r.status,403);
  r=await call({messages:[{role:'user',content:'Q'}]},'dk-1',{DRAFT_KEY:'dk-1'});assert.equal(r.status,503);assert.match(await r.text(),/relay_not_configured/);
  r=await call({model:'gpt-4o',messages:[{role:'user',content:'Q'}]});assert.equal(r.status,400);
  r=await call({model:'claude-haiku-5-5',messages:[]});assert.equal(r.status,400);
  r=await call('x'.repeat(130000));assert.equal(r.status,413);
  assert.equal(sent.length,0,'以上都不可以呼叫 Claude');
  r=await call({model:'claude-haiku-5-5',max_tokens:999999,system:'S',messages:[{role:'user',content:'Q'}],output_config:{format:{type:'json_schema',schema:{type:'object'}}},tools:[{x:1}],stream:true});
  assert.equal(r.status,200);assert.equal(r.headers.get('retry-after'),'3');assert.deepEqual(await r.json(),{content:[{type:'text',text:'ok'}],stop_reason:'end_turn'});
  assert.equal(sent.length,1);assert.equal(sent[0].url,'https://api.anthropic.com/v1/messages');
  assert.equal(sent[0].init.headers['x-api-key'],'sk-ant-x');
  const b=JSON.parse(sent[0].init.body);assert.equal(b.max_tokens,32000);assert.ok(!('tools' in b)&&!('stream' in b));assert.equal(b.system,'S');assert.ok(b.output_config);
  // 民眾用的 /ask 等路由不受影響：瀏覽器來源呼叫 /claude 沒有金鑰一樣被擋
  r=await W.fetch(new Request('https://w.dev/claude',{method:'POST',headers:{Origin:'https://t8661360-jpg.github.io'},body:'{}'}),env,{});assert.equal(r.status,403);
  console.log('Worker /claude 中繼：權限、模型限制、欄位過濾都正確');
 }finally{globalThis.fetch=real;}
})().catch(e=>{console.error(e);process.exit(1);});
