// 離線測試 /review：用假的模型回應，不連外、不需金鑰
const fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/worker/unanswered-relay.js','utf8');
const part=src.slice(src.indexOf('const REVIEW_SYSTEM'),src.indexOf('export default {'));
let sent=null,reply='{"verdict":"no"}',calls=0;
const fakeFetch=async(u,i)=>{calls++;sent=JSON.parse(i.body);return {ok:true,json:async()=>({content:[{type:'text',text:reply}]})}};
const handle=new Function('fetch',part+';return handleReview')(fakeFetch);
const kv=()=>{const m=new Map();return {get:async k=>m.get(k),put:async(k,v)=>{m.set(k,v)}}};
const req=(body,origin='https://t8661360-jpg.github.io')=>new Request('https://x/review',{method:'POST',headers:{Origin:origin},body:JSON.stringify(body)});
const env=o=>({REVIEW_ENABLED:'1',ANTHROPIC_API_KEY:'fake',RATE:kv(),...o});
const body={question:'理事長電話0912-345-678想向兒子公司買設備可以嗎',title:'親屬可以同時當理事',summary:'沒有親等限制'};
(async()=>{
  const v=async(r)=>(await (await r).json()).verdict;
  assert.equal(await v(handle(req(body),env({REVIEW_ENABLED:''}),{})),'skip');
  assert.equal(await v(handle(req(body),env({RATE:undefined}),{})),'skip');
  assert.equal(calls,0);
  assert.equal((await handle(req(body,'https://evil'),env(),{})).status,403);
  assert.equal(await v(handle(req(body),env(),{})),'no');
  assert(!sent.messages[0].content.includes('0912'));
  reply='亂回';assert.equal(await v(handle(req(body),env(),{})),'skip');
  reply='{"verdict":"ok"}';const e=env({REVIEW_DAILY:'1'});
  assert.equal(await v(handle(req(body),e,{})),'ok');
  assert.equal(await v(handle(req(body),e,{})),'skip');
  console.log('answer-review worker OK');
})().catch(e=>{console.error(e);process.exit(1)});
