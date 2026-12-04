const a=require('node:assert/strict'),test=require('node:test'),{corporateVotePriority:f}=require('./association-resolution-conflict');
test('own stake and possible detriment exclude own vote and acting as proxy, with ordinary phrasing',()=>{
 for(const q of ['已法院登記的社團法人。會員大會要表決把協會活動承包給其中一個會員自己的公司，協會可能多付錢。該會員本人能投票，或代理其他會員投這案嗎？','我們是有法院法人登記的協會，這一票是決定把案子給某會員的自家公司，對會裡的錢可能不利，他能自己投，也能拿別人委託書投嗎？','不是理事會，也不是法院開庭，是有法院法人登記的會員大會，要借協會的錢給一個會員本人、會裡可能受損。本人要不要迴避？','不是單純意見不同，是法院登記的社團法人會員大會，對會員本人有直接交易利益又可能損害協會，這一案能不能自己提票或被委託代投？']){
  const r=f(q);a.match(r.summary,/不能自己投，也不能代理其他會員投/,q);a.match(r.steps.flat().join(' '),/出席、有效票數/);
 }
});
test('do not assert a blanket ban when there is no own stake, or a fact about board or nonprofit filing',()=>{
 a.match(f('換題：還是法院登記的協會會員大會，但他沒有交易或其他個人利害，只是公開反對理事長，有沒有理由因為立場不同就不讓他投？').summary,/不能只因他反對/);
 for(const q of ['一般協會只有縣府立案，理事會要借款給會員本人，他能不能迴避？','法院登記的協會理事會，不是會員大會，會員本人有利害能否投？','一般協會收到法院開庭通知，要怎麼委託總幹事出庭？'])a.equal(f(q),null);
});
