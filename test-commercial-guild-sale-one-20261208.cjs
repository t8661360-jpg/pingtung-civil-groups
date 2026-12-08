const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./commercial-assembly-separated-tallies.js').route;
test('sale and separate annual activity votes with an attendance-only correction',()=>{
 const r=f('商業同業公會全體60代表、有效出席39，賣會館30票、一般活動20票、修章27票，紀錄多久送？');
 a.match(r.summary,/40 位/);a.match(r.summary,/20 票達標/);a.match(r.steps.at(-1)[1],/15日/);
 const c=f('更正只更改有效出席40位，三案票數不變，結果呢？',r.commercialSeparatedTallyContext);
 a.match(c.summary,/30 票達標/);a.match(c.summary,/20 票未達標/);a.match(c.summary,/27 票達標/);
});
test('legal type, no guessed headcount and no silent carry across topics',()=>{
 a.match(f('不是協會，是商業同業公會有60位合格會員代表，有效出席39位，出售會館30票，達標嗎？').summary,/40 位/);
 a.match(f('換一題：商業同業公會全體60代表、賣會館30票，不確定實到幾位，現階段可不可以說通過？').summary,/不能判為通過/);
 a.equal(f('一般協會全體60代表、有效出席39，賣會館30票。'),null);
});
