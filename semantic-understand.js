/* 語意理解：主要在小屏原本的規則和本機理解層都答不出來（選單或「難倒小屏」）時介入。
   1. 先用網頁內建語意模型（browser-semantic.js，bge-small-zh-v1.5，在民眾的瀏覽器裡跑，不呼叫外部 AI）：
      找題庫裡意思最接近的題目，相似度夠高、團體類型等條件一致（LocalUnderstand.compatible）、詞語把關也通過，
      就交給本機理解層用那一題重新回答；答案仍是題庫已核對的答案，畫面會註明「小屏把您的問題理解成…」。
   2. 網頁內建模型沒把握（或這台裝置跑不動）時，用雲端語意的結果（Cloudflare Workers AI 的 bge-m3，不使用 Claude）：
      0.93 以上又通過檢查（團體類型、問的件數、比較句、正反動作）就直接回答；否則列出意思最接近、團體類型相同的幾題（0.82 以上）讓民眾點選。
      雲端查詢和網頁模型同時送出；網頁模型還在第一次下載時，雲端有把握的答案先用。
   3. 原本規則已經直接回答、但問題是民眾自己打的（不是人工核對過的說法）時，也用雲端複查一次：
      通過同一套檢查就改用那一題的答案（見下方 recheck）。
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
  // 用 text/plain 送出（Worker 一樣讀得懂），瀏覽器不必先做跨網域預檢，第一次查詢少等一趟來回
  function search(q) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 4000);
    return fetch(base + '/search', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ q }), signal: ctl.signal })
      .then(r => r.ok ? r.json() : null).catch(() => null).finally(() => clearTimeout(to));
  }
  /* 雲端直接回答前的把關（不需要模型，Save-Data 等不載入網頁模型的裝置也適用；
     用 90、40 題換說法題組、另一份沒針對補過的 108 題換說法、全站檢查裡應維持選單的 153 題、
     48 題「只差一個關鍵詞」的陷阱題驗證）
     - 一句話分好幾段時，「問了幾件事」要和題庫那題一樣：
       「理事去國外住半年，這樣算出缺嗎」前段只是情境、只問一件事，照樣回答；
       「公會會員退會，常年會費要繳到哪個月」對到「…入會費可以退嗎，常年會費要繳到哪個月」（多問一件），改列選單
     - 比較句（一樣、差別…）、方向相反的動作（聘／解聘、入會／退會、買／賣／租、借入／借出…）兩句要一致 */
  const COMPARE = /一樣|不一樣|不同|差別|差在|差異|分別|區別|比較/;
  const POLAR = [/解聘|辭退|解僱|解雇|開除|資遣/, /罷免|解任|停權|除名/, /撤銷|廢止/, /退會|退出|退社/,
    /購|買/, /售|賣/, /租/, /借給|借錢給|貸給|貸款給/];
  const parts = q => String(q || '').split(/[，,？?；;。\s、]/).filter(x => x.trim().length >= 4);
  const ASK = /嗎|呢|怎麼|怎樣|如何|什麼|甚麼|哪|多少|幾|多久|誰|能不能|可不可以|可以不|要不要|是不是|有沒有|會不會|行不行|算不算|需不需要|是否|可否|不$/;
  const asks = q => parts(q).filter(x => ASK.test(x)).length;
  const multiPart = (q, c) => parts(q).length >= 2 && asks(q) !== asks(c);
  const guard = (q, c) => COMPARE.test(q) === COMPARE.test(c) && POLAR.every(re => re.test(q) === re.test(c));
  function pick(q, top) {
    const lu = LU();
    for (const t of top || []) {
      if (!t || typeof t.q !== 'string' || !(t.s >= MIN)) break; // 依相似度排序，低於門檻後面也不用看
      if (t.q === q) return null; // 本來就是題庫原題，原本答案已經是它
      if (lu && typeof lu.compatible === 'function' && lu.compatible(q, t.q)) return guard(q, t.q) && !multiPart(q, t.q) ? t : null;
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
  // 送出雲端查詢（和網頁內建模型同時進行，省下排隊等待的時間）；回傳 { j, hit } 或 null
  function cloudStart(raw) {
    if (!base) return null;
    if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return null; // 含電話、身分證等個資的問句不送出
    return search(raw).then(j => {
      const hit = j && j.ok ? pick(raw, j.top) : null;
      window.__semLast = { q: raw, top: j && j.top, pick: hit ? hit.q : '' };
      return j && j.ok ? { j, hit } : null;
    });
  }
  function cloud(raw, lu, res) {
    if (!res) return;
    res.then(r => {
      if (!r || lu.busy() || !stillMenu(raw)) return; // 等待期間畫面已經換成別的答案
      const { j, hit } = r;
      if (hit) return lu.rescue(raw, hit.q, undefined, () => stillMenu(raw));
      const rel = (j.top || []).filter(t => t && t.s >= MENU_MIN && t.q !== raw && (!lu.sameType || lu.sameType(raw, t.q))).map(t => t.q).slice(0, 5);
      if (rel.length < 2) return; // 只有一題或沒有，維持原本畫面
      renderAnswer(raw, { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
        summary: '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。下面是意思最接近的幾題，請點選最接近您想問的；都不是的話，請換個說法再問一次，或電洽承辦人員。',
        related: rel, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'semantic-menu' }, guarded: true, semantic: true });
    });
  }
  /* 原本規則已經直接回答時的複查（只用雲端，只限民眾自己打字送出的問題）：
     雲端找到的題庫題通過上面同一套檢查（0.93、團體類型、件數、比較句、正反動作），就改用那一題的答案。
     不介入：人工核對過的常見說法（paraphraseCanon）、「您問了兩件事」分開回答、按鈕或後續追問。
     換過去的答案和原本一樣時不加「小屏把您的問題理解成…」；換過去變成選單時還原原本答案。 */
  let typed = '', pending = null;
  document.addEventListener('submit', e => {
    if (!e.target || e.target.id !== 'askform') return;
    const i = document.getElementById('q'); typed = i ? String(i.value || '').trim() : '';
  }, true);
  const titleNow = () => ((document.querySelector('#board .atitle') || {}).textContent || '');
  function recheck(raw, q, a, title, lu) {
    if (!base || raw !== typed || /^您問了兩件事/.test(title)) return;
    if (window.__p1Display && window.__p1Display.canon === q) return; // 已換成人工核對過的標準問句
    tried.add(raw);
    const res = cloudStart(raw);
    if (!res) return;
    // 民眾還沒問別題、畫面仍是原本答案（換句重問的中途可能短暫出現選單，最後由 settle 決定）
    const same = () => current === raw && (titleNow() === title || MENU.test(titleNow()));
    res.then(r => {
      if (!r || !r.hit || lu.busy() || !same()) return;
      pending = { raw, canon: r.hit.q, q, a, title };
      lu.rescue(raw, r.hit.q, undefined, same);
      setTimeout(() => { if (pending && pending.raw === raw) pending = null; }, 9000);
    });
  }
  function settle(raw, lu) {
    const p = pending;
    if (!p || (raw !== p.raw && raw !== p.canon) || lu.busy()) return false;
    pending = null;
    const t = titleNow();
    if (MENU.test(t)) { renderAnswer(p.q, p.a); return true; } // 換過去反而答不出來：還原原本答案
    if (t === p.title) { const n = document.querySelector('#board .local-understand'); if (n) n.remove(); } // 答案相同，不必說「理解成」
    return true;
  }
  const prev = renderAnswer;
  renderAnswer = function (q, a) {
    const out = prev(q, a);
    try {
      const shown = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      const raw = String(shown || '').trim();
      if (!(a && a.semantic)) current = raw;
      const lu = LU();
      if (!lu || typeof lu.rescue !== 'function') return out;
      if (pending) { if (settle(raw, lu) || lu.busy()) return out; }
      if (lu.busy()) return out;
      const title = titleNow();
      if (raw.length < 6 || raw.length > 120 || tried.has(raw) || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return out;
      if (!MENU.test(title)) { if (!(a && a.semantic)) recheck(raw, q, a, title, lu); return out; }
      tried.add(raw);
      const res = cloudStart(raw);
      const bs = BSM();
      // 網頁模型還在第一次下載時，雲端若先有把握的答案就先用，不讓民眾多等
      if (res && !(bs && bs.ready())) res.then(r => { if (r && r.hit && !lu.busy() && stillMenu(raw)) lu.rescue(raw, r.hit.q, undefined, () => stillMenu(raw)); });
      browserHit(raw).then(hit => {
        if (hit) { if (!lu.busy() && stillMenu(raw)) lu.rescue(raw, hit.q, undefined, () => stillMenu(raw)); return; }
        if (stillMenu(raw)) cloud(raw, lu, res);
      });
    } catch (e) {}
    return out;
  };
  /* 暖機：民眾第一次點提問框時，先用固定字詞（不含民眾輸入）查一次，讓雲端先把題庫索引載入記憶體，
     真正提問時不用再等索引載入（冷啟動約 1 秒）。每次開網頁最多一次。 */
  let warmed = false;
  document.addEventListener('focusin', e => {
    if (warmed || !base || !e.target || e.target.id !== 'q') return;
    warmed = true;
    fetch(base + '/search?q=' + encodeURIComponent('協會')).catch(() => {});
  }, { passive: true });
  window.SemanticUnderstand = { search, pick, guard, multiPart, MIN, MENU_MIN };
})();
