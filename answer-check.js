/* 答案顯示前的雲端把關（2026-12-13，預設關閉）
   民眾自己打字問的問題、小屏準備直接回答時，先把「問題＋答案標題＋摘要開頭」送到雲端語意 Worker 的 /check，
   由 Cloudflare Workers AI 的對話模型（免費額度，不使用 Claude 或其他付費 API）判斷答案有沒有回答到民眾問的那件事：
   - 有：照原本答案顯示。
   - 沒有，但題庫有一題是同一件事：改用那一題已核對的答案（本機理解層重新回答），畫面註明「小屏把您的問題理解成…」。
   - 沒有，題庫也沒有同一件事：列出意思最接近的題目讓民眾點選；連選單都列不出來，就顯示固定用語，請民眾電洽承辦人員。
   雲端逾時（3.5 秒）、出錯、當天額度用完：照原本答案顯示，和沒有這道關時一樣。
   模型只回判定和題庫原題，不產生答案文字；網頁也只採用題庫裡已有的題目。
   開關：index.html 的 <meta name="answer-check" content="on"> 才對所有人啟用（預設 off）；
   測試：網址加 ?chk=1 強制啟用、?chk=0 停用（只影響這次瀏覽）。端點沿用 <meta name="semantic-endpoint">。 */
(function () {
  'use strict';
  const WAIT_MS = 3500;
  const meta = n => { const m = document.querySelector('meta[name="' + n + '"]'); return m ? String(m.content || '').trim() : ''; };
  const qs = new URLSearchParams(location.search);
  let on = meta('answer-check') === 'on';
  if (qs.get('chk') === '1') on = true;
  if (qs.get('chk') === '0') on = false;
  let base = meta('semantic-endpoint').replace(/\/+$/, '');
  if (!base && on) base = 'https://pingtung-semantic.t8661360.workers.dev';
  if (!on || !base || typeof renderAnswer !== 'function') return;
  const LU = () => window.LocalUnderstand;
  const SU = () => window.SemanticUnderstand;
  const SKIP = /^您是不是要問以下相關的問題？$|難倒小屏|^您問了兩件事|想先確認您問的是哪一件事|^小屏找不到直接的答案/;
  const FIXED = '抱歉，這個問題難倒小屏了，小屏暫時無法回答喔！建議您先電洽承辦人員詢問～';
  const board = () => document.querySelector('#board');
  const titleNow = () => ((board() && board().querySelector('.atitle')) || {}).textContent || '';
  const checked = new Set();
  let typed = '', current = '', waiting = null;
  document.addEventListener('submit', e => {
    if (!e.target || e.target.id !== 'askform') return;
    const i = document.getElementById('q'); typed = i ? String(i.value || '').trim() : '';
  }, true);
  const st = document.createElement('style');
  st.textContent = '#board.ac-wait>:not(.qline):not(.ac-note){display:none!important}#board .ac-note{margin:10px 0;color:var(--muted,#6b6b6b);font-size:.95em}';
  document.head.appendChild(st);

  // 同一句問題、同一個答案，3 天內不重問雲端（省額度、也讓同一位民眾再問時不用再等）
  const KEY = 'answer-check:v1';
  function cacheGet(raw, title) {
    try { const m = JSON.parse(localStorage.getItem(KEY) || '{}'); const e = m[raw + '｜' + title]; return e && Date.now() - e.at < 3 * 864e5 ? e.r : null; } catch (e) { return null; }
  }
  function cachePut(raw, title, r) {
    try {
      const m = JSON.parse(localStorage.getItem(KEY) || '{}'); m[raw + '｜' + title] = { at: Date.now(), r };
      const ks = Object.keys(m); if (ks.length > 200) ks.sort((a, b) => m[a].at - m[b].at).slice(0, ks.length - 200).forEach(k => delete m[k]);
      localStorage.setItem(KEY, JSON.stringify(m));
    } catch (e) {}
  }
  function ask(raw, title, summary) {
    const hit = cacheGet(raw, title);
    if (hit) return Promise.resolve(hit);
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), WAIT_MS);
    return fetch(base + '/check', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({ q: raw, t: title, s: String(summary || '').slice(0, 300) }), signal: ctl.signal })
      .then(r => r.ok ? r.json() : null).catch(() => null).finally(() => clearTimeout(to))
      .then(j => { const r = j && j.ok && /^(ok|swap|none)$/.test(j.verdict) ? { verdict: j.verdict, pick: String(j.pick || ''), top: j.top || [] } : null; if (r) cachePut(raw, title, r); return r; });
  }
  function release() { const b = board(); if (b) { b.classList.remove('ac-wait'); const n = b.querySelector('.ac-note'); if (n) n.remove(); } waiting = null; }
  function hold(raw, title) {
    const b = board(); if (!b) return false;
    b.classList.add('ac-wait');
    const n = document.createElement('div'); n.className = 'ac-note'; n.textContent = '小屏正在確認答案有沒有對到您的問題…';
    const ql = b.querySelector('.qline'); if (ql && ql.nextSibling) b.insertBefore(n, ql.nextSibling); else b.appendChild(n);
    waiting = { raw, title };
    return true;
  }
  function menuOrFixed(raw, top, lu) {
    const su = SU();
    const rel = su && typeof su.menuOf === 'function' ? su.menuOf(raw, { top }, lu) : [];
    if (rel.length >= 2) {
      return renderAnswer(raw, { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
        summary: '小屏確認後發現，原本找到的答案沒有對到您的問題，怕答錯所以先不回答。下面是意思最接近的幾題，請點選最接近您想問的；都不是的話，請換個說法再問一次，或電洽承辦人員。',
        related: rel, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'answer-check-menu' }, guarded: true, semantic: true });
    }
    try { if (typeof reportUnanswered === 'function') reportUnanswered(raw); } catch (e) {}
    return renderAnswer(raw, { category: '其他', title: '抱歉，這個問題難倒小屏了', summary: FIXED + '縣府總機 08-7320415 轉社會處承辦人',
      notes: [], steps: [], docs: [], laws: [], related: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }, { label: '回到常見問題', view: 'home', sub: '' }],
      unanswered: true, guarded: true, semantic: true });
  }
  const prev = renderAnswer;
  renderAnswer = function (q, a) {
    if (waiting) release(); // 任何新的畫面都先解除等待（例如民眾又問了別題，或其他理解層換了答案）
    const out = prev(q, a);
    try {
      const shown = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      const raw = String(shown || '').trim();
      if (!(a && a.semantic)) current = raw;
      const lu = LU();
      if (!lu || typeof lu.rescue !== 'function' || lu.busy()) return out;
      if (raw !== typed || checked.has(raw) || !a || a.semantic || a.guarded || a.unanswered) return out;
      if (raw.length < 6 || raw.length > 120 || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return out;
      if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return out; // 含個資的問句不送出
      const title = titleNow().trim();
      if (!title || SKIP.test(title)) return out;
      if (window.__p1Display && window.__p1Display.user === raw && window.__p1Display.canon !== raw) return out; // 人工核對過的說法
      checked.add(raw);
      if (!hold(raw, title)) return out;
      const me = waiting;
      const same = () => current === raw && titleNow().trim() === title;
      ask(raw, title, a.summary).then(r => {
        if (waiting !== me) return; // 等待期間畫面已經換了
        window.__answerCheckLast = { q: raw, title, verdict: r ? r.verdict : 'fallback', pick: r && r.pick };
        release();
        if (!r || r.verdict === 'ok' || !same()) return;
        // 模型挑回「和民眾問的一字不差（或只差標點空白）」的題庫原題，代表題目本身就在題庫裡，現在的答案就是那一題的答案，照常顯示
        const nq = s => String(s || '').replace(/[\s，。、？！?!,.「」『』（）()：:；;～~]/g, '');
        if (r.verdict === 'swap' && nq(r.pick) === nq(raw)) return;
        if (r.verdict === 'swap' && r.pick && r.pick !== raw) return lu.rescue(raw, r.pick, undefined, same);
        menuOrFixed(raw, r.top, lu);
      });
    } catch (e) { release(); }
    return out;
  };
  window.AnswerCheck = { ask, release, on: () => on };
})();
