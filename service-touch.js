/* 貼心小服務（2026-12-14）
   1. 「業務辦理」「會務辦理」頁很長（手機要滑七、八千像素）：在頁首列出這一頁有哪些項目，點一下就跳到那一段。
   2. 小屏答不出來、請民眾電洽承辦人員時，如果現在不是上班時間，補一句服務時間，免得民眾白打一通電話。
      服務時間同本站「聯絡承辦」頁：週一至週五 上午 8:00–12:00、下午 1:30–5:30（國定假日除外）。
   只增加導覽與提醒，不改動任何答案內容。 */
(function () {
  'use strict';
  /* ---------- 1. 頁內目錄 ---------- */
  function buildToc(box) {
    if (!box || box.querySelector(':scope > .pagetoc')) return;
    const panels = [...box.querySelectorAll('.panel')].filter(p => p.querySelector(':scope > h2') && p.querySelector('.sec'));
    if (panels.length < 3) return;
    panels.forEach((p, i) => { if (!p.id) p.id = 'sec-' + (box.id || 'x') + '-' + i; });
    const nav = document.createElement('nav');
    nav.className = 'pagetoc'; nav.setAttribute('aria-label', '這一頁的項目');
    nav.innerHTML = '<b>這一頁有：</b>' + panels.map(p => '<button type="button" data-toc="' + p.id + '">' + p.querySelector(':scope > h2').textContent.trim().replace(/[<>&"]/g, '') + '</button>').join('');
    const first = panels[0];
    first.parentNode.insertBefore(nav, first);
  }
  function watch(id) {
    const box = document.getElementById(id); if (!box) return;
    const run = () => { try { box.querySelectorAll('.pagetoc').forEach(n => { if (!n.nextElementSibling) n.remove(); }); buildToc(box.querySelector('#meet-content') || box); } catch (e) {} };
    new MutationObserver(() => { clearTimeout(watch['t' + id]); watch['t' + id] = setTimeout(run, 60); }).observe(box, { childList: true, subtree: true });
    run();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-toc]'); if (!b) return;
    const el = document.getElementById(b.dataset.toc); if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const h = el.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (x) {} }
  });
  const css = document.createElement('style');
  css.textContent = '.pagetoc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 16px;padding:14px 16px;border-radius:16px;background:var(--soft2);border:1px solid var(--line)}.pagetoc b{font-weight:700;margin-right:2px}.pagetoc button{font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:999px;padding:7px 14px;cursor:pointer;min-height:40px;text-align:left}.pagetoc button:hover{border-color:var(--primary);color:var(--primary)}.pagetoc button:focus-visible{outline:3px solid var(--sun);outline-offset:2px}@media(max-width:640px){.pagetoc{padding:12px}.pagetoc b{flex-basis:100%}}';
  document.head.append(css);
  const start = () => { watch('bizbody'); watch('meetbody'); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  /* ---------- 2. 下班時間的提醒 ---------- */
  function officeOpen(now) {
    let p;
    try { p = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(now || new Date()); } catch (e) { return true; }
    const g = t => (p.find(x => x.type === t) || {}).value;
    const wd = g('weekday'), m = (Number(g('hour')) % 24) * 60 + Number(g('minute'));
    if (wd === 'Sat' || wd === 'Sun') return false;
    return (m >= 480 && m < 720) || (m >= 810 && m < 1050);
  }
  const HOURS = '現在不是上班時間。承辦人員的服務時間是週一至週五 上午 8:00–12:00、下午 1:30–5:30（國定假日除外），可以上班時間再撥縣府總機 08-7320415。';
  if (typeof renderAnswer === 'function') {
    const prev = renderAnswer;
    renderAnswer = function (q, a) {
      try {
        if (a && !a.hoursNote && /難倒小屏/.test(String(a.title || '')) && !officeOpen()) {
          a = Object.assign({}, a, { hoursNote: true, notes: (a.notes || []).concat([HOURS]) });
        }
      } catch (e) {}
      return prev(q, a);
    };
  }
  window.ServiceTouch = { officeOpen };
})();
