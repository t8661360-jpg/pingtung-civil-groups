'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./election-ballot-sequence.js');
const answer=q=>route(q);
test('普通協會一格位置不明、明确未超額時，只判該格',()=>{
  for(const q of [
    '一般立案協會實體改選理事，選票上有一個圈選位置不能辨識究竟勾誰，另兩個圈選清楚，沒有超過票上限。是整張票無效還是只有有問題那格？誰認定？',
    '我們普通協會開會員大會選理事，一張票畫在兩個名字中間那格看不出選誰，其他兩個都很清楚，沒圈過頭。那張要整張扔掉嗎？誰有權判那個格子？',
    '一般協會會員大會改選，沒有超圈，不是多寫名字，只是其中一格位置模糊；其餘兩格完整清楚。有人說整張都算廢票，另一說只扣無法辨認那格，哪個對？'
  ]){
    const a=answer(q);
    assert.match(a?.title,/不直接作廢整張/);
    assert.match(a.summary,/其餘可辨認且合法的圈選仍可計/);
    assert.match(a.steps.flat().join(' '),/正反同票，該選舉票應為有效/);
  }
});
test('更正一格不清為四名不同候選人超過上限，整張失效',()=>{
  const a=answer('更正甲票不是一格看不出人，而是所有人名和圈選都清楚，但這組合法上限3位，它圈了4位不同候選人；一般協會改選。能不能只扣多的一格？');
  assert.match(a?.title,/整張選票無效/);
  assert.match(a.summary,/上限是3人，原票圈了4位/);
});
test('未知上限不能直接判；普通合作社不走此分支',()=>{
  const a=answer('一般協會改選，有一張只說圈了四個人，我不知道本次每張最多幾個，也不知道它採限制連記還是一般。能直接判超額嗎？');
  assert.match(a?.summary,/還不能判定/);
  assert.doesNotMatch(answer('普通合作社改選理事，票一格位置看不出選誰，沒超額，要怎麼算？')?.category||'',/一般協會/);
});
