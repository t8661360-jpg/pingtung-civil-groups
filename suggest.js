/* 邊打邊提示（2026-12-23）
   民眾打兩個字，就從已經核對過答案的題目裡，列出最接近的幾題；點一下直接看答案，不用再等 Claude 看懂問題。
   以前只比對首頁那幾十題，而且要一字不差（打「改選」只會出現一題）。
   - 題目清單：data/suggest.json（兩千多題，每一題都實際問過、確定有直接的答案；最常問的排前面，同一則答案只列一題）。
     重做清單：node scripts/build-suggest.mjs。清單還沒載入時，照舊用首頁的題目。
   - 比對：先整理錯字和口語（read-question.js），再看打的字有多少出現在題目裡，少見的字比較重要。
   - 沒有提到合作社、公會時，先列一般協會的題目。
   - 打的是團體名稱，列出名冊上的團體；打的是「委託書」「會員名冊」這類表格，多列一項「書表」，點了直接到下載的地方。
   只在瀏覽器裡比對，打字的內容不會送出去。測試：test-20261223-suggest.cjs */
(function (root) {
  'use strict';
  const nfk = s => String(s == null ? '' : s).normalize('NFKC').replace(/臺/g, '台').replace(/記錄/g, '紀錄');
  /* 還在選字的注音不算 */
  const bare = s => nfk(s).toLowerCase().replace(/[ㄅ-ㄩˊˇˋ˙]+/g, '').replace(/[\s，,。、．.？?！!；;：:「」『』“”"'（）()【】\[\]~～…\-—_]/g, '');
  /* 不同說法、同一個意思：打左邊的，也找得到右邊的 */
  const SAME = [[/會長/g, '理事長'], [/社團(?!法人)/g, '協會'], [/怎樣|如何|怎麼樣/g, '怎麼'], [/能不能|可不可以|能否|可否|可以不可以/g, '可以'], [/需不需要|需要|要不要/g, '要'], [/多少人|幾人|幾位/g, '幾個人'], [/何時|幾時/g, '什麼時候'], [/換人|換屆/g, '改選'], [/收掉|結束協會|關掉/g, '解散'], [/搬家|搬地方|換地址/g, '會址'], [/往生|去世|死亡|死了/g, '過世'], [/踢掉|踢出去|開除/g, '除名'], [/募款/g, '勸募'], [/弄丟|不見了?|搞丟/g, '遺失'], [/印章|大章/g, '圖記'], [/會員代表大會|會員大會/g, '大會'], [/年費/g, '會費'], [/請辭|不做了/g, '辭職'], [/同票|票數一樣|一樣多票/g, '票數相同'], [/報帳|報銷/g, '核銷'], [/申請成立|籌組|創立/g, '成立'], [/用寄的|寄過去|掛號寄/g, '郵寄']];
  const canon = s => SAME.reduce((t, [a, b]) => t.replace(a, b), bare(s));
  const grams = t => { const g = new Set(); for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2)); return g; };
  const SPECIAL = /合作社|社員|公會|商業會|工業會|工會|教育會|農會|漁會|工業|商業|醫師|藥師|護理|社工師|地政士|自由職業|基金會|宮廟|政黨|家長會|魅力/;
  const FN = new Set([...'的了嗎呢要可以怎麼什不是有沒能會在我們']);
  let IDX = null;
  /* rows：[[題目, 答案編號, 1（最常問的才有）], …] */
  function build(rows) {
    const df = new Map(), list = [];
    for (const [q, g, top] of rows) { const n = canon(q), s = grams(n); for (const k of s) df.set(k, (df.get(k) || 0) + 1); list.push({ q, g, n, b: bare(q), s, top: !!top, sp: SPECIAL.test(q) }); }
    const N = list.length, idf = k => Math.log((N + 1) / ((df.get(k) || 0) + 1)) * (FN.has(k[0]) && FN.has(k[1]) ? 0.25 : FN.has(k[0]) || FN.has(k[1]) ? 0.6 : 1);
    IDX = { list, idf, N }; return IDX;
  }
  function find(text, k, fix) {
    if (!IDX) return [];
    let v = bare(text); if (v.length < 2) return [];
    if (fix && v.length >= 4) { try { v = bare(fix(text)) || v; } catch (e) {} }
    if (v.length > 26) return [];
    const n = canon(v), g = [...grams(n)]; if (!g.length) return [];
    const w = g.map(IDX.idf), all = w.reduce((a, b) => a + b, 0) || 1, want = SPECIAL.test(v), res = [];
    for (const r of IDX.list) {
      let hit = 0; for (let i = 0; i < g.length; i++) if (r.s.has(g[i])) hit += w[i];
      const has = r.n.includes(n), raw = r.b.includes(v); if (!hit && !has) continue;
      const cover = has ? 1 : hit / all; if (cover < 0.5) continue;
      let s = cover + (raw ? 0.3 : has ? 0.2 : 0) + (r.b.startsWith(v) ? 0.18 : r.n.startsWith(n) ? 0.12 : 0) - 0.014 * Math.max(0, r.b.length - v.length);
      if (r.top) s += cover > 0.75 ? 0.3 : 0.1;
      if (r.sp && !want) s -= 0.45; else if (want && !r.sp) s -= 0.2;
      res.push([s, r]);
    }
    res.sort((a, b) => b[0] - a[0] || a[1].q.length - b[1].q.length);
    const out = [], seen = new Set(), near = [], max = Math.min(k || 6, v.length > 16 ? 3 : 9);
    for (const [, r] of res) {
      if (seen.has(r.g)) continue;
      if (r.b === v) { seen.add(r.g); near.push(r); continue; } // 已經整句打完了，就不用再列同一題
      // 換湯不換藥的題目（只差一兩個字）不要重複列
      if (near.some(x => { let c = 0; for (const y of r.s) if (x.s.has(y)) c++; return c / Math.max(1, Math.min(x.s.size, r.s.size)) > 0.82; })) continue;
      seen.add(r.g); near.push(r); out.push(r.q); if (out.length >= max) break;
    }
    return out;
  }
  /* 名冊上的團體：打的字至少兩個、不是到處都有的字 */
  const PLAIN = /^(?:屏東縣?|協會|社團|團體|公會|社區|社區發展|社區發展協會|發展協會|促進會|合作社|理事長?|監事|會員|大會|章程|改選|會費|補助|成立|解散|志工|活動|開會|會議|選舉|通知|收據|財務|立案|申請|總幹事|文化|產業|觀光|教育|服務|志願服務|運動|體育|健康|國際|台灣)$/;
  function groups(text, rows, k) {
    const v = bare(text); if (v.length < 2 || v.length > 20 || PLAIN.test(v) || /怎|嗎|什|幾|多久|可以|要|誰|哪|如何|能/.test(v)) return [];
    const out = []; for (const r of rows || []) { if (r.s === '已解散' || !nfk(r.n).includes(v)) continue; out.push(r.n); if (out.length > 40) return []; }
    return out.sort((a, b) => a.length - b.length).slice(0, k || 2);
  }
  /* 表格的名字：同名的檔案放在好幾個分類裡，只列一次 */
  const PAPER = /委託書|名冊|簽到|組織章程|章程範本|選票|選舉票|罷免票|公文|通知書|通知單|開會通知|紀錄|工作計畫|預算|財務報表|收支|移交|清冊|申請表|申請書|入會|同意書|辭職|議程|手冊|當選證明|對照表|解散報告|一覽表|補選/;
  const WANT = [[/^(?:組織)?章程(?:草案)?$/, '組織章程'], [/開會通知|^通知(?:單|書|函)?$/, '開會通知書'], [/^(?:會員)?(?:大會|會議)(?:會議)?紀錄$/, '會議紀錄範本'], [/^(?:理事會|監事會|理監事會)(?:會議)?紀錄$/, '理監事會議紀錄']];
  const nameOf = f => String(f.name || '').replace(/\.(docx|xlsx)$/i, '');
  function papers(text, files, k) {
    const v = bare(text).replace(/(?:要|可以)?(?:去)?(?:在)?(?:哪裡?|哪邊)?(?:怎麼)?(?:下載|列印|拿|找|寫|填|做)$|的?(?:範本|格式|範例|表格|空白表|書表|檔案|樣本)$/g, '').replace(/^(?:我要|我想|下載|找|要|請給我)+/, '');
    const w = (WANT.find(x => x[0].test(v)) || [0, v])[1];
    if (w.length < 2 || !PAPER.test(w)) return [];
    const seen = new Set(), rank = n => (/公文|呈報|檢送/.test(n) && !/公文|呈報/.test(w) ? 100 : 0) + n.length;
    for (const f of files || []) { const n = nameOf(f); if (bare(n).includes(w) && !/承化社/.test(n)) seen.add(n); }
    return [...seen].sort((a, b) => rank(a) - rank(b)).slice(0, k || 1);
  }
  /* 還沒打字時先列的題目：跟著月份換前兩題 */
  const BY_MONTH = [[[11, 12], ['年底要送什麼資料給縣府', '工作計畫怎麼寫']], [[1, 2, 3], ['決算什麼時候要報', '會員大會通知要幾天前']], [[4, 5], ['協會要報稅嗎', '會員大會紀錄多久要報']], [[6, 7, 8, 9, 10], ['理事會多久開一次', '申請補助要準備什麼']]];
  const start = m => [...(BY_MONTH.find(x => x[0].includes(m)) || BY_MONTH[3])[1], '改選要準備什麼', '怎麼成立協會', '理事長可以連任幾次', '會址搬家要辦什麼'];
  const api = { build, find, groups, papers, start, canon, bare, ready: () => !!IDX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.Suggest = api;
  if (typeof document === 'undefined') return;
  const here = (document.currentScript && document.currentScript.src) || location.href;
  let loading = null;
  /* 民眾點到輸入框才下載（約 40KB）；下載失敗就照舊 */
  api.load = () => loading || (loading = fetch(new URL('data/suggest.json?v=20261223a', here)).then(r => r.ok ? r.json() : Promise.reject(new Error('suggest'))).then(j => { build(j.rows); return true; }).catch(() => { loading = null; return false; }));
  const E = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* 打的字在題目裡出現的地方，用粗體標出來 */
  function mark(q, v) {
    const on = new Array(q.length).fill(false), t = bare(v), n = canon(v);
    for (const s of [t, n]) for (let L = Math.min(s.length, 8); L >= 2; L--) for (let i = 0; i + L <= s.length; i++) { const x = s.slice(i, i + L), p = q.indexOf(x); if (p >= 0 && !/^[的了嗎呢要可以怎麼什]+$/.test(x)) for (let j = p; j < p + L; j++) on[j] = true; }
    let h = '', open = false; for (let i = 0; i < q.length; i++) { if (on[i] && !open) { h += '<b>'; open = true; } if (!on[i] && open) { h += '</b>'; open = false; } h += E(q[i]); } return h + (open ? '</b>' : '');
  }
  const ASKING = /[嗎呢]$|怎麼|什麼|哪|多久|多少|幾|誰|何時|如何|要不要|能不能/;
  const show = q => ASKING.test(q) ? q + '？' : q;
  /* 給輸入框用：回傳 [{ q, h, go }]；題目清單還沒載入回傳 null。go 有值的，點了不是發問，是帶到那一頁 */
  api.items = v => {
    if (!IDX) return null;
    const fix = t => { try { return root.ReadQuestion ? root.ReadQuestion.read(t).typo : t; } catch (e) { return t; } }, max = root.matchMedia && matchMedia('(max-width:640px)').matches ? 5 : 7;
    let g = [], p = []; try { g = groups(v, STORE.dir.rows, 2); } catch (e) {} try { p = papers(v, STORE.forms.catalog.files, 1); } catch (e) {}
    if (!g.length) { let o = ''; try { o = root.Dialogue && root.Dialogue.orgWord ? root.Dialogue.orgWord(v) : ''; } catch (e) {} if (o) g = [o]; } // 「潮州」「太極拳」：名冊上太多個，列一項「有哪些團體」
    const l = find(v, max - g.length - p.length, fix);
    return g.map(n => ({ q: n, h: '<i>團體</i>' + mark(n, v) })).concat(l.map(q => ({ q: show(q), h: mark(show(q), v) })), p.map(n => ({ q: n, h: '<i>書表</i>' + mark(n, v), go: ['forms', '找:' + n] })));
  };
  api.starters = () => start(new Date().getMonth() + 1).map(q => ({ q: show(q), h: E(show(q)) }));
  const css = document.createElement('style');
  css.textContent = '.sug-i b{color:var(--primary-t,var(--primary));font-weight:700}.sug-i i{font-style:normal;font-size:.8em;font-weight:700;color:var(--muted);border:1px solid var(--line);border-radius:6px;padding:1px 7px;margin-right:9px}';
  document.head.append(css);
})(typeof window !== 'undefined' ? window : globalThis);
