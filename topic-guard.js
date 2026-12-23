/* 主題詞把關（2026-12-13）：
   民眾問的是本站沒有收錄的其他法令（著作權、洗錢防制、消防、遺產、房租調漲、食品、集會遊行、電子簽章），
   或不是一般人民團體法管的團體（教育會、農會、漁會），而小屏給的答案完全沒提到那個主題時，
   代表答案是被其他字眼帶走的（例如問照片侵權卻答個資），就不硬答，改成說明「這不是本站收錄的範圍」並指出該問的機關。
   只看民眾自己打字的問題；選單、已轉介的答案不動。不新增任何法令內容，只做轉介。 */
(function () {
  if (typeof renderAnswer !== 'function') return;
  const NFK = s => String(s || '').normalize('NFKC').replace(/\s+/g, '').replace(/臺/g, '台');
  const MENU = /您是不是要問以下相關的問題|難倒小屏/;
  // [問題裡出現的主題, 答案裡要提到其中之一才算有回答到, 標題, 說明, 該問的機關, 'u'＝只在小屏本來答不出來（選單、難倒小屏）時才轉介]
  const TOPICS = [
    [/著作權|版權|侵權|盜用.{0,4}(照片|圖片|音樂|文章|影片)/, /著作權|版權|智慧財產/,
      '這題涉及著作權，不是人民團體法管的事', '照片、圖片、音樂、文章能不能使用、被指侵權怎麼處理，要依著作權法判斷，本站沒有收錄著作權法，不能代為判斷。建議先停止使用有疑慮的素材，保留取得來源與授權紀錄。', '經濟部智慧財產局（著作權）；個案糾紛可洽律師或法律扶助基金會'],
    [/洗錢|資恐/, /洗錢|資恐/,
      '這題涉及洗錢防制，不是人民團體法管的事', '銀行依洗錢防制相關法令做的身分或資金來源審查，本站沒有收錄這些法令，不能代為說明協會要負哪些義務。請依銀行要求提供協會立案證書、負責人、捐款來源與用途等資料，並把捐款照常開收據、入帳。', '協會的往來銀行；洗錢防制相關規定可洽法務部調查局洗錢防制處'],
    [/消防/, /消防/,
      '這題涉及消防安全，不是人民團體法管的事', '場所要不要設置或檢修申報消防安全設備，依消防法令由消防機關認定，本站沒有收錄消防法令。', '屏東縣政府消防局'],
    [/遺產|遺囑|遺贈/, /遺產|遺囑|遺贈/,
      '這題涉及遺產或遺贈，不是人民團體法管的事', '有人以遺囑把財產留給協會，要不要課遺產稅、怎麼辦理過戶，依遺產及贈與稅法和民法繼承的規定，本站目前沒有整理這部分的答案。協會受贈的財產，入帳和財產管理仍依協會的財務規定辦理。', '財政部南區國稅局屏東分局（遺產稅）；不動產過戶洽地政事務所'],
    [/漲租|漲房租|(房租|租金).{0,6}(漲|調高|調漲|提高|增加)/, /漲|調高|調漲|調整租金|租金.{0,6}(增|提高)/,
      '這題是房屋租賃問題，不是人民團體法管的事', '房東能不能調漲租金、協會能不能拒絕，要看雙方簽的租約和民法租賃的規定，本站不能代為判斷。協會若是承租人，請先找出租約核對租期與調租約定；決定續租或搬遷時，會址異動要先經理事會決議再報縣府備查。', '鄉鎮市公所調解委員會、法律扶助基金會或律師'],
    [/^(?!.*(?:推銷|賣給(?:我|長輩|老人|媽|爸|家人|會員))).*(?:食品|食安)/, /食品|衛生局/,
      '這題涉及食品衛生，不是人民團體法管的事', '販售自製食品要不要辦食品業者登錄、標示怎麼做，依食品安全衛生法令由衛生機關認定，本站沒有收錄這些法令。義賣收入仍是協會的收入，要開收據、入帳。', '屏東縣政府衛生局'],
    [/(?<!召)集會|遊行|抗議|陳抗/, /(?<!召)集會|遊行/,
      '這題涉及集會遊行，不是人民團體法管的事', '在戶外辦集會或遊行要不要申請、怎麼申請，依集會遊行法由警察機關受理，本站沒有收錄這部法律；借用公園、廣場另要洽場地管理單位。', '活動地點的轄區警察分局'],
    [/電子簽章|電子簽名|數位簽章|線上簽名/, /電子簽|電子文件|電子方式|數位簽/,
      '這題涉及電子簽章，本站沒有收錄相關規定', '電子簽名的效力依電子簽章法判斷，本站沒有收錄這部法律。會議紀錄或報縣府的文件能不能用電子簽名，請先洽承辦人員確認。', '縣府社會處承辦人員（縣府總機 08-7320415）'],
    [/教育會/, /教育會/,
      '教育會的問題，小屏目前沒有整理答案', '教育會依教育會法辦理，和一般協會的規定不完全相同，小屏目前沒有整理教育會的答案，不能套用一般協會的規定回答。', '縣府社會處承辦人員（縣府總機 08-7320415）', 'u'],
    [/農會|漁會/, /農會|漁會/,
      '農會、漁會不是這個櫃檯（人民團體）的業務', '農會依農會法、漁會依漁會法辦理，由農業或漁業主管機關輔導，不適用一般協會的規定，本站沒有整理這部分的答案。', '屏東縣政府農業處（農會、漁會業務）', 'u']
  ];
  /* ===== 主詞把關（2026-12-14）=====
     問的是「廟、學生社團、巡守隊、管委會、家長會、基金會」這些不是本櫃檯辦理的組織（放在句首當主詞），
     答案卻整篇沒提到它，代表答案是被「協會、立案、歸誰管」這些字帶走的（例：問「廟可以登記成協會嗎」卻答協會要不要立案）。
     1. 站內已有核對過的轉介說明的（寺廟、祭祀公業、基金會、管委會、家長會），改顯示那一則；
     2. 沒有的（學生社團、巡守隊），說明小屏沒有整理這方面的答案，不套用協會的規定；
     3. 問題的重點是「法人登記」「縣府會不會來查」而答案沒提到的，答案保留，但在最上面提醒可能沒有回答到。
     只轉介、提醒，不新增法令內容。實測 5,016 則核對過的答案只有 5 則會被碰到（其中 3 則本來就答錯主詞）。 */
  const LEAD = '^(?:請問一下|請問|想請問|我想問|想問一下|想問|那麼|那|如果|假如)?(?:我們|我|我家|這裡|本地)?(?:的)?(?:社區|學校|大樓|公寓|村裡|里內|地方上)?(?:的)?';
  const SUBJECTS = [
    ['(?:(?:想要?|要|打算|準備)?(?:成立|組織?|籌組|設立)(?:一?(?:個|支))?)?(?:巡守隊|守望相助隊)', /巡守|守望相助/, { title: '巡守隊（守望相助隊）的問題，小屏目前沒有整理答案', summary: '小屏目前沒有整理巡守隊、守望相助隊的答案，不能拿協會的規定來回答這一題。', where: '縣府總機 08-7320415（請說明是巡守隊的問題，由總機轉接承辦單位）' }],
    ['(?:學生社團|學校社團|校內社團|學生會|學生自治會)', /學生|學校/, { title: '學校裡的社團，不能套用協會的規定', summary: '由會員組成的協會，和學校裡的社團是不同的主體；學校社團依校內的規定辦理，不能套用協會的規定，小屏沒有整理學校社團的答案。\n\n如果是想在校外成立一個協會，可以直接問我「怎麼成立協會」。', where: '就讀的學校' }],
    ['(?:廟|寺廟|宮廟)', /廟|寺|宮|宗教/, { ask: '廟要怎麼登記' }],
    ['(?:祭祀公業)', /祭祀公業/, { ask: '祭祀公業要找誰' }],
    ['(?:基金會)', /基金會|財團法人/, { ask: '基金會要找誰辦' }],
    ['(?:管委會|管理委員會)', /管委會|管理委員會|公寓大廈/, { ask: '大樓管委會歸你們管嗎' }],
    ['(?:家長會)', /家長會/, { ask: '家長會歸你們管嗎' }]
  ].map(([w, a, act]) => [new RegExp(LEAD + '(' + w + ')'), a, act]);
  const FOCUS = [
    [/法人登記/, /法人/, '法人登記'],
    [/(縣府|縣政府|社會處|主管機關)(?:會不會|會|可以|能不能|能|有權|有沒有權)(?:來|派人|派員|主動|直接)?(?:查|罰|處分|處罰|解散|介入|管|干涉|接管|撤銷)/, /縣府|縣政府|主管機關|社會處/, '縣府']
  ];
  function subject(raw, text) {
    const q = NFK(raw), x = NFK(text);
    for (const s of SUBJECTS) { const m = q.match(s[0]); if (m && !s[1].test(x)) return { word: m[1], need: s[1], act: s[2] }; }
    return null;
  }
  function focus(raw, text) {
    const q = NFK(raw), x = NFK(text);
    for (const f of FOCUS) { if (f[0].test(q) && !f[1].test(x)) return f[2]; }
    return '';
  }
  function subjectAnswer(s) {
    const act = s.act;
    if (act.ask && typeof verifiedRoundAnswer === 'function') {
      try { const r = verifiedRoundAnswer(act.ask, {}); if (r && r.title && s.need.test(NFK(r.title + r.summary))) return Object.assign({}, r, { guarded: true, subjectGuard: true }); } catch (e) {}
    }
    if (!act.title) return null;
    return { category: '其他', title: act.title, summary: act.summary, where: ['建議洽詢：' + act.where],
      notes: ['小屏只回答屏東縣人民團體（協會、公會、社區發展協會、合作社）的會務問題。'],
      actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], guarded: true, subjectGuard: true };
  }
  function caution(a, word) {
    return Object.assign({}, a, { subjectGuard: true, summary: '小屏提醒：您的問題提到「' + word + '」，但下面這則說明沒有談到它，可能沒有回答到您要問的事。可以換個說法再問一次，或電洽承辦人員（縣府總機 08-7320415）。\n\n' + String(a.summary || '') });
  }
  let typed = '', typedAt = 0;
  document.addEventListener('submit', e => { if (!e.target || e.target.id !== 'askform') return;
    const i = document.getElementById('q'); typed = i ? String(i.value || '').trim() : ''; typedAt = Date.now(); }, true);
  document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#board button')) typed = ''; }, true);
  function referral(t) {
    return { category: '其他', title: t[2] + '，請洽' + t[4].split(/[；（]/)[0], summary: t[3],
      where: ['建議洽詢：' + t[4]], notes: ['小屏只回答屏東縣人民團體（協會、公會、社區發展協會、合作社）的會務問題；其他法令以主管機關的說明為準。'],
      actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], guarded: true, topicGuard: true };
  }
  // 只查法規名稱（「農會法、漁會法」「漁會法第15條」）或同時提到協會、公會等其他團體時，不是在問該團體本身
  const OTHER = /協會|公會|合作社|社區|社團|教師會|工會|^[^?？]{0,12}法(第.{1,5}條)?$|法、/;
  function find(raw, text, unanswered) {
    const q = NFK(raw), x = NFK(text);
    for (const t of TOPICS) {
      if (!t[0].test(q) || t[1].test(x)) continue;
      if (t[5] === 'u' && (!unanswered || OTHER.test(q.replace(t[0], '')))) continue;
      return t;
    }
    return null;
  }
  const prev = renderAnswer;
  renderAnswer = function (q, a) {
    const out = prev(q, a);
    try {
      if (!a || a.topicGuard || a.subjectGuard) return out;
      if (!typed || Date.now() - typedAt > 20000) return out; // 只看民眾自己打字的問題（按鈕、追問不動）
      const asked = window.Dialogue && window.Dialogue.typedText ? window.Dialogue.typedText(typed) : typed; // 接著上一題的句子，用還原後的完整問句
      const board = document.getElementById('board');
      // 選單或「難倒小屏」也一樣：列出的題目都沒提到該主題，就直接轉介
      if (!board) return out;
      const qline = board.querySelector('.qline'); // 「您問」那一行是民眾原句，不算答案內容
      const title = ((board.querySelector('.atitle')) || {}).textContent || '';
      const text = board.innerText.replace(qline ? qline.innerText : '\u0000', '');
      const t = find(asked, text, MENU.test(title));
      if (t) return prev(q, referral(t));
      if (!/查詢結果|查無符合資料|小屏分開回答/.test(title)) {
        const s = subject(asked, MENU.test(title) ? '' : text); // 選單、難倒小屏不算回答：選項裡剛好有那個詞（例如題庫收了同一句話）也照樣轉介
        if (s) { const alt = subjectAnswer(s); if (alt) return prev(q, alt); }
        else if (!MENU.test(title) && a.summary) { const w = focus(asked, text); if (w) return prev(q, caution(a, w)); }
      }
    } catch (e) {}
    return out;
  };
  window.TopicGuard = { find, TOPICS, subject, focus };
})();
