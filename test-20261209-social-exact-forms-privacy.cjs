const t=require('node:test'),a=require('node:assert/strict'),f=require('./annual-finance-filing').socialClosingForms;
t('spoken exact threshold and explicit recognized-but-unreceived correction',()=>{
 const p=f('我們一般協會上一年度權責制決算總收入剛好三百萬元，這次填哪個附件表式？');
 a.match(p.summary,/附件二/);
 a.match(f('協會去年應收應付都算進去後帳上決算正正三百萬，報表能用簡式的嗎？').summary,/附件二/);
 a.match(f('不是銀行存了多少，我問一般協會做好的全年決算，權責認列收入合計三百萬元整，附件一必用嗎？').summary,/附件二/);
 const z=f('更正，另外一筆一元已經達到收入認列條件，當年權責決算總收入是三百萬零一元，雖然還沒收。改用哪個表，收到才算嗎？',p.annualFinanceContext);
 a.match(z.summary,/3,000,001.*附件一.*不等實收/s);
});
t('exact form, unapproved final accounts, closed minutes and privacy are separate',()=>{
 const q='一般協會按權責發生制調整後的決算總收入是三百萬零一元，大會閉會但決算沒過，表用哪份、幾天內送會議紀錄、要把會員個人帳號和電話附在公開報表一起嗎？';
 const z=f(q);a.match(z.summary,/附件一.*未?能?列為已通過.*實際閉會後30日/s);
 a.match(z.steps.map(s=>s[1]).join(' '),/遮蔽無關的私人帳號、電話/);
 a.equal(f(q.replace('一般協會','商業同業公會')),null);
});
