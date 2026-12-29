/* 聲音和熱鬧一點的畫面（lively.js，2026-12-26）
   使用者要求：搭配生動活潑的音效和音樂，每個節日都不同；畫面再熱鬧一些；平常櫃檯只有一位隨機的人，節日才有其他人。
   一、聲音（全部用瀏覽器的 WebAudio 當場合成，沒有任何音檔，也沒有用任何現成的歌曲）
     - 預設關閉。瀏覽器不允許網頁自己出聲，辦公室裡突然有聲音也會嚇到人，所以要民眾自己按「🔇 音樂」才會開；選擇會記在這台裝置。
     - 音效：送出問題、答案出來、一次回答好幾件、難倒小屏、換人值班、按「有幫到」、切換頁面。
     - 背景音樂：四季和每個節日各有一段，共 24 段。旋律是用佈景的代號當種子、照音階和和弦走出來的（同一個節日每次都一樣，節日之間都不同），
       速度、音階（大調、五聲音階、小調）、樂器（撥弦、木琴、音樂盒、鈴、笛）和節奏型各自不同。切到別的分頁會停，回來再接著播。
     - 自動檢查（navigator.webdriver）時不出聲。
   二、畫面
     - 分類按鈕、常見問題、首頁的六個入口依序跳出來；答案出來時標題輕輕彈一下；按「有幫到」會撒一次彩帶。
     - 節日時，櫃檯下面多一排「過節同事都來了」，點一位就換他值班；平常沒有這一排，櫃檯只有值班的一個人。
     - 系統設定「減少動態效果」或把「動態效果」關掉時，這些動作都不做。
   對外：PTSound.fx(名稱)、PTSound.sync()、PTSound.tune(佈景代號)（測試用，回傳那一段的音符） */
(function (root) {
'use strict';
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], penta: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10] };
/* 每小節的節奏型（1＝這一拍有音）；waltz 是三拍子，一小節六格 */
const FEEL = { soft: [[1, 0, 1, 0, 1, 0, 1, 1], [1, 0, 0, 1, 0, 1, 1, 0]], calm: [[1, 0, 0, 0, 1, 0, 1, 0], [1, 0, 1, 0, 0, 0, 1, 0]], bounce: [[1, 0, 1, 1, 0, 1, 1, 0], [1, 1, 0, 1, 0, 1, 0, 1]], march: [[1, 0, 1, 1, 1, 0, 1, 0], [1, 1, 1, 0, 1, 0, 1, 0]],
  drum: [[1, 1, 1, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1, 1, 0]], waltz: [[1, 0, 1, 0, 1, 0], [1, 0, 0, 1, 1, 0]], spooky: [[1, 0, 0, 1, 0, 0, 1, 0], [1, 0, 1, 0, 0, 1, 0, 0]] };
const CHORD = { major: [0, 5, 3, 4], minor: [0, 5, 3, 4], penta: [0, 3, 0, 2] };            /* 每小節的根音：音階的第幾個音 */
/* 佈景代號：[音階, 主音（MIDI）, 速度, 樂器, 節奏型]。四季比較安靜，節日比較熱鬧 */
const STYLE = {
  spring: ['major', 62, 104, 'pluck', 'soft'], summer: ['major', 65, 118, 'marimba', 'bounce'], autumn: ['penta', 60, 86, 'flute', 'calm'], winter: ['major', 67, 92, 'box', 'calm'],
  newyear: ['major', 64, 126, 'bell', 'march'], lunarny: ['penta', 62, 138, 'pluck', 'drum'], lantern: ['penta', 65, 100, 'box', 'soft'], valentine: ['major', 60, 96, 'box', 'waltz'], women: ['major', 67, 108, 'pluck', 'soft'],
  children: ['major', 72, 140, 'marimba', 'bounce'], socialwork: ['major', 62, 102, 'flute', 'soft'], mother: ['major', 65, 84, 'box', 'waltz'], dragonboat: ['penta', 57, 126, 'pluck', 'drum'], coopday: ['major', 60, 112, 'marimba', 'march'],
  father: ['major', 55, 90, 'pluck', 'soft'], qixi: ['penta', 69, 80, 'box', 'calm'], midautumn: ['penta', 64, 76, 'flute', 'calm'], teacher: ['major', 62, 96, 'flute', 'soft'], doubleten: ['major', 60, 120, 'bell', 'march'],
  chongyang: ['penta', 59, 88, 'flute', 'soft'], halloween: ['minor', 57, 112, 'marimba', 'spooky'], volunteer: ['major', 64, 114, 'pluck', 'bounce'], dongzhi: ['penta', 67, 90, 'box', 'soft'], christmas: ['major', 65, 108, 'bell', 'bounce']
};
/* 其他佈景（使用者自己挑的顏色主題）用哪一段 */
const ALIAS = { warm: 'autumn', ocean: 'summer', forest: 'spring', sakura: 'spring', night: 'winter' };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* 照音階和和弦走出一段八小節的旋律：每小節第一個音落在和弦音上，其餘一次走一、兩個音階音；第 5、6 小節重複第 1、2 小節；最後落在主音 */
function compose(key) {
  const k = STYLE[key] ? key : STYLE[ALIAS[key]] ? ALIAS[key] : 'spring', [sc, base, bpm, inst, feel] = STYLE[k], S = SCALE[sc], L = S.length, P = FEEL[feel], per = P[0].length, bars = 8;
  const R = rng([...k].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)), mel = [], bass = [];
  const midi = i => base + S[((i % L) + L) % L] + 12 * Math.floor(i / L);
  let cur = 0;
  for (let b = 0; b < bars; b++) {
    const ch = CHORD[sc][b % 4], pat = P[b % 4 === 3 ? 1 : 0], rep = b === 4 || b === 5 ? b - 4 : -1; bass.push(ch);
    for (let s = 0; s < per; s++) {
      if (rep >= 0) { mel.push(mel[rep * per + s]); continue; }
      if (!pat[s]) { mel.push(null); continue; }
      if (s === 0 && b === 0) cur = [0, 2, 4][Math.floor(R() * 3)];
      else if (s === 0) { /* 每小節第一個音：挑離上一個音最近的和弦音，不要一下子跳太遠 */
        const opts = []; for (const o of [-L, 0, L]) for (const k2 of [0, 2, 4]) { const v = ch + k2 + o; if (v >= -3 && v <= L + 2) opts.push(v); }
        opts.sort((x, y) => Math.abs(x - cur) - Math.abs(y - cur) || x - y); cur = opts[R() < .65 || opts.length < 2 ? 0 : 1];
      } else cur += [-2, -1, -1, 1, 1, 2][Math.floor(R() * 6)];
      cur = Math.max(-3, Math.min(L + 2, cur)); mel.push(cur);
    }
  }
  for (let i = mel.length - 1; i >= 0; i--) if (mel[i] != null) { let j = i - 1; while (j >= 0 && mel[j] == null) j--; const prev = j >= 0 ? mel[j] : 0; mel[i] = Math.abs(prev - L) < Math.abs(prev) ? L : 0; break; }        /* 最後一個音回到主音（挑近的那個八度） */
  return { key: k, scale: sc, bpm, inst, feel, per, bars, mel, bass, midi, notes: mel.map(m => (m == null ? null : midi(m))) };
}
const api = { STYLE, SCALE, FEEL, compose, tune: key => compose(key) };
if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
if (root.PTSound) return;

const doc = document, $ = (s, r) => (r || doc).querySelector(s), AUTO = navigator.webdriver === true;
const reduce = !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const store = { get(k, d) { try { const v = localStorage.getItem('pt_' + k); return v === null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('pt_' + k, v); } catch (e) {} } };
const on = k => store.get(k, 'off') === 'on';
const motion = () => !AUTO && !reduce && store.get('fx', 'on') === 'on';

/* ================= 一、聲音 ================= */
let ctx = null, out = null, fxBus = null, muBus = null, nbuf = null;
function audio() {
  if (ctx) return ctx; const AC = root.AudioContext || root.webkitAudioContext; if (!AC || AUTO) return null;
  try {
    ctx = new AC(); out = ctx.createDynamicsCompressor(); out.threshold.value = -20; out.ratio.value = 5; out.connect(ctx.destination);
    fxBus = ctx.createGain(); fxBus.gain.value = .55; fxBus.connect(out); muBus = ctx.createGain(); muBus.gain.value = 0; muBus.connect(out);
    nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
  return ctx;
}
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
function note(bus, t, n, d, o) {
  o = o || {}; const osc = ctx.createOscillator(), g = ctx.createGain(), peak = o.g || .2, a = o.a || .006;
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(hz(n), t); if (o.slide) osc.frequency.exponentialRampToValueAtTime(hz(n + o.slide), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  osc.connect(g); g.connect(bus); osc.start(t); osc.stop(t + d + .04);
}
function hiss(bus, t, d, o) {
  o = o || {}; const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = nbuf; f.type = o.type || 'highpass'; f.frequency.value = o.f || 5000;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.g || .05, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  src.connect(f); f.connect(g); g.connect(bus); src.start(t, Math.random() * .5, d + .05);
}
/* 音效：都很短、很輕 */
const FX = {
  tick: t => note(fxBus, t, 86, .05, { type: 'triangle', g: .1 }),
  pop: t => note(fxBus, t, 70, .1, { type: 'sine', g: .2, slide: 8 }),
  chime: t => [76, 81, 88].forEach((n, i) => note(fxBus, t + i * .07, n, .55, { type: 'sine', g: .14 })),
  multi: t => [72, 76, 79, 84, 88].forEach((n, i) => note(fxBus, t + i * .06, n, .5, { type: 'sine', g: .12 })),
  oops: t => { note(fxBus, t, 64, .2, { type: 'sine', g: .14, slide: -3 }); note(fxBus, t + .22, 59, .32, { type: 'sine', g: .12, slide: -2 }); },
  hello: t => [72, 76, 79].forEach((n, i) => note(fxBus, t + i * .09, n, .24, { type: 'triangle', g: .15 })),
  swap: t => { note(fxBus, t, 67, .13, { type: 'triangle', g: .13, slide: 12 }); note(fxBus, t + .15, 79, .28, { type: 'sine', g: .14 }); },
  cheer: t => { [72, 76, 79, 84].forEach((n, i) => note(fxBus, t + i * .08, n, .3, { type: 'triangle', g: .15 })); hiss(fxBus, t + .3, .3, { g: .04 }); note(fxBus, t + .4, 88, .7, { type: 'sine', g: .12 }); },
  page: t => note(fxBus, t, 79, .12, { type: 'sine', g: .1, slide: 5 }),
  off: t => note(fxBus, t, 76, .16, { type: 'sine', g: .12, slide: -7 })
};
let lastFx = 0;
function fx(name) {
  if (AUTO || !on('sfx') || !FX[name]) return false; const c = audio(); if (!c) return false;
  const now = performance.now(); if (name === 'tick' && now - lastFx < 90) return false; lastFx = now;
  try { if (c.state !== 'running') c.resume(); FX[name](c.currentTime + .01); } catch (e) { return false; }
  return true;
}
/* 樂器 */
const INST = {
  pluck: (t, n, d, v) => { note(muBus, t, n, Math.min(d, .5), { type: 'triangle', g: .2 * v }); note(muBus, t, n + 12, .12, { type: 'sine', g: .045 * v }); },
  marimba: (t, n, d, v) => { note(muBus, t, n, .3, { type: 'sine', g: .24 * v }); note(muBus, t, n + 24, .07, { type: 'sine', g: .05 * v }); },
  box: (t, n, d, v) => { note(muBus, t, n + 12, .95, { type: 'sine', g: .15 * v }); note(muBus, t, n + 31, .25, { type: 'sine', g: .025 * v }); },
  bell: (t, n, d, v) => { note(muBus, t, n + 12, 1.1, { type: 'sine', g: .13 * v }); note(muBus, t, n + 31, .5, { type: 'sine', g: .035 * v }); note(muBus, t, n + 24, .3, { type: 'triangle', g: .025 * v }); },
  flute: (t, n, d, v) => note(muBus, t, n + 12, Math.max(d, .32) * 1.05, { type: 'sine', g: .15 * v, a: .05 })
};
function perc(feel, t, s, per, spb) {
  if (feel === 'drum') { if (s === 0 || s === 4) note(muBus, t, 38, .22, { type: 'sine', g: .3, slide: -10 }); if (s === 2 || s === 6 || s === 7) note(muBus, t, 79, .04, { type: 'square', g: .04 }); }
  else if (feel === 'march') { if (s === 0 || s === 4) note(muBus, t, 43, .16, { type: 'sine', g: .2, slide: -8 }); if (s === 2 || s === 6) hiss(muBus, t, .08, { g: .035, f: 3000 }); }
  else if (feel === 'bounce') { if (s % 2 === 1) hiss(muBus, t, .04, { g: .02, f: 7000 }); if (s === 0) note(muBus, t, 45, .14, { type: 'sine', g: .14, slide: -6 }); }
  else if (feel === 'spooky') { if (s === 0) note(muBus, t, 40, .3, { type: 'triangle', g: .1 }); if (s === 5) hiss(muBus, t, .12, { g: .012, f: 2200, type: 'bandpass' }); }
}
let tune = null, tKey = '', nextT = 0, pos = 0, timer = 0;
function tick() {
  if (!ctx || !tune) return; const spb = 60 / tune.bpm / 2;                                   /* 一格＝八分音符 */
  while (nextT < ctx.currentTime + .4) {
    const i = pos % tune.mel.length, bar = Math.floor(i / tune.per), s = i % tune.per, m = tune.mel[i];
    if (m != null) INST[tune.inst](nextT, tune.midi(m), spb * 1.7, s === 0 ? 1 : .78);
    if (s === 0) note(muBus, nextT, tune.midi(tune.bass[bar]) - 24, spb * tune.per * .85, { type: 'triangle', g: .1, a: .02 });
    else if (s === tune.per / 2 && tune.feel !== 'waltz') note(muBus, nextT, tune.midi(tune.bass[bar] + 2) - 24, spb * tune.per * .4, { type: 'triangle', g: .06, a: .02 });
    if (tune.feel === 'waltz' && (s === 2 || s === 4)) note(muBus, nextT, tune.midi(tune.bass[bar] + (s === 2 ? 2 : 4)) - 12, spb * 1.4, { type: 'sine', g: .05 });
    perc(tune.feel, nextT, s, tune.per, spb); nextT += spb; pos++;
  }
}
function stopMusic() { if (timer) { clearInterval(timer); timer = 0; } if (ctx && muBus) { try { muBus.gain.cancelScheduledValues(ctx.currentTime); muBus.gain.setTargetAtTime(0, ctx.currentTime, .12); } catch (e) {} } }
function sceneNow() { try { return (root.PTStage && root.PTStage.state.scene) || ''; } catch (e) { return ''; } }
function playMusic(key) {
  if (AUTO || !on('music') || doc.hidden) { stopMusic(); return false; } const c = audio(); if (!c) return false;
  try { if (c.state !== 'running') c.resume(); } catch (e) {}
  const t = compose(key || sceneNow() || 'spring'); if (timer && tKey === t.key) return true;
  tune = t; tKey = t.key; pos = 0; nextT = c.currentTime + .15; muBus.gain.cancelScheduledValues(c.currentTime); muBus.gain.setTargetAtTime(.5, c.currentTime, .5);
  clearInterval(timer); timer = setInterval(tick, 90); tick(); return true;
}
/* 開關：一顆按鈕同時管音效和音樂；「換佈景」面板裡可以分開關 */
let btn = null;
function paintBtn() {
  if (!btn) return; const any = on('sfx') || on('music');
  btn.setAttribute('aria-pressed', any ? 'true' : 'false'); btn.title = any ? '關掉音樂和音效' : '打開音樂和音效（每個節日的音樂都不一樣）';
  btn.innerHTML = `<span aria-hidden="true">${any ? '🔊' : '🔇'}</span><span class="sb-l">${any ? '音樂開' : '音樂'}</span>`;
}
function sync(fromClick) { paintBtn(); if (on('music')) playMusic(); else stopMusic(); if (fromClick && (on('sfx') || on('music'))) fx(on('sfx') ? 'hello' : ''); }
function toggle() { const any = on('sfx') || on('music'); if (any) fx('off'); store.set('sfx', any ? 'off' : 'on'); store.set('music', any ? 'off' : 'on'); if (any) setTimeout(() => sync(false), 180); else sync(true); return !any; }
function mount() {
  if (btn || !doc.body) return; btn = doc.createElement('button'); btn.type = 'button'; btn.id = 'soundbtn'; btn.setAttribute('aria-label', '音樂和音效');
  btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });
  const stage = doc.getElementById('stage'); if (stage) stage.appendChild(btn); else { btn.className = 'fab'; doc.body.appendChild(btn); }   /* 放在櫃檯畫面的右上角，「服務號碼」下面 */
  paintBtn();
}
root.PTSound = { fx, sync, toggle, tune: compose, STYLE, get on() { return { sfx: on('sfx'), music: on('music'), playing: !!timer, key: tKey }; } };

/* 上次開著的：瀏覽器要等民眾第一次點畫面才准出聲。手機（尤其 iPhone）要在手指放開、點到的那一刻才准，所以這幾種動作都聽；
   講電話、切換程式之後聲音被系統停掉，也是下一次點畫面時接回來。音效和音樂都關著的時候什麼都不做，也不會去開聲音裝置 */
const wake = () => {
  if (AUTO || doc.hidden || !(on('music') || on('sfx'))) return; const c = audio(); if (!c) return;
  const go = () => { if (on('music') && !timer && !doc.hidden) playMusic(); };
  if (c.state === 'running') return go();
  try { const p = c.resume(); if (p && p.then) p.then(go, () => {}); } catch (e) {}
};
['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(t => doc.addEventListener(t, wake, true));
doc.addEventListener('visibilitychange', () => { if (doc.hidden) stopMusic(); else if (on('music')) playMusic(); });
let lastDuty = '', lastScene = '';
doc.addEventListener('pt:look', e => {
  const d = e.detail || {}; if (lastDuty && d.duty && d.duty !== lastDuty) fx('swap'); lastDuty = d.duty || lastDuty;
  if (d.scene && d.scene !== lastScene) { lastScene = d.scene; if (on('music') && ctx) playMusic(d.scene); }
  crowd();
});

/* ================= 二、畫面 ================= */
/* 答案出來：標題彈一下、響一聲 */
const board = doc.getElementById('board'); let lastTitle = '', deb = 0;
if (board && root.MutationObserver) new MutationObserver(() => {
  clearTimeout(deb); deb = setTimeout(() => {
    const h = board.querySelector('.atitle'), t = h ? h.textContent : ''; if (!t) { lastTitle = ''; return; } if (t === lastTitle) return; lastTitle = t;
    if (motion()) { board.classList.remove('lv-new'); void board.offsetWidth; board.classList.add('lv-new'); }
    fx(/難倒小屏/.test(t) ? 'oops' : board.querySelector('.mq-list') ? 'multi' : 'chime');
  }, 260);
}).observe(board, { childList: true });
const form = doc.getElementById('askform'); if (form) form.addEventListener('submit', () => fx('pop'), true);
doc.addEventListener('click', e => {
  const t = e.target.closest ? e.target.closest('button,a') : null; if (!t || t.id === 'soundbtn') return;
  if (t.classList.contains('fb-yes')) { fx('cheer'); if (motion() && root.PTStage) { try { root.PTStage.shower(innerWidth < 700 ? 14 : 24, true); } catch (err) {} } return; }
  if (t.matches('#askform button[type=submit]')) return;
  if (t.matches('.nav a,.task,.fe-card')) { fx('page'); return; }
  if (t.matches('.ttab,.qbtn,.tchip,.tmate,.tswitch,.btn,.lv-face,#dutybtn,#themefab')) fx('tick');
}, true);
/* 「換佈景」面板裡的音效、音樂開關（festive.js 畫的）按了以後，這裡跟著動 */
doc.addEventListener('click', e => { const t = e.target.closest ? e.target.closest('[data-toggle="sfx"],[data-toggle="music"]') : null; if (t) setTimeout(() => sync(true), 30); });

/* 節日才有的「同事都來了」：櫃檯下面一排臉，點了換他值班 */
let crowdKey = '', crowdN = 0;
const roomFor = card => Math.max(4, Math.min(7, Math.floor(((card.clientWidth || 330) - 32 + 6) / 60)));   /* 一排放得下幾位就放幾位，不要折成兩排 */
function crowd() {
  const C = root.PTCast, S = root.PTStage, card = $('.clerkcard'); if (!C || !S || !card) return;
  const st = S.state, fest = !!st.fest, key = fest ? st.scene + '|' + st.duty + '|' + (st.mate || '') : '';
  let box = doc.getElementById('lv-crowd'); if (key === crowdKey) return; crowdKey = key;
  if (!fest) { if (box) box.remove(); return; }
  if (!box) { box = doc.createElement('div'); box.id = 'lv-crowd'; card.appendChild(box); }
  const others = C.STAFF.filter(k => k !== st.duty && k !== st.mate), n = roomFor(card), pick = others.sort(() => Math.random() - .5).slice(0, n); crowdN = n;
  box.innerHTML = `<p>過節同事都來了，點一位換他值班</p><div class="lv-row">${pick.map((k, i) => `<button type="button" class="lv-face" data-who="${k}" style="--i:${i}" title="${C.WHO[k].role}，${C.WHO[k].tag}"><span aria-hidden="true">${C.face(k, st.fit)}</span><b>${C.WHO[k].name}</b></button>`).join('')}</div>`;
}
doc.addEventListener('click', e => { const t = e.target.closest ? e.target.closest('.lv-face') : null; if (t && root.PTStage) { store.set('duty2', 'random'); root.PTStage.setDuty(t.dataset.who); } });
let rz = 0; root.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const card = $('.clerkcard'); if (card && crowdN && roomFor(card) !== crowdN) { crowdKey = ''; crowd(); } }, 220); });

const css = doc.createElement('style');
css.textContent = '#soundbtn{position:absolute;right:10px;top:46px;z-index:7;display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:34px;min-width:44px;border:0;border-radius:999px;background:rgba(255,255,255,.9);color:#3A281D;padding:3px 11px;font-family:inherit;font-size:14px;line-height:1.2;cursor:pointer;box-shadow:0 2px 8px rgba(60,30,10,.2)}'
  + '#soundbtn .sb-l{font-size:.78rem;font-weight:700;white-space:nowrap}#soundbtn:hover,#soundbtn:focus-visible{outline:2px solid var(--primary);outline-offset:1px}#soundbtn[aria-pressed=true]{background:var(--primary);color:var(--primary-ink)}'
  + '#soundbtn.fab{position:fixed;left:16px;bottom:74px;z-index:25;min-height:44px;border-radius:999px;background:var(--surface);box-shadow:var(--shadow)}@media print{#soundbtn,#lv-crowd{display:none!important}}'
  + '#lv-crowd{padding:2px 16px 14px}#lv-crowd p{margin:0 0 8px;font-size:.86rem;color:var(--muted);text-align:center}.lv-row{display:flex;justify-content:center;gap:6px;flex-wrap:wrap}'
  + '.lv-face{display:flex;flex-direction:column;align-items:center;gap:2px;width:54px;padding:0;border:0;background:none;color:var(--ink);font-family:inherit;cursor:pointer}.lv-face span{display:block;width:50px;height:50px;border-radius:50%;overflow:hidden;background:var(--soft);border:2px solid var(--line)}.lv-face span svg{display:block;width:100%;height:100%}.lv-face b{font-size:.74rem;font-weight:500;white-space:nowrap}.lv-face:hover span,.lv-face:focus-visible span{border-color:var(--primary)}'
  + '@media (prefers-reduced-motion:no-preference){'
  + 'html.lv-on #board .greet .ttab,html.lv-on #board .greet .qbtn,html.lv-on .taskgrid .task,html.lv-on .lv-face{animation:lvPop .46s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--i,0)*55ms)}'
  + [1, 2, 3, 4, 5, 6, 7, 8].map(i => `html.lv-on #board .greet .ttab:nth-child(${i}),html.lv-on #board .greet .qbtn:nth-child(${i}),html.lv-on .taskgrid .task:nth-child(${i}){--i:${i - 1}}`).join('')
  + '@keyframes lvPop{0%{opacity:0;transform:translateY(12px) scale(.92)}100%{opacity:1;transform:none}}'
  + 'html.lv-on .taskgrid .task>span{display:inline-block}html.lv-on .taskgrid .task:hover>span,html.lv-on .taskgrid .task:focus-visible>span{animation:lvWig .6s ease}'
  + '@keyframes lvWig{0%,100%{transform:none}25%{transform:rotate(-14deg) scale(1.18)}60%{transform:rotate(10deg) scale(1.18)}}'
  + 'html.lv-on .taskgrid.lv-wave .task>span{animation:lvHop .7s ease both;animation-delay:calc(var(--i,0)*110ms)}@keyframes lvHop{0%,100%{transform:none}40%{transform:translateY(-7px) scale(1.12)}70%{transform:translateY(1px)}}'
  + 'html.lv-on #board.lv-new .atitle{animation:lvTitle .5s cubic-bezier(.2,1.5,.4,1) both}@keyframes lvTitle{0%{opacity:.2;transform:translateY(8px) scale(.98)}100%{opacity:1;transform:none}}'
  + 'html.lv-on #board.lv-new .summary,html.lv-on #board.lv-new .mq,html.lv-on #board.lv-new .mq-facts{animation:lvRise .42s ease both}html.lv-on #board.lv-new .mq:nth-child(2){animation-delay:.06s}html.lv-on #board.lv-new .mq:nth-child(3){animation-delay:.12s}html.lv-on #board.lv-new .mq:nth-child(4){animation-delay:.18s}@keyframes lvRise{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:none}}'
  + 'html.lv-on .lv-face span{animation:lvBob 2.6s ease-in-out infinite;animation-delay:calc(var(--i,0)*-.4s)}@keyframes lvBob{0%,100%{transform:none}50%{transform:translateY(-3px)}}'
  + 'html.lv-on .nav a:active,html.lv-on .task:active,html.lv-on .fe-card:active,html.lv-on .qbtn:active,html.lv-on .ttab:active{transform:scale(.96)}'
  + '}';
doc.head.appendChild(css);
const syncMotion = () => doc.documentElement.classList.toggle('lv-on', motion());
syncMotion(); doc.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-toggle="fx"]')) setTimeout(syncMotion, 40); });
/* 首頁六個入口：偶爾一個一個跳一下，提醒這裡可以點 */
const grid = $('.taskgrid'); if (grid) setInterval(() => { if (!motion() || doc.hidden || !grid.offsetParent) return; grid.classList.remove('lv-wave'); void grid.offsetWidth; grid.classList.add('lv-wave'); setTimeout(() => grid.classList.remove('lv-wave'), 1600); }, 14000);
if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', () => { mount(); crowd(); }); else { mount(); setTimeout(crowd, 400); }
setTimeout(() => { mount(); crowd(); }, 1500);
})(typeof window !== 'undefined' ? window : globalThis);
