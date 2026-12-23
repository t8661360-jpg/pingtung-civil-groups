/* 只打一個詞就送出：要辦的事直接說怎麼辦，名詞就列出常問的幾題 */
const assert = require('assert'), fs = require('fs');
const T = require('./topic-word.js'), S = require('./suggest.js'), D = require('./dialogue.js');
const bank = JSON.parse(fs.readFileSync(__dirname + '/data/keyword-questions.json', 'utf8')).questions, B = new Set(bank.map(D.bare));
const rows = JSON.parse(fs.readFileSync(__dirname + '/data/suggest.json', 'utf8')).rows; S.build(rows); for (const r of rows) B.add(D.bare(r[0]));
let n = 0; const ok = (c, m) => { n++; assert(c, m); };
for (const [re, q] of T.DO) ok(B.has(D.bare(q)), re + ' 對到的「' + q + '」不在核對過的題目裡');
for (const [k, l] of Object.entries(T.PICK)) for (const q of l) ok(B.has(D.bare(q)), k + '「' + q + '」不在核對過的題目裡');
const DIRECT = { 罷免理事長: '怎麼罷免理事長', 修改章程: '章程怎麼修改', 章程變更: '章程怎麼修改', 會址變更: '會址搬家要辦什麼', 協會搬家: '會址搬家要辦什麼', 法人登記: '怎麼辦法人登記', 會員除名: '會員怎麼除名', 會員退會: '會員想退會怎麼辦', 我要成立協會: '怎麼成立協會', 申請補助: '申請補助要準備什麼', 補助核銷: '補助核銷要附什麼', 移交: '交接要辦什麼', 補選理事: '社團補選怎麼辦理', 銀行開戶: '協會怎麼去銀行開戶', 借場地: '協會可以跟公所借場地嗎', 法人登記手續: '怎麼辦法人登記', 合作社改選: '合作社改選怎麼辦理' };
for (const [t, q] of Object.entries(DIRECT)) ok(T.direct(t) === q, t + ' → ' + T.direct(t));
for (const t of ['開會通知', '會議紀錄', '委託書', '選票', '簽到簿', '財務報表', '會費', '入會費', '理事會', '監事會', '會員大會', '臨時大會', '候補理事', '任期', '連任', '圖記', '印章', '統一編號', '扣繳', '勸募', '捐款收據', '志工證', '志工保險', '志工訓練', '籌備會', '發起人', '成立大會', '備查', '停權', '顧問', '會員代表', '總幹事', '辦活動', '預算決算', '視訊會議', '期限', '人數', '罰款', '收據', '公文']) { const m = T.menu(t, S); ok(m && m.list.length >= 3 && new Set(m.list).size === m.list.length, t + ' ' + JSON.stringify(m)); }
// 已經是問句、寒暄、太大的詞、地名人名：不處理
for (const t of ['會議紀錄怎麼寫', '怎麼辦', '你好', '謝謝', '縣府', '承辦人', '潮州', '王小明', '我們改選完了', '開完會了', '不想繳會費', '要多少錢', '屏東', '申請', '社會處', '醫師公會', '老人會', '獅子會', '校友會', '扶輪社']) { ok(!T.direct(t), t); ok(!T.menu(t, S), t + ' ' + JSON.stringify(T.menu(t, S))); }
// 對話：第一句就只打一個詞
const h = { bank, dry: () => '', has: q => new Set(bank.map(D.bare)).has(D.bare(q)), auto: false, WM: require('./which-matter.js'), TW: T, SG: S };
let p = D.plan('會議紀錄', { prev: null }, h); ok(p.act === 'topic' && p.aspect.list.length >= 5, JSON.stringify(p));
p = D.plan('修改章程', { prev: null }, h); ok(p.type === 'fixed' && p.text === '章程怎麼修改', JSON.stringify(p));
p = D.plan('改選', { prev: null }, h); ok(p.type === 'fixed' && p.text === '社團改選怎麼辦理', JSON.stringify(p));
p = D.plan('理事長換人', { prev: null }, Object.assign({}, h, { dry: q => (q === '理事長換人' ? '理事長要換人，先分任期是不是到期' : '') })); ok(p.type === 'pass', '本來就有直接答案的不動 ' + JSON.stringify(p));
const at = Date.now(), after = t => ({ prev: { q: t, raw: t, title: '', root: t, at, dir: false, how: 'topic' } });
p = D.plan('怎麼寫', after('會議紀錄'), h); ok(p.text === '會議紀錄怎麼寫', JSON.stringify(p));
p = D.plan('保險', after('志工'), h); ok(p.act === 'topic' && p.aspect.t === '志工保險', JSON.stringify(p));
p = D.plan('要多少錢', after('志工保險'), h); ok(p.text === '志工保險要多少錢', JSON.stringify(p));
p = D.plan('改選', { prev: null, group: '合作社', groupSrc: 'self' }, h); ok(p.text === '合作社改選怎麼辦理', JSON.stringify(p));
p = D.plan('任期', { prev: null, group: '合作社', groupSrc: 'self' }, h); ok(p.act === 'topic' && p.aspect.list.every(q => /合作社/.test(q)), JSON.stringify(p));
// 正在談別的事：忽然打地名或活動是要查團體；兩個不相干的詞不硬湊；說過職務只打「辭職」是那個職務的事
{
  const at = Date.now(), prev = { q: '監事可以查帳嗎', raw: '監事可以查帳嗎', title: '監事可以查帳', root: '監事可以查帳嗎', at, dir: false, how: '' }, h2 = Object.assign({}, h, { org: t => (t === '太極拳' ? '有沒有太極拳的協會' : '') });
  let q = D.plan('太極拳', { prev }, h2); ok(q.type === 'fixed' && q.text === '有沒有太極拳的協會', JSON.stringify(q));
  q = D.plan('會費', after('投票'), h); ok(q.act === 'topic' && q.aspect.t === '會費', JSON.stringify(q));
  q = D.plan('費用', Object.assign(after('名稱'), { matter: { k: 'found', at } }), h); ok(q.text === '成立協會要多少錢', JSON.stringify(q));
  q = D.plan('文件', { prev: Object.assign({}, prev, { q: '章程怎麼修改', title: '修改章程要怎麼辦' }), matter: { k: 'charter', at } }, h); ok(/附什麼/.test(q.text), JSON.stringify(q));
  q = D.plan('文件', Object.assign(after('名稱'), { matter: { k: 'found', at } }), h); ok(q.how === 'matter' && /立案|成立/.test(q.text), JSON.stringify(q));
  q = D.plan('文件', { prev: null }, h); ok(q.act === 'which' && q.aspect === 'docs', JSON.stringify(q));
  q = D.plan('文件', after('便當'), h); ok(q.act === 'which' && q.aspect === 'docs', JSON.stringify(q));
  q = D.plan('統編', Object.assign(after('清算'), { matter: { k: 'dissolve', at } }), h); ok(/解散/.test(q.text), JSON.stringify(q));
  q = D.plan('退會', after('會費'), h); ok(q.type === 'fixed' && q.text === '會員想退會怎麼辦', JSON.stringify(q));
  q = D.plan('辭職', { prev: null, role: { k: '理事長', w: '理事長', at } }, Object.assign({}, h, { dry: t => (t === '理事長辭職' ? '理事長請辭：書面提出' : '') })); ok(q.how === 'role' && q.text === '理事長辭職', JSON.stringify(q));
}
// 地名、活動、某一類團體：換成查團體的問法
const G = require('./group-service.js'), rows2 = ['屏東縣潮州登山會', '屏東縣太極拳協會', '國際獅子會屏東分會', '屏東縣長青會', '屏東縣國際青年商會', '屏東縣記帳士公會', '屏東縣讀書會'].map(x => ({ n: x, s: '存續' })).concat([{ n: '屏東縣桌球協會', s: '已解散' }]), O = { townOf: t => (/潮州/.test(t) ? '潮州鎮' : /小琉球|琉球/.test(t) ? '琉球鄉' : ''), wordsFor: G.wordsFor };
for (const [t, q] of [['潮州', '潮州鎮有哪些團體'], ['潮州鎮', '潮州鎮有哪些團體'], ['小琉球', '琉球鄉有哪些團體'], ['太極拳', '有沒有太極拳的協會'], ['登山會', '有沒有登山會的協會'], ['幫我查登山會', '有沒有登山會的協會'], ['查詢太極拳', '有沒有太極拳的協會'], ['獅子會', '有沒有獅子會的協會'], ['青商會', '有沒有青年商會的協會'], ['讀書會', '有沒有讀書會的協會'], ['辦登山', ''], ['參加登山會', ''], ['桌球', ''], ['王小明', ''], ['家長會', ''], ['理事會', ''], ['醫師公會', ''], ['協會', ''], ['社區', ''], ['縣府', ''], ['怎麼辦', ''], ['理事長過世', '']]) ok(T.org(t, rows2, O) === q, t + ' → ' + T.org(t, rows2, O));
for (const [t, w] of [['有沒有教太極拳的', '太極拳'], ['哪裡可以學書法', '書法'], ['我想參加登山', '登山'], ['屏東有沒有學插花的地方', '插花'], ['我想加入協會', ''], ['哪裡可以參加會員大會', ''], ['有沒有補助', ''], ['我要參加改選', '']]) ok(T.learn(t) === w, t + ' → ' + T.learn(t));
for (const t of ['查團體', '團體查詢', '我想查協會', '幫我查團體資料']) ok(D.actOf(t) === 'find', t + ' → ' + D.actOf(t));
for (const t of ['查團體的承辦人', '協會名冊要寫什麼', '幫我查屏東縣登山會', '會員名冊']) ok(D.actOf(t) !== 'find', t);
console.log('test-20261223-topic: ' + n + ' 項通過');
