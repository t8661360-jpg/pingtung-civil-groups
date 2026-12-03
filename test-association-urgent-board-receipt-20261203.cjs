const test=require('node:test'),a=require('node:assert/strict'),{boardNoticeReceipt:f}=require('./association-notice-dispatch-delivery');
const q='我們一般協會想在下星期五臨時開理事會，沒有緊急事故，通知要早幾天、要寫哪幾項、哪些人要收到？';
const next='同一場理事會更正有緊急事故，預定隔天開，昨天只是把通知按寄出但今天有人還沒收到。例外是算寄出還是送達、通知沒到能直接開嗎、紀錄是否要照實記？';
test('nonurgent board notice then urgent actual-receipt correction',()=>{const out=f(q);a.match(out?.summary??'',/七日前通知/);const r=f(next,out.noticeReviewContext);a.match(r?.summary??'',/前一日確實送達.*不只看寄出/);a.match(JSON.stringify(r.steps),/不補作不存在的出席或決議/);a.equal(f(next),null);});
test('new group or government process does not inherit prior board',()=>{const prior=f(q).noticeReviewContext;for(const x of ['換題，普通合作社社員大會提前幾天通知？','補充，縣府公文昨天寄出有人沒收到，如何算送達？','更正是一般協會監事會，臨時開會遇緊急事故'])a.equal(f(x,prior),null,x);});
test('an express denial of urgency does not inherit a possible exception',()=>{const r=f('補充，確定沒有緊急事故，但昨天寄出今天還沒收到通知，怎麼辦？',f(q).noticeReviewContext);a.match(r?.summary??'',/沒有緊急事故.*七日前/);});
