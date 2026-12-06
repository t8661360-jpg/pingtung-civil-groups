const assert=require('node:assert/strict'),test=require('node:test'),run=require('./association-supervisor-resignation-vote');
const text=v=>[v.summary,...v.steps.flat()].join();
test('一般協會二人到不是過半，萬不能用群組補票',()=>{
 for(const q of ['一般社會團體，四名現任監事，有兩人親自出席，另有一人在群組留言同意。監事會能否決議准一名監事辭職？','咱協會的監事四个，今天只有兩個到，另一個按訊息說贊成。他們要准一個監事不做了，這樣能開嗎？','不是商業同業公會，是一般協會。兩人到場，另一人只傳訊息，四位監事要處理其中一位書面辭職，可不可以當作已通過？','不是公會，我們就是一般社會團體。四位在任監事，只來兩位，有一個用訊息說同意。要處理一位監事辭職，今天夠不夠人、能算訊息同意嗎、能立刻補候補嗎？']){
  const a=run(q);assert.match(a.summary,/至少 3 人.*實到 2 人.*不成會/);assert.match(text(a),/不能補成.*出席或表決/);assert.match(a.summary,/候補也不能先接/);
 }
});
test('三人合法出席及兩票有效同意，候補及報告在准辭後',()=>{
 const a=run('同樣是一般協會四位監事，這次三人親自出席，當中兩位在會議上有效表決同意。章程沒有特別門檻，書面辭職可以准了嗎？');
 assert.match(a.summary,/已達成會門檻/);assert.match(a.summary,/2 位有效同意已達一般准辭門檻/);assert.match(text(a),/候補依序遞補.*大會報告/);
 const b=run('更正，同一場監事改成兩個親自出席，其餘不變。',a.associationSupervisorVoteContext);
 assert.match(b.summary,/實到 2 人，不成會/);
});
test('缺分母只追問總數，正面公會及跨團體不套用',()=>{
 const a=run('普通協會監事會只有兩個到，不知道全部監事幾位。另一位只回訊息，但有人已寫辭呈，該怎麼判成會跟候補何時補？');
 assert.match(a.summary,/應出席的監事總數/);
 assert.equal(run('商業同業公會四名監事有三人實到，兩位有效贊成准監事辭職，能否通過？'),null);
 assert.equal(run('一般協會和商業同業公會兩個團體同開監事會，四人有三人出席，兩人贊成監事辭職。'),null);
});
