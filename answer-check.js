/* 答案顯示前，先請 Claude 看過「民眾問的」和「小屏準備回答的」（2026-12-13 起；2026-12-22 改成一題只問一次）
   民眾自己打字的每一題（題庫裡一字不差的題目除外），小屏先用站內規則找好答案、暫時不顯示，
   再把「問題＋答案標題＋摘要開頭」送到雲端 /check。Claude 看得到整份題庫，一次做兩件事：理解問題、判斷答案有沒有對題。
   - 對題：直接顯示。
   - 不對題，但題庫有同一件事的題目：改用那一題已核對的答案，畫面註明「小屏把您的問題理解成…」。
   - 不對題，題庫也沒有：列出意思最接近的題目，同時請 Claude 依法條原文擬答（ai-first.js，通過查核才顯示），並回報成待補的題目。
   - 站內本來就沒有找到答案（難倒小屏、選單）：一樣送去問，請 Claude 從題庫挑出民眾真正想問的那一題。
   2026-12-22 以前是「先請 Claude 理解一次、答案再請 Claude 核對一次」，一題要等 10 秒以上，而且理解那一次每分鐘只能用 5 次，
   連續問兩三題就停用；合併後等待時間約一半，連續追問也不會斷，費用也比較少。
   Claude 沒設定、逾時、額度用完或出錯：改問語意 Worker 的 /check（Cloudflare Workers AI）；再不行就照原本答案顯示，選單和難倒小屏則交回 semantic-understand.js 處理。
   模型只回判定和題庫原題，不產生答案文字；網頁也只採用題庫裡已有的題目。
   開關：index.html 的 <meta name="answer-check" content="on">；測試：網址加 ?chk=1 強制啟用、?chk=0 停用（只影響這次瀏覽）。 */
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
  const DG = () => window.Dialogue;
  const AF = () => window.AiFirst;
  // 這幾種畫面本來就在請民眾確認，不送出檢查
  const SKIP = /^您問了兩件事|想先確認您問的是哪一件事/;
  // 站內沒有直接答案的畫面：請 Claude 從題庫找民眾真正想問的那一題
  const MISS = /^您是不是要問以下相關的問題？$|難倒小屏|^小屏找不到直接的答案/;
  const NOANS = '（站內還沒有找到答案）';
  const FIXED = '抱歉，這個問題難倒小屏了，小屏暫時無法回答喔！建議您先電洽承辦人員詢問～';
  // 標題雖然是「難倒小屏」，內文卻寫明「法規查得到什麼、查不到什麼」的答案（逐題人工寫的）：取出那段說明
  const explained = a => { const t = String(a && a.summary || ''); if (!t.startsWith(FIXED)) return ''; const x = t.slice(FIXED.length).trim(); return x.replace(/(?:請洽|請電洽|可電洽)?[^。]{0,16}縣府總機[^。]*。?$/, '').length >= 30 ? x : ''; };
  const board = () => document.querySelector('#board');
  const titleNow = () => ((board() && board().querySelector('.atitle')) || {}).textContent || '';
  /* flow：這一題目前走到哪一步。check＝正在問雲端；rescue＝已改用題庫另一題重新回答，等新答案出來。
     同一句 12 秒內不重複起頭（避免換題重答時又從頭檢查一次）；過了之後民眾再問同一句，會再檢查一次（3 天內有快取，不耗額度）。 */
  let flow = null;
  let typed = '', typedAt = 0, current = '', waiting = null, held = '';
  document.addEventListener('submit', e => {
    if (!e.target || e.target.id !== 'askform') return;
    const i = document.getElementById('q'); typed = i ? String(i.value || '').trim() : ''; typedAt = Date.now(); held = '';
  }, true);
  // 接著上一題的省略句，對話層已還原成完整問句，檢查時用還原後的句子
  const asked = () => { const d = DG(); return d && d.typedText ? d.typedText(typed) : typed; };
  const st = document.createElement('style');
  st.textContent = '#board.ac-wait>:not(.qline):not(.ac-note){display:none!important}#board .ac-note{display:flex;align-items:center;gap:10px;margin:14px 0;color:var(--muted,#6b6b6b);font-size:1em;line-height:1.7}#board .ac-note::before{content:"";flex:none;width:16px;height:16px;border-radius:50%;border:3px solid var(--soft,#eee);border-top-color:var(--primary,#c2531a);animation:acspin 1s linear infinite}@keyframes acspin{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){#board .ac-note::before{animation:none}}';
  document.head.appendChild(st);

  // 同一句問題、同一個答案，3 天內不重問雲端（省額度、也讓同一位民眾再問時不用再等）
  const KEY = 'answer-check:v3';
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
  // 對話中的句子連同前面問過的話一起送：Claude 才看得懂「多久會下來」「可以叫我兒子去嗎」。Worker 的 cq 上限 200 字
  const ctxFor = raw => { const d = DG(), c = d && d.context ? d.context(raw) : null; return c && c.before ? c : null; };
  // 省略句（「哪幾張」）另外附上小屏還原後的句子，Claude 才知道這個答案是在回答什麼
  const withContext = (raw, c) => {
    if (!c) return raw;
    const s = '（前面問過「' + c.before + '」；下面這句可能是接著問，也可能是另一件事）' + c.say, h = c.as ? '（小屏把它理解成「' + c.as + '」）' : '';
    return s.length + h.length <= 195 ? s + h : s;
  };
  function ask(raw, title, summary, c, fresh) {
    const say = withContext(raw, c), hit = fresh ? null : cacheGet(say, title);
    if (hit) return Promise.resolve(hit);
    const body = JSON.stringify({ q: raw, t: title, s: String(summary || '').slice(0, 300) });
    const cbody = JSON.stringify({ cq: say, t: title, s: String(summary || '').slice(0, 300) }); // 給 Claude /check（舊版 Worker 不認得 cq，不會誤開 Issue）
    const viaClaude = claudeBase ? post(claudeBase + '/check', cbody, CLAUDE_WAIT_MS, 'application/json') : Promise.resolve(null);
    return viaClaude.then(r => r || post(base + '/check', body, WAIT_MS, 'text/plain;charset=UTF-8'))
      .then(r => { if (r) cachePut(say, title, r); return r; });
  }
  function release() { const b = board(); if (b) { b.classList.remove('ac-wait'); const n = b.querySelector('.ac-note'); if (n) n.remove(); } waiting = null; }
  function hold(raw, title, miss) {
    const b = board(); if (!b) return false;
    b.classList.add('ac-wait');
    const n = document.createElement('div'); n.className = 'ac-note';
    n.textContent = miss ? '小屏正在請 Claude 看懂您的問題，再到題庫裡找…' : '小屏找到答案了，正在請 Claude 核對有沒有對到您的問題…';
    const ql = b.querySelector('.qline'); if (ql && ql.nextSibling) b.insertBefore(n, ql.nextSibling); else b.appendChild(n);
    waiting = { raw, title };
    return true;
  }
  const nq = s => String(s || '').replace(/[\s，。、？！?!,.「」『』（）()：:；;～~]/g, '');
  /* 換過去的題目，團體類型要和民眾問的相容：
     問合作社、公會、工會的，不能換成沒寫明的（那是一般協會的規定）；問一般協會的，不能換成合作社、公會、社區發展協會專屬的題目。
     社區發展協會的會務適用人民團體法，可以換成一般協會的題目。 */
  function typeOk(raw, pick, lu) {
    const C = window.DialogueCore;
    if (!C || !C.groupsIn) return typeof lu.sameType !== 'function' || lu.sameType(raw, pick);
    let a = C.groupsIn(raw), loose = false; const b = C.groupsIn(pick);
    if (!a.length) { const c = ctxFor(raw); if (c) { a = C.groupsIn(c.before); loose = !c.follow; } } // 沒講團體類型時，看前面在講哪一種；不是接著問的句子，一般協會或前面那種團體的題目都可以
    const sp = ['合作社', '公會', '工會', '社區發展協會'];
    if (b.some(x => sp.includes(x) && !a.includes(x))) return false;
    return loose || !a.some(x => sp.includes(x) && x !== '社區發展協會' && !b.includes(x));
  }
  /* 雲端挑的題目：
     - Workers AI（備援）挑的，團體類型、比較句、正反方向的動作（聘／解聘、買／賣…）都要一致，否則改列選單。
     - Claude 挑的，只看團體類型；但它是從五千多題裡回報編號，實測偶爾會報錯號（問「沒繳會費能不能投票」卻報成「買東西要不要入財產帳」），
       所以還要和民眾的問句、或它自己挑的相近題有關聯，或語意查詢也找到它；不然就看它挑的相近題第一名。 */
  /* 題庫裡有些題目寫著別人的人數和日期（「會員80人出席45人，算不算過半」「3月20日開大會…」）。
     民眾講的數字不一樣，換過去就會看到別人的算式，不能換。（2026-12-22 實測：「大會到了40個人，其中25張是委託書」被換成「會員80人…」） */
  const NUM = /\d+(?=\s*(?:個人|人|位|名|票|張|份|萬|元|個會員|個理事|個監事))/g, DAY = /\d{1,2}月\d{1,2}[日號]/g;
  const digits = t => { const z = String(t || '').normalize('NFKC'), F = window.DialogueCore && window.DialogueCore.cn; return typeof F === 'function' ? F(z) : z.replace(/[一二兩三四五六七八九]?十[一二三四五六七八九]?(?=(?:個人|人|位|名|票|張|份|萬|元|月|日|號))/g, m => { const c = '零一二三四五六七八九', v = x => x === '兩' ? 2 : c.indexOf(x), i = m.indexOf('十'); return String((i ? v(m[0]) : 1) * 10 + (i < m.length - 1 ? v(m[m.length - 1]) : 0)); }).replace(/[一二兩三四五六七八九](?=(?:個人|人|位|名|票|張|份|萬|元|月|日|號))/g, m => String(m === '兩' ? 2 : '零一二三四五六七八九'.indexOf(m))); };
  function otherCase(raw, pick) {
    const r = digits(raw), p = digits(pick), n = [...new Set(p.match(NUM) || [])], d = p.match(DAY) || [];
    return d.some(x => !r.includes(x)) || (n.length >= 2 && n.some(x => !(r.match(NUM) || []).includes(x)));
  }
  // 題庫裡問的是某一種人（村長、議員、公務員…），民眾沒提到這種人：不是同一題（「理事長一定要住在那個村嗎」≠「村長可以當理事長嗎」）
  const WHO = ['村長|里長|鄰長', '議員|民代|立委|代表會', '公務員|公務人員', '老師|教師|校長', '外國人|外籍|新住民', '未成年|未滿', '太太|先生|配偶|夫妻|老婆|老公', '兒子|女兒|小孩|子女', '律師|會計師|代書', '醫師|護理師|藥師'].map(x => new RegExp(x));
  const otherWho = (raw, pick) => WHO.some(r => r.test(pick) && !r.test(raw));
  function pickFits(raw, pick, lu, by) {
    if (!typeOk(raw, pick, lu) || otherCase(raw, pick) || (by !== 'claude' && otherWho(raw, pick))) return false;
    if (by === 'claude') return true;
    const su = SU();
    if (typeof lu.sameType === 'function' && !lu.sameType(raw, pick)) return false;
    return !(su && typeof su.guard === 'function' && !su.guard(raw, pick));
  }
  function choose(raw, r, lu, sem, ctx) {
    // 字詞的權重要先建好（常見詞不算數）；開網頁後問的第一題還沒建過，沒建的話「會員、可以」這種字也會被當成有關聯
    try { if (typeof lu.ensure === 'function' && typeof window.keywordQuestions === 'function') lu.ensure(window.keywordQuestions()); } catch (e) {}
    const like = (x, y) => typeof lu.likeness === 'function' ? lu.likeness(x, y) : 1;
    const near = (r.top || []).map(t => t && t.q || t).filter(x => typeof x === 'string'), semTop = ((sem && sem.top) || []).filter(t => t && t.s >= 0.72).map(t => t.q);
    // 對話中的短句（「可以叫我兒子去嗎」）和題庫的字面幾乎沒有重疊：連同前文比，門檻放低；或和相近題是同一則答案，也算有關聯
    const d = DG(), title = q => { try { return d && d.dry ? d.dry(q) : ''; } catch (e) { return ''; } }, sameAns = (x, y) => { const t = title(x); return !!t && t === title(y); };
    // 挑到的題目只和更早那一句有關、和這一句還有上一句都無關：是把前面聊過的事又拿出來答（「那要怎麼寫在章程」挑成兩題前的「外縣市的人可以當發起人嗎」）
    const parts = ctx ? ctx.before.split('；') : [], older = parts.length > 1 ? parts[0] : '', recent = ctx ? parts[parts.length - 1] + ctx.say + (ctx.as || '') : '';
    const stale = x => !!older && like(older, x) >= 0.25 && like(recent, x) < 0.1 && like(raw, x) < 0.1;
    // 只有省略句（「可以叫我兒子去嗎」）才連同上一句比對；完整的句子要和它自己有關，不能因為前面那句也有「會員大會可以」就算數
    // （2026-12-22 實測：「協會要換理事長怎麼辦」報錯題號成「會員大會可以抽菸嗎」，靠前文矇混過關）
    const full = ctx && (ctx.follow || nq(ctx.say).length <= 9) ? recent : '';
    const related = x => !stale(x) && (like(raw, x) >= 0.12 || (full && like(full, x) >= 0.05) || semTop.includes(x) || near.includes(x) || near.some(y => like(y, x) >= 0.15 || like(x, y) >= 0.15 || sameAns(x, y)));
    if (r.pick && pickFits(raw, r.pick, lu, r.by) && (r.by !== 'claude' || related(r.pick))) return r.pick;
    if (r.by === 'claude' && r.pick) return near.find(x => !stale(x) && pickFits(raw, x, lu, r.by) && (like(raw, x) >= 0.1 || semTop.includes(x))) || '';
    return '';
  }
  /* 民眾問監事會、現在的答案講的也是監事會同一件事，換過去的那一題卻是講會員大會的：不換，照原答案顯示。
     （2026-12-22 實測：「監事會的紀錄要給縣府嗎」原本答對，Claude 挑了沒寫哪一種會議的「會議記錄要交給縣府嗎」，答案變成會員大會紀錄 30 日內報備查） */
  const BODY = /會員代表大會|社員代表大會|會員大會|社員大會|大會|理監事(?:聯席)?會議?|理事會議?|監事會議?/g;
  const bodiesOf = t => { const o = new Set(); for (const m of String(t || '').match(BODY) || []) { if (/大會/.test(m)) o.add('大會'); else { if (/理/.test(m)) o.add('理事會'); if (/監/.test(m)) o.add('監事會'); } } return o; };
  const meets = (a, b) => [...a].some(x => b.has(x));
  const answerOf = pick => { const d = DG(); let t = ''; try { t = d && d.dry ? d.dry(pick) : ''; } catch (e) {} return t || pick; };
  function otherBody(raw, title, title2) {
    const r = bodiesOf(raw), t = bodiesOf(title), p = bodiesOf(title2);
    if (!r.size || !p.size || !meets(r, t) || meets(r, p)) return false;
    const w = nq(raw.replace(BODY, '')), y = nq(title.replace(BODY, '')); // 會議以外的字也要對得上（紀錄、通知、人數…），才算現在的答案講的是同一件事
    for (let i = 0; i + 2 <= w.length; i++) if (/[一-鿿]{2}/.test(w.slice(i, i + 2)) && y.includes(w.slice(i, i + 2))) return true;
    return false;
  }
  /* 2026-12-23：Claude 說題庫裡沒有一模一樣的題目，可是它列出來最相近的那幾題，小屏的答案就是畫面上這一則——那就是站內最接近的規定。
     以前會整則拿掉、只剩選單（實測「社區發展協會的理事長可以領車馬費嗎」原本答對，卻變成選單）；改成留著，開頭說清楚沒有十足把握，相近的題目列在下面。 */
  const NEAREST = '小屏沒有十足把握這就是您要問的，先給您最接近的規定；不是的話，請點下面相近的問題，或換個說法再問一次。';
  const closest = (a, title, r) => !!(a && r && r.verdict === 'none' && r.by === 'claude' && !a.unanswered) && (r.top || []).slice(0, 4).some(t => { const q = t && t.q || t; return typeof q === 'string' && nq(answerOf(q)) === nq(title); });
  function menuList(raw, top, lu) {
    const su = SU(), t = (top || []).map(x => typeof x === 'string' ? { q: x, s: 1 } : x);
    return (su && typeof su.menuOf === 'function' ? su.menuOf(raw, { top: t }, { ...lu, sameType: (a, b) => typeOk(a, b, lu) }) : t.map(x => x.q)).slice(0, 5);
  }
  // 「無法回答」的回報先留著：Claude 在題庫找到同一題就不用回報，找不到才送出
  const defer = q => { if (!claudeBase || !typed || Date.now() - typedAt > 15000) return false; held = q; return true; };
  const report = q => { held = ''; try { if (typeof reportUnanswered === 'function') reportUnanswered(q, true); } catch (e) {} };
  // 題庫沒有同一件事：先列最接近的題目，再請 Claude 依法條原文擬答（通過查核才會出現）
  /* 沒有同一件事的題目時，至少列出相近的題目，不要只說「難倒小屏」：
     Claude 自己列的相近題優先；不到三題時，用語意查詢補上（相似度 0.72 以上、重排分數 0.98 以上，團體類型一致）。
     問句完全沒提到團體會務的（機車被偷、報所得稅）不補，避免列出不相干的題目 */
  const ORG = /協會|公會|工會|團體|社團|社區|合作社|社員|理事|監事|會員|大會|章程|會費|志工|補助|縣府|立案|總幹事|圖記|勸募|募款|改選|會址/;
  function noAnswer(raw, top, lu, already, sem, keep) {
    const rel = menuList(raw, top, lu);
    if (rel.length < 3 && ORG.test(raw)) for (const t of (sem && sem.top) || []) { if (rel.length >= 4) break; if (t && t.q && t.q !== raw && t.s >= 0.72 && t.r >= 0.98 && !rel.includes(t.q) && typeOk(raw, t.q, lu)) rel.push(t.q); }
    /* 「協會可以○○嗎」：題庫沒有、法規也沒有特別寫的，照會務輔導辦法第20條說明怎麼判斷，相近的題目列在下面；不用再請 Claude 另外擬答 */
    const g = !keep && window.GapAnswers2 && window.GapAnswers2.generic ? window.GapAnswers2.generic(raw) : null;
    if (g) { held = ''; renderAnswer(raw, Object.assign({}, g, { related: rel, guarded: true, semantic: true })); return; }
    if (keep) renderAnswer(raw, Object.assign({}, keep, { related: rel, guarded: true, semantic: true })); // 說明留著，相近的題目列在下面
    else if (rel.length >= 2) {
      renderAnswer(raw, { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
        summary: '站內還沒有和您的問題完全一樣的題目，怕答錯所以先不直接回答。下面是意思最接近的幾題，請點選最接近您想問的；都不是的話，可以把情況講具體一點再問一次，或電洽承辦人員。',
        related: rel, steps: [], docs: [], laws: [], notes: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], questionState: { focus: 'answer-check-menu' }, guarded: true, semantic: true });
    } else if (!already) {
      renderAnswer(raw, { category: '其他', title: '抱歉，這個問題難倒小屏了', summary: FIXED + '縣府總機 08-7320415 轉社會處承辦人',
        notes: [], steps: [], docs: [], laws: [], related: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }, { label: '回到常見問題', view: 'home', sub: '' }],
        unanswered: true, guarded: true, semantic: true });
    }
    report(raw);
    const af = AF(); if (af && af.answer) af.answer(raw);
  }
  const prev = renderAnswer;
  const shownSummary = (a, title) => String(a && a.title || '').trim() === title ? String(a.summary || '') : ((board() && board().querySelector('.summary')) || {}).textContent || '';
  /* 這個畫面要不要先送雲端看過：'answer'＝有答案、'miss'＝站內沒有直接答案、''＝不用 */
  function takes(raw, a, title) {
    if (!a || a.semantic || a.dialogue || a.topicGuard || a.subjectGuard || !raw || raw !== asked()) return '';
    const miss = MISS.test(title);
    if (miss && /可能是[^。]{2,24}也可能是|兩種(?:做法|情形|情況|意思)/.test(shownSummary(a, title))) return ''; // 刻意請民眾選的（「換理事長」可能是改選，也可能是任期中換人）：選單就是正確的回應
    // guarded 是「不用再經過站內把關層」的意思，八十幾個規則檔的答案都有標；只有選單才不用送。民眾打的問題，規則答案一樣請 Claude 看過
    if (a.guarded && !miss && (a.category === '請選擇問題' || (a.questionState && /menu|clarify|compound/.test(a.questionState.focus || '')))) return '';
    if (a.unanswered && !miss) return '';
    if (/^(?:group-service|me-|not-our-business)/.test((a.questionState && a.questionState.focus) || '')) return ''; // 查名冊、問小屏自己的事、不是本櫃檯業務：句型很明確，不用再等雲端
    if (!title || SKIP.test(title) || (a.questionState && a.questionState.focus === 'keyword-menu')) return '';
    if (miss && (!claudeBase || !LU() || typeof LU().likeness !== 'function')) return ''; // 站內沒答案時才需要 Claude；備援的語意查詢由 semantic-understand.js 處理
    if ((raw.length < 6 && !(raw.length >= 2 && ctxFor(raw))) || raw.length > 200 || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return '';
    if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return ''; // 含個資的問句不送出
    if (window.__p1Display && window.__p1Display.user === raw && window.__p1Display.canon !== raw && !(window.__looseAlias && window.__looseAlias.has(raw))) return ''; // 人工核對過的說法（用句型比對的不算，照樣請 Claude 看過）
    const d = DG(); if (d && d.has && d.has(raw)) return ''; // 題庫裡一字不差的題目，答案逐題核對過
    if (d && d.state && d.state.turn && d.state.turn.look && nq(d.state.turn.text) === nq(raw)) return ''; // 只打了地名、活動（「潮州」「太極拳」），已換成查團體：名冊資料，不用再問 Claude
    return miss ? 'miss' : 'answer';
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
      // 已改用題庫的題目重新回答：那一題的答案逐題核對過，直接顯示；萬一換過去反而沒有答案，改列選單
      if (flow && flow.stage === 'rescue' && (raw === flow.raw || raw === flow.pick) && Date.now() - flow.at < 12000) {
        if (lu.busy() || !a || !title) return out;
        const f = flow; flow = null;
        if (title === f.title) { const n = board().querySelector('.local-understand'); if (n) n.remove(); } // 換過去是同一則答案，不用再說「理解成」
        if (MISS.test(title) && !a.semantic) noAnswer(f.raw, f.top, lu, true);
        else if (f.a && otherBody(f.raw, f.title, title)) { // 換過去才知道那一則講的是另一種會議：還原原本的答案
          flow = { raw: f.raw, stage: 'done', at: Date.now() }; if (window.__answerCheckLast) window.__answerCheckLast.kept = f.pick;
          if (f.canon) window.__p1Display = f.canon;
          renderAnswer(f.q, f.a);
        }
        return out;
      }
      if (lu.busy()) return out;
      if (flow && flow.raw === raw && Date.now() - flow.at < 12000) return out; // 這一題還在檢查（或剛做完）
      const kind = takes(raw, a, title);
      if (!kind) { if (held) report(held); return out; }
      const known = kind === 'miss' ? explained(a) : ''; // 難倒小屏，但有寫明查得到哪些規定
      if (!hold(raw, title, kind === 'miss' && !known)) return out;
      const me = waiting, f = flow = { raw, title, stage: 'check', at: Date.now(), pick: '', top: [], q, a: kind === 'answer' ? a : null, canon: window.__p1Display && window.__p1Display.canon === q ? window.__p1Display : null };
      const same = () => current === raw && titleNow().trim() === title;
      const su = SU(), sem = su && su.search ? su.search(raw).catch(() => null) : Promise.resolve(null); // 免費的語意查詢同時做，用來核對 Claude 報的題號
      const ctx = ctxFor(raw);
      const askT = known ? '本站查得到的相關規定，其他部分請洽承辦' : kind === 'miss' ? NOANS : title, askS = known || (kind === 'miss' ? '櫃檯目前沒有找到這一題的答案。' : a.summary);
      const judge = async (r, again) => {
        if (waiting !== me) return; // 等待期間畫面已經換了
        window.__answerCheckLast = { q: raw, title, verdict: r ? r.verdict : 'fallback', pick: r && r.pick, by: r && r.by };
        if (!r) { release(); flow = null; if (kind === 'miss' || held) report(raw); if (!known && same() && su && su.takeOver) su.takeOver(raw, q, a, title, kind); return; }
        if (r.verdict === 'ok' && (kind === 'answer' || known)) { held = ''; return release(); }
        // Claude 連不上、由備援模型核對時：句型寫得很窄、逐條對過法規的答案（strict），不讓備援模型換掉或拿掉
        if (r.by !== 'claude' && kind === 'answer' && a && a.strict) { held = ''; return release(); }
        // 模型挑回「和民眾問的一字不差（或只差標點空白）」的題庫原題，代表現在的答案就是那一題的答案，照常顯示
        if (r.verdict === 'swap' && nq(r.pick) === nq(raw)) return release();
        const s = r.verdict === 'swap' ? await Promise.race([sem, new Promise(z => setTimeout(() => z(null), 1200))]) : null;
        if (waiting !== me) return;
        const pick = r.verdict === 'swap' ? choose(raw, r, lu, s, ctx) : '';
        if (pick && kind === 'answer' && otherBody(raw, title, answerOf(pick))) { held = ''; if (window.__answerCheckLast) window.__answerCheckLast.kept = pick; flow = null; return release(); }
        if (window.__answerCheckLast) window.__answerCheckLast.used = pick;
        if (pick && known) { // 這一句原本就有寫明「查得到什麼」的說明：說明留著，Claude 挑的題目列在下面第一個
          held = ''; release(); flow = { raw, stage: 'done', at: Date.now() };
          if (same()) renderAnswer(raw, Object.assign({}, a, { related: [pick].concat(menuList(raw, r.top, lu)).filter((x, i, l) => l.indexOf(x) === i).slice(0, 4), guarded: true, semantic: true }));
          return;
        }
        if (pick) {
          held = ''; f.stage = 'rescue'; f.pick = pick; f.top = (r.top || []).filter(x => (x.q || x) !== pick); f.at = Date.now();
          release();
          return same() ? lu.rescue(raw, pick, true, same) : undefined;
        }
        // Claude 說題庫有同一件事，報回來的題目卻和民眾的話無關：多半是報錯題號（實測約百分之一），再問一次；還是一樣，就改用免費的語意查詢找
        if (r.verdict === 'swap' && r.by === 'claude' && r.pick && typeOk(raw, r.pick, lu)) {
          if (!again) return judge(await ask(ctx ? raw : raw + '？', askT, askS, null, true), true); // 換個送法（不附前文），同樣的送法多半會得到同樣的錯
          if (window.__answerCheckLast) window.__answerCheckLast.garbled = true;
          if (kind === 'miss' && !known && su && su.takeOver) { release(); flow = null; report(raw); if (same()) su.takeOver(raw, q, a, title, kind); return; }
          r = Object.assign({}, r, { top: [] }); // 連它列的相近題也不可信
        }
        // 接著上一題的句子還是沒對到：請 Claude 連同上一題重新理解一次（核對時已經附上前文的，不用再問第二次）
        const d = DG(), T = d && d.state && d.state.turn, af = AF();
        if (!ctx && T && (T.how === 'follow' || T.how === 'maybe') && T.text === raw && !T.routed && af && af.route) {
          T.routed = true;
          const j = await af.route(T.raw, T.prevQ || '');
          if (waiting !== me) return;
          const say = j && (j.same || j.rewrite) || '';
          if (say && nq(say) !== nq(raw) && typeOk(raw, say, lu)) { release(); flow = null; T.text = say; T.how = 'follow'; if (same()) return (window.askWithoutRoute || ask)(say); return; }
        }
        const near = await Promise.race([sem, new Promise(z => setTimeout(() => z(null), 900))]);
        if (waiting !== me) return;
        release(); flow = null;
        if (same()) noAnswer(raw, r.top, lu, kind === 'miss', near, known ? a : kind === 'answer' && closest(a, title, r) ? Object.assign({}, a, { summary: NEAREST + '\n\n' + String(a.summary || '') }) : null);
      };
      ask(raw, askT, askS, ctx).then(r => judge(r, false)).catch(() => { if (waiting === me) release(); });
    } catch (e) { release(); }
    return out;
  };
  window.AnswerCheck = { defer, ask, release, on: () => on, takes, choose, typeOk, otherBody, otherCase, explained };
})();
