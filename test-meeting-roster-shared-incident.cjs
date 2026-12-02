const assert=require('node:assert/strict');
const {meetingRosterSharedIncident:answer}=require('./association-filing-two-checks');
for(const q of [
 '協會在群組已經貼出全體手機、稱只是通知開會；現在有人轉傳、有人要更正本人號碼，第一步怎麼做？',
 '更正，群組早已貼過、有人轉傳到外部、號碼有兩位要更正、這次大會改地點、有人沒接到，要先停止分享還是先重發？',
 '我是一般會員，收到其他會員的電話名冊附件，協會寄給不該收到的人，該怎麼辦？',
])assert.match(answer(q)?.title,/先停止分享/);
for(const q of [
 '協會用個人群組想貼會員手機名冊，目前還沒貼出，怎麼辦？',
 '更正，只問自己的聯絡資料和去年會費有誤，沒有要公開名單或看別人的手機。',
 '協會活動現場出口堵住，有人喘不過氣，群組已貼出手機號碼要報誰？',
 '商業公會開會前想在群組附會員手機。',
]) assert.equal(answer(q),null,q);
assert.match(answer('協會前天開會通知的附件不小心寄給旁人的群組，有會員聯絡資料，也有人要更正自己的電話怎麼辦？')?.title,/先停止分享/);
for(const q of [
 '協會群組貼出會員手機又被轉給非會員、今天開理事會、我收到時該把正確通知轉出去，還是先提醒管理員？',
 '協會群組被轉給非會員的簽到冊、紙本通知寫錯地點、要查受影響的人、本人手機也要更正，先做什麼？',
 '協會用LINE做會議通知，誤把全員電話附上、有人往外轉給其他社區、我想更正手機、原定會議改場地，怎麼處理？'
])assert.match(answer(q)?.title,/先停止分享/,q);
assert.equal(answer('協會開會通知草稿，不小心把會員電話附上，還沒發出，也沒有被轉給非會員。'),null);
assert.equal(answer('一般協會開會通知草稿，不小心把會員電話附上，要先拿掉嗎？'),null);
