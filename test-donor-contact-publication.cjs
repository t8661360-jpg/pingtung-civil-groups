const assert=require('node:assert/strict'),{route}=require('./meeting-data-sharing.js');
for(const q of [
 '另問，一般協會民間捐款可以直接把捐款人的電話貼感謝名單嗎？',
 '我們是一般協會，想感謝贊助者，可以把捐助者的手機號碼一起公布上網嗎？',
 '不是問能不能收捐款，是問一般協會能否公開捐贈者的私人聯絡方式？',
 '一般協會把捐款名單上的電話貼到粉專，有問題嗎？'
]){
 const r=route(q);
 assert.match(r.summary,/不可以直接/);
 assert.equal(r.questionState.focus,'cross-donor-contact-privacy');
 assert.match(r.steps.flat().join(' '),/匿名/);
 assert.equal(r.refs.length,3);
}
for(const q of [
 '一般協會可以接受捐款並開收據嗎？',
 '一般協會不是要公開捐款人的電話，只問收據能不能寄給捐款者。',
 '一般協會依法只給主管機關捐款人電話。'
])assert.equal(route(q),null);
const board=route('一般協會把理事會簽到表及會員電話公開網路可以嗎？');
assert.equal(board.questionState.focus,'cross-meeting-data-sharing');
console.log('8 donor privacy and adjacent routing cases passed');
