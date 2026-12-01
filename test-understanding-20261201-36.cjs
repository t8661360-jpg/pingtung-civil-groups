/* 理解把關 2026-12-01 第36輪：
   1.「理事長咧欲換人，愛去縣府辦啥物」原本配「罷免理事長」：罷免規則排除問手續、縣府、文件且沒有不滿或罷免字眼的；submitWhere 讓出理事長換人；chairChangeTodo 補「辦什麼、去縣府」
   2.「理事長解散LINE群組可以嗎」原本配「理事長不能自行解散協會」：chairDissolve 排除解散對象是群組、粉專、讀書會、球隊等
   3.「改選的時候選務人員要給工作費嗎」原本配「要不要成立選務小組」：選務、監票規則與理監事出席費規則排除工作費、便當、酬勞；answer-guard 第41輪把關 */
const r=require('./round-fixes.js');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};

/* 1 理事長換人後的手續 */
for(const q of ['理事長咧欲換人，愛去縣府辦啥物','理事長要換人要去縣府辦什麼','我們理事長要換人了，要送什麼文件','理事長換人了，要去社會處辦哪些','阮理事長欲換人，手續按怎','理事長換人要去縣府嗎','理事長要換人要辦什麼'])titleHas(q,'^理事長換人之後要辦的事');
for(const q of ['會員對理事長不滿想換人','想把理事長換掉要怎麼做','怎麼罷免理事長'])titleHas(q,'罷免理事長');
titleHas('文件要送去哪','文件送到屏東縣政府社會處');

/* 2 解散的是群組、小組，不是協會 */
for(const q of ['理事長解散LINE群組可以嗎','理事長可以把協會的LINE群組關掉嗎','協會的粉專理事長可以自己刪掉嗎','理事長要把讀書會解散','協會的球隊理事長可以自己解散嗎','理事長想把工作小組解散'])titleNot(q,'理事長不能自行解散協會');
for(const q of ['理事長可以自己解散協會嗎','理事長想自己把協會收掉可以嗎','理事會可以決議解散協會嗎'])titleHas(q,'解散');
titleHas('理事長可以自己解散協會嗎','理事長不能自行解散協會');

/* 3 選務人員的錢 */
for(const q of ['改選的時候選務人員要給工作費嗎','選務人員的便當錢誰出','選務小組可以領車馬費嗎','監票員要給酬勞嗎','選務人員工作費多少錢','開票人員的誤餐費可以報帳嗎'])titleNot(q,'選務小組|選務人員要在選舉時確定|監票人員|無給職');
titleHas('改選要不要成立選務小組','選務小組');
titleHas('選舉辦法一定要訂嗎','選舉辦法');
titleHas('監票人員要找誰','選務人員要在選舉時確定');
titleHas('改選要不要設監票','監票人員');
titleHas('理事可以領車馬費嗎','無給職');
titleHas('監事可以領出席費嗎','無給職');

if(bad)throw new Error(bad+' 題不符');
console.log('test-understanding-20261201-36 全部通過');
