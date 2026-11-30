const assert=require('node:assert/strict');
const {route}=require('./association-tax-registration-split');
const summarize=a=>[a.title,a.summary,...a.steps.flat()].join(' ');
const salary=route('協會發薪水給員工要扣繳嗎');
assert.match(salary.summary,/協會是扣繳義務人.*發員工薪水時.*稅務居住身分.*不一定每筆都扣/);
assert.doesNotMatch(summarize(salary),/講師|鐘點費/);
const dual=route('我們是一般協會，既付講師鐘點費也發員工薪水，老闆說年底才一起報，兩筆可用同類別同天做，不用查他在台灣住多久嗎？');
assert.match(dual.summary,/員工薪水是薪資.*實際授課或專題講演.*稅務居住身分.*不能一律/);
assert.match(summarize(dual),/次月10日.*1月底.*自代扣日起10日/);
for(const q of ['不是在問講師費，我是一般協會，我們給員工發的薪水，要等年底才扣嗎？','一般協會給工作人員薪資，想知道要不要扣繳，能拖到年底嗎？']){
 const a=route(q);assert.match(a.summary,/不能等年底/);assert.doesNotMatch(a.title,/講師/);
}
assert.match(summarize(route('那如果對方不是台灣的稅務居住者，幾天要申報？',salary.taxSplitContext)),/自代扣日起10日/);
assert.equal(route('一般合作社固定賣東西，統編要在哪裡申請？',salary.taxSplitContext),null);
assert.equal(route('協會會員大會決議可以隔兩個月再報嗎？',salary.taxSplitContext),null);
