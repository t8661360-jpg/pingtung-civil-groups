const test=require('node:test'),a=require('node:assert/strict'),{associationGrossReceipt:f}=require('./association-account-seal');
test('distinguish permitted account from prohibited offset and clear the withdrawn question',()=>{
 const r=f('一般協會收到會費，要存協會自己的信用合作社戶。可否先扣出納代墊，再將差額存入？');
 a.match(r.summary,/不可以先扣.*帳戶可以用/);
 a.match(f('更正，只問帳戶能不能用，不再問扣代墊。',r.grossReceiptContext).summary,/^可以用協會名義/);
 a.match(f('只有普通協會可用名義戶存會費嗎？我只問信用合作社帳戶，不扣支出。').summary,/^可以用協會名義/);
 a.match(f('我們協會收了三千，出納之前墊五百印東西，可以從裡面拿五百剩的才存嗎？').summary,/不可以先扣/);
 a.equal(f('公司收了三千，出納之前墊五百印東西，可以從裡面拿五百剩的才存嗎？'),null);
 a.match(f('普通協會收會費3000說全部先存，但也說當場扣代墊500後才存，哪一種才是全數存，怎麼做才不互抵？').summary,/不算全額/);
 a.match(f('我們收會費扣代墊，準備只存差額，什麼團體我不清楚。').summary,/如果是一般協會.*您是哪一類團體/);
 a.match(f('我們是一般協會，一筆會費想扣印刷支出只存差額，另外本縣商業公會收入也能用信用合作社嗎？').summary,/全額.*除週轉金外.*不存信用合作社/);
 a.match(f('先問商業同業公會的收入可以存信用合作社嗎？另外一般協會會費可以扣代墊後只留差額嗎？').summary,/全額.*不存信用合作社/);
 a.match(f('一般協會和商業同業公會都說銀行帳戶，但請勿回答收支抵銷，我只想知道兩邊帳戶能不能是信用合作社。').summary,/可用協會名義.*不存信用合作社/);
 a.match(f('我們是普通協會，收的會費想先扣印刷費存差額；另一個不是商業同業公會，是普通合作社，可用信用合作社的帳戶嗎？').summary,/全額.*不能確認其信合社帳戶/);
 const bank=f('普通協會收到會費，可以先扣代墊再把剩的存進銀行的團體帳戶嗎？');
 a.match(f('更正，我只問帳戶能不能用，不再問扣代墊。',bank.grossReceiptContext).summary,/協會名義開立的銀行帳戶/);
 a.match(f('換一題，普通合作社的存款能用信用合作社嗎？不是協會會費。').summary,/不能用一般協會/);
 a.equal(f('不是一般協會，商業同業公會能從會費先扣代墊用信合社本會戶嗎？'),null);
});

test('account-only correction uses the positively stated institution rather than the negated one',()=>{
 const previous={accountType:'credit'};
 const q='更正，我只問帳戶能不能用，不再問扣代墊；';
 a.match(f(q+'不是信用合作社，是銀行的團體帳戶。',previous).summary,/協會名義開立的銀行帳戶/);
 a.match(f(q+'不是銀行，是信用合作社的團體帳戶。',{accountType:'bank'}).summary,/在信用合作社開立/);
 a.match(f(q+'並非信用合作社，而是郵局的團體帳戶。',previous).summary,/在郵局開立/);
 a.match(f(q+'不是信用合作社，是我不確定的其他帳戶。',previous).summary,/您指的是哪一種帳戶/);
});
