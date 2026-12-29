/* 案情推理（2026-12-26）
   民眾常先講一段情況，再一次問好幾件事，句子裡有日期和人數：
   「理事15人，其中3人辭職、1人過世，還能開理事會嗎，要不要補選」「12月20日要開大會，今天才12月10日，通知來不及怎麼辦」。
   原本的試算（fact-calc.js）一次只認一種數字，數字一多就看錯；拆成好幾題以後，後面幾題又拿不到前面講的日期和人數。
   這一層做四件事：
   1. 看懂情況：句子裡每個日期、每個人數各自是什麼（任期屆滿日、開會日、出缺日、會員總數、親自出席、委託出席、辭職幾人…）。
   2. 套規則：每一條規則都對得到法條原文（data/statutes.json.gz），算出期限和門檻，判斷可以、不行、來不及。
   3. 說明怎麼判斷：答案裡寫出算式（會員 200 人的過半數是 101 人；親自 75＋委託 30＝105 人）。
   4. 排步驟：知道開會日或任期屆滿日的，把前後要做的事照日期排好。
   原本已經會算、也核對過的題型（通知期限、紀錄期限、改選期間、補選期限…），這裡只負責把日期和人數補齊，再交給原本的試算，答案的寫法不變。
   只處理一般協會、社區發展協會等社會團體；合作社、公會的規定不同，不在這裡算。
   測試：test-20261226-case.cjs */
(function (root) {
  'use strict';
  const LAW = 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=';
  const P = n => ({ title: '人民團體法第' + n + '條', source: LAW + 'D0050091' });
  const G = n => ({ title: '人民團體會務輔導辦法第' + n + '條', source: LAW + 'D0020094' });
  const E = n => ({ title: '人民團體選舉罷免辦法第' + n + '條', source: LAW + 'D0050093' });
  const CV = n => ({ title: '民法第' + n + '條', source: LAW + 'B0000001' });
  const FB = n => ({ title: '社會團體財務處理辦法第' + n + '條', source: LAW + 'D0050097' });
  const AP = n => ({ title: '行政程序法第' + n + '條', source: LAW + 'A0030055' });
  const CONTACT = { label: '聯絡承辦', view: 'contact', sub: '' };
  const A_ASM = [{ label: '看會員大會辦理', view: 'meet', sub: 'm-assembly' }, CONTACT];
  const A_ELECT = [{ label: '看改選辦理', view: 'meet', sub: 'm-elect' }, { label: '算改選每一步的日期', view: 'meet', sub: 'm-dates' }, CONTACT];
  const A_BOARD = [{ label: '看理監事會辦理', view: 'meet', sub: 'm-board' }, CONTACT];
  const A_DATE = [{ label: '算每一步的期限', view: 'meet', sub: 'm-dates' }, CONTACT];
  const OTHER = /合作社|社員|社務會|股金|公會|商業會|工業會|工會|農會|漁會|教育會|政黨|基金會|財團法人|管委會|管理委員會|公司|股東|董事|家長會|祭祀公業|寺廟|宮廟|神明會|公寓|大樓|全國性|中央|直轄市|省級/;
  const CAT = '人民團體會務說明';

  /* ---------- 一、文字和日期的小工具 ---------- */
  const CN = { 零: 0, 〇: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  function cn(s) { if (/^\d+$/.test(s)) return +s; let n = 0, cur = 0, seen = false; for (const ch of s) { if (ch in CN) { cur = CN[ch]; seen = true; } else if (ch === '十') { n += (cur || 1) * 10; cur = 0; seen = true; } else if (ch === '百') { n += (cur || 1) * 100; cur = 0; seen = true; } else return NaN; } return seen ? n + cur : NaN; }
  /* 「三月二十日」「十五人」「兩屆」→ 3月20日、15人、2屆；「一般」「一起」「三分之二」不動 */
  const prep = q => String(q == null ? '' : q).normalize('NFKC').replace(/臺/g, '台').replace(/\s+/g, '')
    .replace(/[零〇一二兩三四五六七八九十百]+(?=(?:個人|個月|個|人|位|名|席|票|張|份|天|日|號|年|月|屆|次|任|歲))/g, m => { const n = cn(m); return Number.isFinite(n) ? String(n) : m; })
    .replace(/半年/g, '6個月');
  const D = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
  const addD = (d, n) => new Date(d.getTime() + n * 864e5);
  const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const addM = (d, n) => { const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))); };
  const gap = (a, b) => Math.round((b - a) / 864e5);
  const half = n => Math.floor(n / 2) + 1;               /* 過半數：超過一半 */
  const twoThirds = n => Math.ceil(n * 2 / 3);            /* 三分之二以上：含本數 */
  const share = (n, a, b, unit) => { const v = n * a / b, need = Math.ceil(v); return Number.isInteger(v) ? '是 ' + v + ' ' + unit : '是 ' + (Math.round(v * 10) / 10) + '，要 ' + need + ' ' + unit + '才夠'; };
  const WD = '日一二三四五六';
  function todayTPE() { const n = new Date(Date.now() + 8 * 36e5); return D(n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()); }

  /* ---------- 二、找出句子裡的日期，並判斷每個日期是什麼 ---------- */
  const SEP = /[，,；;。！!？?\n]/;
  function clauseOf(t, at, len) { let a = at, b = at + len; while (a > 0 && !SEP.test(t[a - 1])) a--; while (b < t.length && !SEP.test(t[b])) b++; return t.slice(a, at) + '⟦D⟧' + t.slice(at + len, b); }
  function scanDates(t, now) {
    const hits = [], taken = [], ny = now.getUTCFullYear();
    const free = (i, n) => !taken.some(([a, b]) => i < b && i + n > a);
    const add = (i, n, o) => { if (!free(i, n)) return; taken.push([i, i + n]); hits.push(Object.assign({ at: i, len: n, raw: t.substr(i, n), clause: clauseOf(t, i, n) }, o)); };
    const ok = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= 31 && D(y, m, d).getUTCMonth() === m - 1;
    const Y = n => (n > 1911 ? n : n + 1911), REL = { 前年: -2, 去年: -1, 今年: 0, 明年: 1, 後年: 2 }, PART = { 初: 1, 上旬: 5, 中: 15, 中旬: 15, 下旬: 25 };
    const part = (y, mo, p) => (p === '底' ? lastDay(y, mo) : PART[p] || lastDay(y, mo));
    let m, re;
    re = /(?:民國)?(\d{2,4})年(\d{1,2})月(\d{1,2})[日號]?/g;
    while ((m = re.exec(t))) { const y = Y(+m[1]); if (ok(y, +m[2], +m[3])) add(m.index, m[0].length, { y, m: +m[2], d: +m[3], yr: 1 }); }
    re = /(?<![\d\/.\-])(\d{2,4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})(?![\d\/.\-])/g;
    while ((m = re.exec(t))) { const y = Y(+m[1]); if (+m[1] >= 90 && ok(y, +m[2], +m[3])) add(m.index, m[0].length, { y, m: +m[2], d: +m[3], yr: 1 }); }
    re = /(前年|去年|今年|明年|後年)(?:的)?(\d{1,2})月(?:份)?(?:(\d{1,2})[日號]?|(底|初|上旬|中旬|中|下旬))?/g;
    while ((m = re.exec(t))) { const y = ny + REL[m[1]], mo = +m[2]; if (mo < 1 || mo > 12) continue; if (m[3]) { if (ok(y, mo, +m[3])) add(m.index, m[0].length, { y, m: mo, d: +m[3], yr: 1 }); } else add(m.index, m[0].length, { y, m: mo, d: part(y, mo, m[4]), yr: 1, month: m[4] || '月' }); }
    re = /(?:民國)?(\d{2,3})年(\d{1,2})月(?:份)?(底|初|上旬|中旬|中|下旬)?(?!\d)/g;
    while ((m = re.exec(t))) { const y = Y(+m[1]), mo = +m[2]; if (mo >= 1 && mo <= 12) add(m.index, m[0].length, { y, m: mo, d: part(y, mo, m[3]), yr: 1, month: m[3] || '月' }); }
    re = /(?<![\d年\/個])(\d{1,2})月(\d{1,2})[日號]?/g;
    while ((m = re.exec(t))) if (ok(2028, +m[1], +m[2])) add(m.index, m[0].length, { y: 0, m: +m[1], d: +m[2], yr: 0 });
    /* 3/20：前後要看得出是日期（在、訂、今天…；或後面接日、號、開、要…），避開「2/3 以上」 */
    re = /(?<![\d\/])(\d{1,2})\/(\d{1,2})(?![\d\/])/g;
    while ((m = re.exec(t))) { const pre = t.slice(Math.max(0, m.index - 3), m.index), post = t.slice(m.index + m[0].length, m.index + m[0].length + 3); if (!ok(2028, +m[1], +m[2]) || /^(?:以上|以下|的人|同意|出席|的會)/.test(post)) continue; if (/(?:在|於|是|訂|排|定|今天|明天|到|至|從|自|預計|上次|才)$/.test(pre) || m.index === 0 || SEP.test(t[m.index - 1]) || /^(?:日|號|開|要|的|前|後|收|寄|辭|流|當天|那天|以前|之前|舉|召|辦|成立|選|就任|改選|到期|屆滿)/.test(post)) add(m.index, m[0].length, { y: 0, m: +m[1], d: +m[2], yr: 0 }); }
    re = /(?<![\d年個])(\d{1,2})月(?:份)?(底|初|上旬|中旬|中|下旬)/g;
    while ((m = re.exec(t))) if (+m[1] >= 1 && +m[1] <= 12) add(m.index, m[0].length, { y: 0, m: +m[1], d: 0, yr: 0, month: m[2] });
    /* 只講到月份（延到4月再改選、到現在3月了） */
    re = /(?<![\d年個])(\d{1,2})月(?:份)?(?![\d底初中上下])/g;
    while ((m = re.exec(t))) { const pre = t.slice(Math.max(0, m.index - 3), m.index), post = t.slice(m.index + m[0].length, m.index + m[0].length + 3); if (+m[1] < 1 || +m[1] > 12) continue; if (/(?:到|在|於|至|現在|已經|等到|拖到|延到|改到|想在|預計|明年|今年|去年)$/.test(pre) || /^(?:才|再|要|前|以前|之前|了|就|開|辦|改選|送|報|成立|選)/.test(post)) add(m.index, m[0].length, { y: 0, m: +m[1], d: 0, yr: 0, month: '月' }); }
    /* 今天、明天、下個月5日、下週三 */
    const rel = (rx, fn) => { const r = new RegExp(rx.source, 'g'); let x; while ((x = r.exec(t))) { const d = fn(x); if (d) add(x.index, x[0].length, { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), yr: 1, rel: 1 }); } };
    rel(/大後天/, () => addD(now, 3)); rel(/後天/, () => addD(now, 2)); rel(/明天|明日/, () => addD(now, 1)); rel(/昨天|昨日/, () => addD(now, -1)); rel(/前天/, () => addD(now, -2));
    rel(/(下下個月|下個月|下月|上個月|上月|這個月|本月)(\d{1,2})[日號]/, x => { const k = /下下/.test(x[1]) ? 2 : /下/.test(x[1]) ? 1 : /上/.test(x[1]) ? -1 : 0, b = addM(D(ny, now.getUTCMonth() + 1, 1), k); return ok(b.getUTCFullYear(), b.getUTCMonth() + 1, +x[2]) ? D(b.getUTCFullYear(), b.getUTCMonth() + 1, +x[2]) : null; });
    rel(/(下下|下|這|本)?(?:週|周|星期|禮拜)([一二三四五六日天])/, x => { const w = '日一二三四五六'.indexOf(x[2] === '天' ? '日' : x[2]), mon = addD(now, -((now.getUTCDay() + 6) % 7)); return addD(mon, (w + 6) % 7 + (x[1] === '下下' ? 14 : x[1] === '下' ? 7 : 0)); });
    hits.sort((a, b) => a.at - b.at);
    /* 同一小句裡有兩個日期（「4月1日開理事會決定5月1日開會員大會」「8月15日開理事會、9月20日開會員大會」）：每個日期只看自己前後的字，後面只看到下一個日期為止 */
    hits.forEach((h, i) => { const prev = hits[i - 1], next = hits[i + 1]; let a = h.at, b = h.at + h.len; while (a > 0 && !SEP.test(t[a - 1])) a--; while (b < t.length && !SEP.test(t[b])) b++;
      if (next && next.at < b) b = next.at; const L = prev && prev.at + prev.len > a ? prev.at + prev.len : a; h.clause = t.slice(L, h.at) + '⟦D⟧' + t.slice(h.at + h.len, b); });
    return hits;
  }
  /* 這個日期是什麼：看它所在的那一小句（⟦D⟧＝日期的位置） */
  function roleOf(c) {
    const has = re => re.test(c);
    if (has(/(?:今天|現在|目前)(?:是|才|已經是|已經|都)?⟦D⟧|到現在(?:都)?⟦D⟧|⟦D⟧了(?:還|都|才|$)/)) return 'today';
    if (has(/(?:延|改|順延|延後|延期|挪|拖|等)(?:到|至|在)(?:明年|今年)?⟦D⟧|⟦D⟧(?:才|再)(?:開|改選|辦|選|補選|召開|來開)/)) return 'moveTo';
    if (has(/⟦D⟧.{0,14}(?:選出|選的|改選的|當選|就任|上任|選上|接任)|(?:選出|當選|就任|上任).{0,6}(?:是|在|於)⟦D⟧/)) return 'elected';
    if (has(/任期.{0,10}⟦D⟧|⟦D⟧.{0,8}(?:任期)?(?:屆滿|到期|期滿|任滿)|(?:屆滿|到期).{0,4}⟦D⟧/)) return 'termEnd';
    if (has(/⟦D⟧.{0,12}(?:辭職|請辭|辭掉|辭去|辭了|過世|去世|往生|死亡|病逝|出缺|解任|被罷免|卸任)|(?:辭職|請辭|過世|去世|往生|出缺).{0,6}(?:是|在|於)⟦D⟧/)) return 'vacancy';
    if (has(/⟦D⟧.{0,8}(?:收到|接到|接獲)|(?:收到|接到|接獲).{0,14}⟦D⟧/)) return 'received';
    if (has(/流會|沒開成|開不成|人數不足|人數不夠|沒有?過半/)) return 'failed';
    if (has(/成立大會/)) return has(/要開|預計|預定|打算|準備|訂在|排在|想在/) ? 'foundPlan' : 'founded';
    if (has(/核准立案|立案|核准成立/)) return 'approved';
    if (has(/許可|籌組/)) return 'permitted';
    if (has(/籌備會/)) return 'prep';
    if (has(/(?:寄|發|送)(?:出)?(?:開會)?通知|通知.{0,6}(?:寄|發)/)) return 'sent';
    if (has(/理事會|監事會|理監事/) && !has(/大會/)) return has(/上次|上1次|前1次|前次|最近1次|上回|開完|開過|開的|開了|已經/) ? 'boardLast' : 'boardPlan';
    if (has(/大會|開會|改選|選舉|會議/)) return has(/開完|開過|開的|開了|結束|辦完|閉會|通過|選完|選出|上次|上1次/) && !has(/要開|預計|預定|打算|準備|訂在|排在|要在|想在/) ? 'asmDone' : 'asmPlan';
    return '';
  }
  const PAST = { elected: 1, vacancy: 1, received: 1, failed: 1, founded: 1, approved: 1, permitted: 1, boardLast: 1, asmDone: 1, sent: 1 }, FUTURE = { asmPlan: 1, foundPlan: 1, boardPlan: 1, moveTo: 1 };
  /* 沒寫年份的日期：已經發生的事，取今天以前最近的那一次；還沒發生的，取今天以後最近的；看不出來的，取離今天最近的 */
  function setYear(h, ref) {
    if (h.yr) return; const ry = ref.getUTCFullYear(), mk = y => D(y, h.m, h.d || (h.month === '初' ? 1 : lastDay(y, h.m))), c = [ry - 1, ry, ry + 1].map(mk);
    let pick; if (PAST[h.role]) { pick = c.filter(x => x <= ref).pop() || c[0]; const nx = c.find(x => x > ref); if (nx && gap(pick, ref) > 300 && gap(ref, nx) <= 30) pick = nx; }   /* 12月底說「1月5日辭職」：講的是下個月，不是快一年前 */
    else if (FUTURE[h.role]) pick = c.find(x => x >= ref) || c[2];
    else { const near = c.slice().sort((a, b) => Math.abs(a - ref) - Math.abs(b - ref)); pick = near[0]; if (near[1] && near[0] < ref && near[1] > ref && Math.abs(Math.abs(gap(ref, near[1])) - Math.abs(gap(near[0], ref))) <= 30) pick = near[1]; }   /* 前後差不多遠的（半年前、半年後），當成還沒到的那一次 */
    h.y = pick.getUTCFullYear(); h.guess = 1;
  }

  /* ---------- 三、找出人數，並判斷每個數字是什麼 ---------- */
  const U = '(?:個人|人|位|個|名|席)';
  function scanNums(t) {
    let s = t.replace(/(?:民國)?\d{2,4}年\d{1,2}月(?:\d{1,2}[日號]?)?|\d{1,2}月\d{1,2}[日號]?|\d{2,4}[\/.\-]\d{1,2}[\/.\-]\d{1,2}|\d{1,2}\/\d{1,2}|\d{1,2}月(?:份|底|初|中)?|第\d+(?:屆|次|任|條|款|項)|\d+(?:歲|條|款|項|樓|元|塊|萬|千|%|點)/g, x => '#'.repeat(x.length));
    s = s.replace(/(?:從\d+(?:個人|人|位|個|名|席))?(?:增加|減少|改成|改為|調整|調高|調降|提高|降低|擴編|縮編|增為|減為|增至|減至)(?:到|為|成|至)?\d+(?:個人|人|位|個|名|席)/g, x => '#'.repeat(x.length));   /* 「理事從9人增加到15人」：這是要改的名額，不是出席或現任人數 */
    if (/這次|這1次|這回|下次|下1次|今年(?:想|要|打算|預計)|現在(?:想|要|打算)/.test(s)) s = s.replace(/(?:上次|上1次|上回|去年|上屆|前1次|之前|以前)[^，,。；？?]{0,10}?(?:只|才|實際)?(?:出席|到場|簽到|報到|來了|到了|來|到)(?:了)?(?:只有|只|才|有|共)?\d+(?:個人|人|位|個|名)/g, x => '#'.repeat(x.length));   /* 「上次只來20個，這次想…」：上次到了幾個人，不是這次的出席人數 */
    const hit = (re) => { const m = s.match(re); if (!m) return null; const v = m.slice(1).find(x => x !== undefined && /^\d+$/.test(x)); if (v === undefined) return null; s = s.slice(0, m.index) + '#'.repeat(m[0].length) + s.slice(m.index + m[0].length); return +v; };
    const take = res => { for (const r of res) { const v = hit(r); if (v !== null) return v; } return null; };
    const n = { gone: [] };
    n.termYears = take([/任期(?:是|為|共|有)?(\d+)年/, /1(?:任|屆)(?:是)?(\d+)年/, /(\d+)年1(?:任|屆)/]);
    n.daysN = take([/(\d+)(?:天|日)(?:之內|以內|內)/, /限(?:期)?(\d+)(?:天|日)/]);
    n.monthsN = take([/(\d+)個月(?:之內|以內|內)/]);
    { /* 走了幾個人：「3人辭職」「有1位理事過世了」「2位理事搬到外縣市退會了」「3人被除名」「1個喪失會員資格」「過世的有2人」 */
      const GK = '辭職|請辭|辭掉|辭了|過世|去世|往生|死亡|病逝|出缺|被罷免|解任|失聯|搬走|出國|不做了|不當了|喪失會員資格|喪失資格|失去會員資格|退會|出會|被除名|除名', NB = '(?<!會員(?:代表)?(?:共有|共|有|是|為)?|\\d)';
      const kindOf = k => /過世|去世|往生|死亡|病逝/.test(k) ? '過世' : /辭/.test(k) ? '辭職' : /喪失|失去/.test(k) ? '喪失會員資格' : /退會|出會/.test(k) ? '退會' : /除名/.test(k) ? '除名' : k;
      const A2 = new RegExp(NB + '(\\d+)' + U + '(?:的)?(?:理事|監事|理監事)?(?:(?:因為?|由於)[^,;。0-9]{1,8}?|搬(?:到|去|家)[^,;。0-9]{0,6}?|移民[^,;。0-9]{0,4}?)?(?:已經|已|先後|都|也|就)?(?:了)?(' + GK + ')'), A1 = new RegExp(NB + '(\\d+)' + U + '?(?:已經|已|先後|都|也)?(' + GK + ')'), B1 = new RegExp('(' + GK + ')(?:的)?(?:理事|監事)?(?:有|了|共)?(\\d+)' + U);
      for (let k = 0; k < 6; k++) { let m = s.match(A2) || s.match(A1), kind, v; if (m) { v = +m[1]; kind = m[2]; } else { m = s.match(B1); if (!m) break; v = +m[2]; kind = m[1]; } n.gone.push({ kind: kindOf(kind), n: v }); s = s.slice(0, m.index) + '#'.repeat(m[0].length) + s.slice(m.index + m[0].length); } }
    n.alt = /沒有?候補|候補.{0,3}(?:沒有|沒人|0人|都遞補完|用完)|無候補/.test(t) ? 0 : take([new RegExp('候補(?:理事|監事|理監事)?(?:只有|只剩|只|還有|有|共|是)?(\\d+)' + U), new RegExp('(\\d+)' + U + '候補')]);   /* 候補有幾位可以遞補 */
    n.incl = /含委託|包含委託|包括委託|其中委託|裡面委託|算委託|連委託|(?:其中|裡面|裡頭|當中)(?:有)?\d+(?:個人|人|位|張|份|個)?(?:是|為|用|拿)?(?:的)?委託|含\d+(?:個人|人|位|張|份)委託/.test(t);
    n.proxy = take([/委託(?:出席|代理|書|別人|他人)?(?:的)?(?:有|共|是|了)?(\d+)(?:個人|人|位|張|份|名|個)/, /(\d+)(?:個人|人|位|張|份)(?:是|用|寫)?(?:了)?委託/, /(\d+)(?:張|份)委託書/]);
    n.self = take([new RegExp('親自(?:出席|到場|到|來)(?:的)?(?:只有|只|有|共|是|了)?(\\d+)' + U), new RegExp('(\\d+)' + U + '親自(?:出席|到場|到|來)')]);
    n.total = take([new RegExp('(?:總共|一共|全部|應到|應出席|共有|共)(?:是|有)?(\\d+)' + U)]);
    { const m = s.match(new RegExp('選(?:舉|出)?理事(\\d+)' + U + '?[、,和及與]?監事(\\d+)' + U)); if (m) { n.dirSeat = +m[1]; n.supSeat = +m[2]; s = s.slice(0, m.index) + '#'.repeat(m[0].length) + s.slice(m.index + m[0].length); } }
    if (n.dirSeat == null) n.dirSeat = take([/(?:要|應|該|改)?選(?:出)?(\d+)(?:個|位|名|席)?理事(?!長)/, new RegExp('(?:選(?:出)?理事|理事(?:應選|要選|選))(\\d+)' + U)]);
    if (n.supSeat == null) n.supSeat = take([/(?:要|應|該|改)?選(?:出)?(\d+)(?:個|位|名|席)?監事/, new RegExp('(?:選(?:出)?監事|監事(?:應選|要選|選))(\\d+)' + U)]);
    n.standing = /常務(?:理事|監事)|監事會召集人/.test(t);                                                     /* 常務理事、常務監事出缺是另一條規定（一個月內補選），不能當成理事的名額來算 */
    n.dir = take([new RegExp('(?<!常務)理事(?!長)(?:會)?(?:名額|編制|定額|總共|共有|共|有|是|應有)?(\\d+)' + U), /(\d+)(?:個|位|名|席)(?!常務)理事(?!長)/]);
    n.sup = take([new RegExp('(?<!常務)監事(?:會)?(?:名額|編制|定額|總共|共有|共|有|是|應有)?(\\d+)' + U), /(\d+)(?:個|位|名|席)(?!常務)監事/]);
    n.left = take([new RegExp('(?:只|僅|還)?剩(?:下)?(?:不到)?(\\d+)' + U + '?')]);
    n.come = take([new RegExp('(?:只|才|實際|當天|現場)?(?:出席|到場|到會|報到|簽到|來開會|來了|到了|來|到)(?:的)?(?:只有|只|才|有|了|共|是)?(\\d+)' + U), new RegExp('(\\d+)' + U + '(?:出席|到場|到會|簽到|報到|有來|來開會)')]);
    n.agree = take([/(?:贊成|同意|支持)(?:票)?(?:[^，,。；0-9]{0,8})?(?:的)?(?:有|是|共|只有|只|才)?(\d+)(?:票|個人|人|位|個)/, /(\d+)(?:票|個人|人|位|個)(?:都)?(?:贊成|同意|支持)/]);
    n.suspended = take([/(\d+)(?:個人|人|位|個)(?:[^，,。；0-9]{0,10})?(?:被)?停權/, /停權(?:的)?(?:會員)?(?:有|共)?(\d+)(?:個人|人|位|個)/]);
    n.mem = take([new RegExp('(?:會員代表|會員|應到)(?:人數|總數|大約|約|現在|目前)?(?:有|是|共|為)?(\\d+)' + U), /(\d+)(?:個|位|名)(?:會員代表|會員)(?!.{0,8}(?:沒繳|未繳|沒有繳|欠|不繳|沒來|不來|沒到|請假|缺席|退會|出會|過世|反對|同意|贊成|被停權|停權|失聯|除名|連署|簽名|提議|要求))/]);
    return n;
  }

  /* ---------- 四、把整句話整理成「案情」 ---------- */
  function parseCase(raw, now) {
    const t = prep(raw), c = { raw: String(raw), t, now, dates: [], n: scanNums(t) };
    const hits = scanDates(t, now); hits.forEach(h => { h.role = roleOf(h.clause); });
    hits.forEach(h => { if (!h.role && /上次|上1次|前1次|前次|最近1次|上回/.test(h.clause) && /開/.test(h.clause)) h.role = /理事會|監事會|理監事/.test(t) && !/大會/.test(t) ? 'boardLast' : /大會/.test(t) ? 'asmDone' : ''; });   /* 「理事會每3個月要開一次，我們上次是9月10日開的」 */
    const own = hits.find(h => h.role === 'today'); if (own) { setYear(own, now); c.today = D(own.y, own.m, own.d || 1); c.todayGiven = true; } else c.today = now;
    { const te = hits.find(h => h.role === 'termEnd'); if (te) { setYear(te, c.today); const ted = D(te.y, te.m, te.d || lastDay(te.y, te.m)); hits.filter(h => h.role === 'moveTo' && !h.yr).forEach(h => { const y0 = ted.getUTCFullYear(), mk = y => D(y, h.m, h.d || lastDay(y, h.m)); h.y = mk(y0) >= ted ? y0 : y0 + 1; h.yr = 0; h.fixed = 1; }); } }
    hits.forEach(h => { if (!h.fixed) setYear(h, c.today); h.date = D(h.y, h.m, h.d || lastDay(h.y, h.m)); if (h.month) { h.from = D(h.y, h.m, h.month === '底' ? Math.max(1, lastDay(h.y, h.m) - 5) : 1); h.to = D(h.y, h.m, lastDay(h.y, h.m)); } });
    { /* 「大會9月10日開，9月1日才寄通知，決議有效嗎」：會已經開過了；開會日要排在寄通知那天以後、今天以前最近的一次 */
      const held = /決議.{0,8}(?:有效|無效|算數|算不算|效力)|要(?:不要)?重開|重新開會|重開1次|已經開完|開完了/.test(t), sentH = hits.find(h => h.role === 'sent'), mk = (h, y) => D(y, h.m, h.d || lastDay(y, h.m));
      hits.filter(h => h.role === 'asmPlan' && !h.yr && !h.month).forEach(h => {
        if (held) { h.role = 'asmDone'; const y0 = c.today.getUTCFullYear(), pick = [y0, y0 - 1].map(y => mk(h, y)).find(d => d <= c.today) || mk(h, y0 - 1); h.y = pick.getUTCFullYear(); h.date = pick; }
      });
      /* 寄通知的日期沒寫年份：取開會日以前最近的那一次（「1月20日要開大會，1月10日才寄通知」是同一年的事） */
      if (sentH && !sentH.yr) { const m = hits.find(h => (h.role === 'asmDone' || h.role === 'asmPlan') && !h.month); if (m) { const y0 = m.date.getUTCFullYear(), pick = [y0, y0 - 1].map(y => mk(sentH, y)).find(d => d <= m.date); if (pick) { sentH.y = pick.getUTCFullYear(); sentH.date = pick; } } }
    }
    { const v = hits.find(h => h.role === 'vacancy' && !h.month), te = hits.find(h => h.role === 'termEnd'); if (v && te && !te.yr && te.date <= v.date) { te.y += 1; te.date = D(te.y, te.m, te.d || lastDay(te.y, te.m)); if (te.month) { te.from = D(te.y, te.m, 1); te.to = D(te.y, te.m, lastDay(te.y, te.m)); } } }   /* 任期屆滿日不會在出缺那天以前 */
    c.dates = hits; c.anyYear = hits.some(h => h.yr && !h.rel);
    const get = (...roles) => { const h = hits.find(x => roles.includes(x.role)); return h || null; };
    c.termEnd = get('termEnd'); c.elected = get('elected'); c.vacancy = get('vacancy'); c.received = get('received'); c.failed = get('failed'); c.founded = get('founded'); c.foundPlan = get('foundPlan');
    c.approved = get('approved'); c.boardLast = get('boardLast'); c.boardPlan = get('boardPlan'); c.asmPlan = get('asmPlan'); c.asmDone = get('asmDone'); c.sent = get('sent'); c.moveTo = get('moveTo');
    c.elect = /改選|換屆|選舉|選理事|選監事|選理監事|新理事長|新任理事長|新的理監事|選出理事|當選|選完/.test(t);
    c.body = /監事會|(?<!理)監事/.test(t) && !/理事|理監事|大會/.test(t) ? 'sup' : /理事會|理監事|理事(?!長)/.test(t) && !/大會|會員(?!(?:代表)?資格)/.test(t) ? 'dir' : 'asm';   /* 「選理監事」的「監事」不是在講監事會；「喪失會員資格」的「會員」不是在講會員大會 */
    const n = c.n, goneN = n.gone.reduce((s, g) => s + g.n, 0);
    c.members = n.mem != null ? n.mem : c.body === 'asm' ? (n.total != null ? n.total : /會員/.test(t) && n.left != null && !n.gone.length ? n.left : null) : null;
    if (c.members != null && goneN && goneN < c.members && !/理事|監事/.test(t) && n.gone.every(g => /退會|除名|過世|喪失會員資格/.test(g.kind))) { c.membersWas = c.members; c.members -= goneN; }   /* 「會員100人，退會20人」：現在是 80 人 */
    c.self = n.self != null ? n.self : n.come; c.proxy = n.proxy;
    if (c.body !== 'asm') { c.self = null; c.proxy = null; }
    c.capped = c.self != null && c.proxy != null && !n.incl && c.proxy > c.self;
    c.attend = c.self == null ? null : c.proxy != null && !n.incl ? c.self + Math.min(c.proxy, c.self) : c.self;
    c.dir = n.dir != null ? n.dir : c.body === 'dir' ? n.total : null; c.dirGone = goneN;
    const midway = /開會中|會議中|開到1半|中途|離席|先走|走了|早退|離開會場|散會/.test(t), vac = /辭|過世|去世|往生|死亡|病逝|出缺|缺額|解任|罷免|遞補|補選|原定|名額|編制|失聯|不做了|不當了|喪失|退會|出會|除名/.test(t);   /* 「開會中走了8人，剩7人」是中途離席，不是出缺 */
    c.dirNow = c.dir == null || midway ? null : goneN ? c.dir - goneN : n.left != null && c.body !== 'asm' && vac ? n.left : null;
    if (c.dir != null && c.dirNow == null && !midway && vac && n.left != null && /理事/.test(t)) c.dirNow = n.left;
    c.sup = n.sup != null ? n.sup : c.body === 'sup' ? n.total : null; c.supCome = c.body === 'sup' ? n.come : null;
    c.supNow = c.sup != null && c.body === 'sup' && !midway && vac && !n.standing ? (goneN ? c.sup - goneN : n.left != null ? n.left : null) : null;
    if (n.standing) { c.dirNow = null; }
    c.dirSeat = n.dirSeat; c.supSeat = n.supSeat;
    c.hasNums = [c.members, c.attend, c.dir, c.sup, c.dirSeat, n.daysN, n.agree].some(x => x != null);
    return c;
  }

  /* ---------- 五、日期怎麼寫 ---------- */
  function makeFmt(c) {
    const ty = c.now.getUTCFullYear();
    const f = (d, o) => { const md = (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日', y = c.anyYear || d.getUTCFullYear() !== ty; return (y ? (d.getUTCFullYear() - 1911) + '年' : '') + md + (o && o.wd ? '（週' + WD[d.getUTCDay()] + '）' : ''); };
    f.q = h => (h.yr && !h.rel || c.todayGiven ? (h.y - 1911) + '年' : '') + h.m + '月' + (h.d || lastDay(h.y, h.m)) + '日';                 /* 交給原本的試算時，日期照民眾的寫法：有寫年份才帶年份 */
    f.h = h => (h.month ? ((c.anyYear || h.y !== ty) ? (h.y - 1911) + '年' : '') + h.m + '月' + (h.month === '月' ? '' : h.month) : f(h.date));
    f.rest = d => { const w = d.getUTCDay(); return w === 0 || w === 6 ? f(d) + ' 是星期' + WD[w] + '，請提早在前一個上班日辦好。' : ''; };
    return f;
  }
  const ans = (title, lines, statutes, actions, extra) => Object.assign({ direct: true, strict: true, guarded: true, reasoned: true, category: CAT, title, summary: lines.filter(Boolean).join('\n'), statutes, steps: [], docs: [], notes: [], actions: actions || [CONTACT] }, extra || {});
  /* 理事（監事）出缺：還能不能開會、要不要補選 */
  function vacancy(who, n, m, c, a) {
    const k = n - m, t23 = twoThirds(n), gone = c.n.gone.length ? '（' + c.n.gone.map(g => g.kind + ' ' + g.n + ' 人').join('、') + '）' : '', askSup = /補選|遞補|怎麼補|要不要補|要補|缺額/.test(a) && !/開.{0,3}(?:理事會|監事會|會)|還能開|可以開|能開|還夠|夠不夠/.test(a);
    const alt = c.n.alt, after = alt == null ? null : Math.min(n, m + alt), lost = c.n.gone.some(g => /喪失|退會|除名/.test(g.kind)), LOST = lost ? `喪失會員資格（退會、被除名）的${who}要馬上解任，缺額由候補${who}依次遞補（人民團體法第23條第1款）。` : '';
    if (askSup && alt != null) { const ok = after >= t23;
      return ans(`${who} ${n} 人、現任 ${m} 人、候補 ${alt} 人：遞補後 ${after} 人，${ok ? '不用補選' : '不到三分之二，要補選足額'}`, [ok ? '不用補選' + (alt ? '，由候補' + who + '依次遞補就可以。' : '。') : '要補選。', `${who}出缺時，先由候補${who}依次遞補；遞補之後，人數沒有達到章程所定名額的三分之二，才要補選足額（人民團體選舉罷免辦法第17條第1項）。`,
        `章程名額 ${n} 人的三分之二${share(n, 2, 3, '人')}；出缺 ${k} 人${gone}，現任 ${m} 人。`,
        alt ? `候補${who} ${alt} 人依次遞補後是 ${after} 人，${ok ? (after === n ? '已經補滿。' : '沒有低於 ' + t23 + ' 人。') : '還是不到 ' + t23 + ' 人，要開會員（會員代表）大會補選足額。'}` : `沒有候補${who}可以遞補，現任 ${m} 人${ok ? '沒有低於 ' + t23 + ' 人，法規沒有要求一定要補選；想補滿，可以在下次會員大會補選。' : '已經低於 ' + t23 + ' 人，要開會員（會員代表）大會補選足額。'}`,
        LOST, `辭職的${who}要用書面提出，經${who}會決議通過後才解任（同辦法第27條第1項、人民團體會務輔導辦法第9條第3項）。`, '遞補或補選以後，選任職員簡歷冊有異動，要在30日內報縣府核備（人民團體法第54條）。'], lost ? [E(17), P(23), E(27), G(9), P(54)] : [E(17), E(27), G(9), P(54)], A_BOARD); }
    if (askSup) return ans(m >= t23 ? `${who} ${n} 人、現任 ${m} 人：還沒低於三分之二（${t23} 人），先由候補${who}遞補，法規沒有要求一定要補選` : `${who} ${n} 人、現任 ${m} 人：低於三分之二（${t23} 人），候補遞補後還不夠就要補選足額`, ['先遞補，再看要不要補選（人民團體選舉罷免辦法第17條第1項）：', `1. ${who}出缺，先由候補${who}依次遞補。`,
      `2. 遞補以後，${who}人數如果沒有達到章程所定名額的三分之二，就要補選足額。`, `章程名額 ${n} 人的三分之二${share(n, 2, 3, '人')}；出缺 ${k} 人${gone}，現任 ${m} 人。`,
      m >= t23 ? `就算沒有候補${who}可以遞補，也還沒有低於這個人數，所以法規沒有要求一定要補選；想補滿，可以在下次會員大會補選。` : `已經低於這個人數：有候補${who}的先遞補；遞補後還是不到 ${t23} 人，就要開會員（會員代表）大會補選足額。`, LOST,
      `辭職的${who}要用書面提出，經${who}會決議通過後才解任（同辦法第27條第1項、人民團體會務輔導辦法第9條第3項）。`], lost ? [E(17), P(23), E(27), G(9)] : [E(17), E(27), G(9)], A_BOARD);
    if (alt) { const m2 = after;
      return ans(`${who} ${n} 人、出缺 ${k} 人、候補 ${alt} 人：遞補後 ${m2} 人，${who}會可以開，要 ${half(m2)} 人以上出席`, ['可以開，但要先遞補，而且出席人數要夠。', `${who}出缺，先由候補${who}依次遞補（人民團體選舉罷免辦法第17條第1項）：出缺 ${k} 人${gone}，現任 ${m} 人，候補 ${alt} 人遞補後是 ${m2} 人。`,
        `${who}會的決議，要有${who}過半數出席、出席人數過半數或較多數同意（人民團體法第29條第2項）；${m2} 人的過半數是 ${half(m2)} 人。`, m2 < n ? `計算基準如果有疑義（以章程名額 ${n} 人計算，過半數是 ${half(n)} 人），保守的做法是出席 ${half(n)} 人以上；仍有疑義請洽承辦人員。` : '',
        LOST, `${who}要親自出席，不能委託別人代理（人民團體法第31條）。`], lost ? [E(17), P(29), P(23), P(31)] : [E(17), P(29), P(31)], A_BOARD); }
    return ans(`${who} ${n} 人、出缺 ${k} 人，現任 ${m} 人：${who}會可以開，要 ${half(m)} 人以上出席`, ['可以開，但出席人數要夠。', `${who}會的決議，要有${who}過半數出席、出席人數過半數或較多數同意（人民團體法第29條第2項）。`,
      `出缺 ${k} 人${gone}，現任 ${m} 人的過半數是 ${half(m)} 人。`, `計算基準如果有疑義（以章程名額 ${n} 人計算，過半數是 ${half(n)} 人），保守的做法是出席 ${half(n)} 人以上；仍有疑義請洽承辦人員。`,
      `有候補${who}的，先依次遞補（人民團體選舉罷免辦法第17條第1項），遞補後再算人數。`, `${who}要親自出席，不能委託別人代理（人民團體法第31條）。`], [P(29), P(31), E(17)], A_BOARD);
  }
  let BASE = null;                                           /* 原本的試算（fact-calc.js）；已經會算的題型交給它，寫法不變 */
  const base = (q, c) => { try { const a = BASE ? BASE(q, { today: c.today }) : null; return a && a.title ? Object.assign({}, a, { reasoned: true }) : null; } catch (e) { return null; } };

  /* ---------- 六、規則：每一條都寫明依據 ---------- */
  const SPECIAL = /修改?章程|修章|變更章程|改章程|章程修正|除名|罷免|處分財產|賣(?:掉)?(?:土地|房子|會館|不動產)|解散/;
  const NAMEQ = /(?:理事|監事|理監事).{0,6}(?:從\d+人)?(?:增加|減少|改成|改為|調整|擴編|縮編).{0,4}\d+人|(?:理事|監事|理監事)(?:的)?名額.{0,6}(?:增加|減少|改|調整)/;   /* 改理事、監事的名額就是修改章程（名額是章程應載明的事項，人民團體法第12條） */
  const ASKT = /什麼時候|何時|哪1?天|幾號|幾月|最晚|最慢|最遲|期限|多久|(?<![這那前過])幾天|到期|截止/;
  const RULES = [
    /* 來不及15日前通知 */
    { id: 'lateNotice', test: (a, c) => c.asmPlan && !c.asmPlan.month && (c.todayGiven || c.sent || /來不及|趕不上|不到15|不滿15|太趕/.test(c.t)) && gap((c.sent ? c.sent.date : c.today), c.asmPlan.date) < 15 && gap((c.sent ? c.sent.date : c.today), c.asmPlan.date) >= 0 && /來不及|來得及|趕不上|怎麼辦|可以嗎|有效|延期|改期|順延|延後|可以延|照開|還能開/.test(a),
      make(c, a, f) { const Dm = c.asmPlan.date, T = c.sent ? c.sent.date : c.today, left = gap(T, Dm), el = c.elect;
        return ans(`大會 ${f(Dm)}、${f(T)} 才通知：只隔 ${left} 天，不到15日，最快 ${f(addD(T, 15))} 才能開`, ['來不及，這個日期不能照開。',
          `會員大會要在15日前通知各會員（人民團體法第26條第1項）；${f(T)} 寄出通知，最快要 ${f(addD(T, 15))} 才能開，${f(Dm)} 只隔 ${left} 天。`,
          `只有因緊急事故召集的臨時會議，才可以在開會前一日送達通知（同條但書），${el ? '定期的改選' : '一般的定期大會'}不算。`, '可以這樣處理：',
          `1. 把大會改到 ${f(addD(T, 15))} 或更晚，重新發通知，並報請縣府派員列席（同條第2項）。`,
          el ? '2. 改期以後如果超過任期屆滿日，要在屆滿前向縣府申請延長改選，延長不得超過三個月（人民團體選舉罷免辦法第21條）。' : '2. 已經報給縣府的會期，也要一併更新。',
          '硬照原日期開，召集程序不合規定，縣府可以警告、撤銷決議（人民團體法第58條）。'], el ? [P(26), E(21), P(58)] : [P(26), P(58)], el ? A_ELECT : A_ASM); } },
    /* 會已經開完，才發現通知寄得太晚 */
    { id: 'lateNoticeDone', test: (a, c) => c.asmDone && !c.asmDone.month && c.sent && gap(c.sent.date, c.asmDone.date) < 15 && gap(c.sent.date, c.asmDone.date) >= 0 && /有效|無效|算數|效力|重開|怎麼辦|可以嗎|有關係|會怎樣|補救/.test(a),
      make(c, a, f) { const Dm = c.asmDone.date, T = c.sent.date, left = gap(T, Dm), ex = LOOK ? LOOK('開會通知太晚寄了怎麼辦') : null; if (!ex || !ex.summary) return null;
        return ans(`大會 ${f(Dm)} 開、${f(T)} 才寄通知：只隔 ${left} 天，不到15日，召集程序不符規定`, [`${f(T)} 寄通知、${f(Dm)} 開會，中間只隔 ${left} 天；會員大會要在15日前通知各會員（人民團體法第26條第1項），照規定最晚 ${f(addD(Dm, -15))} 就要寄出。`,
          '只有因緊急事故召集的臨時會議，才可以在開會前一日送達通知（同條但書）。', '後果和補救：', String(ex.summary).replace(/^開會一定要依規定時間通知[^\n]*\n+/, '')], ex.statutes && ex.statutes.length ? ex.statutes : [P(26), P(58)], A_ASM); } },
    /* 停權的會員算不算應出席人數：兩種算法都算給民眾看，算不算依站內核對過的那一則 */
    { id: 'suspended', test: (a, c) => c.members != null && c.n.suspended != null && c.n.suspended < c.members && /停權/.test(c.t) && /幾個?人出席|出席.{0,4}幾|要多少人|幾個?人才能開|過半|出席人數|可以開|能開|算不算/.test(a),
      make(c, a, f) { const N = c.members, K = c.n.suspended, ex = LOOK ? LOOK('停權的會員算不算應出席人數') : null; if (!ex || !ex.summary) return null;
        return ans(`會員 ${N} 人、其中 ${K} 人停權：停權的人列入應出席人數時要 ${half(N)} 人出席，不列入時要 ${half(N - K)} 人`, [`兩種算法：停權的 ${K} 人列入應出席人數，會員 ${N} 人的過半數是 ${half(N)} 人；不列入，${N - K} 人的過半數是 ${half(N - K)} 人（人民團體法第27條）。`, '要用哪一種：', String(ex.summary)], ex.statutes && ex.statutes.length ? ex.statutes : [P(27), G(10)], A_ASM); } },
    /* 出席人數夠不夠：親自和委託分開講的，先加起來 */
    { id: 'asmQuorum', test: (a, c) => c.body === 'asm' && c.members != null && c.attend != null && (c.proxy != null || /應出席|會員代表大會/.test(c.t)) && /可以開|能開|開得成|能不能開|可不可以開|成會|算數|夠不夠|人數夠|可以等|還能開|有效|(?:可以|能|可不可以|能不能)(?:改)?選(?:舉|理事|監事|理監事)?[嗎呢]?$/.test(a.replace(/[?？]/g, '')),
      make(c, a, f) { const N = c.members, A = c.attend, need = half(N), ok = A >= need, both = c.proxy != null && !c.n.incl, px = both ? Math.min(c.proxy, c.self) : 0;
        return ans(`會員 ${N} 人、出席 ${A} 人${both ? `（親自 ${c.self}＋委託 ${px}）` : c.proxy != null && c.n.incl ? `（其中委託 ${c.proxy} 人）` : ''}：${ok ? '已過半數，大會可以開' : '沒有過半數，大會不能開'}`, [ok ? '可以開。' : '不能開。',
          `會員（會員代表）大會要有會員過半數出席（人民團體法第27條）；會員 ${N} 人的過半數是 ${need} 人。`,
          both ? `親自出席 ${c.self} 人，加上書面委託出席 ${px} 人，一共 ${A} 人，${ok ? '已經達到' : '還差 ' + (need - A) + ' 人'}。` : `出席 ${A} 人，${ok ? '已經達到' : '還差 ' + (need - A) + ' 人'}。`,
          c.capped ? `要注意：每位會員只能代理一人（人民團體法第42條），到場 ${c.self} 人最多只能帶 ${c.self} 張委託書，${c.proxy} 張裡只能算 ${c.self} 張。` : both ? '委託出席算在出席人數裡，但每位會員只能代理一人（人民團體法第42條）；出席人數以簽到或報到的人數計算（人民團體會務輔導辦法第16條）。' : '',
          ok ? '' : `出席人數以簽到或報到的人數計算（人民團體會務輔導辦法第16條第1項）：要等到簽到人數達到 ${need} 人才可以宣布開會，法規沒有規定可以等多久。`,
          ok ? '' : '等不到就只能流會：人數不足不能作成決議，請另訂日期重新召集，一樣要在15日前通知會員（人民團體法第26條）。',
          c.elect ? `理事、監事的選舉要在同一個地點、用集會的方式辦（人民團體選舉罷免辦法第3條），也就是在這場大會裡選；大會${ok ? '開得成，當天就可以選' : '開不成，當天就不能選'}。` : ''], (ok ? [P(27), P(42), G(16)] : [P(27), G(16), P(26)]).concat(c.elect ? [E(3)] : []), A_ASM); } },
    /* 修章、除名、罷免、處分財產、解散：出席三分之二以上 */
    { id: 'specialVote', test: (a, c) => c.body === 'asm' && !/連署|簽署|提議|提案|發起/.test(a) && (SPECIAL.test(a) || (/幾票|多少票|幾個?人(?:同意|贊成)|多少人(?:同意|贊成)|才通過|才算通過/.test(a) && (SPECIAL.test(c.t) || NAMEQ.test(c.t)))) && /幾個?人|幾票|多少(?:人|票)|要多少|門檻|幾位|可以表決|能表決|可以通過|才通過|才算通過/.test(a) && (c.attend != null || c.members != null),
      make(c, a0, f) { const a = SPECIAL.test(a0) ? a0 : NAMEQ.test(c.t) && !SPECIAL.test(c.t) ? '修改章程' : c.t; const what = /解散/.test(a) ? '解散' : /除名/.test(a) ? '會員除名' : /罷免/.test(a) ? '罷免理事、監事' : /處分財產|賣/.test(a) ? '處分財產' : '修改章程', N = c.members, A = c.attend;
        const legal = what === '修改章程' ? '已辦法人登記的協會，變更章程另有民法第53條的門檻（全體會員過半數出席、出席四分之三以上同意，或全體會員三分之二以上書面同意），並且要得主管機關許可；兩邊都要符合，請先洽承辦人員確認。' : what === '解散' ? '已辦法人登記的協會，解散另依民法第57條，要全體會員三分之二以上可決；章程訂得更高的照章程。' : '';
        const st = what === '修改章程' ? [P(27), CV(53)] : what === '解散' ? [P(27), CV(57)] : [P(27)];
        if (A != null) { if (N != null && what === '修改章程') { const b = base(`會員${N}人出席${A}人，修改章程要幾票才通過`, c); if (b) return b; }
          const need = twoThirds(A), short = N != null && A < half(N);
          return ans(`出席 ${A} 人：${what}至少要 ${need} 人同意（出席人數三分之二以上）`, [short ? `先要成會：會員 ${N} 人的過半數是 ${half(N)} 人，出席 ${A} 人還不夠，不能表決。` : '',
            `${what}要有出席人數三分之二以上同意（人民團體法第27條但書）。`, `出席 ${A} 人的三分之二${share(A, 2, 3, '人')}，所以至少要 ${need} 人同意。`, '分母是出席人數（含委託出席），不是會員總數。', legal], st, A_ASM); }
        const h = half(N);
        return ans(`會員 ${N} 人：先要 ${h} 人以上出席，${what}要出席人數三分之二以上同意`, ['分兩步算（人民團體法第27條）：', `1. 先成會：會員 ${N} 人，要 ${h} 人以上出席（過半數）。`,
          `2. 再表決：${what}要出席人數三分之二以上同意。剛好 ${h} 人出席，要 ${twoThirds(h)} 人同意；${N} 人全部出席，要 ${twoThirds(N)} 人同意。`, '分母是「出席人數」（含委託出席），不是會員總數。', legal], st, A_ASM); } },
    /* 一張票可以圈幾個 */
    { id: 'ballot', test: (a, c) => (c.dirSeat != null || c.supSeat != null) && /(?:1張票|1個人|每人|每張|1票).{0,8}(?:圈|選|投)|可以圈幾|最多圈|圈選?幾|圈幾個|投幾票/.test(a),
      make(c, a, f) { const line = (k, who) => k === 1 ? `應選${who} 1 人：用無記名單記法，一張票只能圈 1 人。` : `應選${who} ${k} 人：一張票最多圈 ${k} 人；改用限制連記法時，最多圈 ${Math.floor(k / 2)} 人。`;
        const ks = [[c.dirSeat, '理事'], [c.supSeat, '監事']].filter(x => x[0] != null), k0 = ks[0];
        return ans(k0[0] === 1 ? `應選${k0[1]} 1 人：一張票圈 1 人` : `應選${k0[1]} ${k0[0]} 人：一張票最多圈 ${k0[0]} 人；用限制連記法時最多圈 ${Math.floor(k0[0] / 2)} 人`, [
          '選一名用無記名單記法，選兩名以上用無記名連記法（人民團體選舉罷免辦法第4條第1項）；圈選的人數超過應選名額或連記額數，就是無效票（同辦法第10條第2款）。', ...ks.map(x => line(x[0], x[1])),
          '限制連記法要在集會選舉時，經出席人數三分之一以上同意才能採用；限制連記的額數是應選名額的二分之一以內（第4條）。', '同一張票上同一個人寫兩次以上，只算一票（第11條）。'], [E(4), E(10), E(11)], A_ELECT); } },
    /* 會前的理事會最晚什麼時候開 */
    { id: 'boardBefore', test: (a, c) => (c.asmPlan || c.foundPlan) && !(c.asmPlan || c.foundPlan).month && /理事會|理監事/.test(a) && !/第1次理|新理事|選理事長|收支|報告|報表|決算|預算|財報|紀錄/.test(a) && !c.boardPlan && /什麼時候|何時|最晚|最慢|最遲|哪1?天|幾天前|之前|以前/.test(a) && /開|召開|舉行/.test(a),
      make(c, a, f) { const Dm = (c.asmPlan || c.foundPlan).date, el = c.elect, L = addD(Dm, -15);
        return ans(`大會 ${f(Dm)}：會前的理事會最晚 ${f(L)} 以前開完`, [`要在 ${f(L)} 以前開完，建議再提早幾天。`, '原因有兩個：',
          `1. 理事會要在大會15日前審定出席會員的資格、造具名冊（人民團體會務輔導辦法第10條第2項${el ? '；辦選舉時同樣依人民團體選舉罷免辦法第5條' : ''}）。`,
          '2. 開會通知也要在大會15日前寄給每一位會員，通知上要有議程（人民團體法第26條、同辦法第10條第3項），所以議程和要提大會的報表，要先經理事會通過。',
          `從 ${f(Dm)} 往前推15天是 ${f(L)}。`, `理事會本身要在7日前通知各理事（同辦法第11條第1項）：理事會如果就排在 ${f(L)} 當天，理事會的開會通知最晚 ${f(addD(L, -7))} 要發。`], el ? [G(10), G(11), P(26), E(5)] : [G(10), G(11), P(26)], el ? A_ELECT : A_ASM); } },
    /* 上次理事會開了，下次最晚什麼時候 */
    { id: 'boardNext', test: (a, c) => c.boardLast && !c.boardLast.month && /(?:下次|下1次|下回|再開|接下來).{0,10}(?:最晚|最慢|最遲|什麼時候|何時|哪1?天|期限)|(?:最晚|最慢|最遲|什麼時候|何時|哪1?天).{0,8}(?:要|該|得)?(?:再開|開下|開第2次)/.test(a),
      make(c, a, f) { const B = c.boardLast.date, N6 = addM(B, 6), over = c.today > N6;
        return ans(`上次理事會 ${f(B)} 開：下一次最晚 ${f(N6)} 以前（社會團體每6個月至少1次）`, ['一般協會（社會團體）的理事會、監事會，每六個月至少要開一次（人民團體法第43條）。',
          `上次是 ${f(B)} 開的，往後算六個月是 ${f(N6)}，下一次請排在這一天以前。`, over ? `今天已經超過這一天，請儘快開會。` : '', (m3 => m3 && +m3[1] < 6 ? `您說每${m3[1]}個月開一次：章程這樣訂的話，要照章程，下一次是 ${f(addM(B, +m3[1]))} 以前${c.today > addM(B, +m3[1]) ? '，今天已經超過了，請儘快開會' : ''}。` : '章程訂得更密的（例如每三個月一次），照章程。')(c.t.match(/每(\d+)個月/)), '開會要在7日前把會議種類、時間、地點和議程通知各理事（人民團體會務輔導辦法第11條第1項）。'], [P(43), G(11)], A_BOARD); } },
    /* 收到公文，N 天內：期限是哪一天 */
    { id: 'deadlineN', test: (a, c) => c.received && !c.received.month && c.n.daysN && /期限|最晚|到期|截止|哪1?天|幾號|什麼時候|何時/.test(a),
      make(c, a, f) { const R = c.received.date, N = c.n.daysN, L = addD(R, N), el = c.elect;
        return ans(`${f(R)} 收到、${N} 天內：期限算到 ${f(L)}`, [`從 ${f(R)} 的隔天起算，第 ${N} 天是 ${f(L)}。`, '以日計算的期間，開始的那一天不算（行政程序法第48條第2項）；期限從發文日還是送達日起算，以公文上寫的為準。',
          `保險的做法是把收到當天也算進去，在 ${f(addD(L, -1))} 以前辦好並回文。`, f.rest(L),
          el ? `改選要開會員大會，大會15日前要通知會員（人民團體法第26條），所以最晚 ${f(addD(L, -15))} 以前要寄出開會通知；來不及的話，請在期限以前先打電話，並用公文向承辦人員說明原因和預計完成的日期。` : ''], el ? [AP(48), P(26)] : [AP(48)], el ? A_ELECT : A_DATE); } },
    /* 理事出缺：還能不能開會、要不要補選 */
    { id: 'dirVacancy', test: (a, c) => c.dir != null && c.dirNow != null && c.dirNow < c.dir && c.dirNow > 0 && /開.{0,3}(?:理事會|會)|理事會|還能開|可以開|能開|還夠|夠不夠|補選|遞補|怎麼補|要不要補|要補|缺額/.test(a),
      make(c, a, f) { return vacancy('理事', c.dir, c.dirNow, c, a); } },
    /* 監事出缺：算法和理事一樣（人民團體法第29條第2項、選舉罷免辦法第17條都是理事、監事一起規定） */
    { id: 'supVacancy', test: (a, c) => c.sup != null && c.supNow != null && c.supNow < c.sup && c.supNow > 0 && /開.{0,3}(?:監事會|會)|監事會|還能開|可以開|能開|還夠|夠不夠|補選|遞補|怎麼補|要不要補|要補|缺額/.test(a),
      make(c, a, f) { return vacancy('監事', c.sup, c.supNow, c, a); } },
    /* 想延到某個月再改選 */
    { id: 'extend', test: (a, c) => c.termEnd && /延|晚1?點|緩|拖/.test(a) && /可以|能|行嗎|嗎/.test(a) && c.elect,
      make(c, a, f) { const Ed = c.termEnd.date, L = addM(Ed, 3), X = c.moveTo, xs = X ? f.h(X) : '', ok = X ? (X.to || X.date) <= L : null, part = X && X.from && X.from <= L && X.to > L;
        return ans(!X ? `任期到 ${f(Ed)}：確有困難可以申請延長改選，最多延到 ${f(L)}` : ok ? `任期到 ${f(Ed)}：最多可以申請延到 ${f(L)}，${xs}在範圍內，但要先經縣府核准` : part ? `任期到 ${f(Ed)}：最多只能申請延到 ${f(L)}，${xs}要在這一天以前辦完` : `任期到 ${f(Ed)}：最多只能申請延到 ${f(L)}，${xs}超過了`, [
          '理事、監事要在任期屆滿前一個月內辦理改選；確實有困難時，可以申請主管機關核准延長，延長的期限不得超過三個月（人民團體選舉罷免辦法第21條第1項）。', `任期到 ${f(Ed)} 屆滿，往後三個月是 ${f(L)}。`,
          !X ? '' : ok ? `想延到 ${xs}，在三個月以內。` : part ? `想延到 ${xs}，要在 ${f(L)} 以前辦完才在三個月以內。` : `想延到 ${xs}，已經超過三個月的上限，不能這樣延；請在 ${f(L)} 以前完成改選。`,
          '延長不是協會自己決定就可以：要在任期屆滿以前，向主管機關屏東縣政府（社會處）提出申請、說明原因，經核准才算。縣府總機 08-7320415。',
          c.today > Ed ? `今天已經過了 ${f(Ed)}：請馬上打電話向承辦人員說明，並儘快召開會員大會改選。` : ''], [E(21)], A_ELECT); } },
    /* 流會以後，第二次什麼時候開 */
    { id: 'reopen', test: (a, c) => c.failed && !c.failed.month && /(?:第2次|下1?次|再開|重開|重新).{0,12}(?:什麼時候|何時|多久|最快|最晚|幾天|哪1?天)|(?:什麼時候|何時|多久|最快).{0,8}(?:再開|重開|重新|開第2次)/.test(a),
      make(c, a, f) { const F = c.failed.date;
        return ans(`大會 ${f(F)} 流會：法規沒有規定幾天內要再開，重新通知後最快 ${f(addD(F, 15))}`, ['法規沒有規定流會以後要在幾天內再開；但定期的會員大會每年要開一次（人民團體法第25條），請儘快另訂日期。',
          `重新召集一樣要在15日前通知會員，並報請縣府派員列席（人民團體法第26條）：就算 ${f(F)} 當天就寄通知，最快也要 ${f(addD(F, 15))} 才能開。`,
          '出席人數一樣要過半數，條文沒有「第二次召集可以降低出席人數」的規定（人民團體法第27條）。', '理事長連續三次以上召集都開不成，縣府可以指定理事一人召集（人民團體會務輔導辦法第14條第1款、人民團體法第32條）。'], [P(25), P(26), P(27), G(14)], A_ASM); } },
    /* 大會開完超過30日，紀錄還沒送 */
    { id: 'minutesLate', test: (a, c) => c.asmDone && /紀錄/.test(c.t) && /還沒|沒有?送|沒報|忘了|忘記|未送|未報/.test(c.t) && c.today > addD(c.asmDone.to || c.asmDone.date, 30) && /補送|補報|現在送|還可以|可以嗎|來得及|會被罰|會怎樣|怎麼辦|有關係/.test(a),
      make(c, a, f) { const h = c.asmDone, due = addD(h.to || h.date, 30), n = gap(due, c.today);
        return ans(`大會 ${f.h(h)} 開完、紀錄還沒送：30日的期限已經過了，請儘快補送`, ['可以補送，而且要儘快。', '會員（會員代表）大會的會議紀錄，要在閉會後30日內報請主管機關備查（人民團體會務輔導辦法第12條第2項）。',
          `大會 ${f.h(h)} 開完，期限最晚到 ${f(due)}，${h.month ? '現在已經超過了' : '到今天已經超過 ' + n + ' 天'}。`,
          '這一條只訂了期限，沒有寫逾期的後果。人民團體法的罰鍰，只規定在經主管機關通知限期解散、到期還不解散的情形（第60條），沒有針對逾期報送會議紀錄訂罰鍰。',
          '沒有如期報，會議的決議不會因此就無效；主管機關可以要求協會補報（內政部68年台內社字第43307號函）。',
          '團體有違反法令、章程的情事時，主管機關可以警告並限期改善（人民團體法第58條）；實際上會怎麼處理由縣府決定，本站不敢替縣府說。',
          '建議現在就補送，並先打縣府總機 08-7320415 請總機轉接社會處承辦人員，說明開會日期和遲送的原因；有改選或修改章程的，要報核備的資料也一起補（人民團體法第54條）。'], [G(12), P(60), P(58), P(54), { title: '內政部68年台內社字第43307號函（理事長未報會議紀錄）', source: 'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=220302' }], A_ASM); } },
    /* 成立大會的期限：從許可籌組那天算，不是從籌備會算 */
    { id: 'foundLimit', test: (a, c) => /成立大會.{0,12}(?:最晚|最慢|最遲|什麼時候|何時|期限|多久|幾個月)/.test(a) && /籌備會/.test(c.t) && !c.dates.some(h => h.role === 'permitted'),
      make(c, a, f) { return ans('成立大會的期限：從縣府許可籌組那天起算6個月內，不是從籌備會的日期算', ['成立大會的期限不是從籌備會的日期算。', '人民團體經許可設立後，超過六個月沒有成立的，主管機關會廢止許可；報經主管機關核准可以延長，延長以三個月為限（人民團體法第55條）。',
        '所以要看的是縣府「許可籌組」那份公文的日期：從那一天起算六個月內，要開完成立大會。', '把許可的日期告訴小屏（例如「許可籌組是6月1日，最晚什麼時候要成立」），可以幫您算到哪一天。',
        '籌備會要開幾次，法規沒有規定；每一次籌備會和成立大會都要通知主管機關，主管機關可以派員列席（人民團體法第9條第2項）。'], [P(55), P(9)], [{ label: '看成立協會的流程', view: 'biz', sub: 'social' }, CONTACT]); } },
    /* 改選後多久要報縣府 */
    { id: 'afterReport', test: (a, c) => c.elect && /(?:選完|改選(?:完|後|之後)|當選(?:後|之後)|選出(?:來)?(?:後|之後)).{0,10}(?:多久|幾天|什麼時候|何時|期限)|(?:多久|幾天內?|什麼時候|何時|期限).{0,6}(?:要)?(?:報|送)(?:給)?(?:縣府|縣政府|主管機關|社會處)|^(?:那)?(?:還)?(?:要不要|需不需要|需要|要)(?:再)?報(?:給)?(?:縣府|縣政府|主管機關)嗎?$/.test(a) && !/紀錄|交接|移交/.test(a),
      make(c, a, f) { const h = c.asmPlan || c.asmDone, Dm = h && !h.month ? h.date : null;
        return ans(Dm ? `改選後報縣府：大會紀錄最晚 ${f(addD(Dm, 30))}；理監事名冊、負責人異動也是30日內` : '改選後報縣府：大會紀錄閉會後30日內；理監事名冊、負責人異動也是30日內', ['選完以後有兩件要報縣府，期限都是30日：',
          '1. 大會的會議紀錄：閉會後30日內報請備查（人民團體會務輔導辦法第12條第2項）。' + (Dm ? `大會 ${f(Dm)} 開，從隔天起算第30天是 ${f(addD(Dm, 30))}。` : ''),
          '2. 新的選任職員簡歷冊（理監事名冊）和負責人名冊：有異動要在30日內報請核備（人民團體法第54條）。理事長是在大會之後的第一次理事會選出來的，選出後30日內報。',
          Dm ? `兩件可以一起送；最保險是 ${f(addD(Dm, 29))} 以前。${f.rest(addD(Dm, 30))}` : '兩件可以一起送，越早越好。'], [G(12), P(54)], A_ELECT); } },
    /* 理事長出缺：剩下的任期不到六個月才可以找人代理，否則要在一個月內補選 */
    { id: 'chairTerm', test: (a, c) => c.vacancy && !c.vacancy.month && c.termEnd && (!c.termEnd.month || c.termEnd.month === '底') && c.termEnd.date > c.vacancy.date && /理事長/.test(c.t) && !/常務理事.{0,6}(?:辭|過世|出缺)|副理事長/.test(c.t) && /補選|代理|誰來|怎麼辦|怎麼處理|要不要選|重選|選新/.test(a),
      make(c, a, f) { const V = c.vacancy.date, Ed = c.termEnd.date, six = addD(addM(V, 6), -1), L = addD(addM(V, 1), -1), short = Ed < six, edge = Math.abs(gap(Ed, six)) <= 3, resign = /辭/.test(c.t);
        return ans(short ? `理事長 ${f(V)} 出缺、任期到 ${f(Ed)}：剩下不到六個月，可以在 ${f(L)} 前找人代理，也可以補選` : `理事長 ${f(V)} 出缺、任期到 ${f(Ed)}：剩下的任期還有六個月以上，要在 ${f(L)} 前補選，不能只找人代理`, [
          '理事長出缺，要自出缺之日起一個月內補選；只有所遺任期不足六個月的，才可以在同樣的一個月內，依章程規定或由常務理事互推一人代理，沒有設常務理事的由理事互推一人代理（人民團體選舉罷免辦法第17條第2項）。',
          `從 ${f(V)} 出缺到 ${f(Ed)} 任期屆滿，${short ? '不到六個月' : '還有六個月以上'}（滿六個月是 ${f(six)}）。`,
          short ? `所以兩種做法都可以：補選新的理事長，或是找人代理到任期屆滿；不管哪一種，都要在 ${f(L, { wd: true })} 以前辦好。` : `所以要補選：在 ${f(L, { wd: true })} 以前召開理事會選出新的理事長，不能只用代理撐到任期屆滿。`,
          short ? '代理的人選：章程有規定的照章程；章程沒寫的，由常務理事互推一人，沒有設常務理事的由理事互推一人。' : '',
          edge ? '剩下的任期剛好在六個月上下，怎麼起算如果有疑義，請先洽承辦人員確認。' : '',
          L < c.today ? `今天是 ${f(c.today)}，一個月的期限已經過了；請儘快召開理事會辦理，並向承辦人員說明原因。` : '',
          resign ? '辭職要用書面提出，經理事會決議准許才解任（同辦法第27條第1項、人民團體法第23條第2款），一個月的期限從解任那天起算；上面先用您說的日期來算。' : '',
          '補選或代理以後，負責人名冊有異動，要在30日內報縣府核備（人民團體法第54條）。'], resign ? [E(17), E(27), P(23), P(54)] : [E(17), P(54)], A_BOARD); } },
    /* 會員名冊什麼時候要審定 */
    { id: 'roster', test: (a, c) => (c.asmPlan || c.foundPlan) && !(c.asmPlan || c.foundPlan).month && /名冊/.test(a) && (ASKT.test(a) || /幾天前|多久(?:以)?前/.test(a)) && !/通知|給誰看|可以看|提供|外流/.test(a) && c.body !== 'sup',
      make(c, a, f) { const Dm = (c.asmPlan || c.foundPlan).date, L = addD(Dm, -15), late = L < c.today;
        return ans(`大會訂在 ${f(Dm)}：會員名冊最晚 ${f(L, { wd: true })} 前由理事會審定`, [
          '理事會要在召開會員（會員代表）大會15日前，審定應出席會員的資格，造具名冊，載明姓名、聯絡電話、地址和權利義務受限制的情形，提供會員閱覽（人民團體會務輔導辦法第10條第2項）。',
          c.elect ? '這次有選舉的，選舉人名冊也是同一個期限（人民團體選舉罷免辦法第5條）。' : '',
          `從 ${f(Dm)} 往前推15天是 ${f(L)}，那一天或更早就要開理事會審定。`,
          late ? `今天是 ${f(c.today)}，已經超過這個期限；請先洽承辦人員，看大會要不要改期。` : '開會通知也是同一天以前要寄出（同條第3項），所以通常在同一次理事會把名冊、大會日期和議程一起決定。',
          '出席大會的人，以理事會審定的名冊上的人為限（同條第4項）。'], c.elect ? [G(10), E(5)] : [G(10)], A_ASM); } },
    /* 移交什麼時候要完成 */
    { id: 'handover', test: (a, c) => !(c.elected && !c.elected.month) && /(?:移交|交接).{0,12}(?:什麼時候|何時|多久|幾天|期限|哪1?天|完成|辦完)|(?:多久|幾天)內?.{0,6}(?:移交|交接)/.test(a) && !/不肯|不願|不交|拒絕|不移交|賴/.test(c.t),
      make(c, a, f) { const h = c.asmPlan || c.asmDone, Dm = h && !h.month ? h.date : null;
        return ans('移交：新任理事長就任後15日內，會同監交人接收完畢', ['改選前，要把立案證書、圖記、未完成案件、檔案、財務和人事等資料造具清冊；下屆理事長就任後，連同立案證書和圖記移交給新任理事長和監交人，並在15日內由新任理事長會同監交人接收完畢（人民團體會務輔導辦法第18條第1項）。',
          '監交人由新任監事會召集人（常務監事）或新任監事互推一人擔任（同條第2項）。',
          Dm ? `以大會 ${f(Dm)} 來算：第一次理事會要在 ${f(addD(Dm, 7))} 到 ${f(addD(Dm, 14))} 之間開最保險（大會閉會第7日起至15日內，人民團體選舉罷免辦法第12條第1項），理事長在那次會議選出、就任，再往後15日內完成移交；照期限辦，最晚不會超過 ${f(addD(Dm, 30))}。` : '',
          '屆期沒有完成移交的，除依法處理外，可以報請主管機關把原發的立案證書註銷並重新發給，原備查的圖記失其效力（同條第1項）。'], Dm ? [G(18), E(12)] : [G(18)], A_ELECT); } }
  ];
  /* 接著問的幾種短句：句子裡沒有日期、人數也答得出來 */
  const BAREQ = /^(?:那)?(?:最晚|最慢|最遲|最早|最快)(?:是|要|可以|呢)?(?:哪1?天|什麼時候|幾號|何時|幾月幾號)?(?:開|辦|寄|送|報)?[呢嗎]?$/;
  const NEXTQ = /^(?:那|然後|請問)?(?:之後|接下來|接著|然後|再來|後續|下1步)(?:呢|我們|協會)?(?:還)?(?:要|該|應該|需要)?(?:做什麼|做哪些事?|做些什麼|怎麼辦|怎麼做|怎麼處理|辦什麼|辦哪些)?[呢嗎啊]?$/;
  const SOFT = [
    /* 章程改完多久內要報 */
    { id: 'amendReport', test: (a, c) => (/章程/.test(c.t) || NAMEQ.test(c.t)) && !/紀錄|立案|成立大會|改選完|選完/.test(a) && /(?:改完|改好|修改?(?:完|好|後|之後|以後)|修章後|通過(?:後|之後|以後)?|變更(?:後|之後)?).{0,8}(?:多久|幾天|什麼時候|何時|期限).{0,8}(?:報|送)|^(?:那)?(?:改完|修完|通過後)?(?:要)?(?:多久|幾天)內?(?:要)?(?:報|送)(?:給)?(?:縣府|縣政府|主管機關|核備|備查)?$/.test(a.replace(/[?？]/g, '')),
      make(c, a, f) { const h = c.asmDone || c.asmPlan, Dm = h && !h.month ? h.date : null, L = Dm ? addD(Dm, 30) : null, late = L && c.asmDone && L < c.today;
        return ans(L ? `章程修改後：30日內報縣府核備，大會 ${f(Dm)} 通過的話最晚 ${f(L)}` : '章程修改後：30日內報縣府核備', ['章程有異動，要在30日內報請主管機關核備（人民團體法第54條）。',
        L ? `章程是會員（會員代表）大會通過修改的；以大會 ${f(Dm)} 通過來算，第30天是 ${f(L)}。${late ? '今天已經超過這個期限，請儘快補報，並向承辦人員說明原因。' : f.rest(L)}` : '章程是會員（會員代表）大會通過修改的，建議從大會通過那一天起算。',
        '大會的會議紀錄也要在閉會後30日內報請備查（人民團體會務輔導辦法第12條第2項），兩件可以一起送。',
        '報核備要附哪些文件，請先洽承辦人員：縣府總機 08-7320415。'], [P(54), G(12)], A_ASM); } },
    /* 解散案表決之後 */
    { id: 'afterVote', test: (a, c) => NEXTQ.test(a.replace(/[?？。!！]/g, '')) && c.body === 'asm' && c.attend != null && c.n.agree != null && c.n.agree <= c.attend && /解散/.test(c.t),
      make(c, a, f) { const pass = c.n.agree >= twoThirds(c.attend) && (c.members == null || c.attend >= half(c.members));
        if (pass) { let x = null; try { x = LOOK && LOOK('解散之後理事長要做什麼'); } catch (e) { x = null; } return x && x.title ? Object.assign({}, x, { reasoned: true, guarded: true, pin: true }) : null; }
        return ans('解散案沒有通過：協會不解散，會務照常', ['照上面算的，同意票沒有達到法定的門檻，解散的決議不成立（人民團體法第27條）。', '決議沒有成立，協會就不解散：理事會、監事會和會務照常運作，也不用辦清算。',
          '想知道解散通過以後要辦哪些事，可以再問「解散之後理事長要做什麼」。'], [P(27)], A_ASM); } },
    /* 流會以後要隔幾天才能再開 */
    { id: 'reopenGap', test: (a, c) => (/流會|人數不夠|人數不足|沒有?過半|開不成|沒開成|還是不夠|不到1半|未過半/.test(c.t) || (c.body === 'asm' && c.members != null && c.attend != null && c.attend < half(c.members))) && !(c.failed && !c.failed.month) && /(?:隔|等|過)(?:多久|幾天).{0,8}(?:再開|重開|再召開|重新|開第2次)|(?:多久|幾天)(?:後|以後|之後)?.{0,6}(?:可以|才能|能)?(?:再開|重開|再召開|重新召開)|(?:再開|重開|第2次).{0,8}(?:要隔|隔幾天|隔多久|等多久|等幾天)|(?:下次|下1次|下回).{0,4}(?:什麼時候|何時|哪1?天|多久).{0,4}(?:可以)?(?:再)?(?:開|召開)|(?:什麼時候|何時).{0,6}(?:可以|才能|能)?(?:再開|重開|再召開)/.test(a),
      make(c, a, f) { const board = /理事會|監事會|理監事/.test(c.t) && !/大會/.test(c.t), N = board ? 7 : 15, E1 = addD(c.today, N);
        return ans(`流會後再開：法規沒有規定要隔幾天，但要重新通知，今天寄的話最快 ${f(E1)} 以後`, ['法規沒有規定流會以後要隔幾天才能再開。',
          board ? '但重新召集要重新通知：理事會、監事會要在7日前，把會議種類、時間、地點和議程通知各應出席人員（人民團體會務輔導辦法第11條第1項）。' : '但重新召集要重新通知：會員（會員代表）大會要在15日前通知各會員，並報請主管機關派員列席（人民團體法第26條）。',
          `所以最快的排法：今天（${f(c.today)}）就寄通知的話，${board ? '會議' : '大會'}最快排在 ${f(E1, { wd: true })} 以後。`,
          board ? '重新召集的會議，一樣要理事（監事）過半數出席（人民團體法第29條第2項）。' : '重新召集的大會，一樣要會員過半數出席，條文沒有第二次可以降低人數的規定（人民團體法第27條）。'], board ? [G(11), P(29)] : [P(26), P(27)], board ? A_BOARD : A_ASM); } },
    /* 「116年的預算什麼時候要通過，115年的決算什麼時候要送」：照年度把日期算出來 */
    { id: 'budgetYear', test: (a, c) => /預算|決算/.test(a) && /什麼時候|何時|多久|期限|幾月|最晚|最慢|哪1?天/.test(a) && /\d{2,3}年(?:度)?(?:的)?(?:預算|決算)/.test(c.t) && !/補助|活動|計畫書|經費概算|追加|超支|沒送|忘了|逾期/.test(c.t),
      make(c, a, f) { const yb = (c.t.match(/(\d{2,3})年(?:度)?(?:的)?預算/) || [])[1], ys = (c.t.match(/(\d{2,3})年(?:度)?(?:的)?決算/) || [])[1], Y = x => (+x > 1911 ? +x - 1911 : +x);
        const B = yb ? Y(yb) : null, S = ys ? Y(ys) : null, head = [B != null ? `${B}年度預算：${B}年1月1日以前由理事會編好` : '', S != null ? `${S}年度決算：${S + 1}年3月31日以前由理事會編好` : ''].filter(Boolean).join('；');
        return ans(head + '；都要提大會通過後報縣府備查', ['社會團體的會計年度以曆年為準，從1月1日到12月31日（社會團體財務處理辦法第10條）。',
          '預算和決算的期限寫在同一條（同辦法第11條）：會計年度開始前，由理事會編造年度工作計畫和收支預算表；會計年度終了後三個月內，由理事會編造上年度的工作報告和會計報告；兩樣連同起來，提經會員（會員代表）大會通過後，報請主管機關備查。',
          B != null ? `${B}年度的預算：${B}年1月1日年度開始，所以理事會要在 ${B - 1}年12月31日 以前編好。` : '', S != null ? `${S}年度的決算：${S}年12月31日年度終了，三個月內就是 ${S + 1}年3月31日 以前，理事會要編好。` : '',
          '條文訂的是理事會編造的期限，沒有另外訂大會通過的日期；預算要和上年度的決算一起提大會，所以通常排在決算編好以後的那一次大會。',
          '因故不能如期開大會的，可以先經理事會和監事會（或理監事聯席會議）通過，事後提報大會追認，再報請備查（同條）。'], [FB(10), FB(11)], A_ASM); } },
    /* 監事會召集人（常務監事）出缺 */
    { id: 'supChair', test: (a, c) => /監事會召集人|召集人|常務監事/.test(c.t) && /監事/.test(c.t) && /(?:召集人|常務監事).{0,8}(?:過世|去世|往生|辭職|請辭|出缺|不做了|解任|被罷免)/.test(c.t) && /怎麼辦|怎麼處理|接下來|補選|選新|多久|幾天|誰來召集|誰召集|還能開|可以開/.test(a),
      make(c, a, f) { let x = null; try { x = LOOK && LOOK('監事會召集人辭職了，監事會還能開嗎，要補選嗎'); } catch (e) { x = null; } if (!x || !x.title) return null;
        const alt = c.n.alt, seat = c.sup != null || alt != null || /候補/.test(c.t);
        return Object.assign({}, x, { title: seat ? String(x.title).replace('召集人辭職：', '召集人出缺：') : x.title, summary: seat ? (S => { const add = '出缺的召集人同時也是監事：監事的缺額先由候補監事依次遞補，遞補後不到章程名額三分之二才要補選監事（人民團體選舉罷免辦法第17條第1項）' + (c.sup != null && alt != null ? `；監事 ${c.sup} 人出缺 1 人、候補 ${alt} 人，遞補後 ${Math.min(c.sup, c.sup - 1 + alt)} 人。` : '。'), i = S.indexOf('\n其他細節請洽'); return i > 0 ? S.slice(0, i) + '\n' + add + S.slice(i) : S + '\n' + add; })(String(x.summary || '')) : x.summary, reasoned: true, guarded: true, pin: true }); } },
    /* 交接要交哪些東西 */
    { id: 'handoverWhat', test: (a, c) => /理事長|交接|移交/.test(c.t) && /(?:移交|交接|交出|點交)(?:給.{0,6})?(?:要交)?(?:什麼(?!時候)|哪些|那些|些什麼|哪幾樣)(?:東西|資料|文件)?|(?:移交|交接)(?:的)?(?:項目|清冊|內容)|(?:舊|前任|上1?屆|上1?任|卸任|原任|原來的)(?:的)?理事長.{0,6}(?:要|該|應該|需要|得)交(?:給.{0,6})?(?:什麼(?!時候)|哪些|那些|些什麼)/.test(a) && !/什麼時候|何時|多久|幾天|期限/.test(a) && !/不肯|不願|不交|拒絕|不移交|賴/.test(c.t),
      make(c, a, f) { let x = null; try { x = LOOK && LOOK('理事長交接要移交哪些東西'); } catch (e) { x = null; } if (!x || !x.title) return null;
        const E0 = c.elected && !c.elected.month ? c.elected.date : null; if (!E0) return Object.assign({}, x, { reasoned: true, guarded: true, pin: true });
        const L = addD(E0, 15);
        return Object.assign({}, x, { title: `新理事長 ${f(E0)} 就任：最晚 ${f(L)} 前接收完畢；要移交立案證書、圖記、檔案、財務和人事資料`, summary: `以 ${f(E0)} 就任來算，15日內就是 ${f(L, { wd: true })} 以前，要由新任理事長會同監交人接收完畢（人民團體會務輔導辦法第18條第1項）。\n` + String(x.summary || ''), reasoned: true, guarded: true }); } },
    /* 連任過的理事長，這次還能不能選理事、當常務理事 */
    { id: 'exChair', test: (a, c) => /理事長.{0,14}(?:連任|做滿|當滿|做了?2(?:屆|任)|當了?2(?:屆|任)|滿2(?:屆|任)|2(?:屆|任))/.test(c.t) && /(?:可以|能|還能|還可以|可不可以|能不能)(?:再|改|回去|繼續)?(?:當|做|選|擔任|改當|轉任|回任|參選).{0,3}(?:常務理事|常務監事|理事(?!長)|監事)/.test(a) && !/配偶|太太|先生|兒子|女兒|家人|親屬/.test(c.t),
      make(c, a, f) { return ans('連任過一次的理事長：這次不能再選理事長，但可以選理事、當常務理事', ['可以。',
        '法規限制的只有理事長這個職位：理事長的連任以一次為限；理事、監事除了法律另有規定或章程另有限制以外，連選可以連任（人民團體法第20條）。',
        '所以已經連任過一次的理事長，這次不能再被選為理事長；只要還是會員，仍然可以被選為理事或監事。',
        '常務理事是由理事互選出來的（人民團體法第17條），條文沒有限制卸任的理事長不能當常務理事。',
        '章程如果訂得更嚴格，依章程辦理。'], [P(20), P(17)], A_ELECT); } }
  ];
  /* 原本的試算已經會算的題型：只要把日期、人數補齊，交給它 */
  const HAND = [
    { id: 'boardNotice', test: (a, c) => c.boardPlan && !c.boardPlan.month && !c.asmPlan && !c.foundPlan && /通知/.test(a) && (ASKT.test(a) || /幾天前/.test(a)) && !/沒收到|沒有收到|漏寄|有效|無效/.test(a) && !/來得及|今天|才(?:寄|發)|太晚|趕不/.test(c.t), q: (c, f) => `理事會${f.q(c.boardPlan)}開，通知最晚哪天要寄` },
    { id: 'notice', test: (a, c) => (c.asmPlan || c.foundPlan) && !(c.asmPlan || c.foundPlan).month && /通知/.test(a) && (ASKT.test(a) || /幾天前|來得及/.test(a)), q: (c, f) => `${f.q(c.asmPlan || c.foundPlan)}開會員大會，通知最晚哪天寄` },
    { id: 'minutes', test: (a, c) => (c.asmDone || c.asmPlan) && !(c.asmDone || c.asmPlan).month && /紀錄/.test(a) && ASKT.test(a), q: (c, f) => `大會${f.q(c.asmDone || c.asmPlan)}開完，會議紀錄最晚哪天要報縣府` },
    { id: 'electWin', test: (a, c) => c.termEnd && !c.termEnd.month && /改選|選舉|換屆|開會員大會|開大會|大會.{0,10}(?:哪1?天|什麼時候|何時|最早|最晚|最慢|幾號).{0,4}開?/.test(a) && (ASKT.test(a) || /最早|最快/.test(a)) && !/通知|紀錄|報縣府|延/.test(a), q: (c, f) => `任期到${f.q(c.termEnd)}，最晚什麼時候要改選` },
    { id: 'firstBoard', test: (a, c) => (c.asmDone || c.asmPlan) && !(c.asmDone || c.asmPlan).month && /(?:新)?理事長.{0,8}(?:多久|什麼時候|何時|幾天).{0,6}(?:選|產生)|(?:理事長|常務理事).{0,6}(?:什麼時候|何時)選|第1次理(?:監)?事會.{0,8}(?:什麼時候|何時|多久|幾天)|(?:什麼時候|何時)選(?:理事長|常務)/.test(a), q: (c, f) => `會員大會${f.q(c.asmDone || c.asmPlan)}開完，第一次理事會什麼時候要開` },
    { id: 'vacancy', test: (a, c) => c.vacancy && !c.vacancy.month && /理事長|常務理事|召集人|常務監事/.test(c.t) && /補選|選新|重選|處理/.test(a) && ASKT.test(a), q: (c, f) => `理事長${f.q(c.vacancy)}辭職，要在什麼時候以前補選` },
    { id: 'handoverDate', test: (a, c) => c.elected && !c.elected.month && /移交|交接/.test(a) && ASKT.test(a) && !/不肯|不願|不交|拒絕|不移交/.test(c.t), q: (c, f) => `${f.q(c.elected)}新理事長就任，移交最晚哪天要完成` },
    { id: 'founding', test: (a, c) => c.founded && !c.founded.month && /立案|送件|報|送/.test(a) && ASKT.test(a), q: (c, f) => `成立大會${f.q(c.founded)}開的，最晚什麼時候要送立案` },
    { id: 'dirQuorum', test: (a, c) => c.body === 'dir' && c.dir != null && c.n.come != null && c.n.come <= c.dir && c.dirNow == null && !c.n.gone.length && /可以開|能開|開得成|成會|算數|算不算|有效|無效|決議|重開|再開1次|夠不夠|人數夠/.test(a), q: c => `理事${c.dir}人只到${c.n.come}人，理事會可以開嗎` },
    { id: 'supQuorum', test: (a, c) => c.body === 'sup' && c.sup != null && c.supCome != null && /可以開|能開|開會|成會|幾票|決議/.test(a), q: c => `監事${c.sup}人，出席${c.supCome}人，監事會可以開嗎` },
    { id: 'permitLimit', test: (a, c) => c.dates.some(h => h.role === 'permitted' && !h.month) && /成立.{0,12}(?:最晚|什麼時候|何時|期限|多久)|(?:最晚|什麼時候|何時).{0,8}成立/.test(a), q: (c, f) => `許可籌組是${f.q(c.dates.find(h => h.role === 'permitted'))}，最晚什麼時候要成立` },
    { id: 'memAttend', test: (a, c) => c.body === 'asm' && c.members != null && c.attend != null && c.proxy == null && /可以開|能開|開得成|能不能開|成會|算數|夠不夠|人數夠|還能開/.test(a), q: c => `會員${c.members}人，出席${c.attend}人，大會可以開嗎` },
    { id: 'fewMembers', test: (a, c) => c.members != null && c.members < 30 && c.attend == null && /補到幾|要幾個人|最少要|至少要|要補|夠不夠|太少|繼續運作|會不會被解散/.test(a), q: c => `協會會員只剩${c.members}人還可以繼續運作嗎` },
    { id: 'voteResult', test: (a, c) => c.body === 'asm' && c.attend != null && c.n.agree != null && c.n.agree <= c.attend && /通過|有效|算數|成立|過了嗎|有過嗎/.test(a), q: c => { const m = /修改?章程|修章|變更章程|改章程|章程修正/.test(c.t) ? '修改章程' : /解散/.test(c.t) ? '解散' : /除名/.test(c.t) ? '會員除名' : /罷免/.test(c.t) ? '罷免' : /處分財產|賣(?:掉)?(?:土地|房子|會館|不動產)/.test(c.t) ? '處分財產' : ''; return `會員大會出席${c.attend}人，${c.n.agree}人同意${m}，有通過嗎`; } },
    { id: 'memQuorum', test: (a, c) => c.body === 'asm' && c.members != null && c.attend == null && /幾個?人出席|出席.{0,4}幾|要多少人|幾個?人才能開|幾個?人到/.test(a), q: c => `會員${c.members}人，開會員大會要幾個人出席` }
  ];
  /* 前後文看得出在問哪一件、站內已經有核對過的答案：直接用那一則（LOOK＝規則層的查詢） */
  let LOOK = null;
  const PIN = [
    { id: 'viceChair', test: (a, c) => /理事長.{0,8}(?:過世|去世|往生|辭職|請辭|出缺|不做了|卸任|被罷免)/.test(c.t) && /副理事長.{0,10}(?:接任|接手|代理|直接當|遞補|升|當理事長)/.test(a), q: '理事長過世了副理事長可以直接接任嗎' },
    { id: 'standingVacancy', test: (a, c) => /常務(?:理事|監事).{0,12}(?:過世|去世|往生|辭職|請辭|出缺|不做了|解任|被罷免)|(?:過世|辭職|出缺)的?常務(?:理事|監事)/.test(c.t) && /補選|遞補|多久|幾天|期限|怎麼辦|要不要|處理/.test(a), q: '常務理事出缺要補選嗎' },
    { id: 'afterTerm', test: (a, c) => /任期.{0,10}(?:屆滿|到期|期滿|過了|已經到)|屆滿/.test(c.t) && /還沒改選|沒有?改選|才開大會改選|才改選|來不及改選|這幾天|這段(?:時間|期間)|屆滿(?:後|之後|以後)/.test(c.t) && /簽|文件|公文|職權|權限|代表|有效|算數|繼續當|還可以當|還能當|還是理事長/.test(a), q: '任期屆滿後理事長簽的文件有效嗎' },
    { id: 'foundLate', test: (a, c) => (c.founded || /成立大會/.test(c.t)) && /立案/.test(c.t) && /逾期|超過|沒送|沒有送|沒報|太晚|來不及/.test(a) && /會怎樣|會怎麼樣|怎麼辦|後果|會如何|可以嗎|有關係/.test(a), q: '成立大會後超過30天沒送立案會怎樣' },
    { id: 'failedWhat', test: (a, c) => /流會/.test(c.t) && /流會.{0,8}(?:怎麼處理|怎麼辦|要怎麼|怎麼做)|^(?:那)?(?:要)?(?:怎麼處理|怎麼辦)$/.test(a), q: '會員大會流會怎麼辦' },
    { id: 'feeChange', test: (a, c) => /會費|入會費/.test(c.t) && /調|漲|改成|改為|改到|降|提高|增加|減少|減半/.test(c.t) && !/沒繳|欠|退費|退還|催繳|停權|除名/.test(c.t) && /(?:可以|能)(?:開始|直接|馬上)?收|就可以|就能|生效|算數|誰(?:決定|同意|說了算)|要(?:不要|再)?報|報縣府|要開什麼會|要(?:不要)?經過|通過/.test(a), q: '調整會費要報縣府嗎' },
    { id: 'mailMeet', test: (a, c) => /大會|理事會|監事會|開會|會議/.test(c.t) && /通訊(?:方式|的方式|會議|開會|表決|投票|回覆)|用通訊|書面(?:開會|表決|回覆|決議|同意|方式)|(?:line|賴|群組)(?:上|裡)?(?:開會|表決|投票|同意)|傳真/i.test(c.t) && !/通訊選舉|選舉票|改選|選舉|選(?:出)?(?:理監事|理事|監事)/.test(c.t) && /通訊|書面|群組|line|賴|傳真|可以嗎|行嗎|有效|算數/i.test(a) && !/幾個?人|多少人|幾票|幾成|幾分之幾/.test(a), q: '會員大會可以用通訊方式開嗎' },
    { id: 'lostMember', test: (a, c) => /(?:會員|名冊|會友).{0,14}(?:聯絡不到|聯絡不上|連絡不到|連絡不上|失聯|找不到人|失去聯絡)|(?:聯絡不到|聯絡不上|連絡不到|連絡不上|失聯|找不到人)的?(?:會員|人)/.test(c.t) && !/理事|監事|總幹事/.test(c.t.replace(/理監事|理事會|監事會/g, '')) && /不算|扣掉|扣除|刪掉|刪除|除名|剔除|拿掉|劃掉|算退會|怎麼辦|怎麼處理/.test(a) && /聯絡不|連絡不|失聯|找不到|他們|這些人|那些人|不算/.test(a), q: '失聯的會員可以從名冊刪掉嗎' },
    { id: 'stdCount', test: (a, c) => /常務(?:理事|監事)/.test(c.t) && (/常務(?:理事|監事)/.test(a) || /只選出?了?\d+|少選|選不滿|選不足|沒選滿/.test(a)) && /只選出?了?\d+|少選|選不滿|選不足|沒選滿|不足額|幾(?:個|位|人|席)|名額/.test(a) && !/辭職|請辭|過世|去世|往生|出缺|補選|遞補|罷免|解任/.test(c.t), q: '常務理事要選幾個' },
    { id: 'altSkip', test: (a, c) => /候補/.test(a) && /不想當|不想做|不想遞補|不願意?|不要當|不接|放棄|拒絕|婉拒|不遞補/.test(a) && /跳過|可以(?:放棄|不遞補|不當|拒絕)|能不能|可以嗎|怎麼辦|下1位|下1個/.test(a) && !/補選|三分之二|幾個?人|人數/.test(a), q: '候補理事不想遞補可以跳過嗎' },
    { id: 'fillTerm', test: (a, c) => /補選|遞補|補上來|補上的/.test(c.t) && /算不算1(?:任|屆)|算1(?:任|屆)嗎|算不算連任|算連任嗎|任期.{0,4}怎麼算|做到什麼時候/.test(a), q: '補選上來的理事長任期怎麼算' },
    { id: 'budgetWhen', test: (a, c) => /預算/.test(a) && /什麼時候|何時|多久|期限|幾月|最晚|最慢|哪1?天/.test(a) && !/補助|活動|計畫書|經費概算|追加|超支/.test(a) && !/\d{2,3}年(?:度)?(?:的)?(?:預算|決算)/.test(c.t), q: '年度預算什麼時候要通過' },
    { id: 'foundReport', test: (a, c) => /成立大會/.test(c.t) && !(c.founded && !c.founded.month) && !/逾期|超過|沒送|沒有送|沒報|來不及|太晚/.test(c.t) && /(?:開完|開後|開了|之後|結束後?).{0,8}(?:多久|幾天|什麼時候|何時|期限).{0,8}(?:送|報|辦)|(?:多久|幾天)內?.{0,6}(?:要)?(?:送|報|辦).{0,6}立案|立案.{0,8}(?:多久|幾天|什麼時候|何時|期限)/.test(a), q: '成立大會後多久要送立案' },
    { id: 'failedQuorum', test: (a, c) => /流會/.test(c.t) && /(?:第2次|下次|再開|重開).{0,12}(?:出席|人數|幾個?人)|出席人數.{0,8}(?:多少|幾|才算)|降低|門檻/.test(a) && c.members == null, q: '第一次會員大會沒過半流會，第二次可以降低門檻嗎' }
  ];
  const md = d => (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
  const KEYS = {
    lateNotice: c => [md(addD(c.sent ? c.sent.date : c.today, 15))], asmQuorum: c => ['出席' + c.attend + '人'], ballot: c => ['最多圈' + (c.dirSeat != null ? c.dirSeat : c.supSeat) + '人'],
    boardBefore: c => [md(addD((c.asmPlan || c.foundPlan).date, -15))], boardNext: c => [md(addM(c.boardLast.date, 6))], deadlineN: c => [md(addD(c.received.date, c.n.daysN))], dirVacancy: c => ['現任' + c.dirNow + '人'], supVacancy: c => ['現任' + c.supNow + '人'], lateNoticeDone: c => ['只隔' + gap(c.sent.date, c.asmDone.date) + '天'], suspended: c => [half(c.members) + '人', half(c.members - c.n.suspended) + '人'],
    amendReport: c => { const h = c.asmDone || c.asmPlan; return h && !h.month ? [md(addD(h.date, 30))] : []; }, handoverWhat: c => (c.elected && !c.elected.month ? [md(addD(c.elected.date, 15))] : []), chairTerm: c => [md(addD(addM(c.vacancy.date, 1), -1))], roster: c => [md(addD((c.asmPlan || c.foundPlan).date, -15))], reopenGap: c => [md(addD(c.today, /理事會|監事會|理監事/.test(c.t) && !/大會/.test(c.t) ? 7 : 15))],
    extend: c => [md(addM(c.termEnd.date, 3))], reopen: c => [md(addD(c.failed.date, 15))], minutesLate: c => [md(addD(c.asmDone.to || c.asmDone.date, 30))], afterReport: c => { const h = c.asmPlan || c.asmDone; return h && !h.month ? [md(addD(h.date, 30))] : []; }
  };
  const keysOf = (id, c, x) => { try { if (KEYS[id]) return KEYS[id](c); if (HAND.some(h => h.id === id)) return (String(x.title || '').match(/\d{1,2}月\d{1,2}日/g) || []).filter((k, i, l) => !c.t.includes(k) && l.indexOf(k) === i); } catch (e) {} return []; };
  function finding(c, say, f) {
    const a = prep(say), bare = !c.dates.length && !c.hasNums;
    for (const h of PIN) { let ok = false; try { ok = h.test(a, c); } catch (e) { ok = false; } if (ok && LOOK) { let x = null; try { x = LOOK(h.q); } catch (e) { x = null; } if (x && x.title) { x = Object.assign({}, x, { summary: String(x.summary || '').replace(/^您(?:一次)?問了(?:兩|三|好幾)件事[^\n]*\n+/, ''), reasoned: true, guarded: true, pin: true, rule: h.id }); return x; } } }
    for (const r of SOFT) { let ok = false; try { ok = r.test(a, c); } catch (e) { ok = false; } if (ok) { const x = r.make(c, a, f); if (x) { x.rule = r.id; x.keys = keysOf(r.id, c, x); x.own = true; return x; } } }   /* own＝這一件有自己的答案，不能被整句的另一則蓋掉 */
    if (!bare) for (const r of RULES) { let ok = false; try { ok = r.test(a, c); } catch (e) { ok = false; } if (ok) { const x = r.make(c, a, f); if (x) { x.rule = r.id; x.keys = keysOf(r.id, c, x); return x; } } }
    if (!bare) for (const h of HAND) { let ok = false; try { ok = h.test(a, c); } catch (e) { ok = false; } if (ok) { const x = base(h.q(c, f), c); if (x) { x.rule = h.id; x.keys = keysOf(h.id, c, x); return x; } } }
    return null;
  }

  /* ---------- 七、小屏看到的重點，和照日期排好的步驟 ---------- */
  function factLines(c, f) {
    const L = [], h = (x, label) => { if (x) L.push(label + '：' + f.h(x) + (x.guess && !x.month ? '' : '')); };
    if (c.todayGiven) L.push('今天：' + f(c.today));
    h(c.elected, '這一屆選出（就任）'); h(c.termEnd, '任期屆滿'); h(c.asmPlan, '預定的大會日期'); h(c.asmDone, '大會已經開完'); h(c.failed, '大會流會'); h(c.sent, '寄通知'); h(c.boardLast, '上次理事會'); h(c.vacancy, '出缺（辭職、過世）'); h(c.received, '收到公文'); h(c.founded, '成立大會'); h(c.approved, '核准立案'); h(c.moveTo, '想改到');
    if (c.members != null) L.push('會員：' + c.members + ' 人' + (c.membersWas ? `（原本 ${c.membersWas} 人，${c.n.gone.map(g => g.kind + ' ' + g.n + ' 人').join('、')}）` : ''));
    if (c.attend != null && c.body === 'asm') L.push(c.proxy != null && !c.n.incl ? `出席：親自 ${c.self} 人、委託 ${c.proxy} 人` : `出席：${c.attend} 人`);
    if (c.dir != null) L.push('理事：' + c.dir + ' 人' + (c.dirNow != null && c.dirNow < c.dir ? `，出缺 ${c.dir - c.dirNow} 人，現任 ${c.dirNow} 人` : '') + (c.n.alt != null && c.dirNow != null ? `，候補 ${c.n.alt} 人` : '') + (c.body === 'dir' && c.dirNow == null && !c.n.gone.length && c.n.come != null && c.n.come <= c.dir ? `，出席 ${c.n.come} 人` : ''));
    if (c.sup != null && c.body === 'sup') L.push('監事：' + c.sup + ' 人' + (c.supNow != null && c.supNow < c.sup ? `，出缺 ${c.sup - c.supNow} 人，現任 ${c.supNow} 人` : c.supCome != null ? `，出席 ${c.supCome} 人` : ''));
    if (c.n.agree != null) L.push('同意：' + c.n.agree + ' 人'); if (c.n.suspended != null) L.push('停權：' + c.n.suspended + ' 人');
    if (c.dirSeat != null) L.push('應選理事：' + c.dirSeat + ' 人'); if (c.supSeat != null) L.push('應選監事：' + c.supSeat + ' 人');
    if (c.n.daysN) L.push('期限：' + c.n.daysN + ' 天內'); if (c.n.termYears) L.push('任期：' + c.n.termYears + ' 年');
    return L;
  }
  function plan(c, f) {
    const W = { wd: true }, el = c.elect;
    if (c.vacancy && !c.vacancy.month && /理事長/.test(c.t)) { const V = c.vacancy.date, L = addD(addM(V, 1), -1);
      return { title: '處理步驟（照您說的日期排）', steps: [[`${f(V)} 出缺`, '辭職的要用書面提出，經理事會決議准許（人民團體選舉罷免辦法第27條）；過世的直接以出缺處理'], [`${f(L, W)} 以前`, '召開理事會補選理事長（自出缺之日起一個月內，同辦法第17條第2項）；理事會要在7日前通知各理事'], ['補選後30日內', '把新的負責人名冊報縣府核備（人民團體法第54條）'], ['新理事長就任後15日內', '完成移交：立案證書、圖記、檔案、財務和人事資料（人民團體會務輔導辦法第18條）']] }; }
    const h = c.asmPlan || c.asmDone;
    if (c.asmDone && !c.asmDone.month && !c.failed) { const Dm = c.asmDone.date, s = [];
      if (el) s.push([`${f(addD(Dm, 7))} 到 ${f(addD(Dm, 14))}`, '開第一次理事會、監事會，選出常務理事、理事長和監事會召集人；由原任理事長、監事會召集人召集（人民團體選舉罷免辦法第12條）']);
      s.push([`${f(addD(Dm, 30), W)} 以前`, '大會紀錄報縣府備查（人民團體會務輔導辦法第12條第2項）']);
      if (el) { s.push(['理事長選出後30日內', '新的理監事名冊、負責人異動報縣府核備（人民團體法第54條）；可以和大會紀錄一起送']); s.push(['新理事長就任後15日內', '完成移交：立案證書、圖記、檔案、財務和人事資料造具清冊，由新任理事長會同監交人接收（人民團體會務輔導辦法第18條）']); }
      return s.length >= 2 ? { title: '處理步驟（照您說的日期排）', steps: s } : null; }
    if (h && !h.month && (el || /大會/.test(c.t)) && !c.failed) { const Dm = h.date, s = [];
      if (c.termEnd && !c.termEnd.month && Dm > c.termEnd.date) s.push(['先注意', `大會排在任期屆滿（${f(c.termEnd.date)}）之後，要在屆滿以前向縣府申請延長改選，最多延三個月（人民團體選舉罷免辦法第21條）`]);
      s.push([`${f(addD(Dm, -15), W)} 以前`, `開理事會：審定出席會員的資格、造具名冊，決定大會的時間、地點和議程（人民團體會務輔導辦法第10條${el ? '、人民團體選舉罷免辦法第5條' : ''}）`]);
      s.push([`${f(addD(Dm, -15), W)} 以前`, '把開會通知寄給每一位會員，寫明會議種類、時間、地點和議程，並報請縣府派員列席（人民團體法第26條）']);
      s.push([f(Dm, W), el ? '召開會員大會，改選理事、監事（要會員過半數出席）' : '召開會員大會（要會員過半數出席）']);
      if (el) s.push([`${f(addD(Dm, 7))} 到 ${f(addD(Dm, 14))}`, '開第一次理事會、監事會，選出常務理事、理事長和監事會召集人；由原任理事長、監事會召集人召集（人民團體選舉罷免辦法第12條）']);
      s.push([`${f(addD(Dm, 30), W)} 以前`, '大會紀錄報縣府備查（人民團體會務輔導辦法第12條第2項）' + (el ? '；新的理監事名冊、負責人異動也在30日內報核備（人民團體法第54條）' : '')]);
      if (el) s.push(['新理事長就任後15日內', '完成移交：立案證書、圖記、檔案、財務和人事資料造具清冊，由新任理事長會同監交人接收（人民團體會務輔導辦法第18條）']);
      return { title: '處理步驟（照您說的日期排）', steps: s }; }
    if (c.termEnd && !c.termEnd.month && el) { const Ed = c.termEnd.date, a0 = addD(addM(Ed, -1), 1);
      return { title: '處理步驟（照您說的任期排）', steps: [[`${f(a0)} 到 ${f(Ed)}`, '召開會員大會改選，要排在這段期間（任期屆滿前一個月內，人民團體選舉罷免辦法第21條）'], ['大會的15日前', `開理事會審定會員資格、造具名冊，並把開會通知寄給每一位會員、報請縣府派員列席（人民團體會務輔導辦法第10條、人民團體法第26條）；大會排在 ${f(Ed)} 的話，就是 ${f(addD(Ed, -15))} 以前`], ['大會閉會第7日起至15日內', '開第一次理事會、監事會，選出理事長（人民團體選舉罷免辦法第12條）'], ['大會閉會後30日內', '大會紀錄報縣府備查（人民團體會務輔導辦法第12條）；新的理監事名冊、負責人異動報核備（人民團體法第54條）'], ['新理事長就任後15日內', '完成移交（人民團體會務輔導辦法第18條）']] }; }
    return null;
  }

  /* ---------- 八、對外的入口 ---------- */
  function splitParts(raw) { const M = root.MultiAskCore || MA; try { const p = M && M.split ? M.split(raw) : null; if (p && p.length >= 2) return p; } catch (e) {} return null; }
  let MA = null;
  /* 一次問好幾件事：每一件各自有沒有算得出來的答案；parts＝拆好的每一件（multi-ask.js 的 split） */
  function assist(raw, parts, opts) {
    const s = String(raw || ''); if (s.length < 8 || s.length > 170) return null;
    const now = opts && opts.today ? opts.today : todayTPE(), c = parseCase(s, now);
    if (OTHER.test(c.t) || /櫃檯|^補充[:：]|通訊選舉|視訊/.test(c.t)) return null;
    const f = makeFmt(c), P = parts || [{ say: s }];
    const answers = P.map(p => { try { return finding(c, p.say || p, f); } catch (e) { return null; } });
    answers.forEach((x, i) => { if (!x && i > 0 && answers[i - 1] && (answers[i - 1].keys || []).length && BAREQ.test(prep(P[i].say || P[i]).replace(/[?？。!！]/g, ''))) answers[i] = answers[i - 1]; });   /* 「大會最早可以哪一天開，最晚哪一天」 */
    if (!answers.some(Boolean)) return null;
    let pl = null; try { pl = P.length >= 2 || answers.some(a => a && /lateNotice|boardBefore/.test(a.rule || '')) ? plan(c, f) : null; } catch (e) { pl = null; }
    if (pl && (answers.some(a => a && a.rule === 'lateNotice') || (c.asmPlan && !c.asmPlan.month && !c.asmDone && addD(c.asmPlan.date, -15) < c.today))) pl = null;                                    /* 日期要先改，步驟等改完再排 */
    return { case: c, facts: factLines(c, f), answers, plan: pl };
  }
  /* 只問一件事：原本的試算會看錯或不會算的題型 */
  function solve(q, opts) {
    const s = String(q || ''); if (s.length < 8 || s.length > 120) return null;
    if (splitParts(s)) return null;                                                                        /* 一次問好幾件：交給分題那一層，逐件回答 */
    const r = assist(s, [{ say: s }], opts); if (!r || !r.answers[0]) return null;
    const a = r.answers[0], c = r.case; if (!a.rule) return null;
    if (/^(?:foundReport|budgetWhen|fillTerm|feeChange|mailMeet|lostMember|stdCount|altSkip|handoverWhat|amendReport|afterVote|reopenGap|supChair|exChair|roster|boardNotice|dirQuorum)$/.test(a.rule)) return null;   /* 這幾條只接「一次問好幾件」裡的那一件；單獨問的時候，站內原本就有專門的答案（有些不在規則層，這裡查不到） */
    if (HAND.some(h => h.id === a.rule)) { if (c.membersWas) return a; let b = null; try { b = BASE && BASE(s, opts); } catch (e) { b = null; } return b && b.title ? null : (a.keys && a.keys.length) || /voteResult|supQuorum|memAttend/.test(a.rule) ? a : null; }   /* 原本就會算的，照原本的流程；原本讀不懂這種寫法、換成標準問法才算得出來的，用算出來的 */
    const misread = (a.rule === 'lateNotice' && c.todayGiven) || (a.rule === 'asmQuorum' && c.proxy != null && !c.n.incl) || (a.rule === 'dirVacancy' && c.n.gone.length >= 2) || (/^(?:dir|sup)Vacancy$/.test(a.rule) && c.n.alt != null && c.n.gone.length > 0) || a.rule === 'suspended' || a.rule === 'lateNoticeDone' || a.rule === 'chairTerm' || a.rule === 'budgetYear';   /* 原本的試算確定會看錯的三種句型 */
    if (!misread) { let o = null; try { o = (BASE && BASE(s, opts)) || (LOOK && LOOK(s)); } catch (e) { o = null; } if (o && o.title === a.title) return a;                                                     /* 規則層自己也是這一則：直接用，不必再繞過後面的反問 */
      if (o && o.title && !/難倒小屏|^抱歉|^先確認|^先分清|^請先確認|您是不是要問/.test(o.title)) return null; }   /* 站內原本就有答案的：照原本的 */
    return a;
  }
  const api = { solve, assist, parseCase, prep, scanDates, scanNums, RULES: RULES.map(r => r.id), SOFT: SOFT.map(r => r.id), setBase(fn) { BASE = fn; }, setSplit(m) { MA = m; }, setLook(fn) { LOOK = fn; } };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.CaseReason = api;
  const old = root.factCalc; BASE = typeof old === 'function' ? old : null;
  LOOK = q => { try { const g = typeof root.gapAnswer === 'function' ? root.gapAnswer(q) : null; if (g && g.title) return g; const r = typeof verifiedRoundAnswer === 'function' ? verifiedRoundAnswer(typeof normalizeQuestion === 'function' ? normalizeQuestion(q) : q, {}) : null; return r && r.title ? r : null; } catch (e) { return null; } };
  root.factCalc = function (q, opts) { let r = null; try { r = solve(q, opts); } catch (e) { r = null; } return r || (old ? old(q, opts) : null); };
})(typeof window !== 'undefined' ? window : globalThis);
