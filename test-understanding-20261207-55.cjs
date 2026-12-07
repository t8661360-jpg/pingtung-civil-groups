/* 理解把關 2026-12-07 第55輪：
   1.「預算要大會通過嗎，如果大會來不及開，理事會先通過可以嗎」只答「要提大會通過」，沒答後半
      → 改答「來不及開大會，可先由理事會和監事會通過，事後提大會追認」（社會團體財務處理辦法第11條）
   2.「理事會開會的茶水費要怎麼核銷」被當成補助款（補助款能不能買餐點）→ 沒提補助、只講開會時不接補助規則
   3.「我當協會理事長又當合作社理事主席，可以嗎」被答成合作社理事會由誰召集 → 兼任規則認「又當／又是…理事」
   4.「合作社跟協會的理事長是同一人，可以嗎，要報哪個單位」只答兼任 → answer-guard：單獨的「可以嗎」是問前一句；
      後半問「要報哪個單位」答案沒談 → 明講後半沒把握（瀏覽器由 site-smoke 驗證） */
const r=require('./round-fixes.js');
const cp=require('child_process');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不應為「'+no+'」，實際「'+a.title+'」')};

for(const f of ['answer-guard.js'])try{cp.execFileSync(process.execPath,['--check',f],{stdio:'pipe'})}catch(e){fail('語法',f+' 語法錯誤')}

/* 1 大會來不及開，預算／決算先由理事會（理監事會）通過 */
for(const q of ['預算要大會通過嗎，如果大會來不及開，理事會先通過可以嗎','如果大會來不及開，理事會先通過預算可以嗎','大會來不及開，預算可以理事會先通過嗎','今年大會延期了，決算可以先由理監事會通過嗎','決算可以理事會先過，之後大會追認嗎','會員大會開不成，工作計畫跟預算可以先給理監事聯席會議通過嗎','大會沒辦法開，預算能不能先讓理事會通過','預算理事會先通過，事後大會再追認可以嗎'])titleHas(q,'來不及開大會，可先由理事會和監事會通過');
titleHas('預算要提會員大會通過嗎','預算和決算都要提會員大會通過');   // 對照
titleHas('預算要先給監事會看過嗎','預算和決算都要提會員大會通過');   // 對照
titleHas('理監事聯席會議可以代替大會通過預算嗎','不能代替');   // 對照
titleHas('決算什麼時候要送','年度終了後三個月內');   // 對照

/* 2 開會的茶水、便當怎麼核銷：不是補助款 */
for(const q of ['理事會開會的茶水費要怎麼核銷','會員大會的便當錢要怎麼核銷','監事會開會的點心費怎麼核銷','理監事會議的餐費可以核銷嗎','開會買的飲料要怎麼核銷'])titleNot(q,'補助款能不能買');
for(const q of ['補助款核銷茶水費可以嗎','核銷可以買便當嗎','補助活動的便當可以核銷嗎','補助款可以用在理事會的便當嗎'])titleHas(q,'補助款能不能買');   // 對照：有講補助

/* 3 協會理事長又當合作社理事主席 */
for(const q of ['我當協會理事長又當合作社理事主席，可以嗎','協會理事長又當合作社理事主席可以嗎','我在協會當監事，又是合作社的理事，可以嗎','一邊當協會理事一邊當合作社監事可以嗎','合作社理事主席同時當協會理事長行嗎'])titleHas(q,'協會理監事兼合作社理監事');
titleNot('協會理事要幾個人？合作社理事又是幾個人？','協會理監事兼合作社理監事');   // 對照：問人數
for(const q of ['合作社理事主席兼協會監事，可以嗎，要報給哪個機關','我當協會理事長又當合作社理事主席，可以嗎，要報哪個單位','合作社理事主席要報給哪個機關'])titleNot(q,'合作社理事會由誰召集');
for(const q of ['合作社理事會由誰召集','合作社理事會是哪個人主持'])titleHas(q,'合作社理事會由誰召集');   // 對照

/* 4 answer-guard：單獨的「可以嗎」是在問前一句 */
{ const src=require('fs').readFileSync('./answer-guard.js','utf8');
  if(!/TAG55/.test(src)||!/function fileHalf55/.test(src))fail('answer-guard','缺少 TAG55／fileHalf55'); }

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261207-55 失敗 '+bad)}
console.log('test-understanding-20261207-55 全部通過');
