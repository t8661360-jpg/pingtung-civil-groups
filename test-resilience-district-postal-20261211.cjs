const {test}=require('node:test'),a=require('node:assert/strict');
const {route:d}=require('./commercial-district-premeetings.js'),{route:m}=require('./association-mail-election-calendar.js');
test('the source and boundary stay explicit in the short district question',()=>{
 const r=d('縣商業會有300個公司、行號直接會員代表，另有60個公會代表。草案說三百以上就可以，但我沒說是哪個草案；目前能依法分區嗎？');
 a.match(r.summary,/300 名未超過 300.*草案不當作現行規定/);
 a.equal(d('縣商業會各區要如何申請入會？'),null);
});
test('mixed response answers the confirmed guild and carries a bare chamber count',()=>{
 const r=d('屏東縣商業會總代表達310，多少是直接公司行號代表沒查到；縣同業公會有301名會員代表。兩個都想分區先開預備會。');
 a.match(r.summary,/同業公會：有 301.*只需確認/);
 const f=d('補充，縣商業會那一組公司、行號直接會員代表只有299，是否仍能把團體會員加一起分區選？',r.commercialDistrictContext);
 a.match(f.summary,/299 名未超過 300/);a.doesNotMatch(f.summary,/只需確認/);
});
test('unverified change and LINE as ballot never displace paper and timing',()=>{
 const r=m('新問題：一般協會章程允許通訊改選，官方說開票30日前寄，網路傳20天的新版不知是否生效。開票前20日寄出紙本選票、LINE作投票，可以用嗎？');
 a.match(r.summary,/20 日寄紙票，不足 30 日.*LINE.*不能取代.*未確認生效/);
 const f=m('更正，紙票開票前三十天正式寄出，LINE只做提醒，不收電子票。章程跟45日審名冊都按規定，剩下需要確認什麼？',r.associationMailCalendarContext);
 a.match(f.summary,/30 日寄紙票，符合.*額外提醒/);a.doesNotMatch(f.summary,/不足|法定紙本通訊選票/);
});
