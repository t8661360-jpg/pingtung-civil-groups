/* 業務辦理、會務辦理：先選一件事，再看那一件事（page-guide.js，2026-12-25）
   原本這兩頁把每一件事的步驟、文件、法規全部攤開，手機上要捲十幾個畫面才看得完。
   這裡只改排法，不改任何內容：
   - 先列出「您要辦哪一件事」，點了才顯示那一件事；每一件事裡的「辦理步驟、應備文件、法規依據」可以收合，法規依據預設收起來。
   - 會務辦理的「期限試算、人數試算」收成兩顆按鈕，點了才展開。
   - 答案裡的按鈕（goTo('meet','m-elect')、goTo('meet','m-dates') 這一類）會直接打開那一件事或那個工具。
   - 手機的「上一頁」會回到清單；列印時全部展開。
   對外：PTGuide.open(頁, 項目 id)、PTGuide.back(頁)、PTGuide.tool(工具 id, 開或關)。測試：test-20261225-page-guide.cjs */
(function () {
'use strict';
if (window.PTGuide) return;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const V = {
  meet: { root: '#v-meet', body: '#meetbody', q: '您要辦哪一件會務？', all: '全部會務' },
  biz: { root: '#v-biz', body: '#bizbody', q: '您要辦哪一件事？', all: '全部事項' }
};
const TOOLS = [['m-dates', '📅', '期限試算', '每一步最晚哪一天要做'], ['m-count', '🧮', '人數試算', '人數夠不夠開會、要幾票']];
const state = { meet: '', biz: '' };
let pending = null;
/* 圖示只看標題裡的字，沒有對到就用一般文件 */
const icon = t => /解散|清算|合併/.test(t) ? '📦' : /變更|修改|章程/.test(t) ? '✏️' : /籌組|立案|成立|設立|許可/.test(t) ? '🌱' : /改選|選舉|罷免/.test(t) ? '🗳️' : /大會/.test(t) ? '🗓️' : /理監事會|理事會|監事會|補選/.test(t) ? '👥' : /財務|預算|決算|計畫|報告/.test(t) ? '📊' : /異動|移交|會員|職員/.test(t) ? '📝' : '📄';
const items = v => { const b = $(V[v].body); return b ? $$('.panel[id]', b).filter(p => !p.classList.contains('pg-general') && p.querySelector(':scope > h2') && p.querySelector(':scope > .sec > h3')) : []; };
const cur = () => (location.hash || '#home').slice(1);
const topOf = el => Math.max(0, el.getBoundingClientRect().top + window.scrollY - 10);

/* 一個小節變成可以收合 */
function fold(sec) {
  const h = sec.querySelector(':scope > h3'); if (!h || h.querySelector('.pg-h')) return;
  const t = h.textContent.trim(), open = !/法規依據/.test(t);
  const body = document.createElement('div'); body.className = 'pg-body'; while (h.nextSibling) body.appendChild(h.nextSibling); sec.appendChild(body);
  const n = /法規依據/.test(t) ? $$('.lawrow', body).length : $$('li', body).length;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'pg-h'; b.setAttribute('aria-expanded', String(open));
  while (h.firstChild) b.appendChild(h.firstChild);
  if (n) { const s = document.createElement('span'); s.className = 'pg-n'; s.textContent = n + (/法規依據/.test(t) ? ' 條' : ' 項'); b.appendChild(s); }
  const i = document.createElement('i'); i.setAttribute('aria-hidden', 'true'); b.appendChild(i);
  h.appendChild(b); body.hidden = !open;
}
function show(v) {
  const root = $(V[v].root), id = state[v]; if (!root) return;
  root.classList.toggle('pg-detail', !!id); items(v).forEach(p => { p.hidden = p.id !== id; });
}
let busy = false;
function layout(v) {
  const cfg = V[v], root = $(cfg.root), body = $(cfg.body); if (!root || !body || busy) return;
  busy = true;
  try {
    const list = items(v); root.classList.toggle('pg-on', list.length >= 2);
    let pick = $('.pg-pick', body);
    if (list.length < 2) { if (pick) pick.remove(); list.forEach(p => { p.hidden = false; }); state[v] = ''; root.classList.remove('pg-detail'); return; }
    const sig = list.map(p => p.id).join('|');
    if (!pick || pick.dataset.sig !== sig || !pick.isConnected) {
      if (pick) pick.remove();
      pick = document.createElement('section'); pick.className = 'pg-pick'; pick.dataset.sig = sig; pick.setAttribute('aria-label', cfg.q);
      pick.innerHTML = `<h2>${cfg.q}</h2><p class="pg-sub">點一件事，就會列出步驟、要準備的文件和法規依據。</p><div class="pg-list">${list.map(p => {
        const t = p.querySelector(':scope > h2').textContent.trim(), n = $$('.asteps li', p).length, d = $$('.adocs li', p).length;
        return `<button type="button" class="pg-card" data-pg-open="${esc(p.id)}"><span class="pg-ic" aria-hidden="true">${icon(t)}</span><span class="pg-t"><b>${esc(t)}</b><small>${n ? n + ' 個步驟' : ''}${n && d ? '・' : ''}${d ? d + ' 份文件' : ''}</small></span><i aria-hidden="true">›</i></button>`;
      }).join('')}</div>`;
      list[0].parentNode.insertBefore(pick, list[0]);
    }
    list.forEach(p => {
      p.classList.add('pg-item');
      if (!p.querySelector(':scope > .pg-back')) { const b = document.createElement('button'); b.type = 'button'; b.className = 'pg-back'; b.dataset.pgBack = v; b.innerHTML = '<span aria-hidden="true">‹</span>' + cfg.all; p.insertBefore(b, p.firstChild); }
      $$(':scope > .sec', p).forEach(fold);
    });
    /* 不是「一件事」的說明區塊（團體類型的定義、合作社書表）：留在清單這一層，裡面的法規也收起來 */
    $$('.panel', body).filter(p => !list.includes(p)).forEach(p => {
      p.classList.add('pg-general');
      $$(':scope > .sec', p).forEach(sec => { if (sec.querySelector(':scope > .lawbox') && !sec.querySelector(':scope > h3')) { const h = document.createElement('h3'); h.textContent = '法規怎麼說'; sec.insertBefore(h, sec.firstChild); fold(sec); const b = sec.querySelector('.pg-h'), bd = sec.querySelector('.pg-body'); if (b && bd) { b.setAttribute('aria-expanded', 'false'); bd.hidden = true; } } });
    });
    if (state[v] && !list.some(p => p.id === state[v])) state[v] = '';
    show(v);
  } finally { busy = false; }
}
function tools() {
  const root = $('#v-meet'); if (!root || $('.pg-tools', root)) return;
  const T = TOOLS.filter(t => document.getElementById(t[0])); if (!T.length) return;
  root.classList.add('pg-meet');
  const bar = document.createElement('section'); bar.className = 'pg-tools'; bar.setAttribute('aria-label', '小工具');
  bar.innerHTML = '<h2>小工具</h2><div class="pg-toolrow">' + T.map(t => `<button type="button" class="pg-toolbtn" data-pg-tool="${t[0]}" aria-expanded="false" aria-controls="${t[0]}"><span aria-hidden="true">${t[1]}</span><b>${t[2]}</b><small>${t[3]}</small></button>`).join('') + '</div>';
  const first = document.getElementById(T[0][0]); first.parentNode.insertBefore(bar, first);
  T.forEach(t => { const p = document.getElementById(t[0]); p.classList.add('pg-tool'); p.hidden = true; });
}
function tool(id, on) {
  const p = document.getElementById(id), b = $(`[data-pg-tool="${id}"]`); if (!p || !b) return false;
  const want = on == null ? p.hidden : !!on;
  $$('.pg-tool').forEach(x => { x.hidden = true; }); $$('[data-pg-tool]').forEach(x => x.setAttribute('aria-expanded', 'false'));
  p.hidden = !want; b.setAttribute('aria-expanded', String(want));
  if (want && state.meet) { state.meet = ''; show('meet'); }
  return true;
}
function open(v, id, o) {
  if (!V[v]) return false;
  if (v === 'meet' && TOOLS.some(t => t[0] === id)) { tools(); return tool(id, true); }
  layout(v); const p = items(v).find(x => x.id === id); if (!p) return false;
  state[v] = id; show(v);
  if (!(o && o.silent)) { try { history.pushState({ pg: v + ':' + id }, ''); } catch (e) {} window.scrollTo(0, topOf(p)); const h = p.querySelector(':scope > h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} } }
  return true;
}
function back(v, o) {
  if (!V[v] || !state[v]) return;
  if (!(o && o.pop) && history.state && history.state.pg) { history.back(); return; }
  state[v] = ''; show(v); const pick = $('.pg-pick', $(V[v].body)); if (pick) window.scrollTo(0, topOf(pick));
}

document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-pg-open],[data-pg-back],[data-pg-tool],.pg-h'); if (!t) return;
  if (t.dataset.pgOpen) open(t.closest('#v-biz') ? 'biz' : 'meet', t.dataset.pgOpen);
  else if (t.dataset.pgBack) back(t.dataset.pgBack);
  else if (t.dataset.pgTool) { const id = t.dataset.pgTool; tool(id); const p = document.getElementById(id); if (p && !p.hidden) window.scrollTo(0, topOf(t.closest('.pg-tools'))); }
  else { const on = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', String(on)); const b = t.closest('.sec').querySelector(':scope > .pg-body'); if (b) b.hidden = !on; }
});
addEventListener('popstate', e => {
  const s = e.state && e.state.pg, c = cur();
  if (s) { const [v, id] = s.split(':'); if (v === c && items(v).some(p => p.id === id)) { state[v] = id; show(v); return; } }
  if (V[c] && state[c]) back(c, { pop: true });
});
/* 換頁：回到清單；如果是答案裡的按鈕帶過來的，就直接打開那一件事 */
addEventListener('hashchange', () => {
  const c = cur(); if (!V[c]) { pending = null; return; }
  if (c === 'meet') tools();
  layout(c);
  if (pending && pending.v === c) { const p = pending; pending = null; if (open(c, p.id, { silent: true })) return; }
  if (state[c]) { state[c] = ''; show(c); }
});
if (typeof window.goTo === 'function') {
  const go0 = window.goTo;
  window.goTo = function (view, sub) {
    const same = location.hash === '#' + view; pending = V[view] && sub ? { v: view, id: sub } : null;
    const r = go0.apply(this, arguments);
    if (same && pending) { const p = pending; pending = null; if (view === 'meet') tools(); open(view, p.id, { silent: true }); }
    return r;
  };
}
/* 內容重畫（切換團體類型、人民團體會務和合作社會務互換）之後，重新排一次 */
let timer = 0;
Object.keys(V).forEach(v => {
  const body = $(V[v].body); if (!body) return;
  new MutationObserver(() => { if (busy) return; clearTimeout(timer); timer = setTimeout(() => { layout('meet'); layout('biz'); }, 30); }).observe(body, { childList: true, subtree: true });
});

const css = document.createElement('style'); css.textContent = `
#v-meet.on.pg-meet{display:flex;flex-direction:column}#v-meet.pg-meet>.pagehead{order:0}#v-meet.pg-meet>#meetbody{order:1}#v-meet.pg-meet>.pg-tools{order:2}#v-meet.pg-meet>.pg-tool{order:3}
.pg-on .pagetoc{display:none!important}
.pg-pick,.pg-tools{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:18px 16px;margin:0 0 16px;box-shadow:var(--shadow)}
.pg-pick h2,.pg-tools h2{font-size:1.16rem;margin:0 0 4px}.pg-tools h2{margin-bottom:10px}
.pg-sub{margin:0 0 12px;color:var(--muted);font-size:.92rem;line-height:1.6}
.pg-list{display:grid;gap:10px}
@media (min-width:760px){.pg-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pg-card{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1.5px solid var(--line);background:var(--soft2);color:var(--ink);border-radius:16px;padding:11px 12px;min-height:66px;font:inherit;cursor:pointer}
.pg-card:hover,.pg-card:focus-visible,.pg-toolbtn:hover,.pg-toolbtn:focus-visible{border-color:var(--primary);background:var(--surface);outline:0}
.pg-ic{flex:none;width:44px;height:44px;border-radius:13px;background:var(--surface);display:grid;place-items:center;font-size:23px}
.pg-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.pg-t b{font-size:1.06rem;line-height:1.4}.pg-t small{color:var(--muted);font-size:.84rem}
.pg-card>i{flex:none;font-style:normal;font-size:1.6rem;color:var(--primary);line-height:1}
.pg-toolrow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.pg-toolbtn{display:flex;flex-direction:column;align-items:flex-start;gap:1px;border:1.5px solid var(--line);background:var(--soft2);border-radius:16px;padding:10px 12px;font:inherit;color:var(--ink);cursor:pointer;text-align:left;min-height:66px}
.pg-toolbtn span{font-size:21px;line-height:1.3}.pg-toolbtn b{font-size:1rem}.pg-toolbtn small{font-size:.8rem;color:var(--muted);line-height:1.45}
.pg-toolbtn[aria-expanded=true]{border-color:var(--primary);background:var(--surface);box-shadow:0 0 0 1.5px var(--primary)}
.pg-item[hidden],.pg-tool[hidden]{display:none!important}
.pg-detail .pg-pick,.pg-detail .pg-general,.pg-detail>.pg-tools,.pg-detail>.pg-tool,#v-biz.pg-detail #biztabs,#v-meet.pg-detail #meetbody>.tabs,.pg-detail>.pagehead p{display:none!important}
.pg-back{display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);background:var(--surface);color:var(--primary-t,var(--primary));border-radius:999px;padding:5px 15px 5px 10px;min-height:40px;font:inherit;font-weight:700;cursor:pointer;margin:0 0 12px}
.pg-back span{font-size:1.4rem;line-height:1;margin-top:-3px}.pg-back:hover{border-color:var(--primary)}
.pg-on .sec>h3{display:block;margin:0}
.pg-h{display:flex;align-items:center;gap:8px;width:100%;border:0;background:var(--soft2);color:var(--ink);border-radius:12px;padding:10px 12px;min-height:46px;font:inherit;font-weight:700;font-size:1rem;cursor:pointer;text-align:left}
.pg-h svg{flex:none;color:var(--primary)}
.pg-h .pg-n{margin-left:auto;font-weight:500;font-size:.84rem;color:var(--muted);white-space:nowrap}
.pg-h>i{flex:none;width:9px;height:9px;border-right:2.5px solid var(--primary);border-bottom:2.5px solid var(--primary);transform:rotate(45deg);margin:0 5px 4px 6px;transition:transform .2s}
.pg-h[aria-expanded=true]>i{transform:rotate(-135deg);margin-bottom:-5px}
.pg-h:not(:has(.pg-n))>i{margin-left:auto}
.pg-body{padding-top:10px}.pg-body[hidden]{display:none}
#v-biz.pg-on #biztabs::before{content:"先選團體類型";flex-basis:100%;font-size:.9rem;color:var(--muted)}
@media print{.pg-item[hidden],.pg-tool[hidden],.pg-body[hidden]{display:block!important}.pg-pick,.pg-tools,.pg-back,.pg-h>i{display:none!important}}
`; document.head.appendChild(css);

window.PTGuide = { open, back, tool, layout, get state() { return Object.assign({}, state); } };
tools(); layout('meet'); layout('biz');
})();
