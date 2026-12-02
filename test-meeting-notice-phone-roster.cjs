const assert=require('node:assert/strict');
const {meetingNoticePhones:answer}=require('./association-filing-two-checks');
const crowd=require('./activity-crowd-safety');
for(const q of [
 '協會理事長用個人群組發開會通知，有必要貼一整張會員手機名冊嗎？',
 '一般協會LINE群發會員大會通知，想附會員姓名和手機清單給大家核對，可以嗎？',
 '協會要用LINE群通知會員大會，想貼一整頁電話名冊供核對，也有人要求只更正自己的手機，要怎麼做？'
]){
 assert.match(answer(q)?.summary,/時間、地點及議程/);
 assert.equal(crowd(q),null,q);
}
const emergency='協會活動現場人群往前擠，出口堵住，有人喘不過氣，工作人員怎麼辦？';
assert.match(crowd(emergency)?.summary,/打119/);
assert.equal(answer(emergency),null);
assert.equal(answer('不是要貼手機名冊，只問個人群組通知一般協會開會要多久以前？'),null);
assert.equal(answer('合作社通知會議用LINE群能附手機名冊嗎？'),null);
assert.equal(answer('協會開會通知附手機名冊，已經貼出在群組，要怎麼辦？'),null);
