import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright';
const fixture=JSON.parse(fs.readFileSync('scripts/catchup-verify-20261206.json','utf8'));
const gap=JSON.parse(fs.readFileSync('scripts/catchup-gap-20261206-0755.json','utf8'));
const key=t=>JSON.stringify([t.q,t.want]);
const all=new Map(fixture.tests.map(t=>[key(t),{...t,fixed:true,gapSlots:[]}]));
for(const t of gap.tests){const k=key(t);if(all.has(k))all.get(k).gapSlots=t.slots;else all.set(k,{q:t.q,want:t.want,kind:'GAP',level:t.level,fixed:false,gapSlots:t.slots});}
const cases=[...all.values()];
if(fixture.tests.length!==94||gap.tests.length!==146||cases.length!==196||gap.slots.length!==18||gap.scheduledCases!==234||gap.tests.reduce((n,t)=>n+t.slots.length,0)!==234)throw Error('固定題或補測清單不完整');
for(const slot of gap.slots)if(gap.tests.filter(t=>t.slots.includes(slot)).length!==13)throw Error('漏測時段選題數不符：'+slot);
const target=process.env.TARGET,shard=Number(process.env.SHARD),shards=4;
const base=target==='local'?'http://127.0.0.1:8765/':'https://t8661360-jpg.github.io/pingtung-civil-groups/';
const files=['index.html','catchup-final-legal.js','catchup-followup-legal.js','catchup-plain-legal.js','verified-mixed-questions.js','verified-clause-routing.js','budget-approval-stages.js','joint-calendar-separate-assemblies.js','in-kind-donation-distinction.js','association-revocation-winddown.js','association-dissolution-subsidized-assets.js','association-admission-equality.js','association-dues-vote.js','association-charter-counted-consent.js','chair-candid-questions.js','commercial-convener-meetings.js','cooperative-assembly-calendar.js','cooperative-expulsion-sequence.js','cooperative-petition-assembly.js','local-commercial-guild-enrolment.js'];
const sha=b=>createHash('sha256').update(b).digest('hex');
const expected=Object.fromEntries(files.map(p=>[p,sha(fs.readFileSync(p))]));
const selected=cases.filter((_,i)=>i%shards===shard),results=[];
async function checkVersion(){
 for(const p of files){
  const r=await fetch(new URL(p+'?verify='+process.env.GITHUB_RUN_ID+'-'+Date.now(),base),{cache:'no-store',headers:{'Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
  if(!r.ok||sha(Buffer.from(await r.arrayBuffer()))!==expected[p])throw Error('網站版本不符或尚未部署：'+p);
 }
}
let browser,versionError=null;
try{
 if(target==='published'){
  // Do not mix answers from a different deployment with this commit's evidence.
  for(let attempt=0;;attempt++){
   try{await checkVersion();break;}
   catch(e){if(attempt>=7)throw e;await new Promise(r=>setTimeout(r,15000));}
  }
 }else await checkVersion();
 browser=await chromium.launch();
 const context=await browser.newContext({serviceWorkers:'block'});
 await context.route('**/*',r=>{const req=r.request(),u=new URL(req.url()),b=new URL(base);return u.origin===b.origin&&u.pathname.startsWith(b.pathname)&&['GET','HEAD'].includes(req.method())?r.continue():r.abort();});
 const page=await context.newPage();
 for(const t of selected){
  try{
   await page.goto(base+'?verify='+Date.now(),{waitUntil:'load',timeout:25000});
   await page.waitForTimeout(4000);
   await page.fill('#q',t.q,{timeout:10000});
   await page.click('#askform button[type=submit]',{timeout:10000});
   await page.waitForTimeout(1800);
   const answer=await page.innerText('#board',{timeout:10000}),title=await page.locator('#board .atitle').first().innerText({timeout:3000}).catch(()=>'');
   const missing=t.want.filter(x=>!answer.includes(x)),fallback=/難倒小屏|您是不是要問/.test(title),clarificationBaseline=t.want.some(x=>/難倒小屏|您是不是要問/.test(x));
   const status=missing.length||!title||(fallback&&(t.fixed||!clarificationBaseline))?'FAIL':fallback||clarificationBaseline?'REVIEW':'PASS';
   results.push({...t,status,title,missing,...(status!=='PASS'?{answer:answer.slice(0,2500)}:{})});
   console.log(status+' | '+t.kind+' | '+t.q+' | '+title);
  }catch(e){results.push({...t,status:'ERROR',error:String(e.message).slice(0,400)});}
 }
 await checkVersion();
}catch(e){versionError=String(e.message);console.error(versionError);}
finally{
 if(browser)await browser.close();
 fs.writeFileSync('verify-'+target+'-'+shard+'.json',JSON.stringify({commit:process.env.GITHUB_SHA,target,shard,expected: selected.length,sourceCommit:gap.sourceCommit,gapSlots:gap.slots,versionError,results},null,2));
}
if(versionError||results.length!==selected.length||results.some(t=>t.status!=='PASS'))process.exitCode=1;
