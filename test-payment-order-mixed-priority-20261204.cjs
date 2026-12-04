const test=require('node:test'),a=require('node:assert/strict');
const {receivedMixedOrder:f,route}=require('./association-payment-order');
const main='另問，不是合作社而是一般協會，收到法院支付命令只認一部分、送到舊會址由別人轉拿、同時要開大會補預算。異議去哪個機關、如何分部分、多久從哪起、資料怎麼留、沒開庭是否可以等、如果群組想貼整份公文可不可以、預算能不能重簽、改會址是否等於舊送達無效、現有會務紀錄要保留多久？';
test('prioritizes known actual order within a long mixed request, separately addressing association items',()=>{
 for(const q of [main,'一般協會同時要補預算，收到法院寄來的支付命令只爭一部分，從舊址轉收，找誰異議，能貼群組嗎？']){
  const r=f(q);a.match(r.summary,/合法送達後20日內向發命令的法院/);
  const b=r.steps.flat().join(' ');a.match(b,/部分.*金額或範圍/);a.match(b,/不能只憑舊址斷定無效/);a.match(b,/不要貼整份法院文書/);a.match(b,/補預算是另一件事/);
 }
});
test('does not intercept mere hypothesis, private debt collection or explicit corrections to hearing notice',()=>{
 for(const q of ['一般協會要開大會；沒收到法院支付命令，只收到廠商催款函，期限多久？','如果收到法院支付命令，協會開會預算異議多久？','不是法院支付命令，是開庭通知；協會同時要補預算，法院期限多久？','一般協會收到法院支付命令只對部分金額有異議，多久？','我們一般協會大會改選，對票數異議多久？'])a.equal(f(q),null);
 a.match(route('不是法院支付命令，是法院開庭通知，協會可以不去嗎？',true).summary,/不是支付命令/);
});
