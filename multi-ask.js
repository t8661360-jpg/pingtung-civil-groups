/* 一次問好幾件事（2026-12-22 第二輪）
   民眾常把兩三件事放在同一句：「我們快要改選了，通知要幾天前寄，還要準備什麼資料」「理事長可以連任幾次，那理事咧」。
   原本由把關層事後拆題，只認得一部分句型，後半句省略了主題（「還要準備什麼」「那理事咧」「過期沒改會不會被罰」）就答不到，
   或只答一半；雲端核對時，答案有答到其中一件也會判定「有回答」。這一層在回答之前就先拆開：
   1. 拆：依標點、「還有／另外／那」和疑問詞，把句子分成幾個問題；前面只是在講情況的，留給後面的問題當背景。
   2. 還原：後面省略的主題，用對話層「接著上一題」的同一套方法補回來（還要準備什麼資料→改選要準備什麼資料）。
   3. 找答案：每一件分別到已核對的規則和題庫找，答案要真的講到那一件才算數；正式網站再請 Claude 一件一件核對。
   4. 回答：一件一張卡片，先講結論，詳細說明可以收合；兩件其實是同一則答案時，只顯示一次。
   只重組站內已核對的答案，不新增內容；有一件沒把握，就明白說是哪一件。
   題庫裡一字不差的題目、人工寫好的「兩件事」答案，照原本的流程。測試：test-20261222-multi.cjs */
(function (root) {
  'use strict';
  const nfk = s => String(s == null ? '' : s).normalize('NFKC').replace(/臺/g, '台').replace(/記錄/g, '紀錄').trim();
  const bare = s => nfk(s).toLowerCase().replace(/[\s，,。、．.？?！!；;：:「」『』“”"'（）()【】\[\]~～…\-—_]/g, '');
  /* ===== 一、拆題 ===== */
  const QW = /[嗎呢咧]|怎麼|怎樣|如何|什麼|甚麼|啥|哪|多少|多久|多大|多長|幾|誰|能不能|可不可以|要不要|是不是|有沒有|會不會|行不行|好不好|算不算|需不需要|該不該|是否|可否|能否|何時|為何|差在/;
  // 「好幾年沒改選」「什麼都沒交接」「幾乎」是在講情況，不是在問
  const plainState = c => c.replace(/(?:都是|就是|只有|全是|還是|總是|老是|永遠是)(?:那|這)?幾(?:個|位)(?:人)?|(?:那|這)幾(?:個|位)(?:人)?(?=在|說了算|決定|把持)/g, '').replace(/(?:\d|十|百|好|最近|這|(?<![提之以])前|(?<!最)近|過去|已經|沒)幾(?:年|個月|次|屆|天|個|位|人|萬|千|百|塊|元|歲|筆|件|份|家|戶|場)|(?<![要該得早晚慢少提])幾(?:年|個月|天)(?:前|來|了|沒)|(?<=跟|和|與|找|約|我們|有)幾(?:個|位)(?:好)?(?:朋友|同事|鄰居|同學|志同道合|伙伴|夥伴|會員|社員|長輩|志工)(?!可以|要|能|才)|幾乎|咧(?=[欲講做想要問辦])/g, '').replace(/(?:什麼|甚麼|啥|誰|哪裡|怎麼)(?:都|也)/g, '').replace(/沒(?:有)?什麼|不怎麼|不管(?:怎麼|如何|什麼|誰)/g, '');
  const isQ = c => QW.test(plainState(c)) && bare(c).length >= 2;
  const twoQ = t => (String(t || '').match(/[？?]/g) || []).length >= 2;
  const TAG = /^(?:那|那麼)?(?:這樣|那樣|這|如此)?(?:子)?(?:是|也|就|都|還|到底|算)*(?:可以|可不可以|能不能|行|行不行|好|好不好|對|對不對|合法|違法|有效|算數|合理|正確|ok|沒關係|有關係|要緊|有影響|符合規定|合規定|沒問題|會不會有問題|有沒有問題|會有問題|會不會怎樣|會怎樣|會不會違法|會不會被罰)(?:嗎|吧|呢|不行|不可以)?$/i;
  const LEAD = /^(?:那麼|那|然後|還有|另外|而且|再來|以及|順便(?:問一下|請問)?|請問(?:一下)?|想請問|我想(?:請)?問|對了|所以|但是|可是|不過|第[一二三](?:個(?:問題)?(?:是)?|點(?:是)?)?(?=[，,、：:\s])|第[一二三]個(?:問題)?是|再者|還想(?:請)?問|也想(?:請)?問)+[，,、\s]*/;
  function split(raw) {
    let t = nfk(raw).replace(/\s+/g, '，');
    if (t.length < 9 || t.length > 160) return null;
    t = t.replace(/([嗎呢]|咧(?![欲講做想要問辦]))(?=[一-鿿]{4,})/g, '$1，');
    t = t.replace(/(還有|另外|順便(?:問一下|請問)?|以及|然後|再來|而且)(?=[一-鿿]{3,})/g, (m, w, i) => { const before = t.slice(0, i).split(/[，,。？?！!；;]/).pop(); return before.length >= 4 && isQ(before) ? '，' + w : m; });
    t = t.replace(/(任期|一任|一屆)(是|有|為)?(幾年|多久|多長)(?=(?:又|還)?(?:可以|可不可以|能不能|能|最多)?(?:連任|做幾|當幾|連選))/g, '$1$2$3，');
    t = t.replace(/(開一次|開幾次)(?=(?:要|需要|得)?(?:幾|多少|怎麼|準備|通知))/g, '$1，');
    t = t.replace(/((?:幾個人|幾人|多少人|多少錢|幾天|幾次|誰)[一-鿿]{0,4})(?:跟|和|與)(?=(?:要|需要|可以|怎麼|多久|幾|多少)[一-鿿]{2,})/g, '$1，');
    const segs = t.split(/[，,。；;？?！!]+/).map(x => x.trim()).filter(Boolean);
    const parts = []; let ctx = [];
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i].replace(/^(.{2,14}?)(?:又是?(?:怎麼?樣|如何|怎麼算|怎麼規定)|(?:是不是|會不會|有沒有)?也(?:是|都)?(?:一樣|這樣|相同|同樣)(?:嗎|呢)?|(?:也)?(?:可以|能|可不可以|能不能)?(?:也)?(?:這樣|這麼|比照|照這樣)(?:做|辦|處理)(?:嗎|呢)?)$/, (x, a) => /理事|監事|會員|社員|協會|公會|合作社|工會|社區|大會|總幹事|會計|志工/.test(a) && !/怎|幾|多|可以|要/.test(a) ? a + '呢' : x), core = s.replace(LEAD, '');   // 「公會理事長可以連任嗎，協會理事長又是怎樣」＝「協會理事長呢」
      if (!bare(core)) continue;
      const last = parts[parts.length - 1];
      if (/^(?:還是|或是|或者|或(?!許))/.test(s) && last && !ctx.length) { last.say += '，' + s; continue; }                       // 「要寄掛號，還是平信就好」是同一個問題的兩個選項
      if (TAG.test(core)) { if (ctx.length) { parts.push({ ctx: ctx.slice(0, -1).join('，'), say: ctx[ctx.length - 1] + '，' + core, raw: s }); ctx = []; } else if (last) last.say += '，' + core; else ctx.push(s); continue; }
      if (last && !ctx.length && /^(?:要|該|應該|到底)*(?:怎麼辦|怎麼處理|怎麼做|怎麼弄|如何處理)(?:呢|才好|比較好)*$/.test(core)) { last.say += '，' + core; continue; }
      if (parts.some(x => bare(x.say) === bare(core))) continue;                                                // 同一句重複打了兩次
      /* 2026-12-25：「理事長一直不開會，請問可以怎麼處理，可以自己召開嗎」——前一件只是泛問怎麼辦，後面才是真正想問的做法，算同一個問題，不拆 */
      if (last && !ctx.length && isQ(s) && /^(?:請問|想問|想請問)?(?:這樣|那|我們|會員|大家)?(?:可以|該|要|應該|到底|能)*(?:怎麼辦|怎麼處理|怎麼做|如何處理|怎麼解決|怎麼應對)(?:呢|才好|比較好)*$/.test(bare(last.raw || '')) && /^(?:那|請問)?(?:我們|會員|大家)?(?:可以|能不能|可不可以|能|是不是可以|是否可以)(?:自己|自行|直接|私下|另外)/.test(core) && bare(core).length <= 14) { last.say += '，' + core; continue; }
      /* 2026-12-25：「改選結果要公告嗎，要公告幾天」「紀錄要保存嗎，要保存幾年」——後面只是同一件事接著問多久，算同一個問題，不拆 */
      if (last && !ctx.length) { const m = bare(core).match(/^(?:那)?(?:還)?(?:要|需要|應該|該|得)?(公告|公布|公佈|張貼|保存|保留|保管)(?:幾天|幾日|多久|幾年|幾個月|到什麼時候|到何時)(?:嗎|呢)?$/); if (m && new RegExp('(?:要|需要|應該|該|得|可以|必須)(?:不要)?' + m[1] + '(?:嗎|呢)?$').test(bare(last.say))) { last.say += '，' + core; continue; } }
      /* 每日巡檢 2026-12-30：「申請補助被退件怎麼辦 可以重送嗎」——後面只是問同一件退件能不能再送，算同一個問題，不拆 */
      if (last && !ctx.length && /^(?:那)?(?:可以|可不可以|能不能|能|還能|還可以)(?:再|重新|重)(?:送|申請|提出?|寄|送件|補送)(?:一次)?(?:嗎|呢)?$/.test(bare(core)) && /(退件|退回|駁回|不核准|沒通過|沒過|被退)/.test(bare(last.say))) { last.say += '，' + core; continue; }
      /* 2026-12-25：「一定要先成立協會嗎，還有別的選擇嗎」——後面只是問同一件事有沒有別的做法，算同一個問題，不拆 */
      if (last && !ctx.length && /^(?:有沒有|有)?(?:別的|其他的?)(?:選擇|方式|方法|辦法)(?:嗎|呢)?$/.test(bare(core))) { last.say += '，' + s; continue; }
      if (isQ(s)) { parts.push({ ctx: ctx.join('，'), say: core, raw: s }); ctx = []; } else ctx.push(s);
    }
    if (ctx.length && parts.length) parts[parts.length - 1].tail = ctx.join('，');
    if (parts.length < 2) return null;
    return parts.slice(0, 4);
  }

  /* ===== 二、這則答案有沒有講到這一件 ===== */
  const FN = /幾個人到|幾個人|幾人|個人到|才能|才可以|才會|才算|才夠|才行|哪一天|哪天|每一次|每次|一次|可不可以|可以|能不能|能否|是不是|有沒有|會不會|要不要|需不需要|怎麼辦|怎麼樣|怎麼|如何|怎樣|什麼時候|什麼|甚麼|哪些|哪裡|哪個|哪|多少|多久|多長|幾|誰|一定|需要|應該|必須|請問|還要|還有|另外|到底|我們|你們|他們|自己|人家|如果|萬一|的話|之後|以後|之前|以前|直接|或是|或者|以及|那邊|這邊|東西|大概|差不多|最多|最少|至少|天內|天前|送到|送給|送出|講清楚|負責|經過|(?<![大事協學公工開])會(?![員費址議計務籍長])|[嗎呢咧吧啊喔的了是在有要能也都就還又再把被給跟和與或及去來說個位]/g;
  // 說法不同、意思相同的：民眾的話裡有左邊，答案裡有右邊，就算有講到
  const SAME = [[/候選|參選|被選/, /參選|候選|被選/], [/期限|時限|多久/, /\d+\s*(?:日|天|個月)內|[一二三四五六七八九十百兩]+\s*(?:日|天|個月)內/], [/沒寫|沒有寫|沒訂|沒有訂|沒規定/, /要先.{0,8}章程|章程.{0,8}(?:訂|寫)|沒有明文|沒有(?:寫|訂)/], [/一定要|可以不|必須|可不可以不/, /不一定|可設可不設|可以不|不用|不能沒有|要設|應該?設|均應|沒有規定一定|一定要/], [/幫幾個|代幾個|幾張委託/, /代理/], [/代替|代理|幫.{0,4}(?:開會|出席|投票)|找人|別人來/, /委託|代理/], [/收掉|倒|結束|不做/, /解散|清算/], [/搬|換地方/, /會址|遷/], [/漲價|調漲|調整|改多/, /會費|數額|調整/], [/罰|怎樣|後果|怎麼樣/, /罰|處分|警告|限期|解除|解職|視同|撤|廢止|指定|不予|無效/], [/錢|費/, /元|費|錢|款|經費|開銷/], [/你們|縣府|縣政府|政府/, /縣府|主管機關|社會處/], [/資料|文件|東西|附/, /文件|紀錄|名冊|簡歷|表|書|影本/], [/補(?:上來|進來|人)|補選/, /遞補|補選/], [/開除|踢|除名/, /除名/], [/薪水|薪資|人事費|酬勞|領錢/, /無給|薪|酬|出席費|待遇|人事費|津貼/], [/太太|老婆|先生|家人|親戚|兒子|女兒|夫妻/, /配偶|親屬|親等|夫妻|家人/], [/算數|有效|無效|作廢/, /有效|無效|效力|影響決議|撤銷/], [/要換|換嗎|換發|換新/, /換|變更|更新|重新/], [/登報/, /登報|公告|新聞紙/], [/假單|請假/, /請假/], [/當地|戶籍|住/, /戶籍|居住|設籍|組織區域/], [/報稅|繳稅|稅/, /稅/], [/申訴|不服/, /反映|異議|訴願|說明理由|救濟/], [/保證/, /保證/], [/同意|批准|點頭|核准|通過/, /同意|決議|通過|核准|核備/], [/上任|就任|接任|上台/, /就任|接任|起算|任期從/], [/不做了|不幹|不想做|不當了|不想當/, /辭職|辭任|解任/], [/蓋章|用印/, /蓋.{0,8}章|用印/], [/定存/, /定存|定期/]];
  // 常見的名詞先切開：「合作社監事」不會切出「社監」，「協會辦理事長選舉」不會切出「辦理」這種假的關鍵字
  const SEGW = /(社區發展協會|人民團體|會員代表大會|會員大會|社員大會|合作社|理事主席|理事長|理事會|監事會|總幹事|會員代表|同業公會|協會|公會|會員|社員|理事|監事|大會|縣政府|政府|補助)/g;
  const words = t => [...new Set(nfk(t).replace(/理監事/g, '理事監事').replace(/(投票|表決|選舉)權/g, '$1').replace(/候選人/g, '候選').replace(SEGW, ' $1 ').replace(FN, ' ').split(/[^一-鿿0-9a-z]+/i).map(bare).filter(x => x.length >= 2 || /[捐還告賣買借租騙偷賠罵打]/.test(x)).flatMap(x => { if (x.length === 1) return [x]; const o = []; for (let i = 0; i + 2 <= x.length; i++) o.push(x.slice(i, i + 2)); return o; }))];
  const PLAINW = /^(?:社區|區發|發展|展協|協會|會員|員大|大會|理事|事會|監事|團體|社團|合作|作社|公會|社員)$/; // 到處都有的字，不能拿來判斷有沒有講到
  const keyw = t => { const a = words(t), b = a.filter(x => !PLAINW.test(x)); return b.length ? b : a; };
  // 這幾種人各有各的規定：問的是總幹事、志工，答案卻沒提到，就不是在回答這一件
  const WHO = [[/總幹事|秘書長|員工|工作人員/, /總幹事|秘書長|工作人員|聘僱|員工|勞工/], [/志工/, /志工|志願服務/], [/候補/, /候補|遞補/], [/發起人/, /發起人/], [/顧問/, /顧問/], [/會計|出納/, /會計|出納|財務人員|人事費/], [/村里|里長|村長/, /村|里長|公所/], [/農會|漁會/, /農會|漁會/]];
  const MEETW = ['大會', '理事會', '監事會'], meetIn = (say, all) => MEETW.every(m => !say.includes(m) || all.includes(m));
  let weigh = () => 1; // 網頁上改用題庫裡的稀有程度：「合辦」「巡守隊」比「協會」「會員」重要
  const share = (w, inIt) => { let n = 0, k = 0; for (const x of w) { const v = weigh(x); n += v; if (inIt(x)) k += v; } return n ? k / n : 0; };
  const NUMQ = [[/幾年/, /(?:\d+|[一二兩三四五六七八九十半]+)\s*年(?!度)|沒有.{0,12}(?:期限|年限|年數)/], [/幾天|多久|幾個月|多長/, /(?:\d+|[一二兩三四五六七八九十半]+)\s*(?:日|天|個月|年|週)|沒有.{0,12}(?:期限|年限|時間|多久|天數)|屆滿|隨時|當天/], [/什麼時候|何時|期限|多快|來得及/, /(?:\d+|[一二兩三四五六七八九十半]+)\s*(?:日|天|個月|年|週)|屆滿|任期|期限|隨時|當天|之前|以前/], [/哪裡|去哪|向誰|跟誰講|找誰|哪個單位|哪一個單位|哪個機關/, /法院|縣府|縣（市）政府|主管機關|公所|國稅局|社會處|銀行|內政部|衛福部|勞保局|承辦/], [/幾個人|幾人|多少人|幾位|人數|找幾個|幾個理事|幾個監事|幾票|多少票/, /過半|三分之|分之|\d+\s*(?:人|位|票)|[一二三四五六七八九十]+\s*(?:人|位)/], [/多少錢|花多少|費用|要(?:花|付|繳|收)?錢嗎|花錢|要錢/, /元|費用|開銷|金額|經費|資本額|規費|收費/], [/誰/, /理事長|理事會|監事會|大會|會員|負責人|召集人|縣府|承辦|委員|團體|主席/], [/準備|附哪|附什麼|帶什麼|哪些(?:文件|資料|東西)|什麼(?:文件|資料|東西)/, /文件|紀錄|名冊|簡歷|表|書|影本|證/]];
  // 0～1：答案講到這一件的程度。沒有自己的字（「要多久」）的，看問的類型有沒有答到
  function fit(ans, say, topic) {
    if (!ans || !ans.title) return 0;
    const all = bare(ans.title + '\n' + (ans.summary || '') + '\n' + (ans.steps || []).map(x => Array.isArray(x) ? x.join('') : x).join('') + (ans.docs || []).join('')), w = keyw(say);
    const same = SAME.filter(([a]) => a.test(say)), ok = same.filter(([, b]) => b.test(all)).length;
    const s1 = w.length ? Math.min(1, share(w, x => all.includes(x)) + (same.length ? 0.45 * ok / same.length : 0)) : 0.7;
    const need = NUMQ.filter(([a]) => a.test(say)), s2 = need.length ? need.filter(([, b]) => b.test(all)).length / need.length : 1;
    const tw = words(topic || ''), s3 = tw.length ? Math.min(1, tw.filter(x => bare(ans.title).includes(x)).length / Math.min(3, tw.length)) : 1;
    const v0 = 0.5 * s1 + 0.3 * s2 + 0.2 * s3 - (same.length && !ok ? 0.12 : 0), v = need.length && !s2 ? Math.min(v0, 0.6) : v0;  // 問幾年、多少錢，答案裡卻沒有：不能算很切題
    return (w.length && s1 < 0.34) || !whoOk(ans, say) ? Math.min(v, 0.36) : v;                            // 自己的關鍵字幾乎都沒講到、或講的是別種人：不是在回答這一件
  }
  const whoOk = (ans, say) => {
    const all = ans.title + (ans.summary || '') + JSON.stringify(ans.steps || []); if (!WHO.every(([a, b]) => !a.test(say) || b.test(all))) return false;
    return words(say).some(x => !PLAINW.test(x)) || !MEETW.some(m => say.includes(m) && !all.includes(m));     // 「合作社監事可以不來開大會嗎」：答案通篇沒提到大會，就不是在回答這一件
  };
  // 問公會、合作社、工會的，答案卻通篇沒提到：那是一般協會的規定，不能拿來答
  const KINDW = [[/合作社|社員/, /合作社|社員|社股|股金/], [/工會/, /工會/], [/公會/, /公會|職業團體|商業團體|工業團體|同業|執業/], [/教育會/, /教育會/], [/自由職業/, /自由職業|執業|職業團體/]];
  const kindOk = (ans, q) => KINDW.every(([a, b]) => !a.test(q) || b.test(ans.title + (ans.summary || '')));
  // 後面那一件沒有再講一次是哪一種團體（「合作社理事可以領出席費嗎，理事主席可以領薪水嗎」）：沿用前面講的那一種
  const GROUPW = /社區發展協會|協會|社團|合作社|社員|公會|工會|教育會|農會|漁會|基金會|商業會|工業會/;
  function sameKind(ans, p, parts) {
    const own = (p.ctx || '') + p.say; if (GROUPW.test(own)) return true;
    const first = parts.map(x => (x.ctx || '') + x.say).find(x => GROUPW.test(x)) || '', ks = KINDW.filter(([a]) => a.test(first)).slice(-1); if (ks.length !== 1 || /協會|社團/.test(first)) return true;
    const t = ans.title + (ans.summary || ''); if (/自由職業/.test(first) && /商業團體法|資本額/.test(t)) return false; if (/合作社/.test(first) && /協會|社會團體/.test(ans.title) && !/合作社|社員/.test(ans.title)) return false; return ks[0][1].test(t) || (!/合作社|社員/.test(first) && !/協會|社會團體/.test(t));    // 公會：通篇只講協會的不能用；合作社：一定要是合作社的規定
  }
  /* ===== 三、每一件還原成完整的問題，再找答案 =====
     h：{ core（DialogueCore）, bank, LU, dry, dryText, has, lookup（問句→答案物件，沒有就 null）, now } */
  const HAND = /^您(?:一次)?問了(?:兩|三|好幾)件事/;
  // 前面在談哪一件要辦的事：用題庫慣用的說法接後半句（「我們快要改選了…還要準備什麼資料」→「改選要準備什麼資料」）
  const EVENT = [[/成立大會/, '成立大會'], [/解散|收掉|結束協會|不想?辦了|關掉/, '協會解散'], [/會址|會所|遷址|換地址|(?<!(?:會員|社員|我|他|她|人|家)[一-鿿]{0,4})搬(?!家|到外縣市|去外縣市)/, '協會搬會址'], [/改名|名稱|名字/, '協會改名'], [/章程/, '修改章程'], [/退會|退出/, '會員退會'], [/入會|加入/, '入會'], [/除名|開除|踢/, '會員除名'], [/會費|年費/, '會費'], [/勸募|募款/, '勸募'], [/補助/, '申請補助'], [/成立|籌組|創立|創會/, '成立協會'],
    [/理事長.{0,6}(?:換人|換了|換)|換理事長|新理事長/, '換理事長'], [/(?:理事長|會長).{0,14}(?:過世|去世|往生|死亡)|(?:過世|去世|往生).{0,10}(?:理事長|會長)/, '理事長過世'], [/理事長.{0,6}(?:辭|不做)/, '理事長辭職'], [/(?:理事|監事).{0,6}(?:辭|不做)/, '理事辭職'], [/補選/, '補選'], [/改選|選舉|換屆/, '改選'], [/理監事聯席/, '理監事聯席會議'], [/理監事會/, '理監事會'], [/監事會/, '監事會'], [/理事會/, '理事會'], [/會員(?:代表)?大會|開大會|大會/, '會員大會'], [/立案證書/, '立案證書'], [/收據/, '收據'], [/決算|財務報表|報表/, '決算'], [/預算/, '預算']];
  const EVKEY = { 協會解散: /解散|清算/, 協會搬會址: /會址|搬/, 協會改名: /名稱|改名/, 修改章程: /章程/, 會員退會: /退會|出會/, 入會: /入會/, 會員除名: /除名/, 會費: /會費/, 勸募: /勸募|募款/, 申請補助: /補助/, 成立協會: /成立|籌組|立案|發起/, 換理事長: /理事長/, 改選: /改選|選舉/, 補選: /補選/, 理監事聯席會議: /聯席/, 理監事會: /理事會|監事會/, 監事會: /監事/, 理事會: /理事/, 會員大會: /大會/, 立案證書: /證書/, 收據: /收據|憑證/, 決算: /決算|報表/, 預算: /預算/, 理事長過世: /過世|往生|死亡|出缺/, 理事長辭職: /辭職|出缺/, 理事辭職: /辭職|出缺|遞補/, 成立大會: /成立大會|立案/ };
  const eventOf = t => { const e = EVENT.find(([re]) => re.test(t)); return e ? e[1] : ''; };
  const OPEN = /^(?:還|也|又|就|都|到底|一定|應該|需要|可以|可不可以|能不能|能|要不要|要|會不會|會|需不需要|是不是|是否|有沒有|有|怎麼|如何|多久|多少|幾|什麼|誰|哪|沒有?|不)/; // 一開頭就是「可以、要、沒有…」：主詞省略了，要靠前一句才完整
  function candidates(p, i, parts, h) {
    const C = h.core, out = [], add = x => { const y = nfk(x).replace(/^[，,]+|[，,]+$/g, ''); if (bare(y).length >= 4 && y.length <= 90 && !out.includes(y)) out.push(y); };
    const own = (p.ctx ? p.ctx + '，' : '') + p.say;
    if (!i) { add(own + (p.tail ? '，' + p.tail : '')); if (p.ctx) { add(p.say); const e = eventOf(p.ctx); if (e && !p.say.includes(e)) add(e + p.say); } return out; }
    const prev = parts[i - 1], first = parts[0], prevQ = prev.full || prev.say;
    // 「臨時動議可以改選嗎，可以改章程嗎」「會員名冊要給誰看，可以拒絕給嗎」：主詞和前一句相同，直接接在前一句的主詞後面
    if (!p.ctx && OPEN.test(p.say)) { const m = prevQ.replace(/^(?:請問(?:一下)?|(?:我)?(?:想|要)(?:請)?(?:知道|問|了解|查)(?:一下)?|如果|那)/, '').match(/^([^，,]{2,14}?)(?=可以|可不可以|能不能|能夠|要不要|需要|需不需要|要(?!點|求|件)|會不會|是不是|有沒有|怎麼|如何|多久|幾|什麼|誰|哪)/); if (m && !/^(?:要|會|有|是|我|我們|你們)$/.test(m[1])) { p.subj = m[1]; add(m[1] + p.say); } }
    else if (!p.ctx && C && C.entsOf && /^(?:任期|名額|人數|資格|條件|費用|期限|時間|薪水|酬勞|流程|手續)/.test(p.say)) { const m = prevQ.replace(/^(?:請問(?:一下)?|(?:我)?(?:想|要)(?:請)?(?:知道|問|了解|查)(?:一下)?|如果|那)/, '').match(/^([^，,]{2,14}?)(?=可以|可不可以|能不能|能夠|要不要|需要|需不需要|要(?!點|求|件)|會不會|是不是|有沒有|怎麼|如何|多久|幾|什麼|誰|哪)/); if (m) add(m[1] + p.say); }
    /* 每日巡檢 2026-12-30：「改選完要送哪些資料給縣府 期限多久」——後半只問前一件（報送）的期限，不是改選日期：把前一句改成「要報縣府」再問期限 */
    if (!p.ctx && /^(?:那)?(?:期限|時限|期間)?(?:是|有|要|為)?(?:多久|多長|幾天|幾日|什麼時候|何時)(?:內|以內|之內|前)?(?:嗎|呢)?$/.test(bare(p.say)) && /(送|交|報)(哪些|什麼)/.test(prevQ) && !/(多久|幾天|幾日|期限|什麼時候|何時)/.test(prevQ)) { const r30 = prevQ.replace(/[？?]$/, '').replace(/(?:要|需要|得|應該)?(?:送|交|報)(?:哪些|什麼)(?:資料|文件|東西|書表|表件)?(?:給|到)?/, '要報'); if (r30 !== prevQ) out.unshift(nfk(r30 + '，' + p.say)); }
    // 「理事長一屆是幾年，可以改成兩年嗎」：要改的是前一句問的任期
    if (!p.ctx && /^(?:那)?(?:可以|可不可以|能不能|能)(?:改成?|改為|訂成?|訂為|變成|縮短成?|縮成|延長成?|延到)?[一二兩三四五六七八九十\d]+年(?:嗎|呢)?$/.test(p.say) && /任期|一屆|一任|每屆|做幾年|當幾年/.test(prevQ)) { p.subj = '任期'; p.term = nfk('任期' + p.say.replace(/^那/, '')); out.unshift(p.term); }
    if (C && C.plan) {
      const st = { prev: { q: prevQ, raw: prevQ, title: prev.ans ? prev.ans.title : '', root: first.full || prevQ, at: h.now }, group: '', groupSrc: '' };
      let r = null; try { r = (C.plan0 || C.plan)(p.raw && !p.ctx ? p.raw : p.say, st, { bank: h.bank, LU: h.LU, dry: h.dry, dryText: h.dryText, has: h.has, now: h.now }); } catch (e) { r = null; }
      if (r && r.type === 'follow') { add(r.text); if (r.kind === 'swap') { p.swap = true; return out; } (r.alts || []).forEach(add); }   // 「那理事咧」：只換對象，不用再猜別的說法
      if (r && r.type === 'fixed') add(r.text);
      p.solo = !!r && r.type === 'pass' && !r.maybe && !OPEN.test(p.say) && (C.hasTopic(p.say) || C.entsOf(p.say).length > 0) && C.own(p.say) >= 2; // 自己就說得清楚的一句：照原本的流程回答就好
    }
    // 「總幹事是誰聘的，可以由理事長的太太當嗎」：當什麼？當前面說的那個職務
    if (C && C.entsOf && /^(?:可以|可不可以|能不能|能)?(?:由|給|讓|找|請|叫)?[一-鿿]{1,9}(?:來)?(?:當|擔任|兼|做)(?:嗎|呢)?$/.test(p.say)) { const e = C.entsOf(prevQ).find(x => x.cat === 'role'); if (e) { p.solo = false; out.unshift(nfk(e.w + p.say)); } }
    add(own);
    { const e = eventOf(prevQ) || eventOf(first.full || first.say), e0 = eventOf(first.ctx || ''); for (const x of [e0, e]) if (x && !own.includes(x)) add(x + p.say); }
    if (C && C.coreOf) {
      const topic = C.coreOf(first.ctx ? first.ctx : first.full || first.say), near = C.coreOf(prevQ);
      for (const c of [topic, near]) if (c && c.length >= 2 && !own.includes(c)) { add(c + p.say); add(c + '，' + p.say); }
      const pe = C.entsOf ? C.entsOf(prevQ) : [], meet = pe.filter(e => e.cat === 'meeting' || e.cat === 'doc' || e.cat === 'role' || e.cat === 'money').map(e => e.w);
      for (const w of [...new Set(meet)].slice(0, 3)) if (!own.includes(w)) add(w + p.say);
      const grp = C.groupsIn ? C.groupsIn(first.full || first.say) : []; if (grp.length === 1 && grp[0] !== '協會' && !C.groupsIn(own).length) out.slice().forEach(x => { if (!C.groupsIn(x).length) add(C.withGroup(x, grp[0])); });
    }
    return out;
  }
  function resolve(raw, h) {
    const parts = split(raw); if (!parts) return null;
    const whole = h.lookup(raw); if (whole && HAND.test(String(whole.summary || '').trim())) return null;       // 已經人工寫好的兩件事答案
    const C = h.core, topicOf = p => { try { return C && C.coreOf ? C.coreOf(p.ctx || p.full || p.say) : ''; } catch (e) { return ''; } };
    // 2026-12-26 句子裡有日期、人數的：案情推理先把每個數字是什麼看清楚，算得出來的那幾件直接用它的答案，其餘照舊
    let cr = null; try { cr = root.CaseReason && root.CaseReason.assist ? root.CaseReason.assist(raw, parts, h.today ? { today: h.today } : null) : null; } catch (e) { cr = null; }
    parts.forEach((p, i) => {
      if (!i) p.solo = true;
      const ev = i ? eventOf(parts[0].ctx || '') || eventOf(parts[i - 1].full || parts[i - 1].say) : '', off = a => !p.solo && !p.swap && !eventOf(p.say) && ev && EVKEY[ev] && !EVKEY[ev].test(a.title + (a.summary || '')) ? (keyw(p.say).some(x => !/^(?:上限|下限|限制|規定|時間|地點|方式|格式|範例|流程|手續|條件|資格|期限|通知|申請|辦理)$/.test(x)) ? 0.18 : 0.5) : 0; // 接著問的那一件，答案要還在談同一件事；自己沒有關鍵字的（「要寫什麼東西嗎」）更要看這一點
      p.off = off;
      if (cr && cr.answers[i]) { p.ans = cr.answers[i]; p.f = 0.96; p.reasoned = true; p.full = (p.ctx ? p.ctx + '，' : '') + p.say; p.tried = []; return; }
      const cs = candidates(p, i, parts, h), topic = p.swap || !i ? '' : topicOf(parts[0]); let best = null; p.tried = [];
      p.rawq = raw; if (i && !p.swap) cs.push(raw);                                                                          // 整句一起問得到的答案，也可能正好在講這一件
      cs.forEach((c, k) => {
        const a = h.lookup(c); if (!a || !a.title || HAND.test(String(a.summary || '')) || !kindOk(a, c) || !sameKind(a, p, parts)) return;
        const again = parts.slice(0, i).some(x => x.ans && x.ans.title === a.title); if (again && c === raw) return;
        const f = p.swap ? 0.9 : p.term === c && /任期/.test(a.title) && !again ? 0.8 : (again ? -0.14 : 0) + fit(a, (p.ctx ? p.ctx + ' ' : '') + p.say, topic) + 0.03 * fit(a, c === raw ? '' : c, '') - k * 0.01 - off(a) + (p.subj && p.subj.length >= 3 && a.title.includes(p.subj) ? 0.15 : 0); p.tried.push([c, a.title, +f.toFixed(2)]);
        if (!best || f > best.f) best = { f, full: c, ans: a };
      });
      if (best && p.solo) { const own = p.tried.find(x => x[0] === (p.ctx ? p.ctx + '，' : '') + p.say + (!i && p.tail ? '，' + p.tail : '')); if (own && own[2] < best.f && own[2] >= 0.2 && best.f - own[2] < 0.12) { const a = h.lookup(own[0]); if (a) best = { f: own[2], full: own[0], ans: a }; } }
      if (best && (best.f >= 0.42 || (p.solo && whoOk(best.ans, (p.ctx || '') + p.say)))) { p.full = best.full; p.ans = best.ans; p.f = +best.f.toFixed(2); if (p.full === raw) { p.whole = true; p.full = cs.length > 1 ? cs[0] : p.say; } } else p.full = cs[0] || p.say;
    });
    return { raw, parts, whole, cr, exact: h.has(raw) || !!(h.two && h.two(raw)) };
  }
  /* 「那次的決議算數嗎」「那個議案還要再提嗎」：拆題時開頭的「那」被當成接話的語助詞拿掉了，找答案不受影響，但顯示出來會變成「次的決議算數嗎」；顯示時放回去 */
  const DEMO = /^(?:那麼(?=[多少久早晚快慢大小遠近貴高低長短])|那(?=[次個天時邊些位年場種裡樣屆筆張份件回段期間幾兩一二三四五六七八九十\d]))/;
  const shown = p => { const r = String((p && p.raw) || ''), m = r.match(DEMO); return m && r.slice(m[0].length) === p.say ? r : String((p && p.say) || ''); };
  const api = { split, fit, whoOk, words, isQ, bare, nfk, candidates, resolve, HAND, shown };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.MultiAskCore = api;

  /* ===== 四、接上網頁 ===== */
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof ask !== 'function' || typeof renderAnswer !== 'function') return;
  const qs = new URLSearchParams(location.search);
  if (qs.get('multi') === '0') return;
  const board = () => document.querySelector('#board'), LU = () => window.LocalUnderstand, D = () => window.Dialogue;
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bankOf = () => (typeof window.keywordQuestions === 'function' && window.keywordQuestions()) || [];
  const BADT = /難倒小屏|是不是要問|請選擇|查無符合|想先確認|暫時無法|找不到直接的答案/;
  const PLAIN = '理事長可以連任幾次'; // 一句不會留下「等您補充」狀態的普通問題，用來清掉背景查詢的狀態
  const NOANS = '（站內還沒有找到答案）', NUM = ['', '一', '兩', '三', '四'], sleep = ms => new Promise(r => setTimeout(r, ms));
  // 不顯示畫面，先看站內規則有沒有直接的答案（只用來挑哪一種還原最合適，正式的答案由 quiet 取得）
  function lookup(q, again) {
    try {
      for (const n of ['factCalc', 'gapAnswer']) { const r = typeof window[n] === 'function' ? window[n](q) : null; if (r && r.title) return r; }
      const r = typeof verifiedRoundAnswer === 'function' ? verifiedRoundAnswer(q, {}) : null;
      if (r && typeof r === 'object' && r.title && !BADT.test(r.title) && !r.unanswered) return r;
      if (again) return null;
      const c = typeof window.paraphraseCanon === 'function' ? window.paraphraseCanon(q) : '';
      if (c && bare(c) !== bare(q)) { const x = lookup(c, true); if (x) return x; }
      const b = LU() && LU().understand ? LU().understand(q, bankOf()) : null, t = b && (b.q || b);
      return typeof t === 'string' && bare(t) !== bare(q) ? lookup(t, true) : null;
    } catch (e) { return null; }
  }
  // 題庫裡完全沒出現過的字詞多半是口頭語（「到才」「講的」），不算重要；常見的（協會、會員）也比較不重要
  weigh = x => { try { if (x.length < 2) return 1; const I = LU().ensure(bankOf()), v = I.idf(x); return v >= Math.log(I.size + 1) - 0.01 ? 0.2 : Math.max(0.35, Math.min(1, v / 6.5)); } catch (e) { return 1; } };
  // 知識庫裡標題就是兩個問題的條目（題庫只收單一問題，這些不在題庫裡）
  let TWO = null; const twoTitle = q => { const rows = typeof STORE !== 'undefined' && STORE.kn && STORE.kn.rows || []; if (!TWO || TWO.n !== rows.length) TWO = { n: rows.length, s: new Set(rows.filter(r => twoQ(r.title)).map(r => bare(r.title))) }; return TWO.s.has(bare(String(q).replace(/^\s*【[^】]*】/, ''))); };
  const hooks = () => ({ two: twoTitle, core: window.DialogueCore, bank: bankOf(), LU: LU(), dry: D() ? D().dry : () => '', dryText: D() ? D().dryText : () => '', has: D() ? D().has : () => false, lookup, now: Date.now() });
  const nextAsk = ask, run = q => (window.askWithoutRoute || nextAsk)(q);
  // 一件一件找答案的期間，對其他層來說都是「還在回答」：不會插進來核對、也不會把半成品當成答案
  let lastTitle = '', lastSum = '', working = false; const luBusy = LU() && LU().busy ? LU().busy : () => false; if (LU()) LU().busy = () => working || luBusy();
  // 在背後照原本的流程完整回答一次（包括把關），畫面先不顯示；沒有直接答案就回傳 null
  async function quiet(q) {
    window.__quiet = true; window.__lastShown = null; const t0 = Date.now(); let same = 0, last = null;
    try {
      await run(q);
      let idle = 0;                                                                                          // 有些補充畫面不經過一般的答案流程：閒置一下子還沒有答案，就當作沒有
      while (Date.now() - t0 < 5000 && idle < 15) {
        const L = window.__lastShown, bz = (typeof busy !== 'undefined' && busy) || luBusy();
        if (L && !bz && L === last) same++; else same = 0; idle = !L && !bz ? idle + 1 : 0; last = L; if (same >= 2) break; await sleep(20);
      }
    } catch (e) { return null; } finally { window.__quiet = false; }
    const L = window.__lastShown; lastTitle = L && L.a ? String(L.a.title || '') : ''; lastSum = L && L.a ? String(L.a.summary || '') : ''; if (!L || !L.a) return null;
    const a = L.a, title = String(a.title || '');
    if (a.unanswered || BADT.test(title) || (a.questionState && /menu|clarify/.test(a.questionState.focus || '')) || (a.groups || []).length) return null;
    return a;
  }
  /* ---------- 等待時的畫面：把聽到的幾件事列出來，民眾可以先核對小屏有沒有聽懂 ---------- */
  function waiting(raw, parts) {
    const b = board(); if (!b) return () => {};
    const w = document.createElement('div'); w.className = 'boardbody mq-wait'; w.setAttribute('role', 'status');
    w.innerHTML = '<div class="qline"><span class="who">您問</span><b>' + E(raw) + '</b></div><p class="mq-hear">您一次問了' + NUM[parts.length] + '件事，小屏一件一件找答案：</p><ol>' + parts.map(p => '<li>' + E(say1(p)) + '</li>').join('') + '</ol>';
    b.parentNode.insertBefore(w, b); b.hidden = true; try { if (typeof pose === 'function') pose('think', 0, '一件一件查'); } catch (e) {}
    try { w.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
    return () => { w.remove(); b.hidden = false; };
  }
  // 卡片上顯示的小問題：用民眾自己的話；「那總幹事呢」這種換對象的，顯示還原後的句子
  const say1 = p => p.also && p.also.length ? [p, ...p.also].sort((a, b) => (a.no || 0) - (b.no || 0)).map(say0).join(' ') : say0(p);
  const say0 = p => { const t = p.swap && p.full ? p.full : (p.ctx ? p.ctx + '，' : '') + shown(p); return t.replace(/[，,。；;\s]+$/, '').replace(/,/g, '，') + (/[嗎呢？?]$|怎麼辦$/.test(t) ? '' : '？'); };
  /* ---------- 正式網站：一件一件請 Claude 核對（自動檢查不會呼叫） ---------- */
  async function verify(raw, parts) {
    const AC = window.AnswerCheck, lu = LU(), su = window.SemanticUnderstand; if (!AC || !AC.on || !AC.on() || !lu) return;
    if (typeof scrubPII === 'function' && scrubPII(raw) !== raw) return;
    // 兩件找到的是同一則答案，而且那一則講到了兩件：只核對一次，結果一起用
    parts.forEach((p, i) => { p.twin = p.ans && i ? parts.slice(0, i).find(x => x.ans && !x.twin && x.ans.title === p.ans.title && !p.swap && tells(x.ans, p)) || null : null; });
    await Promise.all(parts.map(async p => {
      if (p.twin || p.reasoned) return;                                                                       // 照條文算出來的那幾件不用再請雲端核對
      if (p.ans && D() && D().has(p.full)) return;                                                            // 題庫一字不差的題目，答案逐題核對過
      const c = { before: raw.replace(/[\s「」<>]+/g, ' ').slice(0, 70), say: p.say, as: p.full && bare(p.full) !== bare(p.say) ? p.full.slice(0, 40) : '' };
      const sem = su && su.search ? su.search(p.full).catch(() => null) : Promise.resolve(null);
      const r = await AC.ask(p.full, p.ans ? p.ans.title : NOANS, p.ans ? p.ans.summary : '櫃檯目前沒有找到這一題的答案。', c); if (!r) return;
      p.by = r.by;
      if (r.verdict === 'ok' || (r.by !== 'claude' && p.ans && p.ans.strict)) { p.checked = !!p.ans; return; }
      if (r.verdict === 'swap') { const pick = AC.choose(p.full, r, lu, await Promise.race([sem, sleep(1200).then(() => null)]), null); if (pick) { p.pick = pick; return; } if (p.ans && p.f >= 0.7) return; }
      p.near = (r.top || []).map(t => t && t.q || t).filter(x => typeof x === 'string').slice(0, 3); p.drop = !!p.ans;
    }));
    for (const p of parts) if (p.pick) { const a = await quiet(p.pick); if (a && !(p.ans && a.title === p.ans.title)) { p.ans = a; p.swapped = p.pick; } }
    for (const p of parts) if (p.drop && !p.pick) { p.old = p.ans; p.ans = null; }
    for (const p of parts) if (p.twin) { p.ans = p.twin.ans; p.checked = p.twin.checked; p.near = p.twin.near; }
  }
  /* ---------- 合併成一則 ---------- */
  const uniq = (l, k) => { const s = new Set(); return l.filter(x => { const v = k(x); if (!v || s.has(v)) return false; s.add(v); return true; }); };
  const stepLine = x => Array.isArray(x) ? [x[0], x[1]].filter(Boolean).join('：') : String(x);
  const bodyOf = a => String(a.summary || '').replace(/^您一次問了[^\n]*\n+/, '').trim() + ((a.steps || []).length ? '\n辦理步驟：\n' + a.steps.map((x, i) => (i + 1) + '. ' + stepLine(x)).join('\n') : '') + ((a.docs || []).length ? '\n要準備的文件：' + a.docs.map(x => typeof x === 'string' ? x : x.name || x.n || x[0] || '').filter(Boolean).join('、') + '。' : '');
  function combine(raw, parts, cr) {
    const ok = parts.filter(p => p.ans), A = ok.map(p => p.ans), n = Math.min(4, parts.reduce((s, p) => s + 1 + (p.also || []).length, 0));
    return { direct: true, guarded: true, semantic: true, topicGuard: true, multi: parts.map(p => ({ say: say1(p), full: p.full, title: p.ans ? p.ans.title : '', body: p.ans ? bodyOf(p.ans) : '', near: p.near || [], ans: p.ans || null })),
      category: A.every(a => a.category === A[0].category) ? A[0].category : '人民團體會務說明', title: '您問了' + NUM[n] + '件事，小屏分開回答',
      caseFacts: cr && cr.facts.length ? cr.facts : null, stepsTitle: cr && cr.plan ? cr.plan.title : '',
      summary: '您一次問了' + NUM[n] + '件事，小屏分開回答。\n\n' + (cr && cr.facts.length ? '小屏先整理您說的情況：' + cr.facts.join('；') + '。\n\n' : '') + parts.map((p, i) => '第' + ['一', '二', '三', '四'][i] + '個問題：' + say1(p) + '\n' + (p.ans ? p.ans.title + '\n' + bodyOf(p.ans) : '這一部分小屏沒有把握，怕答錯，建議您單獨再問一次，或電洽承辦人員：縣府總機 08-7320415 轉社會處。')).join('\n\n'),
      statutes: uniq(A.flatMap(a => a.statutes || []), x => x && x.title), laws: uniq(A.flatMap(a => a.laws || []), x => x), refs: uniq(A.flatMap(a => a.refs || []), x => x && x.title), notes: uniq(A.flatMap(a => a.notes || []), x => x), staff: uniq(A.flatMap(a => a.staff || []), x => x && x.name),
      steps: cr && cr.plan ? cr.plan.steps : [], docs: [], related: [], actions: uniq(A.flatMap(a => a.actions || []), x => x && x.view + '|' + (x.sub || '')).slice(0, 4), questionState: { focus: 'compound' } };
  }
  const cut2 = t => { const ps = t.split(/\n+|(?<=[。！？])\s*/).map(x => x.trim()).filter(Boolean); let n = 0, k = 0; while (k < ps.length && (k < 2 || n + ps[k].length <= 120)) { n += ps[k].length; k++; if (n > 150) break; } return ps.slice(k).join('').length < 50 ? [ps, []] : [ps.slice(0, k), ps.slice(k)]; };
  function layout(a) {
    const box = board() && board().querySelector('.summary .answer-first'); if (!box || !a.multi) return;
    const open = navigator.webdriver ? ' open' : '', P = l => l.map(x => '<p>' + E(x) + '</p>').join('');
    box.classList.add('mq-list');
    box.innerHTML = (a.caseFacts ? '<div class="mq-facts"><b>小屏先整理您說的情況</b><ul>' + a.caseFacts.map(x => '<li>' + E(x) + '</li>').join('') + '</ul><small>有看錯的話，請把日期或人數寫完整再問一次。</small></div>' : '') + a.multi.map((m, i) => { const [h, r] = m.body ? cut2(m.body) : [[], []];
      return '<section class="mq"><p class="mq-q"><span>' + (i + 1) + '</span>' + E(m.say) + '</p>' + (m.title ? '<h3>' + E(m.title) + '</h3>' + P(h) + (r.length ? '<details' + open + '><summary>看更多說明</summary>' + P(r) + '</details>' : '')
        : '<p>這一部分小屏沒有把握，怕答錯。' + (m.near.length ? '您想問的是下面這幾題嗎？' : '建議您單獨再問一次，或電洽承辦人員：縣府總機 08-7320415 轉社會處。') + '</p>' + m.near.map(x => '<button type="button" class="qbtn" data-q="' + E(x) + '">' + E(x) + '</button>').join('')) + '</section>'; }).join('');
  }
  const prevRender = renderAnswer;
  renderAnswer = function (q, a) { const out = prevRender.apply(this, arguments); if (a && a.multi) try { layout(a); } catch (e) {} return out; };

  // 民眾問的這一件有自己的關鍵字（巡守隊、捐的東西），答案裡卻幾乎沒出現：就算規則配到同一則，也不能當成有回答
  const tells = (a, p) => { const w = keyw(p.say), all = bare(a.title + a.summary + (a.steps || []).join('')), same = SAME.filter(([x]) => x.test(p.say)); if (!w.length) return true; return share(w, x => all.includes(x) || same.some(([m, y]) => m.test(x) && y.test(all))) >= 0.34 || (same.length > 0 && same.every(([, y]) => y.test(all))); };
  // 這一則答案其實也講到了另一件：不用再列一次
  const covers = (a, p) => {
    if (p.reasoned) return !!(p.ans && a.title === p.ans.title);                                              // 算出來的答案：兩件算出同一則才合併，其餘各自顯示
    if (p.ans && a.title === p.ans.title) return tells(a, p); if (p.swap) return false;
    if (/協會|社團/.test(p.say) && /公會|合作社|工會/.test(a.title) && !/協會|社會團體/.test(a.title)) return false;                    // 「協會多久開一次大會？公會呢？」：公會的答案不能代替協會的
    { const g = ((p.full || '') + p.say).match(/公會|合作社|工會/); if (g && !a.title.includes(g[0]) && p.ans && p.ans.title.includes(g[0])) return false; }                                      // 反過來也一樣：公會的問題，不能用協會的答案代替
    if (!meetIn(p.say, bare(a.title + a.summary))) return false;                                               // 問的是理事會，答案只講會員大會
    if (p.ans && words(p.say).length && !keyw(p.say).some(x => !PLAINW.test(x) && x !== '事長')) return false;                 // 「理事長沒來怎麼辦」：只剩「理事長」這種到處都有的字，看不出有沒有講到
    const w0 = words(p.say), w = keyw(p.say), all = bare(a.title + a.summary), head = bare(a.title), need = NUMQ.filter(([x]) => x.test(p.say)), num = t => need.every(([, y]) => y.test(t));
    if (!w0.length) return need.length > 0 && (num(head) || (num(all) && (!p.ans || (p.f || 0) < 0.6)));                                                        // 「幾天內要送到」：答案已經寫了 30 日內
    const same = SAME.filter(([x]) => x.test(p.say)), inIt = t => x => t.includes(x) || same.some(([m, y]) => m.test(x) && y.test(t));
    const act = p.ans && (p.f || 0) >= 0.6 && p.ans.title !== a.title ? (p.say.match(/(?:怎麼|如何|怎樣|誰來?|誰)(選|開|報|改|寫|換|退|收|付|買|賣|借|租|罰|查|送)/) || [])[1] : '';   // 「會員代表怎麼選，任期多久」：任期那一則的標題有「會員代表」，但沒有講怎麼選
    const lone = /蓋.{0,4}章|用印|蓋印|簽章|圖記|印章/.test(p.say) && !/章|圖記|印/.test(head);                                    // 「選票要蓋什麼章」拆出來的詞只剩「選票」，別則的標題剛好有「選票」不算講到蓋章
    if (!lone && w.every(inIt(head)) && num(head) && meetIn(p.say, head) && !(act && !head.includes(act))) return true;                                                         // 標題就已經把兩件都講了（「合作社理事任期最長三年，可以連選連任」）
    if (!p.ans && fit(a, p.say, '') >= 0.62) return true;
    return (!p.ans || (!p.solo && (p.f || 0) < 0.5)) && share(w, inIt(all)) >= 0.8 && num(all);
  };
  const TWOKINDS = /您一次問了兩種團體/;                                                                          // 兩種團體的規定不同，原本的流程刻意請民眾選：不拆開硬答
  const GENERIC = /^您(?:一次)?問了(?:兩|三|好幾)件事，小屏(?:分開回答|先回答)/;
  const nearT = (raw, t) => { const w = keyw(raw), b = bare(t), same = SAME.filter(([x]) => x.test(raw)); return w.length ? share(w, x => b.includes(x) || same.some(([m, y]) => m.test(x) && y.test(b))) : 0; };
  function special(W, parts, raw) {
    // 條目的標題本身就是兩個問題（「合作社的清算人由誰擔任？什麼時候要報備？」），寫的時候就是一次回答兩件事：不要拆開
    if (twoQ(W.title) && (nearT(raw, W.title) >= 0.5 || !parts.some(p => p.ans && p.ans.title !== W.title && (p.f || 0) >= 0.6))) return true;
    const sm = String(W.summary || '').trim(), t = String(W.title || '');
    if (GENERIC.test(t) || GENERIC.test(sm) || /小屏沒有把握|小屏另外回答|小屏怕只答到/.test(sm)) return false;
    if (HAND.test(sm) || (W.questionState && W.questionState.focus === 'cross-mixed') || /分開(?:看|算|處理|說|計算|規定)|是(?:兩|不同)?(?:件事|問題)|不同問題|不只一件事|各算各的|不同機關/.test(t)) return true;
    const pen = /^(?:先|請先)/.test(t) ? 0.08 : 0, say = p => (p.ctx ? p.ctx + ' ' : '') + p.say;
    const fw = parts.map(p => fit(W, say(p), '') - pen), fp = parts.map(p => p.ans ? fit(p.ans, say(p), '') : 0), sum = l => l.reduce((a, b) => a + b, 0), own = parts.some(p => (p.ans && p.ans.title === t) || (p.tried || []).some(x => x[1] === t && x[0] !== p.rawq));
    if (own) {                                                                                                 // 那一則是其中一件的答案：另一件也在標題或開頭就講到了，才整句用它
      const inHead = p => { const head = bare(p.ans && (p.f || 0) >= 0.6 ? t : t + sm.slice(0, 160)), w = keyw(p.say),     // 另一件自己也找到像樣的答案時，要標題就講到才算
        same = SAME.filter(([x]) => x.test(p.say)), need = NUMQ.filter(([x]) => x.test(p.say)); return !p.swap && w.length > 0 && meetIn(p.say, head) && share(w, x => head.includes(x) || same.some(([m, y]) => m.test(x) && y.test(head))) >= 0.85 && need.every(([, y]) => y.test(head)); };
      return parts.every(p => (p.ans && p.ans.title === t) || inHead(p));
    }
    if (Math.min(...fw) >= 0.55 && sum(fw) >= sum(fp) - 0.04 * parts.length) return true;                        // 整句的答案每一件都講到，而且不比分開找的差
    if (parts.every(p => p.ans && (p.f >= 0.55 || p.solo))) return false;                                       // 每一件都找到像樣的答案，就一件一件回答
    return parts.every((p, i) => fw[i] >= Math.max(0.55, p.ans ? p.f - 0.1 : 0));
  }
  let last = null;
  ask = async function (q) {
    const raw = String(q == null ? '' : q).trim();
    if (window.__quiet || !raw || raw.length > 160 || (typeof busy !== 'undefined' && busy) || /櫃檯(?:確認|補充)|名冊查詢確認|^補充[:：]|[;；]櫃檯/.test(raw)) return nextAsk.apply(this, arguments);
    let R = null; try { R = resolve(raw, hooks()); } catch (e) { R = null; }
    window.__multiLast = last = R;
    if (!R || !R.parts.some(p => p.ans)) return nextAsk.apply(this, arguments);
    // 題庫裡一字不差的句子：原本的流程有直接答案就照原本的；只列得出選單的，才拆開回答
    // 2026-12-26 案情推理算出了日期或人數：原本整句的那一則如果沒有算到同一個結果（沒算日期，或把人數看錯），就改用算出來的；有算到的照原本的
    const keysOf = p => (p.reasoned && p.ans && p.ans.keys) || [], pinOf = p => !!(p.reasoned && p.ans && (p.ans.pin || p.ans.own)), force = !!(R.cr && R.parts.some(p => keysOf(p).length || pinOf(p)));   // pin＝前後文很明確、直接用站內核對過的那一則
    const withPlan = W => (R.cr && R.cr.plan && W && W.title && !W.multi && !(W.steps || []).length ? Object.assign({}, W, { steps: R.cr.plan.steps, stepsTitle: R.cr.plan.title, guarded: true }) : null);
    const agrees = W => { if (!W || !W.title) return false; const all = String(W.title + (W.summary || '') + JSON.stringify(W.steps || [])).replace(/\s/g, ''); return R.parts.every(p => keysOf(p).every(k => all.includes(String(k).replace(/\s/g, ''))) && (!pinOf(p) || W.title === p.ans.title)); };
    if (R.exact) { let keep = false, Wx = null; working = true; try { Wx = await quiet(raw); keep = !!Wx || TWOKINDS.test(lastSum); await quiet(PLAIN); } catch (e) {} working = false; if (keep && force && !agrees(Wx)) keep = false;
      if (keep && force && withPlan(Wx)) { window.__p1Display = null; const V = withPlan(Wx); renderAnswer(raw, V); note(raw, V); return; }   // 原本那一則已經算對了：照用，後面補上照日期排好的步驟
      if (keep) return nextAsk.apply(this, arguments); }
    const parts = R.parts, done = waiting(raw, parts); let single = null; working = true;
    try {
      // 原本的流程對整句就有專門核對過的答案（不是把關層臨時拼起來的，也不只是其中一件的答案），而且每一件都講到：用那一則
      const W = await quiet(raw); R.w = W ? W.title : '';
      // 開會日期未定、同時問財報和通知：原本就有一起問日期的表單，直接用它
      if (!W && board() && board().querySelector('[data-finance-kind],#finance-meeting-date') && parts.every(p => /通知|幾天|財報|報表|決算|收支|報告|財務/.test(p.say))) { working = false; done(); return nextAsk.apply(this, arguments); }
      if (!W && !force && (/^難倒小屏了[：:]/.test(lastTitle) || TWOKINDS.test(lastSum))) { working = false; return nextAsk.apply(this, arguments); }              // 專門寫好的「查不到，但可以確定的是…」
      for (const p of parts) {
        if (p.whole || p.reasoned) continue; const a = await quiet(p.full), s = (p.ctx ? p.ctx + ' ' : '') + p.say, x = p.ans; if (!a || !a.title || !kindOk(a, p.full) || !sameKind(a, p, parts)) continue;
        // 完整流程的答案優先；和規則直接找到的不同時，看哪一則真的講到民眾問的這一件
        if (p.off && p.off(a) >= 0.5) continue;
        const fa = fit(a, s, ''), fx = x ? fit(x, s, '') : 0.42; p.alt = x ? [x.title, a.title, +fx.toFixed(2), +fa.toFixed(2)] : null;
        if (x && a.title !== x.title && (fa < fx - 0.02 || (/^(?:先|請先)/.test(a.title) && fa < fx + 0.15))) continue;
        if (!x && fa < 0.42 && !(p.solo && whoOk(a, s))) continue; p.ans = a; p.f = +fa.toFixed(2);
      }
      // 「總幹事可以由理事長的太太當嗎，要不要理事會同意」：同意什麼？同意聘總幹事。找到的答案沒提到前面那個主詞，就把主詞補上再找一次
      for (const p of parts) {
        const w = p.subj && !p.swap && !p.whole && !p.reasoned && window.DialogueCore && window.DialogueCore.entsOf ? window.DialogueCore.entsOf(p.subj).filter(e => e.cat === 'role' && !/^(?:會員|理事|監事|理事長)$/.test(e.w)).map(e => e.w).pop() : ''; if (!w || (p.ans && (p.ans.title + (p.ans.summary || '')).includes(w))) continue;
        const q2 = p.subj + p.say, a = await quiet(q2), s = (p.ctx ? p.ctx + ' ' : '') + p.say; if (!a || !a.title || !(a.title + (a.summary || '')).includes(w) || !kindOk(a, q2) || !sameKind(a, p, parts) || parts.some(x => x !== p && x.ans && x.ans.title === a.title)) continue;
        const f = fit(a, s, ''); if (f >= 0.42) { p.ans = a; p.full = q2; p.f = +f.toFixed(2); }
      }
      // 整句用原本那一則：前面背景查過好幾句，先清掉它們留下的「等您補充」狀態，再照原句完整跑一次
      if (W && (!force || agrees(W)) && special(W, parts, raw)) { await quiet(PLAIN); const V0 = (await quiet(raw)) || W, V = (force && agrees(V0) && withPlan(V0)) || V0; working = false; done(); window.__p1Display = null; renderAnswer(raw, Object.assign({}, V, { guarded: true })); note(raw, V); return; }
      // 整句一起問得到的那一則，比單獨問這一件找到的更切題：這一件就用它
      if (W && !HAND.test(String(W.summary || '')) && !GENERIC.test(W.title)) for (const p of parts) { if (p.reasoned) continue; const s = (p.ctx ? p.ctx + ' ' : '') + p.say, fw = fit(W, s, ''), fp = p.ans ? fit(p.ans, s, '') : 0.4; if (parts.some(x => x !== p && x.ans && x.ans.title === W.title)) continue; if (kindOk(W, p.full || s) && fw >= 0.5 && fw >= fp + 0.12) { p.ans = W; p.f = +fw.toFixed(2); p.whole = true; } }
      await verify(raw, parts);
      parts.forEach((p, i) => { if (p.ans && i && !p.swap && !p.reasoned && parts.slice(0, i).some(x => x.ans && x.ans.title === p.ans.title) && !tells(p.ans, p)) p.ans = null; });
      const got = parts.filter(p => p.ans);
      if (!got.length) { working = false; return nextAsk.apply(this, arguments); }
      // 兩件其實是同一則答案，或其中一則已經把另一件也講到了：只顯示那一則
      parts.forEach((p, i) => { p.no = i; p.also = []; });
      R.all = parts.map(p => ({ say: p.say, full: p.full, ans: p.ans, f: p.f, alt: p.alt, reasoned: p.reasoned, whole: p.whole, swap: p.swap, tried: p.tried }));   // 併掉以前每一件各配到什麼（查問題用）
      const keep = []; for (const p of parts) { const by = keep.find(k => k.ans && covers(k.ans, p)); if (by) { p.dup = true; (by.also = by.also || []).push(p); continue; } if (p.ans) for (const k of keep.slice()) if (k.ans && covers(p.ans, k)) { k.dup = true; p.also = [k, ...(k.also || []), ...(p.also || [])]; keep.splice(keep.indexOf(k), 1); } keep.push(p); }
      const at = x => parts.indexOf(x); keep.sort((a, b) => Math.min(at(a), ...(a.also || []).map(at)) - Math.min(at(b), ...(b.also || []).map(at)));   // 一則回答了兩件：小標題兩件都列出來
      R.keep = keep;
      if (keep.length === 1 && keep[0].ans) single = R.cr && R.cr.plan && keep[0].reasoned ? Object.assign({}, keep[0].ans, { steps: R.cr.plan.steps, stepsTitle: R.cr.plan.title }) : keep[0].ans; else R.parts = keep;
      await quiet(PLAIN);                                                                                     // 背景查過的句子可能留下「等您補充」的狀態，清掉才不會影響下一題
    } catch (e) { console.warn('multi', e); working = false; return nextAsk.apply(this, arguments); } finally { working = false; done(); }
    window.__p1Display = null;
    if (single) { const a = Object.assign({}, single, { guarded: true, semantic: parts.every(p => p.checked || p.dup) }); renderAnswer(raw, a); note(raw, a); return; }
    const a = combine(raw, R.parts, R.cr); renderAnswer(raw, a); note(raw, a);
  };
  function note(raw, a) {
    try { $('#qno').textContent = String(++qcount).padStart(4, '0'); recent.unshift({ q: raw, a }); if (recent.length > 4) recent.pop(); renderRecent(); convo.push({ q: raw, s: a.summary }); } catch (e) {}
    try { pose('talk point', 2600, '為您說明'); } catch (e) {}
  }
  const css = document.createElement('style');
  css.textContent = '.mq-wait .mq-hear{margin:14px 0 6px;font-size:1.05rem}.mq-wait ol{margin:0;padding:0;list-style:none;display:grid;gap:10px}.mq-wait li{position:relative;padding:12px 16px 12px 44px;border:1.5px solid var(--line);border-radius:14px;background:var(--surface)}.mq-wait li::before{content:"";position:absolute;left:15px;top:16px;width:16px;height:16px;border-radius:50%;border:3px solid var(--soft,#eee);border-top-color:var(--primary);animation:mqspin 1s linear infinite}@keyframes mqspin{to{transform:rotate(1turn)}}@media(prefers-reduced-motion:reduce){.mq-wait li::before{animation:none}}'
    + '.answer-first.mq-list{padding:0;border:0;background:none;display:grid;gap:14px}.mq{padding:16px 18px;border-left:5px solid var(--sun);border-radius:14px;background:var(--soft2)}.mq .mq-q{display:flex;gap:10px;align-items:flex-start;margin:0 0 6px;color:var(--muted);font-size:.98rem;line-height:1.6}.mq .mq-q span{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--primary);color:var(--primary-ink);font-size:.86rem;font-weight:700}.mq h3{margin:0 0 10px;font-size:1.14rem;line-height:1.6;color:var(--ink)}.mq p{margin:0 0 10px}.mq details{margin-top:4px}.mq details>summary{cursor:pointer;color:var(--primary);font-weight:700;padding:8px 0;min-height:44px;display:flex;align-items:center}.mq details[open]>summary{margin-bottom:4px}.mq .qbtn{margin-bottom:8px}.mq-facts{padding:14px 18px;border:1.5px dashed var(--line);border-radius:14px;background:var(--surface)}.mq-facts b{display:block;margin-bottom:6px}.mq-facts ul{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px 8px}.mq-facts li{padding:4px 12px;border-radius:999px;background:var(--soft2);font-size:.95rem;line-height:1.6}.mq-facts small{display:block;margin-top:8px;color:var(--muted);font-size:.86rem}';
  document.head.append(css);
  /* 給 dialogue.js 用：先在背後問一次，看頁面會給哪一則答案。試問期間其他層都當成「還在回答」，不會去查雲端、請 Claude 核對或回報 */
  async function trial(q) { const w = working; working = true; try { return await quiet(q); } finally { working = w; } }
  window.MultiAsk = { lookup, quiet, trial, resolve: q => resolve(q, hooks()), last: () => last };
})(typeof window !== 'undefined' ? window : globalThis);
