/* 理解把關 2026-12-01 第43輪：
   1.「外縣市的人可以入我們屏東的協會嗎」難倒小屏（normalize 只認「入協會」，規則只認「住外縣市」）
   2.「協會要遷會址也要改名稱，要分兩次大會嗎」只答會址 → 兩項並答（會址理事會、改名大會修章）
   3.「我是公會會員代表，也是社區發展協會理事，兩邊開會撞期要去哪邊」答成兩個社區協會會籍 → 讓出
   4.「會員繳不出會費，可以用做義工抵嗎，章程沒寫」答成章程裡會費怎麼寫 → 服務抵會費
   5.「協會辦活動跟公所申請補助，結案要開大會通過嗎」答成重複申請、核銷文件、出席門檻 → 讓出（缺題） */
const r=require('./round-fixes.js');
const mixed=require('./verified-mixed-questions.js');
const cm=require('./community-multiple-membership.js');
const vt=require('./volunteer-team-governance.js');
const ge=require('./grant-evidence-and-privacy.js');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不應為「'+a.title+'」')};
const isNull=(name,f,q)=>{const a=f(q);if(a)fail(q,name+' 應讓出，實際「'+a.title+'」')};

/* 1 外縣市入會 */
for(const q of ['外縣市的人可以入我們屏東的協會嗎','外地的人可以入我們的協會嗎','其他縣市的人能加入我們協會嗎','別縣市的人可以當我們協會會員嗎','阮毋是屏東人，會使入恁的協會無','我住高雄，可以入你們的社團嗎','外縣市的人可以入會嗎'])titleHas(q,'外縣市或外國籍的人能不能入會');
titleNot('外縣市的人可以當志工嗎','能不能入會');   // 對照：志工仍交給志工答案

/* 2 遷會址＋改名稱 */
for(const q of ['我們協會要遷會址也要改名稱，要分兩次大會嗎','協會要搬會址又想改名，可以一次大會處理嗎','協會改名稱也要遷會址，要開大會嗎','遷會址跟改名稱要開幾次大會','我們想換會址順便更名，要開幾次大會']){
 const a=mixed.answerMixed(q);if(!a||!/遷會址又改名稱/.test(a.title))fail(q,'混合模組應兩項並答，實際「'+(a&&a.title)+'」');
 titleNot(q,'^會址搬家要不要開會員大會|^搬家要不要先開理事會|^協會搬家或租辦公室');
}
{const a=mixed.answerMixed('協會要遷會址，要怎麼辦');if(!a||/改名/.test(a.title))fail('協會要遷會址，要怎麼辦','對照：只遷會址仍答登記會址');}
titleHas('協會要改名稱要開大會嗎','協會名稱可以改嗎|協會改名');   // 對照
titleHas('會址搬家要不要開會員大會','會址搬家要不要開會員大會');   // 對照

/* 3 公會＋社區協會撞期 */
for(const q of ['我是公會的會員代表，也是社區發展協會理事，兩邊開會撞期要去哪邊','我在兩個社區協會都當理事，兩邊同一天開會要去哪邊','社區協會和公會同時開會，我要去哪一邊','兩個社區發展協會開會時間衝突，我要去哪個','我是公會會員也是社區協會會員，可以兩邊都參加嗎'])isNull('兩個社區協會會籍模組',cm.route,q);
if(!cm.route('我是甲社區發展協會的會員，可以再加入乙社區發展協會當會員嗎'))fail('甲乙社區協會','對照：兩個社區協會會籍仍應回答');

/* 4 服務抵會費 */
for(const q of ['會員繳不出會費，可以用做義工抵嗎，章程沒寫','會員可以用當志工來抵會費嗎','會費可以用勞務抵嗎','沒錢繳會費，來協會幫忙可以抵嗎','會員來當志工可以折抵常年會費嗎','做志工可以免繳會費嗎'])titleHas(q,'志工服務可不可以抵會費');
{const a=A('章程裡會費要怎麼寫');if(!a||!/章程裡會費怎麼寫|會費/.test(a.title))fail('章程裡會費要怎麼寫','對照：章程會費仍應回答');}
for(const q of ['會員可以用當志工來抵會費嗎','志工服務可以抵會費嗎'])isNull('志工隊模組',q=>vt.route(q),q);

/* 5 補助結案、核銷要不要大會／理事會通過 */
for(const q of ['協會辦活動跟公所申請補助，結案要開大會通過嗎','補助案結案要不要經過會員大會','補助核銷要理事會通過嗎','補助成果報告要大會同意嗎','申請補助要先經理事會通過嗎','補助結報需要理監事會審核嗎'])titleNot(q,'重複申請|^補助核銷：計畫做完|出席才能開|過半數出席|縣府補助的核銷');
for(const q of ['補助成果報告要大會同意嗎','補助結案要理事會通過嗎'])isNull('補助成果公開模組',q=>ge.route(q),q);
titleHas('補助核銷要附什麼','補助核銷');   // 對照
titleHas('同一個活動可以同時跟公所和縣府申請補助嗎','重複申請');   // 對照
titleHas('會員大會要多少人才能開','過半數出席');   // 對照
titleHas('理事會要幾個人出席才能開','過半數出席');   // 對照

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261201-43 失敗 '+bad);}
console.log('test-understanding-20261201-43 全部通過');
