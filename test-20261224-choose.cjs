/* 接著問的句子：同一句話可以接成好幾種完整的問法，挑「答案真的講到這句話」的那一種（dialogue.js 的 choose／settle），
   以及 which-matter.js 的 near（剛才那一題提到選票、換銀行……，短句問的就是它）。規則的答案用假的，只驗判斷。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const D = require('./dialogue.js'), LU = require('./local-understand.js'), WM = require('./which-matter.js'), TW = require('./topic-word.js');
const bank = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/keyword-questions.json'), 'utf8')).questions, bankSet = new Set(bank);
let n = 0; const ok = (a, m) => { assert.ok(a, m); n++; }, eq = (a, b, m) => { assert.equal(a, b, m); n++; };
/* 假的答案：[句型, 標題, 內文] */
const RULES = [
  [/旅遊.*非會員|非會員.*旅遊/, '退會的人或非會員可以參加協會活動嗎：法規沒有限制', '看章程和活動辦法。'], [/旅遊.*會費/, '會員旅遊能不能用會費：法規沒有逐項規定', '要編進年度預算。'], [/辦旅遊/, '協會可以辦旅遊，但縣府不予補助', '交通費、餐費不補助。'],
  [/會址.*(?:我家|住家)/, '協會會址可以設在住家：法規沒有禁止', '房子要取得屋主同意。'], [/沒有會址/, '協會可以沒有會址嗎：不行，會址是章程一定要寫的事項', '章程要寫會址。'],
  [/除名.*會費.*退|會費.*退.*除名/, '除名或退會後會費要不要退：法規沒有明文', '看章程。'], [/會費.*退/, '會費收了可以退嗎：由理事會訂退費原則', '提大會通過。'], [/除名/, '被除名的會員可以申訴嗎：可向縣府反映', '也可以請求法院撤銷決議。'],
  [/理事長叫總幹事不要做了/, '理事長不能自己決定換總幹事：要經理事會通過', '聘僱和解聘都一樣。'], [/欠.*(?:理事長|理事).*賠/, '協會欠債、理事要不要賠：看有沒有辦法人登記', '其他情形請洽律師。'], [/解散/, '理事長不能自己決定解散：要會員大會通過', '三分之二以上同意。'], [/視訊|線上開會/, '可以用視訊開會，但章程要先寫明', '全員視訊。'],
];
const dryText = q => { const r = RULES.find(x => x[0].test(q)); return r ? r[1] + '\n' + r[2] : ''; }, dry = q => dryText(q).split('\n')[0];
const now = Date.now(), h = { bank, LU, dry, dryText, has: q => bankSet.has(q) && !!dry(q), now, WM, TW };
const st = (raw, o) => Object.assign({ prev: { q: raw, raw, title: dry(raw), root: raw, at: now - 5e3, dir: false, how: '' }, group: '', groupSrc: '', matter: null, role: null, says: [] }, o || {});
/* 接得上、而且答案講到這句話 */
for (const [said, ask, want] of [['我們要辦旅遊', '非會員可以去嗎', '非會員'], ['我們要辦旅遊', '可以用會費出嗎', '會員旅遊能不能用會費'], ['協會沒有會址', '可以用我家嗎', '可以設在住家'], ['我被協會除名了', '會費可以退嗎', '除名或退會後會費'], ['協會欠別人的錢', '理事長要自己賠嗎', '欠債、理事要不要賠']]) {
  const p = D.plan(ask, st(said), h); eq(p.type, 'follow', said + '／' + ask + ' → ' + JSON.stringify(p).slice(0, 200)); ok(dry(p.text).includes(want), said + '／' + ask + ' → ' + p.text + ' → ' + dry(p.text));
}
/* 只會得到剛才那一則、這句話自己卻有答案：照這句話回答 */
{ const p = D.plan('可以線上開會嗎', st('我們要辦旅遊'), h); ok(p.type === 'pass' || dry(p.text).includes('視訊'), JSON.stringify(p).slice(0, 200)); }
/* 完整、不相干的問題不硬接 */
for (const q of ['合作社社員大會要幾天前通知', '理事長可以連任幾次', '你們幾點上班']) { const p = D.plan(q, st('我們要辦旅遊'), h); ok(p.type !== 'follow' || p.text === q || !/旅遊/.test(p.text), q + ' → ' + JSON.stringify(p).slice(0, 160)); }
/* 自動檢查模式（每一題都獨立）不啟用 */
eq(D.plan('非會員可以去嗎', st('我們要辦旅遊'), Object.assign({ auto: true }, h)).type, 'pass');
/* 說過「我是總幹事」：句子裡的「我」就是總幹事 */
{ const s = st('x', { prev: null, role: { k: '總幹事', w: '總幹事', at: now } }), p = D.plan('理事長叫我不要做了', s, h); eq(p.how, 'role'); eq(p.text, '理事長叫總幹事不要做了'); }
/* 剛講完補助款，問「要怎麼用」：不是在問小屏怎麼用 */
{ const s = st('補助款下來了'); s.prev.title = '補助核銷：計畫做完20日內'; const p = D.plan('要怎麼用', s, h); ok(p.act !== 'ability', JSON.stringify(p).slice(0, 160)); eq(D.plan('要怎麼用', st('x', { prev: null }), h).act, 'ability'); }
/* 剛講完遇到的麻煩，問「要怎麼處理」：照剛才那一則往下說 */
{ const s = st('有人用我們協會的名義募款', { matter: { k: 'fund', at: now } }); s.prev.title = '有人冒用我們協會的名義募款，怎麼辦？'; eq(D.plan('要怎麼處理', s, h).act, 'next'); }
/* 「我們是老人會」：記住，用一般協會的規定 */
{ const p = D.plan('我們是老人會', {}, h); eq(p.type, 'self'); eq(p.group, '協會'); eq(p.label, '老人會'); eq(D.plan('我們是合作社', {}, h).group, '合作社'); }
/* 剪主題時不要把字剪壞 */
eq(D.gist('我們要辦旅遊'), '辦旅遊'); eq(D.gist('有人要捐錢給協會'), '捐錢給協會'); eq(D.gist('會費可以退嗎'), ''); ok(!/第當/.test(D.coreOf('第一次當會計要做哪些表')), D.coreOf('第一次當會計要做哪些表')); ok(/不要做/.test(D.coreOf('理事長叫總幹事不要做了')), D.coreOf('理事長叫總幹事不要做了'));
/* 規則預估的答案和頁面真正會給的不一樣：換下一種說法；都不行就照原本的方式 */
(async () => {
  const P = () => ({ type: 'follow', how: 'best', text: '甲', opts: [{ q: '甲', s: 2, tt: '甲的答案' }, { q: '乙', s: 1.6, tt: '乙的答案' }], judge: () => 0, back: { type: 'pass' } });
  let r = await D.settle(P(), async q => ({ title: q + '的答案' })); eq(r.text, '甲'); ok(r.sure);
  r = await D.settle(P(), async q => (q === '甲' ? { title: '別件事' } : { title: '乙的答案' })); eq(r.text, '乙');
  r = await D.settle(P(), async () => ({ title: '別件事' })); eq(r.type, 'pass');
  r = await D.settle(P(), async () => null); eq(r.type, 'pass');
  /* near：對到的都是題庫裡有的問句 */
  for (const [re, w, q] of WM.NEAR) { ok(bankSet.has(q), 'near「' + q + '」不在題庫'); ok(re instanceof RegExp && w instanceof RegExp); }
  for (const [p, t, q] of [['選舉票怎麼做', '要印幾張', '選票要印幾張'], ['什麼是核備', '差在哪', '備查和核備有什麼不同'], ['我媽媽是會員', '她過世了', '我爸過世了他的會員我可以接嗎'], ['我們協會的理事長要出國半年', '要報縣府嗎', '理事長出國要跟縣府報備嗎'], ['想把協會名稱改掉', '印章呢', '名稱改了要換圖記嗎'], ['會議紀錄忘了送', '會被罰嗎', '去年的大會紀錄忘了報現在補來得及嗎']]) eq(WM.near(t, p), q, p + '／' + t);
  for (const [p, t] of [['理事長過世了', '要報縣府嗎'], ['改選怎麼辦', '要印幾張'], ['會員大會要幾天前通知', '會被罰嗎']]) eq(WM.near(t, p), '', p + '／' + t + ' 不該接走');
  /* 從答案標題看在談哪件事：「依章程」不是在談修改章程 */
  eq(WM.matterOfTitle('協會入會依章程，一般須經理事會通過'), 'join'); eq(WM.matterOfTitle('修改章程：會員過半數出席'), 'charter');
  console.log('test-20261224-choose: ' + n + ' 項通過');
})().catch(e => { console.error(e); process.exit(1); });
