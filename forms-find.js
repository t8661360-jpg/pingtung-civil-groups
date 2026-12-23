/* 找書表（2026-12-23）：書表下載頁有九十幾個檔案、七個分類，同一份委託書放在好幾個分類裡，民眾不知道要點哪一個。
   直接打表格的名稱就會列出來：同一個檔案只列一次，並寫明用在哪幾個階段；合作社的也一起找。
   下載沿用原本的按鈕（data-dl、data-coop-file），這裡只改列出的方式，不改檔案。測試：test-20261223-notes.cjs */
(function (root) {
  'use strict';
  const nfk = s => String(s == null ? '' : s).normalize('NFKC').replace(/臺/g, '台').replace(/記錄/g, '紀錄');
  const bare = s => nfk(s).toLowerCase().replace(/[ㄅ-ㄩˊˇˋ˙]+/g, '').replace(/[\s，,。、．.？?！!；;：:「」『』“”"'（）()【】\[\]~～…\-—_]/g, '');
  /* 民眾的說法 → 檔名的說法 */
  const SAME = [[/開會通知(?:單|函)?(?!書)|通知單/g, '開會通知書'], [/簽到表|簽名(?:單|表|簿)/g, '簽到簿'], [/選舉及罷免票/g, '選舉票及罷免票'], [/選票|投票單|票單/g, '選舉票'], [/大會紀錄/g, '大會會議紀錄'], [/(?:理監事會|理事會|監事會)(?:會議)?紀錄/g, '理監事會議紀錄'], [/名單/g, '名冊'], [/決算表?|收支表|財報|會計報告/g, '財務報表'], [/預算表?/g, '收支預算'], [/交接(?:清冊|單|表)?|移交表/g, '移交清冊'], [/章程範本|章程草案|^章程$/g, '組織章程'], [/辭呈|辭職信/g, '辭職書'], [/入會單|入會表/g, '入會申請書'], [/房屋同意書|使用同意書|地址同意書/g, '同意書'], [/當選證書/g, '當選證明'], [/修正對照表|對照表/g, '條文對照表'], [/授權書|代理出席/g, '委託書'], [/成員|人員名冊/g, '名冊']];
  const TAIL = /(?:要|可以)?(?:去)?(?:在)?(?:哪裡|哪邊|哪)?(?:怎麼)?(?:下載|列印|拿|找|寫|填)$|的?(?:範本|格式|範例|表格|空白表|書表|檔案|樣本)$/g;
  const say = s => SAME.reduce((t, [a, b]) => t.replace(a, b), bare(s).replace(/^(?:我要|我想要?|請給我|下載|找|要)+/, '').replace(TAIL, ''));
  const ORDER = ['常年會', '理監事會', '改選', '成立大會', '申請表', '籌備會', '解散'];   // 平常最常用到的階段排前面
  const nameOf = n => String(n).replace(/\.(docx?|xlsx?|pdf)$/i, '');
  /* files：協會書表；coop：合作社書表。回傳 { people: [{ i, name, ext, size, uses }], coop: [{ cat, j, name }] } */
  function find(text, files, coop, labels) {
    const v = say(text), v0 = bare(text).replace(TAIL, ''), out = { people: [], coop: [] }; if (v.length < 2) return out;
    const two = v.length >= 4 ? [...new Set(Array.from({ length: v.length - 1 }, (_, i) => v.slice(i, i + 2)))] : [], letter = /公文|呈報|檢送|報送|函/.test(v);
    const hit = n => { const c = n.replace(/[（(]簽到表另附[）)]/g, ''), b = SAME.reduce((t, [a, x]) => t.replace(a, x), bare(c)); if (b.includes(v) || v0.length > 1 && bare(c).includes(v0)) return 2; return two.length && two.filter(x => b.includes(x)).length / two.length >= 0.7 ? 1 : 0; };
    const best = l => l.some(x => x.h === 2) ? l.filter(x => x.h === 2) : l;
    /* 名稱和打的字一樣的排最前面；沒有說要公文的，呈報公文排後面 */
    const rank = x => (bare(x.name).replace(/格式|範例|範本/g, '') === v || bare(x.name).startsWith(v0) ? 0 : 20) + (!letter && /公文|呈報|檢送|報送/.test(x.name) ? 200 : 0) + (x.f ? Math.max(0, ORDER.indexOf(x.f)) * 3 : 0) + x.name.length / 10;
    const by = new Map();
    (files || []).forEach((f, i) => { const n = nameOf(f.name), h = hit(n); if (!h || /承化社/.test(n)) return; const k = n + '|' + f.k, o = by.get(k), u = labels && labels[f.f] || f.f; if (o) o.uses.push(u); else by.set(k, { i, f: f.f, name: n, ext: f.ext, size: f.size, uses: [u], h }); });
    out.people = best([...by.values()]).sort((a, b) => rank(a) - rank(b) || b.uses.length - a.uses.length).slice(0, 14);
    const seq = {}, seen = new Set();
    out.coop = best((coop || []).map(f => { const j = seq[f.category] = (seq[f.category] === undefined ? -1 : seq[f.category]) + 1, n = nameOf(f.name).replace(/^[A-Z]?\d+\.\s*/, ''), d = n.match(/(1\d\d)(\d\d)(\d\d)$/); return { cat: f.category, j, name: n.replace(/\d{7}$/, '').replace(/--/g, '：').trim(), ver: d ? d[1] + '年' + +d[2] + '月' + +d[3] + '日版' : '', h: hit(n) }; }).filter(x => x.h))
      .sort((a, b) => rank(a) - rank(b)).filter(x => { const k = x.name + x.ver; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 10);
    return out;
  }
  const api = { find, say };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.FormsFind = api;
  const view = document.getElementById('v-forms'); if (!view || typeof renderForms !== 'function') return;
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CHIPS = ['委託書', '開會通知', '會議紀錄', '會員名冊', '簽到簿', '選舉票', '財務報表', '移交清冊', '組織章程', '公文'];
  const bar = document.createElement('div'); bar.className = 'panel ff';
  bar.innerHTML = '<label for="ff-q">知道表格的名稱，直接找</label><div class="ff-row"><input id="ff-q" type="text" autocomplete="off" enterkeyhint="search" placeholder="例如：委託書、開會通知、移交清冊"><button type="button" class="btn ghost" data-ff-clear hidden>清除</button></div><div class="ff-chips">' + CHIPS.map(c => '<button type="button" data-ff="' + c + '">' + c + '</button>').join('') + '</div>';
  const head = view.querySelector('.pagehead'); head.after(bar); const lead = head.querySelector('p'); if (lead) lead.textContent = '直接打表格的名稱，或依團體類型和辦理階段選。';
  const inp = bar.querySelector('#ff-q'), $i = id => document.getElementById(id);
  const LABELS = { 申請表: '申請組織', 籌備會: '籌備會', 成立大會: '成立大會', 常年會: '每年的會員大會', 理監事會: '理監事會', 改選: '改選', 解散: '解散' };
  const KIND = x => x === 'xlsx' || x === 'xls' ? 'Excel' : x === 'pdf' ? 'PDF' : 'Word';
  let on = false;
  function draw() {
    const q = inp.value.trim(), go = bare(q).length >= 2; bar.querySelector('[data-ff-clear]').hidden = !q;
    bar.querySelectorAll('[data-ff]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ff === q)));
    if (!go) { if (on) { on = false; view.classList.remove('ff-on'); prev(); } return; }
    const cat = STORE.forms.catalog; if (!cat) return;
    let coop = []; try { coop = coopCatalog; } catch (e) {}
    const r = find(q, cat.files, coop, LABELS); on = true; view.classList.add('ff-on');
    const n = r.people.length + r.coop.length;
    $i('formhead').innerHTML = '<div><h2>' + (n ? '「' + E(q) + '」找到 ' + n + ' 份' : '找不到「' + E(q) + '」') + '</h2>' + (n ? '' : '<p class="lead">換一個名稱試試，或把想辦的事直接問小屏，會告訴您要用哪一份。</p><div class="row"><button type="button" class="btn" data-ff-ask>問小屏</button></div>') + '</div>';
    $i('formlist').innerHTML = r.people.map(x => '<div class="formitem"><div>' + E(x.name) + '<small>' + KIND(x.ext) + '　' + fmtSize(x.size) + '　用在：' + E([...new Set(x.uses)].join('、')) + '</small></div><button class="btn ghost small" data-dl="' + x.i + '">下載</button></div>').join('')
      + (r.coop.length ? '<h3 class="ff-h">合作社用的</h3>' + r.coop.map(x => '<div class="formitem"><div>' + E(x.name) + '<small>' + E([COOP_CATEGORIES[x.cat - 1], x.ver].filter(Boolean).join('　')) + '</small></div><button class="btn ghost small" data-coop-file="' + x.cat + ':' + x.j + '">下載</button></div>').join('') : '');
    $i('formsrc').textContent = n ? '同一份表格用在好幾個階段的，下載一次就可以。送件前請再向承辦人確認是不是最新版本。' : ''; $i('formstatus').textContent = '';
  }
  const prev = renderForms;
  renderForms = async function () { const r = await prev.apply(this, arguments); if (inp.value.trim()) draw(); return r; };
  let t = 0; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 140); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); draw(); inp.blur(); } });
  bar.addEventListener('click', e => {
    const c = e.target.closest('[data-ff]'); if (c) { inp.value = inp.value === c.dataset.ff ? '' : c.dataset.ff; draw(); return inp.value ? toList() : undefined; }
    if (e.target.closest('[data-ff-clear]')) { inp.value = ''; draw(); inp.focus(); }
  });
  view.addEventListener('click', e => { if (!e.target.closest('[data-ff-ask]')) return; const q = inp.value.trim(); inp.value = ''; draw(); location.hash = 'home'; setTimeout(() => { const i = $i('q'); i.value = q; $i('askform').requestSubmit(); }, 90); });
  /* 從小屏的提示點「書表」過來：goTo('forms', '找:委託書格式') */
  const toList = ms => setTimeout(() => { const h = $i('formhead').closest('.panel'); if (h && h.getBoundingClientRect().top > innerHeight * .45) h.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, ms || 60);
  const go = goTo;
  goTo = function (v, sub) { if (v === 'forms' && /^找:/.test(String(sub || ''))) { inp.value = String(sub).slice(2); go.call(this, 'forms', ''); return toList(260); } if (v === 'forms') inp.value = ''; return go.apply(this, arguments); };
  const css = document.createElement('style');
  css.textContent = '.formitem .btn{flex:none;white-space:nowrap}.ff label{display:block;font-weight:700;margin-bottom:8px}.ff-row{display:flex;gap:8px;max-width:640px}.ff input{flex:1;min-width:0;font:inherit;font-size:1.02rem;border:2px solid var(--line);border-radius:14px;padding:11px 16px;background:var(--surface);color:var(--ink)}.ff input:focus{border-color:var(--primary);outline:none}.ff-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.ff-chips button{font:inherit;font-size:.95rem;padding:7px 14px;min-height:42px;border-radius:999px;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);cursor:pointer}.ff-chips button:hover{border-color:var(--primary)}.ff-chips button[aria-pressed=true]{background:var(--primary);border-color:var(--primary);color:var(--primary-ink)}.ff-chips button:focus-visible{outline:3px solid var(--sun);outline-offset:2px}.ff-h{grid-column:1/-1;margin:14px 0 0;font-size:1.05rem}#v-forms.ff-on #form-types,#v-forms.ff-on #formtabs{display:none!important}@media (max-width:640px){.ff-chips{flex-wrap:nowrap;overflow-x:auto;margin:12px -18px 0;padding:0 18px 6px;scrollbar-width:none}.ff-chips::-webkit-scrollbar{display:none}.ff-chips button{flex:none}}';
  document.head.append(css);
})(typeof window !== 'undefined' ? window : globalThis);
