const assert=require('node:assert/strict');
const {route}=require('./record-access-role-guard');
const prompts=[
 '一般協會的在籍會員想看上次大會紀錄，另外也要拿全員手機名單和整本原始會計憑證，我不是監事，這三個都可以要求嗎？',
 '我是一般協會的在籍會員，想查大會紀錄和拿其他會員的電話、原始會計憑證，我不是監事，可以嗎？',
 '一般協會，我是會員；完整電話簿、所有單據可以先拿走嗎？上次會員大會怎麼決議也想看看。'
];
for(const q of prompts) {
 const r=route(q);
 assert.match(r.summary,/可向協會申請查閱.*不等於.*全員電話.*原始憑證/);
 assert.match(r.steps.flat().join(' '),/監事會負責/);
 assert.equal(r.choices,undefined);
}
for(const q of [
 '我是一般協會的在籍會員，可以當總幹事嗎？',
 '普通合作社的在籍社員可不可以看大會紀錄、全員手機名單、原始憑證？',
 '一般協會我已退會，只要改自己的舊電話。',
 '我們協會，我是監事也是在籍會員，能看大會紀錄、全員手機名單與原始憑證嗎？',
 '一般協會，我不確定是不是在籍會員，能看大會紀錄、電話名單和原始憑證嗎？'
])assert.equal(route(q),null,q);
