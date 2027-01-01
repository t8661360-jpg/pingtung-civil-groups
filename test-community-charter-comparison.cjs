'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const {route}=require('./community-charter-comparison');
const positive=[
 ['社區發展協會改章程跟一般協會一樣嗎',[/基本規則相同/,/第17點/,/三分之二以上同意/,/四分之三以上同意/,/至少40人/,/至少45人/,/至少67人/,/30日內/,/公所的收件或函轉不等於縣府核備/]],
 ['社區協會修章跟一般社會團體有什麼差別',[/基本規則相同/,/原社區發展工作綱要已廢止/]],
 ['社區發展協會沒有法院法人登記，修改章程要幾票',[/未辦法院法人登記，兩類協會/,/出席者三分之二以上同意/]],
 ['社區發展協會只有縣府立案，修章如何辦理',[/未辦法院法人登記，兩類協會/]],
 ['社區發展協會已經完成法院法人登記，怎麼修章',[/出席者四分之三以上同意/,/書面同意/,/原登記法院/]],
 ['社區發展協會已完成法院法人登記，採會員代表大會怎麼修章',[/不能直接認定出席三分之二即可/,/111年4月12日函/]],
 ['社區發展協會不確定有沒有法院法人登記，要怎麼修章',[/基本規則相同/,/未辦法院法人登記/,/已完成法院法人登記/]],
 ['社區發展協會法人登記還在審，修改章程',[/基本規則相同/]],
 ['社區發展協會修改章程要送公所還是縣府',[/再由公所轉報屏東縣政府社會處/,/各公所收件方式/]],
 ['社區發展協會改章程要準備哪些文件',[/呈報公文/,/出席簽到簿/,/章程修正條文對照表/,/修正後完整章程/]],
 ['社區發展協會章程修正期限多久',[/異動後30日內/,/閉會後30日內/,/法院期限/]],
 ['社區協會改章程要先開理事會嗎',[/採大會表決時/,/理事會先審議提案/,/大會前15日/]],
];
const negative=[
 '社區發展協會想改成一般協會，原會員要全部重新入會嗎？',
 '社區發展協會改章程跟一般協會一樣嗎，還要改成一般協會嗎',
 '社區發展協會修改章程且跨鄉變更組織區域',
 '社區發展協會修章改會址',
 '社區發展協會全體100人出席60人40票同意修章可以嗎',
 '社區發展協會修章跟新法牴觸怎麼辦',
 '社區協會選理事 會員可以委託別人投票嗎',
 '社區發展協會換理事長要去哪裡換證書',
 '社區協會的決算要送公所還是縣府',
 '協會已在法院登記為社團法人，採全體會員大會，如何修章？',
 '合作社社員大會可以用視訊開嗎，選理事也可以線上投票嗎',
 '社區發展協會沒有要改章程，只是送公所',
 '社區發展協會修章，順便問會費',
 '社區發展協會修章改成一般協會',
 '我們社區協會理事長想連選第三次，可以改章程讓他連任嗎',
];
for(const [q,expected] of positive){const result=route(q);assert.ok(result,q);assert.equal(result.direct,true);for(const pattern of expected)assert.match(JSON.stringify(result),pattern,q);}
for(const q of negative)assert.equal(route(q),null,q);
assert.ok(!route(positive[2][0]).steps.some(x=>x[0].startsWith('已完成法院')));
assert.ok(!route(positive[5][0]).steps.some(x=>x[0].startsWith('已完成法院')));
assert.ok(!route(positive[4][0]).steps.some(x=>x[0].startsWith('未辦法院')));
// Execute the actual site's early route in a VM, including real group, political and fact-calc modules where available.
// Nonmatching questions must fall through the new insertion to the existing gap-answer stage.
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/<script src="community-charter-comparison\.js\?v=1"><\/script>/);
const start=html.indexOf('async function ask(q){'),end=html.indexOf('  {let ga=null;try{ga=window.gapAnswer',start);
assert.ok(start>=0&&end>start);
const ctx={busy:false,window:{},renderAnswer:(q,a)=>{ctx.rendered=a;},console};
vm.createContext(ctx);
for(const file of ['community-charter-comparison.js','fact-calc.js','association-political-giving.js','association-permit-status.js']){
 if(fs.existsSync(file))vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});
}
vm.runInContext(html.slice(start,end)+'return "downstream";\n}',ctx);
(async()=>{
 for(const [q] of positive){ctx.rendered=null;await ctx.ask(q);assert.match(ctx.rendered?.title||'',/社區發展協會與一般社會團體修章/,q);}
 for(const q of negative){ctx.rendered=null;await ctx.ask(q);assert.ok(!ctx.rendered?.title?.startsWith('社區發展協會與一般社會團體修章'),q);}
 console.log('PASS 12 positive + 15 negative questions, 3 status assertions, 27 actual early-routing VM checks');
})().catch(e=>{console.error(e);process.exitCode=1;});
// A targeted priority insertion must retain every existing smoke assertion it intercepts.
const smoke=fs.readFileSync('scripts/site-smoke.mjs','utf8');
const smokeStart=smoke.indexOf('const CHECKS = ['),smokeEnd=smoke.indexOf('\n];',smokeStart)+3;
const all=vm.runInNewContext(smoke.slice(smokeStart,smokeEnd)+'\nCHECKS');
let covered=0;
for(const [q,want] of all){const result=route(q);if(!result)continue;covered++;for(const w of Array.isArray(want)?want:[want])assert.ok(JSON.stringify(result).includes(w),q+' missing '+w);}
assert.ok(covered>=10);
console.log('PASS static scan of '+all.length+' smoke questions; '+covered+' intercepted assertions preserved');
