'use strict';
const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-member-solicitation.js');
test('no permit blocks member solicitation despite the assembly vote',()=>{
 const r=route('屏東縣商業同業公會，只向自己的會員勸募捐款。會員大會已通過，但是主管機關還沒許可，可以現在就開始募嗎？');
 a.match(r?.summary??'',/不能先/);a.match(JSON.stringify(r.refs),/第69條/);
 a.match(route('不是發常年會費繳費單，是公會想叫自己會員樂捐，大會有過但縣府還沒點頭，可以先收嗎？',r.commercialMemberSolicitationContext)?.summary??'',/不能先/);
 a.match(route('不是發常年會費繳費單，是公會想叫自己會員樂捐，大會有過但縣府還沒點頭，可以先收嗎？')?.summary??'',/如果是商業同業公會.*不能先募/);
});
test('answer both entities, fees, and the scoped correction independently',()=>{
 const c=route('兩種團體混著問請分開：屏東縣商業會想向它的團體會員募捐，會員代表大會已過但未獲許可，是否能開募、還缺哪一步？同縣商業同業公會向自己的公司會員募捐，主管機關許可條件先假設具備但會員大會沒有決議，這樣可以嗎、能請理事會代嗎？另外這兩個團體向自家會員收常年會費都要當成募款申請嗎？');
 a.match(c?.summary??'',/縣（市）商業會.*尚未獲.*商業同業公會.*理事會不能代替/);
 a.match(JSON.stringify(c.steps),/常年會費不等於募捐/);
 const d=route('前半更正：縣商業會的會員代表大會也沒有通過，只是理事會通過，還沒申請許可。兩邊照原樣，先只答前半還缺什麼。',c.commercialMemberSolicitationContext);
 a.match(d?.summary??'',/還缺會員代表大會通過和主管機關許可/);a.doesNotMatch(d.summary,/商業同業公會/);
});
test('both conditions permit only in-scope member solicitation',()=>{
 a.match(route('商業同業公會的大會已正式通過、主管機關也已有效許可，現在僅按許可向自己的會員募，能開始嗎？')?.summary??'',/可以依有效許可/);
 for(const q of ['商業同業公會常年會費要怎麼定？','商業同業公會向社會大眾公開勸募可不可以？','一般協會向會員募捐的規定？','商業同業公會公益勸募所得一萬元可以付現嗎？'])a.equal(route(q),null,q);
});
