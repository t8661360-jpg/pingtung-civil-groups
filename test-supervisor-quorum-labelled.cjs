const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./representative-proxy-cap').socialBoardCounts;
test('counts actual supervisors against their own roster and distinguishes formal departure',()=>{
 const one=f('一般協會有9位現任理事和3位監事。開監事會時已有2位監事本人到了，有沒有過半數？');
 a.match(one.summary,/在任 3 位監事至少要 2 位本人出席.*本次 2 位.*人數達/);
 const oral=f('協會的監事一共有五個，今天三個自己進來，這場監事的會能開始嗎？');
 a.match(oral.summary,/在任 5 位監事至少要 3 位本人出席.*本次 3 位.*人數達/);
 const depart=f('我們一般協會監事會，五位現任監事，本人三位到場，其中一個會議開始後離席，另有縣府一位列席。普通案只能算目前兩個監事嗎，可以把列席補進去表決嗎？');
 a.match(depart.summary,/在任 5 位.*至少要 3 位.*離席後剩 2 位.*人數不足/);
 a.match(JSON.stringify(depart.steps),/列席不能補出席.*清查動議.*宣布散會/);
 const missing=f('再問一下，我們確實是開監事會，不是理事會，有兩個監事到場，但我還不知道現在監事的在任總數。怎麼判斷可不可以開？',depart.boardAttendanceContext);
 a.equal(missing.boardAttendanceContext.roster,null);
 a.match(missing.summary,/已知 2 位監事本人在場.*有效在任監事有幾位/);
 a.equal(f('換題：普通合作社社員本人想委託另一名社員去社員大會，可以嗎？不是剛才的一般協會監事會。',missing.boardAttendanceContext),null);
});
