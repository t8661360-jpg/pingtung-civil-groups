const test=require('node:test');
const a=require('node:assert/strict');
const f=require('./association-resignation-term.js').preciseChairStatus;
const first='一般協會理事會已決議接受理事長辭職，距任期結束剛好六個月，補選期限何時起算？';
const raw=q=>{const r=f(q);return r?.steps.map(x=>x.join(' ')).join(' ');};
test('the strict six-month boundary and oral equivalents',()=>{
 for(const q of [first,'我們普通協會的會長位子真的空了，這屆還有半年整，先找人代理就好嗎？','協會理事長已依法出缺，這屆剛好還剩6個月，能不能先代，不補選？']){
  const r=f(q);a.equal(r.resignationTermContext.stage,'long');a.match(r.summary,/一個月內補選.*剛好六個月.*不適用/);a.match(raw(q),/准辭.*不從收到辭呈/);
 }
});
test('correction picks the replacement value and short term remains this term',()=>{
 const last=f(first).resignationTermContext;
 const q='更正，剛才還有6個月說錯了，其實只剩5個月。那可以代理嗎？';
 const r=f(q,last);a.equal(r.resignationTermContext.stage,'short');a.match(r.summary,/不一定.*一個月內.*代理/);a.match(r.steps.flat().join(' '),/常務理事互推.*本屆/);
 a.equal(f('我們普通協會只剩5個多月的理事長任期，理事長今天依法出缺。能否代理？').resignationTermContext.stage,'short');
});
test('the minutes of this election are not assembly minutes; actual roll changes have own clock',()=>{
 const t=raw('一般協會的理事長已准辭，剩6個月，本屆補選的理事會紀錄，要當成會員大會一律30日送嗎？還是另看名冊有無異動？');
 a.match(t,/不套用會員.*三十日備查/);a.match(t,/實際變更.*異動後三十日內/);a.match(t,/不能再當選同一職務/);
});
test('unknown boundary, single resignation and scope negatives',()=>{
 const prior=f(first).resignationTermContext;
 for(const q of ['普通合作社理事會主席出缺，剛好還有六個月，可以靠代理嗎？','一般協會理事長只是請假，還有6個月，可以補選嗎？','一般協會理事長說要辭、還沒准辭，還有6個月，能代理嗎？','新問題：商業公會理事長確實出缺，剩5個月，怎麼補選？']){
  a.notEqual(f(q,prior)?.resignationTermContext?.kind,'confirmedChairRemaining');
 }
 const r=f('更正，其實只剩六個月左右，是否補選？',prior);
 a.equal(r.resignationTermContext.stage,'unknown');a.match(r.summary,/無法判斷/);
 const next=f('同一個一般協會，若只有理事長辭職，其他理事席本身都還在，不會先去補選所有理事吧？',prior);
 a.match(next.steps.flat().join(' '),/不把其他仍在任的理事席算成缺額/);
});
