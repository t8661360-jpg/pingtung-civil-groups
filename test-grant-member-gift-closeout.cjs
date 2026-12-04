'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{memberGiftCloseout:m}=require('./grant-project-closeout');
const qs=[
 '一般協會辦活動只做到一半，屏東縣補助已經入帳而且還有餘額。會員也個別捐了一筆同用途的錢。取消後餘款要怎麼繳、兩筆一起繳嗎、同一張收據怎麼核銷？',
 '協會這活動沒辦下去。公家的錢已經有拿到一點沒花完，另一筆是會員自己拿來給我們的；是把全部一併繳回縣府嗎？同一張憑證兩邊可以都列嗎？',
 '我們這案取消了，不是兩個機關補，是縣府先撥一份、會員個別贊助一份。同一筆錢不能算兩次我知道，但現在應該退哪一筆、要不要先通知誰、怎麼把收據分開？'];
for(const q of qs)test(q,()=>{
 const x=m(q);a.match(x.summary,/未支用的補助餘款應繳回.*不因用途相同/);a.match(JSON.stringify(x.steps),/一筆支出不要重複列全額/);
});
test('現況更正，不把已收到的捐款當作補助',()=>{
 const prior=m(qs[0]).memberGiftCloseoutContext;
 a.match(m('更正，縣府核定但還沒撥一毛錢，會員那筆私下捐款有到。沒有收到的補助要先匯回嗎？',prior).summary,/沒有已撥款可繳回/);
 a.equal(m('另問，普通合作社要報決算嗎？',prior),null);
});
test('不明才問，兩個選項都接續',()=>{
 const x=m('一般協會活動停辦，縣府補助是否入帳不確定，另外有會員個別捐款，現在要怎麼收尾？');
 a.equal(x.choices.length,2);
 a.match(m(x.choices[0].question,x.memberGiftCloseoutContext).summary,/已收到的縣府補助/);
 a.match(m(x.choices[1].question,x.memberGiftCloseoutContext).summary,/沒有已撥款可繳回/);
});
test('不搶有許可公益勸募、兩機關補助、其他縣市',()=>{
 for(const q of ['一般協會停辦、屏東縣補助和公益勸募還有會員個別捐款怎麼退？','一般協會停辦，會員個別捐款，屏東縣補助加鄉公所補助怎麼退？','高雄一般協會停辦，縣府補助與會員個別捐款怎麼退？'])a.equal(m(q),null);
});
test('切句判斷縣府款，不能把另一句會員收到的款當縣府撥款',()=>{
 const prior=m(qs[0]).memberGiftCloseoutContext;
 for(const question of [
  '更正，縣府還沒撥款，會員的私捐已收到。補助款要先還嗎？',
  '更正，其實縣府沒有撥款，但會員的私捐已收到；補助款要先還嗎？',
  '更正，會員自己捐的錢已收到，縣府還沒撥，這筆補助要退嗎？']){
   const x=m(question,prior);a.match(x.summary,/沒有已撥款可繳回/);a.equal(x.choices,undefined);
 }
});
test('不能把尚未撥的尾款當整筆未撥，條件未知仍需查',()=>{
 const prior=m(qs[0]).memberGiftCloseoutContext;
 a.match(m('更正，縣府補助已撥第一期，尾款還沒撥，會員個別捐款也有。',prior).summary,/已收到的縣府補助/);
 a.equal(m('更正，不確定縣府有沒有撥款，但會員個別捐款已收到。',prior).choices.length,2);
});
