const test=require('node:test'),a=require('node:assert/strict'),{plainMinuteRequest:r}=require('./association-record-disclosure.js');
const q='我們是立案的一般協會，會員大會剛散會，大會只公布修章表決結果不讓會員查決議，可以先去會址看完整決議嗎，結束後縣府的備查期限怎麼算？';
const f='不是大會，改問監事會已表決的決議；我會員到會址可以先看嗎、承辦收件號可以當作我看過嗎、需要留影本才能核身嗎？';
test('現任會員約查大會紀錄與閉會後備查時鐘',()=>{
 const x=r(q);
 a.match(x.summary,/現任會員可向協會約查.*不代替.*實際閉會後30日/);
 a.match(x.steps.flat().join(' '),/不可虛構會議紀錄/);
});
test('改問監事會而非遷址，不混用大會或猜身分',()=>{
 const prior=r(q).associationDisclosureRecordContext,y=r(f,prior);
 a.match(y.summary,/監事會紀錄.*不一律比照/);a.match(y.steps.flat().join(' '),/不推定一律要留影本/);a.equal(r(f),null);
 for(const s of ['一般協會我要正式搬會址，會員大會紀錄要備查嗎？','我們是商業同業公會，會員大會剛散會，想去會址約看決議或等縣府回函嗎？','一般協會現任會員要向縣府申請政府公開的大會紀錄，不等回函能查嗎？','我已退會，一般協會的監事會決議想看、場地在哪裡？','一般協會監事要核帳，能先拿原始憑證嗎？'])
 a.equal(r(s,prior),null,s);
});
