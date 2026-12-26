/* 線上填報的入口（2026-12-26）
   「會務文件線上填報」（forms/）原本是另外開一個分頁的獨立網頁，民眾不容易發現、也不知道和櫃檯是同一個網站。
   這裡把它放進櫃檯的主選單：先在櫃檯裡看到有哪些事可以線上填、怎麼填（三步），點了再進去填；
   填報的網頁最上面有一列可以回到櫃檯。上次填到一半的，這裡會提醒可以接著填。
   清單和 forms/src/catalog.js 的 SCEN、HOME_GROUPS 一致（test-20261226-fill-entry.cjs 會比對）。 */
(function (root) {
  'use strict';
  const SCEN = {
    prep: ['籌備會', '籌組新團體：發起人會議、籌備會'],
    found: ['成立大會', '第1屆第1次會員大會＋理監事會'],
    renewPre: ['選前理監事會', '改選大會前15日以前召開'],
    renew: ['會員大會－改選', '改選理監事＋選後第一次理監事會'],
    annualPre: ['大會前理監事會', '常年大會前15日以前召開'],
    annual: ['會員大會－常年', '每年定期會員大會'],
    board: ['理監事會', '定期會、臨時會、會址變更'],
    dissolve: ['會員大會－解散', '解散、清算與財產歸屬'],
    other: ['其他會務', '圖記印鑑證明、辭職書、證書補發、解散報告表']
  };
  /* 依序辦理的兩件事排在一起：先開理監事會，再開大會 */
  const GROUPS = [['籌組與成立', ['prep', 'found'], true], ['改選年度', ['renewPre', 'renew'], true], ['每年常會', ['annualPre', 'annual'], true], ['其他會議與會務', ['board', 'dissolve', 'other'], false]];
  const STEPS = [['選要辦的事', '網頁會列出縣府範本裡要準備的每一份文件，必備的已經先勾好。'], ['填資料', '團體、人員、日期這些共同的資料只要填一次，會自動帶進每一份文件。'], ['檢查後下載', '網頁先幫您檢查有沒有漏填、算錯，再下載 Word、Excel 或 PDF。']];
  const LS_KEY = 'pt-assoc-forms-v2';                    /* 和 forms/src/core.js 相同 */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* 上次填到哪裡：只讀團體名稱和正在辦的事，不讀其他內容 */
  function saved(store) {
    try {
      const raw = (store || root.localStorage).getItem(LS_KEY); if (!raw) return null;
      const s = JSON.parse(raw), name = s && s.org && typeof s.org.name === 'string' ? s.org.name.trim() : '', k = s && s.ui && SCEN[s.ui.scen] ? s.ui.scen : '';
      if (!name && !(k && s.ui.view === 'scen')) return null;
      return { name: name.slice(0, 30), scen: k };
    } catch (e) { return null; }
  }
  function html(sv) {
    const card = (k, i, flow) => `<a class="fe-card" href="forms/#${k}" data-fe="${k}">${flow ? `<span class="fe-no">第${i + 1}步</span>` : ''}<b>${esc(SCEN[k][0])}</b><small>${esc(SCEN[k][1])}</small><i aria-hidden="true">開始填 ›</i></a>`;
    return `<div class="pagehead"><h1>線上填報</h1><p>會務文件直接在網頁上填，填好下載 Word、Excel 或 PDF，再照平常的方式送縣府。</p></div>`
      + (sv ? `<a class="fe-resume" href="forms/${sv.scen ? '#' + sv.scen : ''}"><span aria-hidden="true">✏️</span><span><b>接著上次的填寫</b><small>${esc([sv.name, sv.scen ? SCEN[sv.scen][0] : ''].filter(Boolean).join('｜'))}</small></span><i aria-hidden="true">›</i></a>` : '')
      + `<div class="panel fe-how"><h2>怎麼填：三步</h2><ol class="fe-steps">${STEPS.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol></div>`
      + `<div class="panel"><h2>我要辦理</h2>${GROUPS.map(([g, ks, flow]) => `<section class="fe-grp"><h3>${esc(g)}${flow ? '<small>依序辦理</small>' : ''}</h3><div class="fe-cards${flow ? ' flow' : ''}">${ks.map((k, i) => card(k, i, flow)).join('')}</div></section>`).join('')}</div>`
      + `<p class="meta fe-note">填的資料只存在您這台裝置的瀏覽器裡，不會傳到縣府。用公用電腦或別人的手機填完，請按填報網頁右上角的「清除記憶」。只想拿空白表格的，請到<a href="#forms">書表下載</a>。</p>`;
  }
  function render() {
    const v = root.document && root.document.getElementById('v-fill'); if (!v) return;
    v.innerHTML = html(saved());
  }
  const api = { SCEN, GROUPS, STEPS, LS_KEY, saved, html, render };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.FillEntry = api;
  const css = root.document.createElement('style');
  css.textContent = '.fe-how h2,#v-fill .panel>h2{font-size:1.2rem;margin:0 0 12px}'
    + '.fe-steps{list-style:none;margin:0;padding:0;display:grid;gap:12px;counter-reset:fe}.fe-steps li{counter-increment:fe;display:grid;grid-template-columns:36px 1fr;column-gap:12px;align-items:start}.fe-steps li::before{content:counter(fe);grid-row:span 2;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--primary);color:var(--primary-ink);font-weight:900}.fe-steps li b{font-size:1.05rem}.fe-steps li span{color:var(--muted);font-size:.95rem;line-height:1.6}'
    + '@media(min-width:860px){.fe-steps{grid-template-columns:repeat(3,1fr);gap:20px}}'
    + '.fe-grp+.fe-grp{margin-top:20px}.fe-grp h3{display:flex;align-items:center;gap:10px;font-size:1rem;color:var(--muted);margin:0 0 10px}.fe-grp h3 small{font-size:.8rem;font-weight:700;color:var(--primary);background:var(--soft);border-radius:999px;padding:2px 10px}'
    + '.fe-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(min-width:860px){.fe-cards{grid-template-columns:repeat(3,minmax(0,1fr))}.fe-cards.flow{grid-template-columns:repeat(2,minmax(0,1fr));max-width:720px}}'
    + '.fe-card{position:relative;display:flex;flex-direction:column;gap:4px;min-height:132px;padding:16px 14px 14px;border:1.5px solid var(--line);border-radius:18px;background:var(--surface);color:var(--ink);text-decoration:none;transition:transform .12s,border-color .12s,box-shadow .12s}.fe-card:hover,.fe-card:focus-visible{border-color:var(--primary);box-shadow:var(--shadow);transform:translateY(-2px)}.fe-card:active{transform:none}'
    + '.fe-card b{font-size:1.1rem;line-height:1.4}.fe-card small{color:var(--muted);font-size:.9rem;line-height:1.5;flex:1}.fe-card i{font-style:normal;font-weight:700;color:var(--primary);font-size:.95rem}.fe-card .fe-no{align-self:flex-start;font-size:.78rem;font-weight:700;color:var(--primary-ink);background:var(--primary);border-radius:999px;padding:2px 10px;margin-bottom:2px}'
    + '.fe-cards.flow .fe-card:first-child::after{content:"›";position:absolute;right:-11px;top:50%;transform:translateY(-50%);z-index:1;display:grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--surface);border:1.5px solid var(--line);color:var(--primary);font-weight:900;font-size:.9rem;line-height:1}'
    + '.fe-resume{display:flex;align-items:center;gap:14px;margin:0 0 16px;padding:16px 18px;border-radius:18px;background:var(--primary);color:var(--primary-ink);text-decoration:none;font-size:1.05rem}.fe-resume>span:first-child{font-size:1.5rem}.fe-resume span b{display:block}.fe-resume span small{display:block;opacity:.9;font-size:.9rem}.fe-resume i{margin-left:auto;font-style:normal;font-size:1.6rem;line-height:1}'
    + '.fe-note{margin-top:14px;line-height:1.7}.fe-note a{color:var(--primary);font-weight:700}'
    + '@media(prefers-reduced-motion:reduce){.fe-card{transition:none}.fe-card:hover{transform:none}}';
  root.document.head.append(css);
})(typeof window !== 'undefined' ? window : globalThis);
