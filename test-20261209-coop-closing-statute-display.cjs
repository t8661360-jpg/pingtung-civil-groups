const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{coopClosingFormContrast:f,socialClosingForms:s}=require('./annual-finance-filing');
const ui=fs.readFileSync(require('node:path').join(__dirname,'counter-upgrade.js'),'utf8').split('\n').find(x=>x.startsWith('function selectCounterDisplayCandidate('));
const choose=vm.runInNewContext(ui+'\nselectCounterDisplayCandidate',{exactArticleAnswer:()=>({summary:'generic statute lookup'}),focusedQuestionAnswer:()=>null});
test('an explicit citation does not replace a verified type-specific response',()=>{
 for(const q of ['普通合作社理事會年度終了做的財務書類，要看社會團體財務處理辦法第12條選附件一嗎？','普通合作社依合作社法第36條要申報決算，能不能用社會團體財務處理辦法第12條附件一？']){
  const r=f(q);a.match(choose(q,r).summary,/不用套用.*附件一或附件二/);
 }
 const q='社會團體財務處理辦法第12條原文是什麼？';
 a.equal(f(q),null);a.equal(choose(q,null).summary,'generic statute lookup');
});
test('spoken forms and explicit corrections choose the matching organization',()=>{
 for(const q of ['我們合作社年底那份表，要拿協會的表套下去嗎？','我們是合作社，年度決算附件選哪份？社員大會已經承認了，大概哪時候要報？'])a.match(f(q).summary,/不用套用/);
 a.match(s('改一下，我現在問一般協會，不是合作社。年度決算總收入正好三百萬，附件用哪份？').summary,/可以用附件二/);
 a.equal(f('普通合作社的年度財務附件用哪份，能不能同步放出原始憑證的銀行帳號？'),null);
});
