const test=require('node:test'),a=require('node:assert/strict');
const {charterAmendmentVoteCheck:f}=require('./association-charter-counted-consent');
const original='是法院登記的普通協會，不是公會；章程修正有84名成員，43位到，32人同意，有通過嗎？';
test('Court-registered status and fully stated numbers are used despite a negated guild',()=>{
 const x=f(original);
 a.match(x.summary,/至少 33 人同意/);a.match(x.summary,/不能把修章報成已通過/);
 a.doesNotMatch(x.summary,/至少 29|補應到/);
 a.match(JSON.stringify(x),/民法第53條/);
});
test('Taiwanese wording and nearby thresholds remain distinct',()=>{
 const x=f('一般協會只有縣府立案；章程修正有84名成員，43位到，32人同意，有通過嗎？');
 a.match(x.summary,/至少 29 人同意/);
 a.match(f('我們是法院登記的普通協會，章程修正有84名成員，43位到，33人同意，有通過嗎？').summary,/同意比例達門檻/);
 a.equal(f('商業公會是法院登記法人，章程修正有84名成員，43位到，32人同意，有通過嗎？'),null);
});
