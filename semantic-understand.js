/* 語意理解：只在小屏原本的規則和本機理解層都答不出來（選單或「難倒小屏」）時介入。
   1. 先用網頁內建語意模型（browser-semantic.js，bge-small-zh-v1.5，在民眾的瀏覽器裡跑，不呼叫外部 AI）：
      找題庫裡意思最接近的題目，相似度夠高、團體類型等條件一致（LocalUnderstand.compatible）、詞語把關也通過，
      就交給本機理解層用那一題重新回答；答案仍是題庫已核對的答案，畫面會註明「小屏把您的問題理解成…」。
   2. 網頁內建模型沒把握（或這台裝置跑不動）時，照原本的方式查雲端語意（Cloudflare Workers AI 的 bge-m3，不使用 Claude）：
      0.93 以上又通過檢查就直接回答；否則列出意思最接近、團體類型相同的幾題（0.82 以上）讓民眾點選。
   雲端端點寫在 index.html 的 <meta name="semantic-endpoint">；留空就只用網頁內建模型。
   測試開關：網址加 ?sem=1 強制啟用雲端、?sem=0 停用雲端；?bsem=0 停用網頁內建模型（只影響這次瀏覽）。 */
(function () {
  'use strict';
  const MIN = 0.93, MENU_MIN = 0.82;
  const meta = document.querySelector('meta[name="semantic-endpoint"]');
  const qs = new URLSearchParams(location.search);
  let base = (meta && meta.content || '').replace(/\/+$/, '');
  if (qs.get('sem') === '0') base = '';
  if (!base && qs.get('sem') === '1') base = 'https://pingtung-semantic.t8661360.workers.dev';
  const BSM = () => window.BrowserSemantic;
  if ((!base && !BSM()) || typeof renderAnswer !== 'function') return;
  const LU = () => window.LocalUnderstand;
  const MENU = /^您是不是要問以下相關的問題？$|難倒小屏/;
  const tried = new Set();
  let current = ''; // 畫面上最新一題的民眾原句；結果回來時民眾已經問了別題，就丟掉不用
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
  const stillMenu = raw => current === raw && MENU.test((document.querySelector('#board .atitle') || {}).textContent || '');
  async function browserHit(raw) {
    const bs = BSM();
    if (!bs || bs.failed()) return null;
    // 模型第一次下載還沒好時最多等 8 秒，等不到就照原本方式查雲端（模型繼續在背景下載，下一題就能用）
    const wait = bs.ready() ? Promise.resolve(true) : Promise.race([bs.load().then(() => true, () => false), new Promise(r => setTimeout(() => r(false), 8000))]);
    if (!(await wait)) return null;
    try { const r = await bs.decide(raw); window.__bsemLast = { q: raw, top: r.top, pick: r.hit ? r.hit.q : '' }; return r.hit; } catch (e) { return null; }
  }
  function cloud(raw, lu) {
    if (!base) return;
    if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return; // 含電話、身分證等個資的問句不送出
    search(raw).then(j => {
      const hit = j && j.ok && pick(raw, j.top);
      window.__semLast = { q: raw, top: j && j.top, pick: hit ? hit.q : '' };
      if (!j || !j.ok || lu.busy() || !stillMenu(raw)) return; // 等待期間畫面已經換成別的答案
      if (hit) return lu.rescue(raw, hit.q, undefined, () => stillMenu(raw));
      const rel = (j.top || []).filter(t => t && t.s >= MENU_MIN && t.q !== raw && (!lu.sameType || lu.sameType(raw, t.q))).map(t => t.q).slice(0, 5);
      if (rel.length < 2) return; // 只有一題或沒有，維持原本畫面
      renderAnswer(raw, { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
        summary: '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。下面是意思最接近的幾題，請點選最接近您想問的；都不是的話，請換個說法再問一次，或電洽承辦人員。',
        related: rel, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'semantic-menu' }, guarded: true, semantic: true });
    });
  }
  const prev = renderAnswer;
  renderAnswer = function (q, a) {
    const out = prev(q, a);
    try {
      const shown = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      const raw = String(shown || '').trim();
      if (!(a && a.semantic)) current = raw;
      const lu = LU();
      if (!lu || typeof lu.rescue !== 'function' || lu.busy()) return out;
      const title = (document.querySelector('#board .atitle') || {}).textContent || '';
      if (!MENU.test(title)) return out;
      if (raw.length < 6 || raw.length > 120 || tried.has(raw) || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return out;
      tried.add(raw);
      browserHit(raw).then(hit => {
        if (hit) { if (!lu.busy() && stillMenu(raw)) lu.rescue(raw, hit.q, undefined, () => stillMenu(raw)); return; }
        if (stillMenu(raw)) cloud(raw, lu);
      });
    } catch (e) {}
    return out;
  };
  window.SemanticUnderstand = { search, pick, MIN, MENU_MIN };
})();
