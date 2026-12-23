/* 網頁內建語意模型（在民眾自己的瀏覽器裡跑，不呼叫任何外部 AI、不花錢）
   模型：BAAI/bge-small-zh-v1.5（MIT 授權，中文句向量模型），用 Hugging Face 上 Xenova 轉好的 8 位元量化 ONNX 版（約 24MB），
   放在本站 models/bge-small-zh-v1.5/；執行引擎是 onnxruntime-web 的 wasm 版（vendor/ort/）。
   題庫（data/keyword-questions.json）每一題的向量已事先算好放在 data/semantic-index.bin（scripts/build-semantic-index.mjs 產生），
   民眾發問時只要在瀏覽器裡算這一句的向量，再找意思最接近的題目。
   只在民眾第一次把游標移到提問框、或小屏答不出來時才下載模型；省流量模式（Save-Data）下不下載。
   對外提供 window.BrowserSemantic：load()、search(q) → { ok, top:[{q,s}] }、MIN（直接回答門檻）、MENU_MIN（列選單門檻）。
   測試開關：網址加 ?bsem=0 停用（只影響這次瀏覽）。 */
(function (root) {
  'use strict';
  // ===== BERT 分詞（和模型附的 tokenizer.json 設定相同：不轉小寫、中日韓字逐字切開、標點單獨成詞、WordPiece） =====
  const isCJK = c => (c >= 0x4E00 && c <= 0x9FFF) || (c >= 0x3400 && c <= 0x4DBF) || (c >= 0x20000 && c <= 0x2A6DF) || (c >= 0x2A700 && c <= 0x2B73F) ||
    (c >= 0x2B740 && c <= 0x2B81F) || (c >= 0x2B820 && c <= 0x2CEAF) || (c >= 0xF900 && c <= 0xFAFF) || (c >= 0x2F800 && c <= 0x2FA1F);
  const isPunct = ch => { const c = ch.codePointAt(0); return (c >= 33 && c <= 47) || (c >= 58 && c <= 64) || (c >= 91 && c <= 96) || (c >= 123 && c <= 126) || /\p{P}/u.test(ch); };
  const isWS = ch => ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || /\p{Zs}/u.test(ch);
  const isCtrl = ch => ch !== '\t' && ch !== '\n' && ch !== '\r' && /\p{C}/u.test(ch);
  function basicTokens(text) {
    let s = '';
    for (const ch of String(text || '')) {
      const c = ch.codePointAt(0);
      if (c === 0 || c === 0xFFFD || isCtrl(ch)) continue;
      if (isWS(ch)) s += ' '; else if (isCJK(c)) s += ' ' + ch + ' '; else s += ch;
    }
    const out = [];
    for (const w of s.split(' ')) {
      if (!w) continue;
      let cur = '';
      for (const ch of w) { if (isPunct(ch)) { if (cur) out.push(cur); out.push(ch); cur = ''; } else cur += ch; }
      if (cur) out.push(cur);
    }
    return out;
  }
  function tokenize(text, vocab, maxLen) {
    const UNK = vocab.get('[UNK]'), ids = [vocab.get('[CLS]')];
    const limit = (maxLen || 128) - 1;
    for (const w of basicTokens(text)) {
      const chars = [...w];
      if (chars.length > 100) { ids.push(UNK); continue; }
      const sub = []; let start = 0, bad = false;
      while (start < chars.length) {
        let end = chars.length, id = null;
        while (start < end) {
          const piece = (start > 0 ? '##' : '') + chars.slice(start, end).join('');
          if (vocab.has(piece)) { id = vocab.get(piece); break; }
          end--;
        }
        if (id === null) { bad = true; break; }
        sub.push(id); start = end;
      }
      if (bad) ids.push(UNK); else ids.push(...sub);
      if (ids.length >= limit) break;
    }
    ids.length = Math.min(ids.length, limit);
    ids.push(vocab.get('[SEP]'));
    return ids;
  }
  const vocabFrom = txt => { const m = new Map(); String(txt).split(/\r?\n/).forEach((t, i) => { if (t && !m.has(t)) m.set(t, i); }); return m; };
  // 取 [CLS] 位置的向量再正規化（bge 模型的用法）
  async function embedWith(ort, session, vocab, text) {
    const ids = tokenize(text, vocab, 128), n = ids.length;
    const big = a => new ort.Tensor('int64', BigInt64Array.from(a, x => BigInt(x)), [1, n]);
    const feeds = { input_ids: big(ids), attention_mask: big(ids.map(() => 1)) };
    if (session.inputNames.includes('token_type_ids')) feeds.token_type_ids = big(ids.map(() => 0));
    const out = await session.run(feeds);
    const t = out.last_hidden_state || out[session.outputNames[0]];
    const dim = t.dims[t.dims.length - 1], v = new Float32Array(dim);
    let s = 0; for (let d = 0; d < dim; d++) { v[d] = t.data[d]; s += v[d] * v[d]; }
    s = Math.sqrt(s) || 1; for (let d = 0; d < dim; d++) v[d] /= s;
    return v;
  }
  // 索引格式：前 N 個 float32 是每題的縮放係數，後面 N×dim 個 int8 是向量
  function parseIndex(meta, buf) {
    const N = meta.questions.length, dim = meta.dim;
    return { qs: meta.questions, dim, scale: new Float32Array(buf, 0, N), vec: new Int8Array(buf, N * 4, N * dim) };
  }
  function topK(idx, extra, v, k) {
    const top = [], push = (q, s) => { if (top.length < k || s > top[top.length - 1].s) { top.push({ q, s }); top.sort((a, b) => b.s - a.s); if (top.length > k) top.pop(); } };
    const { qs, dim, scale, vec } = idx;
    for (let i = 0; i < qs.length; i++) { let s = 0; const o = i * dim; for (let d = 0; d < dim; d++) s += v[d] * vec[o + d]; push(qs[i], s * scale[i]); }
    for (const [q, w] of extra) { let s = 0; for (let d = 0; d < dim; d++) s += v[d] * w[d]; push(q, s); }
    return top.map(t => ({ q: t.q, s: Math.round(t.s * 1000) / 1000 }));
  }
  // 門檻（用 verify/semantic-paraphrase-90.json 換說法題組，和全站檢查裡應該顯示選單或「難倒小屏」的題目調整）
  const MIN = 0.86, WORD_MIN = 0.66;
  /* 詞語把關：語意模型會把「主題像、但問的是別件事」的題目也算得很像（例如「監事可以帶律師去查帳嗎」對「監事可以查帳嗎」0.89）。
     所以問句裡候選題完全沒提到的實詞（兩個字都沒出現在候選題），都要在候選題裡找得到意思相近的詞（例如購置≈買、贊成≈同意），
     找不到就不採用（律師、茶點、喜宴、餐廳、台語、海報…這類候選題沒談到的東西）。 */
  const FN = new Set([...'的了嗎呢吧啊呀要能可以會是有沒不無什麼怎樣在被把給跟和與及或還再都也就才又只一這那哪誰我你他她它們請問想需該到得去來上下後前時候多少幾之否行做用將由從對為於讓使而且如果若已著個些天嗎']);
  // 方向相反的動作：問句和候選題要嘛都有、要嘛都沒有（例如「聘總幹事」不能套「解聘總幹事」）
  const POLAR = [/解聘|辭退|解僱|解雇|開除|資遣/, /罷免|解任|停權|除名/, /撤銷|廢止/, /退會|退出|退社/];
  const GENERIC = new Set(['處理', '需要', '應該', '一個', '一下', '是不', '不是', '時候', '以後', '之後', '之前', '方式', '問題', '事情', '這樣', '大概', '請問', '的話', '如果', '一定', '直接', '情況', '規定', '辦理']);
  const clean = s => String(s || '').normalize('NFKC').replace(/臺/g, '台').replace(/[^一-鿿0-9a-z]/gi, '');
  const bigrams = t => { const g = []; for (let i = 0; i < t.length - 1; i++) g.push(t.slice(i, i + 2)); return g; };
  function missingWords(q, cand) {
    const tq = clean(q), tc = clean(cand);
    return [...new Set(bigrams(tq))].filter(g => !GENERIC.has(g) && !tc.includes(g[0]) && !tc.includes(g[1]) && !FN.has(g[0]) && !FN.has(g[1]));
  }
  // 否定一致：一句有「沒、不、無、未、非」、另一句沒有，意思多半相反（例如「協會要換理事長」≠「協會沒人要接理事長」）；「能不能、要不要」這類問法不算
  const negOf = s => /[沒不無未非]/.test(String(s || '').replace(/能不能|可不可以|要不要|是不是|會不會|有沒有|行不行|好不好|需不需要|用不用|算不算|可否|是否/g, ''));
  const PLACE = /會址|會所|地址|辦公|場地|地點|搬|遷|設在|設於/;
  const COMPARE = /一樣|不一樣|不同|差別|差在|差異|分別|區別|比較/;
  /* 問法焦點（2026-12-14）：問「在哪裡／找誰／哪個單位」的，和問「怎麼做／可不可以」的不是同一件事。
     語意模型看主題很準，但同一個主題裡分不出問的是哪一點（例如「改選的海報要怎麼做」會被配到「改選的海報要貼在哪裡」），
     所以兩句要嘛都在問地點或對象，要嘛都不是，否則不直接換題，維持選單讓民眾自己選。 */
  const LOCUS = /哪裡|哪兒|何處|在哪|去哪|到哪|放哪|貼哪|寄哪|寄到哪|送到哪|哪個地方|哪個單位|哪個機關|哪一個單位|哪個科|哪一科|哪個處|誰|歸.{0,8}管/;
  const sameFocus = (q, cand) => LOCUS.test(String(q || '')) === LOCUS.test(String(cand || ''));
  const multiPart = q => String(q || '').split(/[，,？?；;。\s]/).filter(x => x.trim().length >= 4).length >= 2;
  // embed(text) → 正規化向量（有快取）。回傳 { ok, worst, why }
  async function wordCheck(q, cand, embed) {
    if (COMPARE.test(q) !== COMPARE.test(cand)) return { ok: false, why: 'compare' };
    if (POLAR.some(re => re.test(q) !== re.test(cand))) return { ok: false, why: 'polar' };
    if (negOf(q) !== negOf(cand)) return { ok: false, why: 'negation' };
    if (/會址|會所/.test(q) && !PLACE.test(cand)) return { ok: false, why: 'place' }; // 每日巡檢1220：「協會不用有會所可以嗎」不能換成「協會可以不開會嗎」（會所的「會」不是開會）
    if (!sameFocus(q, cand)) return { ok: false, why: 'focus' };
    const miss = missingWords(q, cand);
    if (!miss.length) return { ok: true, worst: 1 };
    const tc = clean(cand), cw = [...new Set([...bigrams(tc), ...tc])].filter(x => !(x.length === 1 && FN.has(x)));
    const ce = []; for (const x of cw) ce.push(await embed(x));
    let worst = 1;
    for (const m of miss) {
      const e = await embed(m); let best = -1;
      for (const v of ce) { let s = 0; for (let d = 0; d < v.length; d++) s += e[d] * v[d]; if (s > best) best = s; }
      worst = Math.min(worst, best);
      if (worst < WORD_MIN) return { ok: false, worst, why: 'word:' + m };
    }
    return { ok: true, worst };
  }
  /* 挑可以直接回答的一題：取團體類型等條件一致（compatible）的第一名，相似度夠高、詞語把關也通過才採用。
     第一名被把關擋下就不再往下找（代表問句和題庫最像的那題有出入，維持原本的選單比較安全）。
     一句問好幾件事、太短的問句不處理。 */
  /* skipSelf：畫面上是選單或「難倒小屏」時用。題庫裡有這一題，卻沒有直接的答案，要跳過它自己，看第二接近的（2026-12-23：索引補齊後，這種題目只找得到自己，永遠停在選單） */
  async function choose(q, top, embed, compatible, skipSelf) {
    if (String(q || '').trim().length < 6 || multiPart(q)) return null;
    for (const t of top || []) {
      if (!t || !(t.s >= MIN)) break;
      if (t.q === q) { if (skipSelf) continue; return null; }
      if (compatible && !compatible(q, t.q)) continue;
      const w = await wordCheck(q, t.q, embed);
      return w.ok ? Object.assign({ worst: w.worst }, t) : null;
    }
    return null;
  }
  const api = { tokenize, basicTokens, vocabFrom, embedWith, parseIndex, topK, missingWords, wordCheck, choose, sameFocus, MIN, WORD_MIN };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window === 'undefined') return;

  const qs = new URLSearchParams(location.search);
  if (qs.get('bsem') === '0') return;
  const conn = navigator.connection || {};
  if (conn.saveData || typeof WebAssembly !== 'object' || typeof BigInt64Array !== 'function') return;
  const here = (document.currentScript && document.currentScript.src) || location.href;
  const at = p => new URL(p, here).href;
  const MODEL_DIR = 'models/bge-small-zh-v1.5/';
  let loading = null, state = null;
  function loadScript(src) {
    return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('script ' + src)); document.head.appendChild(s); });
  }
  function load() {
    if (loading) return loading;
    loading = (async () => {
      if (!window.ort) await loadScript(at('vendor/ort/ort.wasm.min.js'));
      const ort = window.ort;
      ort.env.wasm.numThreads = 1; // 一般網頁沒有跨來源隔離，不能開多執行緒
      ort.env.wasm.wasmPaths = at('vendor/ort/');
      const [session, vocabTxt, meta, buf] = await Promise.all([
        ort.InferenceSession.create(at(MODEL_DIR + 'model_quantized.onnx'), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }),
        fetch(at(MODEL_DIR + 'vocab.txt')).then(r => { if (!r.ok) throw new Error('vocab'); return r.text(); }),
        fetch(at('data/semantic-index.json')).then(r => { if (!r.ok) throw new Error('index meta'); return r.json(); }),
        fetch(at('data/semantic-index.bin')).then(r => { if (!r.ok) throw new Error('index'); return r.arrayBuffer(); }),
      ]);
      const vocab = vocabFrom(vocabTxt), idx = parseIndex(meta, buf);
      state = { ort, session, vocab, idx, extra: new Map() };
      // 題庫新增、但索引還沒重建的題目：在背景補算（最多 300 題），補好之前只是比不到這幾題
      try {
        const bank = (typeof window.keywordQuestions === 'function' && window.keywordQuestions()) || [];
        const have = new Set(idx.qs), miss = [...new Set(bank)].filter(q => typeof q === 'string' && q.length >= 4 && !have.has(q)).slice(0, 300);
        (async () => { for (const q of miss) { state.extra.set(q, await embedWith(ort, session, vocab, q)); await new Promise(r => setTimeout(r, 0)); } })().catch(() => {});
      } catch (e) {}
      return state;
    })();
    loading.catch(() => { loading = null; failed = true; });
    return loading;
  }
  let failed = false;
  const cache = new Map();
  async function embedText(t) {
    const st = await load();
    if (!cache.has(t)) { if (cache.size > 3000) cache.clear(); cache.set(t, await embedWith(st.ort, st.session, st.vocab, t)); }
    return cache.get(t);
  }
  async function search(q, k) {
    const st = await load();
    const v = await embedText(String(q || '').normalize('NFKC').trim().slice(0, 150));
    return { ok: true, top: topK(st.idx, st.extra, v, k || 5) };
  }
  // 整套判斷：找最接近的 5 題，挑出可以直接回答的一題（沒有就是 null）
  async function decide(q, skipSelf) {
    const r = await search(q, 5);
    const lu = window.LocalUnderstand;
    const hit = await choose(String(q || '').trim(), r.top, embedText, lu && lu.compatible, skipSelf);
    return { top: r.top, hit };
  }
  // 民眾第一次點提問框就開始在背景下載，等到真的需要時多半已經好了
  const warm = () => { load().catch(() => {}); };
  document.addEventListener('focusin', e => { if (e.target && e.target.id === 'q') warm(); }, { once: false, passive: true });
  root.BrowserSemantic = Object.assign(api, { load, search, decide, embed: embedText, ready: () => !!state, failed: () => failed });
})(typeof window !== 'undefined' ? window : globalThis);
