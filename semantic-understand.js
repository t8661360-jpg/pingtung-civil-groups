/* 語意理解：主要在小屏原本的規則和本機理解層都答不出來（選單或「難倒小屏」）時介入。
   1. 先用網頁內建語意模型（browser-semantic.js，bge-small-zh-v1.5，在民眾的瀏覽器裡跑，不呼叫外部 AI）：
      找題庫裡意思最接近的題目，相似度夠高、團體類型等條件一致（LocalUnderstand.compatible）、詞語把關也通過，
      就交給本機理解層用那一題重新回答；答案仍是題庫已核對的答案，畫面會註明「小屏把您的問題理解成…」。
   2. 網頁內建模型沒把握（或這台裝置跑不動）時，用雲端語意的結果（Cloudflare Workers AI 的 bge-m3，不使用 Claude）：
      0.93 以上又通過檢查（團體類型、問的件數、比較句、正反動作）就直接回答；否則列出意思最接近、團體類型相同的幾題（0.82 以上）讓民眾點選。
      雲端查詢和網頁模型同時送出；網頁模型還在第一次下載時，雲端有把握的答案先用。
   3. 原本規則已經直接回答、但問題是民眾自己打的（不是人工核對過的說法）時，也用雲端複查一次：
      通過同一套檢查就改用那一題的答案（見下方 recheck）；雲端沒開或連不上時改用網頁內建模型複查（門檻更高）。
   雲端端點寫在 index.html 的 <meta name="semantic-endpoint">；留空就只用網頁內建模型。
   測試開關：網址加 ?sem=1 強制啟用雲端、?sem=0 停用雲端；?bsem=0 停用網頁內建模型（只影響這次瀏覽）。 */
(function () {
  'use strict';
  const MIN = 0.93, MENU_MIN = 0.82;
  /* 第 2 版雲端（2026-12-13）：每題多了精排分數 r（bge-reranker-base，0～1）。
     精排很會分辨「跟問題無關」（例如問政治活動卻列出投資公司，r 只有 0.19），但同一主題裡分不出細節（問總幹事領錢也給理事長領錢 1.0），
     所以只拿來：1. 直接回答前多一道關（s 夠高時 r 也要 0.9 以上；s 0.90～0.93 時要 r 0.99 以上，且仍須通過全部把關）；
     2. 選單只列 r 0.5 以上的題目，並把 s 0.78 以上、r 0.95 以上的題目也列進來。 */
  const RR_OK = 0.9, RR_HI = 0.99, NEAR = 0.9, RR_MENU = 0.5, MENU_RR_MIN = 0.78, MENU_RR_HI = 0.95;
  const hasR = t => typeof t.r === 'number';
  const meta = document.querySelector('meta[name="semantic-endpoint"]');
  const qs = new URLSearchParams(location.search);
  let base = (meta && meta.content || '').replace(/\/+$/, '');
  if (qs.get('sem') === '0') base = '';
  if (!base && qs.get('sem') === '1') base = 'https://pingtung-semantic.t8661360.workers.dev';
  /* 自動化瀏覽器（全站檢查、巡檢排程）不查雲端，只用網頁內建模型：自動檢查一次幾千題，會把雲端的免費額度用光，
     也會讓檢查結果跟著雲端狀態變動。網址加 ?sem=1 仍可強制測試。 */
  if (typeof navigator !== 'undefined' && navigator.webdriver && qs.get('sem') !== '1') base = '';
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
  // 問法焦點：問「在哪裡／找誰／哪個單位」的不能配到問「怎麼做／可不可以」的題目（同一主題、不同問點），反過來也一樣
  const LOCUS = /哪裡|哪兒|何處|在哪|去哪|到哪|放哪|貼哪|寄哪|寄到哪|送到哪|哪個地方|哪個單位|哪個機關|哪一個單位|哪個科|哪一科|哪個處|誰|歸.{0,8}管/;
  // 問的是自己協會裡的事，還是跨到別的團體：「監事可以兼總幹事嗎」（不可以）不能換成「監事可以同時兼別的協會的總幹事嗎」（可以）
  const ELSEWHERE = /(?:別的?|其他的?|其它的?|另(?:外)?(?:一|的)?(?:個|家|間)?|兩(?:個|家|間)|隔壁的?|不同的?|別人的?)(?:的)?(?:協會|團體|社團|公會|合作社|社區|單位|縣市|鄉鎮)/;
  const guard = (q, c) => COMPARE.test(q) === COMPARE.test(c) && POLAR.every(re => re.test(q) === re.test(c)) && LOCUS.test(q) === LOCUS.test(c) && ELSEWHERE.test(q) === ELSEWHERE.test(c);
  function pick(q, top, skipSelf) { // skipSelf：畫面還是選單時，跳過題庫裡一模一樣的那一題（它沒有直接的答案），看第二接近的
    const lu = LU();
    for (const t of top || []) {
      if (!t || typeof t.q !== 'string' || !(t.s >= NEAR)) break; // 依相似度排序，低於門檻後面也不用看
      if (t.q === q) { if (skipSelf) continue; return null; } // 本來就是題庫原題，原本答案已經是它
      if (t.s < MIN && !(hasR(t) && t.r >= RR_HI)) continue;
      if (hasR(t) && t.r < RR_OK) continue;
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
    try { const r = await bs.decide(raw, true); window.__bsemLast = { q: raw, top: r.top, pick: r.hit ? r.hit.q : '' }; return r.hit; } catch (e) { return null; }
  }
  // 送出雲端查詢（和網頁內建模型同時進行，省下排隊等待的時間）；回傳 { j, hit } 或 null
  function cloudStart(raw) {
    if (!base) return null;
    if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return null; // 含電話、身分證等個資的問句不送出
    return search(raw).then(j => {
      const lu = LU();
      const hit = j && j.ok ? (pick(raw, j.top) || (lu ? learnedHit(raw, j, lu) : null)) : null;
      window.__semLast = { q: raw, top: j && j.top, pick: hit ? hit.q : '' };
      return j && j.ok ? { j, hit, next: hit || pick(raw, j.top, true) } : null; // next：畫面是選單時用
    });
  }
  function menuOf(raw, j, lu) {
    return (j.top || []).filter(t => t && t.q !== raw && (!hasR(t) || t.r >= RR_MENU) &&
      (t.s >= MENU_MIN || (hasR(t) && t.s >= MENU_RR_MIN && t.r >= MENU_RR_HI)) &&
      (!lu.sameType || lu.sameType(raw, t.q))).map(t => t.q).slice(0, 5);
  }
  /* 民眾點選學到的對應：同一個問法有 3 個以上不同民眾點了同一題（雲端已過濾不一致的），團體類型也一致，就直接用那一題 */
  function learnedHit(raw, j, lu) {
    const l = j && j.learned;
    if (!l || typeof l.q !== 'string' || l.q === raw) return null;
    if (lu.sameType && !lu.sameType(raw, l.q)) return null;
    return guard(raw, l.q) ? { q: l.q, s: 1, learned: true } : null;
  }
  /* 題庫找不到夠接近的題目時，列出雲端找到最相關的法條（只用站內已收錄的逐條白話說明，不自己寫內容），
     標題明說「找不到直接的答案」，避免被當成正式答覆；走動的小屏可以走過去說明每一條 */
  const ST_MIN = 0.7; // 實測：相關的法條多在 0.72 以上，無關的在 0.6 左右
  function statuteFallback(raw, j) {
    const list = (j.statutes || []).filter(x => x && x.k && x.s >= ST_MIN).slice(0, 3);
    if (!list.length || !stillMenu(raw)) return;
    const src = k => { try { const r = typeof articleRows === 'function' ? articleRows(k).find(x => x.cat === '逐條法規白話導讀') : null; return r && r.source || ''; } catch (e) { return ''; } };
    const items = list.map(x => ({ title: x.k, source: src(x.k), t: x.t })).filter(x => x.source);
    if (!items.length) return;
    renderAnswer(raw, { direct: true, category: '相關法條', title: '小屏找不到直接的答案，這幾條法規可能和您的問題有關',
      summary: '小屏的題庫裡沒有和您的問題完全對應的答案，下面是意思最接近的法條，先給您參考：\n\n' + items.map(x => '• ' + x.title + '：' + x.t).join('\n') +
        '\n\n這些只是輔助說明，不一定適用您的情況。實際怎麼辦理，請電洽承辦人員確認，或換個說法再問小屏一次。',
      statutes: items.map(x => ({ title: x.title, source: x.source })), steps: [], docs: [], laws: [], notes: [], related: [],
      actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], questionState: { focus: 'semantic-statutes' }, guarded: true, semantic: true });
  }
  let lastMenu = null;
  /* 2026-12-23：雲端連不上（或額度用完）時，網頁內建模型已經算過一次相似度，至少把意思最接近的幾題列出來，
     不要只剩一句「難倒小屏」。只處理有提到團體會務的問句；自動檢查時不啟用，檢查結果才不會因為模型有沒有載入而變動 */
  const L_MIN = 0.72, L_ORG = /協會|公會|工會|團體|社團|社區|合作社|社員|理事|監事|會員|大會|章程|會費|志工|補助|縣府|立案|總幹事|圖記|勸募|募款|改選|會址/;
  const localOn = !(typeof navigator !== 'undefined' && navigator.webdriver && qs.get('lmenu') !== '1');
  /* 每一種找法都沒有結果、畫面還是「難倒小屏」時的最後一步：「協會可以○○嗎」照會務輔導辦法第20條說明怎麼判斷（gap-answers-2.js 的 generic） */
  function lastResort(raw) {
    const g = window.GapAnswers2 && window.GapAnswers2.generic ? window.GapAnswers2.generic(raw) : null;
    if (!g || current !== raw || !/難倒小屏/.test(titleNow())) return false;
    renderAnswer(raw, Object.assign({}, g, { semantic: true }));
    return true;
  }
  function localMenu(raw, lu) {
    const last = window.__bsemLast;
    if (lastResort(raw)) return;
    if (!localOn || !last || last.q !== raw || !L_ORG.test(raw) || !/難倒小屏/.test(titleNow())) return;
    const rel = (last.top || []).filter(t => t && t.q !== raw && t.s >= L_MIN && (!lu.sameType || lu.sameType(raw, t.q))).map(t => t.q).slice(0, 4);
    if (rel.length < 2) return;
    renderAnswer(raw, { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
      summary: '小屏沒有把握聽懂您的問題，怕直接回答會答錯。下面是意思最接近的幾題，請點選最像的；都不是的話，請換個說法再問一次，或打縣府總機 08-7320415 問承辦人員。',
      related: rel, steps: [], docs: [], laws: [], notes: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], questionState: { focus: 'semantic-menu' }, guarded: true, semantic: true });
  }
  function cloud(raw, lu, res) {
    if (!res) return localMenu(raw, lu);
    res.then(r => {
      if (lu.busy() || !stillMenu(raw)) return; // 等待期間畫面已經換成別的答案
      if (!r) return localMenu(raw, lu);          // 雲端沒有回應
      const { j } = r, hit = r.hit || r.next;
      if (hit) return lu.rescue(raw, hit.q, undefined, () => stillMenu(raw));
      const rel = menuOf(raw, j, lu);
      if (rel.length < 2) return lastResort(raw) || statuteFallback(raw, j); // 題目不夠列選單：改列最相關的法條
      lastMenu = { raw, items: rel };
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
  const asked = () => window.Dialogue && window.Dialogue.typedText ? window.Dialogue.typedText(typed) : typed; // 接著上一題的句子，用還原後的完整問句比對
  document.addEventListener('submit', e => {
    if (!e.target || e.target.id !== 'askform') return;
    const i = document.getElementById('q'); typed = i ? String(i.value || '').trim() : '';
  }, true);
  const titleNow = () => ((document.querySelector('#board .atitle') || {}).textContent || '');
  /* 網頁內建模型的複查（2026-12-14）：雲端沒開、額度用完或連不上時，改用民眾瀏覽器裡的模型複查規則已直接給的答案。
     門檻比列選單時的救援高（0.90），同樣要通過團體類型、詞語把關，而且要「反過來也對得上」：題庫那題多出來的重點詞，
     民眾的問句裡也要有意思相近的詞（例如「沒繳會費算不算會員」不能換成「欠會費的會員可以不算進開會人數嗎」）。
     雲端有回應但沒找到把握的題目時，尊重雲端的判斷，不再用網頁模型改答。
     實測（雲端關閉、網頁模型開）：換說法 109 題 77→80、90 題 86→87、40 題 40 不變；全站 5,035 題沒有把原本對的改錯。 */
  const RECHECK_MIN = 0.9;
  function browserRecheck(raw) {
    const bs = BSM();
    if (!bs || bs.failed() || !bs.ready()) return Promise.resolve(null);
    return bs.decide(raw).then(async r => {
      window.__bsemLast = { q: raw, top: r.top, pick: r.hit ? r.hit.q : '', recheck: true };
      const h = r.hit;
      if (!h || !(h.s >= RECHECK_MIN)) return null;
      if (typeof bs.embed !== 'function') return null;
      const w = await bs.wordCheck(h.q, raw, bs.embed);
      return w.ok ? h : null;
    }).catch(() => null);
  }
  function recheck(raw, q, a, title, lu) {
    if (raw !== asked() || /^您問了兩件事/.test(title)) return;
    if (window.Dialogue && window.Dialogue.sure && window.Dialogue.sure()) return; // 接著上一題、已經逐一核對過答案的說法，不再用相似度換掉
    if (window.__p1Display && window.__p1Display.canon === q) return; // 已換成人工核對過的標準問句
    const bs = BSM();
    if (!base && !(bs && bs.ready())) return;
    tried.add(raw);
    // 民眾還沒問別題、畫面仍是原本答案（換句重問的中途可能短暫出現選單，最後由 settle 決定）
    const same = () => current === raw && (titleNow() === title || MENU.test(titleNow()));
    /* 1222：原本已經有直接答案時，題庫那題不能多問別件事。
       「理事長可以連任幾次」的答案本來是對的，換成「理事長任期幾年可以連任幾次」反而先講任期四年 */
    const ASKS = /幾年|幾歲|幾天|幾日|幾個月|多久|何時|什麼時候|幾次|幾屆|幾人|幾個人|幾位|多少錢|多少|哪裡|誰|怎麼|如何|什麼|為什麼/g;
    const more = canon => { const own = new Set(raw.match(ASKS) || []); return new Set((canon.match(ASKS) || []).filter(x => !own.has(x))).size > 0 && (canon.match(ASKS) || []).length > (raw.match(ASKS) || []).length; };
    /* 1222：題庫那題多說了「忘了、漏了、逾期、被…」這種情況，或民眾問「怎麼」、題庫那題只問「可不可以」，都不是同一件事：
       「志工保險要怎麼辦」不能換成「忘了幫志工辦保險怎麼辦」，「章程要怎麼修改」不能換成「章程可以修改嗎」 */
    const STATE = /忘|漏|逾期|過期|超過|遲|來不及|弄丟|遺失|不見|被/, HOW = /怎麼|如何|怎樣|流程|步驟|程序/;
    /* 巡檢 2026-12-25：「理事長的兒子可以當總幹事嗎」（現任：不可以）不能換成「前任理事長的兒子可以繼續當總幹事嗎」（前任：可以），
       前任、卸任、上一任這類時間身分，兩句要一致 */
    const PAST = /前任|卸任|上一任|上屆|舊任|已退休|退休的/;
    /* 巡檢 2026-12-26：「會址設在理事長家裡可以收租金嗎」問的是租金，不能換成「會址設在理事長家要附租約嗎」 */
    const RENT = /租金|房租|付租(?!約)|收租(?!約)/;
    /* 巡檢 2026-12-31：「合作社社員代表大會是什麼」（代表制）不能換成「合作社社員大會怎麼表決」（全體社員開會），
       社員代表、會員代表這類代表制，兩句要一致 */
    const REP = /(?:社員|會員)代表|代表大會|代表制/;
    const other = canon => (REP.test(canon) !== REP.test(raw)) || (RENT.test(canon) !== RENT.test(raw)) || (PAST.test(canon) !== PAST.test(raw)) || (STATE.test(canon) && !STATE.test(raw)) || (HOW.test(raw) && !HOW.test(canon) && /可以|能不能|能|行/.test(canon) && !/可以|能不能|行不行/.test(raw));
    const apply = canon => {
      if (lu.busy() || !same() || more(canon) || other(canon)) return;
      pending = { raw, canon, q, a, title };
      lu.rescue(raw, canon, undefined, same);
      setTimeout(() => { if (pending && pending.raw === raw) pending = null; }, 9000);
    };
    const local = () => browserRecheck(raw).then(h => { if (h) apply(h.q); });
    const res = cloudStart(raw);
    if (!res) return void local();
    res.then(r => { if (r && r.hit) apply(r.hit.q); else if (!r) local(); });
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
      // 2026-12-22：民眾自己打的題目由 Claude 統一看過（answer-check.js）；Claude 沒回應時會呼叫 takeOver 交回這裡
      const ac = window.AnswerCheck; if (ac && ac.takes && ac.takes(raw, a, title.trim())) return out;
      start(raw, q, a, title, lu);
    } catch (e) {}
    return out;
  };
  function start(raw, q, a, title, lu) {
    if (a && a.questionState && a.questionState.focus === 'keyword-menu') return; // 只打了一個詞（「社區發展協會」「改選」）：選單就是對的回應，不要自己挑一題
    if (!MENU.test(title)) { if (!(a && a.semantic)) recheck(raw, q, a, title, lu); return; }
    tried.add(raw);
    const res = cloudStart(raw);
    const bs = BSM();
    // 網頁模型還在第一次下載時，雲端若先有把握的答案就先用，不讓民眾多等
    if (res && !(bs && bs.ready())) res.then(r => { const h = r && (r.hit || r.next); if (h && !lu.busy() && stillMenu(raw)) lu.rescue(raw, h.q, undefined, () => stillMenu(raw)); });
    browserHit(raw).then(hit => {
      if (hit) { if (!lu.busy() && stillMenu(raw)) lu.rescue(raw, hit.q, undefined, () => stillMenu(raw)); return; }
      if (stillMenu(raw)) cloud(raw, lu, res);
    });
  }
  function takeOver(raw, q, a, title) { const lu = LU(); if (lu && !lu.busy() && !tried.has(raw)) start(raw, q, a, title, lu); }
  /* 暖機：民眾第一次點提問框時，先用固定字詞（不含民眾輸入）查一次，讓雲端先把題庫索引載入記憶體，
     真正提問時不用再等索引載入（冷啟動約 1 秒）。每次開網頁最多一次。 */
  let warmed = false;
  document.addEventListener('focusin', e => {
    if (warmed || !base || !e.target || e.target.id !== 'q') return;
    warmed = true;
    fetch(base + '/search?q=' + encodeURIComponent('協會')).catch(() => {});
  }, { passive: true });
  /* 民眾在語意選單點了哪一題：匿名送給雲端記錄（含個資的問句不送），累積到 3 個以上不同民眾點同一題，下次同樣問法就直接回答 */
  document.addEventListener('click', e => {
    const b = e.target && e.target.closest && e.target.closest('#board .qbtn[data-q]');
    if (!b || !base || !lastMenu) return;
    const pickQ = b.getAttribute('data-q');
    if (!lastMenu.items.includes(pickQ) || !/^您是不是要問以下相關的問題？$/.test(titleNow())) return;
    if (typeof scrubPII === 'function' && scrubPII(lastMenu.raw) !== lastMenu.raw) return;
    try { fetch(base + '/click', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ q: lastMenu.raw, pick: pickQ }), keepalive: true }).catch(() => {}); } catch (err) {}
    lastMenu = null;
  }, true);
  window.SemanticUnderstand = { takeOver, search, pick, guard, multiPart, menuOf, learnedHit, statuteFallback, MIN, MENU_MIN };
})();
