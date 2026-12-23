/* 我記下來的事（2026-12-23）
   會務常常要分好幾天辦：今天問一題、下禮拜寄通知、月底送件。這裡讓民眾把要用的東西留在首頁，下次打開直接接著做。
   1. 答案：每一則答案下面的「記下來」。只存題目，點了重新回答，法規或說明更新時看到的就是新的。
   2. 期限：「期限試算」的「記到首頁」。首頁顯示下一件要做的事、還剩幾天；做完一件按「做好了」。
   3. 送件準備：勾到一半的清單（prepare.js 原本就記在這台裝置）也列在這裡。
   全部只存在這台裝置的瀏覽器，不會送到縣府或雲端；共用的電腦可以一鍵清除。題目裡有電話、身分證字號的不記。
   另外：把網站放到手機桌面的說明（瀏覽器有支援、而且民眾用過兩次以上才出現，按「不用了」就不再問）。
   日期用 deadline-calc.js 算，這裡沒有另外寫規定。測試：test-20261223-notes.cjs */
(function (root) {
  'use strict';
  const DAY = 864e5, KEY = 'pt-notes', MAX = 24;
  const DC = () => root.DeadlineCalc || (typeof require === 'function' ? require('./deadline-calc.js') : null);
  const dayOf = d => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  /* store：{ get(), set(v) }；now()：今天。獨立出來才能測 */
  function make(store, now) {
    const read = () => { const v = store.get(); return v && Array.isArray(v.items) ? v.items.filter(x => x && (x.t === 'ans' && x.q || x.t === 'due' && x.kind && x.date)) : []; };
    const write = l => store.set({ v: 1, items: l.slice(0, MAX) });
    const today = () => dayOf(now());
    const idOf = x => x.t === 'due' ? 'due|' + x.kind + '|' + x.date : 'ans|' + x.q;
    const steps = it => { const k = DC().KINDS[it.kind], r = k ? DC().calc(it.kind, it.date, it.on) : null; if (!r) return []; return r.map((x, i) => Object.assign({ i }, x)).sort((a, b) => (a.when ? a.when.getTime() : 9e15) - (b.when ? b.when.getTime() : 9e15)).map(x => Object.assign(x, { done: (it.done || []).includes(x.i), left: x.when ? Math.round((x.when - today()) / DAY) : null })); };
    /* 下一件要做的事：還沒做、有日期的，先列已經過期的；「延長後的最後期限」這種備用的不算 */
    const next = it => steps(it).find(x => !x.done && x.when && !x.soft) || null;
    return {
      list: read, steps, next,
      has: q => read().some(x => x.t === 'ans' && x.q === q),
      addAnswer(q, title) { if (!q) return false; const l = read().filter(x => !(x.t === 'ans' && x.q === q)); l.unshift({ t: 'ans', q, title: String(title || q).slice(0, 90), at: now().getTime() }); write(l); return true; },
      addDue(kind, date, on) {
        const k = DC().KINDS[kind], r = k ? DC().calc(kind, date, on) : null; if (!r) return false;
        const old = read().find(x => x.t === 'due' && x.kind === kind && x.date === date), it = { t: 'due', kind, date, on: !!on, at: now().getTime(), done: old && old.on === !!on ? old.done : r.map((x, i) => [x, i]).filter(([x]) => x.when && x.when < today()).map(x => x[1]) };
        write([it].concat(read().filter(x => x !== old && idOf(x) !== idOf(it)))); return true;
      },
      mark(id, i, on) { const l = read(), it = l.find(x => idOf(x) === id); if (!it) return; const s = new Set(it.done || []); if (on) s.add(i); else s.delete(i); it.done = [...s]; write(l); },
      remove(id) { write(read().filter(x => idOf(x) !== id)); },
      clear() { store.set({ v: 1, items: [] }); }, idOf,
      /* 七天內要做、或已經過了還沒做的，給小屏開口提醒用 */
      soon() { return read().filter(x => x.t === 'due').map(it => ({ it, n: next(it) })).filter(x => x.n && x.n.left <= 7 && x.n.left >= -14).sort((a, b) => a.n.left - b.n.left)[0] || null; },
    };
  }
  const when = n => n === 0 ? '今天' : n === 1 ? '明天' : n > 1 ? '還有 ' + n + ' 天' : '過了 ' + -n + ' 天';
  if (typeof module !== 'undefined' && module.exports) { module.exports = { make, when }; return; }
  if (typeof document === 'undefined' || !root.DeadlineCalc) return;

  /* ===== 畫面 ===== */
  let mem = null; const store = { get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || mem; } catch (e) { return mem; } }, set(v) { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const N = make(store, () => new Date()), D = root.DeadlineCalc;
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = d => (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日', full = d => (d.getUTCFullYear() !== new Date().getFullYear() ? '民國' + (d.getUTCFullYear() - 1911) + '年' : '') + md(d) + '（' + D.week(d).replace('星期', '週') + '）';
  const box = document.createElement('section'); box.className = 'svc mynotes'; box.id = 'mynotes'; box.hidden = true; box.setAttribute('aria-label', '我記下來的事');
  const open = new Set(); let sure = 0;
  const ask = q => { try { if (location.hash && location.hash !== '#home') goTo('home'); } catch (e) {} const run = () => root.ask ? root.ask(q) : null; if (typeof siteReady !== 'undefined' && !siteReady && typeof holdAsk === 'function') holdAsk(q, run); else run(); };
  const preps = () => { try { return root.Prepare && root.Prepare.progress ? root.Prepare.progress() : []; } catch (e) { return []; } };
  function dueRow(it) {
    const id = N.idOf(it), k = D.KINDS[it.kind], l = N.steps(it), n = N.next(it), D0 = D.parse(it.date), isOpen = open.has(id), left = n ? n.left : null;
    const head = n ? '<div class="mn-day' + (left < 0 ? ' is-late' : left <= 7 ? ' is-soon' : '') + '">' + (left === 0 || left === 1 ? '<b class="mn-w">' + when(left) + '</b>' : '<span>' + (left < 0 ? '過了' : '還有') + '</span><b>' + Math.abs(left) + '</b><span>天</span>') + '</div>' : '<div class="mn-day is-ok"><b class="mn-w">完成</b></div>';
    const body = n ? '<b>' + E(n.what) + '</b><p>' + (n.day ? '日期：' : '最晚 ') + full(n.when) + (n.from ? '，' + md(n.from) + '起可以辦' : '') + '</p>' : '<b>' + E(k.label) + '：每一步都做好了</b><p>紀錄和公文記得留存。</p>';
    return '<div class="mn-i" data-id="' + E(id) + '">' + head + '<div class="mn-b">' + body + '<p class="mn-of">' + E(k.label) + (n && n.day ? '' : '，' + E(k.ask.replace(/（.*）/, '')) + ' ' + full(D0)) + '</p><div class="mn-a">' + (n ? '<button type="button" data-mn-done="' + n.i + '">做好了</button>' : '') + '<button type="button" data-mn-open aria-expanded="' + isOpen + '">' + (isOpen ? '收起時程' : '看全部時程') + '</button><button type="button" data-mn-ics>加進手機行事曆</button><button type="button" data-mn-del>移除</button></div>'
      + (isOpen ? '<ul class="mn-steps">' + l.map(x => '<li><label class="check"><input type="checkbox" data-mn-step="' + x.i + '"' + (x.done ? ' checked' : '') + '><span><b>' + E(x.what) + '</b><small>' + (x.when ? (x.day ? '' : '最晚 ') + full(x.when) : E(x.text)) + '</small></span></label></li>').join('') + '</ul>' : '') + '</div></div>';
  }
  function draw() {
    const l = N.list(), due = l.filter(x => x.t === 'due').map(it => [it, N.next(it)]).sort((a, b) => (a[1] ? a[1].left : 9e5) - (b[1] ? b[1].left : 9e5)), ans = l.filter(x => x.t === 'ans'), pp = preps();
    box.hidden = !(l.length || pp.length); if (box.hidden) { box.innerHTML = ''; return; }
    box.innerHTML = '<h2>我記下來的事</h2><div class="mn-list">' + due.map(x => dueRow(x[0])).join('')
      + pp.map(p => '<div class="mn-i"><div class="mn-day is-pp"><b>' + p.done + '</b><span>／' + p.total + ' 份</span></div><div class="mn-b"><b>送件準備：' + E(p.name) + '</b><p>' + (p.done >= p.total ? '文件都備齊了，可以送件。' : '還有 ' + (p.total - p.done) + ' 份文件沒有勾。') + '</p><div class="mn-a"><button type="button" data-mn-pp="' + E(p.id) + '">接著準備</button></div></div></div>').join('')
      + (ans.length ? '<div class="mn-i mn-ans"><h3>記下來的答案</h3><ul>' + ans.map(x => '<li data-id="' + E(N.idOf(x)) + '"><button type="button" class="mn-q" data-mn-ask="' + E(x.q) + '">' + E(x.title) + '</button><button type="button" class="mn-x" data-mn-del aria-label="移除「' + E(x.title) + '」">×</button></li>').join('') + '</ul></div>' : '')
      + '</div><p class="meta">只記在這台裝置，縣府和別人都看不到。用的是共用的電腦，用完請<button type="button" class="mn-clear" data-mn-clear>' + (sure ? '再按一次就全部清除' : '全部清除') + '</button>。</p>';
  }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const id = (b.closest('[data-id]') || { dataset: {} }).dataset.id, d = b.dataset;
    if (d.mnAsk) return ask(d.mnAsk);
    if (d.mnPp) return goTo('apply', d.mnPp);
    if ('mnClear' in d) { if (!sure) { sure = setTimeout(() => { sure = 0; draw(); }, 5000); return draw(); } clearTimeout(sure); sure = 0; N.clear(); preps().forEach(p => root.Prepare.clear(p.id)); return draw(); }
    if ('mnDone' in d) { N.mark(id, +d.mnDone, true); draw(); const f = [...box.querySelectorAll('[data-id]')].find(x => x.dataset.id === id); if (f) { const t = f.querySelector('[data-mn-done],[data-mn-open]'); if (t) t.focus(); } return; }
    if ('mnOpen' in d) { if (open.has(id)) open.delete(id); else open.add(id); draw(); const f = [...box.querySelectorAll('[data-id]')].find(x => x.dataset.id === id); if (f) f.querySelector('[data-mn-open]').focus(); return; }
    if ('mnDel' in d) { N.remove(id); draw(); syncTools(); return; }
    if ('mnIcs' in d) { const it = N.list().find(x => N.idOf(x) === id), r = it && D.calc(it.kind, it.date, it.on); if (!r) return; const u = URL.createObjectURL(new Blob([D.ics(r, D.KINDS[it.kind].label)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = D.KINDS[it.kind].label + '_' + it.date + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
  });
  box.addEventListener('change', e => { const c = e.target.closest('[data-mn-step]'); if (!c) return; N.mark(c.closest('[data-id]').dataset.id, +c.dataset.mnStep, c.checked); draw(); });
  /* 答案下面的按鈕跟著更新（在首頁移除之後） */
  function syncTools() { const b = document.querySelector('.atools [data-at="keep"]'), rec = root.__lastShown; if (b && rec && root.SiteTools && root.SiteTools.askOf) root.SiteTools.paintKeep(b, N.has(root.SiteTools.askOf(rec))); }
  const hero = document.querySelector('#v-home .hero'); if (hero) hero.after(box);
  draw(); addEventListener('hashchange', () => { if (/^(#home)?$/.test(location.hash)) draw(); });
  addEventListener('storage', e => { if (e.key === KEY || e.key === 'pt-prepare') draw(); });

  root.MyNotes = {
    has: N.has, list: N.list, draw,
    keep(q, title) { const on = !N.has(q); if (on) N.addAnswer(q, title); else N.remove('ans|' + q); draw(); return on; },
    due(kind, date, on) { const ok = N.addDue(kind, date, on); draw(); return ok; },
    show() { try { if (location.hash && location.hash !== '#home') goTo('home'); } catch (e) {} draw(); setTimeout(() => { if (!box.hidden) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, 60); },
  };
  /* 打開首頁時，七天內要做的事由小屏提醒一次（民眾已經開始問問題就不打斷） */
  if (!navigator.webdriver) setTimeout(() => {
    try { const s = N.soon(); if (!s || root.__lastShown || document.activeElement === document.getElementById('q') || !document.getElementById('v-home').classList.contains('on')) return; const n = s.n; say('提醒您：「' + n.what + '」' + (n.left < 0 ? '最晚是' + md(n.when) + '，已經過了 ' + -n.left + ' 天，做好了就按一下「做好了」。' : (n.day ? '是' : '最晚是') + md(n.when) + '，' + when(n.left) + '。')); } catch (e) {}
  }, 5200);

  /* ---------- 放到手機桌面 ---------- */
  const A2 = 'pt-a2hs', ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const standalone = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), inApp = /\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua);
  const st = (() => { const m = String(ls.get(A2) || '').split('|'); return { n: +m[0] || 0, no: +m[1] || 0 }; })(); st.n++; ls.set(A2, st.n + '|' + st.no);
  const card = document.createElement('section'); card.className = 'svc a2hs'; card.hidden = true; let evt = null;
  function offer(how) {
    if (standalone() || inApp || st.no && Date.now() - st.no < 180 * DAY || st.n < 2 && !N.list().length || !matchMedia('(max-width:900px)').matches) return;
    card.innerHTML = '<div class="a2"><img src="icons/icon-192.png" alt="" width="52" height="52"><div><b>把數位櫃檯放到手機桌面</b><p>' + (how === 'ios' ? '按瀏覽器下方的分享按鈕（方框加往上的箭頭），再選「加入主畫面」。下次點一下就開，不用再找網址。' : '下次點一下就開，不用再找網址。') + '</p><div class="mn-a">' + (how === 'ios' ? '' : '<button type="button" data-a2-go>放到桌面</button>') + '<button type="button" data-a2-no>' + (how === 'ios' ? '知道了' : '不用了') + '</button></div></div></div>'; card.hidden = false;
  }
  card.addEventListener('click', async e => {
    if (e.target.closest('[data-a2-go]') && evt) { const x = evt; evt = null; card.hidden = true; try { x.prompt(); const c = await x.userChoice; if (!c || c.outcome !== 'accepted') { st.no = Date.now(); ls.set(A2, st.n + '|' + st.no); } } catch (err) {} }
    else if (e.target.closest('[data-a2-no]')) { card.hidden = true; st.no = Date.now(); ls.set(A2, st.n + '|' + st.no); }
  });
  const home = document.getElementById('v-home'); if (home) home.append(card);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); evt = e; offer('ask'); });
  addEventListener('appinstalled', () => { card.hidden = true; });
  if (ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) offer('ios');

  const css = document.createElement('style');
  css.textContent = '.mn-list{background:var(--surface);border:1px solid var(--line);border-radius:18px;overflow:hidden}.mn-i{display:grid;grid-template-columns:92px minmax(0,1fr);gap:4px 18px;padding:18px 20px}.mn-i+.mn-i{border-top:1px solid var(--line)}.mn-day{display:flex;flex-wrap:wrap;align-content:flex-start;align-items:baseline;gap:0 4px;color:var(--muted);font-size:.92rem;line-height:1.2;padding-top:3px}.mn-day span:first-child{flex-basis:100%}.mn-day b{font-size:2.1rem;font-weight:900;line-height:1;color:var(--ink);font-variant-numeric:tabular-nums}.mn-day .mn-w{font-size:1.45rem;line-height:1.3}.mn-day.is-soon b,.mn-day.is-late b{color:var(--primary-t,var(--primary))}.mn-day.is-ok b{color:var(--leaf)}.mn-b>b{font-size:1.08rem;line-height:1.5}.mn-b p{margin:2px 0 0}.mn-b .mn-of{color:var(--muted);font-size:.93rem}.mn-a{display:flex;flex-wrap:wrap;gap:0 20px;margin-top:4px}.mn-a button,.mn-clear{font:inherit;font-weight:700;color:var(--primary-t,var(--primary));background:none;border:0;padding:8px 0;min-height:42px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}.mn-clear{padding:0 2px;min-height:0}.mn-a button:focus-visible,.mn-clear:focus-visible,.mn-q:focus-visible,.mn-x:focus-visible{outline:3px solid var(--sun);outline-offset:2px;border-radius:6px}'
    + '.mn-steps{list-style:none;margin:8px 0 0;padding:10px 0 0;border-top:1px dashed var(--line)}.mn-steps li{padding:5px 0}.mn-steps .check input{width:20px;height:20px;flex:none;margin-top:3px}.mn-steps b{font-weight:600}.mn-steps small{display:block;color:var(--muted);font-size:.92rem}.mn-steps input:checked+span b{color:var(--muted);text-decoration:line-through}'
    + '.mn-ans{display:block}.mn-ans h3{margin:0 0 4px;font-size:1rem;color:var(--muted);font-weight:600}.mn-ans ul{list-style:none;margin:0;padding:0}.mn-ans li{display:flex;align-items:center;gap:6px}.mn-ans li+li{border-top:1px solid var(--line)}.mn-q{flex:1;min-width:0;text-align:left;font:inherit;line-height:1.5;color:var(--ink);background:none;border:0;padding:11px 0;min-height:46px;cursor:pointer}.mn-q:hover{color:var(--primary-t,var(--primary));text-decoration:underline;text-underline-offset:4px}.mn-x{flex:none;width:44px;height:44px;font-size:1.4rem;line-height:1;color:var(--muted);background:none;border:0;border-radius:10px;cursor:pointer}.mn-x:hover{color:var(--ink);background:var(--soft2)}'
    + '.a2{display:flex;gap:16px;align-items:flex-start;background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 18px}.a2 img{border-radius:12px;flex:none}.a2 p{margin:2px 0 0;color:var(--muted)}'
    + '@media (max-width:640px){.mn-i{grid-template-columns:66px minmax(0,1fr);gap:4px 12px;padding:15px 16px}.mn-day b{font-size:1.8rem}.mn-day .mn-w{font-size:1.2rem}.mn-a{gap:0 16px}}@media print{.mynotes,.a2hs{display:none!important}}';
  document.head.append(css);
})(typeof window !== 'undefined' ? window : globalThis);
