/* 期限試算（2026-12-22）：選一件事、填一個日期，就列出每一步最晚哪一天要做，可以加進手機行事曆。
   每一個期限都照法規原文計算，並附上依據的條文；算法和小屏回答日期問題時一樣（fact-calc.js）：
   - 「開會十五日前、七日前」：往前推 15 天、7 天，那一天或更早就要寄出。
   - 「閉會後三十日內」這類往後算的：從隔天起算，並建議提早一天，避免起算日有疑義。
   資料只在瀏覽器裡計算，不會送出。 */
(function (root) {
  'use strict';
  const DAY = 864e5;
  const mk = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const parse = s => { const m = String(s || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (!m) return null; const d = mk(+m[1], +m[2], +m[3]); return d.getUTCMonth() === +m[2] - 1 ? d : null; };
  const add = (d, n) => new Date(d.getTime() + n * DAY);
  function addMonths(d, n) { const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))); }
  const iso = d => d.toISOString().slice(0, 10);
  const roc = d => '民國' + (d.getUTCFullYear() - 1911) + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
  const week = d => '星期' + '日一二三四五六'[d.getUTCDay()];
  const L = { P: ['人民團體法'], E: ['人民團體選舉罷免辦法'], G: ['人民團體會務輔導辦法'], C: ['合作社法'] };
  const law = (k, no) => ({ k, no, name: L[k][0] + '第' + no + '條' });
  /* rows：{ when 最晚的那一天, from 開始的那一天（有期間時）, what 要做什麼, how 怎麼做, law, day 這一天是當事日期 } */
  const KINDS = {
    assembly: { label: '開會員大會', ask: '大會日期', opt: '這次大會要改選理監事', rows(D, on) {
      const r = [
        { when: add(D, -15), what: '理事會審定會員名冊', how: '名冊要寫明姓名、電話、地址和權利受限制的情形，放著讓會員查看。這一天或更早要完成。', law: [law('G', '10')].concat(on ? [law('E', '5')] : []) },
        { when: add(D, -15), what: '寄出開會通知，並發文請縣府派員列席', how: '通知要寫會議種類、時間、地點和議程。這一天或更早寄出；緊急事故的臨時會議，要在開會前一日送達。', law: [law('P', '26'), law('G', '10')] },
        { when: D, day: 1, what: on ? '會員大會，選出理事、監事' : '會員大會', how: '會員（會員代表）過半數出席才能開。', law: [law('P', '27')] },
      ];
      if (on) r.push({ from: add(D, 7), when: add(D, 14), what: '開第一次理事會、監事會，選出理事長', how: '法規是大會閉會第7日起至15日內。要在大會當天接著開的話，要和大會通知一起通知。', law: [law('E', '12')] });
      r.push({ when: add(D, 30), early: 1, what: '大會紀錄報縣府備查', how: '閉會後30日內。', law: [law('G', '12')] });
      if (on) r.push({ when: add(D, 30), early: 1, what: '新任理監事名單報縣府核備', how: '選任職員有異動，30日內報核備，可以和大會紀錄一起送。', law: [law('P', '54')] }, { text: '新任理事長就任後 15 日內', what: '新舊任理事長完成移交', how: '立案證書、圖記、未完成案件、檔案、財務和人事資料造清冊，由新任理事長會同監交人接收。', law: [law('G', '18')] });
      return r;
    } },
    board: { label: '開理事會、監事會', ask: '開會日期', rows: D => [
      { when: add(D, -7), what: '寄出開會通知', how: '通知要寫會議種類、時間、地點和議程。這一天或更早寄出；緊急事故的臨時會議，要在開會前一日送達。', law: [law('G', '11')] },
      { when: D, day: 1, what: '開會', how: '理事、監事各要過半數出席，要本人到，不能請人代理。', law: [law('P', '29'), law('P', '31')] },
      { text: '開完會', what: '會議紀錄自己留存，供會員查閱', how: '不用每次都報縣府；決議的事情依法令要報核的，才另外送件。', law: [law('G', '12')] } ] },
    term: { label: '理監事任期快到了', ask: '任期屆滿的日期', rows(D) {
      const last = new Date(Date.UTC(D.getUTCFullYear(), D.getUTCMonth() + 1, 0)).getUTCDate();
      const start = D.getUTCDate() === last ? mk(D.getUTCFullYear(), D.getUTCMonth() + 1, 1) : add(addMonths(D, -1), 1);
      return [
        { when: add(D, -15), what: '審定會員名冊、寄出改選大會的通知', how: '這是大會排在任期最後一天時的最晚日期；大會排得更早，通知也要跟著提早（開會15日前）。', law: [law('G', '10'), law('P', '26')] },
        { from: start, when: D, what: '開會員大會辦理改選', how: '任期屆滿前一個月內要改選。', law: [law('E', '21')] },
        { when: addMonths(D, 3), soft: 1, what: '延長改選的最後期限（要先申請核准）', how: '確實有困難時，可以申請縣府核准延長，最多三個月。沒有申請核准，不能自己延。', law: [law('E', '21')] } ];
    } },
    vacancy: { label: '理事長辭職或過世', ask: '出缺的日期（辭職是理事會決議通過那天）', rows: D => [
      { when: add(addMonths(D, 1), -1), what: '補選理事長', how: '自出缺之日起一個月內。剩下的任期不到6個月的，可以在同樣期限內，依章程或由常務理事（沒有設的由理事）互推一人代理。', law: [law('E', '17')] },
      { text: '補選後 30 日內', what: '新任理事長報縣府核備', how: '選任職員有異動，要報請核備。', law: [law('P', '54')] },
      { text: '新任理事長就任後 15 日內', what: '完成移交', how: '立案證書、圖記、未完成案件、檔案、財務和人事資料造清冊移交。', law: [law('G', '18')] } ] },
    change: { label: '章程改了、理監事換人', ask: '異動的日期', rows: D => [
      { when: add(D, 30), early: 1, what: '報縣府核備', how: '章程、選任職員簡歷冊或負責人名冊有異動，30日內報請核備。', law: [law('P', '54')] } ] },
    permit: { label: '縣府許可我們籌組了', ask: '許可公文的日期', rows: D => [
      { when: addMonths(D, 6), what: '開完成立大會', how: '許可後超過6個月沒有成立的，縣府會廢止許可。', law: [law('P', '55')] },
      { when: addMonths(D, 9), soft: 1, what: '延長後的最後期限（要先申請核准）', how: '來不及的，可以在到期前申請核准延長，以3個月為限。', law: [law('P', '55')] } ] },
    found: { label: '成立大會開完了', ask: '成立大會的日期', rows: D => [
      { from: add(D, 7), when: add(D, 14), what: '開第一次理事會、監事會，選出理事長', how: '由籌備會召集人召集。成立大會當天已經開過的就不用再開。', law: [law('E', '12')] },
      { when: add(D, 30), early: 1, what: '報請縣府立案', how: '檢具章程、會員名冊、選任職員簡歷冊，成立大會後30日內送件。', law: [law('P', '10')] } ] },
    coop: { label: '合作社開社員大會', ask: '社員大會的日期', rows: D => [
      { when: add(D, -10), what: '決算書表送監事會審核', how: '這次要承認決算的，業務報告書、資產負債表、收支餘絀表、財產目錄和結餘分配案，至少開會10日前送監事會審核；臨時社員大會不受這個限制。', law: [law('C', '36')] },
      { when: add(D, -7), what: '用書面通知社員', how: '由理事會召集，寫明召集事由和提議事項，這一天或更早通知。', law: [law('C', '46')] },
      { when: D, day: 1, what: '社員大會', how: '全體社員過半數出席才能開會。', law: [law('C', '48')] },
      { when: addMonths(D, 1), early: 1, what: '決算書表報主管機關備查', how: '大會有承認決算的，承認後一個月內報送業務報告書、資產負債表、收支餘絀表、財產目錄和結餘分配案。', law: [law('C', '36')] } ] },
  };
  function calc(kind, date, on) { const k = KINDS[kind], D = parse(date); return k && D ? k.rows(D, !!on) : null; }
  function ics(list, title) {
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n'), ymd = d => iso(d).replace(/-/g, '');
    const now = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    const ev = list.filter(x => x.when).map((x, i) => ['BEGIN:VEVENT', 'UID:' + ymd(x.when) + '-' + i + '-' + Math.random().toString(36).slice(2, 8) + '@pingtung-civil-groups', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + ymd(x.from || x.when), 'DTEND;VALUE=DATE:' + ymd(add(x.when, 1)), 'SUMMARY:' + esc((x.day ? '' : x.from ? '' : '最晚今天：') + x.what), 'DESCRIPTION:' + esc((title ? title + '\n' : '') + x.how + '\n依據：' + x.law.map(l => l.name).join('、')), ...(x.day ? [] : ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(x.what), 'TRIGGER:-P3D', 'END:VALARM']), 'END:VEVENT'].join('\r\n'));
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pingtung-civil-groups//deadline//ZH', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR', ''].join('\r\n');
  }
  const api = { KINDS, calc, ics, parse, iso, roc, week, addMonths, add };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.DeadlineCalc = api;
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  /* ===== 畫面 ===== */
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const n = new Date(); return mk(n.getFullYear(), n.getMonth() + 1, n.getDate()); };
  const left = d => { const n = Math.round((d - today()) / DAY); return n === 0 ? '今天' : n === 1 ? '明天' : n > 0 ? '還有 ' + n + ' 天' : '已過 ' + -n + ' 天'; };
  function lawText(l) { try { const v = Object.entries(statuteData.laws).find(([, x]) => x.name === L[l.k][0]); return v ? { text: v[1].articles[l.no], url: 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=' + v[0] + '&flno=' + l.no } : null; } catch (e) { return null; } }
  function mount(host, o) {
    o = o || {}; const id = 'dc' + Math.random().toString(36).slice(2, 7), kinds = o.kinds || Object.keys(KINDS), st = { kind: o.kind || kinds[0], date: '', on: !!o.on };
    host.innerHTML = '<div class="dc">' + (kinds.length > 1 ? '<div class="dc-kinds" role="radiogroup" aria-label="要算哪一件事">' + kinds.map(k => '<button type="button" role="radio" data-dk="' + k + '">' + E(KINDS[k].label) + '</button>').join('') + '</div>' : '')
      + '<div class="dc-form"><label for="' + id + '" class="dc-ask"></label><input type="date" id="' + id + '" min="2020-01-01" max="2045-12-31"><label class="check dc-opt" hidden><input type="checkbox"><span></span></label></div><div class="dc-out" aria-live="polite"></div></div>';
    const q = s => host.querySelector(s), inp = q('input[type=date]');
    function draw() {
      const k = KINDS[st.kind]; host.querySelectorAll('[data-dk]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.dk === st.kind)));
      q('.dc-ask').textContent = k.ask; const op = q('.dc-opt'); op.hidden = !k.opt; if (k.opt) { op.querySelector('span').textContent = k.opt; op.querySelector('input').checked = st.on; }
      const r = calc(st.kind, st.date, st.on), out = q('.dc-out');
      if (!r) { out.innerHTML = '<p class="dc-empty">選好日期，這裡會列出每一步最晚哪一天要做。</p>'; return; }
      const list = r.slice().sort((a, b) => (a.when ? a.when.getTime() : 9e15) - (b.when ? b.when.getTime() : 9e15));
      out.innerHTML = '<ol class="dc-list">' + list.map(x => {
        const d = x.when, past = d && d < today() && !x.day;
        const when = d ? (x.from ? roc(x.from).replace(/^民國\d+年/, '') + '到' + roc(d).replace(/^民國\d+年/, '') : roc(d)) + '<small>' + (x.from ? '最後一天是' : '') + week(d) + '，' + left(d) + (x.early ? '；建議 ' + (add(d, -1).getUTCMonth() + 1) + '月' + add(d, -1).getUTCDate() + '日前就送' : '') + '</small>' : E(x.text);
        return '<li class="' + (x.day ? 'is-day' : x.soft ? 'is-soft' : '') + (past ? ' is-past' : '') + '"><div class="dc-when">' + (x.day || !d ? '' : x.from ? '' : '<span>最晚</span>') + when + '</div><div class="dc-what"><b>' + E(x.what) + '</b><p>' + E(x.how) + '</p><div class="dc-law">' + x.law.map(l => '<button type="button" data-law="' + l.k + '|' + l.no + '">' + E(l.name) + '</button>').join('') + '</div></div></li>';
      }).join('') + '</ol><div class="row"><button type="button" class="btn" data-ics>加進手機行事曆</button>' + (root.MyNotes ? '<button type="button" class="btn ghost" data-note>記到首頁</button>' : '') + '<button type="button" class="btn ghost" data-print>列印這張時程</button></div><p class="dc-noted" role="status"></p><p class="meta">到期日遇到假日，請提前在上班日辦好；章程訂得比較早的，照章程。計算結果供安排時間參考，個案以縣府承辦人員的說明為準。</p>';
    }
    host.addEventListener('click', async e => {
      const k = e.target.closest('[data-dk]'); if (k) { st.kind = k.dataset.dk; draw(); if (!st.date) inp.focus(); return; }
      const l = e.target.closest('[data-law]');
      if (l) {
        const box = l.closest('.dc-law'), had = box.querySelector('.dc-text'), same = had && had.dataset.of === l.dataset.law; if (had) had.remove(); if (same) return;
        try { if (typeof loadStatutes === 'function') await loadStatutes(); } catch (x) {}
        const [key, no] = l.dataset.law.split('|'), t = lawText({ k: key, no }), d = document.createElement('div'); d.className = 'dc-text'; d.dataset.of = l.dataset.law;
        d.innerHTML = t && t.text ? '<p>' + E(t.text).replace(/\n/g, '<br>') + '</p><a href="' + E(t.url) + '" target="_blank" rel="noopener">到全國法規資料庫看這一條</a>' : '<p>條文暫時讀不到，請到全國法規資料庫查詢。</p>'; box.appendChild(d); return;
      }
      if (e.target.closest('[data-ics]')) {
        const r = calc(st.kind, st.date, st.on); if (!r) return; const u = URL.createObjectURL(new Blob([ics(r, KINDS[st.kind].label)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a');
        a.href = u; a.download = KINDS[st.kind].label + '_' + st.date + '.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return;
      }
      if (e.target.closest('[data-note]') && root.MyNotes) { const ok = root.MyNotes.due(st.kind, st.date, st.on); q('.dc-noted').innerHTML = ok ? '記好了，首頁會列出下一件要做的事和剩下幾天。<button type="button" data-tohome>回首頁看</button>' : ''; return; }
      if (e.target.closest('[data-tohome]') && root.MyNotes) return root.MyNotes.show();
      if (e.target.closest('[data-print]') && window.printOnly) window.printOnly(q('.dc-out'), KINDS[st.kind].label + '：' + KINDS[st.kind].ask + ' ' + roc(parse(st.date)));
    });
    host.addEventListener('change', e => { if (e.target === inp) { st.date = inp.value; draw(); } else if (e.target.closest('.dc-opt')) { st.on = e.target.checked; draw(); } });
    inp.addEventListener('input', () => { if (inp.value) { st.date = inp.value; draw(); } });
    draw(); return { set(kind, date, on) { if (kind && KINDS[kind]) st.kind = kind; if (date) { st.date = date; inp.value = date; } if (on !== undefined) st.on = !!on; draw(); } };
  }
  api.mount = mount;
  const css = document.createElement('style');
  css.textContent = '.dc-noted{margin:10px 0 0}.dc-noted:empty{display:none}.dc-noted button{font:inherit;font-weight:700;color:var(--primary);background:none;border:0;padding:8px 4px;min-height:42px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}.dc-kinds{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 16px}.dc-kinds button{font:inherit;font-weight:600;padding:9px 16px;min-height:44px;border-radius:999px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}.dc-kinds button:hover{border-color:var(--primary)}.dc-kinds button[aria-checked=true]{background:var(--primary);border-color:var(--primary);color:var(--primary-ink)}.dc-form{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px}.dc-ask{font-weight:700}.dc-form input[type=date]{font:inherit;padding:10px 12px;min-height:46px;border:2px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink)}.dc-form input[type=date]:focus{border-color:var(--primary);outline:none}.dc-opt{margin:0}.dc-opt input{margin-top:4px;width:20px;height:20px;flex:none}.dc-empty{color:var(--muted);margin:16px 0 0}.dc-list{list-style:none;margin:18px 0 0;padding:0;border-left:3px solid var(--line)}.dc-list li{position:relative;display:grid;grid-template-columns:minmax(180px,230px) 1fr;gap:4px 20px;padding:0 0 22px 22px}.dc-list li::before{content:"";position:absolute;left:-9px;top:7px;width:15px;height:15px;border-radius:50%;background:var(--surface);border:3px solid var(--primary);box-sizing:border-box}.dc-list li.is-day::before{background:var(--primary)}.dc-list li.is-soft::before{border-color:var(--line)}.dc-list li.is-past{opacity:.62}.dc-when{font-weight:700;font-variant-numeric:tabular-nums}.dc-when span{color:var(--primary);margin-right:6px}.dc-when small{display:block;font-weight:400;color:var(--muted);font-size:.9rem}.dc-what p{margin:2px 0 6px;color:var(--muted)}.dc-law{display:flex;flex-wrap:wrap;gap:4px 14px}.dc-law button{font:inherit;font-size:.9rem;color:var(--primary);background:none;border:0;padding:4px 0;cursor:pointer;text-decoration:underline;text-underline-offset:3px}.dc-text{flex-basis:100%;background:var(--soft2);border-radius:12px;padding:12px 14px;font-size:.95rem;line-height:1.8}.dc-text p{margin:0 0 6px!important;color:var(--ink)!important}@media(max-width:640px){.dc-list li{grid-template-columns:1fr}.dc-form{flex-direction:column;align-items:stretch}}';
  document.head.append(css);
})(typeof window !== 'undefined' ? window : globalThis);
