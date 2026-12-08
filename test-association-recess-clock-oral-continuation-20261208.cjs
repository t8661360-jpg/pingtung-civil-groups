const {test}=require('node:test'),a=require('node:assert/strict');
const {route:f}=require('./association-closed-records-and-notice.js');
const mixed='不是換一場，也還沒散會。普通協會會員大會下週再接，決算還沒表決，紀錄什麼時候送，要寫通過嗎？';
test('explicitly pending assembly and an unvoted report must both survive the close correction',()=>{
 const q=f(mixed);
 a.match(q.summary,/還沒開始算.*尚未表決/);
 const r=f('更正，昨天其實已正式閉會，不會續開了。紀錄期限怎麼算？',q.closedRecordNoticeContext);
 a.match(r.summary,/實際閉會起算.*30 日.*尚未表決/);
});
test('colloquial continuation, missing group and unrelated contexts',()=>{
 a.match(f('我們一般協會大會按了暫停，下禮拜同一場繼續，現在要先報紀錄嗎？').summary,/還沒開始算/);
 a.equal(f('中間休會，現在要報紀錄嗎？'),null);
 a.equal(f(mixed.replace('普通協會','商業同業公會')),null);
 a.equal(f('更正，昨天其實已正式閉會，不會續開了。紀錄期限怎麼算？'),null);
});
