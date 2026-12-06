const test=require('node:test'),assert=require('node:assert/strict'),r=require('./commercial-paired-admission');
const base='兩個團體一起問：屏東縣已開業、有適當同業公會的公司甲，要先加公會還是縣商業會？另一家公司乙在縣內確定沒有適當公會，能不能以公司名義加入縣商業會？';
test('正序倒序、不把甲乙與公會有無寫死',()=>{
 for(const q of [base,'咱屏東有兩間公司都開始做了。甲這一行縣內找得到同業公會，乙這一行在縣內沒有。到底各要加公會還是縣商業會？','先說乙：開業了，屏東縣內沒有跟它同業的商業公會，不是有公會。甲已開業、同樣在屏東，縣內有相符公會。請分開說乙、甲應加入哪裡。']){
  const a=r(q);assert.match(a.summary,/甲應加入屏東相符業別的商業同業公會/);assert.match(a.summary,/乙應加入屏東縣商業會/);
 }
 const swapped=r('屏東兩家公司都營業了，甲確定沒有同業公會，乙縣內有對應的商業同業公會。各如何加入？');
 assert.match(swapped.summary,/甲應加入屏東縣商業會/);assert.match(swapped.summary,/乙應加入屏東相符業別的商業同業公會/);
});
test('只更正一家且不重問另一家；未知只給一家的分流',()=>{
 const x=r('普通公司甲、乙都在屏東有登記也開業。甲確定有相符公會，乙還不確定有沒有。先答甲，乙還要查什麼？');
 assert.match(x.summary,/甲應加入.*乙先確認/);assert.equal(x.choices.length,2);
 const a=r(x.choices[1].question,x.localGuildContext);assert.match(a.summary,/甲應加入屏東相符業別的商業同業公會.*乙應加入屏東縣商業會/);
 const b=r('只更正乙：乙也有相符的屏東商業同業公會了，不再是沒有。甲原本有公會不變，兩家公司分開說現在各應加入哪裡。',a.localGuildContext);
 assert.match(b.summary,/甲應加入屏東相符業別的商業同業公會.*乙應加入屏東相符業別的商業同業公會/);
});
test('月份代表條件以及非公司或不同主題不截攔',()=>{
 const a=r('甲乙都在屏東已開業，甲有相符同業公會、乙沒有。先分別說誰應入哪裡，甲多久內入會，乙公司自己派代表要派幾位及具什麼職務？');
 assert.match(a.steps[1][1],/一名負責人或經理/);assert.match(a.steps[0][1],/開業日起算一個月/);
 assert.equal(r('換題，一般協會會員大會紀錄閉會幾日報備？',a.localGuildContext),null);
 assert.equal(r('甲是工廠門市，乙是屏東公司沒公會，兩家如何入會？'),null);
});
