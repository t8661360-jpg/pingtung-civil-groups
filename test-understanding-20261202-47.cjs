/* 理解把關 2026-12-02 第47輪：
   1.「預算書做好了，再來呢」難倒小屏 → normalizeQuestionU47 改寫為「做好了要送哪裡」
   2.「會員捐東西給協會可以列舉扣除嗎」被當團體名稱查名冊、「捐白米…報稅扣除」答成協會所得稅 → 捐款能不能抵稅（請洽國稅局）
   3.「監事長的任期跟縣議員一樣嗎」答成理事長連任幾次 → 理監事任期
   4.「預算通過了，要增加一筆支出／活動經費不夠，理事會可以決定（追加）嗎」答成理事會決議門檻、經費不足、大會人數 → 追加預算
   5.「協會廢止立案」被「會廢→會費」錯字修正改成「協會費止立案」→ 錯字修正不動「廢止、廢除」
   6.「社區協會改選，戶籍剛遷入不到半年的人可以投票嗎」答成未成年入會說明 → founder-member-eligibility 讓出
   7.「解散的協會招牌要拆嗎」答成會址要不要掛牌 → 掛牌規則遇解散、撤銷、廢止讓出（網站層另由 answer-guard 出選單） */
const r=require('./round-fixes.js');
const fm=require('./founder-member-eligibility.js');
const cp=require('child_process');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title||''))fail(q,'不應為「'+a.title+'」')};

/* 0 answer-guard.js 語法 */
try{cp.execFileSync(process.execPath,['--check','answer-guard.js'],{stdio:'pipe'})}catch(e){fail('answer-guard.js','語法錯誤')}

/* 1 做好了，再來呢 */
for(const q of ['我們預算書做好了 再來呢','預算做好了，接下來要幹嘛','決算書寫好了然後呢','預算表編好了，之後要怎麼做'])titleHas(q,'預算和決算每年都要提會員大會通過');
titleHas('收支決算表做完了，下一步呢','提大會通過後報縣府備查');
titleHas('工作報告做好了 再來呢','年度工作報告要經會員大會通過');
titleHas('預算書做好了要送哪裡','預算和決算每年都要提會員大會通過');   // 對照

/* 2 捐物資抵稅 */
for(const q of ['會員捐東西給協會可以列舉扣除嗎','捐物資給協會可以抵稅嗎','捐白米給社區協會可以報稅扣除嗎','捐衣服給協會有扣除額嗎','捐東西給協會可以抵稅嗎'])titleHas(q,'捐款能不能抵稅：這是稅務問題，請洽國稅局');
titleHas('廠商捐器材給協會可以列舉嗎','國稅局');
titleHas('有人捐東西給協會要入帳嗎','受贈的物資');   // 對照：不是問稅

/* 3 任期跟公職比 */
for(const q of ['監事長的任期跟縣議員一樣嗎','我們協會理事的任期和里長一樣長嗎','監事任期跟村長一樣嗎','常務理事的任期跟立委一樣嗎','監事會召集人任期和鄉長相同嗎'])if(!/任期多久$/.test(r.normalizeQuestion(q)))fail(q,'應改寫為任期多久，實際「'+r.normalizeQuestion(q)+'」');
if(/任期多久/.test(r.normalizeQuestion('理事長任期跟村長一樣嗎')))fail('理事長任期跟村長一樣嗎','理事長交給既有理事長任期答案，不改寫');   // 對照

/* 4 追加預算 */
for(const q of ['如果預算已經通過了，可是要增加一筆支出，理事會可以決定嗎','假如年度預算通過了，但是活動經費不夠，理事會可以追加嗎','預算通過後又多一筆支出，要開大會嗎','大會通過預算了，現在要額外支出一筆，理事會可以同意嗎','年度預算通過後經費不夠，理事會能追加嗎','如果會員大會已經通過預算，但是後來要追加，可以只開理事會嗎','大會通過預算後要增加支出怎麼辦'])titleHas(q,'預算不夠或超支');
titleHas('理事會要幾個人出席才能通過預算','理事會、監事會：過半數出席');   // 對照
titleHas('預算一定要大會通過嗎','預算和決算都要提會員大會通過');   // 對照
titleHas('辦活動經費不夠怎麼辦','協會經費不夠');   // 對照

/* 5 廢止不是會費錯字 */
for(const q of ['協會廢止立案怎麼辦','社區協會廢止立案後要怎麼辦','協會廢止立案後招牌要拆嗎','本會廢除這個辦法','協會廢止許可後財產怎麼辦'])if(/會費止|會費除/.test(r.normalizeQuestion(q)))fail(q,'廢止被改成會費');
titleNot('協會廢止立案怎麼辦','會費');
if(!/繳會費/.test(r.normalizeQuestion('繳會廢要多少')))fail('繳會廢要多少','會廢錯字仍要修正');   // 對照

/* 6 戶籍剛遷入能不能投票 */
for(const q of ['社區發展協會要改選，可是有人戶籍剛遷入不到半年，他可以投票嗎','社區協會改選，戶籍剛遷入的會員有投票權嗎','協會有會員戶籍才遷來兩個月，可以投票嗎','剛搬來的會員住不到一年可以投票選理事嗎','戶籍遷入不滿三個月的會員協會改選能投票嗎']){const x=fm.route(q);if(x&&/發起人、入會和投票/.test(x.title))fail(q,'不應答未成年入會說明')}
{const x=fm.route('已立案協會讓十七歲的學生入會，監護人同意後可以投票嗎');if(!x)fail('十七歲學生入會投票','對照：未成年仍要走發起人／入會說明')}

/* 7 解散後招牌 */
for(const q of ['解散的協會招牌要拆掉嗎','協會被撤銷立案，門口的牌子要拿下來嗎','協會解散了門口招牌怎麼處理','協會停止運作了，掛牌要撤嗎','協會廢止立案後招牌要拆嗎'])titleNot(q,'協會會址要不要掛牌或招牌');
titleHas('協會會址一定要掛招牌嗎','協會會址要不要掛牌或招牌');   // 對照

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261202-47 失敗 '+bad)}
console.log('test-understanding-20261202-47 全部通過');
