/* 網站小工具（2026-12-22）
   1. 手機：往下看的時候上方選單先收起來，往上滑就回來，不佔掉一半畫面。
   2. 答案工具：複製、唸給我聽、列印、分享（分享連結只放題庫題目或不含個資的短問題，而且放在 # 後面，不會送到伺服器）。
   3. 「沒有幫到我」之後，接著列出相近的題目，不讓民眾停在這裡。
   4. 其他頁面右下角的「問小屏」：不用先回首頁就能問。
   5. 說話輸入：瀏覽器有支援才出現。
   6. 會務辦理頁的「期限試算」。
   7. 字的大小：右上角「字放大」，標準、大、特大三段，記在這台裝置。
   只增加操作方式，不改動任何答案內容。 */
(function () {
  'use strict';
  const root = document.documentElement, $s = s => document.querySelector(s), board = () => document.getElementById('board');
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = d => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const ICO = {
    copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
    speak: svg('<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 9a4 4 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/>'),
    stop: svg('<rect x="6" y="6" width="12" height="12" rx="2"/>'),
    print: svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>'),
    share: svg('<circle cx="6" cy="12" r="2.6"/><circle cx="17" cy="6" r="2.6"/><circle cx="17" cy="18" r="2.6"/><path d="M8.4 10.8l6.3-3.5M8.4 13.2l6.3 3.5"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>'),
    chat: svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'),
    keep: svg('<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4.2L6 20V5a1 1 0 0 1 1-1z"/>'),
    kept: svg('<path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4.2L6 20V5a1 1 0 0 1 1-1z" fill="currentColor"/>'),
  };

  /* ---------- 列印：只印指定的那一塊 ---------- */
  window.printOnly = function (node, title) {
    const old = document.getElementById('print-sheet'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'print-sheet';
    box.innerHTML = '<h1>' + E(title || '') + '</h1>'; const c = node.cloneNode(true); c.querySelectorAll('button,.row,.dc-text').forEach(x => { if (x.closest('.dc-law')) { const t = document.createElement('span'); t.textContent = x.textContent + '　'; x.replaceWith(t); } else x.remove(); }); c.removeAttribute('id'); box.append(c);
    const d = new Date(), f = document.createElement('p'); f.className = 'ps-foot';
    f.textContent = '屏東縣人民團體數位櫃檯，民國' + (d.getFullYear() - 1911) + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日列印。內容是辦理指引，實際規定以縣府和中央主管機關最新公告為準；縣府總機 08-7320415。'; box.append(f);
    document.body.append(box); root.classList.add('print-one');
    window.addEventListener('afterprint', () => { root.classList.remove('print-one'); box.remove(); }, { once: true });
    setTimeout(() => window.print(), 80);
  };

  /* ---------- 手機：上方選單往下捲時收起 ---------- */
  const phone = window.matchMedia ? matchMedia('(max-width:900px)') : { matches: false };
  let lastY = window.scrollY, run = 0, hold = 0;
  const tuck = on => root.classList.toggle('hdr-up', !!on && phone.matches);
  window.addEventListener('scroll', () => {
    const y = window.scrollY, d = y - lastY; lastY = y;
    if (!phone.matches || Date.now() < hold) return;
    if (y < 90) { run = 0; return tuck(false); }
    run = (d > 0) === (run > 0) ? run + d : d;
    if (run > 30) tuck(true); else if (run < -70) tuck(false);
  }, { passive: true });
  document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('header')) tuck(false); });
  window.addEventListener('hashchange', () => { run = 0; tuck(false); });
  // 顯示答案時會自動捲到答案開頭：先收起選單，開頭才不會被蓋住
  function beforeJump() { if (!phone.matches) return; const b = board(); if (b && b.getBoundingClientRect().top + window.scrollY > 200) { tuck(true); hold = Date.now() + 900; } }

  /* ---------- 答案工具 ---------- */
  const PII = t => /\d{7,}|@|[A-Za-z]\d{9}|09\d{2}/.test(t) || (typeof scrubPII === 'function' && scrubPII(t) !== t);
  const inBank = q => { try { return keywordQuestions().includes(q); } catch (e) { return false; } };
  /* 這一題可以重新問的問法：先用題庫的問句；含個資或太長的不給（分享、記下來都用這個） */
  const askOf = rec => { const c = [rec.canon, rec.q].filter(Boolean); return c.find(inBank) || c.find(x => x.length <= 80 && !PII(x)) || ''; };
  const shareLink = rec => { const q = askOf(rec); return q ? location.origin + location.pathname + '#ask=' + encodeURIComponent(q) : ''; };
  const paintKeep = (b, on) => { b.innerHTML = (on ? ICO.kept : ICO.keep) + (on ? '已記下' : '記下來'); b.setAttribute('aria-pressed', String(!!on)); };
  const lawNames = a => { const l = (a.statutes || []).map(s => typeof s === 'string' ? s : s && s.title).filter(Boolean); try { (a.laws || []).forEach(id => { const r = ART[id]; if (r) l.push(r.law + ' ' + r.art); }); } catch (e) {} return [...new Set(l)]; };
  const stepText = x => Array.isArray(x) ? x.filter(Boolean).join('：') : String(x);
  function plainOf(rec) {
    const a = rec.a, L = [];
    L.push(String(a.title || '')); if (a.summary) L.push(String(a.summary));
    if ((a.steps || []).length) L.push('步驟：\n' + a.steps.map((x, i) => (i + 1) + '. ' + stepText(x)).join('\n'));
    if ((a.docs || []).length) L.push('要準備的文件：\n' + a.docs.map(x => '• ' + stepText(x)).join('\n'));
    if ((a.notes || []).length) L.push('注意：\n' + a.notes.map(x => '• ' + x).join('\n'));
    return L.join('\n\n');
  }
  const synth = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null;
  let speaking = null;
  function hush() { if (synth) { try { synth.cancel(); } catch (e) {} } if (speaking) { speaking.innerHTML = ICO.speak + '唸給我聽'; speaking.removeAttribute('aria-pressed'); speaking = null; } }
  function speak(btn, text) {
    if (speaking) return hush();
    const say = text.replace(/[•■□]/g, '').replace(/（([^（）]{1,40})第(\d+)條[^（）]*）/g, '').replace(/\n+/g, '。').slice(0, 1400);
    const parts = say.match(/[^。！？]{1,90}[。！？]?/g) || [say], v = synth.getVoices().find(x => /zh[-_]TW/i.test(x.lang)) || synth.getVoices().find(x => /^zh/i.test(x.lang));
    speaking = btn; btn.innerHTML = ICO.stop + '停止'; btn.setAttribute('aria-pressed', 'true');
    parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p); u.lang = 'zh-TW'; if (v) u.voice = v; u.rate = .95; if (i === parts.length - 1) u.onend = () => { if (speaking === btn) hush(); }; u.onerror = () => { if (speaking === btn) hush(); }; synth.speak(u); });
  }
  window.addEventListener('pagehide', hush);
  function addTools() {
    const b = board(), rec = window.__lastShown; if (!b || !rec || !rec.a || b.querySelector('.atools')) return;
    const t = String(rec.a.title || ''); if (rec.a.dialogue || /您是不是要問|難倒小屏|想先確認|小屏正在/.test(t) || (rec.a.choices || []).length) return;
    const d = document.createElement('div'); d.className = 'atools'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', '這則答案');
    d.innerHTML = (window.MyNotes && askOf(rec) ? '<button type="button" data-at="keep"></button>' : '') + '<button type="button" data-at="copy">' + ICO.copy + '複製</button>' + (synth ? '<button type="button" data-at="speak">' + ICO.speak + '唸給我聽</button>' : '') + '<button type="button" data-at="print">' + ICO.print + '列印</button>' + (shareLink(rec) ? '<button type="button" data-at="share">' + ICO.share + '分享</button>' : '') + '<span class="at-msg" role="status"></span>';
    const kb = d.querySelector('[data-at="keep"]'); if (kb) paintKeep(kb, window.MyNotes.has(askOf(rec)));
    d.addEventListener('click', async e => {
      const x = e.target.closest('[data-at]'); if (!x) return; const msg = d.querySelector('.at-msg'), say = m => { msg.textContent = m; clearTimeout(d._t); d._t = setTimeout(() => { msg.textContent = ''; }, 5000); }, k = x.dataset.at, link = shareLink(rec), laws = lawNames(rec.a);
      if (k === 'speak') return speak(x, plainOf(rec));
      if (k === 'keep') { const on = window.MyNotes.keep(askOf(rec), t); paintKeep(x, on); return say(on ? '記在這台裝置了，下次打開首頁就看得到。' : '已經移除。'); }
      if (k === 'copy') { const txt = '問：' + rec.q + '\n\n' + plainOf(rec) + (laws.length ? '\n\n依據：' + laws.join('、') : '') + '\n\n（屏東縣人民團體數位櫃檯' + (link ? ' ' + link : '') + '。內容是辦理指引，個案請以承辦人員說明為準。）'; try { await navigator.clipboard.writeText(txt); say('已複製，可以貼到 LINE 或電子郵件。'); } catch (err) { say('這個瀏覽器不能自動複製，請長按答案選取文字。'); } return; }
      if (k === 'print') { const n = document.createElement('div'); n.innerHTML = '<p class="ps-q">問：' + E(rec.q) + '</p><div class="ps-a">' + E(plainOf(rec).split('\n').slice(1).join('\n').trim()) + '</div>' + (laws.length ? '<p class="ps-law">依據：' + E(laws.join('、')) + '</p>' : ''); return window.printOnly(n, t); }
      if (k === 'share') { const data = { title: t, text: '「' + t + '」屏東縣人民團體數位櫃檯的說明', url: link }; if (navigator.share) { try { await navigator.share(data); } catch (err) {} return; } try { await navigator.clipboard.writeText(link); say('連結已複製，打開就會看到這一題。'); } catch (err) { say('這個瀏覽器不能自動複製連結。'); } }
    });
    const fb = b.querySelector('.fb-bar'); if (fb) fb.after(d); else b.append(d);
  }
  if (typeof renderAnswer === 'function') {
    const prev = renderAnswer;
    renderAnswer = function () { hush(); beforeJump(); const out = prev.apply(this, arguments); try { addTools(); } catch (e) {} return out; };
  }
  /* 「沒有幫到我」：回報之外，接著給相近的題目和換個說法的入口 */
  document.addEventListener('click', e => {
    const no = e.target.closest && e.target.closest('.fb-no'); if (!no) return;
    const b = board(), rec = window.__lastShown; if (!b || !rec || b.querySelector('.fb-more')) return;
    let near = []; try { near = window.Dialogue.localNear(rec.q, 4, null, rec.a.title); } catch (x) {}
    const d = document.createElement('div'); d.className = 'fb-more';
    d.innerHTML = '<h3>' + (near.length ? '您想問的是下面哪一題嗎？' : '換個說法再問一次') + '</h3>' + near.map(x => '<button type="button" class="qbtn" data-q="' + E(x) + '">' + E(x) + '</button>').join('') + '<p>都不是的話，把情況多說一點，例如團體類型、發生什麼事、想知道什麼，小屏會更容易聽懂。</p><button type="button" class="btn ghost small" data-refocus>我再說清楚一點</button>';
    const at = b.querySelector('.fb-bar'); if (at) at.after(d); else b.append(d);
  });
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('[data-refocus]')) { const q = $s('#q'), rec = window.__lastShown; if (q) { if (rec && !q.value) q.value = rec.q; q.focus(); q.setSelectionRange && q.setSelectionRange(q.value.length, q.value.length); } }
    const a = e.target.closest && e.target.closest('a[data-go]'); if (a && typeof goTo === 'function') { e.preventDefault(); goTo(a.dataset.go, a.dataset.sub); }
  });

  /* ---------- 其他頁面的「問小屏」 ---------- */
  const pop = document.createElement('div'); pop.className = 'askpop'; pop.hidden = true;
  pop.innerHTML = '<form hidden aria-label="問小屏"><label for="askpop-q">想問什麼？</label><div><input id="askpop-q" maxlength="200" autocomplete="off" placeholder="例如：協會多久要改選？"><button class="btn" type="submit">詢問</button></div></form><button type="button" class="askpop-b" aria-expanded="false">' + ICO.chat + '問小屏</button>';
  document.body.append(pop);
  const pf = pop.querySelector('form'), pb = pop.querySelector('.askpop-b'), pq = pop.querySelector('input');
  const openPop = on => { pf.hidden = !on; pb.setAttribute('aria-expanded', String(on)); if (on) pq.focus(); };
  pb.addEventListener('click', () => openPop(pf.hidden));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pf.hidden) { openPop(false); pb.focus(); } });
  document.addEventListener('pointerdown', e => { if (!pf.hidden && !pop.contains(e.target)) openPop(false); });
  pf.addEventListener('submit', e => { e.preventDefault(); const q = pq.value.trim(); if (!q) return; pq.value = ''; openPop(false); location.hash = 'home'; setTimeout(() => { const i = $s('#q'); if (i) { i.value = q; $s('#askform').requestSubmit(); } }, 90); });
  const showPop = () => { const h = (location.hash || '#home').slice(1); pop.hidden = !/^(biz|meet|law|search|forms|apply|contact)$/.test(h); if (pop.hidden) pf.hidden = true; };
  window.addEventListener('hashchange', showPop); showPop();

  /* ---------- 字的大小（2026-12-23）：不少協會幹部年紀大、用手機看；網頁一打開就先套用（index.html 開頭），不會先小再變大 ---------- */
  (function () {
    const bar = $s('.top-in'), nav = $s('.top-in .nav'); if (!bar || !nav) return;
    const NAMES = ['標準', '大', '特大'], b = document.createElement('button'); let n = root.classList.contains('fz2') ? 2 : root.classList.contains('fz1') ? 1 : 0;
    const draw = () => { b.innerHTML = '<span aria-hidden="true">字</span>' + (n === 2 ? '還原' : n === 1 ? '再大' : '放大'); b.setAttribute('aria-label', '字的大小，現在是' + NAMES[n] + '，按一下改成' + NAMES[(n + 1) % 3]); };
    b.type = 'button'; b.id = 'fontbtn'; draw();
    b.addEventListener('click', () => { n = (n + 1) % 3; root.classList.toggle('fz1', n === 1); root.classList.toggle('fz2', n === 2); try { if (n) localStorage.setItem('pcg-font', String(n)); else localStorage.removeItem('pcg-font'); } catch (e) {} draw(); });
    bar.insertBefore(b, nav);
  })();
  /* ---------- 說話輸入 ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, row = $s('#askform .askrow'), qi = $s('#q');
  if (SR && row && qi) {
    const m = document.createElement('button'); m.type = 'button'; m.className = 'askmic'; m.innerHTML = ICO.mic + '<span class="sr">用說的</span>'; m.title = '用說的'; m.setAttribute('aria-pressed', 'false');
    row.insertBefore(m, row.querySelector('button[type=submit]'));
    let rec = null, ph = ''; const end = t => { m.setAttribute('aria-pressed', 'false'); qi.placeholder = t || ph; if (t) setTimeout(() => { qi.placeholder = ph; }, 5000); rec = null; };
    m.addEventListener('click', () => {
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      hush(); ph = ph || qi.placeholder; try { rec = new SR(); } catch (e) { return void m.remove(); }
      rec.lang = 'zh-TW'; rec.interimResults = true; rec.maxAlternatives = 1; let got = '';
      rec.onresult = e => { got = [...e.results].map(r => r[0].transcript).join(''); qi.value = got; };
      rec.onerror = e => { const c = e.error; if (c === 'service-not-allowed' || c === 'language-not-supported') m.remove(); end(c === 'not-allowed' ? '沒有麥克風權限，請用打字的' : c === 'no-speech' ? '沒有聽到聲音，再試一次' : '這次沒聽清楚，請再試一次或用打字的'); };
      rec.onend = () => { if (!rec) return; end(got ? '' : '沒有聽到聲音，再試一次'); if (got) { const s = $s('#sug'); if (s) s.hidden = true; } };
      m.setAttribute('aria-pressed', 'true'); qi.value = ''; qi.placeholder = '請說話，說完會自動停止'; try { rec.start(); } catch (e) { end(); }
    });
  }

  if (qi && window.matchMedia && matchMedia('(max-width:640px)').matches) qi.placeholder = '輸入問題或團體名稱'; // 手機輸入框窄，長的提示文字會被切掉

  /* ---------- 分享連結：#ask=問題 ---------- */
  (function () {
    const m = location.hash.match(/^#ask=(.+)$/); if (!m) return; let q = ''; try { q = decodeURIComponent(m[1]).trim().slice(0, 80); } catch (e) { return; }
    try { history.replaceState(null, '', location.pathname + location.search + '#home'); } catch (e) {} if (typeof route === 'function') route(); if (!q) return;
    const t0 = Date.now(); (function go() {
      let ok = false; try { ok = STORE.kn.rows.length > 0 && keywordQuestions().length > 0; } catch (e) {}
      if (!ok && Date.now() - t0 < 12000) return void setTimeout(go, 150);
      if (!qi || qi.value || window.__lastShown || PII(q)) return; qi.value = q; $s('#askform').requestSubmit();
    })();
  })();

  /* ---------- 首頁：這個月的會務提醒（一般協會）。內容依社會團體財務處理辦法第10、11條、人民團體法第25、26、43條、所得稅法第71、92條 ---------- */
  const BOOK = ['上年度的決算', '理事會要在3月底前編好上年度的工作報告和會計報告，並先送監事會審核。', '決算怎麼辦理', 'm-finance', '上年度的決算，3月底前要編好，並先送監事會審核。'];
  const MEETING = ['今年的會員大會', '每年至少要開一次，15日前通知會員，並報請縣府派員列席。', '會員大會怎麼開', 'm-assembly', '會員大會每年至少要開一次，今年開過了嗎？'];
  const HALF = n => ['理事會、監事會', '每6個月至少各開一次，' + n + '的還沒開，記得在7日前寄出通知。', '理事會多久要開一次', 'm-board', '理事會、監事會每6個月至少各開一次。'];
  const PLAN = ['明年的工作計畫和預算', '理事會要在年底以前編好，再提會員大會通過、報縣府備查。', '工作計畫和預算什麼時候要編', 'm-finance', '明年的工作計畫和預算，理事會要在年底以前編好。'];
  const MONTHS = { 1: [BOOK, ['扣繳憑單', '去年付過薪水、講師費並扣了稅的，1月底前要申報扣繳憑單。', '講師費要扣稅嗎', '', '去年付過薪水、講師費並扣了稅的，1月底前要申報扣繳憑單。']], 2: [BOOK, MEETING], 3: [BOOK, MEETING], 4: [MEETING, HALF('上半年')], 5: [['所得稅申報', '5月1日到31日申報上一年度的所得；符合免稅條件的協會也要申報。', '協會每年要申報所得稅嗎', '', '5月1日到31日申報所得稅，符合免稅條件的協會也要申報。'], MEETING], 6: [HALF('上半年'), MEETING], 7: [MEETING, HALF('下半年')], 8: [MEETING, HALF('下半年')], 9: [HALF('下半年'), MEETING], 10: [PLAN, MEETING], 11: [PLAN, MEETING], 12: [PLAN, MEETING] };
  const mt = document.getElementById('monthtip');
  window.PTMonth = MONTHS[new Date().getMonth() + 1]; /* 櫃檯小舞台桌上的小驚喜也說這幾則 */
  if (mt) {
    const m = new Date().getMonth() + 1;
    mt.innerHTML = '<h2>' + m + '月的會務提醒</h2><div class="mtips">' + MONTHS[m].map(x => '<div class="mtip"><b>' + E(x[0]) + '</b><p>' + E(x[1]) + '</p><div><button type="button" data-mt-ask="' + E(x[2]) + '">怎麼做</button>' + (x[3] ? '<button type="button" data-mt-go="' + x[3] + '">要準備的文件</button>' : '') + '</div></div>').join('') + '</div><p class="meta">以一般協會為準；合作社、公會的規定不同，可以直接問小屏。</p>'; mt.hidden = false;
    mt.addEventListener('click', e => { const a = e.target.closest('[data-mt-ask]'), g = e.target.closest('[data-mt-go]'); if (a) { const q = a.dataset.mtAsk; if (typeof siteReady !== 'undefined' && !siteReady) holdAsk(q, () => ask(q)); else ask(q); } else if (g) goTo('apply', g.dataset.mtGo); });
  }

  /* ---------- 會務辦理頁：期限試算 ---------- */
  const mb = document.getElementById('meetbody'); let dates = null;
  if (mb && window.DeadlineCalc) {
    const p = document.createElement('section'); p.className = 'panel'; p.id = 'm-dates';
    p.innerHTML = '<h2>期限試算</h2><p class="lead">選一件事、填一個日期，就會列出每一步最晚哪一天要做，還可以加進手機行事曆。</p><div></div>'; mb.before(p); dates = window.DeadlineCalc.mount(p.querySelector('div'));
  }

  /* ---------- 團體卡片：這一屆什麼時候要改選（人民團體選舉罷免辦法第21條：任期屆滿前一個月內辦理，確有困難可申請延長，最多三個月） ---------- */
  if (typeof groupCard === 'function' && window.DeadlineCalc) {
    const card = groupCard, ymd = d => d.getUTCFullYear() + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日', btn = (attr, v, t) => '<button type="button" ' + attr + '="' + E(v) + '">' + t + '</button>';
    groupCard = function (r, hit) {
      const html = card(r, hit);
      try {
        if (!r || r.s === '已解散' || r.t === '合作社' || !/^\d{4}-\d\d-\d\d$/.test(r.te || '')) return html;
        const w = window.DeadlineCalc.calc('term', r.te).find(x => x.from), left = Math.round((w.when - Date.now()) / 864e5), span = ymd(w.from) + '到' + ymd(w.when);
        const box = left > 120 ? '<p>下次改選：' + span + '之間。</p>'
          : left >= 0 ? '<p><b>這一屆任期到' + ymd(w.when) + '。</b>要在' + span + '之間改選，會員大會15日前通知會員。</p><div>' + btn('data-gt-calc', r.te, '算每一步的日期') + btn('data-gt-go', 'm-elect', '要準備的文件') + '</div>'
          : '<p>名冊登記的任期到' + ymd(w.when) + '為止。已經改選完成的，請確認改選資料有沒有報縣府；還沒改選的，請儘快洽承辦人員。</p><div>' + btn('data-gt-ask', '超過任期沒改選怎麼辦', '過了任期還沒改選怎麼辦') + '</div>';
        return html.replace(/<\/div>\s*$/, '<div class="gterm' + (left <= 120 ? ' is-soon' : '') + '">' + box + '</div></div>');
      } catch (e) { return html; }
    };
    document.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('[data-gt-calc],[data-gt-go],[data-gt-ask]'); if (!b) return;
      if (b.dataset.gtAsk) { try { if (location.hash && location.hash !== '#home') goTo('home'); } catch (x) {} ask(b.dataset.gtAsk); }
      else if (b.dataset.gtGo) goTo('apply', b.dataset.gtGo);
      else { goTo('meet', 'm-dates'); if (dates) dates.set('term', b.dataset.gtCalc); }
    });
  }

  /* ---------- 離線快取（sw.js）：第二次打開不用再等四百多個檔案 ---------- */
  try {
    const qs = new URLSearchParams(location.search), sw = navigator.serviceWorker;
    if (sw && qs.has('nosw')) { sw.getRegistrations().then(l => l.forEach(r => r.unregister())); caches.keys().then(l => l.filter(k => /^pcg-/.test(k)).forEach(k => caches.delete(k))); }
    else if (sw && (qs.has('sw') || (location.protocol === 'https:' && !navigator.webdriver))) window.addEventListener('load', () => setTimeout(() => {
      sw.register('sw.js').then(() => sw.ready).then(r => { if (r.active) r.active.postMessage({ type: 'warm', urls: [...document.scripts].map(s => s.src).filter(Boolean) }); }).catch(() => {});
    }, 2500));
  } catch (e) {}

  const css = document.createElement('style');
  css.textContent = '#fontbtn{flex:none;font:inherit;font-size:.95rem;font-weight:700;min-height:44px;padding:6px 14px;border:1.5px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);cursor:pointer;white-space:nowrap}#fontbtn span{font-size:1.2em;margin-right:3px;color:var(--primary)}#fontbtn:hover{border-color:var(--primary)}@media (min-width:901px){html.fz2 .top .brand b{font-size:20px}html.fz2 .top .nav a{font-size:17px;padding:8px 9px}html.fz1 .top .nav a{padding:8px 10px}}@media (min-width:901px) and (max-width:1180px){.top .top-in{gap:12px;padding:12px 16px}.top .nav a{padding:8px 7px;font-size:.9rem}html.fz1 .top .top-in,html.fz2 .top .top-in{flex-wrap:wrap}html.fz1 #fontbtn,html.fz2 #fontbtn{margin-left:auto}html.fz1 .top .nav,html.fz2 .top .nav{width:100%;margin-left:0}}@media (min-width:901px) and (max-width:1000px){.top .top-in{flex-wrap:wrap}.top .nav{width:100%;margin-left:0}#fontbtn{margin-left:auto}}@media (max-width:900px){#fontbtn{margin-left:auto}}@media (max-width:520px){#fontbtn{padding:4px 10px}html .top .brand{gap:10px;min-width:0}html .top .brand b{font-size:17.5px}html .top .brand small{font-size:13px}}@media (max-width:384px){html .top .brand{gap:8px}html .top .brand b{font-size:15.5px}html .top .brand svg{width:36px;height:36px}}#print-sheet{display:none}@media print{html.print-one body>*:not(#print-sheet){display:none!important}html.print-one #print-sheet{display:block;color:#000;background:#fff;font-size:12pt;line-height:1.75}#print-sheet *{color:#000!important;background:none!important;box-shadow:none!important}#print-sheet h1{font-size:17pt;margin:0 0 10pt}.ps-a{white-space:pre-wrap}.ps-foot{margin-top:18pt;border-top:1px solid #999;padding-top:6pt;font-size:9.5pt}#print-sheet .dc-list li{break-inside:avoid;opacity:1;padding-bottom:7pt}#print-sheet .dc-what p{margin:0 0 2pt}#print-sheet .dc-list{border-left:0;margin-top:8pt}#print-sheet .dc-list li::before{display:none}}'
    + '@media (max-width:900px){.top{transition:transform .22s ease}.hdr-up .top{transform:translateY(-101%)}html.hdr-up{scroll-padding-top:calc(env(safe-area-inset-top,0px) + 14px)}}@media (prefers-reduced-motion:reduce){.top{transition:none!important}}'
    + '.atools{display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;margin:10px 0 0 -10px}.atools button{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:.93rem;color:var(--muted);background:none;border:0;border-radius:10px;padding:8px 10px;min-height:42px;cursor:pointer}.atools button:hover,.atools button[aria-pressed=true]{background:var(--soft2);color:var(--primary)}.atools button:focus-visible,.askmic:focus-visible,.askpop-b:focus-visible{outline:3px solid var(--sun);outline-offset:2px}.at-msg{font-size:.9rem;color:var(--muted);padding-left:6px}#board.ac-wait .atools{display:none}.at-msg:empty{display:none}@media (max-width:640px){.atools{display:grid;grid-template-columns:repeat(auto-fit,minmax(4.3em,1fr));gap:0;margin:12px 0 0;font-size:.84rem}.atools button{flex-direction:column;justify-content:center;gap:3px;font-size:inherit;line-height:1.3;padding:8px 0;white-space:nowrap}.at-msg{grid-column:1/-1;padding:6px 2px 0;font-size:.95rem}}.fb-bar .fb-yes,.fb-bar .fb-no{border-color:var(--line)!important;border-width:1.5px!important;min-height:42px}.fb-bar .fb-yes:hover,.fb-bar .fb-no:hover{border-color:var(--primary)!important}'
    + '.fb-more{margin-top:14px;padding:14px 16px;border-radius:14px;background:var(--soft2)}.fb-more h3{margin:0 0 8px;font-size:1rem}.fb-more p{margin:8px 0;color:var(--muted);font-size:.95rem}'
    + '.askpop{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:26;display:flex;flex-direction:column;align-items:flex-end;gap:10px}.askpop[hidden]{display:none}.askpop-b{display:inline-flex;align-items:center;gap:8px;font:inherit;font-weight:700;color:var(--primary-ink);background:var(--primary);border:2px solid var(--surface);border-radius:999px;padding:11px 18px;min-height:48px;cursor:pointer;box-shadow:0 8px 20px -8px rgba(40,20,8,.55)}.askpop form{width:min(380px,calc(100vw - 32px));box-sizing:border-box;background:var(--surface);border:2px solid var(--primary);border-radius:18px;padding:14px 16px;box-shadow:0 14px 34px -12px rgba(40,20,8,.5)}.askpop form[hidden]{display:none}.askpop label{display:block;font-weight:700;margin-bottom:8px}.askpop form div{display:flex;gap:8px}.askpop input{flex:1;min-width:0;font:inherit;border:2px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface);color:var(--ink)}.askpop input:focus{border-color:var(--primary);outline:none}@media print{.askpop{display:none!important}}'
    + '.mtips{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.mtip{background:var(--surface);border:1px solid var(--line);border-left:6px solid var(--sun);border-radius:16px;padding:14px 18px}.mtip b{font-size:1.08rem}.mtip p{margin:4px 0 8px;color:var(--muted)}.mtip div{display:flex;flex-wrap:wrap;gap:4px 18px}.mtip button{font:inherit;font-weight:700;color:var(--primary);background:none;border:0;padding:8px 0;min-height:42px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}@media (max-width:640px){.mtips{grid-template-columns:1fr}}'
    + '.gterm{margin-top:12px;padding-top:12px;border-top:1px dashed var(--line);color:var(--muted)}.gterm p{margin:0}.gterm.is-soon{color:var(--ink)}.gterm div{display:flex;flex-wrap:wrap;gap:4px 18px}.gterm button{font:inherit;font-weight:700;color:var(--primary);background:none;border:0;padding:8px 0;min-height:42px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}'
    + '.askmic{flex:none;width:50px;display:grid;place-items:center;border:2px solid var(--line);background:var(--surface);color:var(--primary);border-radius:14px;cursor:pointer}.askmic[aria-pressed=true]{background:var(--primary);color:var(--primary-ink);border-color:var(--primary)}@media (max-width:640px){.askmic{width:46px}}@media (max-width:640px){.askpop-b{padding:9px 15px;min-height:44px}}';
  document.head.append(css);
  window.SiteTools = { shareLink, askOf, paintKeep, plainOf, tuck, dates: (kind, day) => dates && dates.set(kind, day) };
})();
