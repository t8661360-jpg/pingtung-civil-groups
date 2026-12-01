/* 理解把關 2026-12-01 第35輪：
   1.「我想成立一間公司」原本配「怎麼成立社會團體」：outOfScope 加公司分流（公司法§5），協會開公司、公司董事改選照舊
   2.「我們想請前任理事長當名譽理事長，章程沒寫可以嗎」原本難倒小屏：名譽職規則補「想請、請…當、章程沒寫、可以有」
   3.「我是社區發展協會的理事，也是農會的會員代表，兩個可以同時當嗎」原本配農會代表選法：農會代表模組、會員代表兼理事、代表制門檻三條規則排除跨團體兼任，改出固定用語（知識庫缺題）
   4.「改選完理事長要請大家吃飯，錢可以從協會出嗎」原本配選舉異議：選舉異議模組、監事動用經費規則排除選後聚餐經費，改出選單或固定用語（知識庫缺題） */
const r=require('./round-fixes.js');
const {farmerRepresentative}=require('./farmer-association-representative.js');
const eop=require('./election-objection-preservation.js').route;
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};

/* 1 公司分流 */
for(const q of ['我想成立一間公司','我要開公司要去哪裡登記','公司怎麼成立','想開一家公司要辦什麼','我想申請公司登記','創立新公司要找誰'])titleHas(q,'^公司不是這個櫃檯');
titleHas('協會可以開公司嗎','協會不能自己登記開公司');
titleHas('公司董事改選要報哪裡','公司董事改選');
titleNot('公司行號要加入商業同業公會嗎','^公司不是這個櫃檯');
titleNot('成立協會要幾個人','^公司不是這個櫃檯');

/* 2 名譽理事長、顧問 */
for(const q of ['我們想請前任理事長當名譽理事長，章程沒寫可以嗎','協會可以有名譽理事長嗎','想請老會員當顧問可以嗎','章程沒寫顧問，可以聘顧問嗎','想設一個榮譽理事長可以嗎','可不可以有顧問'])titleHas(q,'顧問、名譽理事長：人民團體法沒有規定');
titleHas('名譽理事長可以投票嗎','投票權');
titleHas('名譽理事長可以領車馬費嗎','可不可以領錢');

/* 3 跨團體兼任（協會＋農會、漁會） */
for(const q of ['我是社區發展協會的理事，也是農會的會員代表，兩個可以同時當嗎','我當協會理事長又是漁會會員代表，可以兼嗎','協會理事可以同時當農會理事嗎','我是協會監事也是農會會員代表，兩邊都可以當嗎','公會理事也是農會代表，可以同時當嗎']){
 if(farmerRepresentative(q))fail(q,'不該進農會代表選法模組');
 titleNot(q,'會員代表能否兼任理事|會員代表制');
}
titleHas('會員代表可以兼任理事嗎','會員代表能否兼任理事');
titleHas('會員代表制什麼時候可以採用','會員代表');
if(!farmerRepresentative('農會會員代表怎麼選'))fail('農會會員代表怎麼選','農會代表模組應該照答');
if(!farmerRepresentative('我是協會會員，想參選農會會員代表要怎麼登記'))fail('我是協會會員，想參選農會會員代表要怎麼登記','登記題應照答');

/* 4 選完聚餐的錢 */
for(const q of ['改選完理事長要請大家吃飯，錢可以從協會出嗎','選完理監事要聚餐，可以用協會的錢嗎','當選後慶功宴的錢可以報帳嗎','改選結束辦桌的費用協會可以出嗎','選舉完請會員吃飯，可以用會費嗎']){
 if(eop(q))fail(q,'不該進選舉異議模組');
 titleNot(q,'監事不能動用|選舉爭議|選舉異議');
}
if(!eop('有候選人請會員吃飯，選舉結果可以異議嗎'))fail('有候選人請會員吃飯，選舉結果可以異議嗎','賄選異議應照答');
titleHas('監事可以自己動用協會的錢嗎','監事不能動用會內經費');

if(bad)throw new Error(bad+' 項失敗');
console.log('test-understanding-20261201-35 全部通過');
