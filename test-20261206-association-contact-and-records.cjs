const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-contact-and-records');
test('colloquial own reading and correction get both statutory decision clocks',()=>{
 const a=route('我是普通協會會員。我想看一下會裡寫我的手機號碼，順便把我自己的住址改成正確的。協會收了資料幾天內要處理兩件事？');
 assert.match(a.steps[0][1],/受理後 15 日內作成准駁.*延長 15 日.*書面/);
 assert.match(a.steps[1][1],/受理後 30 日內作成准駁.*延長 30 日.*書面/);
});
test('internal minutes filing independent of participant clocks; scoped correction keeps it',()=>{
 const a=route('一般協會會員要查自己的電話、改自己的地址；另問前一次會員大會已散會，紀錄幾天內報縣府？三件分開答。');
 assert.match(a.summary,/實際閉會後起算，30 日內報團體主管機關/);
 const b=route('更正，手機只要閱覽確認，並沒有要更正；地址還是要更正。前一場大會紀錄的事不變，請分開說。',a.ownContactAndRecordsContext);
 assert.match(b.summary,/查閱本人的電話.*更正本人的地址.*實際閉會後/);
});
test('internal viewing does not give a right to take or publish third party contact information',()=>{
 const a=route('我們是一般協會，會員要看前次大會和理事會的紀錄，是否都可以查？兩個是不是都要在閉會30日內報縣府？能不能把聯絡資料整份公開？');
 for(const k of [/可向其協會依法閱覽/,/不要把他人聯絡資料整份公開/,/30 日內報團體主管機關/,/原則自行留存/])assert.match(a.summary,k);
});
test('separate county record and privacy incident paths are not captured',()=>{
 for(const q of ['一般協會已外洩會員電話，我要查自己的電話、改自己的地址並通報。','一般協會會員想依政府資訊公開法向縣府調閱會員紀錄。','合作社本人資料更正與查閱各多久？','換題：商業同業公會會員改派代表。'])assert.equal(route(q),null);
});
