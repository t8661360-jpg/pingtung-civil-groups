// 2026-12-22：一題只請 Claude 看一次（answer-check.js）、題號報錯的補救、政府網站資料先和現行條文核對（ai-first.js）。不連網。
const assert = require('node:assert/strict'), fs = require('fs'), vm = require('vm'), zlib = require('zlib'), path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), wait = ms => new Promise(r => setTimeout(r, ms));
const core = require('./dialogue.js'), LU0 = require('./local-understand.js');
LU0.build(JSON.parse(read('data/keyword-questions.json')).questions);

function page(o = {}) {
  const board = { cls: new Set(), title: '', kids: [], querySelector(s) { return s === '.atitle' ? { textContent: board.title } : s === '.qline' ? { nextSibling: {} } : s === '.ac-note' ? board.kids.find(n => n.className === 'ac-note') || null : null; }, insertBefore(n) { n.remove = () => { board.kids = board.kids.filter(x => x !== n); }; board.kids.push(n); }, appendChild(n) { this.insertBefore(n); }, querySelectorAll: () => [] };
  board.classList = { add: c => board.cls.add(c), remove: c => board.cls.delete(c), contains: c => board.cls.has(c) };
  const log = { rendered: [], rescues: [], posts: [], reports: [], answers: [], routes: [] }, on = []; let typed = '';
  const ctx = { console, setTimeout, clearTimeout, AbortController, JSON, Date, Promise, Set, Map, URLSearchParams, location: { search: '' }, localStorage: { getItem: () => null, setItem() {} },
    document: { querySelector: s => s === '#board' ? board : /"answer-check"/.test(s) ? { content: 'on' } : /answer-check-endpoint/.test(s) ? { content: 'https://c.invalid' } : /semantic-endpoint/.test(s) ? { content: 'https://s.invalid' } : null, addEventListener: (t, f) => on.push([t, f]), getElementById: () => ({ value: typed }), createElement: () => ({}), head: { appendChild() {} } },
    fetch: async (u, i) => { log.posts.push([String(u), JSON.parse(i.body)]); const r = o.reply && o.reply(String(u), JSON.parse(i.body)); return { ok: !!r, json: async () => r }; } };
  ctx.renderAnswer = (q, a) => { board.title = a.title; log.rendered.push(a); };
  ctx.reportUnanswered = (q, now) => { if (!now && ctx.window.AnswerCheck.defer(q)) return; log.reports.push(q); };
  ctx.window = { DialogueCore: core, LocalUnderstand: { ...LU0, busy: () => false, rescue: (raw, pick, direct) => { log.rescues.push([raw, pick, direct]); } }, SemanticUnderstand: { menuOf: (raw, j, lu) => j.top.map(t => t.q).filter(q => lu.sameType(raw, q)), search: async () => ({ top: o.sem || [] }), takeOver: (...a) => log.took = a[0] },
    AiFirst: { on: () => true, answer: q => log.answers.push(q), route: async (q, prev) => { log.routes.push([q, prev]); return o.route || null; } }, Dialogue: { has: q => (o.bank || []).includes(q), typedText: t => t, state: { turn: null } }, askWithoutRoute: q => { log.asked = q; } };
  vm.createContext(ctx); vm.runInContext(read('answer-check.js'), ctx);
  const say = (q, a) => { typed = q; on.filter(x => x[0] === 'submit').forEach(x => x[1]({ target: { id: 'askform' } })); if (o.report) ctx.reportUnanswered(q); ctx.renderAnswer(q, a); };
  return { ctx, board, log, say };
}
const ANS = { title: '會址搬家要不要開會員大會：一般不用', summary: '一般不用。' }, MISS = { title: '抱歉，這個問題難倒小屏了', summary: '', unanswered: true };
(async () => {
  const Q = '我是去年才加入的會員，理事長說我沒繳完會費不能投票，這樣合理嗎';
  // 換題：直接用題庫那一題回答，而且只問 Claude 一次
  let p = page({ reply: u => /c\.invalid/.test(u) ? { ok: true, verdict: 'swap', pick: '會員欠繳會費不能投票嗎', by: 'claude', top: [] } : null });
  p.say(Q, ANS); assert.ok(p.board.cls.has('ac-wait')); await wait(30);
  assert.deepEqual(p.log.rescues, [[Q, '會員欠繳會費不能投票嗎', true]]); assert.deepEqual(p.log.posts.map(x => x[0]), ['https://c.invalid/check']);
  // Claude 報錯題號（完全無關的題目）→ 用它自己列的相近題
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '協會買的東西要入財產帳嗎', by: 'claude', top: [{ q: '會員沒有繳會費可以投票嗎', s: 1 }] }) });
  p.say(Q, ANS); await wait(30); assert.equal(p.log.rescues[0][1], '會員沒有繳會費可以投票嗎');
  // 相近題也沒有關聯 → 多半是報錯題號：換個送法再問一次；還是一樣就不硬換，也不列那些不相干的題目
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '協會買的東西要入財產帳嗎', by: 'claude', top: [{ q: '協會可以養狗嗎', s: 1 }, { q: '協會可以買車嗎', s: 1 }] }) });
  p.say(Q, ANS); await wait(30); assert.equal(p.log.rescues.length, 0); assert.equal(p.log.posts.length, 2); assert.equal(p.log.rendered.at(-1).title, '抱歉，這個問題難倒小屏了');
  { let n = 0; p = page({ reply: () => (n++ ? { ok: true, verdict: 'swap', pick: '會員沒有繳會費可以投票嗎', by: 'claude', top: [] } : { ok: true, verdict: 'swap', pick: '協會買的東西要入財產帳嗎', by: 'claude', top: [{ q: '協會可以養狗嗎', s: 1 }] }) });
    p.say(Q, ANS); await wait(40); assert.deepEqual(p.log.rescues[0].slice(0, 2), [Q, '會員沒有繳會費可以投票嗎']); assert.notEqual(p.log.posts[0][1].cq, p.log.posts[1][1].cq); }
  // 團體類型：問合作社的不能換成一般協會的題目；社區發展協會可以
  const ok = (a, b) => p.ctx.window.AnswerCheck.typeOk(a, b, p.ctx.window.LocalUnderstand);
  assert.equal(ok('合作社理事可以連任嗎', '理事可以連任嗎'), false); assert.equal(ok('社區發展協會理事長住院誰代理', '理事長生病住院誰代理'), true); assert.equal(ok('協會理事可以連任嗎', '合作社理事可以連任嗎'), false); assert.equal(ok('公會理事任期', '公會理事任期幾年'), true);
  // 站內沒有答案：也請 Claude 從題庫找；找到就不回報
  p = page({ report: true, reply: () => ({ ok: true, verdict: 'swap', pick: '會員沒有繳會費可以投票嗎', by: 'claude', top: [] }) });
  p.say(Q, MISS); assert.equal(p.log.reports.length, 0); await wait(30); assert.equal(p.log.posts[0][1].t, '（站內還沒有找到答案）'); assert.equal(p.log.rescues.length, 1); assert.equal(p.log.reports.length, 0);
  // 題庫真的沒有：才回報一次，並請 Claude 依法條擬答
  p = page({ report: true, reply: () => ({ ok: true, verdict: 'none', pick: '', by: 'claude', top: [] }) });
  p.say(Q, MISS); await wait(30); assert.deepEqual(p.log.reports, [Q]); assert.deepEqual(p.log.answers, [Q]);
  // 題庫一字不差的題目不送雲端
  p = page({ bank: ['監事可以查帳嗎'], reply: () => ({ ok: true, verdict: 'none', top: [] }) }); p.say('監事可以查帳嗎', { title: '監事會須定期查核協會財務', summary: 'x' }); await wait(20); assert.equal(p.log.posts.length, 0); assert.ok(!p.board.cls.has('ac-wait'));
  // 對話層直接回應的畫面不送雲端
  p = page({ reply: () => ({ ok: true, verdict: 'none', top: [] }) }); p.say('看不懂可以講簡單一點嗎', { title: '簡單說：…', summary: 'x', dialogue: true, semantic: true }); await wait(20); assert.equal(p.log.posts.length, 0);
  // 雲端都沒有回應：照站內答案；站內沒答案的交回語意理解
  p = page({}); p.say(Q, ANS); await wait(40); assert.equal(p.log.rendered.length, 1); assert.ok(!p.board.cls.has('ac-wait')); assert.equal(p.log.took, Q);
  // 接著上一題的句子還是沒對到 → 請 Claude 連同上一題理解
  p = page({ route: { same: '', rewrite: '協會義賣所得款項應如何運用' }, reply: () => ({ ok: true, verdict: 'none', by: 'claude', top: [] }) });
  p.ctx.window.Dialogue.state.turn = { how: 'follow', raw: '錢要怎麼用', text: '協會辦義賣錢要怎麼用', prevQ: '協會可以辦義賣嗎' }; p.ctx.window.Dialogue.typedText = () => '協會辦義賣錢要怎麼用';
  p.say('錢要怎麼用', { title: 'x' }); p.ctx.renderAnswer('協會辦義賣錢要怎麼用', ANS); await wait(40);
  assert.deepEqual(p.log.routes, [['錢要怎麼用', '協會可以辦義賣嗎']]); assert.equal(p.log.asked, '協會義賣所得款項應如何運用');

  // 規則檔的答案（標了 guarded）一樣送 Claude 看過；選單才不送
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '會員沒有繳會費可以投票嗎', by: 'claude', top: [] }) });
  p.say(Q, { title: '欠會費能不能停權，要先分清團體', summary: 'x', direct: true, guarded: true, questionState: { focus: 'dues' } }); await wait(30); assert.equal(p.log.posts.length, 1); assert.equal(p.log.rescues.length, 1);
  p = page({ reply: () => ({ ok: true, verdict: 'ok', top: [] }) }); p.say(Q, { title: '請問是哪一種團體', category: '請選擇問題', summary: 'x', guarded: true }); await wait(20); assert.equal(p.log.posts.length, 0);
  // Claude 報錯題號（和民眾的話無關，只是和前面那句有共同的「會員大會可以」）：不換，改用語意查詢找
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '會員大會可以抽菸嗎', by: 'claude', top: [{ q: '怎麼成立協會', s: 1 }, { q: '理事要幾個人', s: 1 }, { q: '勸募的錢怎麼管', s: 1 }] }) });
  p.ctx.window.Dialogue.context = () => ({ before: '會員大會可以跟旅遊一起辦嗎；成立協會要去哪裡申請', say: '協會的理事長可以換人做嗎', as: '', follow: false });
  p.say('協會的理事長可以換人做嗎', MISS); await wait(40); assert.equal(p.log.rescues.length, 0); assert.equal(p.log.took, '協會的理事長可以換人做嗎');
  // 刻意請民眾選的選單（一句話有兩種意思）：不送雲端，選單就是回應
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '會員大會可以抽菸嗎', by: 'claude', top: [] }) });
  p.say('協會要換理事長怎麼辦', { title: '您是不是要問以下相關的問題？', category: '請選擇問題', guarded: true, summary: '「換理事長」可能是任期到了要改選，也可能是任期中要換人，兩種做法不一樣。請點選下面最接近您想問的問題。', questionState: { focus: 'guard-menu' } }); await wait(30); assert.equal(p.log.posts.length, 0);
  // 挑到的題目只和兩題前那一句有關，和這一句、上一句都無關：不換
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '外縣市的人可以當發起人嗎', by: 'claude', top: [] }) });
  p.ctx.window.Dialogue.context = () => ({ before: '發起人外縣市的可以算嗎；會費可以不要收嗎', say: '那要怎麼寫在章程', as: '會費不要收要怎麼寫在章程', follow: true }); p.ctx.window.Dialogue.typedText = () => '會費不要收要怎麼寫在章程';
  p.say('那要怎麼寫在章程', { title: 'x' }); p.ctx.renderAnswer('會費不要收要怎麼寫在章程', { title: '章程要寫哪些內容', summary: 'x' }); await wait(40); assert.equal(p.log.rescues.length, 0); assert.ok(/會費不要收要怎麼寫在章程/.test(p.log.posts.at(-1)[1].cq));
  // 民眾問監事會，Claude 挑的那一題答案講的是會員大會：留下原本答對的答案
  p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '會議記錄要交給縣府嗎', by: 'claude', top: [{ q: '會議記錄要交給縣府嗎', s: 1 }] }) });
  p.ctx.window.Dialogue.dry = q => (q === '會議記錄要交給縣府嗎' ? '會員大會紀錄：閉會後 30 日內報縣府備查' : '');
  p.say('監事會的紀錄要給縣府嗎', { title: '理監事會議紀錄：自行留存供會員查閱，須核辦事項另報', summary: '不用每次都報縣府。' }); await wait(30);
  assert.equal(p.log.rescues.length, 0); assert.ok(!p.board.cls.has('ac-wait')); assert.equal(p.log.rendered.length, 1);
  { const X = p.ctx.window.AnswerCheck.otherBody;
    assert.equal(X('理事會可以決定解散嗎', '理事會多久開一次', '協會解散：要經會員大會決議'), false); // 現在的答案不是同一件事，照樣可以換
    assert.equal(X('會員大會要幾天前通知', '會員大會：開會 15 日前通知', '理事會：開會 7 日前通知'), true); assert.equal(X('監事可以查帳嗎', '監事會查帳', '會員大會查帳'), false); }
  // 「難倒小屏」但寫明查得到什麼：說明送給 Claude 核對；它說沒有同一題時，說明留著、下面列相近題
  { const K = { title: '抱歉，這個問題難倒小屏了', direct: true, summary: '抱歉，這個問題難倒小屏了，小屏暫時無法回答喔！建議您先電洽承辦人員詢問～\n\n法規原文只規定理事、監事因執行職務的需要可以酌發出席費或交通費（社會團體財務處理辦法第19條）；會員能不能領，本站查不到規定，請洽縣府社會處承辦人員：縣府總機 08-7320415。' };
    p = page({ reply: () => ({ ok: true, verdict: 'none', by: 'claude', top: [{ q: '理事監事可以領出席費嗎', s: 1 }, { q: '會員大會的紀念品要怎麼選', s: 1 }] }) });
    p.say('會員大會的紀念品可以發現金嗎', K); await wait(30); assert.ok(/第19條/.test(p.log.posts[0][1].s)); const last = p.log.rendered.at(-1); assert.equal(last.summary, K.summary); assert.equal(last.related.length, 2);
    p = page({ reply: () => ({ ok: true, verdict: 'swap', pick: '會員大會的紀念品要怎麼選', by: 'claude', top: [] }) }); p.say('會員大會的紀念品可以發現金嗎', K); await wait(30);
    assert.equal(p.log.rescues.length, 0); assert.equal(p.log.rendered.at(-1).summary, K.summary); assert.equal(p.log.rendered.at(-1).related[0], '會員大會的紀念品要怎麼選'); assert.equal(p.log.reports.length, 0);
    p = page({ reply: () => ({ ok: true, verdict: 'ok', by: 'claude', top: [] }) }); p.say('會員大會的紀念品可以發現金嗎', K); await wait(30); assert.equal(p.log.rendered.length, 1); assert.ok(!p.board.cls.has('ac-wait')); }
  // 用句型比對換過的說法照樣送；人工逐句核對過的說法不送
  p = page({ reply: () => ({ ok: true, verdict: 'ok', top: [] }) }); p.ctx.window.__p1Display = { canon: '會員欠會費可以開除嗎', user: Q }; p.ctx.window.__looseAlias = new Set([Q]); p.say(Q, ANS); await wait(20); assert.equal(p.log.posts.length, 1);
  p = page({ reply: () => ({ ok: true, verdict: 'ok', top: [] }) }); p.ctx.window.__p1Display = { canon: '會員欠會費可以開除嗎', user: Q }; p.say(Q, ANS); await wait(20); assert.equal(p.log.posts.length, 0);

  // 對話中的句子：連同前面問過的話一起送給 Claude，不用再問第二次 /route；挑到的題目只要和前文有關聯就採用
  p = page({ route: { same: '', rewrite: 'x' }, reply: () => ({ ok: true, verdict: 'swap', pick: '公益勸募許可要多久才會下來', by: 'claude', top: [{ q: '勸募許可要等多久', s: 1 }] }) });
  p.ctx.window.Dialogue.context = t => t === '多久會下來' ? { before: '協會可以辦募款嗎；要跟誰申請', say: '多久會下來', follow: false } : null;
  p.say('多久會下來', { title: '勸募結束後要報兩次', summary: 'x' }); await wait(30);
  assert.ok(/前面問過「協會可以辦募款嗎；要跟誰申請」/.test(p.log.posts[0][1].cq) && /多久會下來$/.test(p.log.posts[0][1].cq)); assert.equal(p.log.rescues[0][1], '公益勸募許可要多久才會下來'); assert.equal(p.log.routes.length, 0);
  p = page({ route: { same: '', rewrite: 'x' }, reply: () => ({ ok: true, verdict: 'none', by: 'claude', top: [{ q: '罷免書要寫什麼', s: 1 }, { q: '罷免理事長要多少人連署', s: 1 }] }) });
  p.ctx.window.Dialogue.context = () => ({ before: '理事長不開會；可以換掉他嗎', say: '寄給誰', follow: true }); p.ctx.window.Dialogue.typedText = () => '換掉理事長寄給誰';
  p.say('寄給誰', { title: 'x' }); p.ctx.renderAnswer('換掉理事長寄給誰', ANS); await wait(30); assert.equal(p.log.routes.length, 0); assert.equal(p.log.rendered.at(-1).title, '您是不是要問以下相關的問題？');
  // 前面在談合作社：接著問的句子不會換成一般協會的題目
  p.ctx.window.Dialogue.context = () => ({ before: '合作社社員大會要多少人', say: '沒到怎麼辦', follow: true });
  p.ctx.window.Dialogue.context = () => ({ before: '合作社社員大會要多少人', say: '我被選上理事可是我不想做', follow: false });
  assert.equal(p.ctx.window.AnswerCheck.typeOk('我被選上理事可是我不想做', '當選理事不想做怎麼辦', p.ctx.window.LocalUnderstand), true); assert.equal(p.ctx.window.AnswerCheck.typeOk('我被選上理事可是我不想做', '合作社當選理事可以不接受嗎', p.ctx.window.LocalUnderstand), true); assert.equal(p.ctx.window.AnswerCheck.typeOk('我被選上理事可是我不想做', '公會當選理事可以不接受嗎', p.ctx.window.LocalUnderstand), false);
  p.ctx.window.Dialogue.context = () => ({ before: '合作社社員大會要多少人', say: '沒到怎麼辦', follow: true });
  assert.equal(p.ctx.window.AnswerCheck.typeOk('沒到怎麼辦', '開會人數不夠怎麼辦', p.ctx.window.LocalUnderstand), false); assert.equal(p.ctx.window.AnswerCheck.typeOk('沒到怎麼辦', '合作社社員大會出席不夠怎麼辦', p.ctx.window.LocalUnderstand), true);

  // 政府網站資料：引用的條號、歲數、人數、期限要和現行條文相符
  const statuteData = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'data/statutes.json.gz'))).toString());
  const c2 = { console, setTimeout, clearTimeout, AbortController, JSON, Date, Promise, Set, navigator: {}, statuteData, STORE: {}, ask: async () => {}, renderAnswer() {}, document: { querySelector: s => /ai-first-endpoint/.test(s) ? { content: 'https://w.invalid' } : null }, fetch: async () => ({ ok: false }) }; c2.window = c2;
  vm.createContext(c2); vm.runInContext(read('ai-first.js'), c2);
  const chk = t => c2.AiFirst.lawCheck(t).ok;
  for (const t of ['發起人應有三十人以上，且須為成年（人民團體法第8條）。', '會員大會應於15日前通知（人民團體法第26條）。', '決議要出席人數三分之二以上同意（人民團體法第27條）。', '請洽縣府總機。', '依某某自治條例第3條，場地要在7天前申請。']) assert.equal(chk(t), true, t);
  for (const t of ['發起人需年滿20歲，人數30人以上（人民團體法第8條第1項）。', '會員大會應於七日前通知（人民團體法第26條）。', '依人民團體法第199條辦理。', '理事長任期六年（人民團體法第20條）。']) assert.equal(chk(t), false, t);
  console.log('test-20261222-one-check: ok');
})().catch(e => { console.error(e); process.exit(1); });
