const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./voluntary-donation-vs-public-solicitation.js').route;
test('bare association actual unsolicited receipt does not need activity permit',()=>{
 const r=f('一般協會沒有公開募款，只有一位民眾主動來送善款。需要事前申請公開勸募嗎？協會還是要開收據並照實入帳嗎？');
 a.match(r.summary,/不用申請公開勸募/);a.doesNotMatch(JSON.stringify(r.refs),/第16條.*公益勸募/);
});
test('mixed designated receipt and public appeal keeps two separate branches',()=>{
 const r=f('屏東一般協會沒法院法人登記。一筆是已收、民眾自發指定用於長輩送餐，另一筆還沒收是想公開向不特定人募集買車。請分開說團體可否直接申請、主動款要不要留收據、能否把送餐款挪作車款、公開募集是否先取得許可。');
 a.match(r.summary,/不能以立案證書/);a.match(JSON.stringify(r.steps),/不自行挪給另一項/);a.match(JSON.stringify(r.steps),/留存根/);
});
test('scope correction to spontaneous does not trigger public end-of-activity report',()=>{
 const r=f('一般協會法人登記不確定，已收到一筆未曾公開徵求的指定捐款，明天想公開貼網址請不特定民眾捐，需要許可嗎？');
 const s=f('更正，只改後面那筆，我們沒有公開貼文也沒有對外邀捐，是對方自發，請問能不能還用公開勸募那一套？',r.voluntaryDonationContext);
 a.match(s.summary,/不用申請/);a.doesNotMatch(JSON.stringify(s),/活動期滿|開始後七日/);
 a.equal(f('換新題，不問捐款，會員大會紀錄怎麼送？',r.voluntaryDonationContext),null);
});

test('negated passive topic cannot steal authorised closeout query',()=>{
 a.equal(f('一般協會只問依法取得勸募許可的活動期滿後多久要公開徵信，不問主動捐贈。'),null);
});
