/* 團體服務（2026-12-23）
   1. 我的團體：民眾選一次自己的團體，首頁就顯示這一屆的任期、改選期間和承辦人；
      問「我們協會什麼時候要改選」「我們的承辦人是誰」，小屏直接用名冊資料回答。
      只記在這台手機或電腦的瀏覽器裡，不會送出，可以隨時移除。
   2. 用自己的話查團體：「有沒有做長照的協會」「客家相關的協會有哪些」「全縣總共有幾個人民團體」。
      名冊只有名稱、類別、鄉鎮和任期，所以是用名稱裡的字去找，答案會說清楚。
   3. 團體查詢頁在手機上改成一張一張的卡片（原本是七欄的表格，會址和電話看不到）。
   資料都來自網站既有的公開名冊，不新增個資。測試：test-20261223-group-service.cjs */
(function (root) {
  'use strict';
  const nfk = s => String(s == null ? '' : s).normalize('NFKC').replace(/臺/g, '台').trim();
  /* 民眾的說法 → 團體名稱裡常見的字 */
  const TOPIC = [
    [/長照|長期照[顧護]|居家照[顧護]|照護/, ['長照', '長期照', '照顧', '照護', '居家服務']],
    [/老人|長輩|銀髮|長者|樂齡|高齡|老年/, ['老人', '長青', '長春', '銀髮', '樂齡', '松柏', '長者', '敬老', '老年', '高齡']],
    [/客家|六堆|客屬/, ['客家', '六堆', '客屬']],
    [/原住民|排灣|魯凱|部落/, ['原住民', '排灣', '魯凱', '部落', '原鄉', '阿美族']],
    [/新住民|外籍|越南|印尼|外配/, ['新住民', '外籍', '越南', '印尼', '新移民', '南洋']],
    [/釣魚|磯釣|海釣|釣/, ['釣']],
    [/流浪狗|流浪貓|流浪動物|動物|寵物|貓狗|毛小孩|狗|貓/, ['動物', '流浪', '犬', '寵物', '貓']],
    [/登山|爬山|健行/, ['登山', '山岳', '健行', '山友']],
    [/跳舞|舞蹈|土風舞|排舞|國標/, ['舞蹈', '土風舞', '國標', '排舞', '體育舞', '舞']],
    [/唱歌|歌唱|合唱|卡拉/, ['歌唱', '合唱', '歌友', '歌謠', '卡拉', '聲樂']],
    [/身心障礙|身障|殘障|輪椅|肢障|自閉|啟智|智能障礙|視障|盲人|聽障|聾/, ['障礙', '聽障', '視障', '聾', '盲', '肢體', '傷殘', '自閉', '智障', '啟智', '脊髓', '聲暉', '傷友']],
    [/兒童|小孩|孩子|兒少|青少年|少年|小朋友|親子/, ['兒童', '兒少', '少年', '幼兒', '童軍', '親子']],
    [/婦女|女性|媽媽/, ['婦女', '婦幼', '婦友', '姊妹', '媽媽', '女性']],
    [/環保|環境|生態|減碳|淨灘|海洋|保育/, ['環保', '環境', '生態', '保育', '永續', '海洋', '綠']],
    [/農業|農夫|種田|有機|農產|農民/, ['農業', '有機', '農產', '農民', '果樹', '產銷', '農村']],
    [/書法|畫畫|美術|書畫/, ['書法', '書畫', '美術', '畫']],
    [/音樂|樂器|樂團|國樂/, ['音樂', '國樂', '樂團', '薩克斯', '二胡', '口琴', '烏克麗麗', '管樂']],
    [/攝影|拍照/, ['攝影']],
    [/做菜|煮菜|料理|烹飪|廚藝|廚師|烘焙|美食/, ['烹飪', '美食']],
    [/下棋|象棋|圍棋/, ['象棋', '圍棋', '棋']],
    [/手工|編織|工藝|陶藝|做陶/, ['工藝', '編織', '陶']],
    [/插花|花藝/, ['花藝']],
    [/讀書|讀經|國學|詩詞|漢詩|吟詩/, ['讀書', '讀經', '國學', '詩']],
    [/命理|易經|風水|算命/, ['命理', '易經']],
    [/養生|保健/, ['養生', '保健']],
    [/單親/, ['單親']],
    [/帶小孩|托育|保母|幼教/, ['托育', '教保', '幼兒']],
    [/陣頭|廟會|民俗技藝|官將|八家將/, ['民俗', '官將']],
    [/划船|龍舟/, ['龍舟']],
    [/太極|武術|國術|氣功|功夫/, ['太極', '武術', '國術', '氣功', '元極', '外丹功']],
    [/腳踏車|自行車|單車|鐵馬/, ['自行車', '單車', '鐵馬']],
    [/機車|重機/, ['機車', '重機']],
    [/文史|歷史|古蹟|文化資產/, ['文史', '歷史', '古蹟', '文化資產', '文獻']],
    [/觀光|旅遊|民宿/, ['觀光', '旅遊', '民宿', '休閒']],
    [/防災|救難|救援|搜救|巡守|義消/, ['防災', '救難', '救援', '搜救', '巡守', '義消', '救護']],
    [/退伍|軍人|榮民|後備|當兵/, ['退伍', '榮民', '後備', '軍', '憲兵', '陸戰']],
    [/癌症|病友|失智|洗腎|糖尿|罕見疾病|精神/, ['癌', '病友', '失智', '腎友', '糖尿', '康復', '罕見']],
    [/志工|義工/, ['志工', '志願', '義工']],
    [/慈善|做善事|公益|愛心|救濟/, ['慈善', '公益', '愛心', '功德', '關懷']],
    [/茶/, ['茶']], [/咖啡/, ['咖啡']], [/園藝|種花|蘭花/, ['園藝', '蘭花', '花卉', '盆栽']], [/賽鴿|鴿/, ['鴿']], [/瑜珈|瑜伽/, ['瑜珈', '瑜伽']],
    [/籃球/, ['籃球']], [/棒球|壘球/, ['棒球', '壘球']], [/羽球/, ['羽球']], [/桌球|乒乓/, ['桌球']], [/網球/, ['網球']], [/游泳|晨泳/, ['游泳', '晨泳', '早泳', '水上']], [/路跑|馬拉松|慢跑/, ['路跑', '馬拉松', '慢跑', '長跑']], [/槌球|門球/, ['槌球', '門球']],
  ];
  const GROUPW = '(?:社區發展協會|社區協會|人民團體|社會團體|社團(?!法人)|協會|團體|學會|組織|俱樂部|單位|聯誼會|促進會|公會|合作社)';
  const RULE = /可以(?!參加|加入|找)|自稱|就能|就算|算是|算不算|統編|統一編號|能不能|可不可以|要不要|需不需要|怎麼|如何|規定|成立|申請|補助|開會|大會|改選|會員|理事|監事|章程|會費|名稱|重複|撞名|差別|不一樣|是什麼|承辦|電話|地址|立案|解散|多少錢|法規|法律|繳|費用|兼|投票|選舉|財務|帳|合辦|推薦的?(?:樂團|廠商|講師|餐廳)|據點|巡守隊|活動中心/;
  const townsOf = q => { try { return typeof townOf === 'function' ? townOf(q) : ''; } catch (e) { return ''; } };
  const tidy = q => nfk(q).replace(/[\s?？。!！~～,，、「」]/g, '');
  /* 從「有沒有做長照的協會」取出「長照」；不是在找團體就回傳空字串。只認三種句型，避免把一般問題當成在找團體：
     有沒有 X 的協會／X 的協會有哪些、有幾個／哪些協會是做 X 的 */
  const HEAD = '^(?:請問(?:一下)?|想請問|我想問|不好意思|小屏|那)*(?:屏東縣?|縣內|全縣|本縣|這附近|附近|目前|現在)?(?:裡|內|這邊)?';
  const F1 = new RegExp(HEAD + '(?:有沒有|是否有|哪裡有|哪裡可以找到?|有推薦的?|推薦|介紹|列出|幫我找|找|我?們?(?:想要|想|要)(?:找|參加|加入|認識)|有幾(?:個|家)|有多少(?:個|家)?|有)(?:一個|一些|幾個)?(.{1,12}?)' + GROUPW + '(?:嗎|呢|啊|可以(?:參加|加入)嗎?|有嗎)?$');
  const F2 = new RegExp(HEAD + '(.{1,12}?)(?:的|相關的?|有關的?|類的?|方面的?|性質的?)' + GROUPW + '(?:有|是|總共|一共)*(?:哪些|哪幾個|幾(?:個|家)|多少(?:個|家)?|在哪裡|有嗎|有沒有)(?:呢|啊)?$');
  const F3 = new RegExp('(?:哪些|哪個|哪(?:一|幾)(?:個|家|間)|哪家|有沒有|有)' + GROUPW + '(?:是|有|在|專門)*(?:做|從事|推廣|辦|教|照顧|關心|保護|服務)([一-鿿]{1,8}?)(?:的|相關的?|方面的?)?(?:嗎|呢|啊)?$');
  function topicOf(q, town) {
    let t = tidy(q); if (t.length < 5 || t.length > 34 || RULE.test(t) || /社區發展/.test(t)) return '';
    if (town) { t = t.split(nfk(town)).join(''); const b = nfk(town).slice(0, -1); if (b.length > 1) t = t.split(b).join(''); }
    const m = t.match(F3) || t.match(F1) || t.match(F2); if (!m) return '';
    let x = m[1].replace(/^(?:有沒有|有無|是否有|哪裡有|有哪些|有)(?=.{2,})/, '').replace(/(?:相關|有關|方面|性質|類型|之類|類)的?$/, '').replace(/^(?:專門|專|是|有|跟|和|與|從事|在|做|辦|教|學|照顧|關懷|關心|幫助|服務|保護|推廣|喜歡|愛|關於|人家|別人|大家|的)+(?=.{2,})/, '').replace(/(?:的|相關|有關|是|有|在|呀|方面|活動)+$/, '');
    { const e = TOPIC.find(([re]) => re.test(m[1])); if (e && !e[0].test(x)) x = m[1].match(e[0])[0]; }   // 「教人家做菜」拿掉前面的字以後只剩「菜」：改用整個詞
    return x.length >= 1 && x.length <= 8 && !/^(?:新|老|大|小|好|多|其他|別的?|類似|同樣|一般|什麼|這個|那個|我們?|你們?|他們?|兩|幾|個|家|哪些|哪個|所有|任何)$/.test(x) && !/一定|所有|每個|幾個|怎|嗎|誰|哪|想|捐|給|把|被|^人(?!工|文|權|力|類)/.test(x) ? x : '';
  }
  const wordsFor = x => { const e = TOPIC.find(([re]) => re.test(x)); return e ? e[1] : [x]; };
  /* 「全縣總共有幾個人民團體」：只問總數，沒有鄉鎮、沒有主題 */
  function statsOf(q) {
    const t = tidy(q); if (t.length < 5 || t.length > 26 || RULE.test(t)) return '';
    if (!/(?:多少|幾)(?:個|家|間)?|總數|統計|數量/.test(t) || !new RegExp(GROUPW + '|社區').test(t)) return '';
    const rest = t.replace(/屏東縣?|全縣|縣內|本縣|我們縣|整個|全部|請問|目前|現在|總共|一共|共有|共|有|登記|立案|的|多少|幾|個|家|間|總數|統計|數量|是|呢|嗎|你們|到底|大概|各有|各|存續|中|人民團體|社會團體|職業團體|社區發展協會|社區協會|社區|合作社|協會|團體|社團|公會|學會|和|跟|、/g, '');
    if (rest.length > 1) return '';
    return /合作社/.test(t) && !/協會|團體/.test(t) ? '合作社' : /社區/.test(t) && !/人民團體/.test(t) ? '社區發展協會' : /公會|職業團體/.test(t) && !/人民團體/.test(t) ? '職業團體' : /社會團體|協會|學會|社團/.test(t) && !/人民團體/.test(t) ? '社會團體' : '全部';
  }
  /* 「我們協會什麼時候要改選」「我們的承辦人是誰」：問的是自己那一個團體的資料 */
  function mineOf(q) {
    const t = tidy(q); if (t.length < 6 || t.length > 32) return '';
    if (!/^(?:請問|想請問|我想(?:查|問|知道)|幫我查|查(?:一下)?|想知道|不知道)*(?:(?:我們|本會|咱們|我)(?:的|這個|自己的)*(?:協會|團體|社團|公會|學會|社區(?:發展協會)?|合作社|會)|(?:我們|本會|咱們)(?:的)?(?=承辦|任期|改選|屆|立案|統編|統一編號))/.test(t)) return '';
    if (/可以|能不能|要不要|怎麼|如何|規定|準備|幾年|延長|來不及|過期|沒改選|通知|\d/.test(t)) return '';
    if (/(?:承辦|找誰|窗口)/.test(t) && /誰|哪|電話|分機|幾號/.test(t)) return /補助|申請|買|借|活動|錢|經費/.test(t) && !/承辦/.test(t) ? '' : 'staff';
    if (/(?:改選|任期|屆滿|到期|屆期|第幾屆)/.test(t) && /什麼時候|何時|哪(?:一)?天|幾月|幾號|到(?:哪|什麼|幾|何|期|了沒|了嗎|啥|底)|第幾屆|多久以後|還有多久/.test(t) && !/找不到|名冊|可是|但是|不肯|沒人/.test(t)) return 'term';
    if (/(?:立案)(?:字號|證號|日期)|哪一?年(?:成立|立案)|(?:統編|統一編號)(?:是)?(?:多少|幾號)|登記的?(?:會址|地址|資料)/.test(t)) return 'info';
    return '';
  }
  const api = { TOPIC, topicOf, wordsFor, statsOf, mineOf };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.GroupServiceCore = api;
  if (typeof document === 'undefined' || typeof STORE === 'undefined') return;

  /* ===== 我的團體：存取 ===== */
  const KEY = 'pcg-my-group', E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let mem = null;
  const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.n ? v : mem; } catch (e) { return mem; } };
  const save = v => { mem = v; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) {} };
  const live = r => r && r.s !== '已解散';
  const myRow = () => { const v = load(); return v ? STORE.dir.rows.find(r => r.n === v.n && (!v.r || r.r === v.r)) || STORE.dir.rows.find(r => r.n === v.n) || null : null; };
  const kindOf = r => r.t === '合作社' ? '合作社' : r.t === '社區發展協會' ? '社區發展協會' : r.t === '職業團體' ? '公會' : '協會';
  /* 用民眾說的團體類型回答：選了公會，問「理事任期幾年」就用公會的規定 */
  function tellDialogue() { const r = myRow(), D = window.Dialogue; if (r && D && D.state && !D.state.group) { D.state.group = kindOf(r); D.state.groupSrc = 'self'; } }
  const ymd = d => (d.getUTCFullYear() - 1911) + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
  const today = () => { const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); };
  const span = n => n >= 60 ? (n >= 365 ? Math.floor(n / 365) + ' 年' + (Math.round(n % 365 / 30) ? ' ' + Math.round(n % 365 / 30) + ' 個月' : '') : Math.round(n / 30) + ' 個月') : n + ' 天';
  /* 改選期間：人民團體選舉罷免辦法第21條（合作社、公會的規定不同，不算） */
  function termOf(r) {
    if (!r || !/^\d{4}-\d\d-\d\d$/.test(r.te || '') || !window.DeadlineCalc) return null;
    const w = window.DeadlineCalc.calc('term', r.te).find(x => x.from); if (!w) return null;
    return { from: w.from, end: w.when, left: Math.round((w.when - today()) / 864e5), rule: r.t !== '合作社' };
  }

  /* ===== 小屏的回答 ===== */
  const base = (title, summary, extra) => Object.assign({ direct: true, guarded: true, category: '團體查詢', title, summary, statutes: [], notes: [], actions: [{ label: '到團體查詢頁', view: 'search', sub: '' }], questionState: { focus: 'group-service', domain: 'social' } }, extra || {});
  const meta = () => { try { return dirMetaLine(); } catch (e) { return ''; } };
  function statsAnswer(kind) {
    const rows = STORE.dir.rows.filter(live), n = f => rows.filter(f).length, coop = n(r => r.t === '合作社'), grp = rows.filter(r => r.t !== '合作社'), by = {};
    const f = x => x.toLocaleString('en-US'), top = l => Object.entries(l.reduce((o, r) => { if (r.c) o[r.c] = (o[r.c] || 0) + 1; return o; }, by)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, k]) => '• ' + c + '：' + f(k) + ' 個').join('\n');
    const upd = STORE.dir.meta && STORE.dir.meta.updatedAt ? nfk(String(STORE.dir.meta.updatedAt)).slice(0, 10).split('-').map(Number) : null, day = upd ? '（' + (upd[0] - 1911) + '年' + upd[1] + '月' + upd[2] + '日的名冊）' : '';
    if (kind === '合作社') return coop ? base('屏東縣名冊上有 ' + f(coop) + ' 個合作社', '名冊日期是115年10月1日。想找某一家，請直接說名稱，或到「團體查詢」頁，類別選合作社。', { dirMeta: meta(), actions: [{ label: '看名單', view: 'search', sub: JSON.stringify({ kw: '', t: '合作社', c: '', d: '' }) }] }) : null;
    if (kind !== '全部') { const l = grp.filter(r => r.t === kind); return l.length ? base('屏東縣名冊上目前有 ' + f(l.length) + ' 個' + (kind === '社會團體' ? '社會團體（協會、學會等，不含社區發展協會）' : kind === '職業團體' ? '職業團體（公會等）' : kind), '這是名冊上還存續的數量' + day + '，已解散的沒有算進去。' + (kind === '社區發展協會' ? '' : '\n依類別最多的是：\n' + top(l)) + '\n想看某個鄉鎮的，可以接著問，例如「潮州的' + (kind === '社會團體' ? '協會' : kind === '職業團體' ? '公會' : kind) + '有哪些」。', { dirMeta: meta(), actions: [{ label: '看名單', view: 'search', sub: JSON.stringify({ kw: '', t: kind, c: '', d: '' }) }] }) : null; }
    const c = k => f(grp.filter(r => r.t === k).length);
    return grp.length ? base('屏東縣名冊上目前有 ' + f(grp.length) + ' 個人民團體' + (coop ? '，另外有 ' + f(coop) + ' 個合作社' : ''), '這是名冊上還存續的數量' + day + '，已解散的沒有算進去：\n• 社會團體（協會、學會等）：' + c('社會團體') + ' 個\n• 社區發展協會：' + c('社區發展協會') + ' 個\n• 職業團體（公會等）：' + c('職業團體') + ' 個' + (coop ? '\n合作社依合作社法管理，另外計算。' : '') + '\n想看某一類或某個鄉鎮的，可以接著問，例如「潮州有哪些協會」。', { dirMeta: meta() }) : null;
  }
  function topicAnswer(q) {
    const town = townsOf(q), x = topicOf(q, town); if (!x) return null;
    if (typeof specificName === 'function') { const sn = specificName(q); if (sn && STORE.dir.rows.some(r => nfk(r.n).includes(nfk(sn)))) return null; }   // 說的是某一個團體的名字，照原本的查法
    const cat = typeof detectCat === 'function' ? detectCat(q) : '', known = TOPIC.some(([re]) => re.test(x));
    if (cat && (!known || (nfk(cat).includes(x) && (!/會$/.test(cat) || nfk(q).includes(nfk(cat))))) && typeof dirRender === 'function') { const o = { kw: '', t: '', c: cat, d: town }; return dirRender(q, o, searchDir(o, 50), { kind: 'dir' }); }   // 「慈善團體有哪些」「體育類的協會」：名冊本來就有這一類
    const W = wordsFor(x), hitW = new Set(), rows = STORE.dir.rows.filter(live).filter(r => !town || r.d === town || nfk(r.a || '').includes(nfk(town)));
    const score = r => { const n = nfk(r.n); let s = 0; W.forEach((w, i) => { if (n.includes(w)) { s = Math.max(s, 100 - i); hitW.add(w); } }); if (n.includes(x)) s += 50; return s; };
    const list = rows.map(r => [score(r), r]).filter(a => a[0]).sort((a, b) => b[0] - a[0] || a[1].n.length - b[1].n.length).map(a => a[1]), where = town || '屏東縣', first = [x, ...W].find(w => list.some(r => nfk(r.n).includes(w))) || x;
    const act = [{ label: '到團體查詢頁找', view: 'search', sub: JSON.stringify({ kw: list.length ? first : x, t: '', c: '', d: town }) }, { label: '聯絡承辦', view: 'contact', sub: '' }];
    // 那個鄉鎮沒有，全縣有：直接列出來，不要讓民眾再問一次
    if (!list.length && town) { const far = STORE.dir.rows.filter(live).map(r => [score(r), r]).filter(a => a[0]).sort((a, b) => b[0] - a[0] || a[1].n.length - b[1].n.length).map(a => a[1]); if (far.length) return base('名冊上' + town + '沒有名稱和「' + x + '」有關的團體，屏東縣其他鄉鎮有 ' + far.length + ' 個', '這是用團體名稱裡的字找出來的，名冊沒有寫每個團體實際做哪些事；想參加或合作，請先打電話確認。' + (far.length > 10 ? '\n先列出前 10 個，其他的請到「團體查詢」頁看。' : ''), { groups: far.slice(0, 10), dirMeta: meta(), actions: [{ label: '到團體查詢頁找', view: 'search', sub: JSON.stringify({ kw: [x, ...W].find(w => far.some(r => nfk(r.n).includes(w))) || x, t: '', c: '', d: '' }) }, { label: '聯絡承辦', view: 'contact', sub: '' }] }); }
    if (!list.length) return base('名冊上沒有名稱和「' + x + '」有關的團體' + (town ? '（' + town + '）' : ''), '名冊只登記名稱、類別和鄉鎮，沒有寫每個團體實際做什麼，所以可能有團體在做這件事、名稱卻看不出來。\n可以這樣找：\n1. 換一個說法再問一次，例如把「' + x + '」換成更短的字。\n2. 到「團體查詢」頁，用類別或鄉鎮來找。\n3. 打電話問承辦人員：縣府總機 08-7320415 轉社會處。\n真的還沒有的話，30位以上成年人可以一起發起成立（人民團體法第8條）。', { actions: act, dirMeta: meta() });
    return base('名稱和「' + x + '」有關的團體，' + where + '有 ' + list.length + ' 個', '這是用團體名稱裡的字找出來的（' + [...hitW].slice(0, 5).map(w => '「' + w + '」').join('、') + '），名冊沒有寫每個團體實際做哪些事；想參加或合作，請先打電話確認。' + (list.length > 10 ? '\n先列出前 10 個，其他的請到「團體查詢」頁看。' : ''), { groups: list.slice(0, 10), dirMeta: meta(), actions: act });
  }
  function mineAnswer(q) {
    const k = mineOf(q); if (!k) return null; const r = myRow();
    if (!r) {
      if (k !== 'term' && k !== 'staff') return null;
      return base(k === 'term' ? '任期屆滿前一個月內改選；告訴小屏是哪一個團體，就能查是哪幾天' : '告訴小屏是哪一個團體，就能查承辦人員和分機',
        (k === 'term' ? '名冊上有每個團體這一屆的任期。直接在輸入框打團體名稱就可以，例如「屏東縣登山協會」。\n一般的規定是：理事、監事要在任期屆滿前一個月內改選（人民團體選舉罷免辦法第21條）；確實有困難，可以向縣府申請延長，最多3個月。' : '直接在輸入框打團體名稱就可以，例如「屏東縣登山協會的承辦人是誰」。不確定的話，請打縣府總機 08-7320415，請總機轉社會處。') + '\n常來的話，可以在首頁「記下您的團體」選一次，以後就不用再打名稱。',
        { actions: [{ label: '記下我的團體', view: 'home', sub: 'mygroup' }, { label: '到團體查詢頁', view: 'search', sub: '' }] });
    }
    const T = termOf(r), st = typeof staffForGroup === 'function' ? staffForGroup(r) : null, who = st ? st.name + '，' + (st.tel || '08-7320415') + (st.ext ? ' 轉 ' + st.ext : '') : '';
    if (k === 'staff') return who ? base('「' + r.n + '」的承辦人員是' + st.name, '電話 ' + (st.tel || '08-7320415') + (st.ext ? ' 轉 ' + st.ext : '') + '（' + (st.unit || '社會處') + '）。\n打電話時先說團體全名，要查進度的請準備公文文號。', { groups: [r], staff: [st], dirMeta: meta() }) : base('「' + r.n + '」的承辦人員，請打縣府總機詢問', '縣府總機 08-7320415，請總機轉社會處，告訴對方團體的全名。', { groups: [r], dirMeta: meta() });
    if (k === 'term' && T && T.rule) return base('「' + r.n + '」這一屆到 ' + ymd(T.end) + (T.left < 0 ? '，名冊上已經過了' : '，改選要在 ' + ymd(T.from) + ' 到 ' + ymd(T.end) + ' 之間辦'),
      (T.left < 0 ? '名冊上登記的任期已經過了 ' + span(-T.left) + '。\n• 已經改選的：請確認改選資料有沒有報縣府，名冊可能還沒更新。\n• 還沒改選的：請儘快辦理，並先打電話向承辦人員說明。' : '還有 ' + span(T.left) + '。理事、監事要在任期屆滿前一個月內改選（人民團體選舉罷免辦法第21條）；會員大會15日前要通知會員（人民團體法第26條）。') + (who ? '\n承辦人員：' + who + '。' : '') + '\n這是縣府名冊登記的日期；和協會自己的紀錄不同時，請洽承辦人員確認。',
      { groups: [r], dirMeta: meta(), statutes: [{ title: '人民團體選舉罷免辦法第21條', source: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093' }, { title: '人民團體法第26條', source: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091' }], actions: [{ label: '算改選每一步的日期', view: 'meet', sub: 'm-dates' }, { label: '改選要準備的文件', view: 'apply', sub: 'm-elect' }] });
    return base('「' + r.n + '」的名冊資料', '這是縣府名冊上登記的資料；有變動還沒更新的，請洽承辦人員。', { groups: [r], dirMeta: meta() });
  }
  /* 「東港有什麼協會」「潮州的公會有幾個」：說了鄉鎮和團體的種類，直接列那個鄉鎮的名單 */
  const KINDOF = [[/社區發展協會|社區協會|社區/, '社區發展協會'], [/合作社/, '合作社'], [/公會|職業團體/, '職業團體'], [/協會|學會|社會團體/, '社會團體'], [/團體|社團|組織/, '']];
  function townList(q) {
    const town = townsOf(q); if (!town || typeof dirRender !== 'function') return null; const t = tidy(q); if (t.length > 22 || RULE.test(t)) return null;
    const base2 = nfk(town).slice(0, -1), m = t.match(new RegExp('^(?:請問|想問|我想知道)?(?:屏東縣?)?(?:' + nfk(town) + '|' + base2 + ')(?:那邊|這邊|那裡|這裡)?(?:的)?(?:有|總共有|一共有)?(?:什麼|甚麼|幾個|多少(?:個)?)(?:樣的)?(社區發展協會|社區協會|社區|合作社|公會|職業團體|社會團體|協會|學會|團體|社團|組織)(?:呢|啊|嗎)?$')); if (!m) return null;
    const k = KINDOF.find(([re]) => re.test(m[1])), o = { kw: '', t: k ? k[1] : '', c: '', d: town }, res = searchDir(o, 50); return res && res.total ? dirRender(q, o, res, { kind: 'dir' }) : null;
  }
  function dirAsk(q) {
    if (!STORE.dir.rows.length) return null; const raw = String(q || ''); if (raw.length > 40) return null;
    try { const M = window.MultiAskCore; if (M && M.split(raw)) return null; } catch (e) {}                       // 一句問了好幾件事：拆開以後再各自查
    const m = mineAnswer(raw); if (m) return m; const s = statsOf(raw); if (s && !townsOf(raw)) return statsAnswer(s); return townList(raw) || topicAnswer(raw);
  }
  const prevGap = root.gapAnswer;
  root.gapAnswer = function (q) { let r = null; try { r = dirAsk(q); } catch (e) { r = null; } return r || (typeof prevGap === 'function' ? prevGap(q) : null); };

  /* ===== 首頁：我的團體 ===== */
  const box = document.createElement('div'); box.className = 'svc mygroup'; box.id = 'mygroup';
  const findRows = kw => { const k = nfk(kw).replace(/\s/g, ''); if (k.length < 2) return []; const r = searchDir({ kw: k }, 60); return r.fuzzy ? r.rows.slice(0, 6) : r.rows.slice(0, 8); };
  function draw(open) {
    if (!STORE.dir.rows.length) return; const v = load(), r = myRow();
    if (v && r) {
      const T = termOf(r), st = staffForGroup(r), soon = T && T.rule && T.left <= 120, call = st ? telHref(st.tel, st.ext) : '';
      box.innerHTML = '<h2>我的團體</h2><div class="mg-card' + (soon ? ' is-soon' : '') + '"><p class="mg-name">' + E(r.n) + '</p><dl>'
        + (T ? '<dt>這一屆</dt><dd>' + E((r.term || '').split('（')[0]) + '，到 ' + ymd(T.end) + '<small>' + (T.left >= 0 ? '還有 ' + span(T.left) : '名冊上已經過了 ' + span(-T.left)) + '</small></dd>' + (T.rule ? '<dt>改選</dt><dd>' + (T.left >= 0 ? ymd(T.from) + ' 到 ' + ymd(T.end) + ' 之間' : '已經改選的，請確認有沒有報縣府；還沒改選的，請儘快洽承辦人員') + '</dd>' : '') : '')
        + (st ? '<dt>承辦</dt><dd>' + E(st.name) + (call ? '　<a href="' + call + '">' + E(st.tel || '') + (st.ext ? ' 轉 ' + E(st.ext) : '') + '</a>' : '') + '</dd>' : '') + '</dl><div class="mg-act">'
        + (T && T.rule ? '<button type="button" class="btn small" data-mg="dates">算改選的日期</button>' : '') + '<button type="button" class="btn ghost small" data-mg="card">看完整資料</button><button type="button" class="mg-link" data-mg="change">換一個團體</button><button type="button" class="mg-link" data-mg="drop">移除</button></div></div>';
    } else {
      box.innerHTML = '<h2>記下您的團體</h2><p class="mg-lead">選一次就好。這裡會顯示任期到哪一天、什麼時候要改選、承辦人是誰；問小屏「我們協會什麼時候要改選」也會直接回答。</p>' + (v ? '<p class="mg-lead">名冊裡找不到「' + E(v.n) + '」，請重新選一次。</p>' : '')
        + (open ? '<label class="mg-lab" for="mg-q">輸入團體名稱裡的幾個字</label><input id="mg-q" type="text" maxlength="30" autocomplete="off" placeholder="例如：登山協會"><div class="mg-list" role="listbox" aria-label="找到的團體"></div><p class="meta">只記在這台手機或電腦，不會傳出去，隨時可以移除。</p>' : '<button type="button" class="btn ghost" data-mg="open">選我的團體</button>');
      const i = box.querySelector('#mg-q'); if (i) { const list = box.querySelector('.mg-list'); let tm = 0; i.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { const l = findRows(i.value); list.innerHTML = l.length ? l.map((g, k) => '<button type="button" role="option" data-pick="' + E(g.n) + '" data-r="' + E(g.r || '') + '"><b>' + E(g.n) + '</b><small>' + E([g.d, g.c || g.t].filter(Boolean).join('　')) + '</small></button>').join('') : i.value.trim().length > 1 ? '<p class="meta">找不到，請改用名稱中間的兩三個字。</p>' : ''; }, 180); }); }
    }
  }
  function remember(n, r) { save({ n, r: r || '' }); if (window.Dialogue && window.Dialogue.state) { window.Dialogue.state.group = ''; } tellDialogue(); draw(); }
  box.addEventListener('click', e => {
    const p = e.target.closest('[data-pick]'); if (p) { remember(p.dataset.pick, p.dataset.r); box.scrollIntoView({ block: 'nearest' }); return; }
    const b = e.target.closest('[data-mg]'); if (!b) return; const k = b.dataset.mg, r = myRow();
    if (k === 'open' || k === 'change') { if (k === 'change') { save(null); } draw(true); const i = box.querySelector('#mg-q'); if (i) i.focus(); }
    else if (k === 'drop') { save(null); const S = window.Dialogue && window.Dialogue.state; if (S && S.groupSrc === 'self') { S.group = ''; S.groupSrc = ''; } draw(); }
    else if (k === 'card' && r) { ask(r.n); }
    else if (k === 'dates' && r) { const t = document.querySelector('#m-dates'); goTo('meet', 'm-dates'); if (t && window.SiteTools && window.SiteTools.dates) window.SiteTools.dates('term', r.te); }
  });
  function mount() { const at = document.getElementById('monthtip'); if (!at || box.parentNode) return; at.before(box); draw(); tellDialogue(); }
  (function wait(n) { if (STORE.loaded && STORE.dir.rows.length) mount(); else if (n < 200) setTimeout(() => wait(n + 1), 150); })(0);

  /* 名冊卡片上的「記為我的團體」 */
  if (typeof groupCard === 'function') {
    const card = groupCard;
    groupCard = function (r) { const h = card.apply(this, arguments); try { if (!live(r)) return h; const v = load(), on = v && v.n === r.n; return h.replace(/<\/div>\s*$/, '<p class="mg-mark">' + (on ? '這是您記下的團體' : '<button type="button" data-mark="' + E(r.n) + '" data-r="' + E(r.r || '') + '">記為我的團體</button>') + '</p></div>'); } catch (e) { return h; } };
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mark]'); if (!b) return; remember(b.dataset.mark, b.dataset.r); b.parentNode.textContent = '記下來了，首頁會顯示任期和改選期間'; });

  const css = document.createElement('style');
  css.textContent = '.mygroup .mg-lead{margin:0 0 14px;color:var(--muted);max-width:46em}.mg-card{border:2px solid var(--leaf);border-radius:18px;background:var(--surface);padding:18px 20px}.mg-card.is-soon{border-color:var(--primary)}.mg-name{margin:0 0 10px;font-size:1.2rem;font-weight:700;line-height:1.5}.mg-card dl{display:grid;grid-template-columns:4.2em 1fr;gap:6px 10px;margin:0}.mg-card dt{color:var(--muted)}.mg-card dd{margin:0}.mg-card dd small{display:block;color:var(--muted)}.mg-act{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:16px}.mg-link,.mg-mark button{font:inherit;font-weight:700;color:var(--primary);background:none;border:0;padding:8px 0;min-height:42px;cursor:pointer;text-decoration:underline;text-underline-offset:4px}.mg-lab{display:block;font-weight:700;margin-bottom:6px}#mg-q{width:100%;max-width:520px;border:2px solid var(--line);background:var(--surface);border-radius:14px;padding:12px 16px;font-size:1.02rem}#mg-q:focus{border-color:var(--primary);outline:none}.mg-list{display:grid;gap:8px;margin-top:10px;max-width:520px}.mg-list button{text-align:left;font:inherit;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:12px;padding:10px 14px;min-height:48px;cursor:pointer}.mg-list button:hover,.mg-list button:focus-visible{border-color:var(--primary)}.mg-list small{display:block;color:var(--muted)}.mg-mark{margin:8px 0 0;color:var(--muted);font-size:.95rem}'
    /* 2026-12-25：手機上的查詢結果縮短——類別和鄉鎮市排成同一行的小標籤，電話和承辦分機改成好按的按鈕 */
    + '@media (max-width:700px){#sresult .tablewrap{overflow:visible}#sresult table{min-width:0}#sresult table,#sresult tbody,#sresult tr,#sresult td{display:block}#sresult thead{display:none}#sresult tr{border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:0 0 12px;background:var(--bg)}#sresult td{border:0;padding:3px 0;font-size:1rem}#sresult td:first-child{font-size:1.06rem;padding-bottom:6px}#sresult td[data-l]{display:grid;grid-template-columns:4.6em 1fr;gap:8px}#sresult td[data-l]::before{content:attr(data-l);color:var(--muted)}#sresult td:empty{display:none}#sresult td a{display:inline-block;padding:4px 0}#sresult tr{display:flex;flex-wrap:wrap;gap:2px 8px;align-items:center}#sresult td{flex:1 0 100%}#sresult td:nth-child(2),#sresult td:nth-child(3){flex:0 0 auto;display:inline-block;padding:3px 11px;margin:2px 0 6px;border-radius:999px;background:var(--soft);color:var(--primary-t,var(--primary));font-size:.88rem;font-weight:700}#sresult td:nth-child(2)::before,#sresult td:nth-child(3)::before{content:none}#sresult td:nth-child(5){flex:0 1 auto;margin-right:6px}#sresult td:nth-child(6){flex:0 0 auto;display:block}#sresult td:nth-child(6)::before{content:none}#sresult td:nth-child(7){align-items:center}#sresult td:nth-child(6) a,#sresult td:nth-child(7) a{display:inline-flex;align-items:center;min-height:38px;padding:0 13px;border:1.5px solid var(--line);border-radius:12px;background:var(--surface);font-weight:700;text-decoration:none}#sresult td:nth-child(6) a::before{content:"\\260E";margin-right:6px}#sresult td:nth-child(7) span{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#sresult td:nth-child(7) br{display:none}}';
  document.head.append(css);
  window.MyGroup = { row: myRow, remember, clear: () => { save(null); draw(); }, draw };
})(typeof window !== 'undefined' ? window : globalThis);
