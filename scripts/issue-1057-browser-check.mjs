import {chromium} from 'playwright';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {route}=createRequire(import.meta.url)('../community-charter-comparison.js');
const src=fs.readFileSync('scripts/site-smoke.mjs','utf8'),start=src.indexOf('const CHECKS = ['),end=src.indexOf('\n];',start)+3;
const existing=vm.runInNewContext(src.slice(start,end)+'\nCHECKS');
const exact='社區發展協會改章程跟一般協會一樣嗎';
const selected=new Map(existing.filter(([q])=>route(q)).map(([q,w])=>[q,Array.isArray(w)?w:[w]]));
selected.set(exact,['基本規則相同','第17點','三分之二以上同意','四分之三以上同意','至少40人','至少45人','至少67人','異動後30日內','閉會後30日內','再由公所轉報屏東縣政府社會處','直接向原立案主管機關函報','公所的收件或函轉不等於縣府核備','章程修正條文對照表','修正後完整章程']);
for(const [q,w] of [
 ['社區發展協會只有縣府立案，修章如何辦理',['未辦法院法人登記','三分之二以上同意']],
 ['社區發展協會不確定有沒有法院法人登記，要怎麼修章',['基本規則相同','未辦法院法人登記','已完成法院法人登記']],
 ['社區發展協會法人登記還在審，修改章程',['基本規則相同']],
 ['社區發展協會章程修正期限多久',['異動後30日內','閉會後30日內','法院期限']],
 ['社區協會改章程要先開理事會嗎',['大會前15日','理事會先審議提案']],
 ['社區協會選理事 會員可以委託別人投票嗎',['一人只能接受一人的委託']],
 ['社區發展協會換理事長要去哪裡換證書',['不用因為改選換證']],
 ['社區協會的決算要送公所還是縣府',['社區發展協會的財務報表（決算）']],
 ['我們社區協會理事長想連選第三次，可以改章程讓他連任嗎',['改章程也不能放寬']]
])selected.set(q,w);
const browser=await chromium.launch();
const base='http://127.0.0.1:8765';
const errors=[],fails=[];
const ctx=await browser.newContext({viewport:{width:1400,height:900},serviceWorkers:'block'});
await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
async function check(page,q,w,tag){
 try {
  await page.fill('#q',q);await page.click('#askform button[type=submit]');
  await page.waitForTimeout(950);
  let last='',since=Date.now();
  for(const t0=Date.now();Date.now()-t0<9000;){
    const [busyNow,cur]=await page.evaluate(()=>[typeof busy!=='undefined'&&busy,(document.querySelector('#board')||{}).innerHTML||'']);
    if(cur!==last){last=cur;since=Date.now()}else if(!busyNow&&Date.now()-since>=350)break;
    await page.waitForTimeout(120);
  }
  const result=await page.innerText('#board');
  const missing=w.filter(x=>!result.includes(x));
  if(missing.length)throw Error('missing '+missing.join(' / ')+' | '+result.slice(0,500));
  if(q===exact)assert.match(result,/社區發展協會與一般社會團體修章/);
  console.log('PASS',tag,q);
 }catch(e){console.error('FAIL',tag,q,e.message);fails.push(q+': '+e.message)}
}
try{
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base+'/index.html',{waitUntil:'load',timeout:60000});await page.waitForTimeout(4000);
 for(const[q,w]of selected)await check(page,q,w,'desktop');
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await mobile.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 const mp=await mobile.newPage();mp.on('pageerror',e=>errors.push(String(e)));await mp.goto(base+'/index.html',{waitUntil:'load',timeout:60000});await mp.waitForTimeout(4000);
 await check(mp,exact,selected.get(exact),'mobile-viewport');
 console.log('BROWSER_CASES',selected.size+1,'FAILURES',fails.length,'PAGE_ERRORS',errors.length);
 if(errors.length)console.error(errors);
 if(fails.length||errors.length)process.exitCode=1;
}finally{await browser.close()}
