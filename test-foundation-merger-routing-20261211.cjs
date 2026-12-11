const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./foundation-merger-routing');
const s=x=>JSON.stringify(x.steps);
test('foundation creditor protections use their own two-month clock',()=>{
 const v=r('兩家民間財團法人合併已許可，要公告財產目錄和通知債主嗎？');
 a.match(s(v),/10日.*個別通知.*2個月.*書面.*相當擔保/);
});
test('negated cooperative and correction preserve court filings and employment',()=>{
 const v=r('我們不是合作社，是財團法人合併，還有沒能留用的員工。請說何種登記與給付。');
 a.match(s(v),/法院.*承受權利義務日30日前.*收到後10日.*給付預告期間工資/);
 const n=r('更正，員工原來書面不同意留用，登記照舊。',v.foundationMergerContext);
 a.match(s(n),/法院.*不同意留用/);
});
test('does not intercept a different entity, actual combined cases or establishment',()=>{
 for(const q of ['一般合作社合併，員工留用及登記','基金會怎麼成立','基金會和協會分別要問合併後法院登記','更正，我們不是基金會，是合作社，員工留用'])a.equal(r(q,{filing:true,labor:true}),null,q);
});
