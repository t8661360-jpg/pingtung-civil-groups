const test=require('node:test'),a=require('node:assert/strict'),{countyActorMembership:f}=require('./commercial-chamber-join');
test('distinguishes the guild itself and each known company',()=>{
a.match(f('屏東縣商業同業公會已完成成立登記。公會本身應加入屏東縣商業會嗎？不要回答公司行號。').summary,/公會本身/);
a.match(f('我是說我們這個同業公會整個公會，不是下面某間店啦，要不要加屏東縣的商業會？').summary,/縣.*同業公會.*加入/);
a.match(f('不是我們會員公司要入公會；說的是屏東的商業同業公會自己，是不是要加入縣商業會？').summary,/公會本身/);
const p=f('有三種：本縣商業同業公會不加入屏東縣商業會，怎麼處理、能否照公司未入會罰鍰？一家實際營業有相符公會的商號應入何處、起算期限為何？另一家經確認無相符公會的公司可以直接進縣商業會嗎？');
a.match(p.summary,/應加入所在地縣.*有相符公會.*一個月內.*確無相符.*直接加入/);
a.match(p.steps[0][1],/不.*公司罰鍰/);
a.match(f('更正，剛才第二家公司不是沒有相符公會，已確認所在地有相符業別，也已實際開業，還能用沒有同業公會的理由逕入縣商業會嗎？',p.countyActorContext).summary,/不用無相符公會的理由/);
a.equal(f('不是我們的同業公會本身，是一家屏東公司想加入同業公會，要入哪個？'),null);
a.match(f('另問這家店已登記開業並確認有相符的商業同業公會，應當加入本地公會還是同一業別另加入縣商業會？').summary,/不用無相符公會的理由/);
a.match(f('是不是要加入？公司還是公會這個主體我沒說，說的也不確定是縣商業會還是其他商會。').summary,/請先確認要加入的是/);
a.equal(f('同業公會可以加入日本商會嗎？'),null);
a.equal(f('一般協會和醫師公會可以加入縣商業會嗎？'),null);
});
