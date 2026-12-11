// 每日巡檢 2026-12-08 V-74：外縣市／外籍會員會費可否不同，不可答成能否入會或兩種費用的差別
const assert=require('assert');
const r=require('./round-fixes.js');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=/外縣市或外國籍會員的會費可不可以不一樣/;
for(const q of ['外縣市的會員入會費和常年會費可以跟本地會員不一樣嗎','外籍會員的會費可以收比較高嗎','外縣市會員的常年會費可以跟本地會員不同嗎','外國人當會員，會費可以多收嗎','外籍會員會費跟一般會員一樣嗎','外地會員的年費可以收高一點嗎']){
 const x=ans(q);assert(x&&T.test(x.title),q+' => '+(x&&x.title));
 assert(x.direct===true&&x.statutes.length===2);
}
for(const q of ['外縣市的人可以入會嗎','外籍人士可以當會員嗎','外縣市的人可以入會嗎，會費一樣嗎','入會費和常年會費是同一個嗎','外籍會員欠會費怎麼辦','外縣市會員退會，會費可以退嗎','公會的外縣市會員會費可以不同嗎','合作社外籍社員股金可以不同嗎']){
 const x=ans(q);assert(!(x&&T.test(x.title)),'不應接：'+q);
}
console.log('OK fee-origin');
// V-78：天災時問書面表決，要一併說明人團法第25條第4項的公告例外；一般問法不加
{const x=ans('天災大會開不成可以用書面表決代替嗎');assert(x&&x.summary.includes('第25條第4項'),'缺天災例外：'+(x&&x.title));}
{const x=ans('大會開不成可以用書面表決代替嗎');assert(!(x&&x.summary.includes('第25條第4項')));}
console.log('OK disaster');
