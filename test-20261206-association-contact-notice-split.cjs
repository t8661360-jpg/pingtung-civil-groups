const {test}=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-contact-and-notice-split');
const contact=require('./association-contact-and-records').route;
const notice=require('./association-notice-dispatch-delivery').socialNoticeTimeline;
const r=(q,p)=>route(q,p?.associationContactNoticeSplitContext,contact,notice);
const join=a=>a.steps.map(x=>x[0]+x[1]).join(' ');
test('known meeting and own-contact countdowns are all preserved',()=>{
 for(const q of [
 '普通協會會員要查自己留的電話、上次會員大會已閉會的紀錄要何時報、下次普通理事會七日前寄通知五日前收到有沒有逾期？',
 '我們一般協會，我想看協會留的本人手機，前次會員大會已散會，紀錄幾天要送？下一場理事會開會前一星期就發通知，晚兩天收，算不算太晚？',
 '普通協會，不是看別人的電話，是查我自己的電話。上次會員大會已閉會，紀錄幾日內報？新理事會會前七天寄、五天才收到，符合期限嗎？']){
   const a=r(q);
   assert.match(join(a),/7 日發出.+符合一般期限.+30 日內報主管機關.+受理後 15 日內/);
   assert.doesNotMatch(join(a),/不要把他人聯絡資料整份公開/);
   assert.equal(a.steps.filter(x=>x[1].includes('30 日內報團體主管機關')||x[1].includes('30 日內報主管機關')).length,1);
   assert.equal(a.steps.some(x=>x[0].startsWith('理事會、監事會或聯席會議紀錄')),false);
 }
});
test('unknown contact first answers notice and records; buttons do not erase dates',()=>{
 const a=r('普通協會會員不知道是看本人的電話還是全名冊，前次會員大會已閉會，紀錄要多少天內報；下次理事會前七日寄、前五日才收到，有沒有逾期？');
 assert.equal(a.choices.length,2);
 assert.match(join(a),/符合一般期限.+30 日內報主管機關.+先確認/);
 assert.doesNotMatch(join(a),/受理後 15 日/);
 const b=r(a.choices[1].question,a);
 assert.match(join(b),/符合一般期限.+30 日內報主管機關.+依法供會員閱覽/);
 assert.doesNotMatch(join(b),/受理後 15 日/);
});
test('only new-meeting correction applies, known independent facts and open choice retained',()=>{
 const a=r('普通協會會員不知道是看本人的電話還是全名冊，前次會員大會已閉會，紀錄要多少天內報；下次理事會前七日寄、前五日才收到，有沒有逾期？');
 const b=r('只更正下次理事會，不是會前七天發，是六天前才寄；原本的大會紀錄和查閱不變。',a);
 assert.match(join(b),/6 日才發出，未達.+30 日內報主管機關/);
 assert.equal(b.choices.length,2);
 const c=r(b.choices[0].question,b);
 assert.match(join(c),/未達.+30 日內報主管機關.+受理後 15 日/);
 assert.equal(r('換題：商業同業公會公司停業滿一年仍未復業',c),null);
 assert.equal(r(b.choices[0].question),null);
});
test('does not take over another body or county-held release request',()=>{
 for(const q of ['普通合作社社員要查自己的電話、大會已閉會、理事會通知已寄。','普通協會會員向縣府依政府資訊公開法查會員電話，另一場通知何時寄？','一般協會監事會前一日寄出通知。'])assert.equal(r(q),null,q);
});
