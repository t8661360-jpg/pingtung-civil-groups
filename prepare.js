/* 送件準備（2026-12-22）：原本的「線上申辦」頁在公開網站上送不出去，卻寫著會給案件編號、可以查進度。
   改成民眾真的用得到的一頁：選要辦的事 → 要準備的文件（可以打勾，記在這台裝置）→ 照順序做 → 期限 → 送去哪裡 → 印成送件清單。
   步驟、文件、法規都取自網站原有的「業務辦理」「會務辦理」內容；這裡不新增規定，填的資料也不會送出。 */
(function () {
  'use strict';
  if (typeof BIZ === 'undefined' || typeof MEET === 'undefined' || !document.getElementById('v-apply')) return;
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'pt-prepare', store = { get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const ITEMS = {}; Object.values(BIZ).forEach(b => b.items.forEach(i => { ITEMS[i.id] = i; })); MEET.forEach(i => { ITEMS[i.id] = i; });
  const GROUPS = [
    ['要成立新的團體', [['s-new', '協會、學會、聯誼會'], ['c-new', '社區發展協會'], ['p-new', '公會等職業團體'], ['o-new', '合作社']]],
    ['每年都要做', [['m-assembly', '開會員大會'], ['m-finance', '工作計畫和財務報告'], ['c-plan', '社區的年度計畫和成果'], ['o-annual', '合作社年度決算']]],
    ['任期到了、人事有變動', [['m-elect', '改選理事、監事'], ['m-board', '理監事會、理事長補選'], ['m-roster', '會員和職員異動、移交']]],
    ['團體有變更', [['s-change', '會址、名稱或章程變更'], ['s-dissolve', '解散']]],
  ].map(([t, l]) => [t, l.filter(x => ITEMS[x[0]])]);
  // 線上填報工具的對應選單、期限試算要算哪一件事
  const FLOW = typeof FORM_FLOW === 'object' ? FORM_FLOW : {};
  const DUE = { 's-new': ['permit', 'found'], 'p-new': ['permit', 'found'], 'c-new': ['permit', 'found'], 'm-assembly': ['assembly'], 'm-elect': ['term', 'assembly'], 'm-board': ['board', 'vacancy'], 's-change': ['change'], 'o-annual': ['coop'], 's-dissolve': ['assembly'] };
  const typeOf = id => id[0] === 'c' ? 'community' : id[0] === 'o' ? 'coop' : id[0] === 'p' ? 'pro' : 'social';
  const nameOf = id => { for (const [, l] of GROUPS) for (const x of l) if (x[0] === id) return x[1]; return ITEMS[id] ? ITEMS[id].title : ''; };
  let cur = store.get().item || '';
  const root = document.getElementById('v-apply');
  root.innerHTML = '<div class="pagehead"><h1>送件準備</h1><p>選好要辦的事，這裡會列出要帶的文件、要做的步驟、最晚的日期，還有送去哪裡。勾選的進度記在這台裝置，下次打開還在。</p></div>'
    + '<div class="panel"><h2>您要辦哪一件事？</h2><div class="pp-pick">' + GROUPS.map(([t, l]) => '<div><h3>' + E(t) + '</h3><div class="pp-btns">' + l.map(x => '<button type="button" data-pp="' + x[0] + '">' + E(x[1]) + '</button>').join('') + '</div></div>').join('') + '</div></div><div id="pp-body"></div>';
  const body = document.getElementById('pp-body');
  /* 每一份文件對到哪個範本：逐檔打開核對過（2026-12-22），沒有範本的就不放按鈕 */
  const APPLY = [['全縣性', '申請表', '人民團體申請表（全縣性）.docx'], ['鄉鎮市級', '申請表', '人民團體申請表（鄉鎮市級）.docx']], one = (f, n) => [['', f, n]];
  const INFORM = '在申請表檔案裡', FIN = one('常年會', '6項財務報表.xlsx'), MIN = one('常年會', '無改選會員大會會議紀錄範本(簽到表另附).docx');
  const TPL = {
    's-new': { 申請書: APPLY, 發起人名冊: INFORM, 發起人身分證正反面影本黏貼冊: INFORM, 發起人戶籍分佈一覽表: INFORM, 組織章程草案: one('籌備會', '組織章程.docx') },
    'p-new': { 會員名冊: one('成立大會', '會員名冊.docx') },
    'm-assembly': { 開會通知書: one('常年會', '無改選會員大會開會通知書格式.docx'), 大會議程: one('常年會', '大會議程.docx'), 委託書: one('常年會', '委託書格式.docx'), 會員大會簽到簿: one('常年會', '會員大會簽到簿.docx'), 會議紀錄: MIN, 大會手冊: one('常年會', '大會手冊封面.docx'), '6項財務報表': FIN },
    'm-finance': { 年度工作計畫: one('常年會', '年度工作計畫.docx'), 收支預算表: FIN, 收支決算表: FIN, 現金出納表: FIN, 資產負債表: FIN, 財產目錄: FIN, 基金收支表: FIN },
    'c-plan': { 年度工作計畫: one('常年會', '年度工作計畫.docx'), 收支預算表: FIN, 收支決算表: FIN, 會員大會紀錄: MIN },
    'm-elect': { 開會通知書: one('改選', '開會通知書格式.docx'), 選舉票: one('改選', '選舉及罷免票範例.docx'), 委託書: one('改選', '委託書格式.docx'), 會員大會簽到簿: one('改選', '會員大會簽到簿.docx'), 改選會議紀錄: [['會員大會', '改選', '改選會員大會會議紀錄(簽到表另附).docx'], ['理監事會', '改選', '改選理監事會會議紀錄(簽到表另附).docx']], 理監事暨會務人員一覽表: one('改選', '理監事暨會務人員一覽表.docx'), 申請理事長當選證明書表: one('改選', '申請理事長當選證明書表.docx'), 理事長移交清冊: one('改選', '理事長移交清冊格式5合1版.docx'), 會址同意書: one('改選', '會址同意書格式.docx'), '6項財務報表': one('改選', '6項財務報表.xlsx') },
    'm-board': { 開會通知書: one('理監事會', '開會通知書格式(理監事定期會).docx'), 理監事會簽到簿: one('理監事會', '理監事會簽到簿.docx'), 會議紀錄: [['一般', '理監事會', '無改選理監事會議紀錄(簽到表另附).docx'], ['補選理事長', '理監事會', '理事長補選.docx']], 辭職書: one('理監事會', '辭職書.docx') },
    'm-roster': { 入會申請書: [['個人', '籌備會', '個人會員入會申請書格式.docx'], ['團體', '籌備會', '團體會員入會申請書格式.docx']], 辭職書: one('理監事會', '辭職書.docx'), 理監事暨會務人員一覽表: one('改選', '理監事暨會務人員一覽表.docx'), 移交清冊: one('改選', '理事長移交清冊格式5合1版.docx') },
    's-change': { 理監事聯席會議紀錄: one('理監事會', '無改選理監事會議紀錄(會址變更).docx'), 會址使用同意書: one('理監事會', '會址同意書格式.docx'), 會員大會紀錄: MIN, 章程修改條文對照表: one('常年會', '章程修改條文對照表.docx'), 修正後章程: one('常年會', '組織章程.docx') },
    's-dissolve': { 開會通知書: one('解散', '開會通知書格式.docx'), 解散會員大會紀錄: one('解散', '解散會員大會會議紀錄.docx'), '5項財務報表': one('解散', '5項財務報表.xlsx'), 解散報告表: one('解散', '申請解散報告表格式.docx') },
  };
  const COOP = { 'o-new': [['籌組表單', 1], ['成立表單', 2]], 'o-annual': [['決算書表和社員大會紀錄', 4]] };
  function tplHTML(id, doc) {
    const t = (TPL[id] || {})[doc]; if (!t) return ''; if (typeof t === 'string') return '<small class="pp-in">' + E(t) + '</small>';
    let files = []; try { files = STORE.forms.catalog.files; } catch (e) { return ''; }
    return t.map(([label, f, name]) => { const i = files.findIndex(x => x.f === f && x.name === name); return i < 0 ? '' : '<button type="button" class="btn ghost small" data-tpl="' + i + '" aria-label="下載範本：' + E(doc + (label ? '，' + label : '')) + '">' + (label ? '下載（' + E(label) + '）' : '下載範本') + '</button>'; }).join('');
  }
  function where(id) {
    /* 社區發展協會的年度計畫、預算、決算：和 community-finance-filing.js 同一套說法 */
    if (id === 'c-plan') return '<p><b>所在地的鄉（鎮、市）公所</b>，由公所轉縣府備查。</p><p>要幾份、附哪些表，先問公所的社區業務承辦人，可以少跑一趟。</p><p>電話：<a href="tel:087320415">08-7320415</a>（縣府總機，轉社會處）</p><p class="pp-warn">文件要由團體簽名、用印。這個網站不能代收文件。</p>';
    const t = typeOf(id), list = [];
    list.push('<p><b>屏東縣政府社會處</b>（屏東市自由路527號），可以親自送達或郵寄。</p><p>各項文件要幾份、需不需要親自送，不確定的話先打電話問承辦人員，可以少跑一趟。</p>');
    if (t === 'community') list.unshift('<p>社區發展協會先問<b>所在地的鄉（鎮、市）公所</b>，社區範圍要先確認。</p>');
    list.push('<p>電話：<a href="tel:087320415">08-7320415</a>（縣府總機，轉社會處）<br>服務時間：週一至週五 上午 8:00–12:00、下午 1:30–5:30（國定假日除外）</p>');
    list.push('<p class="pp-warn">文件要由團體簽名、用印；紙本送到縣府，才算正式收件。這個網站不能代收文件。</p>');
    return list.join('');
  }
  function state() { const s = store.get(); s.done = s.done || {}; s.info = s.info || {}; return s; }
  function render() {
    root.querySelectorAll('[data-pp]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pp === cur)));
    const it = ITEMS[cur]; if (!it) { body.innerHTML = ''; return; }
    const s = state(), done = new Set(s.done[cur] || []), n = it.docs.filter(d => done.has(d)).length, flow = FLOW[cur];
    const steps = it.steps.map(x => Array.isArray(x) ? x : ['', x]);
    body.innerHTML = '<div class="pp-grid"><div class="panel pp-a" id="pp-docs"><h2>要準備的文件</h2><p class="pp-prog"><span class="bar" aria-hidden="true"><i style="width:' + Math.round(n / it.docs.length * 100) + '%"></i></span><b>' + n + '／' + it.docs.length + '</b> 項備妥</p>'
      + '<ul class="pp-list">' + it.docs.map((d, i) => '<li><label class="check"><input type="checkbox" data-doc="' + i + '"' + (done.has(d) ? ' checked' : '') + '><span>' + E(d) + '</span></label><span class="pp-tpl">' + tplHTML(cur, d) + '</span></li>').join('') + '</ul>'
      + '<div class="row">' + (flow ? '<a class="btn" href="forms/#' + flow + '" target="_blank" rel="noopener">線上填寫這些文件</a>' : '') + (it.forms || []).map(f => '<button type="button" class="btn ghost" data-goforms="' + E(f) + '">「' + E(typeof folderLabel === 'function' ? folderLabel(f) : f) + '」全部書表</button>').join('') + (COOP[cur] || []).map(([t, n]) => '<a class="btn ghost" href="data/coop/forms-' + n + '.zip" download>' + E(t) + '（ZIP）</a>').join('') + '</div>'
      + (flow ? '<p class="meta">線上填寫：團體名稱、日期、名單只要填一次，會自動帶進每一份文件，填好可以下載 Word 或 PDF。</p>' : '') + '<p class="msgline" id="pp-status" role="status"></p></div>'
      + '<div class="panel pp-b"><h2>照這個順序做</h2>' + (typeof stepsList === 'function' ? stepsList(steps) : '<ol>' + steps.map(x => '<li>' + E(x.join('：')) + '</li>').join('') + '</ol>') + (it.laws && it.laws.length ? '<details class="pp-law"><summary>法規依據（' + it.laws.length + ' 則）</summary>' + lawBox(it.laws) + '</details>' : '') + '<div class="row"><button type="button" class="btn ghost" data-ask="' + E(it.title) + '">這件事問小屏</button></div></div>'
      + (DUE[cur] && window.DeadlineCalc ? '<div class="panel pp-c"><h2>最晚哪一天要做</h2><div id="pp-due"></div></div>' : '')
      + '<div class="panel pp-d"><h2>送去哪裡</h2>' + where(cur) + '</div><div class="panel pp-e"><h2>印一張送件清單</h2><p class="lead">打勾的進度和下面的資料會印在清單上，送件時帶著對照。資料只留在這台裝置，不會送出。</p><div class="pp-info">'
      + [['org', '團體名稱（籌組中請填預定名稱）'], ['who', '聯絡人'], ['tel', '聯絡電話']].map(([k, l]) => '<div class="field"><label for="pp-' + k + '">' + l + '</label><input id="pp-' + k + '" data-info="' + k + '" maxlength="60" value="' + E(s.info[k] || '') + '"' + (k === 'tel' ? ' inputmode="tel"' : '') + '></div>').join('') + '</div>'
      + '<div class="row"><button type="button" class="btn" data-pprint>列印清單</button><button type="button" class="btn ghost" data-pcopy>複製文字</button><button type="button" class="btn ghost" data-pclear>清除這一頁的紀錄</button></div><p class="msgline" id="pp-msg" role="status"></p></div></div>';
    const due = document.getElementById('pp-due'); if (due) window.DeadlineCalc.mount(due, { kinds: DUE[cur], on: cur === 'm-elect' });
  }
  function sheet() {
    const it = ITEMS[cur], s = state(), done = new Set(s.done[cur] || []), i = s.info;
    return { title: '送件清單：' + it.title, lines: [i.org ? '團體名稱：' + i.org : '', i.who ? '聯絡人：' + i.who : '', i.tel ? '聯絡電話：' + i.tel : ''].filter(Boolean), docs: it.docs.map(d => [done.has(d), d]), steps: it.steps.map(x => Array.isArray(x) ? x[0] : x) };
  }
  function text() { const x = sheet(); return [x.title, ...x.lines, '', '文件：', ...x.docs.map(d => (d[0] ? '■ ' : '□ ') + d[1]), '', '順序：', ...x.steps.map((t, i) => (i + 1) + '. ' + t), '', '送到：屏東縣政府社會處（屏東市自由路527號），總機 08-7320415', '文件要由團體簽名、用印，紙本送到才算正式收件。'].join('\n'); }
  root.addEventListener('click', async e => {
    const p = e.target.closest('[data-pp]'); if (p) { cur = p.dataset.pp; const s = store.get(); s.item = cur; store.set(s); render(); const d = document.getElementById('pp-docs'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const t = e.target.closest('[data-tpl]');
    if (t) { const x = STORE.forms.catalog.files[+t.dataset.tpl], st = document.getElementById('pp-status'); t.disabled = true; st.className = 'msgline'; st.textContent = '準備「' + x.name + '」…'; try { await saveFile(x.name, new Blob([await fileBytes(x)], { type: MIME[x.ext] }), st); } catch (err) { st.className = 'msgline err'; st.textContent = '下載未完成，請到「書表下載」頁再試一次。'; } finally { t.disabled = false; } return; }
    const m = document.getElementById('pp-msg');
    if (e.target.closest('[data-pprint]') && window.printOnly) { const x = sheet(), d = document.createElement('div'); d.innerHTML = (x.lines.length ? '<p>' + x.lines.map(E).join('<br>') + '</p>' : '') + '<h3>要帶的文件</h3><ul class="pp-print">' + x.docs.map(a => '<li>' + (a[0] ? '■' : '□') + ' ' + E(a[1]) + '</li>').join('') + '</ul><h3>順序</h3><ol>' + x.steps.map(a => '<li>' + E(a) + '</li>').join('') + '</ol><p>送到：屏東縣政府社會處（屏東市自由路527號），總機 08-7320415。文件要由團體簽名、用印，紙本送到才算正式收件。</p>'; window.printOnly(d, x.title); return; }
    if (e.target.closest('[data-pcopy]')) { try { await navigator.clipboard.writeText(text()); m.className = 'msgline ok'; m.textContent = '已複製，可以貼到 LINE 或電子郵件。'; } catch (x) { m.className = 'msgline err'; m.textContent = '這個瀏覽器不能自動複製，請改用「列印清單」。'; } return; }
    if (e.target.closest('[data-pclear]')) { store.set({ item: cur }); render(); document.getElementById('pp-msg').textContent = '已清除這台裝置上的勾選和資料。'; }
  });
  root.addEventListener('change', e => { const c = e.target.closest('[data-doc]'); if (!c) return; const it = ITEMS[cur], s = state(), set = new Set(s.done[cur] || []), d = it.docs[+c.dataset.doc]; if (c.checked) set.add(d); else set.delete(d); s.done[cur] = [...set]; store.set(s); const n = it.docs.filter(x => set.has(x)).length, p = body.querySelector('.pp-prog'); p.querySelector('i').style.width = Math.round(n / it.docs.length * 100) + '%'; p.querySelector('b').textContent = n + '／' + it.docs.length; });
  root.addEventListener('input', e => { const i = e.target.closest('[data-info]'); if (!i) return; const s = state(); s.info[i.dataset.info] = i.value; store.set(s); });
  const css = document.createElement('style');
  css.textContent = '.pp-pick{display:grid;gap:4px 28px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}.pp-pick h3{margin:14px 0 8px}.pp-btns{display:flex;flex-wrap:wrap;gap:8px}.pp-btns button{font:inherit;font-weight:600;text-align:left;padding:10px 16px;min-height:46px;border-radius:14px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}.pp-btns button:hover{border-color:var(--primary)}.pp-btns button[aria-pressed=true]{background:var(--primary);border-color:var(--primary);color:var(--primary-ink)}#pp-body{margin-top:16px;display:grid;gap:16px}#pp-body .panel{margin:0}.pp-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}@media(min-width:861px){.pp-grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"a b" "d b" "c c" "e e";grid-template-rows:auto 1fr}.pp-a{grid-area:a}.pp-b{grid-area:b}.pp-c{grid-area:c}.pp-d{grid-area:d}.pp-e{grid-area:e}.pp-info{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}}.pp-info .field{margin-top:10px}.pp-list{list-style:none;margin:12px 0 0;padding:0}.pp-list li{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}.pp-list .check{flex:1;padding:4px 0}.pp-list .check input{width:20px;height:20px;margin-top:4px;flex:none}.pp-tpl{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px;flex:none;max-width:52%}.pp-tpl .btn{min-height:40px}.pp-in{color:var(--muted)}.dc-opt input,.pp-list .check input{width:20px;height:20px}.pp-prog{display:flex;align-items:center;gap:10px;margin:6px 0 0;color:var(--muted)}.pp-prog .bar{flex:1;max-width:220px;height:10px;border-radius:99px;background:var(--soft);overflow:hidden}.pp-prog .bar i{display:block;height:100%;background:var(--leaf,#3F8A5C);border-radius:99px;transition:width .25s}.pp-law{margin-top:16px}.pp-law>summary{cursor:pointer;font-weight:700;padding:10px 0;min-height:44px;color:var(--primary)}.pp-warn{background:var(--soft2);border-radius:12px;padding:10px 14px}.pp-print{list-style:none;padding:0}';
  document.head.append(css);
  /* 首頁「我記下來的事」要用的進度；清除時只清勾選 */
  const progress = () => { const s = state(); return Object.keys(s.done).filter(id => ITEMS[id]).map(id => ({ id, name: nameOf(id), done: ITEMS[id].docs.filter(d => s.done[id].includes(d)).length, total: ITEMS[id].docs.length })).filter(x => x.done); };
  const clear = id => { const s = state(); delete s.done[id]; store.set(s); render(); };
  window.Prepare = { progress, clear, open(id) { if (ITEMS[id]) { cur = id; const s = store.get(); s.item = id; store.set(s); } render(); }, render, has: id => !!ITEMS[id] };
})();
