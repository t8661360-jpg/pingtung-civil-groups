const a=require('node:assert/strict');
const b=require('./association-chair-term-seal-filing.js').route;
const f=require('./association-finance-inventory-download.js').route;
const x=b('協會的新任理事長已經選好，任期還沒開始，銀行印鑑可以先變更嗎？會員大會的改選紀錄要幾天內送？');
a.match(x.summary,/新任代表權尚未生效.*從大會閉會算/);
a.match(x.steps.flat().join(' '),/閉會後30日內.*異動後30日內.*就任後15日/);
a.equal(b('協會已換好負責人，銀行新開帳戶要改印鑑嗎？'),null);
const y=f('屏東協會有資產負債表，可以不交財產目錄嗎？決算到哪裡下載表格？');
a.equal(y.choices.length,2);
a.equal(y.actions[0].sub,'常年會');
const [hi,lo]=y.choices.map(x=>f(x.question));
a.match(hi.summary,/不能取代財產目錄/);
a.match(lo.summary,/可以|可用附件二/);
a.match(f('協會年度決算總收入剛好300萬元，資產負債表可以取代財產目錄？').summary,/可用附件二/);
a.equal(f('協會年度決算總收入300萬元以上，資產負債表可以取代財產目錄？').choices.length,2);
a.equal(f('合作社決算資產負債表和財產目錄都要嗎？'),null);
for(const q of ["我只想知道一般協會資產負債表算不算年度決算附件，還需要交現金出納表嗎？","一般社會團體要報年度決算，現金流量表跟資產負債表都要交嗎？","我們一般協會年度決算總收入剛好300萬元，資產負債表要交嗎，還有現金出納表？"]){
  const r=f(q);
  a.match(r.title,/資產負債表是表件，現金出納表不是四表之一/);
  a.match(r.steps[0][1],/收支決算表、資產負債表、財產目錄和基金收支表/);
  a.match(r.steps[1][1],/含300萬元/);
  a.equal(r.choices,undefined);
}
a.match(f("我們一般協會年度決算總收入剛好300萬元，資產負債表要交嗎，還有現金出納表？").summary,/已知年度決算總收入不超過300萬元.*附件二簡式/);
a.equal(f("商業同業公會年度決算要送資產負債表和現金出納表嗎？"),null);
