const {test}=require('node:test'),a=require('node:assert/strict');
const {refundDeadlineRoute:r}=require('./cooperative-stock-exit');
const flat=x=>[x.summary,...x.steps.flat()].join(' ');
test('Explicit ordinary, completed out: answer the valuation and deadline with no choice',()=>{
 for(const q of ['普通合作社社員退社已經生效，股金什麼時候算、是不是一個月就得退？','我們一般合作社社員確定已退出，先前出資的社股金餘額要用哪天的財產來算，什麼時候才能領？','不是信用合作社，是普通合作社，退社已生效，股金一定要在三個月內退嗎？']){
  const x=r(q); a.match(flat(x),/營業年度終了.*第30條沒有一律一個月或三個月/);a.equal(x.choices,undefined);
 }
});
test('Credit named as possible not actual: both choices and correction keep the refund question',()=>{
 const x=r('我們是合作社，有社員想退股，但沒說是普通還是信用合作社，多久要退？');
 a.equal(x.choices.length,2);a.match(x.summary,/不能.*就套三個月/);
 const [ordinary,credit]=x.choices.map(y=>r(y.question,x.coopStockContext));
 a.match(ordinary.title,/一般合作社/);a.match(credit.title,/信用合作社/);
 a.match(credit.summary,/決議通過相關年度決算起三個月/);a.match(r('更正，其實是信用合作社。',ordinary.coopStockContext).summary,/三個月內退還/);
 a.match(r('更正，我不確定是哪一種。',credit.coopStockContext).title,/先確認/);
 a.equal(r('另問，一般協會退會會費能拿回來嗎？',credit.coopStockContext),null);
 a.equal(r("換一題，我們是信用合作社，不是普通合作社，退社社員減退股金，社員代表大會通過決算後多久可以退？",credit.coopStockContext),null);
});
test('Do not swallow independent issues or stand-alone explicit credit original path',()=>{
 for(const q of ['確認股金退還類型:credit','我們是信用合作社，退社社員減退股金，社員代表大會通過決算後多久可以退？','普通合作社社員退社已生效，股金看哪天算、能拿去抵他還沒繳的款嗎，理事會可不可以直接把金額在網路公布？','普通合作社退社還沒生效，股金是什麼時候退？'])a.equal(r(q),null);
});
