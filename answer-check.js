/* 答案顯示前的雲端把關（2026-12-13，預設關閉）
   民眾自己打字問的問題、小屏準備直接回答時，先把「問題＋答案標題＋摘要開頭」送到雲端語意 Worker 的 /check，
   由 Cloudflare Workers AI 的對話模型（免費額度，不使用 Claude 或其他付費 API）判斷答案有沒有回答到民眾問的那件事：
   - 有：照原本答案顯示。
   - 沒有，但題庫有一題是同一件事：改用那一題已核對的答案（本機理解層重新回答），畫面註明「小屏把您的問題理解成…」。
     2026-12-14 起，換過去的新答案會再送同一道把關複核一次；團體類型不一致或複核仍不對題，就改列選單，不硬換。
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
  /* 自動化瀏覽器（全站檢查、巡檢排程用的 Playwright 等）不呼叫雲端：
     一來每天的把關額度要留給真正的民眾，二來自動檢查要驗的是本機規則，結果不能跟著雲端狀態變動。網址加 ?chk=1 仍可強制測試。 */
  if (typeof navigator !== 'undefined' && navigator.webdriver && qs.get('chk') !== '1') on = false;
  let base = meta('semantic-endpoint').replace(/\/+$/, '');
  if (!base && on) base = 'https://pingtung-semantic.t8661360.workers.dev';
  if (!on || !base || typeof renderAnswer !== 'function') return;
  const LU = () => window.LocalUnderstand;
  const SU = () => window.SemanticUnderstand;
  const SKIP = /^您是不是要問以下相關的問題？$|難倒小屏|^您問了兩件事|想先確認您問的是哪一件事|^小屏找不到直接的答案/;
  const FIXED = '抱歉，這個問題難倒小屏了，小屏暫時無法回答喔！建議您先電洽承辦人員詢問～';
  const board = () => document.querySelector('#board');
  const titleNow = () => ((board() && board().querySelector('.atitle')) || {}).textContent || '';
  /* flow：這一題目前走到哪一步。check＝正在問雲端原答案對不對；rescue＝雲端說不對、已改用題庫另一題重新回答，等新答案出來；
     verify＝新答案也送雲端複核。同一句 12 秒內不重複起頭（避免換題重答時又從頭檢查一次）；
     過了之後民眾再問同一句，會再檢查一次（3 天內有快取，不耗額度），不會第二次就放行原本不對題的答案。 */
  let flow = null;
  let typed = '', current = '', waiting = null;
  document.addEventListener('submit', e => {
    if (!e.target || e.target.id !== 'askform') return;
    const i = document.getElementById('q'); typed = i ? String(i.value || '').trim() : '';
  }, true);
  const st = document.createElement('style');
  st.textContent = '#board.ac-wait>:not(.qline):not(.ac-note){display:none!important}#board .ac-note{margin:10px 0;color:var(--muted,#6b6b6b);font-size:.95em}';
  document.head.appendChild(st);

  // 同一句問題、同一個答案，3 天內不重問雲端（省額度、也讓同一位民眾再問時不用再等）
  const KEY = 'answer-check:v2';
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
  /* 2026-12-17 使用者：「恢復由 Claude API 先檢視及理解所有問題及把關」→ 先問 Claude（answer-check-endpoint，Worker /check），
     Claude 沒設定、逾時、額度用完或出錯，才改用語意 Worker 的 /check（Workers AI）。 */
  const claudeBase = meta('answer-check-endpoint').replace(/\/+$/, '');
  const CLAUDE_WAIT_MS = 9000;
  function post(url, body, ms, ct) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': ct }, body, signal: ctl.signal })
      .then(r => r.ok ? r.json() : null).catch(() => null).finally(() => clearTimeout(to))
      .then(j => j && j.ok && /^(ok|swap|none)$/.test(j.verdict) ? { verdict: j.verdict, pick: String(j.pick || ''), top: j.top || [], by: j.by || '' } : null);
  }
  function ask(raw, title, summary) {
    const hit = cacheGet(raw, title);
    if (hit) return Promise.resolve(hit);
    const body = JSON.stringify({ q: raw, t: title, s: String(summary || '').slice(0, 300) });
    const cbody = JSON.stringify({ cq: raw, t: title, s: String(summary || '').slice(0, 300) }); // 給 Claude /check（舊版 Worker 不認得 cq，不會誤開 Issue）
    const viaClaude = claudeBase ? post(claudeBase + '/check', cbody, CLAUDE_WAIT_MS, 'application/json') : Promise.resolve(null);
    return viaClaude.then(r => r || post(base + '/check', body, WAIT_MS, 'text/plain;charset=UTF-8'))
      .then(r => { if (r) cachePut(raw, title, r); return r; });
  }
  function release() { const b = board(); if (b) { b.classList.remove('ac-wait'); const n = b.querySelector('.ac-note'); if (n) n.remove(); } waiting = null; }
  function hold(raw, title) {
    const b = board(); if (!b) return false;
    b.classList.add('ac-wait');
    const n = document.createElement('div'); n.className = 'ac-note'; n.textContent = '小屏正在請 Claude 確認答案有沒有對到您的問題…';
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
  const nq = s => String(s || '').replace(/[\s，。、？！?!,.「」『』（）()：:；;～~]/g, '');
  /* 雲端挑的題目，團體類型（協會／公會／合作社／社區…）要和民眾問的一致，比較句、正反方向的動作（聘／解聘、買／賣…）也要一致；
     實測模型偶爾會把「社員大會」配到協會的「會員大會」、把一般協會配到自由職業公會，這種不採用，改列選單。 */
  function pickFits(raw, pick, lu) {
    const su = SU();
    if (typeof lu.sameType === 'function' && !lu.sameType(raw, pick)) return false;
    if (su && typeof su.guard === 'function' && !su.guard(raw, pick)) return false;
    return true;
  }
  renderAnswer = function (q, a) {
    if (waiting) release(); // 任何新的畫面都先解除等待（例如民眾又問了別題，或其他理解層換了答案）
    const out = prev(q, a);
    try {
      const shown = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      const raw = String(shown || '').trim();
      if (!(a && a.semantic)) current = raw;
      const lu = LU();
      if (!lu || typeof lu.rescue !== 'function') return out;
      const title = titleNow().trim();
      /* 換題後的新答案：同一道把關再複核一次。對題才顯示；還是不對題，就改列選單讓民眾自己選，不把第二個猜測硬塞給民眾。 */
      if (flow && flow.stage === 'rescue' && (raw === flow.raw || raw === flow.pick) && Date.now() - flow.at < 12000) {
        if (lu.busy() || !a || a.guarded || a.unanswered || !title || SKIP.test(title)) return out; // 還在換題途中，或換過去變成選單／難倒（交給原本的流程）
        const f = flow; f.stage = 'verify';
        if (title === f.title) { flow = null; return out; } // 換題後答案和原本一樣：沒有更好的題目，不再反覆
        if (!hold(f.raw, title)) { flow = null; return out; }
        const me = waiting;
        ask(f.raw, title, a.summary).then(r => {
          if (flow === f) flow = null;
          if (waiting !== me) return;
          window.__answerCheckLast = { q: f.raw, title, verdict: r ? r.verdict : 'fallback', pick: r && r.pick, verify: true, from: f.title };
          release();
          if (!r || r.verdict === 'ok' || titleNow().trim() !== title) return;
          // 複核時模型又挑回「剛才換過去的那一題」：代表它認定民眾問的就是這一題，畫面上已經是這一題的答案（並註明理解方式），照常顯示
          if (r.verdict === 'swap' && nq(r.pick) === nq(f.pick)) return;
          menuOrFixed(f.raw, (r.top && r.top.length ? r.top : f.top), lu);
        });
        return out;
      }
      if (lu.busy()) return out;
      if (raw !== typed || !a || a.semantic || a.guarded || a.unanswered) return out;
      if (flow && flow.raw === raw && Date.now() - flow.at < 12000) return out; // 這一題的把關還在進行（或剛做完）
      if (raw.length < 6 || raw.length > 120 || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return out;
      if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return out; // 含個資的問句不送出
      if (!title || SKIP.test(title)) return out;
      if (window.__p1Display && window.__p1Display.user === raw && window.__p1Display.canon !== raw) return out; // 人工核對過的說法
      if (!hold(raw, title)) return out;
      const me = waiting, f = flow = { raw, title, stage: 'check', at: Date.now(), pick: '', top: [] };
      const same = () => current === raw && titleNow().trim() === title;
      ask(raw, title, a.summary).then(r => {
        if (waiting !== me) return; // 等待期間畫面已經換了
        window.__answerCheckLast = { q: raw, title, verdict: r ? r.verdict : 'fallback', pick: r && r.pick };
        release();
        if (!r || r.verdict === 'ok' || !same()) return;
        // 模型挑回「和民眾問的一字不差（或只差標點空白）」的題庫原題，代表題目本身就在題庫裡，現在的答案就是那一題的答案，照常顯示
        if (r.verdict === 'swap' && nq(r.pick) === nq(raw)) return;
        if (r.verdict === 'swap' && r.pick && r.pick !== raw && pickFits(raw, r.pick, lu)) {
          f.stage = 'rescue'; f.pick = r.pick; f.top = r.top || []; f.at = Date.now();
          return lu.rescue(raw, r.pick, undefined, same);
        }
        menuOrFixed(raw, r.top, lu);
      });
    } catch (e) { release(); }
    return out;
  };
  window.AnswerCheck = { ask, release, on: () => on };
})();
