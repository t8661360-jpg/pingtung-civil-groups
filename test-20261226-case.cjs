'use strict';
/* 2026-12-26：案情推理（case-reason.js）。
   民眾一次講一段情況、問好幾件事，句子裡有日期和人數；這一層先看懂每個數字是什麼，再照條文算。
   這裡檢查：
   1. 看懂：日期和人數各自是什麼（原本常看錯的句子都在這裡）。
   2. 算對：每一條規則的日期、門檻；月底、跨年、閏年。
   3. 對得到條文：答案裡引用的每一條都在 data/statutes.json.gz，而且原文真的有那個數字。
   4. 不亂接：合作社、公會，以及沒有日期也沒有人數的句子，不在這裡回答。
   5. 接線：index.html 有載入，順序在 fact-calc.js 之後、multi-ask.js 之前；multi-ask.js 會問它。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const F = require('./fact-calc.js'), M = require('./multi-ask.js'), C = require('./case-reason.js'), RF = require('./round-fixes.js'), GA = require('./gap-answers.js');
C.setBase(F.factCalc); C.setSplit(M);
C.setLook(q => { const g = GA.gap(q); if (g && g.title) return g; return RF.verifiedRoundAnswer(RF.normalizeQuestion(q), {}); });
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; }, eq = (a, b, m) => { assert.equal(a, b, m); n++; };
const today = new Date(Date.UTC(2026, 11, 26));                        /* 115年12月26日（星期六） */
const ymd = d => d ? d.toISOString().slice(0, 10) : '';
const run = q => { const parts = M.split(q), P = parts || [{ say: q }]; return { r: C.assist(q, P, { today }), P }; };
const rules = q => { const { r } = run(q); return r ? r.answers.map(a => (a ? a.rule : '')) : null; };
const part = (q, i) => { const { r } = run(q); assert.ok(r && r.answers[i], `「${q}」第 ${i + 1} 件沒有算出答案`); return r.answers[i]; };
const text = a => a.title + '\n' + a.summary;

/* ── 1. 看懂日期 ── */
{
  const c = C.parseCase('12月20日要開會員大會改選，今天才12月10日，通知來不及15天前寄怎麼辦', today);
  eq(ymd(c.today), '2026-12-10', '「今天才12月10日」要當成今天'); ok(c.todayGiven, '有講今天');
  eq(ymd(c.asmPlan.date), '2026-12-20', '12月20日是預定的大會日期'); ok(c.elect, '有講改選');
}
{
  const c = C.parseCase('理監事任期到今年2月底，可是過年前後沒辦法開會，可以延到4月再改選嗎', today);
  eq(ymd(c.termEnd.date), '2026-02-28', '今年2月底＝115年2月28日'); eq(c.moveTo.m, 4, '想延到4月'); eq(c.moveTo.y, 2026, '4月是任期屆滿之後最近的那個4月，不是明年');
}
{
  const c = C.parseCase('預計5月10日開會員大會，理事會要在什麼時候之前開', today);
  eq(ymd(c.asmPlan.date), '2027-05-10', '還沒發生的事、沒寫年份：取今天以後最近的一次');
  const d = C.parseCase('上次理事會是7月15日開的，下次最晚什麼時候要開', today);
  eq(ymd(d.boardLast.date), '2026-07-15', '已經發生的事、沒寫年份：取今天以前最近的一次');
}
{
  const c = C.parseCase('我們協會理事長任期到115年3月20日，最晚什麼時候要開會員大會改選', today);
  eq(ymd(c.termEnd.date), '2026-03-20', '民國年要換算'); ok(c.anyYear, '有寫年份');
  eq(ymd(C.parseCase('任期到2027/3/20，什麼時候要改選', today).termEnd.date), '2027-03-20', '西元年、斜線');
  eq(ymd(C.parseCase('任期到116.3.20，什麼時候要改選', today).termEnd.date), '2027-03-20', '民國年、小數點');
  eq(ymd(C.parseCase('理事長三月一日辭職了，要在什麼時候之前補選', today).vacancy.date), '2026-03-01', '國字的日期');
  eq(ymd(C.parseCase('會員大會4月20日流會，第二次要什麼時候開', today).failed.date), '2026-04-20', '流會的日期');
  eq(ymd(C.parseCase('協會3月15日收到縣府限期改善的公文，要我們30天內改選', today).received.date), '2026-03-15', '收到公文的日期');
  eq(C.parseCase('協會3月15日收到縣府限期改善的公文，要我們30天內改選', today).n.daysN, 30, '30天內');
  eq(ymd(C.parseCase('成立大會3月8日開完，立案資料最晚哪一天要送', today).founded.date), '2026-03-08', '成立大會的日期');
}
/* 「2/3 以上」「三分之二」「第5屆」「15日前」不是日期 */
for (const q of ['修改章程要出席2/3以上同意嗎', '會員大會要三分之二出席嗎', '第5屆理事長可以連任嗎', '開會通知要15日前寄嗎', '理事會每3個月開一次嗎']) eq(C.scanDates(C.prep(q), today).length, 0, `「${q}」裡沒有日期`);

/* ── 2. 看懂人數（原本看錯的句子） ── */
{
  let c = C.parseCase('理事15人，其中3人辭職、1人過世，還能開理事會嗎，要不要補選', today);
  eq(c.dir, 15, '理事 15 人'); eq(c.dirNow, 11, '辭職 3 人、過世 1 人，現任 11 人（原本算成 4 人）'); eq(c.body, 'dir');
  c = C.parseCase('會員200人，委託出席的有30人，親自到的有75人，這樣大會可以開嗎', today);
  eq(c.members, 200); eq(c.self, 75, '親自 75'); eq(c.proxy, 30, '委託 30'); eq(c.attend, 105, '出席＝親自＋委託（原本只算 30 人）');
  c = C.parseCase('會員100人，親自出席20人，委託書有40張，可以開會嗎', today);
  eq(c.attend, 40, '每人只能代理一人：到場 20 人最多帶 20 張委託書'); ok(c.capped, '委託超過到場人數要提醒');
  c = C.parseCase('會員100人，出席60人（含委託10人），可以開會嗎', today);
  eq(c.attend, 60, '已經講明含委託的，不再加一次');
  c = C.parseCase('監事會召集人請假，監事只來2個（總共3個），可以開會嗎', today);
  eq(c.body, 'sup', '問的是監事會'); eq(c.sup, 3); eq(c.supCome, 2);
  c = C.parseCase('會員代表大會應出席120人，實際來了58人，差2人，可以等人到齊再開嗎', today);
  eq(c.members, 120); eq(c.attend, 58);
  c = C.parseCase('我們有86個會員，開會員大會要幾個人出席，選9個理事一張票可以圈幾個', today);
  eq(c.members, 86); eq(c.dirSeat, 9, '應選理事 9 人');
  c = C.parseCase('協會115年3月20日改選，會員50人要幾個人出席', today);
  eq(c.members, 50, '日期裡的數字不能當成人數');
}

/* ── 3. 規則：日期和門檻 ── */
{ /* 來不及通知 */
  const a = part('12月20日要開會員大會改選，今天才12月10日，通知來不及15天前寄怎麼辦，可以延期嗎', 0);
  eq(a.rule, 'lateNotice'); ok(/只隔 10 天/.test(a.title) && /最快 12月25日/.test(a.title), a.title); ok(/來不及/.test(a.summary) && /第26條/.test(a.summary) && /第21條/.test(a.summary));
  eq(rules('12月30日要開會員大會，今天才12月10日，通知來得及嗎')[0] === 'lateNotice', false, '隔 20 天不算來不及');
}
{ /* 親自＋委託 */
  const a = part('會員200人，委託出席的有30人，親自到的有75人，這樣大會可以開嗎，可以表決修改章程嗎', 0);
  eq(a.rule, 'asmQuorum'); ok(/出席 105 人（親自 75＋委託 30）/.test(a.title) && /可以開/.test(a.title), a.title); ok(/過半數是 101 人/.test(a.summary));
  const b = part('會員200人，委託出席的有30人，親自到的有75人，這樣大會可以開嗎，可以表決修改章程嗎', 1);
  ok(/105/.test(b.title) && /70/.test(b.title), '出席 105 人，修章要 70 票：' + b.title);
  const d = part('會員代表大會應出席120人，實際來了58人，差2人，可以等人到齊再開嗎，流會要怎麼處理', 0);
  ok(/不能開/.test(d.title) && /過半數是 61 人/.test(d.summary) && /還差 3 人/.test(d.summary), '120 人的過半數是 61 人，不是 60 人');
  ok(/簽到人數達到 61 人/.test(d.summary), '要講到什麼時候才可以開');
}
{ /* 出席三分之二 */
  const a = part('我們有86個會員，開會員大會要幾個人出席，修章程要幾個人同意，選9個理事一張票可以圈幾個', 1);
  eq(a.rule, 'specialVote'); ok(/先要 44 人以上出席/.test(a.title), a.title); ok(/44 人出席，要 30 人同意/.test(a.summary) && /86 人全部出席，要 58 人同意/.test(a.summary), a.summary);
  ok(/民法第53條/.test(a.summary), '已辦法人登記的要提醒民法的門檻');
  const b = part('我們有86個會員，開會員大會要幾個人出席，修章程要幾個人同意，選9個理事一張票可以圈幾個', 2);
  eq(b.rule, 'ballot'); ok(/最多圈 9 人/.test(b.title) && /限制連記法時最多圈 4 人/.test(b.title), b.title);
  const c0 = part('我們有86個會員，開會員大會要幾個人出席，修章程要幾個人同意，選9個理事一張票可以圈幾個', 0);
  ok(/44 人/.test(c0.title), '86 人的過半數是 44 人：' + c0.title);
}
{ /* 理事出缺 */
  const q = '理事15人，其中3人辭職、1人過世，還能開理事會嗎，要不要補選';
  const a = part(q, 0), b = part(q, 1);
  ok(/現任 11 人/.test(a.title) && /要 6 人以上出席/.test(a.title), a.title); ok(/過半數是 8 人/.test(a.summary), '保守算法（以 15 人計）也要講');
  ok(/還沒低於三分之二（10 人）/.test(b.title), b.title); ok(/第9條第3項/.test(b.summary) && /第27條第1項/.test(b.summary), '辭職的依據');
  const d = part('理事9人，已經有4人辭職，要不要補選，還能開理事會嗎', 0);
  ok(/低於三分之二（6 人）/.test(d.title) && /補選足額/.test(d.title), d.title);
}
{ /* 會前的理事會、通知、紀錄；步驟 */
  const q = '預計5月10日開會員大會，理事會要在什麼時候之前開，通知最晚哪天寄，會議紀錄最晚哪天要送縣府';
  const { r } = run(q);
  eq(r.answers[0].rule, 'boardBefore'); ok(/116年4月25日 以前開完/.test(r.answers[0].title), r.answers[0].title); ok(/116年4月18日/.test(r.answers[0].summary), '理事會的通知要再往前 7 天');
  eq(r.answers[1].rule, 'notice'); ok(/4月25日/.test(r.answers[1].title), r.answers[1].title);
  eq(r.answers[2].rule, 'minutes'); ok(/6月9日/.test(r.answers[2].title), r.answers[2].title);
  ok(r.plan && r.plan.steps.length === 4, '排出四個步驟'); ok(/4月25日/.test(r.plan.steps[0][0]) && /5月10日/.test(r.plan.steps[2][0]) && /6月9日/.test(r.plan.steps[3][0]), JSON.stringify(r.plan.steps.map(s => s[0])));
  ok(r.facts.some(x => /預定的大會日期：116年5月10日/.test(x)), '要讓民眾看到小屏把日期當成哪一年');
}
{ /* 改選：期間、報縣府、步驟 */
  const q = '我們協會理事長任期到120年3月20日，最晚什麼時候要開會員大會改選，開會通知要幾天前寄，選完之後多久要報縣府';
  const { r } = run(q);
  eq(r.answers[0].rule, 'electWin'); ok(/120年2月21日 到 120年3月20日/.test(r.answers[0].title), r.answers[0].title);
  eq(r.answers[2].rule, 'afterReport'); ok(/30日/.test(r.answers[2].title) && /第54條/.test(r.answers[2].summary));
  ok(r.plan && /120年2月21日 到 120年3月20日/.test(r.plan.steps[0][0]), '步驟從改選期間開始');
}
{ /* 大會開完：第一次理事會、移交、報縣府；步驟只排之後的事 */
  const q = '會員大會6月1日開完，新理事長多久內要選出來，移交什麼時候要完成，要報縣府嗎';
  const { r } = run(q);
  eq(r.answers[0].rule, 'firstBoard'); ok(/6月8日 到 6月15日/.test(r.answers[0].title), r.answers[0].title);
  eq(r.answers[1].rule, 'handover'); ok(/15日內/.test(r.answers[1].title) && /第18條/.test(r.answers[1].summary));
  eq(r.answers[2].rule, 'afterReport'); ok(/7月1日/.test(r.answers[2].title), r.answers[2].title);
  ok(r.plan && !r.plan.steps.some(s => /審定出席會員/.test(s[1])), '大會已經開完，不再排會前的理事會和通知');
}
{ /* 理事長出缺 */
  const q = '理事長3月1日辭職了，要在什麼時候之前補選，這段時間誰代理';
  const { r } = run(q);
  eq(r.answers[0].rule, 'vacancy'); ok(/3月31日/.test(r.answers[0].title), r.answers[0].title);
  ok(r.plan && /3月31日/.test(r.plan.steps[1][0]) && /第17條/.test(r.plan.steps[1][1]), '步驟：一個月內補選');
  const jan = C.assist('理事長1月31日過世了，什麼時候以前要補選，要報縣府嗎', M.split('理事長1月31日過世了，什麼時候以前要補選，要報縣府嗎'), { today });
  ok(jan && jan.plan && /2月27日|2月28日/.test(jan.plan.steps[1][0]), '1月31日出缺，一個月內：不能算到3月：' + (jan && jan.plan ? jan.plan.steps[1][0] : ''));
}
{ /* 延長改選 */
  let a = part('理監事任期到今年2月底，可是過年前後沒辦法開會，可以延到4月再改選嗎，要跟誰申請', 0);
  eq(a.rule, 'extend'); ok(/最多可以申請延到 115年5月28日/.test(a.title) && /在範圍內/.test(a.title), a.title); ok(/今天已經過了/.test(a.summary), '任期已經過了要提醒');
  a = part('理監事任期到116年2月底，可以延到7月再改選嗎，要跟誰申請', 0);
  ok(/超過了/.test(a.title) && /116年5月28日/.test(a.title), '延到7月超過三個月：' + a.title);
}
{ /* 流會、下次理事會、收到公文、紀錄逾期、成立期限 */
  let a = part('會員大會4月20日流會，第二次要什麼時候開，出席人數要多少才算數', 0);
  eq(a.rule, 'reopen'); ok(/最快 5月5日/.test(a.title), a.title);
  a = part('會員大會4月20日流會，第二次要什麼時候開，出席人數要多少才算數', 1);
  eq(a.rule, 'failedQuorum'); ok(/不能降低門檻/.test(a.title), a.title);
  a = part('上次理事會是7月15日開的，下次最晚什麼時候要開，一年至少要開幾次', 0);
  eq(a.rule, 'boardNext'); ok(/116年1月15日/.test(a.title) && /第43條/.test(a.summary), a.title);
  a = part('協會3月15日收到縣府限期改善的公文，要我們30天內改選，期限是哪一天，沒辦會怎樣', 0);
  eq(a.rule, 'deadlineN'); ok(/4月14日/.test(a.title) && /行政程序法第48條/.test(a.summary), a.title);
  a = C.solve('去年12月開完大會到現在3月了會議紀錄還沒送縣府，現在補送可以嗎，會被罰嗎', { today }) || part('去年12月開完大會到現在3月了會議紀錄還沒送縣府，現在補送可以嗎，會被罰嗎', 0);
  eq(a.rule, 'minutesLate'); ok(/請儘快補送/.test(a.title) && /沒有針對逾期報送會議紀錄訂罰鍰/.test(a.summary) && /第58條/.test(a.summary), a.title);
  a = part('籌備會1月10日開第一次，成立大會最晚什麼時候要開，籌備期間可以收會費嗎', 0);
  eq(a.rule, 'foundLimit'); ok(/許可籌組那天起算6個月內/.test(a.title) && /第55條/.test(a.summary), a.title);
  a = part('成立大會3月8日開完，立案資料最晚哪一天要送，要送哪些東西，沒送會怎樣', 0);
  eq(a.rule, 'founding'); ok(/4月7日/.test(a.title), a.title);
}
{ /* 前後文對得到站內已經核對過的答案 */
  let a = part('理事長過世了，副理事長可以直接接任嗎，要不要開會選，多久內要處理', 0);
  eq(a.rule, 'viceChair'); ok(/副理事長不能直接接任/.test(a.title), a.title); ok(!/^您問了兩件事/.test(a.summary), '分項卡片裡不用再講「您問了兩件事」');
  a = part('會員代表大會應出席120人，實際來了58人，差2人，可以等人到齊再開嗎，流會要怎麼處理', 1);
  eq(a.rule, 'failedWhat'); ok(/流會/.test(a.title), a.title);
  a = part('我們協會會員只剩25人，還可以繼續運作嗎，會不會被解散，要補到幾個人', 2);
  eq(a.rule, 'fewMembers'); ok(/可以繼續運作/.test(a.title), a.title);
}

/* ── 3b. 第二輪沒看過的問法量出來的 ── */
{ /* 同一小句裡有兩個日期：理事會的日期不能當成大會的日期 */
  const c = C.parseCase('我們4月1日開理事會決定5月1日開會員大會，通知哪天前要寄，要報縣府嗎', today);
  eq(ymd(c.asmPlan.date), '2027-05-01', '大會是5月1日，不是開理事會的4月1日'); eq(ymd(c.boardPlan.date), '2027-04-01');
  ok(/4月16日/.test(part('我們4月1日開理事會決定5月1日開會員大會，通知哪天前要寄，要報縣府嗎', 0).title));
  const d = C.parseCase('協會八月十五日開理事會、九月二十日開會員大會，兩場收支報告各要做到哪天', today);
  eq(d.asmPlan.m, 9, '頓號隔開的兩個日期也要分開看'); eq(d.boardPlan.m, 8);
}
{ /* 常務理事不是理事的名額；出缺要一個月內補選 */
  const c = C.parseCase('常務理事3人有1人過世，要補選嗎，多久內', today); eq(c.dir, null, '「常務理事3人」不能當成理事只有3人'); eq(c.dirNow, null);
  const a = part('常務理事3人有1人過世，要補選嗎，多久內', 0); eq(a.rule, 'standingVacancy'); ok(/一個月內補選/.test(a.title), a.title); ok(a.pin, '這是站內核對過的那一則');
  eq(C.parseCase('理事9人常務理事3人，理事有2人辭職，還能開理事會嗎', today).dir, 9, '同一句有理事和常務理事：理事的人數照樣讀');
}
{ /* 監事出缺 */
  const q = '監事3人有1人辭職，監事會還能開嗎，要補選嗎', a = part(q, 0), b = part(q, 1);
  eq(a.rule, 'supVacancy'); ok(/監事 3 人、出缺 1 人，現任 2 人：監事會可以開，要 2 人以上出席/.test(a.title), a.title); ok(/候補監事/.test(a.summary) && !/候補理事/.test(a.summary), '講的要是監事');
  ok(/還沒低於三分之二（2 人）/.test(b.title) && /監事會決議通過後才解任/.test(b.summary), b.title);
}
{ /* 出席幾人、同意幾人：換成標準問法交給原本的試算 */
  const a = C.solve('會員大會出席70人，贊成修改章程的有45人，有通過嗎', { today });
  ok(a && a.rule === 'voteResult' && /同意 45 票/.test(a.title) && /不算通過/.test(a.title), a && a.title); ok(/47 票/.test(a.summary), '70 人的三分之二要 47 票');
  eq(C.parseCase('會員大會出席70人，贊成修改章程的有45人，有通過嗎', today).n.agree, 45);
  eq(C.solve('會員大會出席70人，45人同意修改章程，有通過嗎', { today }), null, '原本的試算讀得懂的寫法，照原本的');
}
{ /* 會已經開完才發現通知太晚寄：年份要前後一致，後果用站內核對過的那一則 */
  const q = '大會9月10日開，9月1日才寄通知，決議有效嗎，要重開嗎', c = C.parseCase(q, today);
  eq(ymd(c.asmDone.date), '2026-09-10', '問決議有沒有效：會已經開過了'); eq(ymd(c.sent.date), '2026-09-01'); eq(c.asmPlan, null);
  const a = part(q, 0); eq(a.rule, 'lateNoticeDone'); ok(/只隔 9 天/.test(a.title) && /召集程序不符規定/.test(a.title), a.title); ok(/8月26日/.test(a.summary) && /撤銷決議/.test(a.summary) && /第58條/.test(a.summary), a.summary);
  /* 還沒開的會：寄通知的日期和開會日期也要排在同一段時間（開會日在寄通知之後） */
  const e = C.parseCase('1月20日要開會員大會，1月10日才寄通知，來得及嗎', today); ok(e.sent && e.asmPlan && e.asmPlan.date >= e.sent.date && (e.asmPlan.date - e.sent.date) / 864e5 === 10, '寄通知和開會日相隔 10 天');
}
{ /* 停權 */
  const a = C.solve('會員50人，其中10人沒繳會費被停權，開會要幾個人出席', { today });
  ok(a && a.rule === 'suspended' && /26 人/.test(a.title) && /21 人/.test(a.title), a && a.title); ok(/看章程/.test(a.summary) && /第10條/.test(a.summary), '算不算要照站內那一則的說法');
}
{ /* 任期過了才改選：問的是簽的文件有沒有效，不是改選期間；「這幾天」不是在問幾天 */
  const a = part('理事長6月30日任期屆滿，7月5日才開大會改選，這幾天他簽的文件有效嗎', 0);
  eq(a.rule, 'afterTerm'); ok(/法規沒有寫舊任理事、監事能不能繼續行使職權/.test(a.title), a.title);
  const b = part('成立大會是11月30日開的，立案最晚哪天送，逾期會怎樣', 1); eq(b.rule, 'foundLate'); ok(/逾期會怎樣法規沒有寫/.test(b.title), b.title);
}
/* 照條文算出來的答案和原本的試算一樣，不再被把關層換成選單 */
for (const q of ['理事15人，其中3人辭職、1人過世，還能開理事會嗎', '會員50人，其中10人沒繳會費被停權，開會要幾個人出席']) eq(C.solve(q, { today }).guarded, true);

/* ── 4. 日期的算法：月底、跨年、閏年 ── */
{
  const t = q => text(part(q, 0));
  ok(/117年2月29日/.test(t('理監事任期到116年11月30日，可以延到117年2月再改選嗎，要跟誰申請')), '11月30日加三個月：117年是閏年，到2月29日');
  ok(/116年2月28日/.test(t('理監事任期到115年11月30日，可以延到116年2月再改選嗎，要跟誰申請')), '11月30日加三個月：平年到2月28日');
  ok(/116年1月10日/.test(t('12月31日要開會員大會，今天才12月26日，通知來不及怎麼辦，可以延期嗎')), '12月26日加15天，跨年到116年1月10日');
  ok(/116年2月28日/.test(t('上次理事會是8月31日開的，下次最晚什麼時候要開，一年要開幾次')), '8月31日加六個月：到2月底');
}

/* ── 5. 答案引用的條文：都在原文庫，而且原文真的有那個數字 ── */
{
  const S = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'data/statutes.json.gz')))).laws;
  const art = (p, k) => { const a = S[p] && S[p].articles[k]; return a ? (typeof a === 'string' ? a : a.text || '') : ''; };
  const MUST = [['D0050091', 25, '每年召開一次'], ['D0050091', 26, '十五日前'], ['D0050091', 26, '前一日'], ['D0050091', 27, '過半數'], ['D0050091', 27, '三分之二'], ['D0050091', 29, '過半數'], ['D0050091', 31, '親自出席'],
    ['D0050091', 42, '代理一人'], ['D0050091', 43, '每六個月'], ['D0050091', 54, '三十日內'], ['D0050091', 55, '六個月'], ['D0050091', 55, '三個月'], ['D0050091', 58, '警告'], ['D0050091', 58, '限期令其改善'], ['D0050091', 60, '限期解散'], ['D0050091', 11, '三十日內'], ['D0050091', 11, '得依法'], ['D0050091', 9, '均應通知主管機關'],
    ['D0050093', 4, '二分之一以內'], ['D0050093', 4, '三分之一以上'], ['D0050093', 5, '十五日前'], ['D0050093', 10, '超出規定應選出名額或連記額數'], ['D0050093', 11, '以一票計算'], ['D0050093', 12, '七日起至十五日內'], ['D0050093', 17, '三分之二'], ['D0050093', 17, '一個月內'], ['D0050093', 17, '不足六個月'], ['D0050093', 21, '一個月內'], ['D0050093', 21, '三個月'], ['D0050093', 27, '書面'],
    ['D0020094', 9, '決議通過後解任'], ['D0020094', 10, '十五日前'], ['D0020094', 11, '七日前'], ['D0020094', 12, '三十日內'], ['D0020094', 14, '連續三次以上'], ['D0020094', 16, '簽到或報到'], ['D0020094', 18, '十五日內'],
    ['A0030055', 48, '始日不計算在內'], ['B0000001', 53, '四分三以上'], ['B0000001', 57, '三分二以上'], ['B0000001', 30, '不得成立'], ['B0000001', 31, '不得以其事項對抗第三人']];
  for (const [p, k, s] of MUST) ok(art(p, k).replace(/\s/g, '').includes(s), `${S[p] ? S[p].name : p} 第${k}條 原文裡找不到「${s}」`);
  /* 這裡每一則答案列出的條文，原文庫裡都要有 */
  const NAME = { 人民團體法: 'D0050091', 人民團體會務輔導辦法: 'D0020094', 人民團體選舉罷免辦法: 'D0050093', 民法: 'B0000001', 行政程序法: 'A0030055', 社會團體財務處理辦法: 'D0050097' };
  const QS = fs.readFileSync(path.join(__dirname, 'test-20261226-case.cjs'), 'utf8').match(/'[^'\n]{12,90}[嗎樣數辦開報送選理請個]'/g).map(x => x.slice(1, -1));
  let seen = 0;
  for (const q of QS) { const { r } = run(q); if (!r) continue; for (const a of r.answers) { if (!a) continue; for (const st of a.statutes || []) { const m = /^(.+?)第(\d+)條/.exec(st.title || ''); if (!m || !NAME[m[1]]) continue; seen++; ok(art(NAME[m[1]], m[2]), `「${a.title}」列了 ${st.title}，原文庫裡沒有`); } } }
  ok(seen > 40, '至少核對 40 筆條文（實際 ' + seen + '）');
}

/* ── 6. 不亂接 ── */
for (const q of ['合作社社員大會4月30日要開，通知幾天前要發，要多少社員出席，決算要先給誰審', '公會理事15人，其中3人辭職，還能開理事會嗎，要不要補選', '基金會董事9人只來4人，可以開會嗎，決議要幾票'])
  eq(C.assist(q, M.split(q) || [{ say: q }], { today }), null, `「${q}」不是協會，不在這裡算`);
for (const q of ['改選完多久要報縣府，移交什麼時候要完成', '會員大會要幾個人出席，修改章程要幾個人同意', '理事長可以連任幾次，隔一屆可以再選嗎', '協會要怎麼成立，要幾個人發起'])
  eq(rules(q), null, `「${q}」沒有日期也沒有人數，照原本的流程`);
for (const q of ['開會通知要幾天前寄', '任期到115年3月20日，最晚什麼時候要改選', '理事長3月1日辭職，要在什麼時候以前補選', '會員50人要幾個人出席才能開大會', '大會3月10日開完，會議紀錄最晚哪天要報縣府'])
  eq(C.solve(q, { today }), null, `「${q}」原本的試算就會算，寫法不變`);
ok(C.solve('理事15人，其中3人辭職、1人過世，還能開理事會嗎', { today }), '只問一件、原本會看錯的，這一層要接');
eq(C.solve('理事15人，其中3人辭職、1人過世，還能開理事會嗎，要不要補選', { today }), null, '一次問兩件的交給分題那一層');
eq(C.assist('短', null, { today }), null); eq(C.assist('', null, { today }), null); eq(C.assist(null, null, { today }), null);

/* ── 7. 接線 ── */
{
  const html = read('index.html'), ma = read('multi-ask.js'), at = f => html.indexOf('<script src="' + f + '?v=');
  ok(at('case-reason.js') > at('fact-calc.js') && at('fact-calc.js') > 0, 'case-reason.js 要排在 fact-calc.js 後面（它包住原本的試算）');
  ok(at('case-reason.js') < at('multi-ask.js'), 'case-reason.js 要排在 multi-ask.js 前面');
  ok(at('case-reason.js') > at('gap-answers.js') && at('case-reason.js') > at('round-fixes.js'), '要排在規則層後面，才查得到既有的答案');
  ok(/CaseReason\.assist\(raw, parts/.test(ma), 'multi-ask.js 分題以後要先問案情推理');
  ok(/p\.reasoned/.test(ma) && /if \(p\.twin \|\| p\.reasoned\) return/.test(ma), '算出來的那幾件不再被換掉、也不送雲端核對');
  ok(/stepsTitle/.test(html) && /stepsTitle/.test(ma), '步驟的標題可以換成「處理步驟（照您說的日期排）」');
  ok(/mq-facts/.test(ma), '卡片最前面列出小屏看到的重點');
}
console.log('test-20261226-case ok：' + n + ' 項');
