/* 答案把關與回報：
   1. 信心不足就不硬答：內建「流程型」答案（例如「會員大會怎麼開」）被拿來回答「可不可以／最晚何時／誰／幾個」這類
      具體問題時，不直接顯示，改列出「您是不是要問以下相關的問題？」讓民眾點選。
   2. 每則答案下方加「這個答案沒有幫到我」回報按鈕，送進待處理問題（GitHub Issue → Notion 佇列），不含個資。 */
(function () {
  const NFK = s => String(s || '').normalize('NFKC').replace(/\s+/g, '').replace(/臺/g, '台');
  const SPECIFIC = /可以|可不可以|能不能|能否|是否|最晚|最遲|幾月|幾天|幾日|多久|多少|幾個|幾人|幾位|幾次|誰|哪個|哪一個|哪裡|向誰|算不算|有沒有|會不會|要不要|需不需要|一定要|顏色|尺寸|多大|多高|多寬|多長|多重|多厚|幾公分|幾公尺|高度|寬度|字體|幾號字|紙質|材質|厚度|嗎[?？]?$/;
  const HOWTO = /怎麼|如何|怎樣|流程|步驟|程序|手續|要準備|準備什麼|文件|資料|表單|書表/;
  const grams = s => { const t = NFK(s).replace(/[^一-鿿0-9a-z]/gi, ''); const g = new Set(); for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2)); return g; };
  function similar(q, limit) {
    const list = (typeof window.keywordQuestions === 'function' && window.keywordQuestions()) || [];
    const qg = grams(q); if (!qg.size) return [];
    const scored = [];
    const min = arguments[2] || 0.25;
    for (const c of list) { const cg = grams(c); let n = 0; for (const x of cg) if (qg.has(x)) n++; const s = n / Math.sqrt(cg.size * qg.size || 1); if (n >= 2 && s >= min) scored.push([s, c]); }
    scored.sort((a, b) => b[0] - a[0]);
    const out = [], seen = new Set();
    for (const [, c] of scored) { const h = NFK(c).slice(0, 6); if (seen.has(h)) continue; seen.add(h); out.push(c); if (out.length >= limit) break; }
    return out;
  }
  /* ── 理解強化第1輪 ──────────────────────────────────────────────
     A. 兩種團體互相比較（「社區發展協會跟公會的出席門檻一樣嗎」）：答案沒有同時談到兩種團體，就不硬答，改出選單。
     B. 一句話問兩件事（「理事長一任幾年，還有最多可以連任幾次」）：把兩個小問題分開，各自用已核對的答案回答，
        合在一起顯示；只答得出一半時，明講另一半沒有把握。
     C. 前半是自我介紹、後半才是問題（「我是新上任的總幹事…請問預算什麼時候送」）：答案如果是被自我介紹帶走的，改答後半的問題。
     只重組既有的已核對答案，不新增任何內容。 */
  const TYPES = [['合作社', /合作社/], ['社區發展協會', /社區發展協會|社區協會/], ['公會', /公會|商業會|工業會|職業團體/], ['工會', /工會/], ['基金會', /基金會|財團法人/], ['協會', /協會|社會團體|社團(?!法人)/]];
  const typesOf = t => { let x = NFK(t); const out = []; for (const [n, re] of TYPES) { if (re.test(x)) { out.push(n); x = x.replace(new RegExp(re.source, 'g'), '＿'); } } return out; };
  // A type explicitly ruled out at the start of its own clause is not a second comparison target.
  const comparisonTypes = s => typesOf(s.replace(/(^|[，,。；;])(?:也)?(?:不是|並非|不屬於)(?:一般|工商)?(?:商業(?:同業)?公會|工業(?:同業)?公會|公會|工會|社區發展協會|社會團體|協會|合作社|基金會)(?=$|[，,。；;])/g, '$1'));
  const COMPARE = /有不同嗎|有沒有不同|有不一樣嗎|有沒有不一樣|一樣嗎|一不一樣|一樣不一樣|有沒有一樣|相同嗎|是否相同|有什麼不同|有何不同|有什麼不一樣|哪裡不同|哪裡不一樣|差別|差在哪|差異|有什麼差|怎麼分|(跟|和|與).{2,14}(一樣|相同)|比較|各是|各要|各幾|各多|各有|各自|分別/;
  const ASK = /[?？]|嗎|呢$|怎麼|如何|怎樣|可以|可不可以|能不能|能否|是否|幾|多久|多少|誰|哪|什麼|甚麼|啥|要不要|需不需要|有沒有|會不會|算不算|一定要|^.{0,6}要.{1,8}還是.{1,8}$/; // 理解把關第48輪：「章程要自己寫還是有範本」二選一也是問句
  const fixedUnknown = q => { try { if (typeof reportUnanswered === 'function') reportUnanswered(q); } catch (e) {}
    return { category: '其他', title: '抱歉，這個問題難倒小屏了', summary: '抱歉，這個問題難倒小屏了，小屏暫時無法回答喔！建議您先電洽承辦人員詢問～縣府總機 08-7320415 轉社會處承辦人', notes: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }, { label: '回到常見問題', view: 'home', sub: '' }], unanswered: true, guarded: true }; };
  const menu = (q, first) => { const rel = [...(first ? [first] : []), ...similar(q, 6).filter(x => x !== first && NFK(x) !== NFK(q))].slice(0, 7); // 2026-11-28：不要把民眾原句列成選項（點了又回到同一個選單）
    if (!rel.length) return fixedUnknown(q);
    return { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
      summary: '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。請點選下面最接近您想問的問題；都不是的話，請換個說法再問一次，或電洽承辦人員。',
      related: rel, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'guard-menu' }, guarded: true }; };
  const textOf = a => NFK([a.title, a.summary, (a.notes || []).join(''), (a.steps || []).map(x => Array.isArray(x) ? x.join('') : x).join('')].join('｜'));
  function compareGuard(q, a) {
    if (!a || a.unanswered || a.guarded || /您是不是要問|想先確認|分開看|分別/.test(a.title || '')) return null;
    const t = NFK(q); if (!COMPARE.test(t)) return null;
    const ty = comparisonTypes(String(q || '').normalize('NFKC').replace(/\s+/g, '')); if (ty.length < 2) return null;
    const at = textOf(a);
    if (ty.every(n => TYPES.find(x => x[0] === n)[1].test(n === '協會' ? at.replace(/社區發展協會|社區協會/g, '＿') : at))) return null; // 答案兩種團體都有談到
    return menu(q, null);
  }
  function compareTopic(q, a) {
    if (!a || a.unanswered || a.guarded || !window.AnswerArbiter || /您是不是要問|想先確認/.test(a.title || '')) return null;
    const t = NFK(q); if (!COMPARE.test(t)) return null;
    const ty = comparisonTypes(String(q || '').normalize('NFKC').replace(/\s+/g, '')); if (ty.length < 2) return null;
    const SKIP = /^(協會|合作社|社區發展協會|理事|監事|會員|社員|理事會|監事會|會員大會|社員大會|理事長|會員代表|名額|法人|成立)$/;
    const tp = window.AnswerArbiter.topicsOf(t).filter(x => !SKIP.test(x)); if (!tp.length) return null;
    const has = x => { const at = new Set(window.AnswerArbiter.topicsOf(textOf(x))); return tp.every(k => at.has(k)); };
    if (has(a)) return null;
    try { const f = typeof focusedQuestionAnswer === 'function' ? focusedQuestionAnswer(typeof normalizeQuestion === 'function' ? normalizeQuestion(q) : q) : null;
      if (f && f.questionState && f.questionState.domain === 'mixed' && has(f)) return { ...f, direct: true, guarded: true }; } catch (e) {}
    return menu(q, null);
  }
  const PART_RULES = ['founderCount', 'socialRegionalNameAnswer', 'socialNameRestrictionAnswer', 'coopAnnualReportsAnswer', 'communityAnnualPlanAnswer', 'coopSurplusDistributionAnswer', 'socialBoardProxyAnswer', 'socialDissolutionVoteAnswer', 'coopDissolutionVoteAnswer', 'socialMemberExpulsionVoteAnswer', 'coopMemberExpulsionAnswer', 'socialMembershipFeeRefundAnswer', 'coopVoluntaryWithdrawalAnswer', 'socialBoardQuorumAnswer', 'socialQuorumAnswer', 'proxyRatioAnswer', 'socialProxyAnswer', 'coopProxyAnswer', 'accountingBasisAnswer', 'boardSeatAnswer', 'taxRegistrationAnswer'];
  function resolvePart(p) {
    try {
      const nq = typeof normalizeQuestion === 'function' ? normalizeQuestion(p) : p;
      let r = typeof verifiedRoundAnswer === 'function' ? verifiedRoundAnswer(nq, { catalog: (typeof STORE !== 'undefined' && STORE.forms && STORE.forms.catalog) || undefined }) : null;
      if (!r || typeof r !== 'object' || !r.title) { r = null; for (const f of PART_RULES) { try { const fn = eval('typeof ' + f + "==='function'?" + f + ':null'); const v = fn && fn(nq); if (v && v.title) { r = v; break; } } catch (e) {} } }
      if (!r || typeof r !== 'object' || !r.title) r = typeof focusedQuestionAnswer === 'function' ? focusedQuestionAnswer(nq) : null;
      if (!r || !r.title || !r.summary || r.unanswered || /您是不是要問|想先確認|難倒小屏|請選擇|不是這個櫃檯/.test(r.title)) return null;
      if (r.questionState && /clarify|menu/.test(r.questionState.focus || '')) return null;
      if (window.AnswerArbiter) { const sc = window.AnswerArbiter.score(nq, r, null); if (!(sc.s >= 0.6)) return null; }
      return r;
    } catch (e) { return null; }
  }
  const headOf = p => { const m = p.match(/^(.{2,14}?)(?:的話|怎麼|如何|怎樣|可以|可不可以|能不能|能否|是否|要不要|需不需要|有沒有|會不會|幾|多久|多少|誰|哪|什麼|嗎)/); return m ? m[1].replace(/[要是的]$/, '') : ''; };
  function splitAsk(q) {
    let raw = String(q || '').normalize('NFKC').trim();
    /* 理解把關1201-22：「理事長任期幾年可以連任幾次」中間沒有逗號，也當成兩個問題；「可以當幾年」＝任期幾年；後半「最多幾屆／可以做幾屆」＝可以連任幾次 */
    if (raw.length <= 40 && /(理事長|會長|理事|監事|理監事|理事主席)/.test(raw) && !/常務/.test(raw)) {
      raw = raw.replace(/(理事長|會長|理事主席|常務理事|常務監事|理事|監事|理監事)(一次|一任|一屆)?(最多|最長)?(可以|能|可)?(當|做|擔任)(幾年|多久|多少年)/, '$1任期幾年')
        .replace(/(任期|一任|一屆|每屆|每任)(是|有|為)?(幾年|多久|多長|多少年)(?=(那|又|還有|然後)?(最多|總共|一共)?(可以|可不可以|能不能|能|可)?(再)?(連任|連選|做幾屆|當幾屆|做幾任|當幾任|幾屆|幾任))/, '$1$2$3，');
      if (/(任期|一任|一屆)(是|有|為)?(幾年|多久|多長|多少年)[，,?？]/.test(raw)) raw = raw.replace(/[，,?？](那|又|還有|然後)?(最多|總共|一共)?(可以|可不可以|能不能|能|可)?(再)?(連任|做|當)?幾(屆|任)[?？嗎呢]*$/, '，可以連任幾次');
    }
    /* 理解把關1207-53：「想把協會改名字，也想修改宗旨，要怎麼辦」兩件要辦的事共用最後的「要怎麼辦」→ 拆成兩個問句（前後兩段本身都不是問句才拆） */
    { const m53 = raw.match(/^(.{4,24}?)[，,](也|還|同時|另外也|另外)(想|要|打算|準備)(要)?(.{2,16}?)[，,]?(要)?(怎麼辦|怎麼做|怎麼處理|如何辦理)[?？]?$/);
      if (m53 && !ASK.test(m53[1]) && !ASK.test(m53[5]) && /(改|換|變更|修改|更改|調整|辦|申請|成立|設立|搬|遷|增加|新增|取消|刪除)/.test(m53[1] + m53[5])) raw = m53[1] + '要' + m53[7] + '，' + m53[5] + '要' + m53[7]; }
    if (raw.length < 12 || raw.length > 90) return null;
    const chunks = raw.split(/[?？。；;！!,，]+|另外|還想問|還有(?=.{4})|順便問|再請問|以及(?=.{6})/).map(x => x.trim().replace(/^(那|那麼|請問|想請問|想問|然後|而且|又|再來|也想知道|想知道)/, '')).filter(x => x.length >= 2);
    const parts = []; let bg = '';
    /* 理解把關1202-46：「好幾年沒改選」「十幾年沒開會」是背景描述，不是在問幾年（同 deq39） */
    /* 理解把關第59輪：「前任什麼都沒交接」「誰都不肯接」的「什麼都／誰都」是在描述狀況，不是問句 */
    const bgYears = c => c.replace(/(十|好|最近|這|(?<![提之以])前|(?<!最)近|過去|已經)幾(年|個月|次|屆)|幾(年|個月)(前|來|了)/g, '').replace(/(什麼|甚麼|啥|誰|哪裡)(都|也)(沒|不|要|找不到)/g, '');
    /* 理解把關1207-55：「合作社跟協會的理事長是同一人，可以嗎，要報哪個單位」：單獨的「可以嗎／行嗎」是在問前一句，不是背景 */
    const TAG55 = /^(可以|可不可以|能不能|行不行|好不好|對不對|合法|違法|可|行|能|好|對|OK|ok)(嗎|嘛|麼|呢)?$/;
    for (const c of chunks) { if (ASK.test(bgYears(c)) && c.length >= 4) { parts.push({ bg, ask: c }); bg = ''; } else if (TAG55.test(c) && bg.length >= 4 && !ASK.test(bgYears(bg))) { parts.push({ bg: '', ask: bg + c }); bg = ''; } else bg += c; }
    if (bg && parts.length) parts[parts.length - 1].tail = bg;
    return parts;
  }
  function compound(q, a) {
    if (!a || a.guarded || (a.questionState && /clarify|menu|compound/.test(a.questionState.focus || ''))) return null;
    /* 理解把關1130-15：內文開頭的「分別」要是「分別回答／分別說明」才算已經分開答；「辭職要…並分別經理事會或監事會決議」只是條文用字，不算 */
    if (/您是不是要問|想先確認|分開看|分別|兩件事|不是這個櫃檯/.test(a.title || '') || /您是不是要問|想先確認|分開看|分別(回答|說明|來看|是|如下)|兩件事|不是這個櫃檯/.test((a.summary || '').slice(0, 30))) return null;
    if (typeof verifiedRoundAnswer !== 'function') return null;
    const parts = splitAsk(q); if (!parts) return null;
    const whole = NFK(q);
    const gt = typesOf(whole);
    const withType = (p, ref) => { if (typesOf(p).length) return p; const rt = typesOf(ref || ''); const g = rt.length === 1 ? rt[0] : (gt.length === 1 ? gt[0] : ''); return g ? g + p : p; };
    /* C. 自我介紹＋問題 */
    if (parts.length === 1 && parts[0].bg && !parts[0].tail) {
      const bg = parts[0].bg, ask = parts[0].ask;
      if (!/^(我是|我們是|我剛|我才剛|本人是|我在|我目前|我今年|我現在是)/.test(bg) || /如果|假如|要是|萬一|但是|可是|不過|結果/.test(bg) || ask.length < 8 || a.unanswered) return null;
      const B = resolvePart(withType(ask, bg)); if (!B || B.title === a.title) return null;
      const hit = (title, text) => { const tt = NFK(title); let n = 0; for (const g of grams(text)) if (tt.includes(g)) n++; return n; };
      if (!(hit(a.title, bg) >= 2 && hit(B.title, ask) > hit(a.title, ask))) return null; // 原答案不是被自我介紹帶走的，就不動
      return { ...B, direct: true, guarded: true };
    }
    /* 2026-12-13 一句話問三件事（「理事長任期一屆幾年，可以連任幾次，連任需要大會同意嗎」「協會成立要幾個發起人，籌備會要開幾次，多久要開成立大會」）：
       每一件分開找已核對的答案（後面幾件省略主詞時補上前面的職稱或開頭），三件答案都不一樣而且都有談到該件的主題才合在一起；
       三件裡只答得出兩件時，答那兩件，並明講另一件小屏沒有把握。只重組既有答案，不新增內容。 */
    if (parts.length === 3) {
      const ps = parts.map(x => ((x.bg || '') + x.ask + (x.tail || '')).trim());
      if (ps.some(x => x.length < 4)) return null;
      const ROLE3 = /理事長|常務理事|常務監事|理事主席|理事|監事|總幹事|會員代表|會員|社員|理事會|監事會|會員大會|大會|發起人|籌備會/;
      const role3 = (ps[0].match(ROLE3) || [''])[0], h3 = headOf(ps[0]);
      const g2 = t => { const x = NFK(t).replace(/[^一-鿿0-9a-z]/gi, ''); const o = []; for (let k = 0; k < x.length - 1; k++) o.push(x.slice(k, k + 2)); return o; };
      const STOP3 = /可不可以|可以|能不能|能否|是否|怎麼辦|怎麼|如何|怎樣|什麼|甚麼|要不要|需不需要|有沒有|會不會|幾|多少|多久|嗎|呢|要|需要|一定/g;
      const cov3 = (ans, part) => { const gs = g2(NFK(part).replace(STOP3, '｜')).filter(x => !x.includes('｜')); if (!gs.length) return true; const wt = textOf(ans); const r = gs.filter(x => wt.includes(x)).length / gs.length;
        const um = NFK(part).match(/幾(天|日|年|個月|人|位|次)/) || (/幾(個|位|名)?[一-鿿]{0,4}人/.test(NFK(part)) ? [0, '人'] : null); /* 「幾個發起人」也算問人數 */ if (um && r >= 0.3) { const u = { 天: '(?:天|日)', 日: '(?:天|日)', 位: '(?:人|位|名)', 人: '(?:人|位|名)' }[um[1]] || um[1]; if (new RegExp('[0-9一二三四五六七八九十百兩半]+\\s*' + u).test(wt)) return true; }
        return r >= 0.6; };
      const got = ps.map((p0, i) => {
        const tries3 = i === 0 ? [withType(p0)] : [!ROLE3.test(p0) && role3 ? withType(role3 + p0, ps[0]) : '', withType(p0, ps[0]), h3 && !ROLE3.test(p0) ? withType(h3 + p0, ps[0]) : ''];
        for (const c of tries3) { if (!c) continue; const r = resolvePart(c); if (r && cov3(r, p0)) return r; }
        /* 主要答案鏈給了別題（沒談到這一件）時，再直接試專門給拆題用的規則 */
        for (const c of tries3) { if (!c) continue; const nq = typeof normalizeQuestion === 'function' ? normalizeQuestion(c) : c;
          for (const f of PART_RULES) { try { const fn = eval('typeof ' + f + "==='function'?" + f + ':null'); const v = fn && fn(nq); if (v && v.title && v.summary && cov3(v, p0)) return v; } catch (e) {} } }
        return null;
      });
      // 同一則答案已經回答了兩件（例如「理事會多久開一次」的答案也講了出席門檻），重複的那件不另列，也不算沒把握
      for (let i = 1; i < 3; i++) if (got[i] && got.slice(0, i).some(x => x && x.title === got[i].title)) got[i] = 'dup';
      for (let i = 0; i < 3; i++) if (!got[i] && got.some(x => { if (!x || x === 'dup') return false; const qq = /(幾個?人|多少人|人數).{0,6}(開|成會|才算)/.test(ps[i]), hq = /過半數?[^，。；]{0,4}出席|出席[^，。；]{0,8}過半/.test(textOf(x)); return qq ? hq : cov3(x, ps[i]); })) got[i] = 'dup';
      const ok = got.filter(x => x && x !== 'dup');
      if (ok.length < 1 || got.filter(Boolean).length < 2 || (ok.length === 1 && got.includes(null))) return null;
      const blk = (n, x) => '第' + n + '個問題：' + x.title + '\n' + x.summary;
      const st = []; const seen3 = new Set(); for (const x of ok) for (const y of (x.statutes || [])) { if (y && y.title && !seen3.has(y.title)) { seen3.add(y.title); st.push(y); } }
      const base3 = { direct: true, guarded: true, category: '人民團體會務說明', statutes: st, refs: ok.flatMap(x => x.refs || []), notes: [...new Set(ok.flatMap(x => x.notes || []))], questionState: { focus: 'compound' }, steps: [], docs: [], laws: [], related: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }] };
      let n = 0; const body = got.map(x => x && x !== 'dup' ? blk(++n, x) : '').filter(Boolean).join('\n\n');
      if (!got.includes(null)) return ok.length === 1 ? null : { ...base3, title: '您一次問了好幾件事，小屏分開回答', summary: body };
      const miss = ps[got.indexOf(null)];
      return { ...base3, title: '您問了三件事，小屏先回答有把握的兩件', summary: body + '\n\n另外「' + miss + '」這一部分，小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。' };
    }
    /* B. 一句話問兩件事 */
    if (parts.length !== 2) return null;
    const p1 = (parts[0].bg || '') + parts[0].ask; let p2 = (parts[1].bg || '') + parts[1].ask + (parts[1].tail || '');
    if (p1.length < 5 || (p2.length < 5 && !/^(任期|名額)(是)?(多久|幾年|多長|多少|幾個?人?|幾位)$/.test(p2))) return null; /* 理解把關1130-20：後半只有「任期多久」也算第二個問題 */
    /* 理解把關1130-13：後半是「如果章程沒寫呢／萬一章程沒規定怎麼辦」，是前一個問題的條件，不是第二個問題，照原本整句回答 */
    if (p2.length < 20 && /^(那|但是?|可是|不過)?(如果|假如|假設|萬一|要是|若是?)(我們|協會|本會)?的?章程(裡面?|上面?|內|中)?(都|又|也|並)?(沒寫|沒有寫|沒規定|沒有規定|沒訂|沒有訂|沒明定|未規定|未訂)(到|明)?(呢|的話呢?)?$/.test(p2)) return null;
    /* 第3輪：後半換成另一種團體（「…，協會理事長又是怎樣」「…，合作社社員也有戶籍限制嗎」）是在問第二件事，不是承接前半 */
    const ty1 = typesOf(p1), ty2 = typesOf(p2), diffType = ty1.length === 1 && ty2.length === 1 && ty1[0] !== ty2[0];
    const SUF3 = /(又是怎樣|又是怎麼樣|又是如何|又怎樣|又怎麼樣|又如何|也一樣嗎|也是嗎|也是這樣嗎|也相同嗎|也是一樣嗎|也可以嗎|也能嗎|也行嗎|也適用嗎)$/; // 2026-11-28：「…公會會員代表可以委託出席嗎，協會會員也可以嗎」
    if (diffType && SUF3.test(p2) && p2.length < 16) { const k = p1.search(/怎麼|如何|可以|可不可以|能不能|幾|多久|多少|誰|要不要|需不需要|有沒有|會不會|一定要/); const subj = p2.replace(SUF3, '').replace(/的$/, '');
      if (k >= 2 && subj.length >= 2) { const re1 = TYPES.find(x => x[0] === ty1[0])[1], re2 = TYPES.find(x => x[0] === ty2[0])[1];
        p2 = subj.replace(new RegExp(re2.source, 'g'), '') ? subj + p1.slice(k) : p1.replace(new RegExp(re1.source), subj); } }
    /* 第5輪：「…，公會的呢」「…？合作社呢？」後半只有另一種團體的名稱 → 把前半問句的團體換成它，當成第二個問題 */
    const bare5 = /呢$/.test(p2) && p2.length < 12 ? p2.replace(/呢$/, '').replace(/^(那麼|那)/, '').replace(/的$/, '') : '';
    const bareType5 = !!bare5 && diffType && !bare5.replace(new RegExp(TYPES.find(x => x[0] === ty2[0])[1].source, 'g'), '');
    if (bareType5) p2 = p1.replace(new RegExp(TYPES.find(x => x[0] === ty1[0])[1].source), bare5);
    else if (/呢$/.test(p2) && p2.length < 12) { const k = p1.search(/怎麼|如何|可以|可不可以|能不能|幾|多久|多少|誰|要不要|需不需要|有沒有|會不會/); const subj = p2.replace(/呢$/, ''); if (k < 2 || subj.length < 2) return null; p2 = subj + p1.slice(k); }
    /* 理解把關1202-51：前半問會議（大會、理事會）能不能用通訊、書面、視訊方式表決，後半「選舉也可以嗎」換成選舉 → 這是兩件事：
       議案表決和理監事選舉的規定不同，後半改成「選舉可以用（同一方式）嗎」，兩半分開回答（「會員大會可以用通訊投票嗎，選舉也可以嗎」原本只答通訊選舉） */
    let elect51 = false;
    { const m51 = String(parts[1].ask || '').match(/^(那|那麼)?(選舉|改選|選理監事|選理事|選監事|理監事選舉|理監事改選|選理事長)(也|是不是也|也是|是否也|一樣)?(可以|能|行|適用|可行)?(嗎|呢)?$/);
      const k51 = p1.search(/(可以|可不可以|能不能|能否|能)(用|採|改用|採用)?(通訊|書面|視訊|線上|網路|LINE|line|郵寄|傳真|電子)/i);
      if (m51 && k51 >= 2 && /(會員大會|會員代表大會|大會|理事會|監事會|開會|議案|表決)/.test(p1) && !/(選舉|改選|選理|選監|罷免)/.test(p1)) { p2 = m51[2] + p1.slice(k51); elect51 = true; } }
    /* 理解把關第56輪：「委託的人也算出席人數嗎」的「也」後面還有自己的主題（出席人數），不是承接問法 */
    const inh56 = (p2.match(/^.{0,8}?(也|一樣|同樣)(.*)$/) || [])[2];
    /* 理解把關第58輪：「入會費要一樣嗎」的「一樣」前面有自己的主題（入會費、會費、資格），是第二個問題，不是承接問法 */
    const own58 = /^(入會費|常年會費|會費|年費|費用|收費|金額|權利|義務|會員資格|投票權|選舉權|表決權)(要|也|是不是|是否|有沒有)?(要)?(一樣|相同|同樣)/.test(p2);
    if (!elect51 && !own58 && /^.{0,8}(也|一樣|同樣)/.test(p2) && p2.length < 14 && !diffType && !(inh56 && inh56.replace(/(嗎|呢)$/, '').length >= 5 && /(算|計|列入|納入)/.test(inh56))) return null; // 「監事會也可以嗎」這種承接問法，照原本整句回答
    if (/^(如果|假如|要是|萬一)/.test(p1) && !/嗎|呢/.test(parts[0].ask)) return null; // 條件句照原本整句回答
    /* 理解把關1130-12：後半是「如果…可以嗎／有效嗎」這種條件（沒有自己的主題）→ 是前半問題的但書，不是第二個問題，照原本整句回答 */
    const COND12 = /^(但是|可是|不過|但)?(如果|假如|要是|萬一|假設|若是|若)[^，,。？?]{1,14}?(還|也|就|這樣|那)?(可以|可不可以|行|有效|算數|算|合法|能|沒關係|有關係|有影響)(嗎|呢)?$/;
    if (COND12.test(p2) && !diffType) return null;
    const A = resolvePart(withType(p1));
    /* 後半句常省略主詞：依序試「代名詞換成前半的職稱」「補上前半的職稱」「原句」「補上前半的開頭」，第一個答得出來的為準 */
    const ROLE = /理事長|常務理事|常務監事|理事|監事|總幹事|會員代表|會員|社員|理事會|監事會|大會/;
    const role = (p1.match(ROLE) || [''])[0], h = headOf(p1);
    /* 理解把關1130-14：後半只問「可以用 email／LINE／簡訊寄嗎」，前半在講開會通知、大會手冊 → 後半當成「開會通知可以用…寄嗎」 */
    const chan14 = /^(那|那麼)?(可以|可不可以|能不能|能|可否)?(改|只|直接)?用(e-?mail|電子郵件|電郵|line|賴|簡訊|傳真|訊息|群組)/i.test(p2) && /(通知|手冊|議程|開會|大會)/.test(p1) && !/通知/.test(p2) ? '開會通知' + p2.replace(/^(那|那麼)/, '') : '';
    /* 理解把關1130-18：後半只說「如果是視訊呢／改用線上呢」，前半在講理事會、監事會、大會 → 後半當成「（那個會議）可以用視訊開嗎」 */
    const mt18 = (p1.match(/理監事會|理事會|監事會|會員代表大會|會員大會|社員大會|大會/) || [''])[0];
    const vid18 = mt18 && /^(那|那麼|但是?|可是|不過)?(如果|假如|要是|若是?)?(是|改?用|改成?|換成)?(視訊|線上|遠端|LINE|line)(會議|開會|的方式|參加|出席|的話)*(呢|可以嗎|行嗎)?$/.test(String(parts[1].ask || '')) ? withType(mt18 + '可以用視訊開嗎', p1) : '';
    /* 2026-12-25：前半問任期幾年（一屆幾年、可以做幾年），後半只說「可以改成兩年嗎」→ 要改的是任期，不是在問理事長能不能連任 */
    const term25 = /^(那|那麼)?(可以|可不可以|能不能|能)(改成?|改為|訂成?|訂為|變成|縮短成?|縮成|延長成?|延到)?[一二兩三四五六七八九十\d]+年(嗎|呢)?$/.test(p2) && /任期|一屆|一任|每屆|做幾年|當幾年/.test(p1) ? withType('任期' + p2.replace(/^(那麼|那)/, ''), p1) : '';
    const tries = [term25, vid18, chan14, /^[他她它]/.test(p2) && role ? withType(role, p1) + p2.slice(1) : '', !/^[他她它]/.test(p2) && role && !ROLE.test(p2) ? withType(role + p2, p1) : '', /^[他她它]/.test(p2) ? '' : withType(p2, p1), h && !/^[他她它]/.test(p2) ? h + p2 : ''];
    /* 理解把關1201-39：「前半開頭＋後半」其實就是整句，配回前半同一則答案不算後半有答（「辦表演要繳稅嗎？要報縣府嗎」） */
    const hp39 = h && !/^[他她它]/.test(p2) ? h + p2 : '';
    /* 理解把關第58輪：後半省略了前半的時間點（「改選完要報什麼，還有銀行帳戶負責人要不要改」）→ 補上前半的「改選完／解散後」再找答案 */
    { const ev58 = (p1.match(/^(.{2,12}?(完|後|之後|以後))/) || [])[1]; if (ev58 && !/^[他她它]/.test(p2) && !p2.includes(ev58)) tries.push(withType(ev58 + p2, p1)); }
    if (elect51) tries.unshift(withType(p2, p1)); /* 理解把關1202-51：後半已改寫成「選舉可以用（同一方式）嗎」，先用它找答案，不補前半的職稱 */
    let B = null; for (const c2 of tries) { if (!c2) continue; B = resolvePart(c2); if (B && c2 === hp39 && A && B.title === A.title && !tries.slice(0, -1).includes(c2)) { B = null; continue; } if (B) { p2 = c2; break; } }
    /* 理解把關1130-15：後半問的是農會、漁會、公司的職務（「還可以兼農會總幹事嗎」），拿本櫃檯的答案（理監事不能兼本會總幹事）來配就是配錯 → 這一半當成答不出來 */
    let oos15 = false;
    if (B) { try { const pn15 = NFK(parts[1].ask); for (const o of OOS3) if (o.ask.test(pn15) && !(o.skip && o.skip.test(pn15)) && !o.ans.test(textOf(B))) { B = null; oos15 = true; break; } } catch (e) {} }
    /* 理解把關第50輪：後半問「網路斷掉、斷線怎麼算」，配到的答案完全沒談到斷線（只講一般出席門檻）→ 這一半當成答不出來 */
    if (B && /(網路|網絡|訊號|連線|視訊).{0,4}(斷|中斷|不穩|掛掉|當掉)|斷線|斷訊|掉線|當機|離線/.test(NFK(parts[1].ask || '')) && !/斷線|斷訊|中斷|離線|掉線|網路(不穩|斷)/.test(textOf(B))) B = null;
    /* 理解把關1207-55：後半只問「要報哪個單位／向誰報」，補上前半職稱後配到的答案完全沒談要報給誰（「合作社理事主席兼協會監事，可以嗎，要報給哪個機關」配到理事會由誰召集）→ 這一半當成答不出來 */
    if (B && /(報|送|申請|登記)(給)?(哪|那)(個|一個|裡)?(單位|機關)|(向|跟|給)(誰|哪個單位|哪個機關)(報|申報|報告)/.test(NFK(parts[1].ask || '')) && !/(報|送|通知)(請)?(給)?(縣府|縣政府|主管機關|社會處)|報備|備查|核備/.test(textOf(B))) B = null;
    const tA = A && A.title, tB = B && B.title, W = a.title;
    const covRate = (ans, other) => { const wt = textOf(ans); const tg = [...grams(String(other.title).split(/[:：]/)[0])]; return tg.length ? tg.filter(g => wt.includes(g)).length / tg.length : 0; };
    const covers = (ans, other) => { const wt = textOf(ans); const cov = covRate(ans, other);
      return cov >= 0.75; };
    /* 原答案有沒有談到「另一半問句」本身：去掉問法用字後的字詞八成以上出現在答案裡；問幾年／幾天／幾人的，答案還要有對應單位的數字 */
    const STOPW = /可不可以|可以|能不能|能否|是否|怎麼辦|怎麼|如何|怎樣|什麼|甚麼|要不要|需不需要|有沒有|會不會|還要|還有|還是|的話|或是|或者|以及|另外|請問|幾|多少|多久|嗎|呢|或|和|跟|與|的|了|要|是|又|也|他|她/;
    const coversQ = (ans, part) => { const wt = textOf(ans); const segs = NFK(part).replace(/[^一-鿿0-9a-z]/gi, '').split(new RegExp(STOPW.source, 'g')).filter(x => x && x.length >= 2);
      const g = []; for (const sg of segs) for (let k = 0; k < sg.length - 1; k++) g.push(sg.slice(k, k + 2)); if (!g.length) return true;
      if (g.filter(x => wt.includes(x)).length / g.length < 0.75) return false;
      /* 第4輪：問「多久開一次／一年開幾次」，答案要真的講到頻率（每…一次、至少…次），不能只因為有別的數字就算有答 */
      if (/多久.{0,6}一次|(一年|每年|一屆).{0,6}幾次|幾個月.{0,6}一次/.test(NFK(part)) && !/每[^，。；]{0,10}(一次|[0-9一二三四五六七八九十兩]+次)|至少[^，。；]{0,8}次/.test(wt)) return false;
      const m = NFK(part).match(/幾(年|個月|天|日|人|位|名|次|屆|張|成|歲)|多少(人|錢|元)|(多久)/); if (!m) return true;
      const u = m[3] ? '(?:年|個月|日|天)' : ({ 天: '(?:天|日)', 日: '(?:天|日)', 位: '(?:人|位|名)', 名: '(?:人|位|名)', 人: '(?:人|位|名)', 錢: '元' }[m[1] || m[2]] || (m[1] || m[2]));
      return new RegExp('[0-9一二三四五六七八九十百兩半]+\\s*(?:個)?' + u).test(wt); };
    /* 第4輪：問頻率的那一半（多久開一次、一年幾次），原答案沒有講頻率就不算涵蓋 */
    const freqMiss = (ans, part) => /多久.{0,6}一次|(一年|每年|一屆).{0,6}幾次|幾個月.{0,6}一次/.test(NFK(part)) && !/每[^，。；]{0,10}(一次|[0-9一二三四五六七八九十兩]+次)|至少[^，。；]{0,8}次/.test(textOf(ans));
    /* 理解把關1130：問「要幾個人才能開」的那一半，原答案沒有講出席門檻（過半數出席）就不算涵蓋 */
    const quorumMiss = (ans, part) => /(幾個?人|多少人|幾位|幾成).{0,8}(開|成會)|(開會|成會|開成).{0,6}(幾個?人|多少人|人數)/.test(NFK(part)) && !/過半數?[^，。；]{0,4}出席|出席[^，。；]{0,8}過半|分之[一二三四][^，。；]{0,6}出席/.test(textOf(ans));
    /* 理解把關1130-15：問「補選（遞補）的人任期算到什麼時候」的那一半，原答案沒有講補選者的任期怎麼算就不算涵蓋 */
    const termMiss = (ans, part) => /(補選|遞補|候補|補上).{0,10}任期|任期.{0,6}(算到|到什麼時候|到何時|到哪|怎麼算)/.test(NFK(part)) && !/任期[^，。；]{0,14}(為止|重新計算|怎麼算|補足|補到)|補(足|到)[^，。；]{0,8}任期/.test(textOf(ans));
    /* 理解把關第56輪：問「幾張／幾位／幾次」的那一半，原答案沒有任何對應單位的數字，就算標題字詞像也不算涵蓋（「會員委託別人出席，一個人可以帶幾張委託書，委託的人也算出席人數嗎」原本只答出席人數） */
    const unitMiss = (ans, part) => /幾(張|位|名|次|屆|份)/.test(NFK(part)) && !coversQ(ans, part);
    const block = (n, x) => '第' + n + '個問題：' + x.title + '\n' + x.summary;
    const merge = (list, base) => { const seen = new Set(); const st = list.flatMap(x => x.statutes || []).filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
      return { ...base, direct: true, guarded: true, statutes: st, refs: list.flatMap(x => x.refs || []), notes: [...new Set(list.flatMap(x => x.notes || []))], questionState: { focus: 'compound' } }; };
    if (elect51 && A && B && tA !== tB && !/(選舉|改選)/.test(String(tA)) && /(選舉|改選)/.test(String(tB)))
      return merge([A, B], { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
        summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', A) + '\n\n' + block('二', B), steps: [], docs: [], laws: [], actions: (a.actions && a.actions.length ? a.actions : A.actions) || [] });
    /* 2026-12-25：前半問任期幾年、後半「可以改成N年嗎」：兩件分開回答（原答案裡剛好有「可以」兩個字，會被當成已經講到後半） */
    if (term25 && p2 === term25 && A && B && tA !== tB && /任期/.test(String(tB)) && /^(可以|不可以)/.test(String(tB)))
      return merge([A, B], { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
        summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', A) + '\n\n' + block('二', B), steps: [], docs: [], laws: [], actions: (a.actions && a.actions.length ? a.actions : A.actions) || [] });
    if (A && B && tA !== tB) {
      const isKB = typeof KB !== 'undefined' && KB.some(e => e.title === W);
      if (a.unanswered || isKB || W === tA || W === tB) {
        /* 理解把關1130-20：另一半的答案其實兩半都有談到（「理事可以領出席費嗎，理事長可以領薪水嗎」→「無給職：可酌發出席費，不能領薪水」），原答案卻沒談到另一半 → 直接用那一則 */
        if (!diffType && !a.unanswered) {
          if (W === tA && !coversQ(a, parts[1].ask) && coversQ(B, parts[0].ask) && covers(B, A)) return { ...B, direct: true, guarded: true };
          if (W === tB && !coversQ(a, parts[0].ask) && coversQ(A, parts[1].ask) && covers(A, B)) return { ...A, direct: true, guarded: true };
        }
        /* 理解把關1130-20：問「怎麼選／怎麼產生」的那一半，原答案的標題不是在談選舉、產生方式就不算涵蓋（「會員代表怎麼選，任期多久」原本只答任期） */
        const electMiss20 = (ans, part) => /(怎麼|如何|怎樣)(選出?來?|產生|推選|推派)/.test(NFK(part)) && !/(選舉|怎麼選|產生|選出|推選|推派|改選)/.test(String(ans.title || ''));
        if (!a.unanswered && (W === tB && electMiss20(a, parts[0].ask) || W === tA && electMiss20(a, parts[1].ask)))
          return merge([A, B], { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
            summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', A) + '\n\n' + block('二', B), steps: [], docs: [], laws: [], actions: (a.actions && a.actions.length ? a.actions : A.actions) || [] });
        /* 理解把關1130-18：兩半問的是不同種團體（合作社的盈餘怎麼分／協會有結餘可以分給會員嗎），原答案完全沒提另一種團體 → 不算涵蓋，兩半分開回答 */
        const typeMiss18 = (ans, ty) => { if (!diffType) return false; const wt = textOf(ans); const re = TYPES.find(x => x[0] === ty)[1]; return !re.test(ty === '協會' ? wt.replace(/社區發展協會|社區協會/g, '＿') : wt); };
        if (!(bareType5 && !a.unanswered) && (W === tA && !typeMiss18(a, ty2[0]) && !freqMiss(a, parts[1].ask) && !unitMiss(a, parts[1].ask) && !quorumMiss(a, parts[1].ask) && !termMiss(a, parts[1].ask) && (covers(a, B) || coversQ(a, parts[1].ask)) || W === tB && !typeMiss18(a, ty1[0]) && !freqMiss(a, parts[0].ask) && !unitMiss(a, parts[0].ask) && !quorumMiss(a, parts[0].ask) && !termMiss(a, parts[0].ask) && (covers(a, A) || coversQ(a, parts[0].ask)))) return null; // 原答案已經涵蓋另一半的重點
        return merge([A, B], { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
          summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', A) + '\n\n' + block('二', B), steps: [], docs: [], laws: [],
          actions: (!a.unanswered && a.actions && a.actions.length ? a.actions : A.actions) || [] });
      }
      /* 整句配到第三則答案：保留原答案，把它沒談到的那一半補在後面 */
      if (!a.summary || (a.steps && a.steps.length)) return null;
      /* 理解把關1130：問「要幾個人才能開」的那一半，第三則答案沒有講出席門檻 → 把那一半補在後面 */
      if (quorumMiss(a, parts[0].ask)) return merge([a, A], { ...a, summary: a.summary + '\n\n您還問了「' + parts[0].ask + '」，小屏另外回答：' + A.title + '\n' + A.summary });
      if (quorumMiss(a, parts[1].ask)) return merge([a, B], { ...a, summary: a.summary + '\n\n您還問了「' + parts[1].ask + '」，小屏另外回答：' + B.title + '\n' + B.summary });
      /* 第3輪：兩半問的是不同種團體，原答案卻只談到其中一種 → 兩半分開回答 */
      if (diffType) { const wt3 = textOf(a); if (![ty1[0], ty2[0]].every(n => TYPES.find(x => x[0] === n)[1].test(n === '協會' ? wt3.replace(/社區發展協會|社區協會/g, '＿') : wt3)))
        return merge([A, B], { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
          summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', A) + '\n\n' + block('二', B), steps: [], docs: [], laws: [], actions: A.actions || [] }); }
      const tOnly = { title: a.title }; const cA = covRate(tOnly, A), cB = covRate(tOnly, B); // 整句配到第三則：只拿標題比，內文太長容易誤判成「有談到」
      if (Math.max(cA, cB) < 0.3) return merge([A, B], { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
        summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', A) + '\n\n' + block('二', B), steps: [], docs: [], laws: [], actions: A.actions || [] }); // 原答案兩半都沒談到
      if (!(Math.max(cA, cB) >= 0.4 && Math.min(cA, cB) < 0.3)) return null;
      const qRate = part => { const wt = NFK(a.title); const segs = NFK(part).replace(/[^一-鿿0-9a-z]/gi, '').split(new RegExp(STOPW.source, 'g')).filter(x => x && x.length >= 2);
        const g = []; for (const sg of segs) for (let k = 0; k < sg.length - 1; k++) g.push(sg.slice(k, k + 2)); return g.length ? g.filter(x => wt.includes(x)).length / g.length : 1; };
      const rA = qRate(parts[0].ask), rB = qRate(parts[1].ask);
      /* 第3輪：標題用字像前半、內文其實在答後半（「會員入會要理事會通過嗎？入會費可以收多少？」配到「會費、入會費由誰決定」）→ 補的應該是前半 */
      const add = [(cA < cB ? (rA - rB >= 0.25 ? B : A) : (rB - rA >= 0.25 ? A : B))];
      const lost = add[0] === A ? parts[0].ask : parts[1].ask;
      return merge([a, add[0]], { ...a, summary: a.summary + '\n\n您還問了「' + lost + '」，小屏另外回答：' + add[0].title + '\n' + add[0].summary });
    }
    /* 理解把關1130-14：只有一半單獨答得出來，而整句配到的答案其實就是另一半單獨問的答案（只是單獨問時把握分數不夠），
       而且它完全沒談到答得出來的那一半 → 兩半分開回答（例：「協會可以開公司嗎，賺的錢可以分紅給理事嗎」原本只答分紅） */
    if (!oos15 && (A || B) && !(A && B) && !a.unanswered && W !== (tA || tB) && a.summary && !(a.steps && a.steps.length) && !/難倒小屏|您是不是要問|想先確認/.test(W || '')) {
      const got = A || B, gotAsk = A ? parts[0].ask : parts[1].ask, missTxt = A ? p2 : p1;
      let alone = null; try { alone = verifiedRoundAnswer(typeof normalizeQuestion === 'function' ? normalizeQuestion(withType(missTxt, A ? p1 : p2)) : missTxt, { catalog: (typeof STORE !== 'undefined' && STORE.forms && STORE.forms.catalog) || undefined }); } catch (e) {}
      /* 理解把關第48輪：缺的那一半單獨問時由知識庫條目回答（規則層沒有），而整句配到的正是那則知識庫答案、它確實談到缺的那一半 → 一樣兩半分開回答
         （「我們想成立協會，發起人要幾個，那章程要自己寫還是有範本」原本只答發起人） */
      const kbHalf48 = !alone && typeof KB !== 'undefined' && KB.some(e => e.title === W) && coversQ(a, A ? parts[1].ask : parts[0].ask);
      const head48 = { title: W, summary: String(a.summary || '').split(/\n/)[0] }; // 知識庫答案內文較長，只看標題和第一段有沒有談到另一半
      if ((alone && alone.title === W && !covers(a, got) && !coversQ(a, gotAsk) && covRate({ title: got.title }, a) < 0.3 || kbHalf48 && !coversQ(head48, gotAsk) && covRate({ title: got.title }, head48) < 0.3) && got.summary && !(got.steps && got.steps.length)) {
        const X = A ? got : a, Y = A ? a : got;
        return merge([X, Y], { category: X.category === Y.category ? X.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
          summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', X) + '\n\n' + block('二', Y), steps: [], docs: [], laws: [], actions: (a.actions && a.actions.length ? a.actions : got.actions) || [] });
      }
    }
    /* 只答得出一半：原答案就是那一半，而且完全沒談到另一半的主題 → 明講另一半沒有把握 */
    if ((A || B) && !(A && B) && !a.unanswered && W === (tA || tB) && window.AnswerArbiter) {
      const miss = A ? p2 : p1; const WEAK = /^(協會|合作社|理事|監事|會員|社員|理事會|監事會|會員大會|社員大會|理事長|社區發展協會|名額)$/;
      const tp = window.AnswerArbiter.topicsOf(miss).filter(x => !WEAK.test(x)); const at = new Set(window.AnswerArbiter.topicsOf(textOf(a)));
      /* 理解把關1201-39：另一半只問「要報縣府嗎／要備查嗎」，原答案完全沒談到報縣府，也算沒答到（「辦表演要繳稅嗎？要報縣府嗎」原本只答稅） */
      const fileMiss39 = /(報|送|通知|告知)(給)?(縣府|縣政府|主管機關|社會處)|報備|備查|核備|(報|送|申請|登記)(給)?(哪|那)(個|一個|裡)?(單位|機關)|(向|跟|給)(誰|哪個單位|哪個機關)(報|申報|報告)/.test(NFK(miss)) /* 理解把關1207-55：另一半問「要報哪個單位」 */ && !/(報|送|通知)(請)?(給)?(縣府|縣政府|主管機關|社會處)|報備|備查|核備|核准|許可/.test(textOf(a));
      /* 理解把關第48輪：另一半問「要幾個人（幾位、幾個）」，原答案沒有任何「數字＋人」→ 也算沒答到；知識庫有一則談到那一半的答案就兩半分開回答
         （「成立協會要幾個人發起，章程可以自己寫嗎」原本只答章程） */
      const qtyMiss48 = /幾個?人|幾位|多少人|幾個(?!月|年|禮拜|星期)/.test(NFK(miss)) && !/[0-9一二三四五六七八九十百兩]+\s*(?:個)?(?:人|位|名)/.test(textOf(a));
      if (qtyMiss48) {
        try { const mq = withType(miss, A ? p1 : p2); let K = null;
          for (const tt of [...similar(mq, 3), ...(typeof matchKB === 'function' && matchKB(mq) ? [matchKB(mq).title] : [])]) { const e = typeof KB !== 'undefined' && KB.find(x => x.title === tt); const k = e && typeof kbAnswer === 'function' ? kbAnswer(e) : null; if (k && k.summary && (coversQ(k, miss) || coversQ(k, A ? parts[1].ask : parts[0].ask)) && /[0-9一二三四五六七八九十百兩]+\s*(?:個)?(?:人|位|名)/.test(textOf(k))) { K = k; break; } }
          if (K && K.title !== W && K.summary && (coversQ(K, miss) || /* 理解把關1207-54：前面有背景句（我們協會在籌備，發起人要幾個）時只看問句本身 */coversQ(K, A ? parts[1].ask : parts[0].ask)) && /[0-9一二三四五六七八九十百兩]+\s*(?:個)?(?:人|位|名)/.test(textOf(K))) { const X = A ? a : K, Y = A ? K : a;
            return merge([X, Y], { category: X.category === Y.category ? X.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
              summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', X) + '\n\n' + block('二', Y), steps: [], docs: [], laws: [], actions: (a.actions && a.actions.length ? a.actions : K.actions) || [] }); } } catch (e) {}
      }
      /* 理解把關第50輪：另一半問「網路斷掉、斷線算不算出席」，原答案完全沒談到斷線 → 明講這一半沒把握（「理事會可以用視訊開嗎，如果有人網路斷掉算出席嗎」原本只答視訊） */
      const netMiss50 = /(網路|網絡|訊號|連線|視訊).{0,4}(斷|中斷|不穩|掛掉|當掉)|斷線|斷訊|掉線|當機|離線/.test(NFK(miss)) && !/斷線|斷訊|中斷|離線|掉線|網路(不穩|斷)/.test(textOf(a));
      if (!fileMiss39 && !qtyMiss48 && !netMiss50 && (!tp.length || tp.some(x => at.has(x)))) return null;
      const shown = A ? parts[0].ask : parts[1].ask, lost = A ? parts[1].ask : parts[0].ask;
      return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + shown + '」的部分；「' + lost + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
    }
    /* 理解把關1201-40：兩半單獨都配不到答案，整句答案在答前半；後半只問薪水／待遇，而答案完全沒談薪水 → 明講後半沒把握
       （「合作社理事主席可以兼協會的總幹事嗎，薪水怎麼算」原本只答兼任） */
    if (!(A && B) && !a.unanswered && a.summary && !/難倒小屏|您是不是要問|想先確認/.test(W || '')) {
      const ask2 = parts[1].ask || '';
      if (ask2.length <= 14 && /(薪水|薪資|待遇|酬勞|工資|月薪|領多少)/.test(NFK(ask2)) && !/(薪|酬|給職|公費|待遇|工資|報酬|津貼)/.test(textOf(a)))
        return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + parts[0].ask + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
    }
    /* 理解把關第50輪：只有一半配得到答案，另一半問「網路斷掉、斷線算不算出席」而整句答案完全沒談到斷線 → 明講這一半沒把握 */
    if ((A || B) && !(A && B) && !a.unanswered && a.summary && !/難倒小屏|您是不是要問|想先確認/.test(W || '')) {
      const lost50 = A ? parts[1].ask : parts[0].ask, shown50 = A ? parts[0].ask : parts[1].ask;
      if (/(網路|網絡|訊號|連線|視訊).{0,4}(斷|中斷|不穩|掛掉|當掉)|斷線|斷訊|掉線|當機|離線/.test(NFK(lost50)) && !/斷線|斷訊|中斷|離線|掉線|網路(不穩|斷)/.test(textOf(a)))
        return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + shown50 + '」的部分；「' + lost50 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
    }
    return null;
  }
  if (typeof window !== 'undefined') { window.__compound = compound; window.__resolvePart = resolvePart; window.__splitAsk = splitAsk; }
  /* ── 理解把關第2輪（2026-11-27）──
     接在第1輪（比較題把關、一句問兩件事分開回答）後面：第1輪沒有接手的題目，再看一次「問句」和「答案」是不是同一件事。
     補的是：捐款抵稅一律請洽國稅局；大樓管委會改用既有的業務分流、學校家長會用固定用語；一句問兩件事而分不開回答時，
     答案沒談到其中一個問句的重點就出選單；「順便／同時」辦兩件事只答一件；問句的關鍵細節（颱風停班、住院、被罰）答案完全沒提到。
     每個條件都用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const group = (ask, ans) => ({ ask: new RegExp(ask.map(esc).join('|'), 'i'), ans: new RegExp((ans || ask).map(esc).join('|'), 'i') });
  // 細節主題：問句提到、答案完全沒提到 → 答案沒有在答這個細節
  const DETAILS = [
    group(['報錯', '寫錯', '填錯', '弄錯', '打錯', '名冊有錯', '名單有錯'], ['更正', '錯誤', '寫錯', '報錯', '填錯', '弄錯', '打錯', '有錯', '改正', '補正', '訂正', '修正']), // 理解把關1201-39：問報錯的名冊怎麼更正，答案完全沒談更正
    /* 理解把關第57輪：「今年颱風沒辦法開，大會可以延到明年嗎」真正在問能不能跨年度不開；答案談到「每年一定要開一次」就是在回答，不必提颱風 */
    { ask: /^(?!.*(明年|隔年|下一年|下個年度|跨年度)).*(颱風|停班|停課|天災|地震|豪雨|停電|淹水)/, ans: /颱風|停班|停課|天災|地震|豪雨|停電|淹水|不可抗力|緊急事故|延期|延後|改期/ },
    { ask: /(颱風|停班|停課|天災|地震|豪雨|停電|淹水).*(明年|隔年|下一年|下個年度|跨年度)|(明年|隔年|下一年|下個年度|跨年度).*(颱風|停班|停課|天災|地震|豪雨|停電|淹水)/, ans: /每年|每一年|一年.{0,4}一次|年度|颱風|天災|不可抗力|延期|延後|改期/ },
    group(['住院', '中風', '開刀', '失智', '昏迷', '重病', '病倒'], ['住院', '中風', '開刀', '失智', '昏迷', '重病', '生病', '因故', '不能視事', '不能執行', '無法執行', '不能行使', '出缺', '請假', '代理', '代行', '辭職', '監護', '輔助宣告']),
    group(['典禮', '儀式', '布達', '剪綵', '揭牌']),
    group(['共用', '合用', '共同使用'], ['共用', '合用', '共同使用', '同一', '共同', '一起']),
    { ask: /(帶|拿).{1,10}(出國|去國外|到國外)|(出國|去國外).{0,6}(把|帶).{1,10}帶去/, ans: /帶|攜|保管|存放|放在|放家/ },
    group(['帶出國', '帶去國外', '帶到國外', '帶回家', '帶回去', '拿回家'], ['帶', '攜', '保管', '存放', '放在', '放家', '拿走', '取走', '交付', '影印', '副本', '抄錄', '閱覽']),
    { ask: /解散了?(之後|以後|後)(?!.{0,3}(剩|賸|財產|錢))|已經?解散了?/, ans: /解散|清算/ }, // 第6輪：問解散以後的事，答案完全沒談解散或清算
    group(['便當', '餐盒', '誤餐', '餐費'], ['便當', '餐盒', '誤餐', '餐費', '餐點', '膳']),
    group(['被罰', '罰款', '罰錢', '罰鍰', '受罰', '會罰', '開罰', '處罰'], ['罰', '處分', '警告', '撤銷', '限期', '整理', '廢止', '解散', '撤免', '停權', '沒有規定', '沒有明文', '註銷', '繳回', '追繳', '收回', '停止補助', '不予補助'])
  ];
  // 混合問題用的主題詞：每組第一個字串是代表名，其餘是同義說法
  const PART_TOPICS = [['連任', '連選', '續任'], ['任期', '任滿', '屆滿', '做幾年', '當幾年', '幾年一任'], ['兼任', '兼', '同時當', '同時擔任', '擔任', '充任'], ['會計', '出納', '財務人員'], ['總幹事', '秘書長', '工作人員', '幹事', '員工'],
    ['配偶', '親屬', '三等親', '三親等', '親戚', '夫妻', '老婆', '太太', '先生', '兒子', '女兒', '家人'], ['會址', '地址', '遷址', '搬家', '搬遷'], ['改名', '名稱', '會名', '名字', '更名'], ['收據'], ['捐款', '捐贈', '捐錢', '捐助'],
    ['剩餘財產', '剩下的錢', '賸餘', '剩餘', '餘款', '剩的錢'], ['解散', '清算'], ['章程'], ['通知'], ['出席', '到場', '法定人數', '流會'], ['委託', '代理出席', '委託書'], ['補選', '遞補', '候補'], ['辭職', '請辭'], ['改選', '選舉', '投票', '選票'],
    ['會費', '入會費', '常年會費', '年費'], ['補助', '核銷'], ['統編', '統一編號'], ['開戶', '帳戶', '存摺', '銀行印鑑', '銀行'], ['法人', '法院'], ['理事長'], ['常務理事'], ['常務監事'], ['監事', '理監事'], ['理事', '理監事'], ['會員大會', '社員大會', '大會'], ['理事會', '監事會', '理監事會'],
    ['圖記', '印信', '印章'], ['立案證書', '證書'], ['預算', '決算', '財務報表', '報表'], ['工作計畫', '工作報告'], ['薪水', '薪資', '酬勞', '車馬費', '出席費'], ['罷免'], ['除名', '開除', '退會', '出會'], ['入會', '加入'], ['成立', '籌組', '籌備', '設立', '立案'], ['視訊', '線上', '遠距'], ['紀錄', '記錄'], ['勸募', '募款'], ['股金', '股息', '盈餘', '結餘'], ['分會', '分支'], ['查帳', '查核', '稽核', '看帳', '審核帳'], ['稅'], ['名下', '登記在誰', '登記誰', '誰的名字', '過戶', '所有權'], ['土地', '房地', '不動產', '房子', '房屋', '購置'], ['名額', '代表名額', '員額'], ['交接', '移交', '清冊']
  ].map(g => ({ name: g[0], re: new RegExp(g.map(esc).sort((x, y) => y.length - x.length).join('|')) }));
  const ACTIONS = [['會址', '地址', '遷址', '搬家', '搬遷'], ['改名', '名稱', '會名', '名字', '更名'], ['圖記', '印信'], ['立案證書'], ['統編', '統一編號'], ['開戶', '銀行帳戶', '存摺'], ['法人登記', '社團法人'], ['解散'], ['理事長變更', '換理事長', '理事長換人', '新理事長']]
    .map(g => ({ name: g[0], re: new RegExp(g.map(esc).join('|')) }));
  const QMARK = /[?？]|嗎|呢$|幾|多少|多久|誰|哪|可以|可不可以|能不能|能否|是否|是不是|對不對|要不要|需不需要|怎麼|如何|怎樣|還是|有沒有|會不會|算不算|什麼|甚麼/;
  const answerText = a => NFK([a.title, a.summary, (a.steps || []).join(''), (a.notes || []).join(''), (a.docs || []).join(''), (a.guide || []).join(''), (a.where || []).join('')].join('｜'));
  const topicsIn = s => { let t = NFK(s); const out = []; for (const g of PART_TOPICS) { if (g.re.test(t)) { out.push(g); t = t.replace(new RegExp(g.re.source, 'g'), '＿'); } } return out; };
  function splitParts(raw) {
    return String(raw || '').normalize('NFKC').split(/[，,；;。？?！!\n]+|另外|還有|順便|以及|同時也|然後/).map(s => s.replace(/\s+/g, '').replace(/^(也|又|再|那|那麼|請問|想問|想請問)+/, '')).filter(s => s.length >= 4);
  }
  // 從已驗證題庫挑「同一種團體、同一個主題」的問題當選單
  function pickByTopic(test, topics, n) {
    const list = (typeof window.keywordQuestions === 'function' && window.keywordQuestions()) || [];
    const sc = [];
    for (const c of list) { const t = NFK(c); if (!test(t)) continue; let k = 0; for (const g of topics) if (g.re.test(t)) k++; if (k) sc.push([k, t.length, c]); }
    sc.sort((x, y) => (y[0] - x[0]) || (x[1] - y[1]));
    const out = [], seen = new Set();
    for (const [, , c] of sc) { const h = NFK(c).slice(0, 7); if (seen.has(h)) continue; seen.add(h); out.push(c); if (out.length >= n) break; }
    return out;
  }
  function fixedPhrase2(q, rel) {
    let sf = [], line = '';
    try { sf = staffFor(detectType(q), detectCat(q)) || []; line = contactLine(sf) || ''; } catch (e) {}
    try { if (typeof reportUnanswered === 'function') reportUnanswered(q); } catch (e) {}
    return { category: '其他', title: '抱歉，這個問題難倒小屏了', summary: '目前無法確認答案，也不能保證何時能補上。若是團體會務，可補充團體類型和要辦的事項再問；請勿貼姓名、證號或完整公文。團體會務也可選「聯絡承辦」核對；其他業務，請洽原主辦機關。',
      staff: sf, related: rel || [], notes: [], steps: [], docs: [], laws: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }, { label: '回到常見問題', view: 'home', sub: '' }], unanswered: true, guarded: true, questionState: { focus: 'guard-menu' } };
  }
  function menu2(q, rel, why) {
    const seen = new Set(), list = [];
    const self = NFK(q); // 2026-11-28：選單不列民眾原句本身，避免點了又回到同一個選單
    for (const x of rel) { if (!x || seen.has(x) || NFK(x) === self) continue; seen.add(x); list.push(x); if (list.length >= 8) break; }
    if (list.length < 2) for (const x of similar(q, 3, 0.15)) { if (!seen.has(x) && NFK(x) !== self) { seen.add(x); list.push(x); } } // 找不到夠像的問題時放寬一點，仍然沒有才用固定用語
    if (!list.length) return fixedPhrase2(q, list);
    return { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
      summary: (why || '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。') + '請點選下面最接近您想問的問題；都不是的話，請換個說法再問一次，或電洽承辦人員。',
      related: list, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'guard-menu' }, guarded: true };
  }
  function understandingGuard(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify') return null;
    if ((a.groups && a.groups.length) || a.category === '團體查詢' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const at = answerText(a);
    // 0. 捐款抵稅：只答「請洽國稅局」
    if (/捐/.test(raw) && /抵.{0,4}稅|節稅|扣除額|列舉扣除/.test(raw) && !/合作社|社員/.test(raw) && !/國稅局/.test(a.title)) {
      try { const tax = verifiedRoundAnswer('捐款可以抵稅嗎', {}); if (tax && /國稅局/.test(tax.title || '')) return Object.assign({}, tax, { direct: true, guarded: true }); } catch (e) {}
    }
    if (a.category === '業務分流') return null;
    // 1. 不是本櫃檯的對象（大樓管委會、學校家長會）：答案沒有在談它，就不拿協會的答案硬配
    const oos = raw.match(/公寓大廈|管委會|管理委員會|(?:大樓|社區)的?主委|家長會|家長委員/);
    if (oos) {
      const condo = !/家長/.test(oos[0]);
      const temple = condo && /宮廟|寺廟|神壇|神明會|祭祀公業|廟|教堂|教會/.test(raw) && !/公寓|大樓|大廈|住戶/.test(raw); // 2026-11-30 第2輪：宮廟的管理委員會是民政業務，不是公寓大廈管委會
      if (temple) { if (/宮廟|寺廟/.test(a.title || '')) return null; try { const r = verifiedRoundAnswer('宮廟要找誰登記', {}); if (r && r.category === '業務分流') return Object.assign({}, r, { direct: true, guarded: true }); } catch (e) {} return fixedPhrase2(q, []); }
      if (!(condo ? /管委會|管理委員會|公寓大廈/.test(at) : /家長會|家長委員/.test(at))) {
        if (condo) { try { const r = verifiedRoundAnswer('公寓大廈管理委員會要怎麼成立', {}); if (r && r.category === '業務分流') return Object.assign({}, r, { direct: true, guarded: true }); } catch (e) {} }
        return fixedPhrase2(q, []);
      }
    }
    // 3. 一句問兩件事：每一個問句的重點，答案都要有談到
    /* 理解把關1201-39：「十幾年、好幾年、最近幾年」是背景描述，不是在問幾年（長情境的老人會停擺題原本被拆成兩個問題） */
    const deq39 = p => NFK(p).replace(/(十|好|最近|這|前|近|過去|已經|快)幾(年|個月|天|次|屆)|幾(年|個月)(前|來|了)/g, '');
    const parts = splitParts(q).filter(p => QMARK.test(deq39(p))).map(p => ({ p, ts: topicsIn(p) })).filter(x => x.ts.length);
    if (parts.length >= 2) {
      const cov = x => x.ts.filter(g => g.re.test(at)).length / x.ts.length;
      const miss = parts.filter(x => cov(x) < 0.6);
      if (miss.length) {
        const rel = []; const per = Math.max(2, Math.floor(8 / parts.length));
        for (const x of parts) rel.push(...similar(x.p, per));
        return menu2(q, rel, '您一次問了不只一件事，小屏怕只答到其中一半。');
      }
    }
    // 3b. 「順便／一起／同時」辦兩件事（例如改名＋換會址）：兩件事答案都要有談到
    if (/順便|一起|同時|一併|另外|還有/.test(raw)) {
      const acts = ACTIONS.filter(g => g.re.test(raw));
      if (acts.length >= 2 && acts.some(g => !g.re.test(at))) { const rel = []; for (const g of acts) rel.push(...pickByTopic(t => !/合作社/.test(t) || /合作社/.test(raw), [g], 3)); return menu2(q, rel.length >= 2 ? rel : similar(q, 8), '您一次問了不只一件事，小屏怕只答到其中一半。'); }
    }
    // 4. 問句裡的關鍵細節，答案完全沒提到
    for (const d of DETAILS) if (d.ask.test(raw) && !d.ans.test(at)) return menu2(q, [a.title.length <= 30 && !a.direct ? a.title : '', ...similar(q, 7)], '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard2 = understandingGuard;
  /* ── 理解把關第3輪（2026-11-27）──
     A. 不是本櫃檯對象、本站也沒有已核對分流資料的組織（農會、漁會、農田水利會、公司的董事股東）：答案沒有在談它，
        就不拿協會的答案硬配，用固定用語。一般勞資糾紛（不是協會自己的員工）列出相近題讓民眾選。
     B. 條件加例外（「如果…但是他是理事，還能出席理事會嗎」）：最後真正在問的那一句，答案要有談到；沒談到就出選單。
     每個條件都用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  const OOS3 = [
    /* 農會、漁會當成存錢、開戶的金融機構（「理事長換人了農會帳戶要怎麼辦」）時，問的是協會的帳戶，不是農會組織，不擋 */
    { ask: /農會|漁會|農田水利會|水利會/, ans: /農會|漁會|水利會/, skip: /(農會|漁會).{0,4}(帳戶|戶頭|存款|存摺|印鑑|開戶|貸款|借)|(帳戶|戶頭|存款|存摺|開戶|存在|存到|存進|存放|貸款|借錢|借款).{0,6}(農會|漁會)|(協會|社團|我們).{0,12}(跟|和|與)(農會|漁會).{0,8}(一起|合辦|共同|聯合|合作)?(辦|舉辦)活動|(會址|會所).{0,8}(農會|漁會)|(是|為)(農會|漁會)的?(會員|會友|代表).{0,12}(參加|加入|入會).{0,12}(協會|社團|學會)/ }, // 第52輪：「我是農會的會員，可以參加社區發展協會嗎」問的是個人加入協會；第299輪：「會址設在農會可以嗎」問的是協會會址
    // 第7輪：skip 加上「協會跟農會合辦活動」（協會自己的事，有既有答案）
    { ask: /(公司|股份有限|有限公司).{0,12}(董事|監察人|股東|資本額|公司登記)|(董事|監察人|股東會|資本額).{0,12}(公司|股份有限)/, ans: /公司|董事|股東/ }
  ];
  const LABOR3 = { ask: /勞資(糾紛|爭議|調解|問題)|勞資雙方/, ans: /勞資|勞工主管|勞動/ };
  const COND3 = /(如果|假如|要是|萬一|假設|雖然).{2,40}?(但是|可是|不過|但|卻)/;
  const STOP3 = /可不可以|可以|能不能|能否|是否|怎麼辦|怎麼|如何|怎樣|什麼|甚麼|要不要|需不需要|有沒有|會不會|還能|還要|還可以|還是|還有|的話|這樣|那樣|請問|幾|多少|多久|嗎|呢|或|和|跟|與|的|了|要|是|又|也|他|她|還|能|會|就/;
  const rate3 = (part, wt) => { const segs = NFK(part).replace(/[^一-鿿0-9a-z]/gi, '').split(new RegExp(STOP3.source, 'g')).filter(x => x && x.length >= 2);
    const g = []; for (const sg of segs) for (let k = 0; k < sg.length - 1; k++) g.push(sg.slice(k, k + 2)); return g.length >= 2 ? g.filter(x => wt.includes(x)).length / g.length : 1; };
  function understandingGuard3(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a);
    for (const o of OOS3) if (o.ask.test(raw) && !(o.skip && o.skip.test(raw)) && !o.ans.test(at)) {
      /* 理解把關1130-15：一句問兩件事，前一句是本櫃檯的問題而且原答案就在答它，只有後一句問到農會、公司 → 保留前半答案，開頭明講後半沒有把握（原本整句變成難倒小屏） */
      const c15 = String(q || '').normalize('NFKC').split(/[，,；;。？?！!]+/).map(x => NFK(x)).filter(x => x.length >= 3);
      if (c15.length === 2 && a.direct && a.summary && !(a.steps && a.steps.length) && c15[0].length >= 8 && QMARK.test(c15[0]) && QMARK.test(c15[1]) && !o.ask.test(c15[0]) && o.ask.test(c15[1]) && rate3(c15[0], NFK(a.title)) >= 0.6)
        return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + c15[0] + '」的部分；「' + c15[1] + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
      return fixedPhrase2(q, []);
    }
    if (LABOR3.ask.test(raw) && !LABOR3.ans.test(at)) return menu2(q, similar(q, 6), '');
    /* 第4輪：問刑責要關多久、判幾年，不是本櫃檯能回答的事；答案沒有講到刑期就用固定用語 */
    if (/(被|會|要)?(關|判)(多久|幾年|幾個月)|刑期(多久|多長|幾年)|(罰金|罰鍰)(多少|幾萬)/.test(raw) && /酒駕|肇事|打人|傷害|偷|竊|詐欺|詐騙|毒|賭|偽造|侵占|侵佔|背信|貪污|性騷|被抓|被捕|被起訴|犯罪|犯法/.test(raw) && !/(處|科)[^，。]{0,12}(以下|以上)(有期徒刑|罰金|拘役)|[0-9一二三四五六七八九十]+年以下有期徒刑/.test(at))
      return { direct: true, guarded: true, category: '業務分流', title: '刑事責任（會不會被關、判多久）不是這個櫃檯（人民團體）的業務',
        summary: '會不會被關、判多久、罰金多少，是司法機關依個案認定的事，不是這個櫃檯的業務，本站沒有這方面的資料，小屏不能亂回答。\n\n如果您想知道的是理事長或理事、監事被判刑以後，在協會的職務怎麼處理，可以點下面的相關問題。\n\n這個櫃檯辦理的是屏東縣的社會團體（協會）、職業團體（公會）、社區發展協會和合作社。',
        related: ['理事長被判刑還能當理事長嗎'], statutes: [], notes: [], steps: [], docs: [], laws: [], actions: [{ label: '回到常見問題', view: 'home', sub: '' }] };
    if ((a.groups && a.groups.length) || a.category === '團體查詢') return null;
    /* C. 前後兩句各問一種團體（「社區發展協會可以收會費嗎，合作社也是嗎」），答案只談到其中一種 → 選單 */
    const cl = String(q || '').normalize('NFKC').split(/[，,；;。？?！!]+/).map(x => NFK(x)).filter(x => x.length >= 3);
    if (cl.length >= 2 && !/兩件事|分別|分開/.test(a.title)) {
      const t1 = typesOf(cl[0]), k = cl.findIndex((x, i) => i > 0 && QMARK.test(x) && typesOf(x).length === 1 && t1.length === 1 && typesOf(x)[0] !== t1[0] && !/改成|變成|轉型|轉成|改制|加入|合併|成立|籌組|申請/.test(x));
      if (k > 0 && QMARK.test(cl[0])) { const need = [t1[0], typesOf(cl[k])[0]];
        if (!need.every(n => TYPES.find(x => x[0] === n)[1].test(n === '協會' ? at.replace(/社區發展協會|社區協會/g, '＿') : at))) return menu2(q, [...similar(cl[0], 3), ...similar(cl[k], 3), ...similar(q, 4)], '您一次問了兩種團體，小屏怕只答到其中一種。'); }
    }
    /* 第4輪 D. 兩種團體「共用／同一個」什麼（「協會和合作社的理事長可以同一個人嗎」）：答案只談其中一種 → 選單 */
    /* 第325輪巡檢：「社區發展協會跟環保協會可以同一個理事長嗎」兩個都是依人民團體法的協會，兼任答案同時適用，不改選單 */
    if (/共用|合用|同一個|同一人|共同使用/.test(raw) && !/兩件事|分別|分開/.test(a.title) && fs !== 'patrol-325-two-chair') {
      const ty4 = typesOf(raw);
      if (ty4.length === 2 && !ty4.every(n => TYPES.find(x => x[0] === n)[1].test(n === '協會' ? at.replace(/社區發展協會|社區協會/g, '＿') : at))) return menu2(q, similar(q, 7), '您一次問了兩種團體，小屏怕只答到其中一種。');
    }
    const m = raw.match(COND3);
    let known4 = false; try { known4 = typeof normalizeQuestion === 'function' && !COND3.test(NFK(normalizeQuestion(q))); } catch (e) {} // 第4輪：整句已被正規化成一個標準問法（理解層認得），就不再用字面比對擋它
    if (m && raw.length >= 14 && !known4) {
      const tail = raw.slice(m.index + m[0].length);
      const SHORT4 = /^(這樣|這樣子|那這樣)?(可以|行|合法|有效|算數|算有效|算合法|算|可不可以|能不能|對)(嗎|呢)?$/; // 1130-15：加「這樣算有效嗎」
      const asks = tail.split(/[，,；;。？?！!]+/).filter(x => x.length >= 4 && QMARK.test(x) && !SHORT4.test(x));
      let last = asks[asks.length - 1];
      const cls4 = tail.split(/[，,；;。？?！!]+/).filter(Boolean);
      let viaShort15 = false;
      if (!last && cls4.length >= 2 && SHORT4.test(cls4[cls4.length - 1]) && cls4[cls4.length - 2].length >= 5) { last = cls4[cls4.length - 2]; viaShort15 = true; } // 第4輪：「…但是大會決議延長一年，可以嗎」
      if (last) {
          /* 理解把關1201-32：但書後面拆成「會員想開，可以自己開嗎」，最後一句只剩「可以自己開嗎」，主詞在前一句；前一句和合起來都對得上答案就不擋 */
          const cl32 = tail.split(/[，,；;。？?！!]+/).filter(Boolean), i32 = cl32.lastIndexOf(last);
          const pre32 = i32 > 0 && !QMARK.test(cl32[i32 - 1]) ? NFK(cl32[i32 - 1]) : '', who32 = (NFK(pre32 + last).match(/會員代表|會員(?!大會)|理事(?![長會])|監事(?!會)/) || [])[0] || '';
          if (who32 && /(開|召開|召集)/.test(pre32 + NFK(last)) && /自己|自行|可以|能不能|怎麼做|嗎/.test(NFK(tail)) && NFK(a.title).includes(who32) && /召開|開臨時|召集|連署/.test(NFK(a.title))) return null;
      }
      { const cls7 = tail.split(/[，,；;。？?！!]+/).filter(Boolean), li = last ? cls7.lastIndexOf(last) : -1; // 第7輪：最後一句太短（「可以先送嗎」）抓不到關鍵詞時，連同前一句一起比對（「要報預算，可以先送嗎」）
        if (li > 0 && rate3(last, '') === 1 && cls7[li - 1].length >= 3 && rate3(cls7[li - 1] + last, at) === 0) return menu2(q, [...similar(cls7[li - 1] + last, 3), ...similar(q, 6)], ''); } // 合起來完全沒談到才擋，避免「當天收到很多委託書，可以算嗎」這類已答對的題目被擋
      /* 理解把關1130-15：最後只問「這樣算有效嗎」，但書那一句的主題（例如委託書）就是答案標題在講的事 → 不擋（「人數不夠，但是有委託書加進來就夠，這樣算有效嗎」配「委託出席算不算出席人數」） */
      if (last && viaShort15) { const tp15 = topicsIn(last); if (tp15.length && tp15.every(g => g.re.test(NFK(a.title))) && /算不算|算|有效/.test(NFK(a.title))) return null; }
      /* 理解把關第37輪：最後一句只問「誰來主持／由誰召集」，主詞在條件句（理事長出國、生病），答案標題就在講這個職務不能出席時誰代理、誰主持 → 不擋 */
      if (last && /^(那|那麼)?(要|應該|應)?(由|找)?誰(來|要|可以|負責|當|去)?(主持|召集|當主席|代理|主席)/.test(NFK(last))) { const role37 = (raw.match(/理事長|監事會召集人|常務監事|召集人/) || [''])[0];
        if (role37 && NFK(a.title).includes(role37) && /(代理|主持|主席|召集)/.test(NFK(a.title))) return null; }
      /* 理解把關第41輪：「如果會員欠繳會費，但是他想參選理事，可以嗎」：條件句的主題（會費）和最後一句的職務（理事）都在答案標題裡，答案就是在答這件事 → 不擋 */
      if (last && viaShort15 && /參選|選|當|擔任|做/.test(NFK(last))) { const T41 = NFK(a.title), tc41 = topicsIn(raw.slice(m.index, m.index + m[0].length)).filter(g => !/^(理事|監事|理事長|會員大會)$/.test(g.name)), tl41 = topicsIn(last).filter(g => /^(理事|監事|理事長)$/.test(g.name));
        if (tc41.length && tl41.length && tc41.every(g => g.re.test(T41)) && tl41.every(g => g.re.test(T41))) return null; }
      /* 理解把關第47輪：「如果大會已經通過預算，但是後來要追加，可以只開理事會嗎」：條件句的主題（預算）和最後一句的主題（理事會）都在答案標題裡，答案就是在答這件事 → 不擋 */
      if (last) { const T47 = NFK(a.title), li47 = tail.lastIndexOf(last), tc47 = topicsIn(raw.slice(m.index, m.index + m[0].length) + (li47 > 0 ? tail.slice(0, li47) : '')).filter(g => !/^(會員大會|理事|監事|通知)$/.test(g.name)), tl47 = topicsIn(last);
        if (tc47.length && tl47.length && tc47.every(g => g.re.test(T47)) && tl47.every(g => g.re.test(T47))) return null; }
      /* 理解把關第58輪：「如果大會人數不夠，但是已經用通訊投票，結果算數嗎」：但書講的是改用某種方式（通訊、書面、LINE、視訊）表決，答案標題就在談這種方式能不能取代開會 → 不擋 */
      if (last && /(算數|有效|算|成立|可以|行)(嗎|呢)?$/.test(NFK(tail)) && /(投票|表決|選舉|開會|會議)/.test(NFK(tail))) { const T58 = NFK(a.title);
        if (['通訊', '書面', '視訊', '線上', '網路', 'line', '群組'].some(w => NFK(tail).toLowerCase().includes(w) && (T58.includes(w) || (w === 'line' && /群組|通訊/.test(T58)))) && /(取代|代替|代表|開會|表決|投票|選舉)/.test(T58)) return null; }
      if (last && rate3(last, at) < 0.5) return menu2(q, [...similar(last, 3), ...similar(q, 6)], '');
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard3 = understandingGuard3;
  /* ── 理解把關第5輪（2026-11-27）──
     A. 基金會（財團法人）的問題配到協會的答案 → 改用既有的「基金會不是這個櫃檯的業務」分流。
     B. 神明會、補習班、幼兒園、產銷班、教會、巡守隊等不是本櫃檯對象、本站也沒有已核對資料的組織 → 固定用語。
     C. 「路燈壞了要找誰」這類和人民團體無關的「找誰」→ 不列人民團體承辦人名單，用固定用語。
     D. 一句話把兩種團體並列（「合作社理事主席跟協會理事長都可以領薪水嗎」）：兩種團體各自答得出來就分開回答，否則出選單。
     E. 問句的關鍵名詞（統一編號、把位子讓給別人）答案完全沒提到 → 選單。
     每個條件都用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  const INSCOPE5 = /協會|社團|團體|公會|合作社|社區發展|儲蓄互助社/;
  const OOS5 = [/神明會/, /補習班|安親班/, /幼兒園|托嬰中心/, /產銷班/, /(?<![佛道宗])教會(?!員)/, /(巡守隊|守望相助隊).{0,6}(隊長|幹部|改選|任期|怎麼選|誰選)/, /(?<!祭祀)公業/];
  const WHO5 = /找誰|找哪|打給誰|問誰|跟誰|向誰|誰處理|誰管|哪個單位|哪一個單位/;
  const SCOPEWHO5 = /協會|社團|團體|公會|合作社|社區|會務|立案|承辦|籌組|成立|志工|志願服務|理事|監事|會員|社員|社會處|小屏|你|妳|您|櫃檯|這裡|這邊|業務|窗口|聯絡|電話|分機|補助|申請|登記|章程|改選|會議|開會|解散/;
  const FILL5 = /請問|我想|我要|想要|有問題|有事情|有事|問題|事情|不知道|不曉得|到底|應該|可以|需要|處理|找誰|找哪位|找哪個單位|找哪裡|找哪|打給誰|要問誰|問誰|跟誰|向誰|誰處理|誰管|哪個單位|哪一個單位|怎麼辦|要|該|去|我|的|了|嗎|呢|啊|啦|[^一-鿿0-9a-z]/gi;
  const DETAILS5 = [
    { ask: /統編|統一編號/, ans: /統編|統一編號/ },
    { ask: /((每|一)年|年度|例行|定期|一年到頭).{0,14}(送|報|繳交|交).{0,10}(哪些|那些|什麼|甚麼|啥)|(哪些|什麼|甚麼).{0,8}((每|一)年|年度).{0,6}(送|報)/, ans: /每年|每一年|年度/ },
    { ask: /(理事長|理事|監事|位子|位置|職位|職務|席次).{0,10}(讓給|讓位|讓渡|轉讓|頂讓|傳給|傳位)|(讓給|讓渡|轉讓給|傳給).{0,8}(當|做|接)?.{0,4}(理事長|理事|監事)/, ans: /讓給|讓位|轉讓|讓渡|遞補|互選|辭職/ },
    /* 理解把關第47輪：解散、撤銷立案、停止運作後「招牌、牌子要不要拆」：答案沒有同時談到解散後的招牌 → 選單（原本配成會址要不要掛牌、協會怎麼解散） */
    /* 理解把關第48輪：問手冊、議程、資料要印幾本（份），法規沒有規定，答案沒談到份數 → 選單（原本配成開大會前的準備、理事會要討論什麼） */
    { ask: /印.{0,4}(多少|幾)(本|份|張)|(多少|幾)(本|份).{0,6}(才夠|比較好|夠嗎|夠不夠)/, ans: /(印|準備)[^。\n]{0,10}(本|份)|份數|本數/ },
    /* 理解把關第48輪：理事、監事、總幹事要參選村里長、議員、鄉鎮市長（方向和「村長能不能當理事長」相反），答案沒有談到參選公職 → 選單 */
    { ask: /(理事長|理事|監事|監事長|總幹事|幹部|會員)[^，,。？?]{0,8}(參選|出來選|去選|要選|想選|競選|登記選|選)(村里長|村長|里長|鄰長|鄉民代表|鎮民代表|市民代表|代表|議員|鄉長|鎮長|市長|縣長|立委)/, ans: /參選(村|里|鄉|鎮|市|縣|議員|立委|公職)|公職人員選舉/ },
    /* 理解把關第61輪：成立、立案時的「第一次理事會」要多久內開，本站沒有對應答案（「改選後第一次理事會」講的是原任理事長召集）；答案沒談到第一次理事會 → 選單（原本配成立案要等多久、理事會多久開一次） */
    { ask: /(成立|立案|籌備|籌組).{0,16}(第一次|首次|頭一次)(的)?(理事會|監事會|理監事會)|(第一次|首次|頭一次)(的)?(理事會|監事會|理監事會).{0,10}(成立|立案|籌備)/, ans: /第一次理事會|首次理事會|籌備會召集人/ },
    { ask: /(解散|撤銷|廢止|註銷|停止運作|不運作|沒運作|收掉|結束).{0,14}(招牌|牌子|掛牌|看板|匾額)|(招牌|牌子|掛牌|看板|匾額).{0,10}(解散|撤銷|廢止|收掉)/, ans: /(解散|撤銷|廢止)[^。\n]{0,40}(招牌|牌子|掛牌)|(招牌|牌子|掛牌)[^。\n]{0,40}(解散|撤銷|廢止)/ }
  ];
  const coversType5 = (n, at) => TYPES.find(x => x[0] === n)[1].test(n === '協會' ? at.replace(/社區發展協會|社區協會/g, '＿') : at);
  function understandingGuard5(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a);
    /* C */
    if (a.title === '人民團體業務承辦人' && WHO5.test(raw) && !SCOPEWHO5.test(raw) && raw.replace(FILL5, '').length >= 2) return fixedPhrase2(q, []);
    if ((a.groups && a.groups.length) || a.category === '團體查詢') return null;
    /* A0. 個人福利（敬老禮金、假牙、輔具…）被別的答案搶走 → 改用既有的「個人福利不是這個櫃檯」分流 */
    try { if (typeof personalWelfare === 'function' && personalWelfare(raw)) { const r = verifiedRoundAnswer('低收入戶怎麼申請', {}); if (r && r.category === '業務分流') return Object.assign({}, r, { direct: true, guarded: true }); } } catch (e) {}
    /* A */
    if (/基金會|財團法人/.test(raw) && !/基金會|財團法人/.test(at) && !INSCOPE5.test(raw)) {
      try { const r = verifiedRoundAnswer('基金會怎麼成立', {}); if (r && r.category === '業務分流' && /基金會/.test(r.title || '')) return Object.assign({}, r, { direct: true, guarded: true }); } catch (e) {}
      return fixedPhrase2(q, []);
    }
    /* B */
    if (!INSCOPE5.test(raw) && !/會址|會所/.test(raw)) for (const re of OOS5)  // 第299輪：「會址可以設在教會嗎」問的是協會會址，不是教會業務
      if (re.test(raw) && !re.test(at)) return fixedPhrase2(q, []);
    /* D */
    const m = raw.match(/^(.{2,16}?)(?:跟|和|與|及|、|還有)(.{2,16}?)(?:也都|都|各自|各)(.{3,})$/);
    if (m && !COMPARE.test(raw) && !/改成|變成|轉型|轉成|改制|合併|加入|互相|彼此|之間/.test(raw)) {
      let x1 = m[1], x2 = m[2]; const t1 = typesOf(x1), t2 = typesOf(x2);
      if (t1.length === 1 && t2.length === 1 && t1[0] !== t2[0] && !(coversType5(t1[0], at) && coversType5(t2[0], at))) {
        const strip = (x, n) => x.replace(new RegExp(TYPES.find(y => y[0] === n)[1].source, 'g'), '').replace(/^的/, '');
        const r1 = strip(x1, t1[0]), r2 = strip(x2, t2[0]);
        if (!r1 && r2) x1 = x1 + '的' + r2; else if (r1 && !r2) x2 = x2 + '的' + r1;
        const A = resolvePart(x1 + m[3]), B = resolvePart(x2 + m[3]);
        const okA = A && coversType5(t1[0], textOf(A)) && (t1[0] === '合作社' || !/^合作社/.test(A.category || '')), okB = B && coversType5(t2[0], textOf(B)) && (t2[0] === '合作社' || !/^合作社/.test(B.category || ''));
        if (okA && okB && A.title !== B.title) {
          const seen = new Set(); const st = [A, B].flatMap(x => x.statutes || []).filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
          return { ...A, direct: true, guarded: true, category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩種團體，小屏分開回答',
            summary: '您一次問了兩種團體，規定不一樣，小屏分開回答。\n\n' + t1[0] + '：' + A.title + '\n' + A.summary + '\n\n' + t2[0] + '：' + B.title + '\n' + B.summary,
            statutes: st, refs: [A, B].flatMap(x => x.refs || []), notes: [...new Set([A, B].flatMap(x => x.notes || []))], steps: [], docs: [], laws: [], actions: A.actions || [], questionState: { focus: 'compound' } };
        }
        return menu2(q, [...similar(x1 + m[3], 3), ...similar(x2 + m[3], 3), ...similar(q, 4)], '您一次問了兩種團體，小屏怕只答到其中一種。');
      }
    }
    /* D2. 「…，公會的呢」後半只有另一種團體的名稱：走到這裡表示沒能把兩種團體分開回答 → 選單 */
    { const cl = String(q || '').normalize('NFKC').split(/[，,；;。？?！!]+/).map(x => NFK(x)).filter(x => x.length >= 2);
      const lastc = cl[cl.length - 1] || '', mm = lastc.match(/^(?:那麼|那)?(合作社|社區發展協會|社區協會|協會|公會|工會)的?呢$/);
      if (cl.length >= 2 && mm) { const t1 = typesOf(cl[0]), t2 = typesOf(mm[1]);
        if (t1.length === 1 && t2.length === 1 && t1[0] !== t2[0] && !/分別|分開|兩件事|兩種/.test(a.title) && !(coversType5(t1[0], NFK(a.title)) && coversType5(t2[0], NFK(a.title)))) return menu2(q, [...similar(cl[0], 3), ...similar(cl[0].replace(new RegExp(TYPES.find(y => y[0] === t1[0])[1].source), mm[1]), 3), ...similar(q, 4)], '您一次問了兩種團體，小屏怕只答到其中一種。'); } }
    /* E */
    for (const d of DETAILS5) if (d.ask.test(raw) && !d.ans.test(at)) return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard5 = understandingGuard5;
  /* 第4輪（使用者決定）：「幫我寫一份企劃書／新聞稿」這類代寫請求，小屏答不出來時不只說難倒，改導到書表下載頁 */
  const WRITE4 = /^(請問|請|可以|能不能|可不可以|麻煩)?(幫我|幫忙|請幫我|幫我們|代我|替我)(們)?(寫|擬|草擬|做|打|生|產生|準備|弄)(一|個|份|篇|封|張|下)?|代寫|幫寫/;
  function ghostwrite4(q, a) {
    if (!a || !WRITE4.test(NFK(q))) return null;
    if (!(a.unanswered || /難倒小屏|查無符合資料/.test(a.title || ''))) return null; // 已經有對題答案的照原本回答
    return { direct: true, guarded: true, category: '服務說明', title: '小屏沒辦法代寫文件，常用書表可以到「書表下載」頁下載',
      summary: '小屏是回答人民團體會務問題的櫃檯，沒辦法幫您代寫企劃書、新聞稿、信件這類文件。\n\n縣府提供的常用書表（成立、改選、會員大會、解散等）放在本站的「書表下載」頁，可以下載後自己填寫；找不到合適的書表，或不確定該用哪一份，請電洽承辦人員，縣府總機 08-7320415。',
      statutes: [], notes: [], steps: [], docs: [], laws: [], actions: [{ label: '到書表下載', view: 'forms', sub: '' }, { label: '聯絡承辦', view: 'contact', sub: '' }] };
  }
  if (typeof window !== 'undefined') window.__ghostwrite4 = ghostwrite4;
  /* ── 理解把關第6輪（2026-11-27）──
     一句問兩件事，其中一件答案完全沒談到、也找不到已核對的答案（「…可以兼任村長嗎，還有可以兼巡守隊隊長嗎」「會員大會多久開一次？會場可以放鞭炮嗎？」）
     → 保留原答案，開頭明講另一件小屏沒有把握，不讓民眾以為兩件都答了。
     用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會動到已答對的題目。 */
  const gramsOf6 = part => { const segs = NFK(part).replace(/連署/g, '簽署').replace(/[^一-鿿0-9a-z]/gi, '').split(new RegExp(STOP3.source, 'g')).filter(x => x && x.length >= 2); const g = []; for (const sg of segs) for (let k = 0; k < sg.length - 1; k++) g.push(sg.slice(k, k + 2)); return g; };
  function understandingGuard6(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || a.category === '聯絡承辦' || (a.groups && a.groups.length)) return null;
    if (/^您一次問了兩件事/.test(a.summary || '') || (a.steps && a.steps.length)) return null;
    const at = answerText(a);
    const parts = splitAsk(q);
    if (!parts || parts.length !== 2 || parts[0].bg || parts[1].bg) return null;
    if (/^(如果|假如|要是|萬一|假設|雖然)/.test(parts[0].ask)) return null;
    const g = parts.map(x => gramsOf6(x.ask)), r = g.map(x => x.length ? x.filter(y => at.includes(y)).length / x.length : 1);
    const low = i => (r[i] < 0.25 && g[i].length >= 4) || (r[i] === 0 && g[i].length >= 2);
    const lostI = r[0] >= 0.6 && low(1) ? 1 : (r[1] >= 0.6 && low(0) ? 0 : -1);
    if (lostI < 0) return null;
    const lost = parts[lostI].ask, shown = parts[1 - lostI].ask;
    if (/^(這樣|那這樣|這樣子)?(可以|行|合法|有效|算數|對)(嗎|呢)?$/.test(lost) || /^.{0,6}(也|一樣|同樣)/.test(lost)) return null;
    /* 理解把關1201-23：沒答到的那一半是「要準備／檢附哪些文件」，而答案本身就在列要準備、檢附的東西 → 其實已經答了，不說沒有把握 */
    if (/(準備|檢附|附上|附|帶|備妥|備齊)(哪些|什麼|那些|哪幾樣|啥)?(文件|資料|東西|書表|表單|表格|證件)|(文件|資料|書表|表單)[^，,。？?]{0,4}(有哪些|要哪些|是什麼)/.test(NFK(lost)) && (/(要準備|要檢附|應檢附|檢附(下列|以下|四樣|三樣|這些)|應備文件|要帶|要附|應附)/.test(NFK((a.title || '') + '\n' + (a.summary || ''))) || /(要送|要交|要附|要備|應備)[^：:，,]{0,8}(文件|書表|資料)/.test(NFK(a.title || '')))) return null;
    const role = (shown.match(/理事長|常務理事|常務監事|理事|監事|總幹事|會員代表|會員|社員/) || [''])[0];
    if (resolvePart(lost) || (role && !lost.includes(role) && resolvePart(role + lost))) return null; // 另一半其實有已核對的答案，交給分開回答的邏輯，不在這裡說沒有把握
    return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + shown + '」的部分；「' + lost + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
  }
  if (typeof window !== 'undefined') window.__understandingGuard6 = understandingGuard6;
  /* ── 理解把關第7輪（2026-11-27）──
     A. 「合作社的社員可以同時是協會的會員嗎」：跨兩種團體的「同時是／同時加入」，答案只談一種（或方向相反：協會加入合作社）→ 選單。
     （「如果理事會開不成，但是要報預算，可以先送嗎」改修在第3輪的條件句把關：最後一句太短時連同前一句比對。）
     C. 「協會成立三年了一直沒開大會」：已經成立的協會，答案卻是怎麼成立 → 選單。
     D. 「會員大會可以收費嗎，入場要繳錢」：問開會收費，答案沒談到開會 → 選單。
     E. 「我要申請房屋稅減免」：個人的稅，問句沒有提到任何團體 → 固定用語（不拿協會免稅的答案硬答）。
     用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  const TAX7 = /房屋稅|地價稅|牌照稅|綜所稅|綜合所得稅|所得稅|遺產稅|贈與稅|土地增值稅|契稅|燃料費/;
  function understandingGuard7(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a), tt = NFK(a.title);
    const cross7 = /(同時|也)(是|當|加入|參加|成為|具有)/.test(raw) && /合作社|社員/.test(raw) && /協會|社團/.test(raw);
    if ((a.category === '團體查詢' || (a.groups && a.groups.length)) && !cross7) return null; // 第7輪：「我是合作社社員也可以同時是協會會員嗎」原本被當成名冊查詢
    /* E */
    if (TAX7.test(raw) && /^(我|我家|我的|我們家|自己|個人|本人|我爸|我媽)/.test(raw) && !/協會|社團|團體|公會|合作社|社區|會址|會館|本會|會所|理事|監事|會員|社員|捐/.test(raw)) return fixedPhrase2(q, []);
    /* A */
    if (cross7 && !(/合作社|社員/.test(tt) && /協會|社團/.test(tt.replace(/協會或法人可以加入合作社/, '')) && /同時|兩|兼/.test(tt)))
      return menu2(q, [...similar(q, 6), '一個人可以同時參加兩個協會嗎'], '您問到兩種團體的身分，小屏怕答錯方向。');
    /* C */
    if (/成立(?:了|已經)?(?:[0-9一二三四五六七八九十兩幾好多]+)(?:年|個月)/.test(raw) && /怎麼成立|成立.{0,4}(流程|步驟|程序)|籌組/.test(tt) && !/怎麼成立|如何成立|要怎麼申請成立/.test(raw))
      return menu2(q, [...similar(raw.replace(/成立(?:了|已經)?(?:[0-9一二三四五六七八九十兩幾好多]+)(?:年|個月)(?:了)?/, ''), 6), '協會沒有依規定召開會員大會怎麼辦', '會員大會怎麼開'], '');
    /* D */
    if (/(會員大會|大會|開會|會議)/.test(raw) && /(收費|收錢|繳錢|交錢|付錢|入場費|報名費|門票|入場)/.test(raw) && !/會費|出席費|車馬費|便當|餐費|場地費|租金|講師費/.test(raw) && !/大會|開會|會議/.test(tt))
      return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard7 = understandingGuard7;
  /* ── 理解把關第8輪（2026-11-27）──
     A. 「會員欠繳會費兩年，但他是候補理事，可以遞補嗎」：問的是欠費（停權）的人能不能遞補、出席、投票，答案完全沒談會費或停權 → 選單。
     B. 「新理事長想換一家銀行，存摺要怎麼處理」：問換往來銀行，答案只談原銀行的印鑑變更 → 選單。
     C. 「合作社社員大會跟協會會員大會可以同一天一起開嗎」：同一句同時講合作社和另一種團體，答案兩種都沒談到 → 選單。
     D. 「會員大會主席可以不讓會員發言嗎」：問開會發言的權利，答案沒談到發言 → 選單。
     E. 「講師費可以給多少，要扣稅嗎」：問金額標準，答案只談扣稅、沒有金額標準 → 保留答案，開頭明講金額這部分沒把握。
     用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  function understandingGuard8(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = answerText(a);
    /* A */
    if (/欠繳|欠費|欠會費|沒繳會費|未繳會費|沒有繳會費|會費沒繳|會費沒有繳|會費欠|停權/.test(raw) && /候補|遞補|理事|監事|投票|選舉權|被選舉|參選|出席|表決/.test(raw) && !((/會費|欠繳|欠費/.test(raw) ? /會費|欠繳|欠費/ : /停權/).test(at)))
      return menu2(q, ['沒繳會費的會員可以投票嗎', '欠繳會費的人可以參選理事嗎', '被停權的會員可以遞補理事嗎', ...similar(q, 5)], '');
    /* B */
    if (/(換|改|轉)(到|成|去)?(一家|別家|另一家|另外一家|其他|新的|別的)(往來)?銀行|(換|更換|改換)(往來)?銀行|銀行(要換|想換|換掉|換別家)/.test(raw) && !/印鑑|印章|負責人|簽名|簽章/.test(raw) && !/合作社/.test(raw) && !/開戶|新戶|結清|銷戶|換銀行|更換銀行|轉存/.test(at))
      return menu2(q, ['協會怎麼開銀行帳戶', ...similar(q, 6)], '');
    /* C */
    if (/合作社/.test(raw) && /(協會|公會|工會|社團)/.test(raw.replace(/合作社/g, '')) && !/合作社/.test(at) && !/(協會|公會|社團)/.test(NFK(a.title)))
      return menu2(q, similar(q, 7), '您問到兩種團體，小屏怕答錯方向。');
    /* D */
    if (/發言|講話|發表意見|表達意見|提問|麥克風/.test(raw) && /(不讓|不准|禁止|限制|打斷|不給|拒絕|關掉|不能|不要講|別講|不要說|不要再講|閉嘴|停止)/.test(raw.replace(/(不能|不可以|不得|沒有|沒)(參加|參與)?(表決|投票|舉手)(權)?/g, '')) && !/發言|講話|意見/.test(at))
      return menu2(q, similar(q, 7), '');
    /* E */
    const fee = raw.match(/(講師費|鐘點費|出席費|車馬費|交通費|誤餐費|便當費|餐費|稿費|主持費|顧問費)(?:可以|要|能|最多|一次|一小時|一節)?.{0,8}(給多少|多少錢|多少|上限|最多|標準|行情)/);
    if (fee && !new RegExp(fee[1] + '.{0,20}(標準|上限|最高|以下|每(小時|節|次))').test(at) && !/金額.{0,6}(看|依|由|沒有規定)|沒有(規定|訂).{0,8}(金額|多少)|固定金額/.test(at)) {
      if (!new RegExp(/講師費|鐘點費/.test(fee[1]) ? '講師費|鐘點費' : fee[1]).test(at)) return menu2(q, similar(q, 7), '');
      return { ...a, guarded: true, summary: '您問的「' + fee[1] + '可以給多少」，本站查不到已核對的金額標準，建議您電洽承辦人員；下面先回答其他部分。\n\n' + (a.summary || '') };
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard8 = understandingGuard8;
  /* ── 理解把關 2026-11-28 第1輪（接在第8輪之後）──
     A. 問「名稱可以跟別的協會一樣嗎」，答案沒談到名稱相同（例如被「改名程序」搶答）→ 選單，第一項是名稱限制。
     B. 駕照、行照、監理站、罰單、牌照稅等個人監理業務，答案沒談到 → 固定用語（不要配到「車子登記到協會」）。
     C. 東西壞了「誰要修、找誰修、維修費誰出」，答案沒談維修 → 選單（不要配到「財產報廢」）。 */
  function understandingGuard9(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a);
    /* A */
    if (/(名稱|名字|會名|名號|同名|撞名|重名)/.test(raw) && (/(跟|和|與|同)(別的|其他|別人|別家|另一個|已經有的|現有的?|人家的?).{0,10}(一樣|相同|重複|同名)|同名|撞名|重名|名稱重複|名字重複/.test(raw)) && !/相同|同名|重複|一樣/.test(at))
      return menu2(q, ['協會的名稱可以跟別的協會一樣嗎', '協會想換名字', ...similar(q, 5)], '');
    /* B */
    if (/(駕照|考照|路考|行照|監理站|監理所|監理處|罰單|牌照稅|燃料稅|換照|驗車|汽車牌照|機車牌照)/.test(raw) && !/(駕照|行照|罰單|考照|牌照)/.test(at)) // 「車子要依監理機關規定」這種順帶一提不算有答到
      return fixedPhrase2(q, []);
    /* C */
    if (/(壞了|壞掉|故障|不能用|不會動|不動了|漏水|破掉|損壞)/.test(raw) && /(誰要?修|誰來修|誰負責修?|找誰修|誰出錢|修理費|維修費|修繕費|誰付|誰負擔)/.test(raw) && !/(維修|修理|修繕)/.test(at))
      return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard9 = understandingGuard9;

  /* ── 理解把關 2026-11-28 第2輪：D 兩種團體（協會＋合作社）同問退出 → 兩邊各答；E 一句問兩件事（連接詞分隔、前半沒有問號）答案只談到其中一半 → 選單 ── */
  function understandingGuard10(q, a) {
    if (!a || !a.title || a.guarded) return null;
    if (/兩件事|兩種團體|難倒小屏|想先確認|暫時無法回覆/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'compound' || fs === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    /* D：協會會員＋合作社社員同問「退出」：沒有逗號可拆，原本只答差別或只答合作社 */
    if ((/協會|社團/.test(raw) && /合作社/.test(raw) || /退社/.test(raw) && /退會/.test(raw)) && !/信用合作社|社區發展|公會|工會|農會|漁會/.test(raw) && /(退出|退會|退社|出會|離開)/.test(raw) && !/(股金|退股|退錢|退費|理事|監事|理事長|主席)/.test(raw)) {
      const A = resolvePart('協會會員要怎麼退會'), B = resolvePart('合作社社員可以退社嗎');
      if (A && B && A.title !== B.title) {
        const blk = (n, x) => '第' + n + '個問題：' + x.title + '\n' + x.summary;
        const seen = new Set(); const st = [...(A.statutes || []), ...(B.statutes || [])].filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
        return { ...A, direct: true, guarded: true, category: '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
          summary: '您一次問了協會和合作社兩種團體，小屏分開回答。\n\n' + blk('一（協會）', A) + '\n\n' + blk('二（合作社）', B),
          statutes: st, refs: [A, B].flatMap(x => x.refs || []), notes: [...new Set([A, B].flatMap(x => x.notes || []))], steps: [], docs: [], laws: [], actions: A.actions || [], questionState: { focus: 'compound' } };
      }
      return menu2(q, ['協會會員要怎麼退會', '合作社社員可以退社嗎', ...similar(q, 5)], '您一次問了協會和合作社兩種團體，小屏怕只答到其中一種。');
    }
    /* E：用「另外／還有／順便／以及／同時／一起」連起兩件事，前半常沒有問號（想增加名額，另外也想調高會費，可以嗎） */
    if (/另外|還有|順便|以及|同時|一起|，也想|,也想/.test(raw) && !a.unanswered) {
      const at = answerText(a);
      /* 巡檢 2026-12-23：「協會改選完順便問勸募許可要去哪裡申請」的「協會改選完」是背景（已經辦完的事），不是要問的另一件事 */
      const done23 = p => !QMARK.test(p) && /(完|好了|結束|結束了|之後|以後|完了|過了)$/.test(p);
      const parts = splitParts(q).filter(p => !done23(p)).map(p => ({ p, ts: topicsIn(p) })).filter(x => x.ts.length);
      /* 去掉背景後只剩一個問題，但原答案沒談到它（「大會開完了，順便問決算要多久內報縣府」原本答成大會紀錄）：改用那一句單獨問的答案 */
      if (parts.length === 1 && splitParts(q).some(done23)) {
        const x = parts[0];
        if (x.ts.filter(g => g.re.test(at)).length / x.ts.length < 0.6) {
          const r = resolvePart(x.p.replace(/^問/, ''));
          if (r && x.ts.every(g => g.re.test(answerText(r)))) return { ...r, direct: true, guarded: true };
          return menu2(q, similar(x.p, 8), '小屏怕沒有答到您真正想問的那一件事。');
        }
      }
      if (parts.length >= 2) {
        /* 理解把關第58輪：這一半在問「要報縣府」，答案完全沒談到縣府、備查 → 不算答到（「協會改選完要報縣府，另外銀行印鑑也要換嗎」原本只答銀行） */
        /* 理解把關第59輪：這一半問的是「理監事名冊」，答案談到選任職員簡歷冊或負責人名冊就算答到（「大會紀錄要報縣府，還有新的理監事名冊也要嗎」） */
        const roster59 = x => /(理監事|理事|監事|職員|負責人|當選)(的)?(名冊|名單|簡歷冊)/.test(x.p) && /(職員|負責人|理監事|理事|監事)[^，。；]{0,4}(名冊|簡歷冊)/.test(at);
        const cov = x => roster59(x) ? 1 : (/(報|送)(給)?(縣府|縣政府|主管機關|社會處)/.test(x.p) && !/(報|送|陳報|函報)(請)?(給)?(縣府|縣政府|主管機關|社會處)|備查|核備|核准/.test(at)) ? 0 : x.ts.filter(g => g.re.test(at)).length / x.ts.length;
        const miss = parts.filter(x => cov(x) < 0.6), hit = parts.filter(x => cov(x) >= 0.6);
        if (miss.length && hit.length) {
          /* 理解把關第58輪：兩半各一件事，原答案答了前半；沒答到的那一半單獨問有專門答案、而且答案談到那一半的主題 → 兩件事分開回答，不出選單
             （「協會改選完要報縣府，另外銀行帳戶的負責人也要一起改嗎」） */
          if (parts.length === 2 && miss.length === 1 && a.summary && !(a.steps && a.steps.length)) {
            const mp = miss[0].p.replace(/^(另外|還有|順便|以及|同時)/, ''); const gq = typesOf(raw); const mpT = typesOf(mp).length || gq.length !== 1 ? mp : gq[0] + mp;
            const ev58 = (hit[0].p.match(/^(.{2,12}?(完|後|之後|以後))/) || [])[1] || ''; let B58 = null;
            for (const c58 of [mpT, ev58 ? ev58 + mp.replace(/^(協會|社團|公會|合作社)/, '') : '']) { if (!c58) continue; const r58 = resolvePart(c58); if (r58 && r58.title !== a.title) { B58 = r58; break; } }
            if (B58 && B58.title !== a.title && (miss[0].ts.every(g => g.re.test(answerText(B58))) || [...grams(mp)].filter(g => NFK(B58.title).includes(g)).length >= 2) && !/(您是不是要問|難倒|想先確認)/.test(B58.title)) {
              const seen = new Set(); const st = [...(a.statutes || []), ...(B58.statutes || [])].filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
              const first = parts[0] === miss[0] ? [B58, a] : [a, B58];
              return { ...a, direct: true, guarded: true, title: '您問了兩件事，小屏分開回答', summary: '您一次問了兩件事，小屏分開回答。\n\n第一個問題：' + first[0].title + '\n' + first[0].summary + '\n\n第二個問題：' + first[1].title + '\n' + first[1].summary,
                statutes: st, refs: [a, B58].flatMap(x => x.refs || []), notes: [...new Set([a, B58].flatMap(x => x.notes || []))], steps: [], docs: [], laws: [], questionState: { focus: 'compound' } };
            }
          }
          const rel = []; const per = Math.max(2, Math.floor(8 / parts.length));
          for (const x of parts) rel.push(...similar(x.p, per));
          return menu2(q, rel, '您一次問了不只一件事，小屏怕只答到其中一半。');
        }
      }
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard10 = understandingGuard10;
  /* ── 理解把關 2026-11-30：F 剛接手、前任什麼都沒留（答案被職稱帶走，沒談交接）→ 選單；G「解散／改選／交接之後，某樣東西怎麼處理」配到內建流程答案，
        但答案根本沒提那樣東西 → 選單；H 解散的是協會、合作社只是「錢要給誰」的對象，卻配到合作社答案 → 選單；I 補助＋法人登記同問，答案只談其中一邊 → 選單 ── */
  const RECIPIENT_COOP = /(給|歸|捐贈?|贈與?|送|轉)[^，,。？?]{0,6}合作社/;
  function understandingGuard11(q, a, onlyH) {
    if (!a || !a.title) return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const isMenu = /您是不是要問/.test(a.title);
    const at = answerText(a) + '｜' + NFK((a.steps || []).map(x => Array.isArray(x) ? x.join('') : x).join(''));
    /* H：排在其他把關之前，確保選單第一則是協會的剩餘財產題 */
    if (/(協會|社團)/.test(raw) && /解散/.test(raw) && RECIPIENT_COOP.test(raw) && !/社員|股金|公積|公益金|合作社.{0,6}(解散|清算)/.test(raw)) {
      if (isMenu || a.unanswered || /合作社/.test((a.category || '') + a.title) || !/(剩餘|賸餘|剩下)/.test(a.title))
        return menu2(q, ['協會解散剩下的錢可以送給其他團體嗎', '協會解散後剩下的財產怎麼處理', ...similar(q, 5)], '');
      return null;
    }
    if (onlyH || a.guarded) return null;
    if (/兩件事|兩種團體|難倒小屏|想先確認|暫時無法回覆/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'compound' || fs === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    if (isMenu || a.unanswered) return null;
    /* F */
    if (/(新接|剛接|接手|接任|新上任|剛上任|新來的|剛當上?|新任的?)/.test(raw) && /(前任|上一任|上任|之前的|以前的|舊的?)(總幹事|理事長|會計|秘書長?|幹事|出納|幹部)?[^，,。？?]{0,10}(沒留|沒有留|沒交接|沒有交接|沒移交|沒有移交|不交|沒給|什麼都沒|都沒留|都沒有留|找不到人|都帶走)/.test(raw) && !/(交接|移交)/.test(at) && !/(預算|決算|會費|大會|改選|選舉|章程|補助|勸募|理事會|監事會|開會|會議|報稅|結算申報|工作計畫|工作報告|年度計畫|計畫書|會員名冊|會址|法人登記)/.test(raw.split(/[，,。；;]/).filter(Boolean).pop() || '')) /* 理解把關1130-21：補工作計畫、工作報告、名冊、會址、法人登記 */ // 最後一句另有明確主題（預算什麼時候送）時，前半只是背景，不擋
      return menu2(q, ['新舊任理事長要辦交接嗎', '交接時有爭議怎麼辦', '交接過程要不要報縣府', ...similar(q, 5)], '');
    /* I */
    if (/補助/.test(raw) && /(法人登記|登記法人|登記成?為?法人|社團法人|法人資格|法人身分)/.test(raw) && /(一定|要先|需要|要不要|需不需要|可以|能|才能|必須|嗎)/.test(raw) && !(/補助/.test(at) && /法人/.test(at)))
      return menu2(q, ['申請補助要不要先立案', '協會一定要辦法人登記嗎', ...similar(q, 5)], '您問的是「申請補助」和「法人登記」兩件事的關係，小屏怕只答到其中一邊。');
    /* G：答案（多半是流程型）完全沒提到民眾問的那樣東西。
       第292輪：圖章、大印、鋼印、關防＝圖記；房子、土地、設備等＝財產（答案已談剩餘財產時不再出選單） */
    {
      const m = raw.match(/(?:解散|改選|交接|立案|成立|合併)(?:之後|以後|完之後|完以後|完|後)[，,]?(?:協會|社團|公會|我們|本會|原本|原來|原有|以前|的)*(.{2,10}?)(?:要|該|應該|可以)?(?:怎麼辦|怎麼處理|如何處理|怎麼弄|歸誰|給誰|交給誰|誰管|還能用嗎|可以繼續用嗎|可以留著嗎)/);
      if (m) {
        const obj = m[1].replace(/^的+|的+$/g, '');
        const head = obj.slice(-2);
        if (obj.length >= 2 && !/^(要|該|怎麼|如何|之後|以後)/.test(obj) && !/剩|賸|財產|錢|款|經費|帳|印章|圖記|圖章|大印|鋼印|關防|戳章|證書|會員|理事|監事|職員|員工|會費|債|清算/.test(obj) && !(/房|土地|建物|會館|不動產|設備|東西|車|物品|器材/.test(obj) && /(剩餘|賸餘)財產/.test(at)) && !at.includes(head) && !at.includes(obj.slice(0, 2)))
          return menu2(q, [a.title, ...similar(q, 6).filter(x => x !== a.title)], '');
      }
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard11 = understandingGuard11;
  /* ── 理解把關 2026-11-30 第2輪：J 問「投票箱／票匭」本身（保管、放哪、誰準備），答案卻在談投票時段、改選時程 → 選單；
        K 用協會名義參選、助選、拉票，答案卻在談公職人員能不能當理事長 → 選單 ── */
  function understandingGuard12(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = answerText(a);
    if (/(投票箱|票箱|票匭).{0,8}(保管|保存|封存|留|放|多久|幾年|誰|哪|丟|銷毀|借|買|準備)/.test(raw) && !/(選票|選舉票|異議|爭議|票數|開出|多出|不符|發出)/.test(raw) && !/(投票箱|票箱|票匭).{0,12}(保管|保存|封存)|(保管|保存|封存).{0,12}(投票箱|票箱|票匭)/.test(at))
      return menu2(q, ['選票要保管多久', ...similar(q, 5)], '');
    if (/(協會|社團|團體|理事長|會長).{0,8}名義.{0,8}(參選|競選|選舉|助選|拉票|推薦|背書)|(助選|拉票|站台|輔選)/.test(raw) && !/(助選|拉票|站台|輔選|競選|政治活動|候選人|政黨)/.test(at))
      return menu2(q, similar(q, 7), '');
    /* N：合作社與協會（含社區發展協會）兼職，卻被判成「同一合作社雙重當選」→ 改回已核對的協會與合作社兼職答案 */
    if (/合作社/.test(raw) && /協會/.test(raw) && /同時|兼/.test(raw) && /同一合作社/.test(a.title || '') && !/同一|本合作社|一個合作社|同一家/.test(raw)) {
      const alt = typeof verifiedRoundAnswer === 'function' ? verifiedRoundAnswer(normalizeQuestion('協會理監事可以兼合作社理監事嗎'), {}) : null;
      if (alt && alt.title && !/同一合作社/.test(alt.title)) return { ...alt, direct: true, guarded: true };
      return menu2(q, ['協會理監事可以兼合作社理監事嗎', ...similar(q, 5)], '');
    }
    /* L：與團體無關的生活事務（寵物、民宿、健保、勞保…）卻配到協會答案 → 固定用語 */
    if (/寵物|民宿|健保|勞保|護照|駕照|彩券|罰單|河川|汽車|房子|房屋/.test(raw) && !/協會|社團|團體|公會|合作社|社區|理事|會員|立案|人民團體|社會團體|職業團體|法人|員工|職員|工作人員|總幹事|秘書長|幹事|會計|出納|助理|兼職|工讀|臨時工|臨時人員|臨時員工|打工|計時|聘人|請人|會址|會所|辦公室|辦公處|解散|清算/.test(raw) && /協會|社團|人民團體|公會|合作社|立案|法人/.test((a.title || '') + (a.category || '')))
      return { category: '其他', title: '抱歉，這個問題難倒小屏了', summary: '抱歉，這個問題難倒小屏了，小屏暫時無法回答喔！建議您先電洽承辦人員詢問～縣府總機 08-7320415 轉社會處承辦人', notes: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], unanswered: true, guarded: true };
    /* M：沒繳會費卻問能不能投票、停權，答案卻在講一般繳費規定 → 選單 */
    if (/會費/.test(raw) && /不交|不繳|不付|欠|免繳|不用繳|不用交|沒繳|沒有繳|沒交|沒有交|不想繳/.test(raw) && /投票|選舉|停權|除名|權利|發言/.test(raw) && !/停權|除名|投票|欠|權利/.test(a.title || ''))
      return menu2(q, ['沒繳會費的人選舉那天可以投票嗎', '會員欠會費能不能停權或除名', ...similar(q, 5)], '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard12 = understandingGuard12;
  /* ── 理解把關 2026-11-30 第3輪：J「被協會開除」沒說是員工還是會員，不直接配勞資爭議答案 → 選單（第一則是會員除名）；
        K 里長、議員等公職選舉配到協會改選答案 → 固定用語 ── */
  const STAFF_CTX = /員工|職員|工作人員|總幹事|秘書長|幹事|秘書|會計|出納|助理|上班|工作|薪|工資|勞工|勞保|勞健保|勞基法|雇主|老闆|資遣|解僱|解雇|解聘|辭退|炒魷魚|革職|不續聘|契約/;
  const PUBLIC_OFFICE = /村里長|里長|村長|鄰長|鄉長|鎮長|市長|縣長|議員|立委|立法委員|總統|鄉民代表|鎮民代表|市民代表|民意代表|公職人員/;
  function understandingGuard13(q, a) {
    if (!a || !a.title || a.guarded) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆/.test(a.title) || a.unanswered) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    /* J */
    if (/^(員工被協會開除|勞資爭議調解)/.test(a.title) && /開除|踢出|趕出|踢掉|趕走/.test(raw) && !STAFF_CTX.test(raw))
      return menu2(q, ['會員被除名可以申訴嗎', '除名要經過誰決議', '員工被開除不服怎麼辦', ...similar(q, 4)], '您說的「開除」，小屏不確定是指會員被除名，還是員工被解僱，兩種情形的規定不一樣。');
    /* L：兩種團體用「跟／和／與」並列在一起問（社區發展協會跟職業工會的理事人數上限），答案沒有同時談到兩種團體 → 選單 */
    {
      const src = String(q || '').normalize('NFKC').replace(/\s+/g, '');
      const TY = '(?:社區發展協會|社區協會|(?:商業|工業)?同業公會|職業工會|產業工會|企業工會|工會|公會|合作社|基金會|協會|社團)';
      if (new RegExp(TY + '的?(?:跟|和|與|及|還有|、)(?:一般的?)?' + TY).test(src)) {
        const ty = comparisonTypes(src);
        if (ty.length >= 2) {
          const at = textOf(a);
          const ok = ty.every(n => TYPES.find(x => x[0] === n)[1].test(n === '協會' ? at.replace(/社區發展協會|社區協會/g, '＿') : at));
          if (!ok && !(a.questionState && /^(cross-|compound|clarify)/.test(String(a.questionState.focus || '')))) return menu(q, null);
        }
      }
    }
    /* M：「解散之後還用協會名義辦活動／聚餐／募款」配到名稱、清算以外的答案，而答案沒有談名義 → 選單 */
    if (/解散/.test(raw) && /名義/.test(raw) && /(辦|舉辦|開|募|收|簽|對外)/.test(raw) && !/名義/.test(answerText(a)) && !/辦活動/.test(a.title))
      return menu2(q, ['協會怎麼解散', '清算期間可以辦活動嗎', '協會解散後名稱可以給別人用嗎', ...similar(q, 4)], '');
    /* K */
    if (PUBLIC_OFFICE.test(raw) && /選舉|改選|投票|罷免|參選/.test(raw) && !/協會|社團|公會|合作社|社員|理事|監事|會員|社區發展|可以(當|擔任|兼)|能(當|兼)/.test(raw) && !/(請|找|邀請?|拜託|讓)[^，,。？?]{0,4}(村里長|里長|村長|鄰長|鄉長|鎮長|議員|民意代表|鄉民代表|鎮民代表)[^，,。？?]{0,8}(監票|唱票|發票|計票|記票|選務)/.test(raw) && !PUBLIC_OFFICE.test(answerText(a)))
      return fixedPhrase2(q, []);
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard13 = understandingGuard13;
  /* ── 理解把關 2026-11-30 第5輪：
        M 章程和法規寫的不一樣、問照哪個，答案卻只講法規的一般規定 → 選單；
        N「想辦甲也想辦乙，要先辦哪一個」答案只談其中一件 → 選單；
        O 問選舉、會議的現場細節（號次、抽籤、政見、布條…），卻配到內建流程答案而且答案沒提那個細節 → 選單 ── */
  const ELECTION_DETAIL = /號次|抽籤|抽號|籤筒|政見|文宣|傳單|看板|旗幟|紅布條|布條|桌次|座位表|胸花|背板|司儀/;
  const SCENE_DETAIL = /號次|抽號|籤筒|紅布條|布條|桌次|座位表|胸花|背板|司儀/;
  const KBANS = a => typeof KB !== 'undefined' && KB.some(e => e.title === a.title);
  function understandingGuard14(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = answerText(a);
    /* M */
    if (/章程/.test(raw) && /(法規|法律|法令|人團法|人民團體法|母法|規定只要|法條)/.test(raw) && /(照哪|聽哪|依哪|看哪|以哪|哪(一)?(個|邊)(為準|優先|才對|算數|有效)|以誰為準|誰優先|哪個大|衝突|牴觸|抵觸)/.test(raw) && !/(為準|優先|牴觸|抵觸|較嚴|更嚴|從嚴|比法(規|律|令)(更|還)?(嚴|高)|不得低於|不能低於|不得牴觸|章程另有(規定|訂定)|章程(可以|得)(另|訂|規定)|和法令不符|與法令不符|違反法令或章程)/.test(at)) /* 第294輪：已直接答「章程和法律規定不一樣：要提案修改章程」不再改成選單 */
      return menu2(q, similar(q, 7), '您問的是章程和法規寫的不一樣時要照哪一個，小屏怕只答到法規的一般規定。');
    /* N */
    if (/(先辦哪|先做哪|先弄哪|先處理哪|先申請哪|先跑哪|哪(一)?(個|件|樣|項)(要|應該|該)?先|先[^，,。？?]{1,10}還是先|誰先誰後|辦理順序|先後順序)/.test(raw)) {
      const parts = raw.split(/[，,；;。？?！!]|也想|也要|又想|又要|還想|還要|以及|還有|跟|和|與|及|、|還是/).map(p => ({ p, ts: topicsIn(p) })).filter(x => x.ts.length);
      const names = new Set(parts.flatMap(x => x.ts.map(g => g.name)));
      if (parts.length >= 2 && names.size >= 2) {
        const cov = x => x.ts.filter(g => g.re.test(at)).length / x.ts.length;
        if (parts.some(x => cov(x) < 0.6)) {
          const rel = []; for (const x of parts) rel.push(...pickByTopic(() => true, x.ts, 2), ...similar(x.p, 1, 0.2));
          return menu2(q, [...rel, ...similar(q, 4)], '您一次問了不只一件事，小屏怕只答到其中一半。');
        }
      }
    }
    /* O */
    {
      const m = raw.match(ELECTION_DETAIL);
      if (m && !at.includes(m[0]) && !a.direct && KBANS(a))
        return menu2(q, [...((a.steps || []).length >= 3 ? [a.title] : []), ...similar(q, 6).filter(x => x !== a.title)], '');
      const m2 = raw.match(SCENE_DETAIL);
      if (m2 && !at.includes(m2[0]) && !/(布|條|旗|幟|看板|座位|桌|司儀|主持|抽|籤|號)/.test(at.replace(/條文|第[0-9一二三四五六七八九十百]+條|條例|條件|主持人|字號|文號|編號|帳號|號碼|統一編號/g, '')))
        return menu2(q, similar(q, 7), '');
    }
    /* P：問「被罷免／解任之後還能不能再選、再當」，答案卻只講罷免的程序 */
    {
      if (/(被|遭|經)[^，,。？?]{0,4}(罷免|解任|撤免|解職)|(罷免|解任|撤免|解職)(之後|以後|後|完|掉)/.test(raw) && /(再|還能|還可以|還可不可以|又|重新|下次|下一屆|下屆).{0,8}(選|當|參選|擔任|出來|登記)/.test(raw) && !/(再(度|次)?(參選|當選|擔任|選任|被選|選)|不得(再)?(參選|當選|擔任)|下(一)?屆|仍(然)?(是|為|具)|還是理事|理事(的)?(身分|資格)|監事(的)?(身分|資格))/.test(at))
        return menu2(q, similar(q, 7), '');
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard14 = understandingGuard14;
  /* ── 理解把關 2026-11-30 第6輪：P 一句話並列兩種團體（社區發展協會、合作社、公會＋同鄉會、宗親會等），答案只談其中一種 → 選單；
        Q 商業同業公會與工業會（工業同業公會）並列，答案只談其中一種 → 選單；
        R 請議員、里長等來開會致詞、當貴賓，答案卻在談公職人員入會或當理事長 → 選單 ── */
  const NAMED15 = /同鄉會|宗親會|校友會|聯誼會|婦女會|老人會|長青會|體育會|後援會|促進會|研究會|獅子會|同濟會|青商會|扶輪社/;
  const OTHER15 = /社區發展協會|社區協會|合作社|公會|工會/;
  function understandingGuard15(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體|分別|分開/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || (a.groups && a.groups.length) || a.category === '團體查詢') return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const at = answerText(a);
    const J = '(?:跟|和|與|及|、|還有|或)';
    const mP = raw.match(new RegExp('(' + OTHER15.source + ')的?' + J + '(' + NAMED15.source + ')|(' + NAMED15.source + ')的?' + J + '(?:我們的?)?(' + OTHER15.source + ')'));
    if (mP && !/改成|變成|轉型|轉成|改制|合併|加入|合辦|合作(?!社)|一起辦|聯合|共同|共用|合用|同一個?人|同一位|同時(當|擔任|兼)/.test(raw)) { /* 第7輪：共用會址、同一人當兩會理事長是在問兩個團體之間的關係，不是比較兩種團體 */
      const named = mP[2] || mP[3];
      if (!at.includes(named) && !/一般協會|社會團體/.test(a.title || '')) return menu2(q, [...similar(raw.replace(new RegExp('(' + OTHER15.source + ')的?' + J), ''), 3), ...similar(raw.replace(new RegExp(J + '(?:我們的?)?(' + NAMED15.source + ')|(' + NAMED15.source + ')的?' + J), ''), 3), ...similar(q, 3)], '您一次問了兩種團體，小屏怕只答到其中一種。');
    }
    if (/商業(同業)?公會|商業會/.test(raw) && /工業(同業)?公會|工業會/.test(raw) && !/改成|變成|轉型|改制|合併|加入/.test(raw) && !(/商業/.test(at) && /工業/.test(at)))
      return menu2(q, [...similar(raw.replace(/(跟|和|與|及|、|還有|或)?工業(同業)?公會|(跟|和|與|及|、|還有|或)?工業會/, ''), 3), ...similar(raw.replace(/商業(同業)?公會(跟|和|與|及|、|還有|或)?|商業會(跟|和|與|及|、|還有|或)?/, ''), 3), ...similar(q, 3)], '您一次問了兩種團體，小屏怕只答到其中一種。');
    if (/(議員|民意代表|立委|立法委員|村長|里長|鄉長|鎮長|市長|縣長|鄉民代表|鎮民代表)/.test(raw) && /致詞|致辭|貴賓|來賓|蒞臨|剪綵|剪彩|頒獎/.test(raw) && !/兼|擔任|當(理事|監事|理事長|會員)/.test(raw) && !/致詞|致辭|貴賓|來賓|列席/.test(at))
      return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard15 = understandingGuard15;
  /* ── 理解把關 2026-11-30 第7輪 ──
     Q.「改章程也要改選，可以同一次大會一起辦嗎」：兩件會務問能不能一起辦，答案只談其中一件 → 選單。
     R.「兩個協會共用會址，理事長也是同一個人」：後半句是另一個條件（同一人當兩會理事長），答案沒談 → 選單。
     用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  const EVENTS16 = [['章程', /章程|修章/], ['改選', /改選|選舉|選理監事|選理事|換屆/], ['補選', /補選/], ['罷免', /罷免/], ['解散', /解散/], ['改名', /改名|更名|換名/], ['會址', /會址|地址|搬家|搬遷|遷址/], ['預算', /預算|工作計畫/], ['決算', /決算|工作報告/], ['法人', /法人登記|法人/], ['會費', /會費/], ['除名', /除名/], ['分會', /分會|分支/]]
    .map(g => ({ name: g[0], re: g[1] }));
  function understandingGuard16(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const at = answerText(a);
    /* Q */
    if (/(一起|同一次|同一場|同一天|同場|一併|順便|合併)(大會|會議|會員大會)?[^，,。？?]{0,6}(辦|開|做|處理|選|改|報|送|討論|表決|通過|提案|進行)/.test(raw) && /(可以|可不可以|能不能|能否|行不行|行嗎|好嗎|嗎|要不要|需不需要|還是)/.test(raw)) {
      const ev = EVENTS16.filter(g => g.re.test(raw));
      if (ev.length >= 2 && ev.some(g => !g.re.test(at))) {
        const rel = []; for (const g of ev) rel.push(...pickByTopic(t => !/合作社/.test(t) || /合作社/.test(raw), [g], 2));
        return menu2(q, [...rel, ...similar(q, 6)], '您一次問了不只一件事，小屏怕只答到其中一半。');
      }
    }
    /* R */
    if (/(理事長|會長|負責人|總幹事)(也|都|又|還)?(是|由)?(同一個人|同一人|同個人|同一位)/.test(raw) && /(和|跟|與|及|、|兩個|二個)/.test(raw) && !/(同一個?人|同一位)可以(同時)?(當|擔任|做)/.test(raw) && !/(兼任|兼|同時擔任|同時當|其他團體)/.test(at))
      return menu2(q, ['一個人可以同時當兩個協會的理事長嗎', a.title.length <= 30 ? a.title : '', ...similar(q, 6)], '您一次問了不只一件事，小屏怕只答到其中一半。');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard16 = understandingGuard16;
  /* ── 理解把關 2026-11-30 第9輪 ──
     S.「改選完沒報縣府，申請補助會不會有影響」：前半是背景，真正問的是補助，答案完全沒談補助 → 選單。
     T. 協會和合作社的「理事會／監事會」通知期限放一起問，答案沒有同時談到兩邊的理監事會通知 → 選單。
     U. 大會手冊、開會資料問「一定要印紙本嗎、可以用電子檔嗎」，答案沒談紙本或電子 → 選單。
     用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  function understandingGuard17(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const at = answerText(a);
    /* S */
    if (/補助/.test(raw) && /(沒有?報|沒有?送|未報|未送|沒有?備查|沒有?核備|沒有?報備|忘了?記?(報|送)|沒去報|沒有?變更|沒有?更新)/.test(raw) && /(影響|還能申請|還可以申請|可以申請|能申請|能不能申請|可不可以申請|申請得到|申請.{0,8}(被拒|不過|不准|退件|不給|有問題)|拿不到|領不到|被扣)/.test(raw) && !/補助/.test(at))
      return menu2(q, ['沒報縣府可以申請補助嗎', (a.title.split(/[：:]/)[0].length <= 20 ? a.title.split(/[：:]/)[0] : ''), ...similar(q, 6)], '您的問題有兩個部分，小屏怕只答到其中一半。');
    /* T */
    if (/合作社/.test(raw) && /協會|社團|人民團體/.test(raw) && /(理事會|監事會|理監事會|理監事聯席)/.test(raw) && /(通知|幾天前|幾日前)/.test(raw) && !/社員大會|會員大會/.test(raw) && !(/合作社/.test(at) && /(理事會|監事會).{0,30}(七|7)日前/.test(at) && /章程/.test(at)))
      return menu2(q, ['協會理事會幾天前通知', '合作社理事會幾天前通知', ...similar(q, 5)], '您一次問了兩種團體，小屏怕只答到其中一種。');
    /* U */
    if (/(手冊|大會資料|開會資料|會議資料)/.test(raw) && /(紙本|電子檔|電子版|PDF|pdf|線上|印幾|幾本|不印|不用印|不要印|一定要印|要印嗎|無紙)/.test(raw) && !/(紙本|電子|印製|列印|印刷)/.test(at))
      return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard17 = understandingGuard17;
  /* 理解把關 2026-11-30 第10輪：
     S 帶律師、會計師、外人一起查帳，答案沒提到這種人 → 選單
     T 最後問「他捐的東西要不要還」，答案沒談捐贈 → 選單
     U 問舊印章、留下來的印章怎麼處理，答案沒談印章 → 選單 */
  function understandingGuard18(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const at = answerText(a);
    /* S */
    const who = raw.match(/(?:帶|請|找|委託|陪|偕同|讓)[^，,。？?]{0,6}(律師|會計師|記帳士|外人|外面的人|專家|顧問|朋友|家人|親友)/);
    if (who && /(查帳|查核|看帳|對帳|查帳冊|查財務)/.test(raw) && /(監事|監察|會員|理事)/.test(raw) && !at.includes(who[1]))
      return menu2(q, ['監事可以查帳嗎', '會員可以要求看帳嗎', ...similar(q, 6)], '小屏查到的答案沒有談到「' + who[1] + '」能不能一起查帳，怕直接回答會答錯。');
    /* T */
    if (/[，,。；;？?]/.test(raw) && /(捐|贈|送)(的|給協會的|給會裡的|出來的)?[^，,。？?]{0,8}(要還|還給|還他|還她|退還|要回|拿回|討回|收回)/.test(raw.split(/[，,。；;？?]/).filter(Boolean).slice(-1)[0] || '') && !/(捐|贈)/.test(at))
      return menu2(q, [a.title.length <= 30 ? a.title : '', ...similar(q, 6)], '您一次問了不只一件事，小屏怕只答到其中一半。');
    /* U */
    if (/(印章|圖記|大印|印信)/.test(raw) && /(留下|留著|遺留|留給|沒在運作|沒有在運作|沒運作|不運作|停擺|沒人管|過世|往生)/.test(raw) && /(怎麼處理|如何處理|怎麼辦|要處理|處理掉|繳回|銷毀|還給誰|交給誰|給誰)/.test(raw) && !/(印章|圖記|印信|印鑑)/.test(at))
      return menu2(q, ['協會的圖記遺失或損壞怎麼辦', '協會很久沒運作怎麼辦', '解散後圖記要繳回嗎', ...similar(q, 5)], '小屏查到的答案沒有談到印章要怎麼處理，怕直接回答會答錯。');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard18 = understandingGuard18;
  /* 理解把關 2026-11-30 第11輪：
     V 問「成立協會／組社團要去哪裡辦、去哪裡申請」，沒提法人、法院、登記，卻配到「怎麼登記成社團法人」
     W 問開會通知能不能「寫在同一張、合併寄、一起發」，答案沒談合併
     X 問理事長過世後「帳戶、存摺（和印章）」怎麼處理，答案沒有同時談到過世（出缺）和帳戶印章
     Y 問改章程、改名稱「要先開理事會還是直接開大會」，答案完全沒談章程或改名 */
  function understandingGuard19(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    const at = answerText(a);
    /* V */
    if (/登記成社團法人|社團法人登記|法人登記/.test(a.title) && !/法人|法院|登記|財團/.test(raw) && /(成立|籌組|組一?個?|設立|創立|發起|社團|協會)/.test(raw) && /(去|到|在|要去|要到|向)(哪裡?|哪邊|哪個單位|哪一個單位|誰)(辦|申請|送|問|找)|哪裡(辦|申請)|找誰(辦|申請)/.test(raw))
      return menu2(q, ['怎麼成立社會團體', ...similar(q, 6)], '');
    /* W */
    if (/(通知|通知單|開會通知|公文)/.test(raw) && /(同一?張|同一?封|同一?份|合併|合在一起|寫在一起|併在一起|一起寄|一起發|一起通知|併同)/.test(raw) && !/(同一張|同一封|同一份|合併|併同|一併|一起寄|一起發|併案)/.test(at))
      return menu2(q, similar(q, 7), '');
    /* X */
    if (/(過世|去世|死亡|死掉|死了|往生|身故)/.test(raw) && /(理事長|會長|負責人)/.test(raw) && /(帳戶|戶頭|存摺|存款|提款|領錢)/.test(raw) && !(/(過世|去世|死亡|身故|出缺)/.test(at) && /(帳戶|戶頭|存摺|存款|印章|印鑑|圖記|銀行)/.test(at)))
      return menu2(q, ['理事長過世了協會的帳戶怎麼辦', '理事長出缺怎麼辦', ...similar(q, 5)], '您的問題有兩個部分，小屏怕只答到其中一半。');
    /* Y */
    if (/(章程|改名|更名|名稱)/.test(raw) && /(改|修|換|變更)/.test(raw) && /(先開理事會|先開理監事|直接開大會|直接開會員大會|理事會還是|還是.{0,4}(理事會|大會)|要不要開大會|要開大會嗎)/.test(raw) && !/(章程|改名|更名)/.test(at))
      return menu2(q, ['章程怎麼修改', '協會可以改名嗎', ...similar(q, 5)], '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard19 = understandingGuard19;
  /* 理解把關 2026-11-30 第12輪：
     W 個人的勞保、國保、勞退給付怎麼算（沒有提到團體或員工）→ 固定用語，不配「協會員工加保」的答案
     X 問顏色、尺寸、字體、材質這種細節，答案完全沒提到 → 選單
     Y 一句問兩件事，其中一件是「補助找誰申請」，答案沒講向誰申請 → 開頭明講這一部分沒有把握
     V 最後一句問「要跟某人講嗎／要通知某人嗎」，答案沒談到通知、告知、同意 → 開頭明講這一部分沒有把握 */
  function understandingGuard20(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    const at = answerText(a);
    /* W */
    if (/(勞保|勞工保險|勞退|勞工退休金|國保|國民年金|農保|公保|軍保)[^，,。？?]{0,8}(給付|年金|退休金|一次金|月退|老年|失能|遺屬)/.test(raw) && /(怎麼算|如何算|算法|試算|領多少|可以領|能領|怎麼領|如何領|怎麼請領|幾歲|何時.{0,3}領|多少錢)/.test(raw)
      && !/(協會|社團|團體|公會|合作社|社區|理事|監事|會員|社員|員工|職員|工作人員|幹事|秘書|聘|僱|雇|志工|本會|會務人員)/.test(raw)) return fixedPhrase2(q, []);
    /* X */
    const DETAIL = [[/顏色|什麼色|哪種色|哪個色|彩色|黑白|白色|紅色|黃色|藍色|綠色|粉紅/, /顏色|色紙|彩色|黑白|白色|紅色|黃色|藍色|綠色|用色/], [/字體|字型|幾號字|字要多大|字級/, /字體|字型|號字|字級|楷書|正楷|字的大小/], [/材質|紙質|磅數|幾磅|厚度|多厚/, /材質|紙質|磅|厚度|木質|銅質|橡皮|牛角/]];
    for (const [ask, ans] of DETAIL) { const m = raw.match(ask); if (m && !ans.test(at) && !/自己決定|自行決定|沒有規定|沒有限制|自訂/.test(a.title) && !/(制服|背心|旗|布條|招牌|logo|標誌|會徽|網站)/i.test(raw))
      return menu2(q, [a.title.length <= 30 ? a.title : '', ...similar(q, 6)], '小屏查到的答案沒有談到「' + m[0] + '」，怕直接回答會答錯。'); }
    /* Z 問能不能用書面、通訊、傳閱、群組來審查或表決，答案完全沒談到這種方式 → 選單 */
    { const mz = raw.match(/(書面|通訊|傳閱|群組|LINE|line|賴)[^，,。？?]{0,3}(審查|審核|表決|決議|投票|開會|同意)/);
      if (mz && /(理事會|監事會|理監事|大會|會議)/.test(raw) && !/書面|通訊|傳閱|群組|視訊|LINE/i.test(at))
        return menu2(q, ['理事會可以用書面表決嗎', '可以用LINE群組開會表決嗎', ...similar(q, 6)], '小屏查到的答案沒有談到能不能用「' + mz[1] + '」的方式，怕直接回答會答錯。'); }
    /* N 改選、理事長換人之後「要不要通知銀行、國稅局、法院」：答案沒有談到那個單位的變更 → 選單 */
    { const mn = raw.match(/(?:通知|告知|知會|報備)[^，,。？?]{0,3}(銀行|郵局|農會|國稅局|稅捐處|法院)|(銀行|郵局|農會|國稅局|稅捐處|法院)[^，,。？?]{0,5}(?:通知|告知|知會|報備)/);
      const ent = mn && (mn[1] || mn[2]);
      if (ent && /(改選|換人|換屆|交接|新任|卸任|異動|換理事長|換了理事長)/.test(raw) && !(at.includes(ent) && /變更|異動|更換|換發|更新/.test(at)))
        return menu2(q, ['協會改選後銀行印鑑要變更嗎', '理事長換人統一編號的負責人要變更嗎', ...similar(q, 5)], '小屏查到的答案沒有談到要不要通知「' + ent + '」，怕直接回答會答錯。'); }
    /* Y、V */
    if (/^您一次問了兩件事/.test(a.summary || '')) return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2) return null;
    const note = (shown, lost) => ({ ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + shown + '」的部分；「' + lost + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') });
    const SUBSIDY = /補助[^，,。？?]{0,4}(找誰|跟誰|向誰|去哪裡?|哪裡|哪個單位|哪個機關)[^，,。？?]{0,3}(申請|辦|問)|(找誰|跟誰|向誰|去哪裡?|哪裡|哪個單位|哪個機關)(可以|能)?申請[^，,。？?]{0,6}補助/;
    for (let i = 0; i < 2; i++) { const p = parts[i].ask, o = parts[1 - i].ask;
      if (SUBSIDY.test(p) && !/保險|保費|投保/.test(p) && !SUBSIDY.test(o) && !/補助/.test(o)
        && !/(向|洽|找|請)[^，。；\n]{0,14}(申請|提出|送件)|受理(機關|單位)|申請(窗口|期限|期間|時間|表件|方式|流程)|(公所|社會處|衛福部|縣府)[^，。；\n]{0,10}(申請|受理|公告)/.test(at)) return note(o, p); }
    const last = parts[1].ask, first = parts[0].ask;
    const mv = last.length <= 12 && last.match(/^(?:那|還|這樣)?(?:要不要|需不需要|需要|要|得|應該要?|該)(?:先|再|另外)?(?:跟|向|和|通知|告知|告訴|知會)([^，,。？?]{1,8}?)(?:講|說|報告|通知|知道|同意|一聲|報備)?(?:一聲|一下)?(?:嗎|呢)?$/);
    if (mv && !parts[1].bg && !/(縣府|主管機關|社會處|公所|國稅局|法院|銀行|承辦)/.test(last) && !/通知|告知|知會|同意|報告|說明|公告|徵得|經[^，。]{0,6}(同意|通過)/.test(at)) return note(first, last);
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard20 = understandingGuard20;
  /* 理解把關 2026-11-30 第13輪：
     A 問「公會和協會的○○一樣嗎」，答案標題只講公會（或只講協會），重點回答裡完全沒有另一種團體（只在注意事項帶一句「和協會不同」不算）
     B 問某件事「可以在臉書／網站／群組公告、公布嗎」，答案完全沒談公告、公布、公開、張貼
     C 同時問「大會改成會員代表大會要不要修章程」和「代表怎麼選」，答案沒談修改章程 */
  function understandingGuard21(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體|分開看|分別/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    /* A */
    if (/公會/.test(raw) && /協會|社團/.test(raw.replace(/社區發展協會|社區協會/g, '＿')) && /(一樣|相同|差別|差在|差異|不一樣|有什麼不同|有何不同|比較)/.test(raw)) {
      const body = String(a.title || '') + '\n' + String(a.summary || '') + '\n' + (a.steps || []).map(s => typeof s === 'string' ? s : (s && (s.t || s.text || s.title || '') + (s.d || s.desc || ''))).join('\n');
      const hasGuild = /公會|商業團體法|工業團體法|職業團體/.test(body), hasAssoc = /協會|社會團體|人民團體法/.test(body);
      /* 「公會和協會的○○一樣嗎」兩種並列：答案兩種都要談到。「○○公會的…，跟協會一樣嗎」是以前面那種為主：答案有談到前面那種就放行（例：醫師公會的理事可以連任嗎，跟一般協會一樣嗎） */
      const r2 = raw.replace(/社區發展協會|社區協會/g, '＿');
      const coord = /公會.{0,3}(和|跟|與|及|還有).{0,4}(協會|社團)|(協會|社團).{0,3}(和|跟|與|及|還有).{0,8}公會/.test(r2);
      const guildFirst = r2.indexOf('公會') < r2.search(/協會|社團/);
      if (coord ? !(hasGuild && hasAssoc) : !(guildFirst ? hasGuild : hasAssoc)) return menu2(q, similar(q, 7), '您問的是兩種團體的比較，小屏怕只答到其中一種。');
    }
    /* B */
    if (/(臉書|FB|粉專|粉絲專頁|粉絲團|官網|網站|網路上|IG|LINE群組|賴群|群組)/i.test(raw) && /(公告|公布|公開|張貼|貼出|貼在|貼到|PO出?|發布)/i.test(raw) && !/(通知|開會)/.test(raw)) {
      const at = answerText(a);
      if (!/(公告|公布|公開|張貼|揭露|刊登|臉書|網站|網路)/.test(at)) return menu2(q, similar(q, 7), '');
    }
    /* C 同時問「大會改成會員代表大會要不要修章程」和「代表怎麼選」，答案沒談修改章程 */
    if (/(改成|改為|改開|改用|改採|變成|換成)(開|用|採)?(會員)?代表大會/.test(raw) && /(修章|修改章程|改章程|章程要不要改|要改章程)/.test(raw) && /代表.{0,4}(怎麼|如何)(選|產生)|(怎麼|如何)(選|產生).{0,4}代表/.test(raw) && !/(修改章程|修章|章程變更|變更章程|訂入章程|章程(要|須|應|得)?先?(訂|載)明)/.test(answerText(a)))
      return menu2(q, ['會員人數太多可以改成會員代表大會嗎', '會員代表怎麼選', ...similar(q, 5)], '您的問題有兩個部分，小屏怕只答到其中一半。');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard21 = understandingGuard21;
  /* 理解把關 2026-11-30 第14輪：
     A 整句被當成「先確認是哪一種」的反問，但其實是一句問兩件事、兩件各自都有已核對的答案，而且後半的主題（例：夫妻、親屬）反問裡完全沒有 → 兩件分開回答
     B 問公司、行號、商號自己的登記、解散、歇業（不是協會的事），卻配到協會的答案 → 固定用語
     C 要小屏翻譯文件、或問文件可不可以用英文／外文寫，答案完全沒談語言 → 固定用語
     D 問「要花多少錢」，答案完全沒談到錢 → 保留原答案，開頭明講費用這一部分沒有把握
     E 問存摺、帳冊、名冊不見了，答案完全沒談遺失、補發 → 選單 */
  function understandingGuard22(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|暫時無法回覆|兩件事|兩種團體|分開看|分別/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const clarify = /想先確認|先確認|要先分清/.test(a.title) || (a.questionState && /clarify/.test(a.questionState.focus || ''));
    /* B */
    if (/^(請問|想請問|想問)?(我(的|們的?|開的|家的?|自己的)?|一間|一家|自己的)?(有限|股份有限|獨資|合夥)?(公司|行號|商號|商行|企業社|工廠)/.test(raw) && /(解散|登記|設立|變更|歇業|停業|清算|註銷|結束營業|負責人|撤銷)/.test(raw)
      && !/(協會|社團|團體|公會|合作社|工會|會員|社員|理事|監事|捐|贊助|補助|入會|加入|社區|基金會|立案|法人登記)/.test(raw)) return fixedPhrase2(q, []);
    /* C */
    if (/(翻譯|翻成|翻做|翻為|譯成|譯為)|(英文|日文|外文|越南文|印尼文|泰文|韓文|外語)(版|寫|書寫|撰寫|填|填寫|記|記錄|紀錄)|用(英文|日文|外文|越南文|印尼文|泰文|韓文|外語)/.test(raw) && !/(英文|外文|外語|翻譯|譯本|中文|國語|語言|語文|譯名)/.test(answerText(a))) return fixedPhrase2(q, []);
    /* A */
    if (clarify) {
      const parts = splitAsk(q);
      if (!parts || parts.length !== 2 || parts[0].bg || parts[1].bg) return null;
      const p1 = parts[0].ask, p2 = parts[1].ask + (parts[1].tail || '');
      if (p1.length < 6 || p2.length < 8 || /^(如果|假如|要是|萬一|那|但是|可是|不過)/.test(p2) || /呢$/.test(p2)) return null;
      const t1 = topicsIn(p1).map(g => g.name), extra = topicsIn(p2).filter(g => !t1.includes(g.name) && !g.re.test(answerText(a)));
      if (!extra.length) return null;
      const A = resolvePart(p1), B = resolvePart(p2);
      if (!A && B) return menu2(q, [p1, p2, ...similar(q, 5)], '您一次問了兩件事，小屏怕只答到其中一半。');
      if (!A || !B || A.title === B.title || !A.summary || !B.summary || (A.steps && A.steps.length) || (B.steps && B.steps.length)) return null;
      const seen = new Set(); const st = [A, B].flatMap(x => x.statutes || []).filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
      return { category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答', direct: true, guarded: true, statutes: st, refs: [A, B].flatMap(x => x.refs || []), notes: [...new Set([A, B].flatMap(x => x.notes || []))],
        summary: '您一次問了兩件事，小屏分開回答。\n\n第一個問題：' + A.title + '\n' + A.summary + '\n\n第二個問題：' + B.title + '\n' + B.summary, steps: [], docs: [], laws: [], actions: A.actions || [], questionState: { focus: 'compound' } };
    }
    /* D */
    if (/(要|會|需要|得|大概|大約)?(花|繳|付|收|準備)?多少(錢|費用)|費用(是|要|大概|大約)?多少|(規費|手續費|登記費)(是|要)?(多少|幾)/.test(raw) && /(登記|申請|辦|聲請|立案|成立|補發|變更)/.test(raw) && a.summary && !(a.steps && a.steps.length)
      && !/[0-9０-９一二三四五六七八九十百千萬兩]+\s*(元|塊)|費|免費|不用錢|不收|錢|金額/.test(answerText(a)))
    { if (splitParts(q).length < 2) return menu2(q, similar(q, 7), '小屏查到的答案沒有談到費用，怕直接回答會答錯。');
      return { ...a, guarded: true, summary: '您問到要花多少錢，這一部分小屏查到的答案沒有談到，怕答錯，請向受理的機關確認。下面先回答其他部分。\n\n' + a.summary }; }
    /* E 問存摺、帳冊、名冊這類東西不見了、弄丟了，答案完全沒談遺失、補發 → 選單 */
    if (/(存摺|帳冊|帳簿|帳本|名冊|印章|圖記|證書|收據|憑證|紀錄簿)(都|也|又|全|全部|通通|被)?(不見|弄丟|搞丟|遺失|找不到|丟了|丟掉了|被偷)/.test(raw) && !/(遺失|不見|補發|掛失|毀損|滅失|弄丟|重刻|失竊|找不到|遭竊)/.test(answerText(a)))
      return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard22 = understandingGuard22;
  /* 理解把關 2026-11-30 第15輪：
     A 問個人的勞工退休金、勞保給付、年金怎麼請領、怎麼算（不是問協會幫員工提繳、投保），答案沒談請領 → 固定用語
     B 問公司、行號、工廠的登記（設立、變更、停業），句子裡沒有協會、團體、合作社，答案卻是承辦人名單或沒談公司 → 固定用語 */
  function understandingGuard23(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a);
    if (/(勞工退休金|勞退|退休金|勞保|國民年金|國保|老年給付|老年年金|失業給付|職災給付|生育給付|育嬰津貼)/.test(raw) && /(請領|怎麼領|如何領|怎樣領|領取|去哪裡?領|哪裡領|怎麼申請|如何申請|可以領|領多少|能領多少|怎麼算|試算)/.test(raw)
      && !/(協會|團體|社團|本會|我們會|員工|工作人員|總幹事|秘書長|幹事|聘|僱|雇主|提繳|投保|加保|扣)/.test(raw) && !/(請領|領取|勞保局|勞工保險局)/.test(at)) return fixedPhrase2(q, []);
    if (/(公司|行號|商號|工廠|商行|企業社)/.test(raw) && /(登記|設立|停業|歇業)/.test(raw) && !/(協會|團體|社團|合作社|公會|工會|工業會|商業會|同業|會員|社員|理事|監事|捐|贊助|入會|入.{0,4}會|加入|本會|我們會)/.test(raw)) return fixedPhrase2(q, []);
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard23 = understandingGuard23;
  /* 理解把關 2026-11-30 第16輪：
     A 「幫我寫一份致詞／辭職信／感謝狀…」這類代寫請求，配到的答案標題完全沒有那份文件（例：開場致詞配到「會員大會怎麼開」、辭職信配到「理監事會議怎麼開」）→ 改回「小屏沒辦法代寫文件」
     B 問致詞、講稿、開場白要講什麼、怎麼寫，答案標題不是在談致詞 → 選單
     C 問感謝狀、獎狀，答案完全沒談感謝狀、表揚 → 選單 */
  const DOCS24 = [['致詞', /致詞|講稿/], ['致辭', /致[詞辭]|講稿/], ['講稿', /致詞|講稿/], ['演講稿', /致詞|講稿|演講/], ['開場白', /致詞|開場/], ['賀詞', /賀詞|致詞/], ['感謝詞', /感謝/], ['感謝狀', /感謝狀|獎狀/], ['獎狀', /感謝狀|獎狀/], ['新聞稿', /新聞/], ['企劃書', /企劃|計畫|計劃/], ['企畫書', /企劃|企畫|計畫/], ['辭職信', /辭職|請辭|辭呈/], ['辭職書', /辭職|請辭|辭呈/], ['辭呈', /辭職|請辭|辭呈/], ['邀請函', /邀請/], ['邀請卡', /邀請/], ['文案', /文案|宣傳/], ['貼文', /貼文|臉書|公告/], ['簡報', /簡報/], ['存證信函', /存證信函/], ['標語', /標語/], ['口號', /口號/], ['自傳', /自傳/], ['履歷', /履歷/], ['祝福', /祝福/], ['悼詞', /悼/], ['輓聯', /輓/], ['道歉信', /道歉/], ['道歉啟事', /道歉/], ['聲明稿', /聲明/], ['情書', /情書/], ['作文', /作文/], ['詩', /詩/]];
  function understandingGuard24(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|暫時無法回覆|沒辦法代寫/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    /* A */
    if (WRITE4.test(raw)) {
      const d = DOCS24.find(x => raw.includes(x[0]));
      if (d && !d[1].test(String(a.title || ''))) return ghostwrite4(q, { unanswered: true, title: '難倒小屏' });
    }
    /* B */
    if (/(致[詞辭]|講稿|演講稿|開場白|賀詞|司儀稿|主持稿)/.test(raw) && /(講什麼|說什麼|講些什麼|說些什麼|怎麼講|怎麼說|怎麼寫|如何寫|內容|範本|範例|參考|重點)/.test(raw) && !/(致[詞辭]|講稿|開場白|司儀|主持)/.test(String(a.title || '')))
      return menu2(q, similar(q, 7), '');
    /* C 問感謝狀、獎狀（頒發、申請、怎麼做），答案完全沒談感謝狀、表揚 → 選單 */
    if (/(感謝狀|感謝牌|獎狀|獎牌|獎座)/.test(raw) && !/(感謝狀|感謝牌|獎狀|獎牌|獎座|表揚|獎勵|獎項)/.test(answerText(a))) return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard24 = understandingGuard24;
  /* 理解把關 2026-11-30 第17輪：
     A 問「哪一家比較便宜、比較好、推薦哪家」這類要小屏推薦廠商、保險公司、銀行的問題，本站沒有這種資料 → 固定用語
     B 要小屏代寫或問致詞稿、講稿、新聞稿怎麼寫，答案完全沒談到那份稿子 → 說明不代寫、導到書表下載 */
  function understandingGuard25(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|沒辦法代寫/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a);
    if (/(哪一?(家|間)|哪個牌子|哪一?個廠商|哪裡買|去哪買).{0,14}(便宜|划算|優惠|省錢|比較好|最好|推薦|有信用|可靠)|(推薦|介紹)(一下)?.{0,3}(哪一?(家|間)|廠商|保險公司|銀行|會計師|記帳士|律師|代書|印刷廠|餐廳|遊覽車)|(便宜|划算|推薦)的(廠商|保險公司|保險|銀行|會計師|記帳士|律師|代書|印刷廠|餐廳|遊覽車)/.test(raw)
      && !/(推薦|便宜|划算|比價|詢價|估價|採購)/.test(at)) return fixedPhrase2(q, []);
    if (/(致詞稿?|講稿|演講稿|新聞稿|文案|賀詞|祝賀詞|感謝詞|謝詞|主持稿|司儀稿|開場白|祝壽詞|悼詞|祭文)/.test(raw) && (WRITE4.test(raw) || /(怎麼寫|如何寫|怎樣寫|寫法|範本|範例|要寫什麼|寫什麼|內容)/.test(raw))
      && !/(致詞|講稿|新聞稿|文案|賀詞|謝詞|主持稿|司儀|開場白|悼詞|祭文)/.test(at)) {
      const w = ghostwrite4('幫我寫一份文件', { unanswered: true, title: '難倒小屏' }); if (w) return w; }
    /* B2 「幫我寫開會通知／公文／會議紀錄」：答案沒有談到怎麼寫、範本、書表 → 一樣說明不代寫 */
    if (/^(請問|請|可以|能不能|可不可以|麻煩)?(幫我|幫忙|請幫我|幫我們|代我|替我)(們)?(寫|擬|草擬|打)(一|個|份|篇|封|張|下)*.{0,8}(通知|公文|函|紀錄|記錄|企劃|計畫書|報告|簡報|手冊|稿|信|申請書|提案|議程|公告)/.test(raw)
      && !/(書表|範本|範例|格式|下載|應載明|應記載|要寫|寫明|載明)/.test(at)) {
      const w = ghostwrite4('幫我寫一份文件', { unanswered: true, title: '難倒小屏' }); if (w) return w; }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard25 = understandingGuard25;
  /* 理解把關 2026-11-30 第18輪：
     A 「幫我算所得稅／幫我試算要繳多少稅」這類代算稅額的請求，小屏不會算，也不該拿「協會可以申請免稅嗎」之類的答案來配 → 固定用語 */
  function understandingGuard26(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|暫時無法回覆|沒辦法代寫/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    if (/(幫我|幫忙|替我|幫我們|代為|代我)[^，,。？?]{0,4}(算|試算|計算|估算|估)/.test(raw) && /(所得稅|綜所稅|稅金|稅額|多少稅|房屋稅|地價稅|遺產稅|贈與稅|營業稅|扣繳)/.test(raw)) return fixedPhrase2(q, []);
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard26 = understandingGuard26;
  /* 理解把關 2026-11-30 第19輪：
     A 問「要不要／可不可以拍照、錄影、錄音、合照、直播」，配到的答案完全沒談到拍照錄影（例：「理事長交接時要拍照嗎」配到交接清冊，開頭還是「要。」）→ 選單
     B 人數不夠（沒過半、流會）卻已經選了，問選舉「有效嗎、算數嗎」：答案沒談到效力 → 選單 */
  function understandingGuard27(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|沒辦法代寫/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    if (/(人數|出席|到場|會員).{0,4}(不夠|不足|沒過半|未過半|沒有過半|不到一半)|流會|沒過半|未過半/.test(raw) && /選/.test(raw) && /(有效|無效|算數|效力|算不算|這樣算|算嗎|作數|成立嗎)/.test(raw)
      && !/(無效|效力|有效|撤銷|不生效|得撤銷)/.test(answerText(a))) return menu2(q, similar(q, 7), '');
    const m = raw.match(/拍照|照相|拍個照|合照|合影|錄影|攝影|錄音|直播|拍影片|拍攝/);
    if (!m) return null;
    if (!/(要不要|需不需要|需要|一定要|要|可以|可不可以|能不能|能|得|應該|必須|用不用).{0,6}(拍照|照相|拍個照|合照|合影|錄影|攝影|錄音|直播|拍影片|拍攝)|(拍照|照相|合照|合影|錄影|攝影|錄音|直播|拍影片|拍攝).{0,8}(嗎|可以|行不行|要不要|有規定|存證|留存|保存多久|算不算)/.test(raw)) return null;
    if (/(拍照|照相|照片|相片|合照|合影|錄影|攝影|錄音|影音|影像|直播|視訊|拍攝)/.test(answerText(a))) return null;
    return menu2(q, similar(q, 7), '小屏查到的答案沒有談到「' + m[0] + '」，怕直接回答會答錯。');
  }
  if (typeof window !== 'undefined') window.__understandingGuard27 = understandingGuard27;
  /* 理解把關 2026-11-30 第20輪：
     A 問茶水費、便當費、出席費等「費用上限／多少」，卻配到理監事「名額、幾個人」的答案 → 選單
     B 問自己的車被偷、罰單、行照（沒提協會、登記、過戶），卻配到「房子、土地、車子怎麼登記到協會」→ 固定用語
     C 「要換理事長怎麼辦」沒說是改選、辭職還是罷免，卻直接答罷免 → 選單讓民眾自己選
     D 問摸彩、抽獎，答案完全沒談 → 選單
     E 問長照據點，答案完全沒談長照 → 選單 */
  function understandingGuard28(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|沒辦法代寫/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const T = String(a.title || '');
    if (/(名額|各要幾個人|最少幾人|至少要?幾個?人|幾位理事)/.test(T) && /(茶水|便當|餐費|餐點|誤餐|點心|飲料|出席費|車馬費|交通費|紀念品|禮品|獎品|費用|金額|花費|開銷|津貼)/.test(raw) && !/(名額|幾個人|幾位|幾人|人數|幾席|幾名|多少人|多少位)/.test(raw))
      return menu2(q, similar(q, 7), '');
    if (/房子、土地、車子怎麼登記到協會/.test(T) && /(機車|汽車|車子|車|房子|土地)/.test(raw) && !/(協會|團體|社團|本會|我們會|會裡|公會|合作社|社區|登記|過戶|名下|名義|捐|會產|財產|購買|買)/.test(raw))
      return fixedPhrase2(q, []);
    if (/^罷免理事長/.test(T) && /(換(個|一個)?(新的?)?(理事長|會長)|(理事長|會長)(要|想|得|該)?換人)/.test(raw) && !/(換掉|撤換|罷免|不適任|下台|拉下|趕|不做事|亂|爛|不滿|霸|獨裁|不開會|不聽|貪|違法|任期中|中途|做一半)/.test(raw))
      return menu2(q, ['協會改選怎麼辦', '理事長任期中可以換人嗎', '理事長辭職了怎麼辦', '理事長怎麼罷免', '理事長換人了要辦什麼'], '「換理事長」可能是任期到了要改選，也可能是任期中要換人，兩種做法不一樣。');
    const at = T + ' ' + String(a.summary || '') + ' ' + JSON.stringify(a.steps || []); /* 不看「您可能也想問」的連結文字 */
    if (/(摸彩|抽獎|彩券|賓果|對獎|刮刮樂)/.test(raw) && !/(摸彩|抽獎|彩券|賓果|對獎|獎品|獎項|禮品|贈品)/.test(at)) return menu2(q, similar(q, 7), '');
    if ((/長照(?!片)/.test(raw.replace(/理事長照/g, '')) && /(據點|巷弄站|站)/.test(raw) || /c級?(據點|巷弄站)/i.test(raw)) && !/長照(?!片)|長期照顧/.test(at.replace(/理事長照/g, ''))) return menu2(q, similar(q, 7), '');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard28 = understandingGuard28;
  /* 理解把關 2026-11-30 第21輪：
     A 內建的「會費怎麼收」只講金額由章程或大會決定；問的是會費的其他細節（能不能一起收、分期、現金或轉帳、收據…），這則答案沒有談到 → 選單
     B 一句問兩件事，其中一件是「入會費和常年會費可不可以一起收／分開收」，配到的答案沒談到 → 開頭明講這一部分沒有把握 */
  function understandingGuard29(q, a) {
    if (!a || !a.title || a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體|不是這個櫃檯|沒辦法代寫/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = answerText(a);
    const DET = /一起收|一起繳|一次收|合併收|合在一起|分開收|分開繳|分期|分次|現金|匯款|轉帳|刷卡|行動支付|代收|預收|先收|補收|收據|發票/;
    const md = raw.match(DET);
    if (a.title === '會費怎麼收' && md && !at.includes(md[0])) return menu2(q, similar(q, 7), '小屏查到的答案沒有談到「' + md[0] + '」，怕直接回答會答錯。');
    if (/^您一次問了兩件事/.test(a.summary || '')) return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2) return null;
    const TOG = /(一起收|一起繳|一次收|合併收|合在一起收|分開收|分開繳)/;
    for (let i = 0; i < 2; i++) { const p = parts[i].ask, o = parts[1 - i].ask;
      if (/會費/.test(raw) && TOG.test(p) && !TOG.test(o) && !/一起|合併|分開|同時繳|同時收/.test(at))
        return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + o + '」的部分；「' + p + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') }; }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard29 = understandingGuard29;
  /* 理解把關 2026-12-01 第22輪：
     A 兩種團體用「跟、和、與」並列問同一件事，沒有「都」字（「合作社的理事會跟協會的理事會多久開一次」「協會跟社區發展協會的理事任期幾年」），
       原答案只談到其中一種團體 → 兩種團體各自配得到已核對答案就分開回答，配不到就出選單
     B 問常務理事、常務監事的任期，答案完全沒談任期（配到互選名額）→ 選單
     C 會員大會和理事會（監事會）互相比較出席人數、通知、表決門檻，答案只談到其中一種會議 → 選單 */
  const MUTUAL30 = /合辦|合作(?!社)|共同|一起|聯合|簽約|合約|契約|借|租|捐|贊助|同時|兼|改成|變成|轉型|轉成|改制|合併|加入|互相|彼此|之間|共用|關係|誰管|歸誰|哪個|哪一個|哪種|還是/;
  const TY30 = '(合作社|社區發展協會|社區協會|商業同業公會|工業同業公會|同業公會|公會|協會|社會團體|社團)';
  const NOUN30 = /^的?(理監事會|理事會|監事會|社務會|會員代表大會|會員大會|社員代表大會|社員大會|大會|理事長|理事主席|常務理事|常務監事|理監事|理事|監事|會員代表|社員代表|會員|社員|總幹事|章程)?的?/;
  function termAndRenew30(q, a) {
    if (!a || !a.title) return null; const raw = NFK(q), at = textOf(a);
    /* A2 問理事、監事（不是理事長）的任期和連任，答案只講任期幾年、沒講理監事「連選得連任」→ 兩件事分開回答 */
    if (/^一般協會理監事任期/.test(a.title) && /(理事|監事)(?!長|會|主席)/.test(raw.replace(/常務(理事|監事)/g, '')) && !/理事長|會長/.test(raw) && /(任期|一任|一屆|當|做)[^，,]{0,3}(幾年|多久|多長)/.test(raw) && /(連任|幾屆|幾任)/.test(raw) && !/連選得連任/.test(at)) {
      const B2 = resolvePart('理事可以連任幾次');
      if (B2 && /連選得連任/.test(textOf(B2)) && B2.title !== a.title) {
        const seen = new Set(); const st = [a, B2].flatMap(x => x.statutes || []).filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
        return { ...a, direct: true, guarded: true, title: '您問了兩件事，小屏分開回答', summary: '您一次問了兩件事，小屏分開回答。\n\n第一個問題：' + a.title + '\n' + a.summary + '\n\n第二個問題：' + B2.title + '\n' + B2.summary,
          statutes: st, notes: [...new Set([a, B2].flatMap(x => x.notes || []))], steps: [], docs: [], laws: [], questionState: { focus: 'compound' } };
      }
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__termAndRenew30 = termAndRenew30;
  function understandingGuard30(q, a, onlySplit) {
    if (!a || !a.title) return null;
    /* 原本答不出來（難倒小屏）的，只在兩種團體都配得到答案時才改成分開回答 */
    if (a.unanswered && !/您是不是要問/.test(a.title) && !onlySplit) return understandingGuard30(q, Object.assign({}, a, { unanswered: false, guarded: false, title: '（未答）', summary: '', steps: [], notes: [], category: '其他', questionState: null }), 'u');
    if (a.guarded || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|沒辦法代寫|兩件事|兩種團體|分開看|分別/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 8 || raw.length > 40) return null;
    const at = textOf(a);
    /* A */
    const m = raw.match(new RegExp('^(?:請問|想問|想請問|那)?' + TY30 + '(的?[^跟和與及、，,?？]{0,7}?)(?:跟|和|與|及|、)' + TY30 + '(.{4,})$'));
    /* 前一種團體後面只能接會議或職稱（「合作社的理事會跟…」）；「協會會員要退出跟合作社社員要退出…」是兩個完整問句，交給一句兩問處理 */
    if (m && !COMPARE.test(raw) && !MUTUAL30.test(raw) && (!m[2] || (m[2].match(NOUN30) || [''])[0].length === m[2].length)) {
      const t1 = typesOf(m[1]), t2 = typesOf(m[3]);
      if (t1.length === 1 && t2.length === 1 && t1[0] !== t2[0] && (!(coversType5(t1[0], at) && coversType5(t2[0], at)) || /差別|不同的組織/.test(a.title))) { /* 配到「兩種團體的差別」總覽也不算有答 */
        const n2m = m[4].match(NOUN30); let n1 = m[2].replace(/^的/, '').replace(/的$/, ''), n2 = (n2m && n2m[1]) || '';
        const rem = m[4].slice(n2m ? n2m[0].length : 0).replace(/^(也都|都|各自|各)/, '');
        if (rem.length >= 3 && ASK.test(rem)) {
          const fit = (n, ty) => ty === '合作社' ? n.replace(/會員/g, '社員') : n.replace(/社員/g, '會員').replace(/理事主席/g, '理事長');
          if (!n1) n1 = n2; if (!n2) n2 = n1;
          const qA = m[1] + (n1 ? '的' + fit(n1, t1[0]) : '') + rem, qB = m[3] + (n2 ? '的' + fit(n2, t2[0]) : '') + rem;
          const A = resolvePart(qA), B = resolvePart(qB);
          const okA = A && coversType5(t1[0], textOf(A)) && (t1[0] === '合作社' || !/^合作社/.test(A.category || '')), okB = B && coversType5(t2[0], textOf(B)) && (t2[0] === '合作社' || !/^合作社/.test(B.category || ''));
          if (okA && okB && A.title !== B.title) {
            const seen = new Set(); const st = [A, B].flatMap(x => x.statutes || []).filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
            return { ...A, direct: true, guarded: true, category: A.category === B.category ? A.category : '人民團體會務說明', title: '您問了兩種團體，小屏分開回答',
              summary: '您一次問了兩種團體，規定不一樣，小屏分開回答。\n\n' + t1[0] + '：' + A.title + '\n' + A.summary + '\n\n' + t2[0] + '：' + B.title + '\n' + B.summary,
              statutes: st, refs: [A, B].flatMap(x => x.refs || []), notes: [...new Set([A, B].flatMap(x => x.notes || []))], steps: [], docs: [], laws: [], actions: A.actions || [], questionState: { focus: 'compound' } };
          }
          if (onlySplit === true) return null;
          if (onlySplit === 'u' && !(okA || okB)) return null; /* 原本就答不出來、兩種團體也都配不到 → 維持固定用語 */
          return menu2(q, [...similar(qA, 3), ...similar(qB, 3), ...similar(q, 4)], '您一次問了兩種團體，小屏怕只答到其中一種。');
        }
      }
    }
    if (onlySplit) return null;
    { const r2 = termAndRenew30(q, a); if (r2) return r2; }
    /* B */
    if (/常務(理事|監事)/.test(raw) && /(任期|一任|一屆)(是|有)?(幾年|多久|多長)|(當|做|擔任)(幾年|多久)/.test(raw) && !/任期|連任/.test(at)) return menu2(q, similar(q, 7), '');
    /* C */
    if (COMPARE.test(raw) && /大會/.test(raw) && /(理監事會|理事會|監事會)/.test(raw.replace(/聯席/g, '')) && /(出席|人數|門檻|通知|幾天|表決|委託|過半|決議)/.test(raw) && typesOf(raw).length < 2 && !(/大會/.test(at) && /(理監事會|理事會|監事會)/.test(at))) return menu2(q, similar(q, 7), '您問的是會員大會和理事會（監事會）的比較，小屏怕只答到其中一種會議。');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard30 = understandingGuard30;
  /* 理解把關 2026-12-01 第23輪：
     只問「要準備哪些文件／要帶什麼資料」，句子裡沒有提到補助、法人登記，卻配到知識庫的「申請補助，要準備哪些文件？」或「辦社團法人登記要準備哪些文件？」
     （例：「協會可以辦活動嗎，要準備哪些文件」「辦活動要準備哪些文件」）→ 不知道是哪一件事要準備文件，改出選單 */
  function understandingGuard31(q, a) {
    if (!a || !a.title || a.unanswered) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩種團體|不是這個櫃檯|沒辦法代寫/.test(a.title)) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    if (!/(準備|檢附|附上|備妥|備齊|要附|要帶|要備|需要)(哪些|什麼|那些|哪幾樣|啥)|(哪些|什麼|那些)(文件|資料|書表|表單|表格|證件)/.test(raw)) return null;
    /* 整句只有「要帶什麼文件／需要哪些資料」，完全沒說是哪一件事 → 不管配到什麼都改出選單 */
    if (raw.replace(/請問|想問|我們|我|你們|小屏|需要|準備|檢附|附上|備妥|備齊|應該|哪幾樣|哪些|什麼|那些|文件|資料|書表|表單|表格|證件|東西|才能|才行|才可以|一下|[要帶附備有的是啥嗎呢啊？?，,。 ]/g, '').length < 2)
      return menu2(q, similar(q, 7), '您沒有說是哪一件事要準備文件，小屏怕直接回答會答錯。');
    /* 只看標題是「○○要準備哪些文件／什麼」這種知識庫條目：把標題裡的主題（○○）拆成兩個字一組，問句一組都沒有 → 主題對不上 */
    if (!/(要準備|要寫|要附|要帶)[^，,。？?]{0,6}(哪些|什麼)/.test(a.title) || a.direct) return null;
    const topic = NFK(a.title).replace(/(要準備|要寫|要附|要帶|哪些|什麼|文件|資料|證據|書表|表單|一般|協會|社團|辦理?|申請|[^一-鿿])/g, '｜');
    const grams = []; for (const sg of topic.split('｜')) { if (sg.length === 1) grams.push(sg); for (let k = 0; k < sg.length - 1; k++) grams.push(sg.slice(k, k + 2)); }
    const big = grams.filter(x => x.length >= 2);
    if (!big.length || big.some(x => raw.includes(x))) return null;
    return menu2(q, similar(q, 7), '您沒有說是哪一件事要準備文件，或小屏查到的答案和您問的事情對不上，怕直接回答會答錯。');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard31 = understandingGuard31;
  /* 理解把關 2026-12-01 第24輪：
     A 問「當選證書」（誰發、怎麼申請、可不可以自己印），答案完全沒提到當選證書（配到監事職權等）→ 有談當選證書的候選題就出選單，沒有就固定用語
     B 問交接要不要請里長、律師、縣府以外的第三人「見證／公證／在場」，答案只講要辦交接、沒談到見證 → 選單 */
  function understandingGuard32(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = textOf(a);
    /* A */
    if (/當選證書|當選證明|當選通知書/.test(raw) && !/當選證書|當選證明|當選通知/.test(at)) { const rel = similar(q, 8).filter(x => /當選證/.test(x)); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); }
    /* B */
    if (/(交接|移交|監交)/.test(raw) && /(見證|公證|作證|證人|在場|到場|陪同)/.test(raw) && /(里長|村長|鄰長|律師|代書|議員|警察|派出所|公所|第三人|第三方|外人|公正人士|公證人|長輩|耆老)/.test(raw) && !/(見證|公證|里長|村長|律師|第三人|第三方)/.test(at)) return menu2(q, [...similar(q, 5), '交接要找誰監交', '交接過程要不要報縣府'], '您問的是交接要不要請人見證，小屏怕只答到「要辦交接」。');
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard32 = understandingGuard32;
  /* 理解把關 2026-12-01 第25輪：
     A. 問「可不可以／要怎麼掛失（存摺、印鑑、提款卡）」，配到的答案整篇沒有談到掛失（例：配到「協會怎麼開銀行帳戶」「總幹事換人三方蓋章」）→ 選單
     B. 問「有什麼好處／優點／缺點／有什麼用」，配到的答案沒有談好處（例：「辦法人登記有什麼好處」配到「可以登記為社團法人」、「成立協會有什麼好處」配到成立流程）
        → 單獨問就出選單；一句兩問、另一半有答到的，保留答案並說明好處這一部分沒有把握 */
  function understandingGuard33(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|兩件事|兩種團體|不是這個櫃檯|沒辦法代寫/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify' || fs === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || a.category === '聯絡承辦' || (a.groups && a.groups.length)) return null;
    if (/^您一次問了兩件事/.test(a.summary || '')) return null;
    const raw = NFK(q); if (raw.length < 5) return null;
    const at = answerText(a);
    /* A 掛失 */
    if (/掛失/.test(raw) && /(存摺|存簿|印鑑|提款卡|金融卡|支票|帳戶|銀行|郵局|農會)/.test(raw) && !/掛失/.test(at))
      return menu2(q, ['前任理事長不交存摺可以掛失嗎', ...similar(q, 6)], '小屏查到的答案沒有談到「掛失」，怕直接回答會答錯。存摺、印鑑的掛失是銀行的作業，也可以直接洽詢協會往來的銀行。');
    /* B 好處 */
    const mb = raw.match(/(有|有什麼|有啥|有哪些|有甚麼|的)(好處|優點|壞處|缺點|優缺點|用處|好康)|(好處|優點|壞處|缺點|優缺點)(是什麼|有哪些|在哪)|有(什麼|啥|甚麼)用[嗎呢啊?？]*$/);
    if (mb && !/(好處|優點|壞處|缺點|用處|優惠|有利|享有|權利|福利|才行，例如)/.test(at)) {
      const word = (mb[0].match(/好處|優點|壞處|缺點|優缺點|用處|好康/) || ['好處'])[0];
      let parts = null; try { parts = splitAsk(q); } catch (e) {}
      if (parts && parts.length === 2) {
        const hit = parts.map(x => /(好處|優點|壞處|缺點|優缺點|用處|好康|有(什麼|啥|甚麼)用)/.test(NFK(x.ask)));
        if (hit[0] !== hit[1]) { const lost = parts[hit[0] ? 0 : 1].ask, shown = parts[hit[0] ? 1 : 0].ask;
          return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + shown + '」的部分；「' + lost + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') }; }
      }
      return menu2(q, [/法人/.test(raw) ? '協會一定要辦法人登記嗎' : '', ...similar(q, 7)], '小屏查到的答案沒有談到「' + word + '」，怕直接回答會答錯。');
    }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard33 = understandingGuard33;
  /* 理解把關 2026-12-01 第26輪：
     A 問「可以用台語／英文／客語…寫（講、開會）嗎」，答案完全沒提到那種語言（配到「會議紀錄怎麼寫」等）→ 有相關候選題出選單，沒有就固定用語
     B 問慰問金、奠儀、紅白包、花籃這類人情往來的錢，答案完全沒提到（配到「理事長暫時不能視事」等）→ 同上
     C 問開會場地多大、坐不坐得下，答案只講開會地點 → 選單 */
  function understandingGuard34(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯/.test(a.title)) return null;
    const fs = a.questionState && a.questionState.focus;
    if (fs === 'guard-menu' || fs === 'keyword-menu' || fs === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢' || (a.groups && a.groups.length)) return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = textOf(a);
    const out = () => { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); };
    /* A */
    const lang = raw.match(/(台語|臺語|閩南語|客語|客家話|英文|英語|日文|日語|越南文|越南語|印尼文|外文|外語|族語|原住民語|母語|羅馬字|台文|簡體字)/);
    if (lang && /(用|以|講|說|寫|翻譯|翻成)/.test(raw) && /(寫|記|紀錄|記錄|開會|發言|講|說|主持|報告|翻譯|翻成|填|印)/.test(raw) && !/(台語|臺語|閩南語|客語|客家話|英文|英語|日文|日語|越南|印尼|外文|外語|族語|原住民語|母語|羅馬字|台文|簡體|語言|語文|中文|國語)/.test(at)) return out();
    /* B */
    /* 第58輪：「剩下的錢分給會員當紅包」問的是剩餘財產能不能分配，答案已談剩餘財產或分給會員就不擋 */
    const giftShare = /(解散|剩下|剩餘|結餘|財產|存款|帳戶)/.test(raw) && /(分給|發給|分掉|分一分|平分).{0,8}紅包|當紅包|(發|分|包)紅包給/.test(raw) && /(剩餘財產|分給會員|分配)/.test(at);
    if (!giftShare && /(慰問金|慰問品|慰問|奠儀|白包|紅包|禮金|賀禮|花籃|花圈|輓聯|罐頭塔|探病)/.test(raw) && !/(慰問|奠儀|白包|紅包|禮金|賀禮|花籃|花圈|輓聯|罐頭塔|婚喪|喜慶|福利)/.test(at)) return out();
    /* C */
    if (/(場地|會場|地點|地方)/.test(raw) && /(多大|幾坪|坪數|大小|容納|坐得下|坐不下|夠不夠大)/.test(raw) && !/(坪|容納|大小|空間)/.test(at)) return out();
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard34 = understandingGuard34;
  /* 理解把關 2026-12-01 第28輪：
     內建流程型答案（「會員大會怎麼開」「改選一步一步怎麼辦」）被拿來回答「會員大會的紀念品要怎麼選」「大會的桌牌要怎麼擺」這種
     問某一樣東西怎麼處理的問題，而答案整篇沒提到那樣東西 → 有相關候選題出選單，沒有就固定用語 */
  function understandingGuard36(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯/.test(a.title)) return null;
    if (a.groups && a.groups.length) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢') return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const out = () => { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); };
    const at0 = textOf(a);
    /* B 問會場庶務（座位、桌牌、便當、紀念品…）怎麼安排，答案整篇沒提到 → 不管是哪一層的答案都不硬答 */
    const lg = raw.match(/(座位|桌牌|便當|餐盒|點心|茶水|紀念品|禮品|贈品|伴手禮|布條|背板|音響|麥克風|胸花|邀請卡)/);
    if (lg && /(怎麼|如何|怎樣)(選|擺|排|訂|準備|佈置|布置|做|弄|安排|發|買|挑)/.test(raw) && at0.indexOf(lg[1]) < 0) return out();
    /* C 已經成立的協會問「今年要報什麼、要做什麼」，配到內建的「怎麼成立社會團體」 */
    if (/怎麼成立/.test(a.title) && /(去年|前年|今年|上個月|已經|已|才|剛).{0,3}成立(的|了|後|之後|以後)/.test(raw) && /(要|該)(報|送|做|辦|交)(什麼|哪些|啥)/.test(raw) && !/(怎麼|如何|想|要|打算)成立/.test(raw)) return out();
    if (a.direct || a.questionState) return null;
    if (typeof KB === 'undefined' || !KB.some(e => e.title === a.title)) return null;
    if (!(a.steps && a.steps.length >= 3)) return null;
    const m = raw.match(/的([一-鿿]{2,6}?)(?:要|該|應該|都|是|可以)?(?:怎麼|如何|怎樣)[一-鿿]/);
    if (!m) return null;
    const n = m[1];
    if (/流程|程序|手續|步驟|時候|部分|事情|規定|資料|文件|表格|書表|東西|問題|狀況|情形|情況|案子|工作|業務|會務/.test(n)) return null;
    const at = textOf(a);
    for (let i = 0; i < n.length - 1; i++) if (at.indexOf(n.slice(i, i + 2)) >= 0) return null;
    const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []);
  }
  if (typeof window !== 'undefined') window.__understandingGuard36 = understandingGuard36;
  /* 理解把關 2026-12-01 第29輪：
     問句的主角是會務以外的東西（海報、名片、獎盃、寵物、喝酒、合照…），答案整篇沒提到那樣東西
     → 例：「改選的海報要貼在哪裡」配到「改選完要報縣府」、「改選的海報要怎麼做」配到改選流程 → 有相關候選題出選單，沒有就固定用語 */
  function understandingGuard37(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯/.test(a.title)) return null;
    if (a.groups && a.groups.length) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢') return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    const m = raw.match(/(海報|看板|名片|獎盃|獎牌|紀念牌|感謝狀|錦旗|旗子|旗幟|制服|背心|帽子|貼紙|寵物|喝酒|酒席|檳榔|抽菸|香菸|合照|團體照)/);
    if (!m) return null;
    const at = textOf(a);
    const key = m[1] === '喝酒' ? '酒' : m[1] === '團體照' ? '照' : m[1];
    if (at.indexOf(key) >= 0) return null;
    const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []);
  }
  if (typeof window !== 'undefined') window.__understandingGuard37 = understandingGuard37;
  /* ── 理解把關第38輪（2026-12-01 第30輪）──
     A. 問「兼任」（可以兼、同時當、一人兩職），答案整篇沒有談到兼任或同時擔任 → 選單或固定用語。
        例：「社區發展協會的理事長可以同時當工會理事長嗎」原本被知識庫配成「理事長任期從哪一屆起算」。
     B. 問送禮（禮物、禮品、紀念品），答案沒提到 → 同 guard37。
     用 scripts/site-smoke.mjs 全部 CHECKS 驗證過不會擋掉已答對的題目。 */
  function understandingGuard38(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事/.test(a.title)) return null;
    if (a.groups && a.groups.length) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify' || fs0 === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢') return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    const at = textOf(a);
    if (/(兼任|兼職|兼做|兼當|兼著|可以兼|能兼|能不能兼|可不可以兼|兼嗎|同時(當|擔任|做|是|兼|出任)|身兼|一人兩職|一個人當兩)/.test(raw) && /(理事|監事|理事長|總幹事|秘書長|會計|出納|幹部|工作人員|會員代表|主席|主委)/.test(raw)) {
      if (!/兼|同時|一人|兩職|兩個職務|同一人/.test(at)) { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); }
    }
    if (/(禮物|禮品|紀念品|伴手禮)/.test(raw) && !/(禮物|禮品|紀念品|伴手禮|贈品)/.test(at)) { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); }
    /* C. 問尾牙、春酒、聚餐，答案沒提到餐會 → 選單（例：「協會辦春酒可以用會費嗎」原本配到「會費怎麼收」） */
    /* 第309輪：「解散後剩下的錢可以聚餐用掉嗎」問的是解散後剩餘財產能不能花掉，答到剩餘財產歸屬就是對題，不改選單 */
    if (/(尾牙|春酒|聚餐|餐敘|辦桌|餐會)/.test(raw) && !/(尾牙|春酒|聚餐|餐敘|辦桌|餐會|餐費|吃飯|請客)/.test(at) && !(/(解散|清算)/.test(raw) && /剩餘財產/.test(a.title))) { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); }
    /* D. 問開會能不能帶家人、小孩、朋友進場，答案沒談到帶人、列席或旁聽 → 選單（例：「理事長可以帶家人來開會嗎」原本配到親屬當理監事） */
    if (/(帶|攜|陪)(著|同)?(自己的|我的|他的|她的)?(家人|家屬|眷屬|小孩|孩子|小朋友|兒童|朋友|太太|老婆|先生|老公|配偶|外勞|看護)[^，,。？?]{0,6}(來|去|進|參加|出席|列席|旁聽)?(開會|會場|大會|理事會|監事會|會議|參加|出席|列席|旁聽)|(開會|大會|理事會|監事會|會議|會場)[^，,。？?]{0,6}(可以|能|可不可以|能不能)?(帶|攜)(著)?(自己的|我的)?(家人|家屬|眷屬|小孩|孩子|小朋友|兒童|朋友|太太|老婆|先生|老公|配偶|外勞|看護)/.test(raw) && !/(帶(著)?(家人|家屬|眷屬|小孩|孩子|小朋友|兒童|朋友|親友|非會員|外人|人)|陪同|旁聽|進場|入場|非會員)/.test(at)) { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); }
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard38 = understandingGuard38;
  /* ── 理解把關 2026-12-01 第31輪 ──
     A. 問「要不要跟縣府報備／通知縣府」，答案整篇沒談報備、備查、核備 → 選單（例：「理事長出國要跟縣府報備嗎」原本配到理事長暫時不能視事）
     B. 問要不要邀請縣長、議員等長官或貴賓來（交接典禮），答案沒提到 → 選單或固定用語（例：「改選後的交接典禮要請縣長來嗎」原本配到交接清冊）
     D. 問會場要準備的物品（礦泉水、桌椅、麥克風…），答案沒提到 → 選單
     C. 問辭職或卸任後讓家人（太太、兒子…）接任，答案沒談家人或親屬 → 選單（例：「理事長想辭職又想推薦他太太接」原本只答請辭程序）
     每個條件都用 site-smoke CHECKS 含觸發詞的題目新舊比對，誤擋 0。 */
  function understandingGuard39(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事/.test(a.title)) return null;
    if (a.groups && a.groups.length) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify' || fs0 === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼' || a.category === '團體查詢') return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    const at = textOf(a);
    const out = () => { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); };
    if (/(報備|跟(縣府|縣政府|社會處|主管機關|政府)(講|說|報告|報)|通知(縣府|縣政府|社會處|主管機關)|讓(縣府|縣政府|社會處|主管機關)知道)/.test(raw) && !/報備|備查|核備|核准|許可|報(請)?(縣府|縣政府|主管機關|社會處)|不用報|不必報|不需(要)?報|送(縣府|縣政府|主管機關)|通知(縣府|主管)|陳報|函報/.test(at)) return out();
    if (/(請|邀請?|拜託)[^，,。？?]{0,3}(縣長|市長|鄉長|鎮長|議員|立委|長官|貴賓|處長|局長)[^，,。？?]{0,4}(來|參加|出席|蒞臨|致詞|觀禮|剪綵)?/.test(raw) && !/(縣長|市長|鄉長|鎮長|議員|立委|長官|貴賓|處長|局長|來賓)/.test(at)) return out();
    if ((/(太太|老婆|先生|老公|配偶|兒子|女兒|小孩|孩子|家人|親戚|弟弟|哥哥|姊姊|姐姐|妹妹|媳婦|女婿)[^，,。？?]{0,4}(接任|接手|接班|來接|接下|接(?!受|到|洽|送|待|觸))/.test(raw) || /(推薦|指定|交給|傳給|讓給)[^，,。？?]{0,4}(太太|老婆|先生|老公|配偶|兒子|女兒|小孩|孩子|家人|親戚|弟弟|哥哥|姊姊|姐姐|妹妹|媳婦|女婿)/.test(raw)) && /(理事長|理事|監事|會長|主委|主席|總幹事)/.test(raw) && !/(太太|配偶|夫妻|親屬|家人|親戚|兒子|女兒|子女|繼承)/.test(at)) return out();
    /* D. 問會場要準備的物品（礦泉水、點心、桌椅、麥克風…），答案沒提到 → 選單（例：「會員大會要準備多少瓶礦泉水」原本配到會員大會怎麼開） */
    if (/(礦泉水|飲料|茶水|點心|水果|零食|餐盒|桌椅|椅子|麥克風|音響|投影機|布條|花籃|盆栽|海報)/.test(raw) && /(準備|要買|買|租|借|掛|貼|擺|幾|多少|要不要|需不需要|要用|放)/.test(raw) && !/(礦泉水|飲料|茶水|點心|水果|零食|餐盒|桌椅|椅子|麥克風|音響|投影機|布條|花籃|盆栽|海報|便當|餐費)/.test(at)) return out();
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard39 = understandingGuard39;
  /* ── 理解把關 2026-12-01 第32輪 ──
     A. 協會和合作社「一起辦活動、經費一起用／怎麼分／帳怎麼記」：答案沒有同時談到兩種團體 → 選單（例：「合作社想跟協會一起辦活動，經費可以一起用嗎」原本配到合作社可以辦活動、合作社名冊）
     B. 垃圾、水溝、噪音、燒稻草等公共事務要檢舉、陳情，問句沒有提到任何團體 → 固定用語（例：「社區巷口有人亂丟垃圾要檢舉」原本列出社區發展協會名冊、「社區水溝很臭要陳情」配到協會被檢舉）
     C. 問 LINE 群組、臉書粉專的管理員要不要換、誰管，答案沒談到管理員 → 選單（例：「改選完新理事長要不要換掉協會的LINE群組管理員」原本配到罷免理事長）
     D. 問土地、房子要登記在協會名下還是理事長名字，答案沒談到登記名義 → 選單（例：原本只答「買不動產要大會通過」，沒答登記在誰名下）
     每個條件都用 site-smoke CHECKS 含觸發詞的題目新舊比對。 */
  function understandingGuard40(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事/.test(a.title)) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify' || fs0 === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 7) return null;
    const at = textOf(a), tt = NFK(a.title);
    const out = () => { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); };
    /* A */
    if (/合作社/.test(raw) && /(協會|社團|社區發展)/.test(raw) && /(一起|合辦|共同|共用|合用|混|分攤|怎麼分|算誰|各出)/.test(raw) && /(經費|錢|費用|帳|支出|開銷|預算|收入|房租|租金)/.test(raw)
        && !(/合作社/.test(tt) && /協會|社會團體|社團/.test(tt) && /(一起|共同|合辦|共用|合用|分攤|分開|混用|經費|錢|費用|租)/.test(tt))) return out();
    /* B */
    if (/(垃圾|廚餘|水溝|排水溝|臭味|很臭|噪音|吵|燒稻草|燒垃圾|露天燃燒|狗|便便|狗屎|違建|違停|亂停|路燈|空汙|空氣污染|污染|汙染|淹水|野狗|流浪狗)/.test(raw) && /(檢舉|陳情|投訴|舉報|申訴|找誰|誰管|要找哪|哪個單位|反映)/.test(raw)
        && !/(協會|合作社|公會|工會|團體|理事|監事|會員|社團|會務|補助|志工|立案)/.test(raw) && !/(環保局|派出所|警察|公所|清潔隊|不是人民團體|不是這個櫃檯|不是.{0,8}受理|1999|陳情專線)/.test(at)) return fixedPhrase2(q, []);
    /* C */
    if (/(LINE|line|賴|群組|臉書|粉專|粉絲專頁|FB|fb|IG|ig|社群)/.test(raw) && /(管理員|版主|管理者|管理權|誰管|誰來管|帳號|密碼)/.test(raw) && !/(管理員|管理者|版主|管理權|帳號|密碼)/.test(at)) return out();
    /* D */
    if (/(土地|房子|房屋|不動產|會館|建物|房地)/.test(raw) && /(登記|過戶|名下|名義|名字)/.test(raw) && /(協會|理事長|個人|團體|社團)/.test(raw) && !/(名義|名下|登記為|登記在)/.test(at)) return out();
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard40 = understandingGuard40;
  /* ── 理解把關第36輪 ──────────────────────────────────────────────
     A. 問選務、監票、唱票人員的工作費、便當、紅包：答案沒有談到選務人員（例如答成理監事無給職、會費怎麼收、年終獎金），不硬答。
     B. 解散的是讀書會、球隊、LINE 群組、粉專等會內小組或社群，不是協會本身：答案沒有談到那個對象，不硬答。 */
  function understandingGuard41(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事/.test(a.title)) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify' || fs0 === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 6) return null;
    const at = textOf(a);
    const out = () => { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); };
    /* A */
    if (/(選務|監票|唱票|記票|發票人員|發票員|開票人員|開票員)/.test(raw) && /(工作費|津貼|酬勞|報酬|車馬費|出席費|交通費|便當|餐費|誤餐|紅包|薪|給錢|發錢|領錢|錢|費用|謝禮|禮券)/.test(raw)
        && !/(選務|監票|唱票|記票)/.test(at)) return out();
    /* B */
    const m = raw.match(/(讀書會|球隊|樂團|合唱團|舞蹈班|才藝班|LINE群組|line群組|群組|粉專|粉絲專頁|粉絲團|臉書社團|工作小組)/i);
    if (m && /(解散|收掉|關掉|刪掉|刪除|結束)/.test(raw) && !new RegExp(m[1], 'i').test(at)) return out();
    return null;
  }
  /* ── 理解把關第37輪 ──────────────────────────────────────────────
     A. 兩種團體（協會／社區發展協會／公會 和 合作社）的會議能不能同一天、一起、合併開：答案沒有談到同一天、合併開會，不硬答
        （原本配到「合作社每年至少開一次社員大會」或「協會與合作社分別適用規定」）。 */
  function understandingGuard42(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事/.test(a.title)) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 === 'guard-menu' || fs0 === 'keyword-menu' || fs0 === 'clarify' || fs0 === 'compound') return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q); if (raw.length < 8) return null;
    const at = textOf(a);
    const out = () => { const rel = similar(q, 6); return rel.length ? menu2(q, rel, '') : fixedPhrase2(q, []); };
    /* A */
    if (typesOf(raw).length >= 2 && /(同一天|同一日|同天|同日|一起開|合併開|同時開|一起辦|合併辦|同一場|連著開|接著開|一起召開|合併召開)/.test(raw) && /(大會|開會|改選|會議|選舉)/.test(raw)
        && !/(同一天|同一日|同天|同日|合併|一起開|一起召開|同時召開|分開開|分別召開)/.test(at)) return out();
    return null;
  }
  if (typeof window !== 'undefined') window.__understandingGuard42 = understandingGuard42;
  /* 理解把關1201-40：交叉巡檢規則（cross-）雖然免檢，但一句問兩件事、後半只問薪水／待遇，而答案完全沒談薪水，仍明講後半沒把握
     （「合作社理事主席可以兼協會的總幹事嗎，薪水怎麼算」原本只答兼任） */
  function payHalf40(q, a) {
    if (!a || a.guarded || !a.summary || a.unanswered) return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2 || parts[1].bg) return null;
    const ask2 = parts[1].ask || '';
    if (ask2.length > 14 || !/(薪水|薪資|待遇|酬勞|工資|月薪|領多少)/.test(NFK(ask2)) || /(薪|酬|給職|公費|待遇|工資|報酬|津貼)/.test(textOf(a))) return null;
    return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + parts[0].ask + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
  }
  /* 理解把關第50輪：交叉巡檢規則免檢，但一句問兩件事、後半問「網路斷掉／斷線算不算出席」，而答案完全沒談斷線 → 明講後半沒把握
     （「理事會可以用視訊開嗎，如果有人網路斷掉算出席嗎」原本只答視訊） */
  function netHalf50(q, a) {
    if (!a || a.guarded || !a.summary || a.unanswered) return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2) return null;
    const ask2 = (parts[1].bg || '') + (parts[1].ask || '');
    if (ask2.length > 24 || !/(網路|網絡|訊號|連線|視訊).{0,4}(斷|中斷|不穩|掛掉|當掉)|斷線|斷訊|掉線|當機|離線/.test(NFK(ask2)) || /斷線|斷訊|中斷|離線|掉線|網路(不穩|斷)/.test(textOf(a))) return null;
    return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + parts[0].ask + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
  }
  /* 理解把關1207-55：交叉巡檢規則免檢，但一句問兩件事、後半只問「要報哪個單位／向誰報」，而答案完全沒談要報給誰 → 明講後半沒把握
     （「合作社跟協會的理事長是同一人，可以嗎，要報哪個單位」原本只答兼任） */
  function fileHalf55(q, a) {
    if (!a || a.guarded || !a.summary || a.unanswered) return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2 || parts[1].bg) return null;
    const ask2 = parts[1].ask || '';
    /* 理解把關第59輪：後半只問「要報縣府嗎／要不要報備」（「公會會員是公司，公司換負責人，會員代表也要換嗎，要報縣府嗎」原本只答會員代表資格） */
    const file59 = /^(那|那麼)?(也|還|另外)?(要|需要|需不需要|要不要|用不用|是否要|是不是要|得)(再|另外)?(報|送|陳報|函報)(給)?(縣府|縣政府|主管機關|社會處|備查|核備|備)(備查|核備)?(嗎|呢)?$/.test(NFK(ask2));
    if (ask2.length > 14 || !(file59 || /(報|送|申請|登記)(給)?(哪|那)(個|一個|裡)?(單位|機關)|(向|跟|給)(誰|哪個單位|哪個機關)(報|申報|報告)/.test(NFK(ask2))) || /(報|送|通知)(請)?(給)?(縣府|縣政府|主管機關|社會處)|報備|備查|核備|許可|核准/.test(textOf(a))) return null;
    return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + parts[0].ask + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
  }
  /* 理解把關第57輪：交叉巡檢規則免檢，但一句問兩件事、後半是另一個獨立的短問題（「…費用可以從會費出嗎，非會員可以參加嗎」），
     交叉答案完全沒談到後半、後半單獨又配得到已核對答案 → 兩件事分開回答（原本只答會費那一半） */
  function crossHalf57(q, a) {
    if (!a || a.guarded || !a.summary || a.unanswered || /兩件事|分開|難倒|您是不是要問|想先確認|不是這個櫃檯/.test(a.title || '')) return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2 || parts[1].bg || parts[1].tail) return null;
    const asks = [String(parts[0].ask || ''), String(parts[1].ask || '')];
    const gt = typesOf(NFK(q));
    const ACT57 = /(旅遊|活動|聚餐|講座|課程|尾牙|研習|郊遊|參訪|春酒|運動會)/;
    const look = (p, other) => { let x = typesOf(p).length || gt.length !== 1 ? p : gt[0] + p;
      const good = B => B && B.title && B.title !== a.title && askCov56(B, p) >= 0.6 ? B : null;
      let B = good(resolvePart(x));
      if (!B && /參加(嗎|呢)?$/.test(NFK(p)) && ACT57.test(NFK(q))) B = good(resolvePart(x.replace(/參加(嗎|呢)?$/, '參加活動嗎')));
      return B; };
    const ok = p => { const n = NFK(p); return !COMPARE.test(n) && n.length >= 6 && n.length <= 20 && /(可以|可不可以|能不能|能否|嗎)/.test(n) && !/^(那|但是?|可是|不過)?(如果|假如|萬一|要是|若)/.test(n) && !/^.{0,4}(也|一樣|同樣|還)/.test(n); };
    if (!asks.every(ok)) return null;
    const c = [askCov56(a, asks[0]), askCov56(a, asks[1])];
    const Bs = [look(asks[0], asks[1]), look(asks[1], asks[0])];
    // 某一半原答案幾乎沒談到（字詞涵蓋不到六成）、有專門答案明顯更貼近那一半，而另一半原答案比較貼近 → 原答案只答到另一半
    // 那一半的關鍵詞（去掉虛詞後的整段，例如「非會員」）原答案完全沒出現、專門答案有出現
    const segs = p => NFK(p).replace(/[^一-鿿0-9a-z]/gi, '').split(new RegExp(STOP56.source, 'g')).filter(x => x && x.length >= 2);
    const keyMiss = (i, B) => { const at = textOf(a), bt = textOf(B); return segs(asks[i]).some(x => !at.includes(x) && bt.includes(x)); };
    const miss = [0, 1].filter(i => Bs[i] && c[i] < 0.6 && askCov56(Bs[i], asks[i]) - c[i] >= 0.25 && c[1 - i] >= askCov56(Bs[i], asks[1 - i]) && keyMiss(i, Bs[i]));
    if (miss.length !== 1) {
      return null; // 後半沒有專門答案時不動交叉答案（交叉巡檢規則已逐題核對），避免誤擋
    }
    const i = miss[0]; const B = Bs[i];
    const L = i === 1 ? [a, B] : [B, a];
    const block = (n, x) => '第' + n + '個問題：' + x.title + '\n' + x.summary;
    const seen = new Set(); const st = L.flatMap(x => x.statutes || []).filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
    return { ...a, direct: true, guarded: true, category: a.category === B.category ? a.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答',
      summary: '您一次問了兩件事，小屏分開回答。\n\n' + block('一', L[0]) + '\n\n' + block('二', L[1]), steps: [], docs: [], laws: [], statutes: st,
      notes: [...new Set(L.flatMap(x => x.notes || []))], questionState: { focus: 'compound' } };
  }
  if (typeof window !== 'undefined') window.__crossHalf57 = crossHalf57;
  /* 理解把關第59輪：一句問兩件事，後半短問「（會議）可以一起開／合併開／同一天開嗎」，答案完全沒談到合併或分開開會 → 明講後半沒把握
     （「協會跟合作社理事長是同一人，可以嗎？開會可以一起開嗎」原本只答兼任） */
  function jointHalf59(q, a) {
    if (!a || a.guarded || !a.summary || a.unanswered || /兩件事|分開回答|難倒|您是不是要問|想先確認|不是這個櫃檯/.test(a.title || '')) return null;
    const parts = splitAsk(q); if (!parts || !parts.length || parts.length > 2) return null;
    const JOINT = /(一起|合併|同一天|同一場|聯合|合在一起)(開|召開|舉行)/;
    if (/(一起|合併|聯合|同一天|同時|同一場)[^，。；]{0,4}(開|召開|舉行)|聯席|同日|同一日|同一天|分兩場|分場|合成一/.test(textOf(a))) return null;
    /* 只有一個問句（前面是背景，或整句就是問合併開會）：答案完全沒談合併開會 → 是配錯，出選單 */
    if (parts.length === 1) { const one = (parts[0].bg || '') + parts[0].ask; if (one.length > 40 || !JOINT.test(NFK(parts[0].ask))) return null; return menu(q, null); }
    if (parts[1].bg) return null;
    const ask2 = parts[1].ask || '';
    if (ask2.length > 16 || !JOINT.test(NFK(ask2))) return null;
    return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + parts[0].ask + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
  }
  if (typeof window !== 'undefined') window.__jointHalf59 = jointHalf59;
  /* 理解把關第60輪：一句問兩件事，後半短問「（會費）要繳到哪個月／算到什麼時候」，答案完全沒談繳到何時 → 明講後半沒把握；
     整句只問繳到何時而答案沒談 → 出選單（「公會會員退會，入會費可以退嗎，常年會費要繳到哪個月」原本只答退費） */
  function untilHalf60(q, a) {
    if (!a || a.guarded || !a.summary || a.unanswered || /兩件事|分開回答|難倒|您是不是要問|想先確認|不是這個櫃檯/.test(a.title || '')) return null;
    const parts = splitAsk(q); if (!parts || !parts.length || parts.length > 2) return null;
    const UNTIL = { test: x => /(繳|付|收|算|計算|計)到(哪個月|哪一個月|幾月|什麼時候|甚麼時候|何時|哪一天|哪天|哪時|幾號)/.test(x) && /(會費|費用|費|錢|款|股金)/.test(x) && !/任期|屆/.test(x) }; // 只管「會費繳到何時」，任期算到何時另有答案
    if (/(繳|付|收|算|計)到|按月|按比例|比例計|依比例|當月|當期|月份/.test(textOf(a))) return null;
    if (parts.length === 1) { const one = (parts[0].bg || '') + parts[0].ask; if (one.length > 40 || !UNTIL.test(NFK(parts[0].ask))) return null; return menu(q, null); }
    if (parts[1].bg) return null;
    const ask2 = parts[1].ask || '';
    if (ask2.length > 16 || !UNTIL.test(NFK(ask2))) return null;
    return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + parts[0].ask + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (a.summary || '') };
  }
  if (typeof window !== 'undefined') window.__untilHalf60 = untilHalf60;
  /* 理解把關第56輪：一句問兩件事，兩半單獨都配不到已核對答案，整句答案又兩半都沒談到（只是在答前面的背景）→ 明講兩半都沒把握，保留背景的一般規定
     （「協會要請專職人員，薪水可以用政府補助來付嗎，還有要報縣府嗎」原本只答聘僱程序） */
  const STOP56 = /可不可以|可以|能不能|能否|是否|怎麼辦|怎麼|如何|怎樣|什麼|甚麼|要不要|需不需要|有沒有|會不會|還要|還有|還是|的話|或是|或者|以及|另外|請問|幾|多少|多久|嗎|呢|或|和|跟|與|的|了|要|是|又|也|他|她|我們|協會/;
  const askCov56 = (a, part) => { const wt = textOf(a); const segs = NFK(part).replace(/[^一-鿿0-9a-z]/gi, '').split(new RegExp(STOP56.source, 'g')).filter(x => x && x.length >= 2);
    const g = []; for (const sg of segs) for (let k = 0; k < sg.length - 1; k++) g.push(sg.slice(k, k + 2)); return g.length ? g.filter(x => wt.includes(x)).length / g.length : 1; };
  function understandingGuard56(q, a) {
    if (!a || !a.title || !a.summary || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事|分開/.test(a.title)) return null;
    const fs0 = a.questionState && a.questionState.focus;
    if (fs0 && /^cross-|guard-menu|keyword-menu|clarify|compound/.test(String(fs0))) return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const parts = splitAsk(q); if (!parts || parts.length !== 2 || parts[0].tail || parts[1].tail) return null;
    const ask1 = parts[0].ask || '', ask2 = parts[1].ask || '';
    if (ask1.length < 6 || ask2.length < 4 || !parts[0].bg) return null; // 只處理「背景，問題一，問題二」
    const ty = typesOf(q); const pre = ty.length === 1 && !typesOf(ask1).length ? ty[0] : '';
    if (resolvePart((pre && !typesOf(ask2).length ? pre : '') + ask2)) return null;
    const FILE56 = /(報|通知|告知|跟.{0,3}說)(給)?(縣府|縣政府|公所|主管機關|社會處)|報備|備查|核備/;
    /* 整句答案就是前半的答案、後半只問「要報縣府（公所）嗎」，答案完全沒談報備 → 明講後半沒把握（「社區發展協會要請工讀生，可以用政府補助發薪水嗎，要不要報公所」） */
    if (askCov56(a, ask1) >= 0.25 && ask2.length <= 12 && FILE56.test(NFK(ask2)) && !/(報|送|通知)(請)?(給)?(縣府|縣政府|公所|主管機關|社會處)|報備|備查|核備|核准/.test(textOf(a)))
      return { ...a, guarded: true, summary: '您一次問了兩件事。下面先回答「' + ask1 + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + a.summary };
    /* 整句答案只答到後半（「協會要請專職會計，薪水可以用政府補助來付嗎，要報縣府嗎」配到「工作人員異動不用報縣府」），前半去掉背景答得出來 → 兩半分開回答 */
    if (askCov56(a, ask1) < 0.25 && askCov56(a, ask2) >= 0.5) {
      const A0 = resolvePart(pre + ask1) || resolvePart(parts[0].bg + ask1);
      if (!A0 || A0.title === a.title || askCov56(A0, ask1) < 0.25 || !A0.summary || (A0.steps && A0.steps.length)) return null;
      const seen = new Set(); const st = [...(A0.statutes || []), ...(a.statutes || [])].filter(x => { const k = x && x.title; if (!k || seen.has(k)) return false; seen.add(k); return true; });
      return { ...A0, direct: true, guarded: true, category: A0.category === a.category ? A0.category : '人民團體會務說明', title: '您問了兩件事，小屏分開回答', steps: [], docs: [], laws: [], statutes: st,
        refs: [...(A0.refs || []), ...(a.refs || [])], notes: [...new Set([...(A0.notes || []), ...(a.notes || [])])], questionState: { focus: 'compound' },
        summary: '您一次問了兩件事，小屏分開回答。\n\n第一個問題：' + A0.title + '\n' + A0.summary + '\n\n第二個問題：' + a.title + '\n' + a.summary };
    }
    if (resolvePart(parts[0].bg + ask1)) return null;
    if (askCov56(a, ask1) >= 0.5 || askCov56(a, ask2) >= 0.5) return null;
    /* 前半去掉背景、補上團體類型後答得出來（「協會薪水可以用政府補助來付嗎」），就改答前半，後半明講沒把握 */
    const A1 = resolvePart(pre + ask1);
    if (A1) { if (A1.title === a.title || askCov56(A1, ask1) < 0.25 || askCov56(A1, ask2) >= 0.75) return null;
      return { ...A1, direct: true, guarded: true, summary: '您一次問了兩件事。下面先回答「' + ask1 + '」的部分；「' + ask2 + '」這一部分小屏沒有把握，怕答錯，建議您電洽承辦人員，或把這一部分單獨再問一次。\n\n' + (A1.summary || '') }; }
    return { ...a, guarded: true, summary: '您問的「' + ask1 + '」和「' + ask2 + '」，小屏都沒有把握，怕答錯，建議您電洽承辦人員，或把問題分開、換個說法再問一次。下面先提供「' + parts[0].bg + '」的一般規定給您參考。\n\n' + a.summary };
  }
  if (typeof window !== 'undefined') window.__understandingGuard56 = understandingGuard56;
  /* 理解把關 2026-12-07 第63輪：一個人身兼兩個身分（理事長＋會員代表、理事＋總幹事…），問「辭一個，另一個也要辭嗎／兩個都要辭嗎」，
     答案只談其中一個身分的辭職流程，等於只答一半 → 選單 */
  const ROLES63 = ['常務理事', '常務監事', '理事長', '副理事長', '會員代表', '總幹事', '秘書長', '理事', '監事', '會計', '出納', '會長'];
  function rolesOf63(s) { let x = s; const got = []; for (const r of ROLES63) { if (x.includes(r)) { got.push(r); x = x.split(r).join('＿'); } } return got; }
  function dualRoleResign63(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事|分開/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q);
    if (!/(辭|不幹|不做|卸任|下台)/.test(raw) || !/(兩個|兩者|都要|也要|也得|一起|同時|一併|順便|跟著)/.test(raw)) return null;
    const roles = rolesOf63(raw); if (roles.length < 2) return null;
    const at = answerText(a);
    if (roles.every(r => at.includes(r))) return null;
    return menu2(q, similar(q, 7), '');
  }
  if (typeof window !== 'undefined') window.__dualRoleResign63 = dualRoleResign63;
  /* 理解把關第64輪：問「已經退會／退出後，欠的會費還要不要繳（可不可以除名）」，答案標題卻沒談到退會（例如只答「會費怎麼收」「會員除名門檻」）→ 選單 */
  function exitedDues64(q, a) {
    if (!a || !a.title || a.unanswered || a.guarded) return null;
    if (/您是不是要問|難倒小屏|想先確認|暫時無法回覆|不是這個櫃檯|兩件事|分開/.test(a.title)) return null;
    if (a.category === '業務分流' || a.category === '打招呼') return null;
    const raw = NFK(q);
    if (!/(退會|退出|出會|退社)(了|[^，,。？?]{0,4}(之後|以後|後))/.test(raw) || !/(會費|欠費|年費)/.test(raw)) return null;
    if (!/(還要繳|要不要繳|要繳嗎|還要不要|要追|追討|追繳|催繳|除名|開除|還得繳|繳不繳|需不需要繳|還需要繳)/.test(raw) || /(公開|公布|公佈|張貼|貼在|個資|網路|網站|股金)/.test(raw)) return null;
    if (/(再入會|重新入會|再加入|重新加入|退費|退還|拿回)/.test(raw)) return null;
    if (/(退會|退出|出會|退社)/.test(String(a.title))) return null;
    return menu2(q, similar(q, 7), '');
  }
  if (typeof window !== 'undefined') window.__exitedDues64 = exitedDues64;
  function guard(q, a) {
    /* 交叉巡檢第30輪：交叉巡檢規則（focus 以 cross- 開頭）是逐題核對、已涵蓋混合問句每一部分的答案，不再被一句兩問、兩種團體選單蓋掉 */
    if (a && a.questionState && /^cross-/.test(String(a.questionState.focus || '')) && !/您是不是要問/.test(a.title || '')) { try { const p40 = payHalf40(q, a); if (p40) return p40; } catch (e) {} try { const n50 = netHalf50(q, a); if (n50) return n50; } catch (e) {} try { const f55 = fileHalf55(q, a); if (f55) return f55; } catch (e) {} try { const h57 = crossHalf57(q, a); if (h57) return h57; } catch (e) {} try { const j59 = jointHalf59(q, a); if (j59) return j59; } catch (e) {} try { const t60 = untilHalf60(q, a); if (t60) return t60; } catch (e) {} return null; }
    try { const h11 = understandingGuard11(q, a, true); if (h11) return h11; } catch (e) {}
    try { const w4 = ghostwrite4(q, a); if (w4) return w4; } catch (e) {}
    try { const c = compareGuard(q, a) || compareTopic(q, a) || compound(q, a); if (c) { let c2 = null; try { c2 = termAndRenew30(q, c); } catch (e) {} return c2 || c; } } catch (e) {}
    try { const s30 = understandingGuard30(q, a, true); if (s30) return s30; } catch (e) {}
    try { const u = understandingGuard(q, a); if (u) return u; } catch (e) {}
    try { const u3 = understandingGuard3(q, a); if (u3) return u3; } catch (e) {}
    try { const u4 = understandingGuard5(q, a); if (u4) return u4; } catch (e) {}
    try { const u7 = understandingGuard7(q, a); if (u7) return u7; } catch (e) {}
    try { const u8 = understandingGuard8(q, a); if (u8) return u8; } catch (e) {}
    try { const u9 = understandingGuard9(q, a); if (u9) return u9; } catch (e) {}
    try { const u10 = understandingGuard10(q, a); if (u10) return u10; } catch (e) {}
    try { const u11 = understandingGuard11(q, a); if (u11) return u11; } catch (e) {}
    try { const u12 = understandingGuard12(q, a); if (u12) return u12; } catch (e) {}
    try { const u13 = understandingGuard13(q, a); if (u13) return u13; } catch (e) {}
    try { const u14 = understandingGuard14(q, a); if (u14) return u14; } catch (e) {}
    try { const u15 = understandingGuard15(q, a); if (u15) return u15; } catch (e) {}
    try { const u16 = understandingGuard16(q, a); if (u16) return u16; } catch (e) {}
    try { const u17 = understandingGuard17(q, a); if (u17) return u17; } catch (e) {}
    try { const u18 = understandingGuard18(q, a); if (u18) return u18; } catch (e) {}
    try { const u19 = understandingGuard19(q, a); if (u19) return u19; } catch (e) {}
    try { const u20 = understandingGuard20(q, a); if (u20) return u20; } catch (e) {}
    try { const u21 = understandingGuard21(q, a); if (u21) return u21; } catch (e) {}
    try { const u22 = understandingGuard22(q, a); if (u22) return u22; } catch (e) {}
    try { const u23 = understandingGuard23(q, a); if (u23) return u23; } catch (e) {}
    try { const u24 = understandingGuard24(q, a); if (u24) return u24; } catch (e) {}
    try { const u25 = understandingGuard25(q, a); if (u25) return u25; } catch (e) {}
    try { const u26 = understandingGuard26(q, a); if (u26) return u26; } catch (e) {}
    try { const u27 = understandingGuard27(q, a); if (u27) return u27; } catch (e) {}
    try { const u28 = understandingGuard28(q, a); if (u28) return u28; } catch (e) {}
    try { const u29 = understandingGuard29(q, a); if (u29) return u29; } catch (e) {}
    try { const u30 = understandingGuard30(q, a); if (u30) return u30; } catch (e) {}
    try { const u31 = understandingGuard31(q, a); if (u31) return u31; } catch (e) {}
    try { const u32 = understandingGuard32(q, a); if (u32) return u32; } catch (e) {}
    try { const u33 = understandingGuard33(q, a); if (u33) return u33; } catch (e) {}
    try { const u34 = understandingGuard34(q, a); if (u34) return u34; } catch (e) {}
    try { const u36 = understandingGuard36(q, a); if (u36) return u36; } catch (e) {}
    try { const u37 = understandingGuard37(q, a); if (u37) return u37; } catch (e) {}
    try { const u38 = understandingGuard38(q, a); if (u38) return u38; } catch (e) {}
    try { const u39 = understandingGuard39(q, a); if (u39) return u39; } catch (e) {}
    try { const u40 = understandingGuard40(q, a); if (u40) return u40; } catch (e) {}
    try { const u41 = understandingGuard41(q, a); if (u41) return u41; } catch (e) {}
    try { const u42 = understandingGuard42(q, a); if (u42) return u42; } catch (e) {}
    try { const d63 = dualRoleResign63(q, a); if (d63) return d63; } catch (e) {}
    try { const x64 = exitedDues64(q, a); if (x64) return x64; } catch (e) {}
    try { const u56 = understandingGuard56(q, a); if (u56) return u56; } catch (e) {}
    try { const j59 = jointHalf59(q, a); if (j59) return j59; } catch (e) {}
    try { const t60 = untilHalf60(q, a); if (t60) return t60; } catch (e) {}
    try { const u6 = understandingGuard6(q, a); if (u6) return u6; } catch (e) {}
    try {
      if (!a || a.direct || a.questionState || a.unanswered || !a.title) return null;
      if ((typeof exactArticleAnswer === 'function' && exactArticleAnswer(q)) || (typeof focusedQuestionAnswer === 'function' && focusedQuestionAnswer(q))) return null; // 會被其他已核對答案取代
      if (typeof KB === 'undefined' || !KB.some(e => e.title === a.title)) return null; // 只把關內建流程型答案
      const t = NFK(q);
      /* 2026-12-14 全站深層檢視：這三則內建說明的關鍵字太寬（句子裡有「監事」「成立」「多少人」就會被選中），
         問句沒有真的在問這件事時（例：「候補監事可以列席嗎」被答成監事的職權），不直接顯示，列出選單讓民眾自己選。 */
      const NEED = {
        '監事的職權是什麼': /職權|職責|職務|做什麼|做些什麼|幹嘛|幹什麼|工作|任務|責任|權限|權力|權利|有沒有權|負責|功能|角色|可以做|能做|是什麼|是幹|查帳|查核|可以查|能查|監督|審核|監察/,
        '怎麼成立社會團體': /(怎麼|如何|怎樣|流程|步驟|程序|手續|想|要|打算|準備|可以|能不能|第一步).{0,10}(成立|籌組|設立|創立|立案|組)|(成立|籌組|設立|立案).{0,10}(怎麼|如何|流程|步驟|程序|手續|要準備|需要什麼|條件|要什麼)/,
        '發起人要幾個人、有什麼資格': /發起|成立|籌組|設立|創立|組一個|組個|辦一個/,
        '總幹事和工作人員怎麼聘': /聘|僱|雇|請(?!問|教|益|假|領|款)|找|資格|條件|解聘|開除|辭退|辭職|離職|兼|職稱|員額|誰可以當|可以當|親|配偶|薪|不適任|任用|工作人員|備查|核備/,
        '團體名稱怎麼取': /名稱|名字|取名|命名|叫做|叫什麼|改名|會名|可以叫(?!.{0,3}(員工|志工|會員|理事|監事|總幹事|他|她|人|我|你|您|誰|別人|兒子|女兒|小孩|太太|先生|老婆|老公|爸|媽|朋友|家人|家屬|鄰居|親戚|同事|同學))/
      };
      /* 2026-12-22：內建流程幾乎都是協會（人民團體法）的規定。問合作社、答案卻完全沒提合作社的（「合作社會議紀錄主席不肯簽名怎麼辦」被答成協會的會議紀錄），
         不直接顯示，改列合作社的題目讓民眾自己選 */
      if (/合作社|社員大會/.test(t) && !/協會|社團(?!法人)|公會|工會|社區/.test(t) && !/合作社/.test(NFK([a.title, a.summary, a.cat || a.category].join('')))) {
        const rel1 = similar(q, 12, 0.15).filter(x => /合作社|社員/.test(x)).slice(0, 6);
        if (rel1.length >= 2) return { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
          summary: '合作社的規定和一般協會不一樣，站內還沒有和您的問題完全一樣的題目，怕答錯所以先不直接回答。下面是意思最接近的合作社題目，請點選最接近您想問的；都不是的話，請換個說法再問一次，或電洽承辦人員。',
          related: rel1, steps: [], docs: [], laws: [], notes: [], actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], questionState: { focus: 'guard-menu' }, guarded: true };
      }
      if (NEED[a.title] && t.length >= 6 && !NEED[a.title].test(t)) {
        const rel0 = [...similar(q, 6).filter(x => x !== a.title), a.title].slice(0, 7);
        return { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
          summary: '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。請點選下面最接近您想問的問題；都不是的話，請換個說法再問一次，或電洽承辦人員。',
          related: rel0, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'guard-menu' }, guarded: true };
      }
      if (!(a.steps && a.steps.length >= 3)) return null;
      /* 理解把關第62輪：「理事會開會一定要準備茶點嗎」是問要不要準備某樣東西（是非題），不是問怎麼準備；「要準備什麼、哪些文件」仍算流程問題 */
      const yesNoPrep = /(一定要|要不要|需不需要|需要|必須|得要|非要)(先)?準備(?!什麼|甚麼|啥|哪些|那些|哪幾|文件|資料|書表|表單)[\u4e00-\u9fff]{1,6}(嗎|呢|\?|？|$)/.test(t) && !/怎麼|如何|怎樣|流程|步驟|程序|手續/.test(t);
      if (t.length < 8 || !SPECIFIC.test(t) || (HOWTO.test(t) && !yesNoPrep)) return null;
      let rel = [a.title, ...similar(q, 6).filter(x => x !== a.title)].slice(0, 7);
      if (rel.length < 2) rel = [a.title, ...similar(q, 3, 0.15).filter(x => x !== a.title)].slice(0, 4); // 找不到夠像的問題時，也不硬給流程答案：至少列出這則流程讓民眾自己選
      return { direct: true, category: '請選擇問題', title: '您是不是要問以下相關的問題？',
        summary: '小屏不確定有沒有聽懂您的問題，怕直接回答會答錯。請點選下面最接近您想問的問題；都不是的話，請換個說法再問一次，或電洽承辦人員。',
        related: rel, steps: [], docs: [], laws: [], notes: [], actions: [], questionState: { focus: 'guard-menu' }, guarded: true };
    } catch (e) { return null; }
  }
  const ENDPOINT = (document.querySelector('meta[name="unanswered-endpoint"]') || {}).content || '';
  function feedbackBar(q, a) {
    const board = document.getElementById('board'); if (!board || !a || a.unanswered) return;
    if (/您是不是要問|難倒小屏/.test(a.title || '')) return;
    const old = board.querySelector('.fb-bar'); if (old) old.remove();
    const bar = document.createElement('div');
    bar.className = 'fb-bar';
    bar.style.cssText = 'margin-top:18px;padding-top:12px;border-top:1px dashed rgba(128,128,128,.35);font-size:.92em;display:flex;gap:10px;align-items:center;flex-wrap:wrap';
    bar.innerHTML = '<span>這個答案有沒有幫到您？</span><button type="button" class="fb-yes" style="padding:6px 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer">有幫到</button><button type="button" class="fb-no" style="padding:6px 14px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer">沒有幫到我</button>';
    const yes = bar.querySelector('.fb-yes'), no = bar.querySelector('.fb-no');
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    bar.appendChild(status);
    const done = msg => { bar.textContent = ''; status.textContent = msg; bar.appendChild(status); };
    yes.onclick = () => done('謝謝您的回饋！');
    no.onclick = async () => {
      if (no.disabled) return;
      yes.disabled = no.disabled = true;
      status.textContent = '正在送出回報…';
      const key = 'fb-confirmed';
      let sent = [];
      try {
        try {
          const cached = JSON.parse(localStorage.getItem(key) || '[]');
          if (Array.isArray(cached)) sent = cached;
        } catch (e) {}
        if (!ENDPOINT || typeof scrubPII !== 'function') throw new Error('feedback unavailable');
        const text = ('〔答錯回報〕' + scrubPII((typeof window !== 'undefined' && window.__p1Display && window.__p1Display.canon === q) ? window.__p1Display.user : q) + '｜小屏答：' + scrubPII(a.title).slice(0, 60)).slice(0, 300);
        if (sent.includes(text)) {
          done('這則回報已送出，不用重複送。');
          return;
        }
        const res = await fetch(ENDPOINT, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: text, page: location.pathname, at: new Date().toISOString() }), keepalive: true
        });
        if (!res.ok) throw new Error('feedback request failed');
        const ack = await res.json();
        if (ack?.ok !== true || !Number.isInteger(ack.issue) || ack.issue < 1) throw new Error('feedback not acknowledged');
        try { localStorage.setItem(key, JSON.stringify([...sent, text].slice(-100))); } catch (e) {}
        done('謝謝，回報已送出。急件請直接電洽承辦人員。');
      } catch (e) {
        status.textContent = '未能確認回報已送出，請稍後再試。急件請直接電洽承辦人員。';
        yes.disabled = no.disabled = false;
      }
    };
    board.appendChild(bar);
  }
  if (typeof renderAnswer === 'function') {
    const prev = renderAnswer;
    renderAnswer = function (q, a) {
      const corrected = typeof window !== 'undefined' && typeof window.verifiedLegacyPoliticalDonation === 'function' ? window.verifiedLegacyPoliticalDonation(q, a) : null;
      if (corrected) a = corrected; // replace the one obsolete citation before applying normal guard checks
      const checkAlignment = typeof window !== 'undefined' ? window.verifyExplicitAnswerAlignment : null;
      const candidate = checkAlignment?.mayCheck(q) && typeof selectCounterDisplayCandidate === 'function' ? selectCounterDisplayCandidate(q, a) : a;
      const aligned = typeof checkAlignment === 'function' ? checkAlignment(q, candidate) : null;
      const guardText = a?.financeSeparationContext && a.financeSeparationGuardQuestion || q;
      const g = aligned || guard(guardText, a);
      const chosen = g || a;
      // Keep the pre-render candidate consistent even when the older guard changed its route.
      const finalCandidate = !aligned && g && checkAlignment?.mayCheck(q) && typeof selectCounterDisplayCandidate === 'function' ? selectCounterDisplayCandidate(q, chosen) : chosen;
      const visible = !aligned && typeof checkAlignment === 'function' ? (checkAlignment(q, finalCandidate) || chosen) : chosen;
      const out = prev(q, visible);
      try { feedbackBar(q, visible); } catch (e) {}
      return out;
    };
  }
})();
