const assert=require('node:assert/strict');
const {commercialDuesEnforcement:run}=require('./chair-candid-questions');
const ans=q=>run(q,true);
const source=x=>x.refs.some(f=>f.source.includes('pcode=D0050101&flno=27'));
for(const q of [
 '商業同業公會會員欠繳會費滿九個月、經警告仍不繳，現在已依法停權。它派的兩位代表能出席或當理監事嗎？會員代表大會名冊原60位，這兩位要不要扣？',
 '我們是商業同業公會喔，那間公司會費欠九個月，警告後還沒繳，停權處分已生效。兩個代表可以來開會嗎？原本六十位開會分母算幾位？',
 '商業同業公會公司欠會費九個月已依法停權。原有三位代表能不能投票？會員大會名冊原61位，分母怎麼算？'
]){
 const x=ans(q);assert.match(x.summary,/分母是 58 位/);assert.ok(source(x));assert.match(x.steps.flat().join(' '),/應扣|扣掉/);
}
const yes=ans('商業同業公會會員公司欠會費六個月，只有被勸告且尚未停權。全體代表名冊原60位，該公司的兩位代表可以出席嗎、要不要扣？');
assert.match(yes.summary,/仍可出席、投票/);assert.doesNotMatch(yes.summary,/分母是 58 位/);
const board=ans('商業同業公會會員欠繳會費九個月、經警告仍沒繳而依法停權，若原有兩位代表是理事，理事會出席分母如何處理？');
assert.ok(!source(board));assert.doesNotMatch(board.summary,/會員大會計算全體/);
const absent=ans('另問：商業同業公會有公司不欠會費，兩名合法代表只是那天沒到；全體60名的分母是否減成58？');
assert.match(absent.summary,/不用扣.*缺席/);
const changed=ans('商業同業公會的會費欠九個月，沒有被警告也尚未停權，會員代表可投票嗎，名冊要扣嗎？');
assert.match(changed.summary,/仍可出席、投票/);assert.match(changed.steps.at(0)[1],/警告/);
