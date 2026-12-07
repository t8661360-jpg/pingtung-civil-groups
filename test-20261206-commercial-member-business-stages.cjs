const {test}=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./commercial-member-business-stages');
const detail=(a,key)=>a.steps.find(([name])=>name.startsWith(key))?.[1]||'';
test('2026 commercial entity a full year does not automatically cancel company membership',()=>{
 for(const q of ['商業同業公會有公司正式停業滿一年且尚未復業。能自動註銷會籍嗎，報給誰？','商業同業公會有一家公司店門拉下來整整一年都沒有再營業，名冊是不是就可以刪掉？','商業同業公會的公司，不是永久廢業，也不是已經復業，已經暫時歇業一年沒開張。要怎麼處理會籍？']){
  const a=route(q);
  assert.match(a.steps[0][1],/不會自動註銷.+理事會通過.+報團體主管機關備查.+分送原發證機關/);
 }
});
test('same guild three cases treat fee suspension and not-yet-stopped as distinct',()=>{
 const a=route('商業同業公會甲公司欠費九個月警告後仍不繳且在當理事，乙公司只計畫停業，丙公司已停業滿一年未復業。三家要如何處理？');
 assert.match(detail(a,'甲｜'),/停權不是註銷會籍.+理事或監事者應解職/);
 assert.match(detail(a,'乙｜'),/沒有實際停業.+不能依第65條先註銷/);
 assert.match(detail(a,'丙｜'),/理事會通過.+分送原發證機關/);
 const b=route('只改丙，不是已滿一年，是停業十一個月，而且還沒復業。甲乙條件不變。',a.commercialMemberBusinessContext);
 assert.match(detail(b,'丙｜'),/停業未滿一年/);
 assert.equal(detail(b,'甲｜'),detail(a,'甲｜'));
 assert.equal(detail(b,'乙｜'),detail(a,'乙｜'));
});
test('five labeled companies use their correct owners, stages and a scoped correction',()=>{
 const a=route('甲商業同業公會有三家公司：A欠費三個月，B已勸告後欠費六個月，C停業十一月沒復業；乙縣商業會有D直接公司會員只是預計停業，E直接公司會員確實停業滿一年且未復業。請分五家判會籍、警告/停權、及註銷後要報哪些機關。');
 assert.deepEqual(a.steps.map(x=>x[0]),['A｜商業同業公會','B｜商業同業公會','C｜商業同業公會','D｜縣商業會','E｜縣商業會']);
 for(const [k,x] of [['A',/先勸告/],['B',/應警告/],['C',/未滿一年/],['D',/沒有實際停業/],['E',/分送原發證機關/]])assert.match(detail(a,k),x);
 const b=route('只更正 C：不是十一個月，目前已滿一年並且沒有復業；其他公司不變。公會要先做什麼、註銷去報誰？',a.commercialMemberBusinessContext);
 assert.match(detail(b,'C'),/理事會通過.+分送原發證機關/);
 assert.equal(detail(b,'D'),detail(a,'D'));
});
test('own activity is not member closure and unrelated organizations are outside this route',()=>{
 const a=route('換題：商業同業公會只是結束自己辦的一項共同事業，會員公司都還正常營業，需要讓會員退會或直接清算嗎？');
 assert.match(a.summary,/會員大會決議.+由公會承擔.+不等於公會本身解散/);
 for(const q of ['工業同業公會會員停業滿一年，何時註銷？','普通合作社停業一年未復業，社員要先退會嗎？','商業同業公會會員受永久停業處分，則怎麼退會？','商業同業公會代表更換後，理事席次和罷免的票數怎麼算？','只更正乙，停業十一個月。'])assert.equal(route(q),null,q);
});

{
 const route=require('./commercial-member-business-stages.js').route;
 for(const q of [
 '縣內商業同業公會的商號搬到同一公會組織區域內另一地址，業別沒變也繼續營業，是否必須退會？',
 '我們是商業同業公會的店家，就換一條街，還在這個公會的地盤，生意還是原本那行。要不要退掉重新加？',
 '不是搬出公會管轄，也沒關店，是商業同業公會會員原區內換個門牌。原本會籍可以留嗎？'
 ]){
 const out=route(q);
 require('node:assert/strict').match(out.summary,/單純換址不必退會或重新入會/);
 require('node:assert/strict').match(out.steps[0][1],/通知原公會更新會員會籍/);
 }
 const mixed=route('我們公司是縣內商業同業公會會員，是在區內搬店不是公會搬會址，行業沒改；會員要不要重辦、要不要更新登記和公會名冊、以前欠的會費怎麼辦？');
 require('node:assert/strict').match(mixed.steps[1][1],/地址變更本身不會讓已發生的會費自動消失/);
 for(const q of [
 '更正，這次這間商號是真的遷出原商業同業公會組織區域，新地點同業已開業。原來要不要退、新地有對應公會要不要入？',
 '商業同業公會不是會員的店家，公會本身在區內搬會址，會員會籍要怎麼辦？',
 '商業同業公會會員搬到不同業別，跟另一縣市的分公司要不要退會？'
 ])require('node:assert/strict').equal(route(q),null,q);
}
