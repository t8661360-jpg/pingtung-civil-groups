/* 人數試算（2026-12-23）：開會幾個人才夠、委託書能算幾張、要幾票才通過、理監事名額怎麼配。
   算法和小屏回答人數問題時一樣（fact-calc.js），依據逐條核對 data/statutes.json.gz 原文：
   - 會員大會：人民團體法第27條、第42條；理事會、監事會：第29條、第31條；會務輔導辦法第16條
   - 已辦法人登記的：修改章程民法第53條、解散民法第57條
   - 名額：人民團體法第17條；會務輔導辦法第9條
   只適用協會、社區發展協會這類社會團體；公會、合作社的門檻不同，畫面上會說明。
   數字只在瀏覽器裡計算，不會送出。測試：test-20261223-count-calc.cjs */
(function (root) {
  'use strict';
  const L = { P: '人民團體法', G: '人民團體會務輔導辦法', E: '人民團體選舉罷免辦法', C: '民法' }, law = (k, no) => ({ k, no, name: L[k] + '第' + no + '條' });
  const half = n => Math.floor(n / 2) + 1, up = x => Math.ceil(x - 1e-9), num = v => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 && n <= 99999 ? n : null; };
  const TYPES = { normal: '一般議案', charter: '修改章程', major: '會員除名、罷免理監事、處分財產', dissolve: '解散協會' };
  /* 會員大會：N 全體會員、X 本人到場、Z 委託書、type 議案、legal 辦過法人登記、Y 同意票 */
  function assembly(o) {
    const N = num(o.N), X = num(o.X), Z = num(o.Z) || 0, Y = num(o.Y), out = []; if (!N) return null; const K = half(N);
    if (X === null) return { head: '會員 ' + N + ' 人，至少要 ' + K + ' 人出席才能開會', ok: null, rows: [{ what: '出席人數', how: '要超過全體會員的一半，剛好一半不夠。本人到場的，加上有效的委託書，都算出席。', law: [law('P', '27'), law('P', '42')] }] };
    if (X > N) return { head: '到場人數比全體會員還多，請再核對一次', ok: false, rows: [] };
    const z = Math.min(Z, X), T = X + z, can = T >= K && T <= N; if (T > N) return { head: '到場加委託超過全體會員人數，請再核對一次', ok: false, rows: [] };
    if (Z) out.push({ ok: Z <= X, what: '委託書算 ' + z + ' 張' + (Z > X ? '，另外 ' + (Z - X) + ' 張不能算' : ''), how: '每位到場的會員只能代理一位會員，' + X + ' 個人最多代理 ' + X + ' 張。', law: [law('P', '42')] });
    out.push({ ok: can, what: '出席 ' + T + ' 人' + (can ? '，已經過半' : '，還差 ' + (K - T) + ' 人'), how: '會員 ' + N + ' 人的過半數是 ' + K + ' 人。' + (can ? '' : '人數不夠不能開會、不能表決，請重新通知、改期再開。'), law: [law('P', '27')] });
    if (!can) return { head: '還不能開會，還差 ' + (K - T) + ' 人', ok: false, rows: out };
    const type = TYPES[o.type] ? o.type : 'normal', lg = !!o.legal && (type === 'charter' || type === 'dissolve');
    const need = type === 'normal' ? half(T) : lg && type === 'charter' ? up(T * 3 / 4) : lg ? up(N * 2 / 3) : up(T * 2 / 3);
    const why = type === 'normal' ? '一般議案要出席人數過半數同意；出席 ' + T + ' 人就是 ' + need + ' 票。' : lg && type === 'charter' ? '辦過法人登記的協會，修改章程要出席會員四分之三以上同意；出席 ' + T + ' 人就是 ' + need + ' 票。' : lg ? '辦過法人登記的協會，解散要全體會員三分之二以上同意，不是只算到場的人；會員 ' + N + ' 人就是 ' + need + ' 票。' : TYPES[type] + '，要出席人數三分之二以上同意；出席 ' + T + ' 人就是 ' + need + ' 票。';
    const laws = lg ? [law('C', type === 'charter' ? '53' : '57'), law('P', '27')] : [law('P', '27')];
    if (Y === null) out.push({ ok: null, what: TYPES[type] + '：至少要 ' + need + ' 票同意', how: why + (need > T ? '到場的人不夠，這次就算全部同意也不會通過。' : ''), law: laws });
    else if (Y > T) out.push({ ok: false, what: '同意票比出席人數還多，請再核對一次', how: '出席 ' + T + ' 人，最多 ' + T + ' 票。', law: [] });
    else out.push({ ok: Y >= need, what: '同意 ' + Y + ' 票：' + (Y >= need ? '通過' : '不通過，還差 ' + (need - Y) + ' 票'), how: why + '棄權和空白票不算同意，也不能從出席人數扣掉。', law: laws });
    return { head: Y !== null && Y <= T ? (Y >= need ? '可以開會，這個案子通過' : '可以開會，但這個案子沒有通過') : '可以開會，出席 ' + T + ' 人', ok: Y === null || Y > T ? true : Y >= need, rows: out };
  }
  /* 理事會、監事會：N 應出席、X 本人到場、Y 同意票 */
  function board(o, who) {
    const N = num(o.N), X = num(o.X), Y = num(o.Y), out = []; if (!N) return null; const K = half(N), self = who + '要本人到場，不能請別人代理，委託書不算。';
    if (X === null) return { head: who + ' ' + N + ' 人，至少要 ' + K + ' 人出席才能開會', ok: null, rows: [{ what: '出席人數', how: '要超過一半，剛好一半不夠。' + self, law: [law('P', '29'), law('P', '31')] }] };
    if (X > N) return { head: '到場人數比應出席人數還多，請再核對一次', ok: false, rows: [] };
    const can = X >= K, need = half(X); out.push({ ok: can, what: '出席 ' + X + ' 人' + (can ? '，已經過半' : '，還差 ' + (K - X) + ' 人'), how: N + ' 人的過半數是 ' + K + ' 人。' + self, law: [law('P', '29'), law('P', '31')] });
    if (!can) return { head: '還不能開會，還差 ' + (K - X) + ' 人', ok: false, rows: out };
    if (Y === null) out.push({ ok: null, what: '議案至少要 ' + need + ' 票同意', how: '要出席人數過半數同意；出席 ' + X + ' 人就是 ' + need + ' 票。', law: [law('P', '29')] });
    else if (Y > X) out.push({ ok: false, what: '同意票比出席人數還多，請再核對一次', how: '出席 ' + X + ' 人，最多 ' + X + ' 票。', law: [] });
    else out.push({ ok: Y >= need, what: '同意 ' + Y + ' 票：' + (Y >= need ? '通過' : '不通過，還差 ' + (need - Y) + ' 票'), how: '出席 ' + X + ' 人，至少要 ' + need + ' 票同意。', law: [law('P', '29')] });
    return { head: Y !== null && Y <= X ? (Y >= need ? '可以開會，這個案子通過' : '可以開會，但這個案子沒有通過') : '可以開會', ok: Y === null || Y > X ? true : Y >= need, rows: out };
  }
  /* 名額：理事 N 人時，其他職務最多幾人 */
  function seats(o) {
    const N = num(o.N); if (!N) return null; const bad = N < 9 ? '理事至少要9人' : N > 15 ? '縣（市）以下的團體，理事最多15人' : N % 2 === 0 ? '理事人數要是奇數' : '';
    if (bad) return { head: '理事不能設 ' + N + ' 人：' + bad, ok: false, rows: [{ what: '理事可以設 9、11、13 或 15 人', how: '至少9人、最多15人，而且要是奇數。', law: [law('G', '9'), law('P', '17')] }] };
    const third = Math.floor(N / 3), sup = third % 2 ? third : third - 1;
    return { head: '理事 ' + N + ' 人：監事最多 ' + sup + ' 人', ok: true, rows: [
      { what: '監事：' + (sup > 3 ? '3 或 5 人' : '3 人'), how: '至少3人、要是奇數，而且不能超過理事的三分之一。', law: [law('P', '17'), law('G', '9')] },
      { what: '常務理事：最多 ' + third + ' 人，可以不設', how: '不能超過理事的三分之一；設了常務理事的，理事長要從常務理事裡選。', law: [law('P', '17')] },
      { what: '候補理事：最多 ' + third + ' 人；候補監事：最多 ' + Math.floor(sup / 3) + ' 人，可以不設', how: '不能超過理事、監事名額的三分之一。候補監事是用監事 ' + sup + ' 人算的。', law: [law('P', '17')] },
      { what: '會員至少要 ' + (N + 3) + ' 人才選得齊', how: '同一個人不能同時當理事和監事，理事 ' + N + ' 人加監事至少3人。', law: [law('P', '17')] } ] };
  }
  const KINDS = {
    assembly: { label: '開會員大會', fields: [['N', '全體會員幾人'], ['X', '本人到場幾人'], ['Z', '委託書幾張（沒有就空著）']], vote: 1, calc: assembly },
    dir: { label: '開理事會', fields: [['N', '現任理事幾人'], ['X', '到場幾人']], calc: o => board(o, '理事'), note: '有理事出缺還沒遞補的，用現任人數算；想更保險，就用章程寫的名額算。' },
    sup: { label: '開監事會', fields: [['N', '現任監事幾人'], ['X', '到場幾人']], calc: o => board(o, '監事'), note: '有監事出缺還沒遞補的，用現任人數算；想更保險，就用章程寫的名額算。' },
    seats: { label: '理監事名額', fields: [['N', '理事要設幾人']], calc: seats, noYes: 1 },
  };
  const api = { assembly, board, seats, KINDS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.CountCalc = api;
  if (typeof document === 'undefined') return;

  /* ===== 畫面 ===== */
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function lawText(k, no) { try { const v = Object.entries(statuteData.laws).find(([, x]) => x.name === L[k]); return v ? { text: v[1].articles[no], url: 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=' + v[0] + '&flno=' + no } : null; } catch (e) { return null; } }
  function mount(host) {
    const id = 'cc' + Math.random().toString(36).slice(2, 7), st = { kind: 'assembly', v: {}, type: 'normal', legal: false };
    host.innerHTML = '<div class="dc cc"><div class="dc-kinds" role="radiogroup" aria-label="要算哪一件事">' + Object.keys(KINDS).map(k => '<button type="button" role="radio" data-ck="' + k + '">' + E(KINDS[k].label) + '</button>').join('') + '</div><div class="cc-form"></div><div class="cc-out" aria-live="polite"></div></div>';
    const q = s => host.querySelector(s);
    function form() {
      const k = KINDS[st.kind]; host.querySelectorAll('[data-ck]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ck === st.kind)));
      const f = (key, label) => '<div class="cc-f"><label for="' + id + key + '">' + E(label) + '</label><input id="' + id + key + '" data-cv="' + key + '" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" value="' + E(st.v[key] || '') + '"></div>';
      q('.cc-form').innerHTML = '<div class="cc-row">' + k.fields.map(x => f(x[0], x[1])).join('') + '</div>' + (k.vote ? '<div class="cc-row"><div class="cc-f"><label for="' + id + 'type">要表決什麼</label><select id="' + id + 'type" data-ct>' + Object.entries(TYPES).map(([v, t]) => '<option value="' + v + '"' + (v === st.type ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div>' + f('Y', '同意幾票（還沒投就空著）') + '</div><label class="check cc-legal"' + (st.type === 'charter' || st.type === 'dissolve' ? '' : ' hidden') + '><input type="checkbox" data-cl' + (st.legal ? ' checked' : '') + '><span>協會辦過法院的法人登記（門檻比較高）</span></label>' : k.noYes ? '' : '<div class="cc-row">' + f('Y', '同意幾票（還沒投就空著）') + '</div>');
      draw();
    }
    function draw() {
      const k = KINDS[st.kind], r = k.calc(Object.assign({ type: st.type, legal: st.legal }, st.v)), out = q('.cc-out');
      if (!r) { out.innerHTML = '<p class="dc-empty">填好人數，這裡會告訴您夠不夠、要幾票。</p>'; return; }
      out.innerHTML = '<p class="cc-head' + (r.ok === false ? ' is-no' : r.ok ? ' is-yes' : '') + '">' + E(r.head) + '</p>' + (r.rows.length ? '<ul class="cc-list">' + r.rows.map(x => '<li class="' + (x.ok === true ? 'is-yes' : x.ok === false ? 'is-no' : '') + '"><b>' + E(x.what) + '</b><p>' + E(x.how) + '</p><div class="dc-law">' + x.law.map(l => '<button type="button" data-claw="' + l.k + '|' + l.no + '">' + E(l.name) + '</button>').join('') + '</div></li>').join('') + '</ul>' : '') + '<p class="meta">' + (k.note ? E(k.note) : '') + '適用協會、社區發展協會；公會和合作社的規定不同，請直接問小屏。章程訂得比較嚴的，請先洽承辦人員。</p>';
    }
    host.addEventListener('click', async e => {
      const k = e.target.closest('[data-ck]'); if (k) { st.kind = k.dataset.ck; st.v = {}; form(); const i = q('[data-cv]'); if (i) i.focus({ preventScroll: true }); return; }
      const l = e.target.closest('[data-claw]'); if (!l) return; const box = l.closest('.dc-law'), had = box.querySelector('.dc-text'), same = had && had.dataset.of === l.dataset.claw; if (had) had.remove(); if (same) return;
      try { if (typeof loadStatutes === 'function') await loadStatutes(); } catch (x) {}
      const [a, no] = l.dataset.claw.split('|'), t = lawText(a, no), d = document.createElement('div'); d.className = 'dc-text'; d.dataset.of = l.dataset.claw;
      d.innerHTML = t && t.text ? '<p>' + E(t.text).replace(/\n/g, '<br>') + '</p><a href="' + E(t.url) + '" target="_blank" rel="noopener">到全國法規資料庫看這一條</a>' : '<p>條文暫時讀不到，請到全國法規資料庫查詢。</p>'; box.appendChild(d);
    });
    host.addEventListener('input', e => { const i = e.target.closest('[data-cv]'); if (!i) return; const v = i.value.normalize('NFKC').replace(/\D/g, ''); if (v !== i.value) i.value = v; st.v[i.dataset.cv] = v; draw(); });
    host.addEventListener('change', e => { if (e.target.matches('[data-ct]')) { st.type = e.target.value; const c = q('.cc-legal'); if (c) c.hidden = !(st.type === 'charter' || st.type === 'dissolve'); draw(); } else if (e.target.matches('[data-cl]')) { st.legal = e.target.checked; draw(); } });
    form(); return { set(kind, v) { if (KINDS[kind]) { st.kind = kind; st.v = Object.assign({}, v || {}); form(); } } };
  }
  api.mount = mount;
  const css = document.createElement('style');
  css.textContent = '.cc-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px 18px;margin-bottom:12px;max-width:760px}.cc-f label{display:block;font-weight:700;margin-bottom:5px}.cc-f input,.cc-f select{width:100%;font-size:1.1rem;padding:10px 14px;height:54px;line-height:1.4;border:2px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink)}.cc-f input:focus,.cc-f select:focus{border-color:var(--primary);outline:none}.cc-legal{margin:0 0 12px}.cc-legal input{margin-top:4px;width:20px;height:20px;flex:none}.cc-head{margin:18px 0 0;padding:16px 18px;border-radius:14px;background:var(--soft2);font-size:1.25rem;font-weight:700;line-height:1.5;border-left:6px solid var(--sun)}.cc-head.is-yes{border-left-color:var(--leaf)}.cc-head.is-no{border-left-color:var(--danger)}.cc-list{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:14px}.cc-list li{padding-left:16px;border-left:3px solid var(--line)}.cc-list li.is-yes{border-left-color:var(--leaf)}.cc-list li.is-no{border-left-color:var(--danger)}.cc-list b{font-size:1.05rem}.cc-list p{margin:2px 0 4px;color:var(--muted)}';
  document.head.append(css);
  const mb = document.getElementById('meetbody');
  if (mb) { const p = document.createElement('section'); p.className = 'panel'; p.id = 'm-count'; p.innerHTML = '<h2>人數試算</h2><p class="lead">填幾個數字，就知道人數夠不夠開會、委託書能算幾張、要幾票才通過。</p><div></div>'; mb.before(p); api.panel = mount(p.querySelector('div')); }
})(typeof window !== 'undefined' ? window : globalThis);
