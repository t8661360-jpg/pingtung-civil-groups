/* 網頁內建理解層（不呼叫任何外部 AI、不花錢）
   小屏原本的規則答不出來（「難倒小屏」）或不確定聽懂（「您是不是要問以下相關的問題？」選單）時，
   在已核對的題庫（data/keyword-questions.json，約 4900 題）裡找「同一件事」的標準問句：
   1. 先把口語、台語、常見錯字換成標準說法（阮→我們、按怎→怎麼、理監視→理監事、會長→理事長…）。
   2. 用詞組（兩字）比對並依罕見程度加權，找出最像的標準問句。
   3. 團體類型（協會／公會／合作社／社區發展協會／工會）和會議種類（理事會／監事會／會員大會…）必須一致，
      數量、期限、可不可以這類問法也要相容，否則不採用。
   4. 第一名夠像、而且明顯比第二名像，才用那一題重新回答；答案仍是題庫原本已核對的答案，畫面顯示民眾原句，
      並標示「小屏把您的問題理解成…」。沒把握就維持原本的選單或回覆。 */
(function (root) {
  'use strict';
  const NORM = [
    [/臺/g, '台'], [/[？?。！!，,、；;：:\s「」『』（）()]/g, ''],
    [/理監視/g, '理監事'], [/理視/g, '理事'], [/監視(?!器)/g, '監事'], [/裡事/g, '理事'], [/簡事/g, '監事'],
    [/會原/g, '會員'], [/大回/g, '大會'], [/章成/g, '章程'], [/工會(?=.{0,4}(同業|商業|公會))/g, '公會'],
    [/阮/g, '我們'], [/[欲愛](?=[換做辦開改選退入加申請報繳])/g, '要'], [/按怎|按呢/g, '怎麼'],
    [/敢會使|敢有法度|敢通|會使/g, '可以'], [/擱/g, '再'], [/袂/g, '不'], [/毋/g, '不'], [/啥物|啥咪/g, '什麼'],
    [/會長/g, '理事長'], [/社長(?!.*合作社)/g, '理事長'], [/社團(?!法人)/g, '協會'], [/學會|促進會|聯誼會|發展會/g, '協會'],
    [/理監事(?!會|聯席)/g, '理事監事'], [/(幾個人|幾位|過半數?|一半)(要)?(到|來)(場)?(才)?(算數|才算|才能開|才可以開)/g, '$1出席才能開'], [/算數/g, '才能開'],
    [/(已經)?(好幾|很多|多|兩|三|四|五|二)年(都)?(沒有?|未)/g, '好幾年沒'], [/很久(都)?(沒有?|未)/g, '好幾年沒'],
    [/(縣府|縣政府|政府)?會(怎麼處理|怎麼處置|被怎樣|怎樣|怎麼辦)|縣府會不會(處理|處罰|撤銷)/g, '會怎樣'],
    [/有什麼不一樣|有什麼差別|有什麼不同|有何不同|差在哪裡?|差別是什麼|哪裡不一樣|哪裡不同/g, '有什麼不同'],
    [/(只|直接)?(用|透過|在)(line|LINE|Line|賴)(群組)?/g, '用LINE群組'],
    [/會員大會|會員代表大會/g, '大會'],
    [/(是|住在|住|設籍在?|戶籍在)(本|這個|同一個|同)?(村里|村|里)(的人|裡面?|內)?/g, '住在村里'],
    [/幾個人|多少人|多少會員|幾位|幾名|多少個人/g, '幾個人'], [/至少|最少|最低/g, '最少'],
    [/怎樣|如何|要怎麼|該怎麼|怎麼樣|怎麼做/g, '怎麼'], [/可不可以|能不能|能否|可否|是否可以|可以嗎|行不行|行嗎/g, '可以'],
    [/需不需要|要不要|需要嗎|一定要嗎/g, '要不要'], [/多久|幾天|幾日|期限|多長時間/g, '多久'],
  ];
  const norm = s => { s = String(s || '').normalize('NFKC'); for (const [a, b] of NORM) s = s.replace(a, b); return s; };
  // 必須一致的關鍵詞組：問句有、候選沒有（或候選有、問句沒有）就不採用
  const SLOTS = [
    ['type', [['公會', /公會|商業會|工業會|職業團體/], ['合作社', /合作社|社員/], ['社區', /社區|社發/], ['工會', /工會/], ['基金會', /基金會|財團法人/],
      ['家長會', /家長會/], ['教育會', /教育會/], ['農漁會', /農會|漁會/], ['宗教', /宮|廟|寺|教會|宗教/], ['分會', /分會|支會|辦事處/]]],
    // 角色：問理事長的不能套會員、問常務理事的不能套理事
    ['role', [['理事長', /理事長/], ['副理事長', /副理事長/], ['常務', /常務/], ['總幹事', /總幹事/], ['會員', /會員/], ['監事', /監事(?!會)/]]],
    ['body', [['理事會', /理事會|理監事會|理監事聯席/], ['監事會', /監事會/], ['大會', /會員大會|會員代表大會|社員大會|大會|常年會/]]],
    // 主題：問句和標準問句問的必須是同一件事（例如問「成立」不能套「入會」、問「辦活動」不能套「申請補助」）
    ['topic', [['成立', /成立|籌組|籌備|發起/], ['入會', /入會(?!費)|加入/], ['退會', /退會|退出|退社/], ['解散', /解散|清算/],
      ['撤銷', /撤銷|廢止/], ['補助', /補助/], ['活動', /活動|旅遊/], ['募款', /募款|勸募|捐款/], ['選舉', /改選|選舉|投票|當選|候選|監票|選.{0,2}代表/],
      ['解任', /罷免|解任|停權|除名/], ['辭職', /辭職|請辭|辭去|不想做/], ['會費', /會費/], ['會址', /會址|地址|搬/], ['章程', /章程/],
      ['財務', /預算|決算|財務|帳/], ['計畫', /計畫/], ['證書', /證書|證明/], ['圖記', /圖記|印章|圖章|印信/], ['法人', /法人/],
      ['紀錄', /紀錄|記錄/], ['志工', /志工|志願/], ['任期', /任期|連任/], ['補選', /補選|遞補|候補/], ['兼任', /兼任|兼/]]],
  ];
  const slotOf = (t, list) => { const out = new Set(); for (const [n, re] of list) if (re.test(t)) out.add(n); return out; };
  const sameSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));
  // 問法種類：問數量／期限的，候選也要問數量或期限
  const KIND = t => /幾個人|幾次|幾屆|幾年|多少|最少|過半|三分之|比例|門檻/.test(t) ? 'count' : /多久|何時|什麼時候|幾月|期限|前幾天/.test(t) ? 'time' : '';
  /* 問法焦點（2026-12-14）：問「在哪裡／找誰／哪個單位」的，不能配到問「怎麼做／可不可以」的題目，反過來也一樣。
     例如「改選的海報要怎麼做」和「改選的海報要貼在哪裡」主題一樣、問的不是同一點，不直接換題。 */
  const LOCUS = /哪裡|哪兒|何處|在哪|去哪|到哪|放哪|貼哪|寄哪|寄到哪|送到哪|哪個地方|哪個單位|哪個機關|哪一個單位|哪個科|哪一科|哪個處|誰|歸.{0,8}管/;
  const grams = s => { const t = norm(s).replace(/[^一-鿿0-9a-z]/gi, ''); const g = new Set(); for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2)); return g; };
  const COVER = 0.5;
  let INDEX = null;
  function build(bank) {
    const list = [...new Set((bank || []).filter(x => typeof x === 'string' && x.length >= 4))];
    const df = new Map();
    const rows = list.map(q => { const n = norm(q), g = grams(q); for (const k of g) df.set(k, (df.get(k) || 0) + 1); return { q, n, g, kind: KIND(n), locus: LOCUS.test(n), slots: SLOTS.map(([, l]) => slotOf(n, l)) }; });
    const N = rows.length, idf = k => Math.log((N + 1) / ((df.get(k) || 0) + 1));
    for (const r of rows) { let s = 0; for (const k of r.g) s += idf(k) ** 2; r.w = Math.sqrt(s); }
    INDEX = { rows, idf, size: list.length };
    return INDEX;
  }
  function rank(q, bank, k) {
    if (bank && (!INDEX || INDEX.size !== bank.length)) build(bank);
    if (!INDEX) return [];
    const n = norm(q), g = grams(q); if (g.size < 3) return [];
    let qw = 0; for (const x of g) qw += INDEX.idf(x) ** 2; qw = Math.sqrt(qw);
    const ORG = /協會|公會|工會|團體|社區|合作社|社員|理事|監事|會員|大會|章程|本會|會務|會址|立案|籌組|成立|改選|總幹事|圖記|募款|勸募|補助|志工/;
    if (!ORG.test(n)) return []; // 問句沒有任何團體會務的字眼（例如個人福利、寵物登記），不硬套題庫
    const qs = SLOTS.map(([, l]) => slotOf(n, l)), qk = KIND(n), ql = LOCUS.test(n);
    const out = [];
    for (const r of INDEX.rows) {
      let s = 0; for (const x of g) if (r.g.has(x)) s += INDEX.idf(x) ** 2;
      if (!s) continue;
      const cover = s / (qw * qw || 1); // 問句的重要詞組有多少被候選涵蓋
      s = s / (qw * r.w || 1);
      if (cover < COVER) continue;
      if (!qs.every((v, i) => sameSet(v, r.slots[i]))) continue; // 團體類型、會議種類不一致
      if (qk !== r.kind) continue; // 問數量的只配問數量的，問期限的只配問期限的
      if (ql !== r.locus) continue; // 問地點／對象的只配問地點／對象的
      out.push({ s, q: r.q });
    }
    out.sort((a, b) => b.s - a.s);
    return out.slice(0, k || 5);
  }
  // 人工核對過的常見說法：只在小屏原本答不出來時使用，答案仍是題庫原題已核對的答案
  const ALIAS = [
    [/^(?:協會|社團)?(?:的)?理事?(?:和|跟|與|、)?監[事視](?:可以|能不能|能|可不可以)?.{0,4}(?:同一個人|同一人|同個人)(?!.*(?:總幹事|會計|出納|理事長|合作社|公會))/, '理事和監事可以同一個人嗎'],
    [/理事會.{0,8}(過半數?|一半).{0,4}(出席|到場|到)(?!.*決議)/, '開理事會幾個人到才算數'],
    [/旅遊.{0,3}(收費|收錢|跟會員收)(?!.*(報備|縣府|補助|賠|保險))/, '協會想辦旅遊，費用可以從會費出嗎，非會員可以參加嗎'],
    [/理事長.{0,6}(最多|最長|最久).{0,6}(幾年|多久)/, '理事長任期幾年可以連任幾次'],
    [/(好幾|多|兩|三|四|五)年(都)?沒(有)?開.{0,4}大會.{0,8}(縣府|政府).{0,4}(會怎|怎麼處理|處罰|撤銷|罰)(?!.*(檢舉|恢復|新幹部))/, '協會三年沒開大會，縣府會撤銷立案嗎，現在補開來得及嗎'],
  ];
  const MIN = 0.5, GAP = 0.05;
  function understand(q, bank) {
    const raw = String(q || '').normalize('NFKC').replace(/臺/g, '台').replace(/阮/g, '我們').replace(/會員代表大會|會員大會/g, '大會');
    if (bank && bank.includes(String(q || '').trim())) return null; // 本來就是題庫原題，照原本答案
    if (/^(?:屏東縣?|我們|社區發展協會|社區協會|人民團體|社會團體|職業團體|商業同業公會|工業同業公會|合作社|協會|公會|團體|社區|理監事|理事|監事|大會|理事會|監事會|的|跟|和|、)+$/.test(raw.replace(/[?？。!！\s]/g, ''))) return null; // 2026-12-23：只打了團體或會議的名稱、沒說要問什麼，維持選單，不猜（「社區發展協會」原本變成理監事名額）
    for (const [re, canon, anyType] of ALIAS) {
      if (!re.test(raw)) continue;
      if (bank && !bank.includes(canon)) break; // 題庫改版拿掉這題就不用
      const typeOf = t => slotOf(norm(t), SLOTS[0][1]);
      if (!anyType && !sameSet(typeOf(q), typeOf(canon))) continue;
      return { canon, score: 1, runnerUp: '', alias: true };
    }
    // 一句話問好幾件事（用逗號、問號隔開）時，題庫的單題答案常只答到一半，交回原本的處理
    if (String(q || '').split(/[，,？?；;。]/).filter(x => x.trim().length >= 4).length >= 2) return null;
    const r = rank(q, bank, 3);
    if (!r.length) return null;
    const [a, b] = r;
    if (norm(a.q) === norm(q)) return null; // 本來就是題庫原題
    if (/前任|卸任|上一任|上屆|舊任|已退休|退休的/.test(a.q) !== /前任|卸任|上一任|上屆|舊任|已退休|退休的/.test(String(q || ''))) return null; // 巡檢 2026-12-25：現任、前任要一致
    if (a.s < MIN) return null;
    if (b && a.s - b.s < GAP) return null;
    return { canon: a.q, score: a.s, runnerUp: b ? b.q : '' };
  }
  // 給雲端語意層用：候選題和問句的團體類型、會議種類、角色、主題、問法種類都要一致才算同一件事
  function compatible(q, cand) {
    const n = norm(q), c = norm(cand);
    const ORG = /協會|公會|工會|團體|社區|合作社|社員|理事|監事|會員|大會|章程|本會|會務|會址|立案|籌組|成立|改選|總幹事|圖記|募款|勸募|補助|志工/;
    if (!ORG.test(n)) return false;
    if (!SLOTS.every(([, l]) => sameSet(slotOf(n, l), slotOf(c, l)))) return false;
    /* 巡檢 2026-12-18：題庫有些題目同時提到協會和合作社（例如「協會理事兼合作社經理可以嗎」），團體類型只看得到合作社；
       問句只問合作社（或公會、工會）時，有沒有提到協會也要一致，不然會把合作社自己的問題換成協會兼任的題目。 */
    const ASSOC = /協會/;
    if ((slotOf(n, SLOTS[0][1]).size || slotOf(c, SLOTS[0][1]).size) && ASSOC.test(n) !== ASSOC.test(c)) return false;
    /* 巡檢 2026-12-20：問會址、會所的，不能換成沒提到地點的題目（「協會不用有會所可以嗎」≠「協會可以不開會嗎」） */
    if (/會址|會所/.test(n) && !/會址|會所|地址|辦公|場地|地點|搬|遷|設在|設於/.test(c)) return false;
    /* 巡檢 2026-12-22：問社造（社區營造）的，不能換成沒提到社造的題目（「社造跟社區發展協會有什麼不同」≠「社區發展協會和一般協會有什麼不同」） */
    const SZ = /社造|社區營造/;
    if (SZ.test(String(q || '')) && !SZ.test(String(cand || ''))) return false;
    /* 巡檢 2026-12-23：通訊（郵寄紙本）投票和視訊（線上）投票是兩件事，答案相反（選罷辦法第23條可依章程通訊選舉；第3條選舉要實體集會），
       「改選可以用通訊投票嗎」不能換成「改選可以用視訊投票嗎」 */
    const MAIL = /通訊|郵寄|寄回|紙本投票/, ONLINE = /視訊|線上|網路|遠端|電子投票|電子選票/;
    if (/投票|選舉|選票|改選|表決/.test(n + c) && (MAIL.test(n) !== MAIL.test(c) || ONLINE.test(n) !== ONLINE.test(c))) return false;
    /* 2026-12-23：問自己協會裡的事，不能換成跨到別的團體的題目（「監事可以兼總幹事嗎」不可以；兼別的協會的總幹事可以） */
    const ELSEWHERE = /(?:別的?|其他的?|其它的?|另(?:外)?(?:一|的)?(?:個|家|間)?|兩(?:個|家|間)|隔壁的?|不同的?|別人的?)(?:的)?(?:協會|團體|公會|合作社|社區|單位|縣市|鄉鎮)/;
    if (ELSEWHERE.test(n) !== ELSEWHERE.test(c)) return false;
    /* 巡檢 2026-12-25：現任和前任（卸任、上一任）的規定不同（社會團體工作人員管理辦法第5條只限制現任理事長的親屬），兩句要一致 */
    const PAST = /前任|卸任|上一任|上屆|舊任|已退休|退休的/;
    if (PAST.test(n) !== PAST.test(c)) return false;
    /* 2026-12-23：大會分兩個會場開，和分兩天開，是兩件事 */
    const PLACES = /(?:兩|二|三|幾|不同|多)個?(?:會場|場地|地方|地點)|分(?:區|場)/, DAYS = /(?:兩|二|三|幾|不同)天|隔天|分天/;
    if (/開/.test(n) && (PLACES.test(n) !== PLACES.test(c) || DAYS.test(n) !== DAYS.test(c))) return false;
    return KIND(n) === KIND(c) && LOCUS.test(n) === LOCUS.test(c);
  }
  const sameType = (q, cand) => sameSet(slotOf(norm(q), SLOTS[0][1]), slotOf(norm(cand), SLOTS[0][1]));
  /* 給對話層（dialogue.js）用：把題庫的比對資料開放出去，讓追問的句子能連同上一題一起比對 */
  const ensure = bank => { if (bank && bank.length && (!INDEX || INDEX.size !== bank.length)) build(bank); return INDEX; };
  // 題庫題目的用詞有多少出現在民眾的問句裡（0～1），用來檢查雲端回報的題號有沒有報錯
  const likeness = (q, cand) => { const a = grams(q), b = grams(cand); let hit = 0, all = 0; for (const x of b) { const w = INDEX ? INDEX.idf(x) ** 2 : 1; all += w; if (a.has(x)) hit += w; } return all ? hit / all : 0; };
  const slots = t => { const n = norm(t), o = {}; for (const [name, l] of SLOTS) o[name] = [...slotOf(n, l)]; return o; };
  const api = { norm, rank, understand, build, compatible, sameType, MIN, GAP, ensure, likeness, slots, slotNames: SLOTS.map(x => x[0]), kind: t => KIND(norm(t)), locus: t => LOCUS.test(norm(t)), grams };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window === 'undefined') return;
  root.LocalUnderstand = api;

  /* 接上網站：最後一層包住 renderAnswer。畫面最後顯示的是選單或「難倒小屏」時才介入；
     人工核對過的常見說法（ALIAS）則一律換成那一題的標準答案。其他答案一律不動。 */
  const aliasOf = t => ALIAS.some(([re]) => re.test(String(t).replace(/阮/g, '我們').replace(/會員代表大會|會員大會/g, '大會')));
  const MENU = /^您是不是要問以下相關的問題？$|難倒小屏/;
  let rescuing = null, lastNote = null;
  const bankOf = () => (typeof window.keywordQuestions === 'function' && window.keywordQuestions()) || [];
  const origCanon = typeof window.paraphraseCanon === 'function' ? window.paraphraseCanon : null;
  window.paraphraseCanon = function (x) {
    if (rescuing && !rescuing.direct && x === rescuing.user && !rescuing.used) { rescuing.used = true; return rescuing.canon; }
    return origCanon ? origCanon.apply(this, arguments) : '';
  };
  const runAsk = typeof window.askWithoutRoute === 'function' ? window.askWithoutRoute : null;
  if (typeof renderAnswer !== 'function') return;
  const prev = renderAnswer;
  renderAnswer = function (q, a) {
    const out = prev(q, a);
    try {
      const board = document.querySelector('#board');
      const title = (board && board.querySelector('.atitle') || {}).textContent || '';
      const shown = window.__p1Display && window.__p1Display.canon === q ? window.__p1Display.user : q;
      const direct = rescuing && rescuing.direct && (q === rescuing.canon || shown === rescuing.canon);
      if (direct || (rescuing && !rescuing.direct && rescuing.used && rescuing.user === shown)) { // 換成標準問句後的答案：加註理解方式
        const r = rescuing; rescuing = null;
        if (MENU.test(title)) {
          // 用原句重問時，前面幾層已經依原句判斷過，有時仍答不出來；這時改成直接問標準問句（畫面上「您問」仍顯示民眾原句）
          if (!r.direct) startRescue(r.user, r.canon, true);
          return out;
        }
        if (direct) { const qb = board.querySelector('.qline b'); if (qb) qb.textContent = r.user; }
        const note = document.createElement('div');
        note.className = 'sec local-understand';
        note.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;margin:0 0 12px;padding:10px 14px;border-radius:12px;background:var(--soft,#f6f1e8);font-size:.95em;line-height:1.7';
        const says = document.createElement('span'), no = document.createElement('button');
        says.textContent = '小屏把您的問題理解成：「' + r.canon + '」'; no.type = 'button'; no.className = 'dlg-not'; no.dataset.q = '不是這個意思'; no.textContent = '不是這個意思'; // 1222：點一下就列出其他相近的題目（dialogue.js）
        note.append(says, no);
        const anchor = board.querySelector('.summary');
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(note, anchor); else board.prepend(note);
        lastNote = r;
        return out;
      }
      // 用原句重問時，站內對原句已經有專門的答案（沒有走到換句話說那一步）：照那個答案，不用再等
      if (rescuing && !rescuing.direct && !rescuing.used && shown === rescuing.user) { rescuing = null; return out; }
      if (rescuing) return out;
      if (a && a.questionState && a.questionState.focus === 'own-entry') return out; // 題庫原題自己的答案
      const raw = String(shown || '').trim();
      if (raw.length < 6 || raw.length > 120 || /櫃檯(確認|補充)|名冊查詢確認|^補充[:：]/.test(raw)) return out;
      if (!MENU.test(title) && !aliasOf(raw)) return out; // 人工核對過的說法即使原本答偏也換成正確題目；其他只救選單和難倒
      const hit = understand(raw, bankOf());
      if (!hit) { lastMiss = raw; return out; }
      startRescue(raw, hit.canon);
    } catch (e) { rescuing = null; }
    return out;
  };
  let lastMiss = null;
  // 用指定的標準問句重新回答（本機理解層和雲端語意層共用）
  function startRescue(raw, canon, direct, still) {
    try {
      const me = rescuing = { user: raw, canon, used: false, direct: !!direct };
      const t0 = Date.now();
      (function go() {
        if (typeof busy !== 'undefined' && busy && Date.now() - t0 < 4000) return setTimeout(go, 40);
        if (rescuing !== me) return;
        if (typeof still === 'function' && !still()) { rescuing = null; return; } // 等待期間民眾已經問了別題，不再補答前一題
        try { (window.askWithoutRoute || runAsk || ask)(direct ? canon : raw); } catch (e) { rescuing = null; }
        setTimeout(() => { if (rescuing === me) rescuing = null; }, 8000);
      })();
    } catch (e) { rescuing = null; }
  }
  api.rescue = startRescue;
  api.busy = () => !!rescuing;
  api.lastMiss = () => lastMiss;
})(typeof window !== 'undefined' ? window : globalThis);
