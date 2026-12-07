const test=require('node:test'), assert=require('node:assert/strict');
const mod=require('./stalled-board-meeting.js'), match=mod.confirmedMonitorFailures;
test('普通協會：無故超過兩次，不等於喪失原席次；實際合法召集三次則指定監事',()=>{
const a=match('同一個普通協會，補充是監事會召集人無故連三個會次都完全沒召集。會員能不能自己解除他，縣府能解除什麼職務，也等於失去監事資格嗎？');
assert.match(a.summary,/主管機關解除監事會召集人職務/);
assert.match(a.summary,/不會因此自動失去/);
const b=match('更正，還是同一個普通協會，不是沒召集，是三次都依規定通知了但人太少開不成。還能用無故不召集解除職務嗎？能請縣府指定誰召集、是理事還是監事、要準備什麼開會證明？',a.stalledBoardContext);
assert.match(b.summary,/指定一名監事/);
assert.match(b.steps[1][1],/不等於原召集人無正當理由不召集/);
assert.equal(match('屏東縣商業同業公會監事會召集人無故連續三次不召集，解除什麼職務？'),null);
assert.match(match('一般協會監事會召集人無故連續兩次沒召集，解除什麼職務？').summary,/還不到/);
assert.match(match('普通協會監事會召集人因有正當理由連續三次沒召集，可以解除職務嗎？').summary,/不能單憑/);
});
