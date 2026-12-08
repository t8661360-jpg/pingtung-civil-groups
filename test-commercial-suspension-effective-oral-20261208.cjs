const {test}=require('node:test'),a=require('node:assert/strict');
const {commercialSuspendedMeeting:f}=require('./association-dues-vote.js');
const q='商業同業公會因欠費，會員公司已依法有效停權，代表能受託投票嗎？';
test('clearly effective member suspension prevents both giving and receiving a proxy',()=>{
 const r=f(q);
 a.match(r.summary,/不能靠委託別人代投.*不能以這個被停權的代表資格受託/);
 const changed=f('更正，沒有警告，也沒有停權，只有催繳。現在會不會被排除？',r.associationDuesVoteContext);
 a.match(changed.summary,/只有催繳.*不因欠費.*取消/);
});
test('avoid assuming effectiveness for hearsay, lost status or two entities',()=>{
 for(const c of [q.replace('已依法有效停權','不確定是否已依法有效停權'),q.replace('已依法有效停權','原本已依法有效停權，但已補繳'),q.replace('會員公司','甲乙兩家會員公司'),q.replace('商業同業公會','普通協會')]) a.equal(f(c),null);
 a.equal(f('更正，沒有警告，也沒有停權，只有催繳。現在會不會被排除？'),null);
});
