const assert=require('node:assert/strict');
const {route}=require('./association-mobile-fee-reconciliation');
const text=a=>[a.summary,...a.steps.flat()].join(' ');
function ck(q,r,prior){const a=route(q,prior);assert.ok(a,q);assert.match(text(a),r);return a;}
ck('協會可以用LINE Pay收會費嗎，要開收據嗎？',/正式收據.*業者審核.*與統編.*正式收據並留存根/);
ck('協會理事長拿自己 LINE Pay 收會費，手續費後批次轉入，收據開原額還淨額？',/不要繼續以私人錢包代收.*會費收據是 1,000 元.*手續費 30 元另列/);
ck('協會會員用網銀一次繳會費和活動報名費，一筆入帳和退款要怎麼留憑證？',/會費與活動費仍各自辨識.*核對退款原因/);
ck('更正，不是會費，是理事長先代墊、協會用公帳還他；可用 LINE Pay 餘額抵嗎？',/支出.*不開給代墊人的協會收入收據/);
ck('我們協會的郵局團體帳戶列理事長名，LINE Pay收會費行不行？',/不能僅據郵局能開立團體戶.*不能從平台審核推定屏東縣府同意/);
ck('不是協會，是一般合作社，轉帳繳股金和買商品，扣手續費，能用會費收據嗎？',/股款和購物款.*不照一般協會會費收據/);
const opts=ck('協會 LINE Pay 付款如何留憑證對帳？',/會費、活動報名費與代墊報支不同/);
for(const [i,c] of opts.choices.entries())assert.match(text(route(c.question)),[/收到會費/,/活動費仍各自辨識/,/報支.*不開給代墊人/][i]);
for(const q of ['協會可以用 LINE Pay 向不特定民眾公開募款，捐款收據怎麼開？','合作社欠股金何時能除名？','協會會員欠繳會費，是否可投票？'])assert.equal(route(q),null,q);
