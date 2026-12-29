'use strict';
/* 2026-12-26：音效和音樂（lively.js）、十二位櫃檯人員、平常只有一位值班、節日才有同事。
   1. 音樂：四季和每個節日各一段，彼此不同；同一個節日每次都一樣；音都在音階裡、不會跳太遠、最後回到主音。
   2. 聲音預設關閉；自動檢查時不出聲；沒有用任何音檔或外部網址。
   3. 人員：十二位都有名字、專長、台詞和動作；首頁一開始決定誰值班的那一小段，名單要和 cast.js 一樣。
   4. 平常（四季佈景）只有值班的一個人；節日才有同事。以前存的設定（mate、duty）不再沿用。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const L = require('./lively.js');
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; }, eq = (a, b, m) => { assert.equal(a, b, m); n++; };
const src = read('lively.js'), festive = read('festive.js'), stage = read('stage.js'), html = read('index.html');

/* ── 1. 每個佈景都有自己的一段音樂 ── */
const keysOf = name => (new RegExp('const ' + name + '=\\{\\n([\\s\\S]*?)\\n\\};').exec(festive)[1].match(/^ [a-z]+(?=:\{)/gm) || []).map(x => x.trim());
const seasons = keysOf('SEASON'), fests = keysOf('FEST');
ok(seasons.length === 4 && fests.length >= 20, `festive.js 應該有四季和二十個節日（讀到 ${seasons.length}、${fests.length}）`);
for (const k of [...seasons, ...fests]) ok(L.STYLE[k], `佈景「${k}」沒有自己的音樂`);
eq(Object.keys(L.STYLE).length, seasons.length + fests.length, '音樂的清單和佈景的清單要一樣多');
const sig = new Map();
for (const k of Object.keys(L.STYLE)) {
  const t = L.compose(k), t2 = L.compose(k), [sc, base, bpm, inst, feel] = L.STYLE[k], S = L.SCALE[sc], notes = t.notes.filter(x => x != null);
  eq(t.notes.join(), t2.notes.join(), `${k} 每次都要是同一段`);
  ok(!sig.has(t.notes.join()), `${k} 和 ${sig.get(t.notes.join())} 的旋律一樣`); sig.set(t.notes.join(), k);
  eq(t.mel.length, t.per * 8, `${k} 是八小節`); ok(t.per === (feel === 'waltz' ? 6 : 8), `${k} 的拍子`);
  ok(notes.length >= 20 && notes.length <= 52, `${k} 的音符數 ${notes.length}`);
  ok(notes.every(x => S.includes((((x - base) % 12) + 12) % 12)), `${k} 有不在音階裡的音`);
  ok(Math.min(...notes) >= 45 && Math.max(...notes) <= 90, `${k} 的音域 ${Math.min(...notes)}–${Math.max(...notes)}`);
  ok(Math.max(...notes.slice(1).map((x, i) => Math.abs(x - notes[i]))) <= 14, `${k} 有一下子跳太遠的音`);
  eq((((notes[notes.length - 1] - base) % 12) + 12) % 12, 0, `${k} 最後要回到主音`);
  ok(bpm >= 70 && bpm <= 144 && ['pluck', 'marimba', 'box', 'bell', 'flute'].includes(inst) && L.FEEL[feel], `${k} 的速度、樂器或節奏型`);
  eq(t.mel.slice(4 * t.per, 6 * t.per).join(), t.mel.slice(0, 2 * t.per).join(), `${k} 第 5、6 小節重複第 1、2 小節`);
}
/* 四季比較安靜，熱鬧的節日比較快 */
ok(L.STYLE.lunarny[2] > L.STYLE.winter[2] && L.STYLE.children[2] > L.STYLE.autumn[2] && L.STYLE.midautumn[2] < 90);
eq(L.compose('沒有這個佈景').key, 'spring', '不認得的佈景用春天那一段'); eq(L.compose('warm').key, 'autumn'); eq(L.compose('ocean').key, 'summer');
/* 節日用的組合（音階＋樂器＋節奏型＋速度）不能全部一樣 */
ok(new Set(Object.values(L.STYLE).map(v => v.slice(0, 1).concat(v.slice(2)).join())).size >= 20, '各段的速度、樂器、節奏型要有變化');

/* ── 2. 預設關閉、自動檢查不出聲、沒有音檔 ── */
ok(/const on = k => store\.get\(k, 'off'\) === 'on'/.test(src), '音效和音樂預設要是關的');
ok(/if \(!AC \|\| AUTO\) return null/.test(src) && /if \(AUTO \|\| !on\('sfx'\)/.test(src) && /if \(AUTO \|\| !on\('music'\) \|\| doc\.hidden\)/.test(src), '自動檢查時、分頁在背景時不出聲');
ok(!/new Audio\(|\.mp3|\.ogg|\.wav|https?:\/\/|fetch\(|XMLHttpRequest|import\(/.test(src), '不能載入音檔或外部資源');
ok(/visibilitychange/.test(src) && /stopMusic\(\)/.test(src), '切到別的分頁要停');
/* 2026-12-27：上次開著的聲音，重新打開網頁後要在「放開手指／點到」的動作接回來（iPhone 不認按下去那一刻）；兩個都關著時不去開聲音裝置 */
ok(/\['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'\]\.forEach\(t => doc\.addEventListener\(t, wake, true\)\)/.test(src), '要聽放開手指和點到的動作');
ok(/const wake = \(\) => \{\n  if \(AUTO \|\| doc\.hidden \|\| !\(on\('music'\) \|\| on\('sfx'\)\)\) return; const c = audio\(\);/.test(src), '音效和音樂都關著時不開聲音裝置');
ok(!/c\.state === 'suspended'/.test(src) && (src.match(/c\.state !== 'running'/g) || []).length === 2, '被系統中斷（interrupted）也要接回來');
ok(/<script src="lively\.js\?v=20261227-lv2"><\/script>/.test(html), 'lively.js 的版本字串要換');
ok(/id = 'soundbtn'/.test(src) && /aria-pressed/.test(src) && /音樂和音效/.test(src), '要有看得到的開關');
for (const k of ['tick', 'pop', 'chime', 'multi', 'oops', 'hello', 'swap', 'cheer', 'page', 'off']) ok(new RegExp('\\n  ' + k + ': t =>').test(src), `少了音效 ${k}`);
ok(/prefers-reduced-motion:no-preference/.test(src) && /const motion = \(\) => !AUTO && !reduce && store\.get\('fx', 'on'\) === 'on'/.test(src), '減少動態效果時不做動作');
new vm.Script(src, { filename: 'lively.js' }); n++;
/* 換佈景面板：兩個開關，預設關 */
ok(/sw\('sfx','音效/.test(festive) && /sw\('music','背景音樂/.test(festive), '換佈景面板要有音效和背景音樂的開關');
ok(/k==='sfx'\|\|k==='music'\?'off':'on'/.test(festive), '面板上這兩個開關預設是關的');
ok(/預設是關的/.test(festive) && /沒有用任何現成的歌曲/.test(festive), '面板要說明預設關閉、不是現成的歌');
ok(/<script src="lively\.js\?v=/.test(html), 'index.html 要載入 lively.js');

/* ── 3. 十二位人員 ── */
global.window = global; require('./cast.js'); const C = global.PTCast;
eq(C.STAFF.length, 12); eq(new Set(C.STAFF.map(k => C.WHO[k].name)).size, 12, '名字不能重複'); eq(new Set(C.STAFF.map(k => C.WHO[k].color)).size, 12, '代表色不能重複');
for (const k of ['chao', 'liu', 'wu', 'zhu', 'man']) { ok(C.WHO[k] && C.WHO[k].role && C.WHO[k].tag, k); const s = C.svg(k, { fit: 'uniform' }); ok(s.length > 3000 && /class="head"/.test(s) && /class="hold"/.test(s), k + ' 要畫得出來、手上有東西'); for (const fit of ['winter', 'lunarny', 'christmas', 'summer', 'halloween']) { ok(C.svg(k, { fit, full: true }).length > 3000, `${k} 穿 ${fit}`); ok(C.svg(k, { fit, full: false }).length > 3000, `${k} 當同事時穿 ${fit}`); } ok(C.face(k, 'lunarny').includes('viewBox="52 34 136 136"'), k + ' 的小臉'); }
/* 手上的新道具 */
for (const [k, h] of [['chao', 'megaphone'], ['liu', 'phone'], ['man', 'map']]) ok(new RegExp('\\n ' + k + ": \\{\\n[^\\n]*hold: '" + h + "'").test(read('cast.js')) && new RegExp('\\n ' + h + ': \\(\\) =>').test(read('cast.js')), `${k} 拿 ${h}`);
const grab = name => new Function('return ' + new RegExp('const ' + name + ' = (\\{[\\s\\S]*?\\n?\\});').exec(stage)[1])();
const LINES = grab('LINES'), MOVE = grab('MATE_MOVE'), IDLE = grab('IDLE');
for (const k of C.STAFF) { ok(LINES[k] && LINES[k].length >= 3 && MOVE[k] && MOVE[k].length === 3 && IDLE[k] && IDLE[k].length >= 3, k + ' 少了台詞或動作'); }
ok(LINES.liu.some(([, o]) => o.go && o.go[0] === 'fill'), '琉琉會帶民眾去線上填報');
/* 首頁一開始決定誰值班的名單 */
const N = new Function('return ' + /\(function\(\)\{var N=(\{[^}]+\})/.exec(html)[1])();
eq(Object.keys(N).join(), C.STAFF.join(), 'index.html 的值班名單要和 cast.js 的 STAFF 一樣'); for (const k of C.STAFF) eq(N[k], C.WHO[k].name);
ok(/localStorage\.getItem\('pt_duty2'\)/.test(html) && !/localStorage\.getItem\('pt_duty'\)/.test(html), '以前存的固定值班（pt_duty）不再沿用');
ok(!/s=sessionStorage\.getItem\('pt_dutynow'\)/.test(html) && /c=L\.filter\(function\(x\)\{return x!==last\}\)/.test(html), '每次打開網頁都重新隨機，而且不會連續兩次同一個人');
ok(/navigator\.webdriver===true\)w='ping'/.test(html), '自動檢查時固定小屏，結果才會一致');
/* 隨機值班：模擬一百次，十二位都輪得到，而且不會連續兩次同一位 */
{
  const body = /<script>\/\* 今天誰值班[\s\S]*?\*\/\n([\s\S]*?)<\/script>/.exec(html)[1]; const seen = new Set(); let last = '', same = 0;
  const ls = {}, sandbox = { URLSearchParams, location: { search: '' }, navigator: { webdriver: false }, localStorage: { getItem: k => (k in ls ? ls[k] : null), setItem: (k, v) => { ls[k] = String(v); } }, sessionStorage: { getItem: () => null, setItem() {} }, document: { documentElement: { classList: { add() {} } } }, Math };
  sandbox.window = sandbox; vm.createContext(sandbox);
  for (let i = 0; i < 200; i++) { vm.runInContext(body, sandbox); const w = sandbox.PTDuty.who; seen.add(w); if (w === last) same++; last = w; }
  eq(seen.size, 12, '十二位都要輪得到：' + [...seen].join()); eq(same, 0, '不會連續兩次同一位');
  ls.pt_duty2 = 'man'; vm.runInContext(body, sandbox); eq(sandbox.PTDuty.who, 'man', '在「換佈景」指定了某一位，就固定是他'); ls.pt_duty = 'ping'; ls.pt_duty2 = 'random'; vm.runInContext(body, sandbox); ok(sandbox.PTDuty.who, '舊的設定不影響');
  sandbox.navigator.webdriver = true; vm.runInContext(body, sandbox); eq(sandbox.PTDuty.who, 'ping');
}

/* ── 4. 平常一個人，節日才有同事 ── */
ok(/const v = store\.get\('mate2', 'auto'\)/.test(stage) && /if \(v === 'auto' && !cur\.fest\) return 'none';/.test(stage), '平常（不是節日）不排同事');
ok(/cur\.fest = !!o\.fest;/.test(stage) && /apply\(\{scene:D\.key,fit:D\.fit,fest:D\.fest\|\|''\}\)/.test(festive), '佈景要告訴櫃檯今天是不是節日');
ok(!/store\.get\('mate',/.test(stage) && !/store\.get\('mate',/.test(festive) && !/store\.get\('duty',/.test(festive), '以前存的 mate、duty 設定不再沿用');
ok(/chip\('mate','auto','🎉','節日才出現'/.test(festive) && /chip\('mate','always'/.test(festive) && /chip\('mate','none'/.test(festive), '面板上可以改成每次都有、或都不要');
ok(/十二位都是畫出來的虛擬人物，不是真的承辦人員/.test(festive), '面板要講清楚這些人是畫的');
ok(/id = 'lv-crowd'/.test(src) && /if \(!fest\) \{ if \(box\) box\.remove\(\); return; \}/.test(src), '「同事都來了」那一排只有節日才出現');
/* ── 5. 短頭髮的五位不戴花和髮簪（春節改戴瓜皮帽） ── */
{
  const hat = (k, fit, full) => /<g class="hat">([\s\S]*?)<\/g>/.exec(C.svg(k, { fit, full }))[1], CNY = 'M-46 16C-48-26-24-38 0-38S48-26 46 16Z', PLUM = 'M0 8C10-2 22-6 38-4';
  for (const k of ['hai', 'dan', 'heng', 'chao', 'man']) {
    ok(hat(k, 'lunarny', true).includes(CNY) && !hat(k, 'lunarny', true).includes(PLUM), k + ' 值班過春節戴瓜皮帽');
    for (const fit of ['spring', 'women', 'mother', 'lantern', 'qixi', 'chongyang']) { eq(hat(k, fit, true), '', `${k} 值班遇到 ${fit} 不戴頭飾`); }
    for (const fit of ['spring', 'women', 'mother', 'lantern', 'qixi']) eq(hat(k, fit, false), '', `${k} 當同事遇到 ${fit} 不戴頭飾`);
    ok(hat(k, 'christmas', true).length > 100 && hat(k, 'winter', true).length > 100 && hat(k, 'summer', true).length > 100, k + ' 其他帽子照戴');
  }
  for (const k of ['ping', 'auntie', 'meng', 'coco', 'liu', 'wu', 'zhu']) { ok(hat(k, 'lunarny', true).includes(PLUM), k + ' 值班過春節戴梅花'); ok(hat(k, 'spring', true).length > 100 && hat(k, 'women', false).length > 100, k + ' 的花照戴'); }
}

/* ── 6. 首頁六個入口：各有顏色，而且每個佈景裡字都看得清楚（對比 4.5 以上） ── */
{
  const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
  ok(/\.task\{[^}]*background:var\(--primary\);color:var\(--primary-ink\)/.test(html), '入口的字要用「放在主色上的字色」，深色佈景才不會白字配淡底');
  const share = [...html.matchAll(/\.task:nth-child\((\d)\)\{background:color-mix\(in srgb,var\(--primary\) (\d+)%,var\(--tk(\d)\)\)\}/g)];
  eq(share.length, 5, '第 2 到第 6 個入口各有顏色'); ok(share.every(m => m[1] === m[3] && m[2] === share[0][2]), '入口和顏色要一一對上'); const P = +share[0][2] / 100;
  ok(/@supports \(background:color-mix\(in srgb,red 50%,blue\)\)\{\.task:nth-child\(2\)/.test(html), '舊瀏覽器不認得 color-mix 時維持主色');
  const tk = blk => [2, 3, 4, 5, 6].map(i => new RegExp('--tk' + i + ':(#[0-9A-Fa-f]{6})').exec(blk)[1]);
  const light = tk(/:root\{[\s\S]*?\n\}/.exec(html)[0]), darkA = tk(/:root\[data-theme="dark"\]\{[\s\S]*?\}/.exec(html)[0]), darkB = tk(/@media \(prefers-color-scheme:dark\)\{[\s\S]*?\}\}/.exec(html)[0]);
  eq(darkA.join(), darkB.join(), '兩種深色模式用同一組顏色'); eq(new Set(light).size, 5); eq(new Set(darkA).size, 5);
  const themes = [{ k: '預設', p: '#C2531A', ink: '#FFFFFF', dark: false }, { k: '手機深色模式', p: '#F08A4B', ink: '#2A160A', dark: true }];
  for (const m of festive.matchAll(/^ ([a-z]+):\{([^\n]*)/gm)) { const p = /primary:'(#[0-9A-Fa-f]{6})'/.exec(m[2]); if (!p) continue; const ink = /'primary-ink':'(#[0-9A-Fa-f]{6})'/.exec(m[2]); themes.push({ k: m[1], p: p[1], ink: ink ? ink[1] : '#FFFFFF', dark: /dark:true/.test(m[2]) }); }
  ok(themes.length >= 26, '佈景數 ' + themes.length);
  for (const t of themes) { const cs = [cr(t.p, t.ink)].concat((t.dark ? darkA : light).map(a => cr(mix(t.p, a, P), t.ink))); ok(Math.min(...cs) >= 4.5, `${t.k} 佈景的入口對比不夠：${cs.map(v => v.toFixed(2)).join(' ')}`); }
}

/* ── 7. 節日那一排同事：櫃檯多寬就放幾位，不折成兩排 ── */
{
  const roomFor = new Function('return ' + /const roomFor = (card => [^;]+);/.exec(src)[1])();
  eq(roomFor({ clientWidth: 330 }), 5, '電腦版櫃檯'); eq(roomFor({ clientWidth: 361 }), 5, '手機'); eq(roomFor({ clientWidth: 300 }), 4); eq(roomFor({ clientWidth: 900 }), 7); eq(roomFor({ clientWidth: 0 }), 5);
  const fw = +/\.lv-face\{[^}]*width:(\d+)px/.exec(src)[1], gap = +/\.lv-row\{[^}]*gap:(\d+)px/.exec(src)[1];
  for (const w of [300, 330, 361, 420, 700]) { const k = roomFor({ clientWidth: w }); ok(k * fw + (k - 1) * gap <= w - 32 || k === 4, `寬 ${w} 放 ${k} 位會折行`); }
  ok(/roomFor\(card\) !== crowdN/.test(src), '視窗大小變了要重排');
}
/* ── 8. 每一句台詞帶民眾去問的問題，都列在自動檢查的題目裡（答案不見了會被抓到） ── */
{
  const sm = read('scripts/site-smoke.mjs'), at = sm.indexOf('const CHECKS = ['), CHECKS = Function(sm.slice(at, sm.indexOf('\n];', at) + 3).replace('const CHECKS =', 'return'))(), Q = new Set(CHECKS.map(c => c[0]));
  let qs = 0; for (const k of C.STAFF) for (const [text, o] of LINES[k]) { ok(text.length >= 8 && text.length <= 40, `${k} 的台詞太長或太短：${text}`); if (o.q) { qs++; ok(Q.has(o.q), `${k} 的台詞帶去的問題不在自動檢查裡：${o.q}`); } if (o.go) ok(['meet', 'apply', 'forms', 'search', 'laws', 'fill', 'contact', 'biz'].includes(o.go[0]), `${k} 的台詞帶去的頁面不認得：${o.go[0]}`); }
  ok(qs >= 24, '有帶問題的台詞 ' + qs + ' 句');
}
console.log('test-20261226-lively ok：' + n + ' 項');
