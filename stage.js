/* 櫃檯小舞台（stage.js，2026-12-23；2026-12-25 改成「誰值班都可以」）
   首頁的櫃檯卡片是一個小舞台：窗外是屏東的風景，值班的人全身站在櫃檯旁，旁邊再來一位幫忙的同事。
   - 值班的人每次來訪隨機一位（七位都是人物，名單在 cast.js 的 STAFF），不一定是小屏；同一次來訪不會自己換人。
     是誰值班由 index.html 開頭的一小段程式先決定（window.PTDuty），這裡照著擺；自動檢查時固定是小屏。
   - 「小屏」同時是這個櫃檯的名字，所以答案裡寫的「小屏」不用跟著改；換人值班時，招呼語會說「今天輪到我在小屏櫃檯值班」。
   - 風景由 festive.js 決定（四季、節日、自己選的佈景），這裡只負責擺出來；天色跟著台北時間變。
   - 點值班的人、點同事、點桌上的小驚喜、點風景裡的東西都有反應；話裡附的按鈕都是站內已經有的問題或功能，不另外寫答案。
   - 舞台捲出畫面、分頁切到背景、系統設定「減少動態效果」或關掉「動態效果」時，全部停下來。
   網址加 ?look=christmas（節日或佈景）、&duty=hai（值班）、&mate=coco（同事）、&tod=night（天色）可以先看，不會改到設定。 */
(function () {
'use strict';
const C = window.PTCast, A = window.PTArt, root = document.documentElement, $ = s => document.querySelector(s);
const stage = $('#stage'), wrap = $('#clerkwrap'), lead = $('#clerk'), view = $('#stview'), desk = $('#stdesk'), mateBtn = $('#stmate'), tbName = $('#tbname'), prompt = $('#clerkprompt');
if (!C || !A || !stage || !lead || window.PTStage) return;
let urlMate = new URLSearchParams(location.search).get('mate') || '';
const STAFF = C.STAFF, ses = { get(k) { try { return sessionStorage.getItem('pt_' + k) || ''; } catch (e) { return ''; } }, set(k, v) { try { sessionStorage.setItem('pt_' + k, v); } catch (e) {} } };
let duty = window.PTDuty && C.WHO[window.PTDuty.who] ? window.PTDuty.who : 'ping';
const qs = new URLSearchParams(location.search), AUTO = navigator.webdriver === true;
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const store = { get(k, d) { try { const v = localStorage.getItem('pt_' + k); return v === null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pt_' + k, v); } catch (e) {} } };
const uri = svg => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const motion = () => !AUTO && !reduce && store.get('fx', 'on') === 'on';

/* ---------- 天色：台北時間 ---------- */
function tod(d) {
  const q = qs.get('tod'); if (/^(dawn|day|dusk|night)$/.test(q || '')) return q;
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(d || new Date()), n = t => +p.find(x => x.type === t).value;
  const m = (n('hour') % 24) * 60 + n('minute'); return m < 300 ? 'night' : m < 450 ? 'dawn' : m < 1005 ? 'day' : m < 1110 ? 'dusk' : 'night';
}

/* ---------- 擺場景 ---------- */
const box = (cls, st, body) => `<div class="${cls}" style="${st}">${body || ''}</div>`;
function propHTML([name, x, y, h, o], i) {
  o = o || {}; const fn = A.PROP[name] || A.MOVER[name], art = fn(name === 'numbers' ? { t: newYear() } : o), w = (art[0] / art[1] * h).toFixed(1);
  const sway = /palm|plume|bamboo|cotton/.test(name) ? (o.wind ? ' sway wind' : ' sway') : o.float ? ' float' : '';
  const beam = o.beam ? '<i class="st-beam"></i>' : '';
  return box('st-prop' + (o.flip ? ' flip' : ''), `--x:${x};--y:${y};--h:${h};--w:${w}`, `<div class="in${sway}" style="animation-delay:-${(i * 1.7 % 5).toFixed(1)}s">${beam}${A.S(art[0], art[1], art[2])}</div>`);
}
function moverHTML([name, y, h, t, dl, o]) {
  o = o || {}; const art = A.MOVER[name](o), w = (art[0] / art[1] * h).toFixed(1), kind = o.fly ? 'fly' : o.bob ? 'bob' : o.hop ? 'hopp' : o.glide ? 'glide' : '';
  return box('st-mv' + (o.back ? ' back' : ''), `--y:${y};--h:${h};--w:${w};--t:${t}s;--dl:${dl || 0}s`, `<div class="in ${kind}">${A.S(art[0], art[1], art[2])}</div>`);
}
function newYear() { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: 'numeric' }).formatToParts(new Date()), g = t => +p.find(x => x.type === t).value; return g('year') + (g('month') >= 6 ? 1 : 0); }
function drops(kinds, n, up, cls) {
  let h = ''; for (let i = 0; i < n; i++) { const k = kinds[i % kinds.length], s = rnd(.7, 1.25), t = rnd(up ? 9 : 8, up ? 17 : 15); h += `<i class="${up ? 'st-up' : 'st-fl'}" style="left:${((i + rnd(.1, .9)) * 100 / n).toFixed(1)}%;--s:${s.toFixed(2)};--sx:${rnd(-14, 26).toFixed(0)};--t:${t.toFixed(1)}s;--dl:-${rnd(0, t).toFixed(1)}s;background-image:${uri(A.FALL[k]).replace(/"/g, "'")}"></i>`; }
  return `<div class="${cls || 'st-drops'}">${h}</div>`;
}
const BURST = (k1, k2) => A.S(100, 100, [...Array(12)].map((_, i) => `<path d="M50 ${i % 2 ? 24 : 12}V${i % 2 ? 34 : 28}" stroke="${i % 2 ? k2 : k1}" stroke-width="3.400" stroke-linecap="round" transform="rotate(${i * 30} 50 50)"/><circle cx="50" cy="${i % 2 ? 18 : 5}" r="2.400" fill="${i % 2 ? k1 : k2}" transform="rotate(${i * 30} 50 50)"/>`).join(''));
let cur = { scene: '', fit: 'uniform', mate: '' };
function drawScene(key) {
  const s0 = A.SCENE[key] || A.SCENE.warm, s = s0.ref ? A.SCENE[s0.ref] : s0, t = s.sky || tod(), night = t === 'night', T = s.tiles;
  stage.dataset.tod = t; stage.dataset.scene = key;
  const tile = ([name, k, cls]) => /^wave/.test(name) ? box(`st-wave ${cls || ''}`, `background-image:${uri(A.S(200, 40, A.TILE[name](k))).replace(/"/g, "'")}`) : box('st-tile', `background-image:${uri(A.S(400, 200, A.TILE[name](k))).replace(/"/g, "'")}`);
  const zOf = m => m[5] && m[5].z != null ? m[5].z : m[1] >= 90 ? -1 : m[1] >= 50 ? 0 : T.length - 1;
  let h = '';
  if (night) h += '<div class="st-stars"></div>'; if (s.milky) h += '<div class="st-milky"></div>';
  if (!s.noorb) h += `<div class="st-orb${night ? ' moon' : ''}${s.moon ? ' big' + s.moon : ''}"></div>`;
  if (s.shoot) h += '<i class="st-shoot"></i>';
  if (s.works) h += [[36, 34, '#FFD66B', '#FF8A75', 0], [52, 50, '#8FE0C8', '#FFFFFF', 1.3], [64, 28, '#F3A0C2', '#FFD66B', 2.5]].map(([x, y, a, b, d]) => `<i class="st-work" style="left:${x}%;top:calc(var(--u)*${y});animation-delay:${d}s;background-image:${uri(BURST(a, b)).replace(/"/g, "'")}"></i>`).join('');
  s.movers.filter(m => zOf(m) < 0).forEach(m => { h += moverHTML(m); });
  T.forEach((x, i) => { h += tile(x); s.movers.filter(m => zOf(m) === i).forEach(m => { h += moverHTML(m); }); });
  h += '<div class="st-tint"></div>' + s.props.map(propHTML).join('');
  if (s.n && s.fall) h += drops(s.fall, s.n, false); if (s.n && s.up) h += drops(s.up, s.n, true);
  view.innerHTML = h;
  const tr = A.TREAT[s.treat] || C.HOLD[s.treat]; desk.innerHTML = A.S(120, 116, deskArt() + `<g class="st-treat" transform="translate(60 30)">${tr ? tr() : ''}</g>`) + '<span class="st-spark" aria-hidden="true"></span>'; desk.hidden = false;
}
function deskArt() {
  return `<ellipse cx="60" cy="110" rx="54" ry="6" fill="rgba(35,22,14,.2)"/><path d="M12 58H108L104 108H16Z" fill="var(--primary,#C2531A)"/><path d="M12 58H108L107 70H13Z" fill="rgba(0,0,0,.14)"/><rect x="4" y="47" width="112" height="12" rx="5" fill="#E9C79A"/><rect x="4" y="54" width="112" height="5" rx="2.500" fill="#C99D66"/><rect x="26" y="74" width="68" height="24" rx="7" fill="var(--surface,#fff)"/><text x="60" y="91" text-anchor="middle" font-size="14.500" font-weight="700" fill="var(--primary,#C2531A)" font-family="Huninn,'Noto Sans TC',sans-serif">服務櫃檯</text>`;
}

/* ---------- 人物 ---------- */
function setLead(fit) {
  const x = document.createElement('div'); x.innerHTML = C.svg(duty, { fit, full: true }); const s = x.firstChild, w = C.WHO[duty];
  lead.innerHTML = s.innerHTML; lead.dataset.fit = fit; lead.dataset.who = duty; lead.setAttribute('viewBox', s.getAttribute('viewBox')); lead.classList.toggle('has-hold', s.classList.contains('has-hold'));
  lead.setAttribute('aria-label', '櫃檯服務員' + w.name); if (card) card.setAttribute('aria-label', '櫃檯服務員' + w.name);
  root.classList.remove('duty-other'); nameTexts();
}
/* 名牌、招呼語跟著值班的人換 */
function nameTexts() {
  const w = C.WHO[duty], other = duty !== 'ping';
  window.PTDuty = { who: duty, name: w.name, role: w.role };
  if (tbName && voice === duty) tbName.textContent = w.name;
  const idleP = $('.tb-idle'); if (idleP) idleP.textContent = other ? `我是${w.role}${w.name}，今天輪到我值班，有問題直接打字問我。` : '我是人民團體服務專員，有問題直接打字問我。';
  const h = $('#board .greet h2'); if (h) h.textContent = h.textContent.replace(/我是[^。]*。/, '我是' + w.name + '。');
  const sub = $('#board .greet .sub'); if (sub && !sub.dataset.base) sub.dataset.base = sub.textContent.replace(/^今天輪到我在小屏櫃檯值班。/, '');
  if (sub) sub.textContent = (other ? '今天輪到我在小屏櫃檯值班。' : '') + sub.dataset.base;
  wrap.title = '點' + w.name + '打招呼';
}
const mateSvg = () => mateBtn.querySelector('.pup');
function todaysMate() {
  const ok = x => STAFF.includes(x) && x !== duty;
  if (urlMate === 'none' || ok(urlMate)) return urlMate;
  /* 2026-12-26：平常只有值班的一個人；節日才有同事一起（mate2：auto＝節日才出現、always＝每次都有、none＝不用、或指定某一位） */
  const v = store.get('mate2', 'auto'); if (v === 'none' || (v !== 'auto' && v !== 'always' && ok(v))) return v;
  if (v === 'auto' && !cur.fest) return 'none';
  if (AUTO) return duty === 'hai' ? 'ping' : 'hai'; if (cur.mate && cur.random && ok(cur.mate)) return cur.mate;
  const keep = ses.get('matenow'); if (ok(keep) && !cur.mate) return keep;
  const last = store.get('lastmate', ''); const m = pick(STAFF.filter(x => ok(x) && x !== last)); store.set('lastmate', m); ses.set('matenow', m); return m;
}
function setMate(who, fit) {
  cur.random = /^(?:auto|always)$/.test(store.get('mate2', 'auto'));
  if (!C.WHO[who] || who === duty) { mateBtn.hidden = true; mateBtn.innerHTML = ''; cur.mate = ''; stage.classList.add('solo'); return; }
  stage.classList.remove('solo'); cur.mate = who; const w = C.WHO[who];
  mateBtn.innerHTML = C.svg(who, { fit, full: false }) + `<span class="st-tag" style="background:${w.color}">${w.name}</span>`;
  mateBtn.setAttribute('aria-label', `今天一起幫忙的${w.name}，${w.role}。點一下打招呼`); mateBtn.title = '點我打招呼'; mateBtn.hidden = false;
}
const ACTS = ['wave', 'think', 'talk', 'listen', 'point', 'nod', 'happy', 'bow', 'clap', 'oops', 'laugh', 'spin', 'hop', 'peek', 'walk', 'cheer', 'stretch', 'hum', 'sip'];
let mt = 0;
function mateAct(cls, ms) { const s = mateSvg(); if (!s) return; clearTimeout(mt); s.classList.remove(...ACTS); if (cls) { void s.getBoundingClientRect(); s.classList.add(...cls.split(' ')); } if (ms) mt = setTimeout(() => s.classList.remove(...ACTS), ms); }
let lt = 0;
function leadAct(cls, ms) { clearTimeout(lt); lead.classList.remove(...ACTS); void lead.getBoundingClientRect(); lead.classList.add(...cls.split(' ')); lt = setTimeout(() => lead.classList.remove(...ACTS), ms || 1500); }

/* ---------- 說話：名牌會換成正在說話的人 ---------- */
let voice = duty;
function speaker(who) { voice = who; const w = C.WHO[who] || C.WHO[duty], me = who === duty; if (tbName) { tbName.textContent = w.name; tbName.parentElement.style.background = me ? '' : w.color; tbName.parentElement.style.color = me ? '' : '#fff'; tbName.parentElement.classList.toggle('is-mate', !me); stage.classList.toggle('mate-talk', !me); } }
if (typeof window.say === 'function') {
  const say0 = window.say; let back = 0;
  window.say = function (text, btn, who) { speaker(who || duty); const r = say0.call(this, text, btn); clearTimeout(back); back = setTimeout(() => speaker(duty), 7000); return r; };
}
if (typeof window.pose === 'function') {
  const pose0 = window.pose;
  window.pose = function (name, ms, label) {
    clearTimeout(lt); lead.classList.remove('bow', 'clap', 'oops', 'laugh', 'spin', 'hop', 'peek', 'walk', 'cheer', 'stretch', 'hum', 'sip');
    let n = name || '';
    if (/point/.test(n) && /難倒小屏/.test(($('#board') || {}).textContent || '')) { n = 'bow'; pose0.call(this, '', ms, '真不好意思'); leadAct('bow', ms || 2400); mateAct('oops', 2400); return; }
    pose0.call(this, name, ms, label);
    if (/think/.test(n)) mateAct('think', 0); else if (/listen/.test(n)) mateAct('nod', 900);
    else if (/happy/.test(n)) mateAct(pick(['happy', 'cheer', 'clap']), 1700); else if (/point|talk/.test(n)) mateAct('clap', 1500); else if (/wave/.test(n)) mateAct('wave', 1700); else mateAct('', 0);
  };
}
const goTo2 = (v, sub) => { if (typeof window.goTo === 'function') window.goTo(v, sub); else location.hash = '#' + v; };
function speak(who, text, o) { /* o.q＝站內問題，o.go＝[頁面, 位置, 按鈕文字] */
  o = o || {}; if (typeof window.say !== 'function') return; window.say(text, o.q || '', who);
  if (o.go && prompt) { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.go[2]; b.addEventListener('click', e => { e.stopPropagation(); prompt.classList.remove('show'); goTo2(o.go[0], o.go[1]); }); prompt.appendChild(b); }
  if (typeof window.touch === 'function') window.touch();
}
/* 每位搭檔各有專長，點了會帶到對應的功能；問題都是站內已經答得出來的 */
const LINES = {
  ping: [['不知道從哪裡問起嗎？用自己的話直接問就可以。', {}], ['想找團體的電話或地址，打團體名稱就行。', { go: ['search', '', '查團體'] }], ['開會、改選、財務報告這些常辦的事，我都整理好了。', { go: ['meet', '', '看會務辦理'] }]],
  hai: [['成立協會要先找齊發起人，步驟我都排好了。', { q: '怎麼成立社會團體' }], ['改選有先後順序，一步一步來就不會亂。', { q: '理監事改選怎麼辦？' }], ['第一次開會員大會嗎？要準備的我列給您看。', { q: '會員大會怎麼開' }]],
  auntie: [['想找人一起來幫忙嗎？志工隊可以這樣成立。', { q: '協會可以成立志工隊嗎' }], ['社區的事我最熟，社區發展協會怎麼成立可以問我。', { q: '社區發展協會怎麼成立' }], ['請志工來服務，保險別忘了喔。', { q: '志工要保險嗎' }]],
  dan: [['期限我記得最牢。要不要算算最晚哪一天？', { go: ['meet', 'm-dates', '算期限'] }], ['開會通知要提早寄，別拖到最後一天。', { q: '會員大會幾天前要通知' }], ['送件之前先把文件對一遍，少跑一趟。', { go: ['apply', '', '準備送件'] }]],
  meng: [['申請書、名冊、會議紀錄，書表都放在這裡。', { go: ['forms', '', '下載書表'] }], ['圖記不見了先別慌，可以這樣處理。', { q: '圖記遺失怎麼辦' }], ['會議紀錄要寫哪些，我說給您聽。', { q: '會議紀錄要寫什麼' }]],
  heng: [['把團體名稱告訴我，我幫您找。', { go: ['search', '', '查團體'] }], ['三十三個鄉鎮市我都跑過，找團體交給我。', { go: ['search', '', '查團體'] }], ['想知道附近有哪些社區發展協會嗎？', { q: '長治鄉有哪些社區發展協會？' }]],
  coco: [['年度的預算和決算什麼時候要送，我說給您聽。', { q: '預算決算什麼時候要送' }], ['協會的錢要怎麼管、可以開幾個戶頭？', { q: '協會可以開幾個戶頭' }], ['人數夠不夠開會、要幾票才通過，可以先算一算。', { go: ['meet', 'm-count', '算人數'] }]],
  chao: [['辦活動要不要買保險？我跟您說。', { q: '協會辦活動要保公共意外責任險嗎' }], ['辦摸彩、抽獎，獎品金額大的要注意扣稅。', { q: '協會辦摸彩要申請嗎' }], ['活動想申請補助，先看要準備什麼。', { q: '協會要怎麼申請縣府補助' }]],
  liu: [['會務文件可以直接在網頁上填，我帶您去。', { go: ['fill', '', '線上填報'] }], ['開會可以用視訊嗎？章程要先寫明喔。', { q: '理事會可以用視訊開嗎' }], ['一次問好幾件事也可以，我們會一件一件回答。', {}]],
  wu: [['會員想退會要怎麼辦？', { q: '會員可以退會嗎要怎麼辦' }], ['入會要誰同意？看章程怎麼寫。', { q: '入會要理事會通過嗎' }], ['會員名冊可以給誰看？', { q: '會員名冊可以給其他會員看嗎' }]],
  zhu: [['會員大會的議程，照這個順序排。', { q: '會員大會的議程要有哪些' }], ['人數不夠流會了？別急，這樣處理。', { q: '會員大會流會怎麼辦' }], ['會議紀錄要寫哪些，我說給您聽。', { q: '會議紀錄要寫什麼' }]],
  man: [['改選每一步的日期，我幫您算。', { go: ['meet', 'm-dates', '算期限'] }], ['理事長出缺了？原則上一個月內要補選。', { q: '理事長過世了副理事長可以直接接任嗎' }], ['交接要點交哪些東西，別漏了。', { q: '理事長交接要移交哪些東西' }]]
};
const MATE_MOVE = { ping: ['wave', 'happy', 'point'], hai: ['clap', 'point', 'happy'], auntie: ['laugh', 'wave', 'clap'], dan: ['nod', 'wave', 'laugh'], meng: ['hop happy', 'wave', 'cheer'], heng: ['point', 'happy', 'wave'], coco: ['clap', 'point', 'laugh'], chao: ['cheer', 'point', 'wave'], liu: ['hop happy', 'wave', 'clap'], wu: ['wave', 'happy', 'nod'], zhu: ['laugh', 'clap', 'wave'], man: ['nod', 'point', 'laugh'] };
const IDLE = { ping: ['nod', 'hop', 'wave', 'hum'], hai: ['nod', 'clap', 'hop', 'stretch'], auntie: ['laugh', 'nod', 'wave', 'sip'], dan: ['nod', 'stretch', 'sip', 'laugh'], meng: ['hop', 'hum', 'nod', 'cheer'], heng: ['nod', 'stretch', 'hop', 'wave'], coco: ['nod', 'hum', 'laugh', 'sip'], chao: ['hop', 'nod', 'cheer', 'wave'], liu: ['hum', 'hop', 'nod', 'wave'], wu: ['nod', 'hum', 'wave', 'hop'], zhu: ['laugh', 'nod', 'sip', 'wave'], man: ['nod', 'stretch', 'laugh', 'sip'] };
const turn = {};
function tapMate() {
  const w = cur.mate; if (!w) return; const i = turn[w] = (turn[w] || 0) + 1, line = LINES[w][(i - 1) % LINES[w].length];
  mateAct(MATE_MOVE[w][(i - 1) % 3], 1600); setTimeout(() => { if (voice === w) mateAct('talk', 1800); }, 1650);
  lead.style.setProperty('--ex', '4px'); setTimeout(() => lead.style.removeProperty('--ex'), 1800);
  speak(w, line[0], line[1]); if (i % 4 === 0) shower(14);
}
mateBtn.addEventListener('click', tapMate);
let taps = 0;
wrap.addEventListener('click', e => {
  if (e.target.closest('.nudge')) return; taps++; speaker(duty);
  const r = lead.getBoundingClientRect(), y = (e.clientY - r.top) / r.height, x = (e.clientX - r.left) / r.width;
  if (taps === 1) return; /* 第一次點：照原本的揮手和小提醒 */
  if (taps % 3 === 0) { const L = LINES[duty], line = L[(taps / 3 - 1) % L.length]; leadAct('talk', 1800); speak(duty, line[0], line[1]); return; }
  leadAct(y < .3 ? 'laugh' : x > .62 ? 'happy' : pick(['spin', 'hop laugh', 'bow', 'clap', 'cheer']), 1500); mateAct(pick(['laugh', 'clap', 'hop']), 1200);
  if (taps % 5 === 0) shower(16);
});
/* 桌上的小驚喜：這個月的會務提醒 */
let gi = 0;
desk.addEventListener('click', () => {
  const list = window.PTMonth || []; desk.classList.remove('open'); void desk.offsetWidth; desk.classList.add('open');
  leadAct('happy', 1700); mateAct('clap', 1700); shower(18);
  if (list.length) { const m = list[gi++ % list.length]; speak(duty, '小提醒：' + (m[4] || m[0] + '，' + m[1]), { q: m[2] }); }
  else speak(duty, '有問題直接打字問我，我馬上幫您查。');
});

/* ---------- 點背景：放一個應景的小東西飛上去（天燈、煙火、氣球、愛心…），只是好玩，不影響問答 ---------- */
const POP = { lantern: 'lamp', midautumn: 'lamp', qixi: 'star', night: 'star', halloween: 'star', newyear: 'work', doubleten: 'work', lunarny: 'work', valentine: 'heart', mother: 'heart', women: 'heart', socialwork: 'heart', volunteer: 'heart', children: 'balloon', coopday: 'balloon', christmas: 'snow', dongzhi: 'lamp', summer: 'bubble', ocean: 'bubble', father: 'bubble', dragonboat: 'bubble', spring: 'petal', sakura: 'petal', forest: 'leaf2', autumn: 'leaf', chongyang: 'leaf', teacher: 'leaf' };
const POP_SAY = { lamp: '天燈飛上去了，許個願吧。', work: '放煙火囉，好漂亮！', heart: '收到您的愛心了，謝謝。', balloon: '氣球飛上去囉。', snow: '雪花飄起來了。', bubble: '泡泡飛起來了。', star: '星星亮了一下。' };
const POP_ART = {
  lamp: () => A.S(40, 52, `<path d="M8 6C8 2 32 2 32 6L36 34C36 40 4 40 4 34Z" fill="#F7A15A"/><path d="M20 3C28 3 32 4 32 6L36 34C36 38 28 39 20 39Z" fill="#EE8A3C"/><ellipse cx="20" cy="36" rx="13" ry="5" fill="rgba(255,236,160,.9)"/><path d="M20 40C17 35 20 32 20 28 20 32 24 35 20 40Z" fill="#FFE08A"/>`),
  balloon: () => { const k = pick(['#EB5757', '#FFC83D', '#4DB6E5', '#6BCB77', '#A77BF3']); return A.S(30, 52, `<path d="M15 30Q18 40 14 52" fill="none" stroke="#B9A58F" stroke-width="1.200"/><ellipse cx="15" cy="16" rx="12" ry="15" fill="${k}"/><path d="M12 30h6l-3-4z" fill="${k}"/><ellipse cx="10" cy="10" rx="3" ry="5" fill="rgba(255,255,255,.55)"/>`); },
  work: () => BURST(pick(['#FFD66B', '#8FE0C8', '#F3A0C2', '#FF8A75']), pick(['#FFFFFF', '#FFD66B', '#9DA8FF']))
};
let pops = 0;
stage.addEventListener('click', e => {
  if (!motion() || e.target.closest('.clerkwrap,.st-mate,.st-desk,.status,.nudge,button,a')) return;
  const r = view.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (y > r.height * .8 || view.querySelectorAll('.st-pop').length > 7) return;
  const kind = POP[cur.scene] || (stage.dataset.tod === 'night' ? 'star' : 'heart'), art = POP_ART[kind] ? POP_ART[kind]() : A.FALL[kind] || A.FALL.star;
  const i = document.createElement('i'); i.className = 'st-pop' + (kind === 'work' ? ' burst' : ''); i.style.cssText = `left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--w:${kind === 'work' ? 58 : kind === 'lamp' || kind === 'balloon' ? 26 : 17};--dx:${rnd(-26, 26).toFixed(0)};background-image:${uri(art).replace(/"/g, "'")}`;
  view.appendChild(i); setTimeout(() => i.remove(), 2100);
  if (++pops % 3 === 1) mateAct('clap', 900);
  if (pops === 3 && POP_SAY[kind] && !lead.classList.contains('think') && !lead.classList.contains('talk')) { leadAct('happy', 1500); speak(duty, POP_SAY[kind], {}); }
});

/* ---------- 眼睛跟著游標或手指 ---------- */
let look = 0;
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || look || !motion() || stage.classList.contains('st-paused')) return;
  look = requestAnimationFrame(() => { look = 0; [lead, mateSvg()].forEach((s, i) => { if (!s) return; const r = s.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .32), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 180) * 5; s.style.setProperty('--ex', ((i ? -1 : 1) * dx / d * k).toFixed(1) + 'px'); s.style.setProperty('--ey', (dy / d * k).toFixed(1) + 'px'); }); });
}, { passive: true });
/* 打字時小屏邊聽邊記 */
const qin = $('#q'); if (qin) qin.addEventListener('focus', () => { const s = $('.st-show'); if (s) s.remove(); });

/* ---------- 灑花：短短幾秒，灑完就收掉 ---------- */
const SHOW = { snow: ['snowT', 'star', 'conf1', 'conf4'], none: ['conf1', 'conf2', 'conf3', 'conf4'] };
function kindsNow() { const s0 = A.SCENE[cur.scene] || {}, s = s0.ref ? A.SCENE[s0.ref] : s0, f = (s.fall || s.up || []).filter(k => !/firefly|bubble|snow2|grain/.test(k)); return f.includes('snow') ? SHOW.snow : f.length ? f : SHOW.none; }
function shower(n, wide) {
  if (!motion() || document.hidden) return; const old = $('.st-show'); if (old) old.remove();
  const b = document.createElement('div'); b.className = 'st-show' + (wide ? ' wide' : ''); b.setAttribute('aria-hidden', 'true');
  const ks = kindsNow(), r = card.getBoundingClientRect(); if (!wide) { b.style.left = r.left + 'px'; b.style.width = r.width + 'px'; b.style.top = Math.max(0, r.top) + 'px'; b.style.height = r.height + 'px'; }
  b.innerHTML = [...Array(n)].map((_, i) => `<i style="left:${((i + Math.random()) * 100 / n).toFixed(1)}%;--s:${rnd(.8, 1.4).toFixed(2)};--sx:${rnd(-30, 40).toFixed(0)};--t:${(wide ? rnd(3.2, 5.6) : rnd(1.5, 2.8)).toFixed(2)}s;--dl:${rnd(0, wide ? 1.6 : .5).toFixed(2)}s;background-image:${uri(A.FALL[ks[i % ks.length]]).replace(/"/g, "'")}"></i>`).join('');
  document.body.appendChild(b); setTimeout(() => b.remove(), wide ? 7400 : 3500);
}
const card = $('.clerkcard');
/* 說話框右邊的兩顆小按鈕：換人、換佈景（換佈景那一顆由 festive.js 放進來） */
const talk = $('.talkbox'); let dutyBtn = null;
if (talk && !AUTO) {
  const tools = document.createElement('div'); tools.className = 'tb-tools'; talk.appendChild(tools);
  dutyBtn = document.createElement('button'); dutyBtn.type = 'button'; dutyBtn.id = 'dutybtn'; dutyBtn.title = '換另一位服務人員值班'; dutyBtn.innerHTML = '<span aria-hidden="true">🙋</span><span>換人</span>';
  dutyBtn.addEventListener('click', e => { e.stopPropagation(); store.set('duty2', 'random'); nextDuty(); });
  tools.appendChild(dutyBtn);
}

/* ---------- 閒著的時候自己動一動 ---------- */
let idle = 0;
const homeOn = () => { const v = $('#v-home'); return !!(v && v.classList.contains('on')); };
function idleTick() {
  clearTimeout(idle); idle = setTimeout(() => {
    const busy2 = lead.classList.contains('think') || lead.classList.contains('listen') || lead.classList.contains('talk');
    if (motion() && !root.classList.contains('fx-rest') && !document.hidden && homeOn() && !stage.classList.contains('st-paused') && !busy2) {
      if (cur.mate && Math.random() < .5) mateAct(pick(IDLE[cur.mate] || IDLE.ping), 1700);
      else leadAct(pick(IDLE[duty] || IDLE.ping), 1700);
    }
    idleTick();
  }, rnd(9000, 15000));
}

/* 舞台本身不捲動（有些瀏覽器點到邊邊的按鈕會把裡面的內容推走） */
stage.addEventListener('scroll', () => { stage.scrollLeft = stage.scrollTop = 0; });
/* ---------- 停與開 ---------- */
function syncMotion() { root.classList.toggle('fx-on', motion()); }
/* 放著一分鐘沒動就休息，省手機的電；一碰就醒 */
let lastUse = Date.now(); ['pointerdown', 'pointermove', 'scroll', 'keydown', 'touchstart'].forEach(k => addEventListener(k, () => { lastUse = Date.now(); if (root.classList.contains('fx-rest')) root.classList.remove('fx-rest'); }, { passive: true, capture: true }));
setInterval(() => { if (Date.now() - lastUse > 6e4) root.classList.add('fx-rest'); }, 5000);
let seen = true;
if ('IntersectionObserver' in window) new IntersectionObserver(x => { seen = x[x.length - 1].isIntersecting; stage.classList.toggle('st-paused', !seen); }, { rootMargin: '40px' }).observe(stage);

/* ---------- 對外 ---------- */
let first = true;
function apply(o) { /* {scene, fit} 由 festive.js 決定 */
  syncMotion(); cur.fest = !!o.fest; const who = todaysMate(), chg = cur.scene !== o.scene || cur.tod !== tod();
  if (chg) { drawScene(o.scene); cur.scene = o.scene; cur.tod = tod(); }
  if (cur.fit !== o.fit || first || lead.dataset.who !== duty) setLead(o.fit);
  if (cur.fit !== o.fit || cur.mate !== who || first) setMate(who, o.fit);
  cur.fit = o.fit; stage.classList.add('ready');
  if (first) { first = false; if (motion() && homeOn()) enter(); idleTick(); }
  else if (motion() && homeOn()) { leadAct('spin', 900); mateAct('hop', 900); shower(16); }
  document.dispatchEvent(new CustomEvent('pt:look', { detail: { fit: cur.fit, mate: cur.mate, duty, scene: cur.scene } }));
}
/* 換人值班：原本的人揮手走出去，新的人走進來打招呼 */
let swapping = 0;
function setDuty(who, quiet) {
  if (!C.WHO[who] || who === duty || swapping) return duty;
  const go = () => {
    duty = who; ses.set('dutynow', who); store.set('lastduty', who); voice = duty; speaker(duty); setLead(cur.fit);
    if (cur.mate === duty) { cur.mate = ''; setMate(todaysMate(), cur.fit); }
    document.dispatchEvent(new CustomEvent('pt:look', { detail: { fit: cur.fit, mate: cur.mate, duty, scene: cur.scene } }));
  };
  if (quiet || !motion() || !homeOn()) { go(); return duty; }
  swapping = 1; leadAct('wave', 600); stage.classList.add('leaving'); lead.classList.add('walk');
  setTimeout(() => {
    go(); stage.classList.remove('leaving'); stage.classList.add('entering'); lead.classList.add('walk');
    setTimeout(() => { stage.classList.remove('entering'); lead.classList.remove('walk'); swapping = 0; leadAct('wave', 1900); mateAct('clap', 1500); const w = C.WHO[duty]; speak(duty, `換我來！我是${w.name}，${w.tag}。`, {}); }, 950);
  }, 620);
  return who;
}
function nextDuty() { const i = STAFF.indexOf(duty); return setDuty(STAFF[(i + 1) % STAFF.length]); }
function enter() { /* 進場：小屏和搭檔走到櫃檯旁 */
  stage.classList.add('entering'); lead.classList.add('walk'); const m = mateSvg(); if (m) m.classList.add('walk');
  setTimeout(() => { stage.classList.remove('entering'); lead.classList.remove('walk'); if (m) m.classList.remove('walk'); if (!lead.classList.contains('think')) { leadAct('wave', 1900); mateAct('wave', 1900); } }, 1150);
  let done = false; try { done = sessionStorage.getItem('pt_open') === cur.scene; sessionStorage.setItem('pt_open', cur.scene); } catch (e) {}
  if (!done) setTimeout(() => { if (document.activeElement !== qin) shower(innerWidth < 700 ? 16 : 34, true); }, 900);
}
setInterval(() => { if (cur.scene && cur.tod !== tod() && !document.hidden) { drawScene(cur.scene); cur.tod = tod(); } }, 6e4);
window.PTStage = { apply, tod, motion, syncMotion, shower, setDuty, nextDuty, get duty() { return duty; }, get state() { return Object.assign({ duty }, cur); }, forget() { urlMate = ''; }, nextMate() { urlMate = ''; store.set('mate2', 'always'); cur.random = false; cur.mate = ''; setMate(todaysMate(), cur.fit); mateAct('wave', 1700); document.dispatchEvent(new CustomEvent('pt:look', { detail: { fit: cur.fit, mate: cur.mate, duty, scene: cur.scene } })); return cur.mate; } };

/* ---------- 樣式 ---------- */
const css = document.createElement('style'); css.textContent = C.CSS + `
.stage[data-tod=dawn]{background:linear-gradient(#9CC9E8,#FAD9C0 55%,#FFE9C9 78%)}
.stage[data-tod=day]{background:linear-gradient(#83C6EC,#BFE3F5 45%,#EAF6F7 75%)}
.stage[data-tod=dusk]{background:linear-gradient(#5E70B2,#D88C8C 48%,#FFC985 74%)}
.stage[data-tod=night]{background:linear-gradient(#141D47,#2B3B78 55%,#55669F 80%)}
#stview{opacity:0;transition:opacity .5s}.stage.ready #stview{opacity:1}
#stview>div,#stview>i{position:absolute;pointer-events:none}
.st-tile{inset:0;background-repeat:repeat-x;background-position:50% 100%;background-size:calc(var(--u)*400) calc(var(--u)*200)}
.st-wave{left:0;width:calc(100% + var(--u)*200);height:calc(var(--u)*40);background-repeat:repeat-x;background-size:calc(var(--u)*200) calc(var(--u)*40)}
.st-wave.slow{bottom:calc(var(--u)*36)}.st-wave.fast{bottom:calc(var(--u)*18)}
.st-stars{inset:0 0 45% 0;background-image:radial-gradient(1.4px 1.4px at 12% 30%,#fff,transparent),radial-gradient(1.2px 1.2px at 28% 62%,#fff,transparent),radial-gradient(1.7px 1.7px at 44% 18%,#FFE9B8,transparent),radial-gradient(1.2px 1.2px at 58% 52%,#fff,transparent),radial-gradient(1.6px 1.6px at 71% 26%,#fff,transparent),radial-gradient(1.2px 1.2px at 86% 58%,#FFE9B8,transparent),radial-gradient(1.4px 1.4px at 94% 16%,#fff,transparent),radial-gradient(1.2px 1.2px at 5% 72%,#fff,transparent),radial-gradient(1.3px 1.3px at 36% 84%,#fff,transparent)}
.st-milky{inset:-10% -20% 40% -20%;background:linear-gradient(104deg,transparent 38%,rgba(214,206,255,.26) 47%,rgba(255,255,255,.34) 50%,rgba(214,206,255,.26) 53%,transparent 62%)}
.st-orb{left:50%;top:calc(var(--u)*34);width:calc(var(--u)*34);height:calc(var(--u)*34);margin-left:calc(var(--u)*2);border-radius:50%;background:#FFE08A;box-shadow:0 0 0 calc(var(--u)*7) rgba(255,232,150,.35),0 0 0 calc(var(--u)*15) rgba(255,232,150,.18)}
.stage[data-tod=dusk] .st-orb,.stage[data-tod=dawn] .st-orb{top:calc(var(--u)*58);background:#FFD08A}
.st-orb.moon{background:radial-gradient(circle at 34% 34%,#FFFBE8 0 12%,transparent 13%),radial-gradient(circle at 66% 62%,#E9DDAE 0 11%,transparent 12%),radial-gradient(circle at 40% 72%,#EDE2B8 0 7%,transparent 8%),#F7EFCB;box-shadow:0 0 0 calc(var(--u)*6) rgba(247,239,203,.16),0 0 0 calc(var(--u)*13) rgba(247,239,203,.08)}
.st-orb.big1{width:calc(var(--u)*44);height:calc(var(--u)*44);margin-left:calc(var(--u)*-22);top:calc(var(--u)*26)}
.st-orb.big2{z-index:1;width:calc(var(--u)*86);height:calc(var(--u)*86);margin-left:calc(var(--u)*-43);top:calc(var(--u)*24)}
.st-tint{inset:0;background:none}.stage[data-tod=dusk] .st-tint{background:linear-gradient(rgba(255,150,90,.12),rgba(130,70,110,.2))}.stage[data-tod=dawn] .st-tint{background:rgba(255,214,170,.16)}
.stage[data-tod=night] .st-tint{background:linear-gradient(rgba(16,24,70,.18),rgba(16,24,70,.4))}
.stage[data-scene=christmas] .st-tint,.stage[data-scene=lunarny] .st-tint,.stage[data-scene=lantern] .st-tint,.stage[data-scene=halloween] .st-tint,.stage[data-scene=night] .st-tint,.stage[data-scene=newyear] .st-tint,.stage[data-scene=qixi] .st-tint{background:none}
.st-prop{left:calc(50% + var(--u)*var(--x));bottom:calc(var(--u)*var(--y));width:calc(var(--u)*var(--w));height:calc(var(--u)*var(--h));margin-left:calc(var(--u)*var(--w)/-2)}
.st-prop.flip{transform:scaleX(-1)}.st-prop .in,.st-prop svg,.st-mv svg{display:block;width:100%;height:100%;overflow:visible}
.st-beam{position:absolute;left:50%;top:16%;width:calc(var(--u)*120);height:calc(var(--u)*34);margin-top:calc(var(--u)*-17);transform-origin:0 50%;background:linear-gradient(90deg,rgba(255,240,170,.62),rgba(255,240,170,0));clip-path:polygon(0 46%,100% 0,100% 100%,0 54%);transform:rotate(-170deg)}
.st-mv{left:0;width:100%;height:calc(var(--u)*var(--h));bottom:calc(var(--u)*var(--y));transform:translate3d(58%,0,0)}
.st-mv .in{width:calc(var(--u)*var(--w));height:100%}.st-mv.back .in>svg{transform:none}
.st-fl,.st-up{position:absolute;width:calc(13px*var(--s));height:calc(13px*var(--s));background-size:contain;background-repeat:no-repeat;opacity:0}
.st-drops{inset:0}
.st-shoot{width:calc(var(--u)*46);height:2px;left:64%;top:calc(var(--u)*26);background:linear-gradient(90deg,#fff,transparent);transform:rotate(-24deg);opacity:0}
.st-work{width:calc(var(--u)*56);height:calc(var(--u)*56);margin-left:calc(var(--u)*-28);background-size:contain;background-repeat:no-repeat;opacity:.9}
.st-desk{position:absolute;z-index:2;left:50%;bottom:calc(var(--u)*7 + var(--lift,0px));width:var(--desk);height:calc(var(--desk)*.967);margin-left:calc(var(--desk)*-.46);padding:0;border:0;background:none;cursor:pointer}
.st-desk svg{display:block;width:100%;height:100%;overflow:visible}.st-treat{transition:transform .3s}
.st-mate{position:absolute;z-index:3;right:var(--mx);bottom:calc(var(--u)*5 + var(--lift,0px));height:var(--mate);width:calc(var(--mate)*.638);padding:0;border:0;background:none;cursor:pointer}
.clerkwrap::before,.st-mate::before{content:"";position:absolute;inset:2% -8% 14%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.62),rgba(255,255,255,.34) 55%,rgba(255,255,255,0));pointer-events:none}
.stage[data-tod=night] .clerkwrap::before,.stage[data-tod=night] .st-mate::before{background:radial-gradient(closest-side,rgba(255,226,160,.42),rgba(255,226,160,.2) 55%,rgba(255,226,160,0))}
.clerkwrap .pup,.st-mate .pup{position:relative}
/* 只有人物本身能點，旁邊透明的地方讓給桌上的小驚喜 */
.clerkwrap,.clerkwrap .pup,.st-mate,.st-mate .pup{pointer-events:none}.clerkwrap .hit,.st-mate .hit{pointer-events:all}.st-tag{pointer-events:auto}
.st-mate .pup{width:100%;height:100%;transform:scaleX(-1)}
.st-tag{position:absolute;left:50%;bottom:calc(var(--u)*-3);transform:translateX(-50%);color:#fff;border-radius:999px;padding:0 10px;font-size:.8rem;line-height:1.75;white-space:nowrap;font-family:"Huninn","Noto Sans TC",sans-serif}
.mate-talk .st-tag{opacity:0}
.stage.solo .st-desk{margin-left:calc(var(--desk)*.1)}
.tb-tools{flex:none;display:flex;flex-direction:column;gap:4px;align-items:stretch}
#dutybtn,.tb-tools #themefab.intalk{position:static;display:inline-flex;align-items:center;justify-content:center;gap:5px;width:auto;min-width:0;height:auto;min-height:32px;border:1.5px solid var(--line);border-radius:12px;background:var(--soft2);color:var(--ink);padding:2px 10px;font-family:inherit;font-size:15px;line-height:1.2;box-shadow:none;cursor:pointer}
#dutybtn span+span,.tb-tools #themefab.intalk .tf-l{position:static;font-size:.8rem;white-space:nowrap}
#dutybtn:hover,.tb-tools #themefab.intalk:hover{border-color:var(--primary)}
.st-pop{z-index:3;width:calc(var(--u)*var(--w));height:calc(var(--u)*var(--w));margin:calc(var(--u)*var(--w)/-2) 0 0 calc(var(--u)*var(--w)/-2);background-size:contain;background-repeat:no-repeat;background-position:50% 50%;animation:stPopUp 1.9s ease-out both}
.st-pop.burst{animation:stPopBurst 1.2s ease-out both}
@keyframes stPopUp{0%{transform:translate3d(0,0,0) scale(.3);opacity:0}14%{opacity:1;transform:translate3d(0,calc(var(--u)*-6),0) scale(1)}100%{transform:translate3d(calc(var(--dx)*1px),calc(var(--u)*-84),0) scale(1.08);opacity:0}}
@keyframes stPopBurst{0%{transform:scale(.1);opacity:0}18%{opacity:1}70%{transform:scale(1);opacity:.95}100%{transform:scale(1.18);opacity:0}}
.stage{cursor:pointer}.clerkcard .talkbox{cursor:auto}
.st-show{position:fixed;z-index:24;pointer-events:none;overflow:hidden;border-radius:28px}.st-show.wide{inset:0;border-radius:0}
.st-show i{position:absolute;top:-24px;width:calc(15px*var(--s));height:calc(15px*var(--s));background-size:contain;background-repeat:no-repeat;animation:stShow var(--t) var(--dl) cubic-bezier(.3,.2,.6,1) both}
.st-show.wide i{--dist:104vh}
@media (prefers-reduced-motion:no-preference){
.fx-on .st-mv{animation:stGo var(--t) var(--dl) linear infinite}.fx-on .st-mv.back{animation-name:stBack}
.fx-on .st-mv .bob{animation:stBob 2.6s ease-in-out infinite alternate}.fx-on .st-mv .glide{animation:stGlide 7s ease-in-out infinite alternate}
.fx-on .st-mv .fly{animation:stFly 5s ease-in-out infinite alternate}.fx-on .st-mv .hopp{animation:stHop .62s cubic-bezier(.3,.1,.5,1) infinite}
.fx-on .st-prop .sway{animation:stSway 5.4s ease-in-out infinite alternate;transform-origin:50% 100%}.fx-on .st-prop .wind{animation:stWind 1.9s ease-in-out infinite alternate}
.fx-on .st-prop .float{animation:stFloat 5s ease-in-out infinite alternate}
.fx-on .st-wave.slow{animation:stWave 15s linear infinite}.fx-on .st-wave.fast{animation:stWave 9s linear infinite reverse}
.fx-on .st-fl{animation:stFall var(--t) var(--dl) linear infinite}.fx-on .st-up{animation:stRise var(--t) var(--dl) ease-in-out infinite}
.fx-on .st-shoot{animation:stShoot 9s 2s ease-in infinite}.fx-on .st-work{animation:stWork 3.9s ease-out infinite both}
.fx-on .st-beam{animation:stBeam 9s ease-in-out infinite alternate}
.fx-on .st-bulb{animation:pupBulb 1.5s steps(2,jump-none) infinite alternate}.fx-on .st-twinkle{animation:pupBulb 1.9s steps(2,jump-none) infinite alternate}.fx-on .st-glowy{animation:pupBulb 1.7s steps(3,jump-none) infinite alternate}
.fx-on .st-sway{animation:pupSwing 3.4s ease-in-out infinite alternate}.fx-on .st-bobby{animation:stBob 2.4s ease-in-out infinite alternate}
.fx-on .st-flap{animation:stFlap .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 40%}.fx-on .st-flutter{animation:stFlut .24s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 50%}
.fx-on .st-row{animation:stRow .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:30% 0}.fx-on .st-step{animation:stStep .22s ease-in-out infinite alternate}.fx-on .st-nodhead{animation:stNod .7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:80% 80%}
.fx-on .st-desk .st-treat{animation:stTreat 4.8s ease-in-out infinite}.fx-on .st-desk.open .st-treat{animation:stOpen .7s ease-out 1}
.fx-on .st-desk .steam{animation:pupSteam 2.8s ease-in-out infinite}
.fx-on .st-desk .spinny{animation:pupTurn 2.4s linear infinite}.fx-on .st-desk .swingy{animation:pupSwing 2.6s ease-in-out infinite alternate}
.fx-on .stage.leaving .clerkwrap{animation:stOutL .62s cubic-bezier(.5,0,.8,.4) both}
.fx-on .stage.entering .clerkwrap{animation:stInL 1.15s cubic-bezier(.3,.5,.4,1) both}.fx-on .stage.entering .st-mate{animation:stInR 1.15s cubic-bezier(.3,.5,.4,1) both}
}
.stage.st-paused #stview *,.stage.st-paused .st-desk *,.stage.st-paused .pup *,.fx-rest #stview *,.fx-rest .st-desk *,.fx-rest .pup *,.fx-rest #ptfall i,.fx-rest #ptpass,.fx-rest #ptgarland *{animation-play-state:paused!important}
.st-desk:focus-visible,.st-mate:focus-visible{outline:3px solid var(--sun);outline-offset:-2px;border-radius:14px}
@keyframes stGo{from{transform:translate3d(calc(var(--u)*var(--w)*-1.05),0,0)}to{transform:translate3d(102%,0,0)}}
@keyframes stBack{from{transform:translate3d(102%,0,0)}to{transform:translate3d(calc(var(--u)*var(--w)*-1.05),0,0)}}
@keyframes stBob{from{transform:translateY(2%) rotate(-1.2deg)}to{transform:translateY(-6%) rotate(1.6deg)}}
@keyframes stGlide{from{transform:translateY(10%)}to{transform:translateY(-22%) rotate(-3deg)}}
@keyframes stFly{0%{transform:translate(0,0)}30%{transform:translate(30%,-90%) rotate(10deg)}60%{transform:translate(-20%,-20%) rotate(-8deg)}100%{transform:translate(20%,-150%)}}
@keyframes stHop{0%,100%{transform:translateY(0)}45%{transform:translateY(-42%)}}
@keyframes stSway{from{transform:rotate(-1.3deg)}to{transform:rotate(1.7deg)}}
@keyframes stWind{from{transform:rotate(2deg) skewX(-1deg)}to{transform:rotate(6deg) skewX(-4deg)}}
@keyframes stFloat{from{transform:translateY(4%)}to{transform:translateY(-9%) rotate(2deg)}}
@keyframes stWave{to{transform:translate3d(calc(var(--u)*-200),0,0)}}
@keyframes stFall{0%{transform:translate3d(0,-20px,0) rotate(0);opacity:0}8%{opacity:.95}85%{opacity:.95}100%{transform:translate3d(calc(var(--sx)*1px),calc(var(--sh)*.9),0) rotate(320deg);opacity:0}}
@keyframes stRise{0%{transform:translate3d(0,calc(var(--sh)*.82),0);opacity:0}15%{opacity:.95}60%{opacity:.75}100%{transform:translate3d(calc(var(--sx)*1px),calc(var(--sh)*.08),0);opacity:0}}
@keyframes stShoot{0%,88%{opacity:0;transform:rotate(-24deg) translateX(0)}90%{opacity:1}97%,100%{opacity:0;transform:rotate(-24deg) translateX(calc(var(--u)*-110))}}
@keyframes stWork{0%{transform:scale(.1);opacity:0}14%{opacity:1}55%{transform:scale(1);opacity:.9}80%,100%{transform:scale(1.12);opacity:0}}
@keyframes stBeam{from{transform:rotate(-184deg)}to{transform:rotate(-150deg)}}
@keyframes stFlap{from{transform:scaleY(1)}to{transform:scaleY(.62)}}
@keyframes stFlut{from{transform:scaleX(1)}to{transform:scaleX(.35)}}
@keyframes stRow{from{transform:rotate(-16deg)}to{transform:rotate(20deg)}}
@keyframes stStep{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@keyframes stNod{from{transform:rotate(-5deg)}to{transform:rotate(6deg) translateY(-3px)}}
@keyframes stTreat{0%,86%,100%{transform:translate(60px,30px)}90%{transform:translate(60px,22px) rotate(-5deg)}94%{transform:translate(60px,30px) rotate(4deg)}}
@keyframes stOpen{30%{transform:translate(60px,4px) scale(1.25) rotate(-10deg)}60%{transform:translate(60px,10px) scale(1.2) rotate(9deg)}}
@keyframes stInL{from{transform:translateX(-120%)}}
@keyframes stOutL{to{transform:translateX(-130%)}}
@keyframes stInR{from{transform:translateX(120%)}}
@keyframes stShow{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}10%{opacity:1}75%{opacity:1}100%{transform:translate3d(calc(var(--sx)*1px),var(--dist,320px),0) rotate(420deg);opacity:0}}
@media print{.stage,.st-show{display:none!important}}
`; document.head.appendChild(css);
})();
