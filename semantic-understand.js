/* 雲端語意理解（測試版）：Cloudflare Workers AI 的 bge-m3 語意模型，不使用 Claude 或其他外部 AI。
   只在小屏原本的規則和本機理解層都答不出來（選單或「難倒小屏」）時介入：
   1. 把民眾原句送到 Worker 的 /search，取回題庫（data/keyword-questions.json）裡意思最接近的 5 題。
   2. 依序檢查：相似度夠高，而且團體類型、會議種類、角色、主題、問法種類都和原句一致（LocalUnderstand.compatible）。
   3. 相似度 0.93 以上又通過檢查的第一題，交給本機理解層用那一題重新回答；答案仍是題庫已核對的答案，畫面會註明「小屏把您的問題理解成…」。
   4. 沒有把握直接回答時，改列出意思最接近、團體類型相同的幾題（0.82 以上）讓民眾點選，取代原本的選單或「難倒小屏」。
   端點寫在 index.html 的 <meta name="semantic-endpoint">；留空就不啟用。
   測試開關：網址加 ?sem=1 強制啟用、?sem=0 停用（只影響這次瀏覽）。 */
(function () {
  'use strict';
  const MIN = 0.93, MENU_MIN = 0.82;
  const meta = document.querySelector('meta[name="semantic-endpoint"]');
  const qs = new URLSearchParams(location.search);
  let base = (meta && meta.content || '').replace(/\/+$/, '');
  if (qs.get('sem') === '0') base = '';
  if (!base && qs.get('sem') === '1') base = 'https://pingtung-semantic.t8661360.workers.dev';
  if (!base || typeof renderAnswer !== 'function') return;
  const LU = () => window.LocalUnderstand;
  const MENU = /^您是不是要問以下相關的問題？$|難倒小屏/;
  const tried = new Set();
  let current = ''; // 畫面上最新一題的民眾原句；雲端結果回來時若民眾已經問了別題，就丟掉不用
  function search(q) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 4000);
    return fetch(base + '/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q }), signal: ctl.signal })
      .then(r => r.ok ? r.json() : null).catch(() => null).finally(() => clearTimeout(to));
  }
  function pick(q, top) {
    const lu = LU();
    for (const t of top || []) {
      if (!t || typeof t.q !== 'string' || !(t.s >= MIN)) break; // 依相似度排序，低於門檻後面也不用看
      if (t.q === q) return null; // 本來就是題庫原題，原本答案已經是它
      if (lu && typeof lu.compatible === 'function' && lu.compatible(q, t.q)) return t;
    }
    return null;
  }
  const prev = renderAnswer;
  renderAnswer = function (q, a) {
    const out = prev(q, a);
    try {
      const shown0 = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      current = String(shown0 || '').trim();
      const lu = LU();
      if (!lu || typeof lu.rescue !== 'function' || lu.busy()) return out;
      const title = (document.querySelector('#board .atitle') || {}).textContent || '';
      if (!MENU.test(title)) return out;
      const shown = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      const raw = String(shown || '').trim();
      if (raw.length < 6 || raw.length > 120 || tried.has(raw) || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return out;
      if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return out; // 含電話、身分證等個資的問句不送出
      tried.add(raw);
      search(raw).then(j => {
        const hit = j && j.ok && pick(raw, j.top);
        window.__semLast = { q: raw, top: j && j.top, pick: hit ? hit.q : '' };
        if (!j || !j.ok || lu.busy() || current !== raw) return;
        const now = (document.querySelector('#board .atitle') || {}).textContent || '';
        if (!MENU.test(now)) return; // 等待期間畫面已經換成別的答案
        if (hit) return lu.rescue(raw, hit.q);
        const rel = (j.top || []).filter(t => t && t.s >= MENU_MIN && t.q !== raw && (!lu.sameType || lu.sameType(raw, t.q))).map(t => t.q).slice(0, 5);
        if (rel.length < 2) return; // 只有一題或沒有，維持原本畫面
        renderAnswer(raw, { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
          summary: '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。下面是意思最接近的幾題，請點選最接近您想問的；都不是的話，請換個說法再問一次，或電洽承辦人員。',
          related: rel, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'semantic-menu' }, guarded: true, semantic: true });
      });
    } catch (e) {}
    return out;
  };
  window.SemanticUnderstand = { search, pick, MIN, MENU_MIN };
})();
