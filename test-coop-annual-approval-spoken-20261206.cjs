const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./cooperative-assembly-calendar.js').actualCoopAccountsStage;
const t=x=>[x?.summary,...(x?.steps||[]).flat()].join(' ');
test('spoken annual accounts heard only, reordered words, supervisor stamp separate',()=>{
 for (const q of [
 '我們一般合作社啦，去年那本帳監事有蓋章，可是開大會只聽過，沒說好，能不能先拿去當作有過？',
 '帳上面監事章先蓋了，普通合作社的大會沒有表決同意那一份決算，那先送成已通過行不行？',
 '我們是普通合作社，大會那天大家聽報告但沒說過，監事簽名了。去年帳可以先交成已過嗎？等哪個會議真正承認、之後多久內報給誰？'
 ]) {const r=f(q);a.equal(r.coopActualStageContext.stage,'pending');a.match(t(r),/還沒有起算.*監事簽名都不等於大會承認.*一個月內以書面報該管主管機關/);}
});
test('positive correction and chair signature keep actual approval date',()=>{
 const q='更正：這個普通合作社的年度決算其實已經社員大會承認，只是主席後來才補簽，請問一個月內從哪天算、以何形式報備、是否需要為了補簽重開大會？假定原大會程序有效且沒有改決議。';
 for (let p of [undefined,{stage:'pending'}]) {
  const r=f(q,p);a.equal(r.coopActualStageContext.stage,'approved');a.match(t(r),/實際承認後一個月內書面報備.*單純晚簽不必再開會/);
 }
 const r=f('更正：還是同一間普通合作社，年度決算當天其實已正式承認，沒有改內容，只是主席後來才簽。從承認還是補簽起算？要書面向誰報？',{stage:'pending'});
 a.equal(r.coopActualStageContext.stage,'approved');
});
test('do not manufacture missing decisions or cross-apply to other groups',()=>{
 a.match(t(f('普通合作社要算年度書類備查的最後一天，已確定社員大會合法承認，但忘了日期。請先回答一個月是從哪一件事起算、再只問需要補哪一天。')),/實際承認後一個月.*請補社員大會實際承認決算的日期/);
 a.equal(f('換新題：一般協會會員大會已開完但沒有通過年度決算，該場會議紀錄要等決算通過後才報嗎？',{stage:'approved'}),null);
 a.equal(f('信用合作社的年度決算已經社員大會承認，只是主席後來補簽，從哪天算？'),null);
 a.equal(f('普通合作社年度決算如果社員大會正式承認，何時報備？'),null);
});

test('approval followed by an elapsed month does not permit backdating',()=>{
const r=f('換新題：普通合作社的社員大會已正式承認年度決算，現在已過一個月，可以把主席簽名日期提前一點讓它仍在期限嗎？');a.match(t(r),/不能倒填.*盡快向原登記的主管機關說明/);
});
