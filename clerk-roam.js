/* 小屏走動版（clerk-roam.js）
   一個會在網頁上走動的全身版小屏：
   - 滑鼠移到法條上（或手機點開法條），小屏會走到旁邊，用站內已收錄的「逐條法規說明」講這一條的重點。
     說明文字只取自 data/knowledge.json 的逐條法規說明（articleRows），這裡不另外寫法律內容；查不到就請民眾看原文。
   - 換頁時走出來介紹這一頁怎麼用，手上的道具會跟著換（法規：書；查詢：放大鏡；書表：資料夾；聯絡：手機；辦理：導覽旗）。
   - 滑鼠移到上方選單，會說明那一頁可以做什麼。
   - 點小屏可以請她休息（記在這台裝置），左下角的小圓鈕可以再叫她出來。
   - 系統設定「減少動態效果」時不播走路動畫，直接出現在定位。
   測試開關：網址加 ?roam=0 這次不啟用。 */
(function () {
  'use strict';
  if (window.ClerkRoam || !document.body) return;
  const qs = new URLSearchParams(location.search);
  if (qs.get('roam') === '0') return;
  const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OFF_KEY = 'pt-roam-off';
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };

  const css = `
.roam{position:fixed;left:0;top:0;z-index:900;width:var(--rw);height:var(--rh);transform:translate3d(var(--rx,0px),var(--ry,0px),0);transition:transform var(--rd,.6s) linear;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;--rw:78px;--rh:110px;filter:drop-shadow(0 4px 6px rgba(60,30,10,.18))}
.roam.snap{transition:none}
.roam[hidden],.roam-bubble[hidden],.roam-wake[hidden]{display:none}
.roam svg{display:block;width:100%;height:100%;overflow:visible}
.roam .flip{transform-origin:60px 85px;transition:transform .18s}
.roam.left .flip{transform:scaleX(-1)}
.roam .legL,.roam .legR{transform-origin:60px 118px}
.roam .armL{transform-origin:38px 90px}.roam .armR{transform-origin:82px 90px;transition:transform .25s}
.roam .bob{transform-origin:60px 160px}
.roam .eyes{transform-origin:60px 52px}
.roam .talk{display:none}
.roam.talking .smile{display:none}.roam.talking .talk{display:block}
.roam.point .armR{transform:rotate(-135deg)}
.roam [data-p]{display:none}
.roam[data-prop="book"] [data-p="book"],.roam[data-prop="lens"] [data-p="lens"],.roam[data-prop="folder"] [data-p="folder"],.roam[data-prop="phone"] [data-p="phone"],.roam[data-prop="flag"] [data-p="flag"]{display:block}
.roam[data-prop]:not([data-prop=""]) .armL{transform:rotate(38deg)}
@media (prefers-reduced-motion:no-preference){
.roam .bob{animation:roamBreath 3.2s ease-in-out infinite}
.roam .eyes{animation:roamBlink 4.6s infinite}
.roam.walking .bob{animation:roamBob .36s ease-in-out infinite}
.roam.walking .legL{animation:roamLeg .36s ease-in-out infinite}
.roam.walking .legR{animation:roamLeg .36s ease-in-out infinite reverse}
.roam.walking .armR{animation:roamArm .36s ease-in-out infinite}
.roam.walking .shadow{animation:roamShadow .36s ease-in-out infinite}
.roam.talking .talk{animation:roamTalk .32s ease-in-out infinite}
.roam.wave .armR{animation:roamWave .5s ease-in-out 3}
.roam.hop .bob{animation:roamHop .45s ease-out 1}
.roam-bubble{animation:roamPop .18s ease-out}
}
@keyframes roamBreath{50%{transform:scaleY(1.015)}}
@keyframes roamBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes roamBob{50%{transform:translateY(-3px)}}
@keyframes roamLeg{0%{transform:rotate(20deg)}50%{transform:rotate(-20deg)}100%{transform:rotate(20deg)}}
@keyframes roamArm{0%{transform:rotate(-18deg)}50%{transform:rotate(18deg)}100%{transform:rotate(-18deg)}}
@keyframes roamShadow{50%{transform:scaleX(.86)}}
@keyframes roamTalk{50%{transform:scaleY(.45)}}
@keyframes roamWave{0%,100%{transform:rotate(-150deg)}50%{transform:rotate(-118deg)}}
@keyframes roamHop{40%{transform:translateY(-12px)}}
@keyframes roamPop{from{opacity:0;transform:translateY(6px) scale(.96)}}
.roam .shadow{transform-origin:60px 163px}
.roam-bubble{position:fixed;left:0;top:0;z-index:901;width:min(290px,calc(100vw - 24px));box-sizing:border-box;background:var(--surface,#fff);color:var(--ink,#2D1F18);border:2px solid var(--primary,#C2531A);border-radius:16px;padding:12px 34px 12px 14px;font-size:15px;line-height:1.6;box-shadow:0 10px 28px rgba(60,30,10,.2)}
.roam-bubble::after{content:"";position:absolute;left:var(--tail,40px);width:14px;height:14px;background:inherit;border:2px solid var(--primary,#C2531A);border-top:0;border-left:0;transform:rotate(45deg);bottom:-9px}
.roam-bubble.below::after{bottom:auto;top:-9px;transform:rotate(225deg)}
.roam-bubble b{color:var(--primary,#C2531A)}
.roam-bubble p{margin:0}
.roam-bubble .rb-note{margin-top:6px;font-size:13px;opacity:.75}
.roam-bubble .rb-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.roam-bubble .rb-acts button{font:inherit;font-size:14px;font-weight:700;border-radius:999px;border:1.5px solid var(--primary,#C2531A);background:var(--primary,#C2531A);color:#fff;padding:6px 14px;min-height:36px;cursor:pointer}
.roam-bubble .rb-acts button.ghost{background:transparent;color:var(--primary,#C2531A)}
.roam-bubble .rb-x{position:absolute;right:4px;top:4px;width:32px;height:32px;border:0;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;border-radius:50%;opacity:.6}
.roam-bubble .rb-x:hover{opacity:1}
.roam-wake{position:fixed;left:18px;bottom:76px;z-index:25;width:44px;height:44px;border-radius:50%;border:2px solid var(--primary,#C2531A);background:var(--surface,#fff);padding:0;cursor:pointer;box-shadow:0 4px 12px rgba(60,30,10,.18);overflow:hidden}
.roam-wake svg{width:100%;height:100%;display:block}
.clerk.roam-away{opacity:.45;transition:opacity .3s}
@media (max-width:640px){.roam{--rw:58px;--rh:82px}.roam-bubble{font-size:14.5px}}
@media print{.roam,.roam-bubble,.roam-wake{display:none!important}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const HEAD = `
<path d="M25 52C22 24 42 10 61 11c21 1 37 16 34 41 4 12 2 24-4 30l-3-28ZM25 54l7 28c-8-5-11-17-7-28Z" fill="#3B2A22"/>
<circle cx="60" cy="50" r="30" fill="url(#roamFace)"/>
<circle cx="30.5" cy="54" r="5" fill="#F3C4A0"/><circle cx="89.5" cy="54" r="5" fill="#F3C4A0"/>
<circle cx="30.5" cy="60.5" r="2.2" fill="#F4B23A"/><circle cx="89.5" cy="60.5" r="2.2" fill="#F4B23A"/>
<path d="M30 49C32 25 47 17 62 18c16 1 28 11 29 29-9-11-21-16-35-15-11 1-20 7-26 17Z" fill="#3B2A22"/>
<path d="M36 34c6-9 16-13 27-12" stroke="#6B4A3A" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>
<path d="M82 27c-3-3-8 2 0 8 8-6 3-11 0-8Z" fill="#DE5F72"/>
<g class="eyes"><ellipse cx="49" cy="52" rx="3.5" ry="4.6" fill="#2D1F18"/><ellipse cx="71" cy="52" rx="3.5" ry="4.6" fill="#2D1F18"/><circle cx="50.2" cy="50.2" r="1.2" fill="#fff"/><circle cx="72.2" cy="50.2" r="1.2" fill="#fff"/></g>
<path d="M43 44q6-4 11-1M66 43q5-3 11 1" stroke="#3B2A22" stroke-width="2" fill="none" stroke-linecap="round"/>
<ellipse cx="42" cy="61" rx="5.5" ry="3.2" fill="#F08A80" opacity=".5"/><ellipse cx="78" cy="61" rx="5.5" ry="3.2" fill="#F08A80" opacity=".5"/>`;
  const SVG = `<svg viewBox="0 0 120 170" aria-hidden="true">
<defs>
<radialGradient id="roamFace" cx="42%" cy="36%" r="75%"><stop offset="0" stop-color="#FDE3CB"/><stop offset="1" stop-color="#EFB98F"/></radialGradient>
<linearGradient id="roamSuit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E0732F"/><stop offset="1" stop-color="#A9440F"/></linearGradient>
<linearGradient id="roamLeg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A4032"/><stop offset="1" stop-color="#3B2A22"/></linearGradient>
</defs>
<ellipse class="shadow" cx="60" cy="163" rx="30" ry="5" fill="rgba(45,31,24,.22)"/>
<g class="flip"><g class="bob">
<g class="legL"><rect x="43" y="114" width="13" height="38" rx="6" fill="url(#roamLeg)"/><ellipse cx="47" cy="154" rx="10.5" ry="5.5" fill="#2D1F18"/></g>
<g class="legR"><rect x="64" y="114" width="13" height="38" rx="6" fill="url(#roamLeg)"/><ellipse cx="72" cy="154" rx="10.5" ry="5.5" fill="#2D1F18"/></g>
<g class="armL"><rect x="31" y="86" width="12" height="32" rx="6" fill="#B24A14"/><circle cx="37" cy="119" r="6" fill="#F3C4A0"/>
<g data-p="book"><rect x="20" y="112" width="26" height="20" rx="2.5" fill="#2F6FA8"/><rect x="20" y="112" width="5" height="20" rx="2" fill="#1F4E7A"/><rect x="29" y="117" width="12" height="3" rx="1.5" fill="#fff"/><rect x="29" y="123" width="9" height="2.4" rx="1.2" fill="#fff" opacity=".7"/></g>
<g data-p="lens"><path d="M36 122l10 14" stroke="#6B4A2B" stroke-width="4.5" stroke-linecap="round"/><circle cx="30" cy="113" r="11" fill="rgba(190,225,255,.55)" stroke="#6B4A2B" stroke-width="3.5"/><path d="M24 109q4-5 9-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>
<g data-p="folder"><path d="M18 112h10l3 4h17v18a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2Z" fill="#F4B23A"/><rect x="18" y="119" width="30" height="17" rx="2" fill="#FFCB5C"/></g>
<g data-p="phone"><rect x="29" y="104" width="15" height="27" rx="3.5" fill="#2D1F18"/><rect x="31" y="108" width="11" height="17" rx="1.5" fill="#8FD3C1"/></g>
<g data-p="flag"><path d="M37 78v44" stroke="#6B4A2B" stroke-width="3" stroke-linecap="round"/><path d="M38 79l22 8-22 9Z" fill="#DE5F72"/></g>
</g>
<path d="M35 124C32 94 44 80 60 80s28 14 25 44Z" fill="url(#roamSuit)"/>
<path d="M51 81l9 14 9-14Z" fill="#FFF8F0"/>
<path d="M54 84c0 12 2 18 6 22M66 84c0 12-2 18-6 22" stroke="#F4B23A" stroke-width="1.6" fill="none"/>
<rect x="54.5" y="104" width="11" height="13" rx="2" fill="#fff" stroke="#F4B23A" stroke-width="1.2"/><path d="M60 114s-3-1.8-3-3.8a1.5 1.5 0 0 1 3-.7 1.5 1.5 0 0 1 3 .7c0 2-3 3.8-3 3.8Z" fill="#DE5F72"/>
<g class="armR"><rect x="77" y="86" width="12" height="32" rx="6" fill="#B24A14"/><circle cx="83" cy="119" r="6" fill="#F3C4A0"/></g>
<rect x="54" y="74" width="12" height="10" rx="4" fill="#EBB48E"/>
${HEAD}
<path class="smile" d="M52 63q8 8 16 0" stroke="#7A3A26" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<ellipse class="talk" cx="60" cy="65" rx="5.5" ry="4.6" fill="#7A3A26" style="transform-origin:60px 65px"/>
</g></g></svg>`;

  const fig = document.createElement('div');
  fig.className = 'roam snap'; fig.hidden = true; fig.setAttribute('role', 'button'); fig.tabIndex = 0;
  fig.setAttribute('aria-label', '走動的小屏，點一下可以跟她說話'); fig.innerHTML = SVG;
  const bub = document.createElement('div');
  bub.className = 'roam-bubble'; bub.hidden = true; bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite');
  const wake = document.createElement('button');
  wake.className = 'roam-wake'; wake.type = 'button'; wake.hidden = true; wake.title = '叫小屏出來'; wake.setAttribute('aria-label', '叫小屏出來');
  wake.innerHTML = `<svg viewBox="22 14 76 76" aria-hidden="true">${HEAD}<path d="M52 63q8 8 16 0" stroke="#7A3A26" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
  document.body.append(fig, bub, wake);

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const size = () => { const r = fig.getBoundingClientRect(); return { w: r.width || 78, h: r.height || 110 }; };
  const vw = () => document.documentElement.clientWidth, vh = () => window.innerHeight;
  const headerH = () => { const h = document.querySelector('header'); const r = h && h.getBoundingClientRect(); return r && r.bottom > 0 ? Math.min(r.bottom, vh() / 2) : 0; };
  const narrow = () => vw() <= 640;
  const minX = () => -size().w * .45;
  // 手機畫面窄，待命時只從左邊探出半個身體，不擋內容；說話時才整個走出來
  const home = peek => { const s = size(); return { x: peek && narrow() ? minX() : 12, y: vh() - s.h - 76 }; };
  function tuck() { if (out && !anchor && bub.hidden && narrow() && viewName() !== 'home') { const h = home(true); walkTo(h.x, h.y, () => fig.classList.remove('left')); } }
  let cur = { x: -200, y: 0 }, anchor = null, walkTimer = 0, talkTimer = 0, hideTimer = 0, out = false, resting = store.get(OFF_KEY) === '1';

  function place(x, y, dur) {
    const s = size();
    x = Math.max(minX(), Math.min(x, vw() - s.w - 4)); y = Math.max(headerH() + 4, Math.min(y, vh() - s.h - 4));
    fig.classList.toggle('snap', !dur);
    fig.style.setProperty('--rd', (dur || 0) + 's'); fig.style.setProperty('--rx', x + 'px'); fig.style.setProperty('--ry', y + 'px');
    cur = { x, y };
  }
  function walkTo(x, y, done) {
    clearTimeout(walkTimer);
    const s = size();
    x = Math.max(minX(), Math.min(x, vw() - s.w - 4)); y = Math.max(headerH() + 4, Math.min(y, vh() - s.h - 4));
    const dist = Math.hypot(x - cur.x, y - cur.y);
    if (REDUCED || dist < 6) { place(x, y, 0); fig.classList.remove('walking'); done && done(); return; }
    const dur = Math.max(.35, Math.min(dist / 300, 1.8));
    if (Math.abs(x - cur.x) > 4) fig.classList.toggle('left', x < cur.x);
    fig.classList.remove('point', 'wave', 'talking');
    fig.getBoundingClientRect(); // 先套用目前位置，轉場才會從這裡開始
    fig.classList.add('walking'); place(x, y, dur);
    walkTimer = setTimeout(() => { fig.classList.remove('walking'); done && done(); }, dur * 1000 + 30);
  }
  function enter() { // 從櫃檯（首頁的小屏卡片）或畫面左邊走出來
    if (out) return; out = true; fig.hidden = false;
    const card = document.querySelector('#v-home.on #clerk'), r = card && card.getBoundingClientRect(), s = size();
    if (r && r.width && r.bottom > 0 && r.top < vh()) { place(r.left + r.width / 2 - s.w / 2, r.bottom - s.h, 0); card.classList.add('roam-away'); }
    else { const h = home(); place(-s.w, h.y, 0); cur.x = -s.w; fig.style.setProperty('--rx', -s.w + 'px'); }
  }
  function leave() {
    hideBubble(); anchor = null; out = false; fig.hidden = true; clearTimeout(walkTimer);
    document.querySelectorAll('.roam-away').forEach(e => e.classList.remove('roam-away'));
  }
  function goHome() {
    anchor = null; hideBubble(); fig.classList.remove('point');
    if (!out) return;
    if (document.querySelector('#v-home.on')) { // 首頁有櫃檯的小屏，走動版回櫃檯
      const card = document.querySelector('#clerk'), r = card && card.getBoundingClientRect(), s = size();
      if (r && r.width) return walkTo(r.left + r.width / 2 - s.w / 2, Math.min(r.bottom - s.h, vh() - s.h - 4), leave);
      return leave();
    }
    const h = home(); walkTo(h.x, h.y, () => fig.classList.remove('left'));
  }

  function hideBubble() { const was = !bub.hidden; bub.hidden = true; clearTimeout(talkTimer); clearTimeout(hideTimer); fig.classList.remove('talking'); if (was) setTimeout(tuck, 400); }
  function positionBubble() {
    if (bub.hidden) return;
    const s = size(), bw = bub.offsetWidth, bh = bub.offsetHeight;
    const left = Math.max(12, Math.min(Math.max(cur.x, 0) + s.w / 2 - bw / 2, vw() - bw - 12));
    let top = cur.y - bh - 12; const below = top < headerH() + 6;
    if (below) top = cur.y + s.h + 12;
    bub.classList.toggle('below', below);
    bub.style.transform = `translate3d(${left}px,${top}px,0)`;
    bub.style.setProperty('--tail', Math.max(16, Math.min(Math.max(cur.x, 0) + s.w / 2 - left - 7, bw - 30)) + 'px');
  }
  function say(html, opts) {
    opts = opts || {};
    clearTimeout(talkTimer); clearTimeout(hideTimer);
    bub.innerHTML = `<button class="rb-x" type="button" aria-label="關閉說明">×</button>${html}` +
      (opts.acts ? `<div class="rb-acts">${opts.acts.map((a, i) => `<button type="button" data-ra="${i}" class="${a.ghost ? 'ghost' : ''}">${esc(a.label)}</button>`).join('')}</div>` : '');
    bub._acts = opts.acts || [];
    bub._page = !!opts.page; bub._y0 = window.scrollY;
    bub.hidden = false; positionBubble();
    fig.classList.add('talking'); talkTimer = setTimeout(() => fig.classList.remove('talking'), 2200);
    if (opts.ttl !== 0) hideTimer = setTimeout(() => { if (!anchor) { hideBubble(); if (viewName() === 'home') goHome(); } }, opts.ttl || 9000);
  }

  /* ===== 法條說明：只用站內已收錄的逐條法規說明 ===== */
  function statuteKey(el) {
    /* 「相關法令」頁的條文列把法規名稱和條號記在 data-law、data-no（列上只顯示「第 8 條」） */
    { const d = el.matches('summary') ? el.parentElement : el; if (d && d.dataset && d.dataset.law && d.dataset.no) return { law: d.dataset.law, no: d.dataset.no }; }
    let t = '';
    if (el.matches('.lawrow')) { const ref = el.querySelector('.ref'); if (!ref) return null; const sm = ref.querySelector('small'); t = (ref.firstChild && ref.firstChild.textContent || '') + (sm ? sm.textContent : ''); }
    else { const sum = el.matches('summary') ? el : el.querySelector(':scope > summary'); if (!sum) return null; t = [...sum.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''); }
    const m = t.normalize('NFKC').replace(/\s+/g, '').match(/^([一-鿿]+?(?:法|辦法|細則|準則|要點|條例|規則))第(\d+(?:-\d+)?)條/);
    return m ? { law: m[1], no: m[2] } : null;
  }
  function statuteLine(key) {
    try {
      if (typeof articleRows !== 'function' || typeof plainText !== 'function') return '';
      const rows = articleRows(key.law + '第' + key.no + '條').filter(r => r.cat === '逐條法規白話導讀');
      const row = rows[0]; if (!row) return '';
      if (typeof statuteStatus === 'function') { const stt = statuteStatus(row); if (stt && stt.blocked) return ''; }
      let s = plainText(row.text).split(/辦理提醒[:：]/)[0].replace(/\s+/g, ' ').trim();
      if (s.length < 8) return '';
      const parts = s.split(/(?<=[。；])/); let o = '';
      for (const p of parts) { if (o && (o + p).length > 110) break; o += p; }
      if (o.length > 130) o = o.slice(0, 126) + '…';
      return o.replace(/；$/, '。');
    } catch (e) { return ''; }
  }
  function spotFor(el) {
    const r = el.getBoundingClientRect(), s = size(), top = headerH() + 4;
    if (r.bottom < top || r.top > vh()) return null;
    const midY = Math.max(top, Math.min(r.top + Math.min(r.height, 56) / 2 - s.h / 2, vh() - s.h - 4));
    if (r.left >= s.w + 10) return { x: r.left - s.w - 6, y: midY, left: false };
    if (vw() - r.right >= s.w + 10) return { x: r.right + 6, y: midY, left: true };
    return { x: r.right - s.w - 2, y: Math.max(top, r.top - s.h + 10), left: true }; // 手機：站在這一條的右上角
  }
  function explain(el, opened) {
    if (resting) return;
    const key = statuteKey(el); if (!key) return;
    const target = el.matches('summary') ? el.parentElement : el;
    if (anchor === target && !bub.hidden) return;
    const spot = spotFor(target); if (!spot) return;
    enter(); anchor = target; hideBubble();
    fig.dataset.prop = 'book';
    walkTo(spot.x, spot.y, () => {
      if (anchor !== target) return;
      fig.classList.toggle('left', spot.left); fig.classList.add('point');
      const line = statuteLine(key), name = `${esc(key.law)} 第${esc(key.no)}條`;
      const isOrig = target.matches('.statute-original');
      if (line) say(`<p><b>${name}</b>，簡單說：${esc(line)}</p><p class="rb-note">${isOrig ? (opened ? '條文原文在下面，可以對照著看。' : '點開可以看條文原文。') : '這是輔助說明，實際辦理請以條文原文為準。'}</p>`, { ttl: 0 });
      else say(`<p><b>${name}</b> 這一條我還沒有整理好白話說明，請${opened ? '直接看下面的' : '點開看'}條文原文，或到「聯絡承辦」問承辦人員。</p>`, { ttl: 0 });
    });
  }

  /* ===== 各頁導覽 ===== */
  const VIEWS = {
    home: { prop: '', tip: '' },
    biz: { prop: 'flag', tip: '這裡是<b>業務辦理</b>：先選團體類型，就能看到辦理流程、要準備的文件和法規依據。' },
    meet: { prop: 'flag', tip: '這裡是<b>會務辦理</b>：開會、改選、財務報告、會員和職員異動，都在這一頁。' },
    law: { prop: 'book', tip: '這裡是<b>相關法令</b>：先選團體類型，就會列出會用到的法規。點開條文，我會過去說明重點。' },
    search: { prop: 'lens', tip: '這裡是<b>團體查詢</b>：輸入名稱、類別或鄉鎮市，就能查人民團體和合作社。' },
    forms: { prop: 'folder', tip: '這裡是<b>書表下載</b>：先選協會或合作社，再依辦理階段下載需要的書表。' },
    apply: { prop: 'folder', tip: '這裡是<b>送件準備</b>：選好要辦的事，要帶的文件、最晚的日期、送去哪裡，都幫您列好。' },
    contact: { prop: 'phone', tip: '這裡是<b>聯絡承辦</b>：依業務類別找承辦人，可以直接撥電話和分機。' },
  };
  const NAVTIP = {
    home: '回到服務櫃檯，有問題直接打字問我。', biz: '成立、變更這些業務怎麼辦，流程和文件看這裡。', meet: '開會、改選、財務報告這些日常會務看這裡。',
    law: '法規條文和函釋都在這裡，還有白話說明。', search: '想查某個團體或合作社，到這裡找。', forms: '申請書、名冊這些書表，這裡可以下載。',
    apply: '送件之前，先來這裡把文件對一遍。', contact: '想找承辦人員，這裡有電話和分機。',
  };
  const seen = new Set();
  const viewName = () => (location.hash || '#home').slice(1).split(/[/?]/)[0] || 'home';
  function onView() {
    if (resting) return;
    const v = viewName(), cfg = VIEWS[v];
    anchor = null; hideBubble(); fig.classList.remove('point');
    if (!cfg) { if (out) leave(); return; }
    if (v === 'home') { if (out) goHome(); return; }
    enter(); fig.dataset.prop = cfg.prop;
    const h = home();
    walkTo(h.x, h.y, () => {
      fig.classList.remove('left');
      if (cfg.tip && !seen.has(v)) { seen.add(v); fig.classList.add('wave'); setTimeout(() => fig.classList.remove('wave'), 1600); say(`<p>${cfg.tip}</p>`, { ttl: 10000, page: true }); }
      else tuck();
    });
  }

  /* ===== 事件 ===== */
  const STATUTE = 'details.statute-original > summary, details.plain-card > summary, .lawrow';
  let dwell = 0, dwellEl = null;
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || resting) return;
    const t = e.target.closest && (e.target.closest(STATUTE) || e.target.closest('header .nav a[href^="#"]'));
    if (!t || t === dwellEl) return;
    clearTimeout(dwell); dwellEl = t;
    dwell = setTimeout(() => {
      if (t.matches('a')) {
        const v = t.getAttribute('href').slice(1), tip = NAVTIP[v]; if (!tip) return;
        const r = t.getBoundingClientRect(), s = size();
        enter(); anchor = t; hideBubble(); fig.dataset.prop = (VIEWS[v] || {}).prop || '';
        walkTo(r.left + r.width / 2 - s.w / 2, r.bottom + 6, () => { if (anchor !== t) return; fig.classList.add('point'); say(`<p>${esc(tip)}</p>`, { ttl: 0 }); });
      } else explain(t, t.parentElement && t.parentElement.open);
    }, 320);
  }, true);
  document.addEventListener('pointerout', e => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest && e.target.closest('header .nav a[href^="#"]');
    if (dwellEl && (!e.relatedTarget || !dwellEl.contains(e.relatedTarget))) { clearTimeout(dwell); dwellEl = null; }
    if (t && anchor === t) { anchor = null; hideBubble(); fig.classList.remove('point'); if (viewName() === 'home') goHome(); else { const h = home(); walkTo(h.x, h.y); } }
  }, true);
  document.addEventListener('toggle', e => { // 手機沒有滑鼠：點開法條時過去說明
    const d = e.target;
    if (!d || !d.matches || !d.matches('details.statute-original, details.plain-card')) return;
    if (d.open) explain(d, true); else if (anchor === d) goHome();
  }, true);
  document.addEventListener('click', e => {
    const row = e.target.closest && e.target.closest('.lawrow');
    if (row && !resting) explain(row, true);
  }, true);

  bub.addEventListener('click', e => {
    if (e.target.closest('.rb-x')) { const was = anchor; hideBubble(); if (was) goHome(); return; }
    const b = e.target.closest('[data-ra]'); if (b) { const a = bub._acts[+b.dataset.ra]; a && a.run && a.run(); }
  });
  function menu() {
    anchor = null; fig.classList.remove('point');
    if (cur.x < 4) place(8, cur.y, .2);
    fig.classList.add('hop'); setTimeout(() => fig.classList.remove('hop'), 500);
    say('<p>我可以陪您逛網站：滑鼠移到法條上（手機請點開法條），我會走過去說明重點。</p>', {
      ttl: 12000, acts: [
        { label: '我要問問題', run() { hideBubble(); location.hash = '#home'; setTimeout(() => { const q = document.querySelector('#q'); q && q.focus(); }, 200); } },
        { label: '請小屏休息', ghost: true, run() { rest(true); } },
      ]
    });
  }
  fig.addEventListener('click', menu);
  fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); menu(); } });
  function rest(on) {
    resting = on; store.set(OFF_KEY, on ? '1' : null);
    if (on) { leave(); wake.hidden = false; }
    else { wake.hidden = true; const v = viewName(); seen.delete(v); if (v === 'home') { enter(); const h = home(); walkTo(h.x, h.y, () => say('<p>我回來了！有法條看不懂，移過去或點開，我就過去說明。</p>', { ttl: 7000 })); } else onView(); }
  }
  wake.addEventListener('click', () => rest(false));

  let raf = 0;
  function follow() {
    raf = 0;
    if (!out) return;
    if (anchor) {
      if (!anchor.isConnected) return goHome();
      if (fig.classList.contains('walking')) return;
      if (anchor.matches('a')) return positionBubble();
      const spot = spotFor(anchor); if (!spot) return goHome();
      place(spot.x, spot.y, 0); positionBubble();
    } else positionBubble();
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(follow); };
  /* 各頁的導覽提示不擋操作：民眾開始點畫面或往下捲，提示就自己收起來 */
  document.addEventListener('pointerdown', e => { if (!bub.hidden && bub._page && !anchor && !bub.contains(e.target) && !fig.contains(e.target)) hideBubble(); }, true);
  window.addEventListener('scroll', () => { if (!bub.hidden && bub._page && !anchor && Math.abs(window.scrollY - (bub._y0 || 0)) > 80) hideBubble(); }, { passive: true });
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', () => { if (out && !anchor && viewName() !== 'home') { const h = home(bub.hidden); place(h.x, h.y, 0); } queue(); });
  window.addEventListener('hashchange', () => setTimeout(onView, 60));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bub.hidden) { const was = anchor; hideBubble(); if (was) goHome(); } });

  if (resting) wake.hidden = false; else setTimeout(onView, 600);
  window.ClerkRoam = { explain, rest, goHome, statuteKey, statuteLine };
})();
