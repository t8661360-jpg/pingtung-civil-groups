const a=require('node:assert/strict'),{commercialRepresentativeBankruptcy:r}=require('./chair-candid-questions');
const g='商業同業公會的會員代表';
for (const x of [g+'已由法院宣告個人破產、尚未復權，他可繼續當代表嗎？','我們同業公會，公司派的那位已經被法院判破產，還沒拿回權利，那位還能替公司當會員代表嗎？','不是公司倒閉，公司照常營業，是它派去商業同業公會的代表已被法院宣告個人破產、未復權，這個人還有代表資格嗎？',g+'個人被法院宣告破產、尚未復權，又兼任監事。怎麼處理？']){
 const o=r(x);a.match(o.summary,/不能繼續當代表.*不是公司會籍/);a.match(JSON.stringify(o.steps),/另派.*主管機關.*解任.*遞補/);
}
a.match(r(g+'只有向法院聲請個人破產，法院尚未宣告。').summary,/不會因這項聲請失去/);
a.match(r('同一情況更正：個人已獲正式復權，監事席呢？',true).summary,/重新派任.*不會自動恢復/);
a.equal(r('同一情況更正：已依法復權。'),null);
const z=r(g+'聽說破產，不知道法院有沒有宣告，還能投票嗎？');
a.equal(z.choices.length,3);
for(const [i,m] of [/不能繼續當代表/,/不會因這項聲請失去/,/不會自動恢復/].entries())a.match(r(z.choices[i].question).summary,m);
for(const x of ['商業同業公會的公司本身已被宣告破產，會員代表如何處理？','一般協會已登記為法人，無法清償要破產？','商業同業公會會員代表只有聲請監護宣告？','縣商業會直接會員破產而代表要更換？','商業同業公會甲公司會員代表個人破產未復權，乙公司仍正常，要一起怎辦？'])a.equal(r(x),null);
