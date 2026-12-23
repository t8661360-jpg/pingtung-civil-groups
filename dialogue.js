/* 對話層（2026-12-22）：讓小屏接得住「接著問」和口語反應。
   民眾實際聊天時，第二句常常是省略句（「那理事呢」「剩下的錢呢」「要準備什麼」），或是對答案的反應
   （「看不懂」「你確定嗎」「法條在哪」「我要找真人」）。原本每一句都當成全新的問題，所以常常答非所問或「難倒小屏」。
   這一層放在所有回答流程的最前面，做三件事：
   1. 口語反應：直接根據「上一則答案」回應，不查雲端、不回報成無法回答的問題。內容只取自上一則答案和它引用的法條，不新增事實。
   2. 接續的省略句：連同上一題還原成完整的問題，再到已核對的題庫找同一件事；答案仍是題庫原本核對過的答案，
      畫面會寫出「小屏接著上一題，把這句話理解成…」，民眾可以按「不是這個意思」。
      本機沒有把握時，才請雲端 Claude（/route，附上一題）改寫；仍找不到就列出同一主題的題目，不硬猜。
   3. 記得民眾說過的團體類型（例如「我們是合作社」），後面沒講清楚的問題就用那一種團體的規定回答。
   題庫裡一字不差的完整題目一律照原本流程回答。
   測試：網址加 ?dlg=0 停用；自動化瀏覽器預設只做第 1 項，加 ?dlg=1 才做第 2、3 項（全站檢查是把幾千題接著問，不是真的對話）。 */
(function (root) {
  'use strict';
  /* ===== 一、文字工具 ===== */
  const nfk = s => String(s == null ? '' : s).normalize('NFKC').replace(/臺/g, '台').replace(/記錄/g, '紀錄').trim();
  const PUNC = /[\s，,。、．.？?！!；;：:「」『』（）()【】\[\]〔〕~～…\-—_'"“”]/g;
  const bare = s => nfk(s).toLowerCase().replace(PUNC, '');
  const clausesOf = s => nfk(s).split(/[，,。；;？?！!\s]+/).map(x => x.trim()).filter(Boolean);

  /* ===== 二、名詞表（長的排前面，比對時取最長） ===== */
  const ENT = {
    role: ['監事會召集人', '副理事長', '常務理事', '常務監事', '候補理事', '候補監事', '理事主席', '理事長', '理監事', '會員代表', '社員代表', '贊助會員', '名譽會員', '榮譽會員', '團體會員', '個人會員', '預備會員', '非會員', '籌備委員', '發起人', '總幹事', '秘書長', '工作人員', '理事', '監事', '社員', '會員', '顧問', '志工', '會計', '出納', '經理'],
    meeting: ['會員代表大會', '社員代表大會', '理監事聯席會議', '發起人會議', '聯席會議', '會員大會', '社員大會', '成立大會', '籌備會議', '理監事會', '臨時大會', '定期大會', '籌備會', '理事會', '監事會', '社務會', '臨時會', '定期會', '大會'],
    group: ['社區發展協會', '商業同業公會', '工業同業公會', '社團法人', '財團法人', '人民團體', '社會團體', '職業團體', '職業工會', '產業工會', '社區協會', '合作社', '商業會', '工業會', '基金會', '聯誼會', '促進會', '公會', '工會', '協會', '學會', '社團'],
    doc: ['年度報表', '財務報告', '報表', '收支決算表', '資產負債表', '會議紀錄', '開會通知', '會員名冊', '工作計畫', '工作報告', '財產目錄', '立案證書', '當選證書', '財務報表', '委託書', '簽到簿', '辭職書', '選票', '章程', '名冊', '決算', '預算', '圖記', '印章', '收據', '存摺', '帳冊', '手冊'],
    place: ['屏東市', '潮州鎮', '東港鎮', '恆春鎮', '萬丹鄉', '長治鄉', '麟洛鄉', '九如鄉', '里港鄉', '鹽埔鄉', '高樹鄉', '萬巒鄉', '內埔鄉', '竹田鄉', '新埤鄉', '枋寮鄉', '新園鄉', '崁頂鄉', '林邊鄉', '南州鄉', '佳冬鄉', '琉球鄉', '車城鄉', '滿州鄉', '枋山鄉', '三地門鄉', '霧台鄉', '瑪家鄉', '泰武鄉', '來義鄉', '春日鄉', '獅子鄉', '牡丹鄉', '潮州', '東港', '恆春', '萬丹', '長治', '麟洛', '九如', '里港', '鹽埔', '高樹', '萬巒', '內埔', '竹田', '新埤', '枋寮', '新園', '崁頂', '林邊', '南州', '佳冬', '小琉球', '琉球', '車城', '滿州', '枋山', '三地門', '霧台', '瑪家', '泰武', '來義', '春日', '獅子', '牡丹'],
    money: ['常年會費', '入會費', '補助款', '出席費', '交通費', '清潔費', '會費', '捐款', '獎金', '基金', '股金'],
  };
  const ENT_LIST = Object.entries(ENT).flatMap(([cat, ws]) => ws.map(w => ({ cat, w }))).sort((a, b) => b.w.length - a.w.length);
  function entsOf(text) {
    const t = nfk(text), out = [];
    for (let i = 0; i < t.length;) {
      const e = ENT_LIST.find(x => t.startsWith(x.w, i));
      if (e) { out.push({ cat: e.cat, w: e.w, i }); i += e.w.length; } else i++;
    }
    return out;
  }
  // 事件（要辦的事）：判斷一句話有沒有自己的主題
  const TOPIC = /成立|籌組|籌備|發起|立案|解散|清算|改選|選舉|投票|當選|補選|罷免|解任|停權|除名|開除|退會|退社|入會|入社|辭職|請辭|連任|任期|兼任|遞補|移交|交接|勸募|募款|捐款|義賣|補助|核銷|保險|繳稅|報稅|所得稅|統編|統一編號|法人登記|法院|換會址|搬家|會址|更名|改名|合併|分立|修改章程|章程修改|財務|記帳|開戶|帳戶|旅遊|進香|辦活動|租|買|賣|借錢|借款|聘|薪水|志願服務|流會|出席|表決|決議|通知|過世|往生|死亡/;
  const hasTopic = t => TOPIC.test(nfk(t));
  // 自己就是一件完整的事（改選、解散、申請補助…），有疑問詞就能單獨成立；「連任、補選、核銷」這類要看是誰、哪一件事
  const MAIN = /成立(?!大會)|籌組|立案|解散|清算|改選|選舉|補助|勸募|募款|義賣|法人登記|統編|統一編號|所得稅|報稅|會址|搬家|更名|改名|合併|分立|修改章程|章程修改|旅遊|進香|辦活動|開戶|志願服務/;

  /* ===== 三、口語反應（整句都只是在反應，沒有新的問題內容） ===== */
  const PRE = '(?:嗯|喔|哦|噢|欸|ㄟ|蛤|啊|呃|哎|唉|那麼|那|所以|好的|好|不好意思|抱歉|請問|麻煩|拜託|小屏|但是|可是|不過|還是|我|就)*';
  const SUF = '(?:一下|一點|啊|呀|喔|哦|噢|唷|囉|嘍|啦|嗎|呢|吧|耶|欸|了|咧|捏|嘛|哈|謝謝|感謝|你|您|妳|小屏)*';
  const W = body => new RegExp('^' + PRE + '(?:' + body + ')' + SUF + '$');
  // 核心詞＋贅字以外沒有剩下別的內容，才算「只是在反應」
  const only = (t, core, filler) => { if (!core.test(t)) return false; const g = new RegExp(core.source, 'g'), f = new RegExp(filler.source, 'g'); return t.replace(g, '').replace(f, '').length <= 1; };
  const NOTGET = /(?:看|聽|讀)?(?:還是|有點|完全|真的|實在|根本|都|也)*(?:不|沒有|沒|無法)(?:太|是很|很|大|完全)?(?:懂|明白|了解|理解|瞭解)|霧煞煞|有看沒有懂|一頭霧水|太(?:複雜|難懂|難|長|多字|多|專業|文言)|(?:什麼|甚麼|啥)(?:意思|碗糕)|蛤+|(?:講|說)(?:什麼|甚麼|啥)|(?:講|說|寫|解釋|說明|整理|回答|用)?(?:得|的)?(?:更|再|稍微)?(?:簡單|白話文?|清楚|簡短|口語|淺顯|人話|短)(?:一?點|一些|些)?(?:來)?(?:講|說|寫|解釋|說明|回答)?|(?:幫我|給我)?(?:畫|抓|說|講|整理)?(?:重點|摘要)(?:是什麼|就好|整理)?|長話短說|一句話(?:說|講|說明)?/;
  const FILL = /我|你|您|妳|這個|這些|這|那個|那|到底|的|是|在|可以|可不可以|能不能|能|嗎|呢|啊|喔|哦|一下|請|麻煩|幫忙|給|內容|意思|規定|答案|回答|上面|剛剛|剛才|所以|欸|耶|啦|了|再|用|跟|太|有|沒有|但|什麼|東西|文字|整個|都|想|要|看|聽|不|好|還/;
  const SRC = /法條|依據|法源|條文|根據|出處|來源|哪一?條|第幾條|(?:哪一?部|什麼|哪個)法(?:律|規)?|原文|明文|哪裡規定|誰規定/;
  const SRCFILL = /在哪裡|在哪|哪裡|是什麼|是哪|什麼|哪|一|條|個|部|的|有沒有|有|沒有|嗎|呢|可以|給我|給|看|我|想|要|你|您|說|講|規定|法律|法規|寫|這個|這|那個|那|剛剛|剛才|請問|是|出自|全文|貼|列|出來|查|到底|所以|附|啊|喔|啦|嘛|一下|知道|內容/;
  const FESTIVAL = '(?:聖誕節?|耶誕節?|新年|元旦|春節|農曆年|農曆新年|新春|過年|中秋節?|端午節?|情人節|母親節|父親節|教師節|元宵節?|七夕|兒童節|婦女節|國慶日?|萬聖節|週末|假期|連假|生日)';
  const ACTS = [
    ['find', /^(?:請|幫我|我想要?|我要|想要?|要)*(?:查一下|查詢|搜尋|查|找)(?:一下)?(?:立案)?(?:的)?(?:團體|協會|社團|人民團體|名冊)(?:的)?(?:資料|名冊|名單)?$|^(?:立案)?(?:團體|協會|社團|人民團體)(?:的)?(?:查詢|名冊|名單|搜尋)$/],
    ['holiday', new RegExp('^(?:祝|也祝|先祝|祝福)*(?:你們?|您們?|妳|大家|小屏|各位)*' + FESTIVAL + '(?:快樂|愉快|安康|平安|如意|吉祥|大吉)(?:萬事如意|平安|喔|呀|啊|唷|囉|啦|小屏)*$|^(?:恭喜發財|新春愉快|萬事如意|身體健康|大吉大利|merry(?:christmas|xmas)|happynewyear|happyholidays?)(?:小屏|喔|呀|啊)*$')],
    ['slow', /^(?:你們?|您們?|縣府|政府|公所|承辦|小屏|這個|這|網站|系統|回答|辦事|動作|速度|效率|真的|很|好|太|超級?|有夠|怎麼這麼|怎麼那麼|怎麼|都|也|是)*(?:慢|久)(?:死|爆|斃|到不行|吞吞)?(?:了|欸|喔|啊|吧|耶|啦)*$|^(?:我)?(?:已經)?等(?:了)?(?:很|好|超級?|太|這麼|那麼)?久(?:了)?(?:欸|喔|啊|啦|還沒好|還沒下來|都沒消息)*$|^效率(?:很|真|好|太|超)?(?:差|爛|低)(?:欸|喔|啊|了)*$/],
    ['drop', /^(?:唉|哎|好|那|就)*(?:算了|不問了|不用問了|沒事了|當我沒問|放棄|不想問了)(?:算了|不問了|啦|吧|喔|好了|謝謝)*$/],
    ['elder', /^(?!.*(?:理事|監事|會員|資料|手寫|送件|紀錄|文件|表格|章程|通知|公文|會議|電腦怎麼辦))(?=.*(?:我|字|眼|老花|打字|手機|3c|歲|年紀)).*(?:老人家|年紀大|上了年紀|歲數大|老花|眼睛不好|視力不好|字(?:太|好|很|有點)?小|看不清楚字|字看不(?:清楚|到)|(?:不太|不大|不|沒)(?:會|懂得?|習慣)(?:使?用|操作|打字)(?:手機|電腦|這個|網站|3c)?|不會打字)/],
    ['mate', /^(?:那|請問|站在|在)*(?:你|您|小屏)?(?:的)?(?:旁邊|右邊|隔壁|身邊|後面)(?:的|那個|那位|那隻|這個|這位|這隻|站的)*(?:人|動物|同事|小姐|先生|阿姨|海龜|烏龜|鹿|鳥|老鷹)?(?:是|叫)(?:誰|什麼|什麼名字|什麼動物|什麼鳥)(?:呢|啊|呀)*$|^(?:今天的)?搭檔(?:是|叫)(?:誰|什麼名字)(?:呢|啊)*$/],
    ['keep', /^(?:請|可以|可不可以|能不能|能|麻煩|那|好|也|再|順便|這題也|這個也)*(?:幫我|幫忙|替我|我想|我要)?(?:先)?(?:把)?(?:這(?:個|一?題|一?則|些|份)?(?:的)?(?:答案|資料|內容|說明)?)?(?:先)?(?:記下來|記起來|記著|存起來|存下來|存檔|收藏|收起來|留下來|保存)(?:起來|下來|一下)?(?:嗎|吧|好嗎|可以嗎|喔|給我)*$/],
    ['notes', /^(?:請問|那|我想|可以|幫我)*(?:看|找|打開|列出|查)?(?:一下)?我(?:之前|上次|昨天|前幾天|剛剛|剛才)?(?:記(?:下來|下|過|了|的)|存(?:了|下來|起來|過|的)|收藏(?:了|過|的)?)(?:的)?(?:事情?|東西|答案|期限|資料|什麼|哪些|題目)*(?:在哪裡?|放在?哪裡?)?(?:呢|嗎|啊)*$|^(?:我的)(?:筆記|待辦(?:事項)?|提醒|收藏)(?:在哪裡?|呢|有哪些|是什麼)*$/],
    ['simplify', /^(?:可以|能不能|能|請|麻煩|再)*(?:幫我|幫忙|給我|替我)?(?:整理|歸納|摘要|濃縮|列)(?:一下|成|出)*(?:重點|大綱)?(?:就好|嗎|給我)*$|^(?:請|可以)*(?:講|說|只要|給我)?重點(?:就好|是什麼|在哪|整理)?(?:嗎|呢)*$/],
    ['greet', W('你好|您好|妳好|大家好|哈囉|哈嘍|哈摟|嗨+|hi+|hello|hey|安安|早安|早|午安|晚安|早上好|下午好|晚上好|在不在|在|有人在|有人')],
    ['bye', W('掰+|拜拜|再見|bye|byebye|下次見|下次再.{1,4}|先走|先忙|先去忙')],
    ['wrong', W('(?:這|那|這個|你|您|剛剛|剛才)*(?:跟|和|與)我(?:問|想問|要問)的(?:問題)?(?:完全|根本|都|好像)*(?:沒關係|沒有關係|無關|不一樣|不同|沒關聯)|(?:你|您|小屏)?(?:剛剛|剛才)?(?:說|講|答|回答|寫)的(?:好像)?(?:不對|是錯的?|有錯|錯了?|有問題)|不對|錯|(?:你|您)?(?:答|講|說|搞|弄|回)錯|答非所問|牛頭不對馬嘴|雞同鴨講|文不對題|都不是|以上皆非|不是|不是(?:這個|這題|這樣|這意思|這個意思|那個|那個意思|我要的|我要的答案|我問的|我要問的|我想問的|我想要的)(?:答案|問題|東西|啦|耶)?|(?:你|您|妳)(?:說|講|答|回答|回)的?(?:都)?(?:不是|不對|錯|跟我(?:問|想問|要問)的).{0,12}|(?:這|那)(?:個|題)?(?:不是|並不是)我(?:要|想)?(?:要)?(?:問|找|知道)的.{0,4}|(?:我)?不是(?:要|在|想)?問(?:這個|這題|這|那個)|跟我(?:問|想問|要問)的(?:不一樣|不同|無關|沒關係|沒有關係|差很多).{0,3}|(?:還是|根本|都|你)*(?:沒有?|未)(?:回答|答|回)(?:到)?(?:我的?)?(?:問題|重點)?')],
    ['complain', W('(?:你|您|妳|小屏|這個|網站|系統|櫃檯|這)*(?:也|好|真|很|超級|超|有夠|真的|實在|太|怎麼這麼|怎麼那麼|根本|就是)*(?:笨|爛|蠢|廢|差勁|難用|雷|糟糕|糟|兩光|不聰明|沒用|沒有用|沒幫助|沒有幫助|智障|白痴|白癡|低能|不好用|弱)(?:死|透|爆|了)*|(?:都)?聽不懂人話|亂(?:講|回|答|說)|胡說八道|(?:都)?(?:講|說)廢話|廢話|傻眼|無言|氣死(?:人|我)?|浪費(?:我的?)?時間|(?:你|您|妳|小屏)?(?:怎麼|為什麼|都|一直|每次|老是|什麼|每題|一題)*(?:都)?(?:答不出來|回答不出來|答不了|不會(?:回答|答)|說不知道|難倒(?:你|小屏)?)')],
    ['thanks', W('(?:(?:非常|很|真的|真是|十分|太)*(?:謝謝|感謝|感恩|多謝|謝啦|謝|3q|thanks|thank|thx|辛苦)|ok+|okay|okok|好+|好喔|好滴|了解|瞭解|知道|懂|明白|清楚|原來如此|原來是這樣|原來|收到|沒問題|沒事|沒有問題|不用|先這樣|這樣就好|這樣就可以|沒有其他問題|沒有別的問題|沒有|太好|讚|棒|好棒|很棒|厲害|很有幫助|有幫助|對|是|是的|沒錯|嗯|(?:你|您|妳|小屏|這個|這)?(?:真的是|真的|真是|好|真|很|太|超級|超|非常)(?:厲害|棒|讚|貼心|聰明|專業|快|強|親切|可愛|方便|有用|好用|清楚|詳細|感謝|優秀|仔細|細心)(?:了)?)+')],
    ['ability', W('(?:你|您|妳|小屏|這裡|這邊|櫃檯)?(?:到底)?(?:會|能|可以|可)(?:做|幫忙|幫我|幫|回答|處理|服務|查)(?:我|忙|我們)?(?:做|查|處理|回答)?(?:什麼|甚麼|哪些|啥)(?:事情|事|問題|忙|東西|業務)?|(?:你|您|妳|小屏)(?:還|都|到底)*(?:會|懂)(?:些|點)?(?:什麼|甚麼|啥|哪些)(?:東西|事情|事)?|(?:我)?(?:可以|能)問(?:你|您|妳)?(?:什麼|甚麼|哪些|啥)(?:問題|事情|事)?|(?:這個|這)?(?:網站|系統|櫃檯|頁面|東西)?(?:要)?(?:怎麼|如何)(?:用|使用|操作)|有(?:什麼|哪些)(?:功能|服務)|(?:使用|操作)說明|功能介紹')],
    ['intro', /^(?:不好意思|請問|你好|您好|嗨|哈囉|小屏|安安|那)*(?:我)?(?:有(?:個|一個|一些|幾個|點)?(?:問題|事情|事)(?:想|要)?(?:問|請教|詢問)?|(?:想|要|可以|能|可不可以)?(?:請教|請問|詢問|諮詢|問)(?:一下|你|您|看看|個|一個|一些|幾個)*(?:問題|事情|事|(?:有關|關於)?(?:人民團體|社團|團體|協會)(?:的)?(?:事情|事|問題|業務)?|會務(?:的)?(?:問題|事)?)?)(?:可以|方便)?(?:嗎|呢|一下|喔|啊|的)*$/],
  ];
  const YESNO = /^(?:所以說|所以|那|到底|結論|簡單說|蛤|意思)*(?:是|就是)?(?:說)?(?:我們|我|這樣)?(?:是)?(?:(?:可以|行|能|要|需要|有|會|算|對)(?:還是)?(?:不可以|不行|不能|不要|不用|不需要|沒有|不會|不算|不對)|行不行|可不可以|能不能|要不要|需不需要|算不算|會不會|(?:不可以|不行|可以|要|不用|不能|不需要|需要)(?:就)?(?:對吧|對嗎|是嗎|是吧|囉|嘍))(?:呢|啊|呀|嗎|啦|喔)*$/;
  const NEXT = /^(?:所以|那|好|然後|請問)*(?:我們|我)?(?:現在|接下來|接著|第一步|首先|下一步|再來|之後|然後|後來|應該|到底)*(?:我們|我)?(?:要|該|應該|需要|得)*(?:先)?(?:從哪裡開始|(?:做|辦|處理)(?:什麼|些什麼|哪些(?:事)?|哪一?步)|怎麼開始|怎麼進行|幹嘛)(?:呢|啊|嗎|才好|比較好)*$|^(?:那|好|喔|嗯)*(?:然後|再來|接下來|接著|後來|下一步|之後)(?:呢|咧|勒|要幹嘛|要怎樣|要怎麼做|要怎麼辦|怎麼做|怎麼辦|是什麼|要做什麼)*$/;
  const MORE = /^(?:那|還|就|請問|所以)*(?:還有|有沒有|有)?(?:沒有)?(?:什麼|哪些|其他|別的|別|更)*(?:要|需要)?(?:特別)?(?:注意|留意|小心)(?:的)?(?:事項|地方|事|什麼|哪些|規定)*(?:嗎|呢|啊)*$|^(?:那|就)*(?:還有(?:嗎|呢|其他的?|別的)(?:嗎|呢|規定)*|只有這樣|就這樣|就這些|只有這些)(?:嗎|呢|而已|喔|啊)*$|^(?:可以|能不能|能|請)?(?:再)?(?:說|講|解釋|說明)?(?:更|再)?詳細(?:一?點|一些|的|說明|內容|講|說)*(?:嗎|呢)*$/;
  const REPEAT = /^(?:請|可以|麻煩|那|你)*(?:再|重新)(?:說|講|回答|看|唸|念|給我看)(?:一)?(?:次|遍)(?:嗎|呢|好嗎)*$|^重複(?:一)?(?:次|遍)?(?:嗎)*$|^(?:回到?|看|顯示)?(?:剛剛|剛才|上一?個?|前一?個?)(?:那)?(?:題|個)?(?:的)?(?:答案|回答|問題|說什麼|是什麼|說的是什麼)?(?:呢|是什麼)*$/;
  const HUMAN = /^(?:那|我|還是|可以|能|能不能|可不可以|要|想|有沒有|有|是否|請|麻煩|幫我|直接|乾脆|如果)*(?:(?:轉接|轉|接|找|問|跟|和|聯絡|聯繫|請教|換)?(?:真人|客服人員|客服|專人|承辦人員|承辦人|承辦|服務人員|人員)(?:可以|能)?(?:直接)?(?:講話|講|說話|說|問|聯絡|談|回答|服務|協助|幫忙)?|(?:人)(?:可以|能)(?:直接)?(?:問|講|幫忙|回答|協助)|(?:直接)?打電話(?:問|去)?|(?:要)?打(?:給誰|哪一?支|幾號)|(?:你們|縣府|社會處|承辦|那邊)?(?:的)?(?:電話|分機|專線)(?:是)?(?:幾號|多少|號碼|呢|給我)*|怎麼聯絡(?:你們|承辦|縣府|社會處)?|聯絡(?:方式|電話|資訊))(?:嗎|呢|啊|好嗎|比較快|好了)*$/;
  const SAMPLE = /^(?:那|請問|有沒有|有|可以|哪裡|哪邊|去|到|能|要|是否)*(?:現成|空白|官方|固定|統一|公版|相關)?(?:的)?(?:可以)?(?:範本|範例|樣本|樣張|格式|表格|表單|書表|公版|例子|抄|參考|下載)(?:的)?(?:可以|能)?(?:抄|參考|下載|看|用|給我|拿|在哪裡|在哪|哪裡有|哪裡找|哪裡下載|哪裡拿|要去哪裡下載|去哪裡下載|去哪裡拿|怎麼拿)*(?:嗎|呢|啊)*$|^(?:那|請問|要|可以)*(?:去|到|在)?(?:哪裡|哪邊|哪|何處)(?:可以|能)?(?:下載|拿到?|找得?到|領)(?:表格|範本|書表|檔案)?(?:呢|啊)*$/;
  // 開頭先否定、後面才是真正的問題：「不是啦我是要問租辦公室」→ 取後半句
  const FIX = [
    /^(?:不是(?!說)|不對|錯了|錯|no)[啦喔耶欸的呀啊吧了唷]*[，,。\s]*我?(?:的意思)?(?:是|想|要|其實|剛剛|在)*(?:問|說|知道|講|找|了解|瞭解|查|指)(?:的)?(?:是)?[，,：:\s]*(.{3,})$/,
    /^我的?意思是(?:說)?[，,：:\s]*(.{3,})$/,
    /^.{0,26}?(?:聽不懂|看不懂|不懂|沒聽懂|太複雜|太多|太長|不是我要的)[^，,。]{0,5}[，,。\s]+我?(?:只|就|其實|只有)*(?:是)?(?:想|要)(?:知道|問|了解|確認)(?:的是)?[，,：:\s]*(.{3,})$/,
    /^我(?:只是|就是|只|就)(?:想|要)(?:知道|問|了解|確認)(?:的是)?[，,：:\s]*(.{3,})$/,
    /^我(?:的意思)?(?:是|其實是|剛剛是)(?:要|想|在)*(?:問|說|指|講|找)(?:的)?(?:是)?[，,：:\s]*(.{3,})$/,
    /^我?不是(?:要|在|想)*問.{2,24}?[，,。\s]+(?:而是|我?是)(?:要|想|在)*(?:問)?[，,：:\s]*(.{3,})$/,
  ];
  function correction(raw) {
    const t = nfk(raw);
    for (const re of FIX) { const m = t.match(re); if (m) { const r = m[1].replace(/^(?:的是|是|一下)/, '').trim(); if (bare(r).length >= 3 && !/^(?:這個|那個|別的|其他的?)$/.test(bare(r))) return r; } }
    return '';
  }
  /* 民眾說明自己是哪一種團體：「我們是合作社」「我是社區發展協會的總幹事」「不是協會，是合作社」 */
  const KINDS = [
    ['合作社', /合作社|社員大會|社股/], ['社區發展協會', /社區發展協會|社區協會|社發協會/], ['工會', /工會/],
    ['公會', /公會|商業會|工業會/], ['協會', /協會|學會|聯誼會|促進會|社團|人民團體|社會團體/],
  ];
  const kindOfGroup = t => { const x = nfk(t); for (const [n, re] of KINDS) if (re.test(x)) return n; return ''; };
  const GROUPWORD = '社區發展協會|社區協會|社發協會|[一-鿿]{0,6}合作社|(?:商業|工業)?(?:同業)?公會|商業會|工業會|(?:職業|產業)?工會|一般協會|社會團體|協會|學會|聯誼會|促進會|社團';
  const SELF = new RegExp('^(?:(?:喔|哦|對|嗯|不是|因為|不好意思)*[，,\\s]*)?(?:我|我們|咱們?|本會|這裡|這邊|我這邊|我們這邊|我們這個|我家)?(?:這|這個)?(?:不是[一-鿿]{2,8}[，,\\s]*)?(?:是|屬於|算是)(?:一個|一間|一家|個|間|家|屏東縣?的|小|新成立的|剛成立的|在地的|的)*(' + GROUPWORD + ')(?:的)?(?:理事長|總幹事|會計|出納|常務監事|常務理事|監事|理事|社員|會員|幹部|志工|幹事|經理|理事主席|人)?(?:啦|喔|呀|啊|欸|耶|的)*[。！!]?$');
  function selfGroup(raw) { const m = nfk(raw).match(SELF); return m ? kindOfGroup(m[1]) : ''; }
  /* 民眾說明自己的職務：「我是新任理事長」「我剛當選監事」「我是會員」。剛接手的，直接說該先做什麼；其他的先記住，下一句的「我」才知道是誰 */
  const ROLEW = { 理事長: '理事長', 會長: '理事長', 總幹事: '總幹事', 秘書長: '總幹事', 幹事: '總幹事', 秘書: '總幹事', 工作人員: '總幹事', 會務人員: '總幹事', 常務理事: '理事', 理事: '理事', 常務監事: '監事', 監事會召集人: '監事', 監事: '監事', 會計: '會計', 出納: '會計', 財務: '會計', 財務人員: '會計', 會員: '會員', 志工: '志工', 發起人: '發起人', 籌備委員: '發起人', 籌備會召集人: '發起人', 籌備會主任委員: '發起人' };
  const SELFROLE = new RegExp('^(?:(?:您好|你好|哈囉|嗨|喔|哦|嗯|對|不好意思|那個|因為)[，,\\s]*)*(?:我|本人)(?:現在|目前|這次|今年|上個月|上週|上禮拜|最近|昨天|剛好|也|就|其實|本來就)*(剛剛?|才剛?|第一次|頭一次|新|初次|終於)?(?:是|就是|被選(?:為|上|成|到|出來當)?|被推選?為|被推舉?為|選上|當選|擔任|當上?|做|接下?|接任|上任|成為|變成|加入)(?:了)?(?:一個|個|一位|位|一名)?((?:新(?:的|任的?|來的|當選的?|接任的?|上任的?|進的?|加入的?|手)?|剛剛?(?:當選|接任?|上任|來|當|加入)的?|第一次(?:當|做)的?|菜鳥))?(?:我們)?(?:(社區發展協會|協會|社團|社區|學會|團體|這屆|本屆|這一屆|新一屆|新屆)的?)?(新(?:的|任的?|來的?|手)|剛(?:當選|接任?|上任)的)?(' + Object.keys(ROLEW).sort((a, b) => b.length - a.length).join('|') + ')(?:了|啦|喔|呀|啊|欸|耶|的|而已)*(?:[，,。\\s]*(?:什麼|很多|都|完全|還|也|事情|東西)*(?:不會|不懂|不知道|不清楚|不太懂|不太會)(?:要?(?:做什麼|怎麼做|從哪裡開始))?)?$');
  function selfRole(raw) {
    const m = nfk(raw).replace(/[。！!～~?？\s]+$/, '').match(SELFROLE); if (!m) return null;
    return { w: m[5], k: ROLEW[m[5]], group: m[3] === '社區發展協會' ? m[3] : '', fresh: !!(m[1] && m[1] !== '終於' || m[2] || m[4] || /被選|被推|選上|當選|接下?|接任|上任|成為|變成|加入|不會|不懂|不知道|不清楚|不太/.test(raw)) };
  }
  const ROLE_START = { 理事長: '新任理事長要做什麼', 總幹事: '我是新來的總幹事什麼都不會，要先從哪裡開始', 會計: '我是新的會計不知道怎麼記帳', 監事: '監事是做什麼的', 理事: '理事要做什麼', 會員: '會員有什麼權利', 志工: '志工要上什麼課', 發起人: '發起人要做什麼' };
  const ROLE_ASK = {
    理事長: [['我可以決定哪些事', '理事長有什麼權力'], ['會員大會怎麼開', '會員大會怎麼開'], ['任期快到了，怎麼改選', '我們理事長任期快滿了，要怎麼改選'], ['理事會多久開一次', '理事會多久開一次'], ['我不想做了', '理事長辭職怎麼辦']],
    總幹事: [['一年要辦哪些事', '我是新當總幹事的，一年裡面要做哪些事'], ['會議紀錄怎麼寫', '會議紀錄怎麼寫'], ['開會通知幾天前寄', '會員大會通知要幾天前'], ['改選後要報哪些文件', '改選後要報哪些文件給主管機關？'], ['決算什麼時候報', '決算什麼時候要報']],
    會計: [['帳要怎麼記', '我是新的會計不知道怎麼記帳'], ['決算什麼時候報', '決算什麼時候要報'], ['領錢要蓋誰的章', '領錢要蓋誰的章'], ['帳冊要留多久', '帳冊要保存多久'], ['捐款收據怎麼開', '捐款收據要寫什麼']],
    監事: [['我要做什麼', '監事是做什麼的'], ['我可以查帳嗎', '監事可以查帳嗎'], ['監事會多久開一次', '監事會多久開一次'], ['發現帳有問題', '帳目有問題監事發現了怎麼辦'], ['我不想做了', '監事想辭職要跟誰說']],
    理事: [['我要做什麼', '理事要做什麼'], ['理事會多久開一次', '理事會多久開一次'], ['理事會可以決定什麼', '理事會可以決定哪些事'], ['沒空去開會', '理事可以委託別人出席嗎'], ['我不想做了', '理事想辭職要經過誰同意']],
    會員: [['我有什麼權利', '會員有什麼權利'], ['我可以查帳嗎', '會員可以查帳嗎'], ['不能去開大會', '會員大會可以委託別人出席嗎'], ['會費一定要繳嗎', '會員不繳會費怎麼辦'], ['我想退會', '會員想退會怎麼辦']],
    志工: [['要上什麼課', '志工要上什麼課'], ['志工證怎麼申請', '志工證怎麼申請'], ['有沒有保險', '志工保險一定要買嗎'], ['可以領交通費嗎', '志工餐費可以報帳嗎'], ['有什麼獎', '志工可以申請什麼獎']],
    發起人: [['我要做什麼', '發起人要做什麼'], ['要找幾個人', '成立協會要幾個人'], ['要準備什麼文件', '協會立案要準備什麼東西'], ['籌備會要做什麼', '籌備會要做什麼'], ['成立大會要做什麼', '成立大會要做什麼']],
  };
  /* 說過「我是監事」，接著問「我可以看帳冊嗎」：問的是監事 */
  const ME = /^((?:那|所以|請問|那麼|然後|如果|要是)*)我(?=(?:自己|一個人|也|還|就|是不是|到底|現在|這樣|本人)*(?:可以|可不可以|能|要|不要|需要|應該|該|有權|有沒有|沒有|想|不想|會|不會|得|必須|不能|不可以|兼|領|辭|請假|沒空|有事|不幹|不做|代理|代表|簽|蓋|一定))/;

  function actOf(raw) {
    const t = bare(raw); if (!t || t.length > 26) return '';
    for (const [n, re] of ACTS) if (re.test(t)) return n;
    if (YESNO.test(t)) return 'yesno';
    if (NEXT.test(t)) return 'next';
    if (MORE.test(t)) return 'more';
    if (REPEAT.test(t)) return 'repeat';
    if (HUMAN.test(t)) return 'human';
    if (SAMPLE.test(t)) return 'sample';
    if (hasTopic(t) || entsOf(t).length) return '';
    if (only(t, NOTGET, FILL)) return 'simplify';
    if (only(t, SRC, SRCFILL) && !/(?:可以|能|可不可以|能不能)(?:拿來|當|作|當作|當成|做)+(?:為)?(?:依據|根據)/.test(t)) return 'source';
    if (/^(?:你|您|妳|這樣|這個|這|答案|內容|資料|說的|講的|是|那|欸|蛤)*(?:真的|確定|肯定|保證|真假|可信|正確|準確|準|對|可靠|可以信|可以相信|能信|不會錯|沒有?錯|沒有?騙(?:我|人)|有沒有騙(?:我|人)|有錯)(?:嗎|是這樣|這樣|可以|沒錯|不會錯|的|假的|是|呢|吧|啊|喔)*$/.test(t)) return 'certain';
    return '';
  }

  /* ===== 四、接續的省略句 → 完整的問題 ===== */
  const LEAD = /^(?:(?:那麼|那如果是|那如果|那|然後|所以|還有|另外|再來|接著|而且|可是|但是|不過|如果是|如果|假如|要是|若是|換成|改成|至於|順便問一下|順便問|對了|還是說|嗯+|喔+|哦+|欸+|好的|好)[，,、\s]*)+/;
  const PRON = /(?<!其)(?:他們|她們|它們|他|她|它)(?!人)|這個人|那個人/;
  // 「請員工要幫他保勞保嗎」：他是誰，這句話前面已經講了，不用看上一題
  const said = t => { const i = t.search(PRON), h = t.slice(0, i); return i > 0 && (/人|員工|者|志工|廠商|老師|幹部|朋友|鄰居|太太|先生|兒子|女兒|家屬/.test(h) || entsOf(h).some(e => e.cat === 'role')); };
  const THIS = /^(?:這樣|這個|那個|這種情形|這種情況|這種|這|此)/;
  const ASKW = /嗎|呢|怎麼|怎樣|如何|什麼|甚麼|哪|多少|幾|多久|誰|能不能|可不可以|要不要|是不是|有沒有|會不會|行不行|算不算|需不需要|是否|可否|何時/;
  const OFFICE = /^(?:請問|那|所以)*(?:(?:你們|妳們|您們|縣府|縣政府|社會處|承辦|櫃檯|辦公室|你|您)(?:的|那邊|那裡)?(?:辦公|上班|服務|受理|營業)?(?:地址|地點|位置|在哪|在什麼地方|怎麼去|怎麼走|幾點|時間|電話|停車|有停車)|(?:辦公|上班|服務|受理|營業)時間|幾點(?:上班|下班|開門|關門|休息|開始上班)|中午(?:有沒有|有|會|要)?(?:休息|上班|開)|(?:週|星期|禮拜)[六日天].{0,3}(?:上班|有開|有人|辦公))/;
  const strip = t => nfk(t).replace(/[，,。；;？?！!、\s]+$/g, '').replace(/(?:的話)?(?:呢|啊|呀|喔|哦|咧|哩|耶|欸|啦)+$/, '');
  // 「X呢」「X也一樣嗎」「如果是X呢」→ X（只剩一個名詞）
  function swapTarget(body) {
    const t = strip(body).replace(/(?:也|又|都|還)(?:是)?(?:這樣|一樣|相同|適用|可以|要|需要|不行|不可以|能|不能|會|有|算)*(?:規定)?(?:嗎|嘛|吧)?$/, '').replace(/(?:是)?(?:這樣|一樣|相同|適用)(?:規定)?(?:嗎|嘛|吧)?$/, '').replace(/(?:可以|不行|需要)(?:嗎|嘛|吧)$/, '').replace(/(?:嗎|嘛|吧)$/, '').replace(/(?:的話|的部分|的規定|的情形|的時候|那邊|方面)$/, '').replace(/^(?:是|換|改|問|說)/, '');
    if (!t || t.length > 10) return null;
    const es = entsOf(t); if (!es.length) return null;
    const left = t.length - es.reduce((n, e) => n + e.w.length, 0);
    return left <= 1 && es.length <= 2 ? es : null;
  }
  const same = (a, b) => a.cat === b.cat;
  /* 把上一題裡同一類的名詞換成這次說的（理事長→理事、會員大會→理事會、協會→合作社）；上一題沒有同類名詞就接在前面 */
  function swapInto(prevQ, es) {
    let q = nfk(prevQ);
    for (const e of es) {
      const have = entsOf(q).filter(x => same(x, e));
      const words = [...new Set(have.map(x => x.w))];
      if (words.includes(e.w)) continue;
      if (words.length === 1) q = q.split(words[0]).join(e.w);
      else if (words.length > 1) { const last = have[have.length - 1]; q = q.slice(0, last.i) + e.w + q.slice(last.i + last.w.length); }
      else q = e.w + q.replace(/^(?:請問|想問|我想問)/, '');
    }
    return q;
  }
  // 上一題的主題（拿掉疑問的部分）：「協會要解散，要怎麼辦」→「協會解散」、「要怎麼申請補助」→「申請補助」、「會議紀錄要寫什麼」→「會議紀錄」
  const LEADIN = /^(?:請問一下|想請問一下|想請問|請問|想問一下|想問|我想問|我要問|我想要|我想|我們想要|我們想|我們要|我們|我|那麼|那|如果|還有|所以)+/;
  const MODAL = '(?:要|該|需要|應該|可以|可不可以|能不能|能|是不是|有沒有|會不會|到底|必須|得|還|才|一定)*';
  const QTAIL = new RegExp(MODAL + '(?:寫|填|做|辦|送|繳|開|報|附|帶|準備|收|花|找|跟|用|注意|處理|申請|等)*(?:(?<!不)到)?(?:怎麼辦理?|怎麼處理|怎麼做|怎麼弄|怎麼寫|怎麼填|怎麼樣|怎樣|多久(?:時間|一次|之?內|之?前)?|多少錢|多少(?:個)?人?|幾次|幾年|幾屆|幾天(?:之?前|之?內)?|幾個(?:人|月)?|幾人|幾位|幾份|什麼時候|何時|哪些(?:東西|文件|資料)?|什麼(?:東西|文件|資料)?|誰|哪裡|哪一?個)(?:出席|同意|通過|到場?|來)?(?:申請|辦理?|開|送|才(?:會|可以|能|行|夠|算)+[一-鿿]{0,3})?$');
  function coreOf(prevQ) {
    const cs = clausesOf(prevQ).map(c => {
      let x = c.replace(LEADIN, '').replace(/(?:嗎|呢|啊|喔|吧)+$/, '');
      x = x.replace(new RegExp(MODAL + '(?:多久|幾年|幾個月|幾天)(?:時間)?(?:之?[內前後])?(?:要|才|可以|能)*(?=[一-鿿]{2})'), '');
      x = x.replace(QTAIL, '').replace(/一次|幾次|一屆/g, '');
      x = x.replace(/(?:要|該|應該)?(?:怎麼|如何)/g, '').replace(/可不可以|能不能|是不是|要不要|有沒有|可以|能夠/g, '').replace(/(?<![重需主])要(?![點件求])/g, '');
      const y = x.replace(/(?:寫|填|做|辦理?|送|繳|開|報|附|帶|收|花|處理|用|找)+$/, '');
      return y.length >= 2 ? y : x;
    }).filter(c => c.length >= 2);
    const intro = /^是[^，]{0,8}(?:理事長|總幹事|秘書長?|會計|出納|監事|理事|會員|社員|志工|幹部|新手)$/, body = cs.filter(c => !intro.test(c)); // 「我是會計，要做年度報表」：前半只是自我介紹
    const good = (body.length ? body : cs).filter(c => hasTopic(c) || entsOf(c).length);
    return (good.length ? good.slice(-2) : cs.slice(-1)).join('').slice(0, 24);
  }
  /* 拿掉疑問詞、虛詞、泛用的動詞和名詞之後，這句話還剩多少自己的內容。
     剩得多的（「講師費要扣稅嗎」「縣府要我們補正資料，一直沒補會怎樣」）本身就是完整的問題，先照原句回答，不硬接上一題 */
  const PLAIN = /怎麼辦|怎麼樣|會怎樣|怎樣|怎麼|如何|什麼時候|甚麼|什麼|多久|多少|幾[個天年次人位份屆歲月日種]|哪[裡些個邊]|哪一[個種]|哪|誰|為什麼|可不可以|能不能|要不要|需不需要|是不是|有沒有|會不會|行不行|算不算|是否|可否|可以|需要|應該|必須|一定|能夠|準備|辦理|處理|申請|決定|負責|通知|同意|通過|知道|文件|資料|東西|手續|流程|程序|步驟|時間|期限|費用|規定|範本|表格|格式|內容|結果|問題|情況|情形|部分|事情|地方|剩下|另外|其他|別人|自己|人家|如果|萬一|假如|的話|以後|之後|之前|以前|然後|接著|一直|已經|現在|到底|最後|最|縣府|縣政府|承辦人員|承辦人|承辦|社會處|正本|影本|之內|以內|內|我們|你們|他們|大家|[嗎呢吧啊喔嘛欸的了就才還也都再先後在跟和或把被對向從由很太又得著過個份張次天年月日種件點這那它他她我你您人錢能會要是有沒不可做弄寫填送寄交給拿帶用開找問說講看去到來走算花等定訂辦報收付]/g;
  const own = t => bare(t).replace(/[a-z0-9]+/gi, 'x').replace(PLAIN, '').length;
  /* 判斷這一句要不要靠上一題才看得懂。回傳 null（獨立的問題）或 { kind, text }
     kind：swap（換一個對象再問）、slot（只有疑問、沒有主題）、soft（有自己的名詞，但可能是在接著問） */
  function followType(raw, prevQ) {
    const t0 = nfk(raw), lead = (t0.match(LEAD) || [''])[0], body = t0.slice(lead.length).trim();
    const b = bare(body); if (!b || !prevQ || b.length > 24) return null;
    const es = swapTarget(body);
    if (es && (lead || /呢|一樣|這樣|也/.test(t0) || b.length <= 5) && !/^(?:是)?什麼/.test(b)) return { kind: 'swap', ents: es, body };
    const ents = entsOf(body), topic = hasTopic(body);
    if (PRON.test(body) && !said(body) && (!ents.some(e => e.cat === 'role') || /^(?:他|她)(?!人)/.test(body))) return { kind: 'pronoun', body };
    if (THIS.test(b)) return { kind: 'this', body };
    // 「理事會通過也不行嗎」「監事同意就可以嗎」：在問上一件事加上這個條件行不行
    if (b.length <= 14 && !MAIN.test(body) && /(?:也|還是|都|就)(?:不行|不可以|不能|不用|不需要|可以|行|需要)(?:了)?(?:嗎|喔|呢|吧|是嗎|對嗎)+$/.test(b)) return { kind: 'slot', body, own: 0, cond: true };
    // 問縣府自己的事（地址、上班時間），和前面在聊什麼無關
    if (OFFICE.test(b)) return null;
    // 句子本身已經講清楚一件事（自己的內容夠多，或分成兩句在講前因後果），就是新的問題
    const o = own(body); if (o >= 5 || (!lead && b.length >= 12 && clausesOf(body).length >= 2)) return null;
    if (!ents.length && !topic) return ASKW.test(b) || lead || b.length <= 8 ? { kind: 'slot', body, own: o, lead: !!lead } : null;
    // 「要不要開大會」「要報縣府嗎」「需要理事會通過嗎」：在問上一件事要不要經過這道手續
    if (/^(?:還|也|都|又|是不是|到底)*(?:要不要|需不需要|需要|不用|不需要|一定要|必須|要|得)(?:先|再)?(?:開|召開|經過|經|報|送|給|跟|讓)?(?:會員代表大會|會員大會|社員大會|大會|理監事會|理事會|監事會|會議|會|縣府|縣政府|公所|社會處|法院)(?:開會|同意|通過|決議|報備|核准|核備|備查|知道|講|說|派人)*(?:嗎|呢|嘛)?$/.test(b)) return { kind: 'slot', body };
    // 「理事長不給看怎麼辦」「他們不同意呢」：少了「看什麼、同意什麼」，要連上一題一起看
    if (!topic && ents.length && /(?:不給看?|不肯|不理(?:會|我)?|不同意|不答應|不簽(?:名)?|不蓋(?:章)?|不交(?:出來)?|不讓|拒絕|反對|不配合|不承認|不處理)(?:的話)?(?:怎麼辦|要怎麼辦|怎麼處理|呢|可以嗎|會怎樣)?$/.test(b) && b.length <= 16) return { kind: 'slot', body, own: 0 };
    const named = ents.some(e => e.cat === 'role' || e.cat === 'meeting' || e.cat === 'group' || e.cat === 'place');
    if (!named && !topic && b.length <= 14) return { kind: 'soft', body, lead: !!lead, own: o };       // 只有文件、費用名稱：「印章怎麼辦」「可以用委託書嗎」
    if (!named && topic && b.length <= 9 && !(MAIN.test(body) && ASKW.test(b))) return { kind: 'soft', body, lead: !!lead, own: o };          // 只有動作：「要多久內補選」「可以連任嗎」
    if (named && lead && b.length <= 7) return { kind: 'soft', body, lead: true, own: o };
    return null;
  }
  // 還原成幾種可能的完整問句，交給題庫比對挑最像的
  function compose(raw, prev, f) {
    const pq = nfk(prev.root || prev.q), out = [], add = x => { const y = nfk(x); if (y && y.length <= 60 && !out.includes(y)) out.push(y); };
    const core = coreOf(pq);
    let body = strip(f.body).replace(/^(?:是|就)/, '').replace(/^(什麼|哪些(?:東西|文件)?)(要準備|要注意|要帶|要附)$/, '$2$1');
    if (f.kind === 'slot' && !ASKW.test(body)) body += /^(?:臨時|定期|緊急)/.test(body) ? '' : '怎麼處理'; // 「剩下的錢呢」→「剩下的錢怎麼處理」
    const pe = entsOf(pq), role = [...pe].reverse().find(e => e.cat === 'role');
    if (f.kind === 'swap') {
      add(swapInto(prev.q, f.ents));
      if (prev.title) { const s = prev.title.split(/[：:]/)[0]; if (s.length >= 4 && entsOf(s).some(e => f.ents.some(x => same(x, e)))) add(swapInto(s, f.ents)); }
      return { texts: out, core: coreOf(out[0]), root: out[0] };
    }
    if (f.kind === 'pronoun') { const who = role ? role.w : (pq.match(/工作人員|員工|志工|會計|出納|講師|顧問|廠商|社員/) || [])[0] || (entsOf(prev.title || '').find(e => e.cat === 'role') || {}).w; if (who) add(body.replace(PRON, who)); add(core + body.replace(PRON, '')); return { texts: out, core, full: who ? nfk(core + body.replace(PRON, who)) : '' }; }
    if (f.kind === 'this') { const r = body.replace(THIS, ''); add(core + (r || body)); return { texts: out, core }; }
    if (f.kind === 'soft') { // 文件、費用這類名詞：先接會議或事件，再試只看這句話
      const mt = [...pe].reverse().find(e => e.cat === 'meeting');
      if (mt && !core.startsWith(mt.w) && entsOf(body).some(e => e.cat === 'doc')) add(mt.w + body);
      add(core + body); if (role) add(role.w + body); add(body);
      return { texts: out, core };
    }
    if (/^(?:要|應該|該|是)*(?:送|寄|交|拿)(?:件|出)?(?:去|到|給)?(?:哪(?!幾|些|種|一?(?:張|份|本|項))|誰|什麼地方)/.test(body) && !/補助|統編|統一編號|稅|法人|法院|勸募|募款|保險/.test(pq)) { add('會務文件' + body); return { texts: out, core }; }
    add(core + body);
    for (const e of pe) if (e.cat !== 'group') add(e.w + body);
    const tp = (pq.match(TOPIC) || [])[0]; if (tp) add(tp + body);
    if (prev.title) { const s = prev.title.split(/[：:，,]/)[0].replace(/怎麼.*$/, ''); if (s.length >= 3 && s.length <= 16 && !/[「」]|頁$/.test(s) && (hasTopic(s) || entsOf(s).length)) add(s + body); }
    if (prev.root && bare(prev.root) !== bare(prev.q)) add(coreOf(prev.q) + body); // 話題已經往下一層走：「可以委託嗎」之後問「一個人可以帶幾張」
    return { texts: out, core };
  }

  // 句子裡提到的角色（理監事＝理事＋監事），用來避免把「理事」換成「理事長」的題目
  function rolesOf(t) { const o = new Set(); for (const e of entsOf(t)) if (e.cat === 'role') { if (e.w === '理監事') { o.add('理事'); o.add('監事'); } else if (/榮譽|名譽/.test(e.w)) o.add('榮譽會員'); else o.add(e.w); } return o; }

  /* ===== 五、到題庫找同一件事 ===== */
  const STOPG = new Set(['可以', '以嗎', '怎麼', '什麼', '要怎', '麼辦', '要準', '需要', '是不', '不是', '有沒', '沒有', '我們', '協會', '人民', '團體', '麼樣', '多久', '幾個']);
  /* 依「這句話的字」和「上一題的主題」分別計算涵蓋率；團體類型、會議、角色、主題都不能多出或衝突 */
  function match(LU, bank, raw, prev, f, group) {
    const I = LU.ensure(bank); if (!I) return [];
    const c = compose(raw, prev, f), names = LU.slotNames;
    const sPrev = LU.slots(prev.q + (group ? '' : '')), sNow = LU.slots(f.body), sTitle = LU.slots(String(prev.title || '').split(/[：:]/)[0]);
    const want = {};
    for (const n of names) want[n] = new Set(sNow[n].length ? (n === 'topic' ? [...sNow[n], ...sPrev[n]] : sNow[n]) : sPrev[n]);
    if (f.kind === 'swap') { const s = LU.slots(c.texts[0] || ''); for (const n of names) want[n] = new Set(s[n]); }
    if (group && group !== '協會' && !want.type.size) want.type = new Set([group === '社區發展協會' ? '社區' : group]);
    const kNow = LU.kind(f.body), kind = kNow || (f.kind === 'swap' ? LU.kind(prev.q) : ''), locus = LU.locus(f.body) || (f.kind === 'swap' && LU.locus(prev.q));
    const gr = s => LU.grams(s), wgt = s => { let n = 0; for (const x of s) n += I.idf(x) ** 2; return n; };
    const cov = (a, b) => { let hit = 0, all = 0; for (const x of a) { const w = I.idf(x) ** 2 * (STOPG.has(x) ? 0.25 : 1); all += w; if (b.has(x)) hit += w; } return all ? hit / all : 0; };
    const wantRole = rolesOf(f.kind === 'swap' || f.kind === 'pronoun' ? c.texts[0] || '' : prev.q + f.body), titleRole = f.kind === 'swap' ? new Set() : rolesOf(String(prev.title || '').split(/[：:]/)[0]);
    const soft = f.kind === 'swap' ? { role: [], body: [], topic: [] } : sTitle;
    const ONE = /醫師|護理|藥師|律師|會計師|建築師|記帳士?|地政士|社工師|心理師|營養師|信用合作社|保險合作社|信合社|獅子會|扶輪|教育會|教師會|農會|漁會|商業會|工業會/, told = ONE.test(nfk(raw) + nfk(prev.q)); // 民眾只說「那公會呢」，不能接成「醫師公會」
    const U = gr(f.kind === 'swap' ? f.ents.map(e => e.w).join('') : strip(f.body)), T = gr(c.core), Cs = c.texts.map(gr);
    const out = [];
    for (const r of I.rows) {
      const rs = {}; names.forEach((n, i) => { rs[n] = r.slots[i]; });
      if (!eq(rs.type, want.type) || (!told && ONE.test(r.q))) continue;
      const rr = r.roles || (r.roles = rolesOf(r.q));
      if (![...rr].every(x => wantRole.has(x) || titleRole.has(x) || (x === '理事' || x === '監事') && (wantRole.has('理事') || wantRole.has('監事')) && rr.has('理事') && rr.has('監事'))) continue;
      if (wantRole.size && ![...wantRole].some(x => rr.has(x)) && (f.kind === 'swap' || f.kind === 'pronoun')) continue;
      if (![...rs.body].every(x => want.body.has(x) || soft.body.includes(x))) continue;
      if (![...rs.topic].every(x => want.topic.has(x) || soft.topic.includes(x))) continue;
      if (want.topic.size && ![...want.topic].some(x => rs.topic.has(x))) continue;
      if (kind !== r.kind || locus !== r.locus) continue;
      const cu = U.size ? cov(U, r.g) : 0, ct = T.size ? cov(T, r.g) : 0;
      let best = 0; const rw = wgt(r.g);
      for (const g of Cs) { let s = 0; for (const x of g) if (r.g.has(x)) s += I.idf(x) ** 2; const v = s / (Math.sqrt(wgt(g)) * Math.sqrt(rw) || 1); if (v > best) best = v; }
      // 題庫那題多出來、上一題和這句話都沒提到的內容越多，越可能是另一件更細的事（「剩下的錢呢」不等於「剩下的錢可以送給其他團體嗎」）
      let more = 0; for (const x of r.g) if (!U.has(x) && !T.has(x) && !Cs.some(g => g.has(x))) more += I.idf(x) ** 2;
      const score = 0.35 * cu + 0.25 * ct + 0.4 * best - 0.3 * (rw ? more / rw : 0);
      if (score > 0.3) out.push({ q: r.q, score, cu, ct, cos: best });
    }
    out.sort((a, b) => b.score - a.score || a.q.length - b.q.length);
    return out.slice(0, 8);
  }
  const eq = (a, b) => a.size === b.size && [...a].every(x => b.has(x));


  /* ===== 六、決定這一句怎麼處理（不碰畫面，方便測試） ===== */
  const INTERNAL = /櫃檯(?:確認|補充)|名冊查詢確認|^補充[:：]|[;；]櫃檯|[:：][a-z_-]+$/i; // 分流選單送出的內部字句，照原本流程
  const groupsIn = t => { const x = nfk(t).replace(/(?:社區發展|社區|社發)協會/g, '〔社〕').replace(/同業公會|商業會|工業會/g, '公會'); const o = new Set(); if (/〔社〕/.test(x)) o.add('社區發展協會'); if (/合作社|社員大會|社股/.test(x)) o.add('合作社'); if (/工會/.test(x)) o.add('工會'); if (/公會/.test(x)) o.add('公會'); if (/協會|學會|聯誼會|促進會|社團|人民團體|社會團體/.test(x)) o.add('協會'); return [...o]; };
  function withGroup(text, g) {
    if (!g || g === '協會' || groupsIn(text).length) return text;
    let t = nfk(text).replace(/^(?:請問|那麼|那|我們|我|本會|本社)+/, '');
    if (g === '合作社') t = t.replace(/會員代表大會/g, '社員代表大會').replace(/會員大會/g, '社員大會').replace(/會員/g, '社員');
    return g + t;
  }
  const aboutOrg = t => hasTopic(t) || entsOf(t).some(e => e.cat !== 'group' && e.cat !== 'place');
  const NODIR = /名冊|哪些(?:協會|團體|社團|公會|合作社)|幾個(?:協會|團體|社團|公會|合作社)|承辦|電話|分機/;
  /* 接上一題組出來的句子，答案裡有沒有講到民眾這句話自己的字（「有人冒名投票怎麼辦」接在「忘記開收據可以補開嗎」後面，組出來的答案完全沒提到冒名、投票，就是另一件事） */
  const ASKING = /怎麼辦|怎麼處理|怎麼樣|會怎樣|怎樣|怎麼|如何|什麼時候|什麼|多久|多少|哪些|哪裡|哪|誰|為什麼|可不可以|能不能|要不要|需不需要|是不是|有沒有|會不會|可以|需要|應該|必須|一定|有人|我們|你們|他們|自己|別人|(?<![大事協學公工開])會(?![員費址議計務籍長])|[嗎呢吧啊喔嘛的了要能有沒不]/g;
  const ownWords = t => bare(t).replace(ASKING, ' ').split(/ +/).filter(x => x.length >= 2);
  const KIN = [[/桌|椅|電腦|冷氣|電視|影印機|器材|車/, /財產|設備|物品/], [/欠|廠商|貨款|借款|貸款/, /債|清算|欠/]]; // 用詞不同、其實是同一類的東西
  const mentions = (answer, body) => KIN.some(([a, b]) => a.test(body) && b.test(answer)) || ownWords(body).some(w => { for (let i = 0; i + 2 <= w.length; i++) if (answer.includes(w.slice(i, i + 2))) return true; return false; });
  const NTH = /^(?:我)?(?:要|選|想問|點)?(?:第)?([一二三四五六七八九十1-9]|10)(?:個|題|項|則|號|點)?(?:問題)?(?:好了|吧|謝謝)?$/;
  const NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  const nthOf = raw => { const m = bare(raw).match(NTH); return m ? NUM[m[1]] || Number(m[1]) : 0; };
  const FRESH = 30 * 60e3; // 隔太久就不當成接著問
  const saying = t => { const b = bare(t); return b.length >= 5 && b.length <= 24 && !/[嗎呢?？]|怎|如何|什麼|甚麼|哪|誰|幾|多少|多久|可以|能不能|要不要|需不需要|是否|是不是|有沒有|會不會|為何|想|我要|我們要|請|查|規定|流程|(?<!沒)辦法|範本|名冊|電話|地址/.test(nfk(t)) && /了$|不|沒|無法|被|一直|忘|錯|壞|吵|告|出國|有事|過世|住院/.test(nfk(t)) && aboutOrg(t); };
  const prevSoon = (st, now) => !!(st.prev && !st.prev.dir && st.prev.title && now - st.prev.at < FRESH); // 剛才有問過別的事（但看不出是哪一類）：先照原本的方式接上一題
  /* 查過的團體：st.org ＝ { list: [名稱…], at } */
  const ORGQ = [[/^(?:他們?|它|這個(?:協會|團體)?|那個(?:協會|團體)?|該會)?(?:的)?(?:現在|現任|目前)?(?:的)?(?:理事長|會長|負責人|主席)(?:的名字|叫什麼(?:名字)?|是誰|是哪位|是哪一位|呢)?$/, '的理事長是誰'], [/^(?:他們?|它|這個(?:協會|團體)?|那個(?:協會|團體)?|該會)?(?:的)?(?:這一?屆|理監事|理事長)?(?:的)?(?:任期(?:到)?(?:什麼時候|何時|哪一天|多久|幾年|呢|到期)?|(?:什麼時候|何時|哪一年)(?:要)?(?:改選|換屆|到期|任期到)|下次改選(?:是)?(?:什麼時候)?|第幾屆|現在第幾屆)$/, '的任期到什麼時候'],
    [/^(?:他們?|它|這個(?:協會|團體)?|那個(?:協會|團體)?|該會)?(?:的)?(?:縣府)?(?:的)?承辦(?:人員|人)?(?:是誰|是哪位|呢|的電話|電話|分機|怎麼聯絡)?$/, '的承辦人是誰'], [/^(?:他們?|它|這個(?:協會|團體)?|那個(?:協會|團體)?|該會)?(?:的)?(?:聯絡)?(?:電話|怎麼聯絡|聯絡方式)(?:幾號|是多少|是幾號|呢|多少)?$/, '的電話'], [/^(?:他們?|它|這個(?:協會|團體)?|那個(?:協會|團體)?|該會)?(?:的)?(?:地址|會址|會所|辦公室)(?:在哪(?:裡)?|是哪(?:裡)?|呢)?$|^(?:他們?|它)?在哪(?:裡)?$/, '的地址在哪'],
    [/^(?:他們?|它|這個(?:協會|團體)?|那個(?:協會|團體)?|該會)?(?:的)?(?:是)?(?:什麼時候|哪一年|何時)(?:成立|立案|設立)(?:的)?$|^(?:成立|立案)(?:多久(?:了)?|幾年(?:了)?|日期|時間)(?:呢)?$|^(?:的)?(?:統編|統一編號|立案(?:字號|證號))(?:是多少|幾號|呢)?$/, '']];
  function orgAsk(text, st, now) {
    const o = st.org; if (!o || !o.list || !o.list.length || now - o.at > 30 * 60e3) return '';
    let t = bare(text).replace(/^(?:那麼|那|所以|請問|然後)+/, '').replace(/(?:謝謝|嗎|啊|喔)+$/, ''), name = o.list.length === 1 ? o.list[0] : '';
    const m = t.match(/^第([一二三四五六七八九十]|10|[1-9])(?:個|家|間|筆)(?:協會|團體)?(?:的)?/); if (m) { name = (o.all || o.list)[(NUM[m[1]] || Number(m[1])) - 1] || ''; t = t.slice(m[0].length); if (name && !t) return name; }
    if (!name) return ''; const r = ORGQ.find(x => x[0].test(t)); return r ? name + r[1] : '';
  }
  function plan(raw, st, h) {
    const bank = h.bank || [], dry = h.dry || (() => ''), has = h.has || (() => false), now = h.now || Date.now();
    if (INTERNAL.test(raw)) return { type: 'pass' };
    const self = selfGroup(raw), role = has(raw) ? null : selfRole(raw);
    if (role && (!self || self === '協會' || self === '社區發展協會')) { const g = role.group || self, prevOn = st.prev && now - st.prev.at < FRESH && !st.prev.dir; if (role.fresh) return { type: 'fixed', text: ROLE_START[role.k], raw, role: Object.assign({ at: now }, role), group: g }; if (!(self === '社區發展協會' && prevOn)) return { type: 'act', act: 'role', aspect: Object.assign({ at: now }, role, { group: g }) }; }
    if (self && !has(raw)) return { type: 'self', group: self };
    const fix = correction(raw), text = fix || String(raw).trim();
    /* 剛查過某一個團體，接著問「任期到什麼時候」「承辦人是誰」：問的是那個團體（查到好幾個時，「第二個的理事長是誰」照順序找） */
    if (!h.auto && !fix) { const q = orgAsk(text, st, now); if (q) return { type: 'follow', kind: 'org', matter: '', text: q, raw, how: 'org', cands: [], body: text, alts: [], root: q }; }
    if (!h.auto && !fix && st.role && now - st.role.at < FRESH && ME.test(text) && !has(text) && !groupsIn(text).some(x => /合作社|公會|工會/.test(x))) {
      let q = text.replace(ME, '$1' + st.role.k), t1 = dry(q); const t0 = dry(text);
      if (!t1 && !ASKW.test(q)) { const q2 = q.replace(/[。！!～~，,\s]+$/, '') + '怎麼辦', t2 = dry(q2); if (t2) { q = q2; t1 = t2; } }
      if (t1 && (t1 === t0 || !t0 || rolesOf(t1.split(/[：:]/)[0]).has(st.role.k))) return { type: 'follow', kind: 'role', matter: '', text: q, raw, how: 'role', cands: [], body: text, alts: [], root: q };
    }
    const act = fix ? '' : actOf(raw);
    if (act && !has(raw)) return { type: 'act', act };
    /* 剛列出「會議紀錄」常問的幾題，接著說「怎麼寫」「要保存多久」，或再打一個詞（「志工」→「保險」）：和那個詞合起來問 */
    if (h.TW && !h.auto && !fix && !has(text)) {
      const P = st.prev && st.prev.how === 'topic' && now - st.prev.at < FRESH ? st.prev.q : '', b = bare(text).replace(/^(?:那麼|那|所以|請問|它的?|這個|這)+(?=.{2,})/, ''), nn = h.TW.noun(text), g = st.groupSrc === 'self' && /合作社|公會/.test(st.group || '') ? st.group : '', R = st.role && now - st.role.at < FRESH ? st.role.k : '';
      const go = (t, how) => ({ type: 'follow', kind: 'swap', matter: '', text: t, raw, how, cands: [], body: text, alts: [], root: t }), menu = m => m && { type: 'act', act: 'topic', aspect: m };
      if (g && nn && !groupsIn(text).length) { const q = h.TW.direct(g + b); if (q && has(q)) return { type: 'group', text: q, raw, group: g }; const m = h.TW.pair(g, text, h.SG); if (m) return menu(m); }
      if (R && !g && b.length >= 2 && b.length <= 5 && !ASKW.test(b) && !rolesOf(text).size) { const t3 = [R + b, R + b + '怎麼辦'].find(t => { const n = (dry(t) || '').split(/[：:]/)[0]; return n.startsWith(R) && rolesOf(n).has(R); }); if (t3) return go(t3, 'role'); } // 說過「我是監事」，只打「查帳」「辭職」
      if (P && b.length <= 12 && !b.includes(P) && !groupsIn(text).some(x => /合作社|公會|工會/.test(x))) {
        const t2 = P + b, W2 = h.WM, k0 = st.matter && now - st.matter.at < FRESH ? st.matter.k : '';
        if (nn && k0 && W2 && W2.next && !/^(?:coop|guild)$/.test(k0)) { const n0 = W2.aspectNoun(text), q = W2.next(text, k0) || (n0 && W2.pick(n0, k0)) || ''; if (q) return { type: 'follow', kind: 'matter', matter: k0, text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: q }; } // 「清算」→「統編」：還在談解散
        if (nn) {
          const q = h.TW.direct(t2); if (q && has(q)) return go(q, 'compose');
          const own = h.TW.direct(text), one = own && has(own) ? { type: 'fixed', text: own, raw } : menu(h.TW.menu(text, h.SG)), two = menu(h.TW.pair(P, text, h.SG)), m = menu(h.TW.menu(t2, h.SG)) || (/合作社|公會|工會|社區發展協會/.test(P) ? two || one : one || two); if (m) return m; // 「投票」→「會費」：各是一件事，不要硬湊成「投票的會費」
          if (has(t2) || (typeof h.dryText === 'function' ? String(h.dryText(t2) || '').includes(b) : dry(t2))) return go(t2, 'compose');
          const o = h.org ? h.org(text) : ''; return o ? { type: 'fixed', text: o, raw, look: true } : { type: 'pass', maybe: true }; // 兩個詞湊不起來：當成另外問的一個詞
        }
        else if (has(t2) || !dry(text) || !(entsOf(text).length || hasTopic(text))) return go(t2, 'compose');
      }
    }
    /* 只問「要準備什麼」「要多少錢」這類問法、沒說哪一件事：正在談某件事就接著答，不知道就先問清楚（which-matter.js） */
    const WM = h.WM, SP = /合作社|公會|工會/, special0 = (st.groupSrc === 'self' && SP.test(st.group || '')) || (st.matter && /^(?:coop|guild)$/.test(st.matter.k)) || (st.prev && !st.prev.dir && groupsIn(st.prev.q).some(x => SP.test(x))); // 合作社、公會的規定不一樣，照原本的方式接
    /* 同一句短話，在談解散、改選、補助時問的是不同的題目：照正在談的那一件事找（which-matter.js 的 NEXT） */
    if (WM && WM.next && !special0 && !h.auto && !fix && st.matter && now - st.matter.at < FRESH && st.prev && !st.prev.dir && now - st.prev.at < FRESH && !groupsIn(text).some(x => SP.test(x))) { const q = /^(?:那|所以)?(?:要)?怎麼(?:申請|辦|弄|開|做|處理)(?:呢)?$/.test(bare(text)) && /統編|開戶|法人登記|志工證|榮譽卡|補發|收據|扣繳/.test(st.prev.q) && st.prev.title ? st.prev.q : WM.next(text, st.matter.k); if (q) { const k2 = WM.matterOf(q); return { type: 'follow', kind: 'matter', matter: /^(?:expel|quit|recall)$/.test(k2) ? k2 : st.matter.k, text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: st.prev.root || st.prev.q }; } }
    /* 說過「我是新任理事長」，問「銀行要改什麼」「印章要換嗎」：問的是理事長換人以後的事 */
    if (WM && WM.next && !special0 && !h.auto && !fix && st.role && st.role.fresh && st.role.k === '理事長' && now - st.role.at < FRESH && !groupsIn(text).some(x => SP.test(x))) { const q = WM.next(text, 'chair'); if (q) return { type: 'follow', kind: 'matter', matter: 'chair', text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: q }; }
    /* 「寫錯了怎麼辦」「要保存多久」：剛才在談收據就說收據，在談會議紀錄就說會議紀錄 */
    if (WM && WM.docOf && !h.auto && prevSoon(st, now) && /^(?:wrong|store)$/.test(WM.aspectOf(text))) { const d = WM.docOf(st.prev.q) || WM.docOf(st.prev.root || '') || WM.docOf(st.prev.title), q = d && WM.pick(WM.aspectOf(text), d); if (q) return { type: 'follow', kind: 'matter', matter: '', text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: st.prev.root || st.prev.q }; }
    /* 剛問完「收據要保存幾年」，接著說「那會議紀錄呢」：問的是同一點，換一種文件 */
    if (WM && WM.docOf && !h.auto && prevSoon(st, now) && /呢$/.test(bare(text)) && bare(text).length <= 10) { const as = ['store', 'wrong'].find(k => Object.values(WM.T[k]).includes(st.prev.q)), d = as && WM.docOf(text), q = d && WM.pick(as, d); if (q && q !== st.prev.q) return { type: 'follow', kind: 'swap', matter: '', text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: q }; }
    /* 剛才在談理事長出缺，接著說「補選要開大會嗎」：補選的是理事長（由理事會選），不是理事、監事 */
    if (!h.auto && !fix && prevSoon(st, now) && /補選/.test(text) && /大會|開會|什麼會|誰|怎麼選|投票|幾票/.test(text) && !/理事|監事|代表|總幹事|召集人|主席/.test(text)) { const p0 = String(st.prev.root || st.prev.q) + st.prev.q; if (/理事長/.test(p0) && !/理事(?!長)|監事/.test(p0.replace(/理事長/g, ''))) { const q = /^補選/.test(text) ? '理事長' + text : '理事長' + text.replace(/^(?:那|所以|請問)+/, ''); if (!dry || dry(q)) return { type: 'follow', kind: 'swap', text: q, raw, how: 'compose', cands: [], body: text, alts: [], root: q }; } }
    if (WM && !special0) {
      const seen = !h.auto && st.matter && now - st.matter.at < FRESH ? st.matter.k : '', asp = !has(raw) || seen ? WM.aspectIn(text) || (seen && WM.aspectNoun ? WM.aspectNoun(text) : '') : '';
      if (asp && seen) { const q = WM.pick(asp, seen); if (q) return { type: 'follow', kind: 'matter', matter: seen, text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: (st.prev && (st.prev.root || st.prev.q)) || q }; }
      if (!h.auto && st.asking && now - st.asking.at < 6e5 && !WM.aspectOf(text) && bare(text).length <= 12) { const k = /^(?:wrong|store)$/.test(st.asking.k) && WM.docOf ? WM.docOf(text) : WM.matterOf(text), q = k && WM.pick(st.asking.k, k); if (q && !has(raw)) return { type: 'follow', kind: 'matter', matter: k, text: q, raw, how: 'matter', cands: [], body: text, alts: [], root: q }; }
      const only1 = !has(raw) && WM.aspectOf(text);
      const blank = !!st.prev && (Object.values(WM.GENERAL).includes(st.prev.q) || !!WM.aspectOf(st.prev.q)); // 上一題也沒說是哪一件事，接上去只會更亂
      if (only1 === 'any' && !blank && prevSoon(st, now) && /^(?:那|那麼|所以|這樣|結果)/.test(bare(text))) return { type: 'act', act: 'next' }; // 「那怎麼辦」：接著剛才那一題往下說，不用重問是哪一件事
      if (only1 && !(!h.auto && prevSoon(st, now) && !blank && only1 !== 'any' && WM.general(only1) === '')) { const g = WM.general(only1); return g ? { type: 'fixed', text: g, raw } : { type: 'act', act: 'which', aspect: only1 }; }
    }
    if (h.auto) return fix ? { type: 'pass' } : { type: 'pass' };
    const prev = st.prev && now - st.prev.at < FRESH ? st.prev : null, exact = has(text), gs = groupsIn(text);
    /* 只打了一個詞（「修改章程」「會議紀錄」）：是一件要辦的事就直接說怎麼辦；只有名詞，列出這件事常問的幾題（topic-word.js） */
    const TW = !fix && !exact && !special0 && h.TW, short = bare(text).length <= 6, menuOf = () => { const m = TW && (short || !dry(text)) && TW.menu(text, h.SG); if (m) return { type: 'act', act: 'topic', aspect: m }; const g = TW && h.org && bare(text).length <= 12 && h.org(text); return g ? { type: 'fixed', text: g, raw, look: true } : null; }; // 六個字以內的詞，後面本來就一律列選單（keyword-menu.js），這裡換成整理過的
    if (TW) { const q = TW.direct(text); if (q && (has(q) || dry(q)) && (short || !dry(text))) return { type: 'fixed', text: q, raw }; if (!prev || prev.dir) { const m = menuOf(); if (m) return m; }
      else if (h.org && TW.noun(text) && !entsOf(text).length && !hasTopic(text)) { const g = TW.menu(text, h.SG) ? '' : h.org(text); if (g) return { type: 'fixed', text: g, raw, look: true }; } } // 正在談別的事，忽然打「太極拳」「潮州」：是要查團體，不是接著問
    // 只講了情況、沒有問句（「會員大會我沒辦法參加」「會費收不到」）：當成在問怎麼辦；自己就說得清楚，不接上一題。原句本來就有直接答案的不動
    const special = (st.groupSrc === 'self' && st.group && st.group !== '協會') || (prev && groupsIn(prev.q).some(x => x !== '協會'));
    if (!fix && !exact && !special && saying(text) && !PRON.test(text) && !dry(text)) { const t = text.replace(/[。！!～~，,\s]+$/, '') + '怎麼辦'; if (dry(t)) return { type: 'fixed', text: t, raw }; }
    const f = prev ? followType(text, prev.q) : null;
    if (f && !(exact && (f.kind === 'soft' || f.kind === 'slot'))) { // 題庫原題本身就有答案，不當成追問
      if (prev.dir && (f.kind === 'pronoun' || f.kind === 'this')) return { type: 'pass' }; // 查團體名冊的追問，原本就會接
      const c = compose(text, prev, f), grp = gs.length === 1 ? gs[0] : st.group || '';
      if (TW && !prev.dir && !f.lead && TW.noun(text) && (f.kind === 'slot' || f.kind === 'soft' || (f.kind === 'swap' && !entsOf(prev.q).some(x => (f.ents || []).some(e => e.cat === x.cat))))) { const d0 = c.texts.map(x => dry(withGroup(x, grp))).find(Boolean), hit = typeof h.dryText !== 'function' || c.texts.some(x => mentions(String(h.dryText(withGroup(x, grp)) || ''), text)); const top = h.LU && bank.length ? match(h.LU, bank, text, prev, f, grp)[0] : null; if (!(top && top.score >= 0.72) && (!d0 || d0 === prev.title || !hit)) { const m = menuOf(); if (m) return m; if (d0 && !hit && bank.some(x => x.includes(bare(text)))) return { type: 'pass', maybe: true }; } } // 「會員大會怎麼開」→「會議紀錄」：接起來還是同一則答案，改列會議紀錄常問的幾題
      if (c.texts.length) {
        const ms = h.LU && bank.length ? match(h.LU, bank, text, prev, f, grp) : [], m = ms[0];
        const any = () => c.texts.some(x => dry(withGroup(x, grp)));
        const far = () => { // 接上一題得到的答案，完全沒講到這句話自己的字：是另一件事
          if (!(f.own >= 4) || f.lead || typeof h.dryText !== 'function') return false;
          const as = c.texts.map(x => String(h.dryText(withGroup(x, grp)) || '')).filter(Boolean);
          return as.length > 0 && !as.some(a => mentions(a, f.body));
        };
        // 這句話自己就有直接的答案，接上一題得到的答案卻沒講到它：照原句回答（「會費可以不要收嗎」不是在問剛才的發起人）
        const other = () => {
          if (f.lead || typeof h.dryText !== 'function' || !(entsOf(f.body).length || hasTopic(f.body)) || !ownWords(f.body).length || !dry(f.body)) return false; // 「要用什麼格式」沒有自己的主題，一定是接著問
          const as = c.texts.filter(x => bare(x) !== bare(f.body)).map(x => String(h.dryText(withGroup(x, grp)) || '')).filter(Boolean);
          return as.length > 0 && !as.some(a => mentions(a, f.body));
        };
        const alone = () => {
          if (fix || f.cond || (f.kind !== 'slot' && f.kind !== 'soft')) return false;
          if (far() || other()) return true;
          if (f.kind === 'soft') return f.own >= 3 && !any() && !!dry(f.body);
          return (f.own >= 3 && (!!dry(f.body) || !any())) || (f.own === 2 && !f.lead && (!!(h.LU && h.LU.understand && h.LU.understand(text, bank)) || (!!dry(f.body) && !any())));
        };
        let target = '', how = '';
        if (m && m.score >= 0.72) { target = m.q; how = 'bank'; }
        else if (alone()) {
          // 有自己的內容、接上一題又沒有更合適的答案：照原句回答；雲端也找不到時，再請 Claude 連同上一題看一次（maybe）
          return Object.assign(f.lead ? { type: 'fixed', text: f.body, raw } : { type: 'pass' }, { maybe: true });
        }
        else { const cs = c.texts.map(x => withGroup(x, grp)); target = f.kind === 'swap' ? cs[0] : cs.find(x => dry(x)) || cs[0]; how = 'compose'; } // 換對象的問法直接用換好的句子；其他的先挑站內有直接答案的說法
        // 「有會員欠會費三年了」→「可以開除他嗎」：連前因一起問有專門的答案（欠會費能不能除名）時，用那一則，不要只問「可以開除會員嗎」
        if (how === 'compose' && f.kind === 'pronoun' && c.full && c.full.length <= 40) { const x = withGroup(c.full, grp), a = dry(x); if (a && a !== prev.title && a !== dry(target)) target = x; }
        if (how === 'compose' && (f.kind === 'slot' || f.kind === 'soft') && !f.cond && !fix && !f.lead && (!grp || grp === '協會')) { const own1 = dry(f.body); if (own1 && own1 === dry(target)) return { type: 'pass', maybe: true }; }
        if (bare(target) === bare(text)) return fix ? { type: 'fixed', text: fix, raw } : { type: 'pass' };
        return { type: 'follow', kind: f.kind, text: target, raw, how, cands: ms.slice(0, 4), body: f.body, alts: c.texts.filter(x => x !== target).slice(0, 3), root: f.kind === 'swap' ? target : f.kind === 'soft' || f.kind === 'slot' ? prev.root || prev.q : target };
      }
    }
    const g = st.group;
    if (!gs.length && g && g !== '協會' && (st.groupSrc === 'self' || !exact) && aboutOrg(text) && !NODIR.test(text)) {
      const t2 = withGroup(text, g);
      // 只是前面某一題提到的團體（不是民眾說「我們是…」）：只有很短的問法（「理事任期幾年」）、而且有那種團體專屬的答案才套用；完整的句子照原句回答，不要把後面每一題都硬扣到那種團體
      if (st.groupSrc !== 'self') { const own2 = dry(t2), W2 = { 合作社: /合作社|社員|社股|股金/, 公會: /公會|商業團體|工業團體|職業團體|同業/, 工會: /工會/, 社區發展協會: /社區/ }[g]; if (!own2 || (W2 && !W2.test(own2)) || bare(text).length > 9) return fix ? { type: 'fixed', text: fix, raw } : { type: 'pass' }; }
      if (g === '社區發展協會' && !dry(t2) && dry(text)) return fix ? { type: 'fixed', text: fix, raw } : { type: 'pass' }; // 社區發展協會的會務適用人民團體法，沒有專屬答案時用一般協會的答案
      return { type: 'group', text: t2, raw, group: g };
    }
    return fix ? { type: 'fixed', text: fix, raw } : menuOf() || { type: 'pass' };
  }

  const core = { plan, saying, own, hasTopic, groupsIn, withGroup, nthOf, nfk, bare, entsOf, rolesOf, hasTopic, actOf, correction, selfGroup, selfRole, ROLE_START, ROLE_ASK, kindOfGroup, followType, compose, coreOf, swapInto, swapTarget, match, ENT, clausesOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
  root.DialogueCore = core;

  /* ===== 七、接上網頁 ===== */
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof ask !== 'function' || typeof renderAnswer !== 'function') return;
  const qs = new URLSearchParams(location.search);
  if (qs.get('dlg') === '0') return;
  const AUTO = !!navigator.webdriver && qs.get('dlg') !== '1';
  const S = { prev: null, last: null, group: '', groupSrc: '', turn: null, wrongs: 0 };
  const board = () => document.querySelector('#board');
  const LU = () => window.LocalUnderstand;
  const bankOf = () => (typeof window.keywordQuestions === 'function' && window.keywordQuestions()) || [];
  const E = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let bankSet = null, bankN = 0;
  function has(q) { const b = bankOf(); if (!b.length) return false; if (!bankSet || bankN !== b.length) { bankSet = new Set(b.map(bare)); bankN = b.length; } return bankSet.has(bare(q)); }
  const BADT = /難倒小屏|是不是要問|請選擇|查無符合|想先確認|小屏分開回答/;
  // 不顯示畫面，先看站內規則對這句話有沒有直接的答案（回傳答案標題）
  function dry(q, again) {
    try {
      for (const n of ['factCalc', 'gapAnswer']) { const r = typeof window[n] === 'function' ? window[n](q) : null; if (r && r.title) return r.title; }
      const r = typeof verifiedRoundAnswer === 'function' ? verifiedRoundAnswer(q, {}) : null;
      if (r && typeof r === 'object' && r.title && !BADT.test(r.title)) return String(r.title);
      const c = !again && typeof window.paraphraseCanon === 'function' ? window.paraphraseCanon(q) : ''; // 換句話說：對得到已核對的標準問句，也算有答案
      return c && bare(c) !== bare(q) ? dry(c, true) || (has(c) ? c : '') : '';
    } catch (e) { return ''; }
  }
  // 同上，回傳標題和內文，用來看答案有沒有真的講到民眾說的那件事
  function dryText(q, again) {
    try {
      for (const n of ['factCalc', 'gapAnswer']) { const r = typeof window[n] === 'function' ? window[n](q) : null; if (r && r.title) return r.title + '\n' + (r.summary || ''); }
      const r = typeof verifiedRoundAnswer === 'function' ? verifiedRoundAnswer(q, {}) : null;
      if (r && typeof r === 'object' && r.title && !BADT.test(r.title)) return r.title + '\n' + (r.summary || '');
      const c = !again && typeof window.paraphraseCanon === 'function' ? window.paraphraseCanon(q) : '';
      return c && bare(c) !== bare(q) ? dryText(c, true) || (has(c) ? c : '') : '';
    } catch (e) { return ''; }
  }
  const isMenu = t => /是不是要問|請選擇|想先確認|小屏分開回答|想了解|哪一項|哪一種|先確認|先選/.test(t);
  const isMiss = (t, a) => !!(a && a.unanswered) || /難倒小屏|查無符合資料|暫時無法回覆/.test(t);

  /* ---------- 直接回應口語反應用的畫面（不經過把關、雲端與回報） ---------- */
  const plain = (q, a) => {
    if (window.AnswerCheck && window.AnswerCheck.release) try { window.AnswerCheck.release(); } catch (e) {}
    window.__p1Display = null;
    const o = Object.assign({ category: '小屏', steps: [], docs: [], laws: [], notes: [], related: [], actions: [], direct: true, semantic: true, dialogue: true, topicGuard: true, questionState: { focus: 'dialogue' } }, a);
    (window.renderPlainAnswer || renderAnswer)(q, o);
    const b = board(); if (b) { b.classList.remove('ac-wait'); b.querySelectorAll('.ac-note').forEach(n => n.remove()); }
    if (a.open && b) { const d = b.querySelector('details.statute-original'); if (d) d.open = true; }
    try { if (location.hash && location.hash !== '#home') location.hash = '#home'; } catch (e) {}
    try { if (a.mood && typeof pose === 'function') pose(a.mood[0], 1700, a.mood[1]); } catch (e) {}
    decorateQuick(['back']);
  };
  const ch = (label, question) => ({ label, question: question || label });
  // 去掉括號裡的條號、逐字引用的出處，留下白話的部分
  const lite = t => String(t || '').replace(/（[^（）]*(?:第\s*[\d、,，至到\-－及和]+\s*(?:條|點|項|款)|同條|同辦法|同法)[^（）]*）/g, '').replace(/^依(?:據)?[^，。]{2,24}第\s*\d+[^，。]{0,14}(?:規定)?[，,]/, '').replace(/\s+/g, ' ').trim();
  const sentences = t => String(t || '').split(/(?<=[。！？])|\n+/).map(x => x.trim()).filter(Boolean);
  const cut = (t, n) => { t = lite(t).replace(/^(?:[•・●\-]|\d+[.、．)）]|[一二三四五六七八九十]+、)\s*/, ''); if (t.length <= n) return t; const k = t.slice(0, n).search(/[，；、](?=[^，；、]*$)/); return (k > n * 0.5 ? t.slice(0, k) : t.slice(0, n)) + '…'; };
  // 難懂的字，用平常的話說明（只解釋字義，不涉及期限、門檻等規定）
  const GLOSS = [
    ['備查', '把資料報給縣府知道、留存'], ['核備', '把資料報給縣府審核、備案'], ['核定', '縣府審查同意'], ['核准', '縣府審查同意'], ['決算', '一年結束後，算清楚實際收了多少、花了多少'], ['預算', '事先估算下一年要收多少、花多少'],
    ['過半數', '超過一半；剛好一半不算'], ['三分之二以上', '每 3 個人至少要有 2 個人'], ['流會', '出席人數不夠，會開不成'], ['遞補', '由候補的人依順序補上來'], ['出缺', '職位空出來沒有人做'],
    ['罷免', '會員投票把還在任的人換下來'], ['除名', '取消會員資格'], ['停權', '暫時不能行使會員的權利'], ['解任', '不再擔任這個職務'], ['圖記', '協會的大印（大章）'], ['印模', '章蓋出來的樣子'], ['會址', '協會登記的地址'],
    ['聯席會議', '理事會和監事會合在一起開'], ['召集人', '負責通知大家來開會的人'], ['監交人', '交接時在旁邊見證的人'], ['徵信', '把捐款的收支公開，讓大家查得到'], ['清算', '解散後把帳結清、債還掉，再處理剩下的財產'], ['無給職', '不領薪水'],
    ['會員代表', '由會員選出來、代表大家開會的人'], ['連選得連任', '再選上就可以繼續做'], ['法人登記', '立案之後，再到法院辦的登記'], ['立案', '縣府核准成立並發給證書'], ['提撥', '從收入裡撥出一部分存起來'], ['核銷', '把花掉的單據整理好送去報帳'], ['任期屆滿', '這一屆做到期了'],
  ];
  const glossIn = t => GLOSS.filter(([w]) => String(t).includes(w)).slice(0, 4);
  function statuteRows(a) {
    let list = [];
    try { list = a.statutes && a.statutes.length ? (typeof relevantStatutes === 'function' ? relevantStatutes(a) : a.statutes) : []; } catch (e) { list = a.statutes || []; }
    if (list.length) return list;
    // 答案沒有另外列條文時，從內文引用的「○○法第N條」找原文
    const out = [], seen = new Set(), txt = [a.summary, ...(a.notes || []), ...(a.steps || []).map(x => Array.isArray(x) ? x.join('') : x)].join('\n');
    try {
      const names = Object.entries(statuteData.laws || {});
      for (const m of txt.matchAll(/([一-鿿]{2,24}(?:法|辦法|條例|細則|準則|標準))第\s*(\d+)\s*條(?:之\s*(\d+))?/g)) {
        const hit = names.filter(([, v]) => m[1].endsWith(v.name)).sort((x, y) => y[1].name.length - x[1].name.length)[0];
        if (!hit) continue; const no = m[2] + (m[3] ? '-' + m[3] : ''), k = hit[0] + no; if (seen.has(k) || !hit[1].articles[no]) continue;
        seen.add(k); out.push({ title: hit[1].name + '第' + no + '條', source: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=' + hit[0] }); if (out.length >= 4) break;
      }
    } catch (e) {}
    return out;
  }
  const POINT = [
    [/錢|費用|費|花|付|繳|出資/, /費用|負擔|支付|經費|費|元|錢|繳/], [/罰|處分|怎樣|後果|違規|違法|關係/, /罰|處分|警告|撤銷|限期|停止|廢止|不予|無效|風險|罰則/], [/多久|幾天|期限|什麼時候|何時|幾月|之內|多快/, /\d+\s*(?:日|天|個月|年)|[一二三四五六七八九十]+(?:日|天|個月|年)|期限|屆滿/],
    [/幾個人|多少人|幾位|人數|門檻|過半|同意/, /人|位|過半|三分之|四分之|五分之/], [/準備|文件|附|資料|東西|證件|帶/, /附|檢附|文件|紀錄|影本|名冊|申請書|證書|表/], [/代理|代替|接|代/, /代理|互推|代行|補選|遞補/],
    [/補救|補辦|補開|怎麼辦|挽回|來得及/, /補開|補辦|儘快|盡快|追認|補正|重新|改善/], [/報|備查|縣府|核備|核准/, /報請|備查|核備|核定|縣府|主管機關/], [/程序|流程|步驟|怎麼做|怎麼辦理|手續|經過/, /決議|同意|通過|提案|召開|通知|報請|步驟/],
    [/誰/, /由|理事長|理事會|監事會|會員大會|負責人/], [/可以|能不能|行不行|要不要|需要|一定/, /可以|不可以|不得|應|要|不用|不必|得/],
  ];
  function pointOf(body, a) {
    const lu = LU(), ss = sentences([a.summary].concat(a.notes || [], (a.steps || []).map(x => Array.isArray(x) ? x.join('：') : x)).join('\n')).filter(x => lite(x).length >= 8 && !/^依據的法條|請洽縣府社會處承辦/.test(x));
    const want = POINT.filter(p => p[0].test(body)).slice(0, 2), g = lu ? lu.grams(body) : new Set(); let best = null;
    ss.forEach((x, i) => { let sc = 0; want.forEach((p, k) => { if (p[1].test(x)) sc += k ? 1 : 2; }); if (lu) { const y = lu.grams(x); for (const z of g) if (y.has(z)) sc += 1; } sc -= i * 0.01; if (sc >= 1.5 && (!best || sc > best.sc)) best = { sc, x }; });
    return best ? lite(best.x).replace(/^(?:[•・●\-]|\d+[.、．)）])\s*/, '') : '';
  }
  const lawNames = (a, rows) => { const o = rows.map(r => String(r.title).replace(/[：:].*$/, '').replace(/\s+/g, '')); for (const id of a.laws || []) { try { if (ART[id]) o.push(ART[id].law + ART[id].art); } catch (e) {} } const by = new Map(); for (const x of [...new Set(o)].slice(0, 5)) { const m = x.match(/^(.*?)第(.+)條$/); if (m) by.set(m[1], [...(by.get(m[1]) || []), m[2]]); else by.set(x, null); } return [...by].map(([k, v]) => v ? k + '第' + v.sort((p, q) => parseInt(p) - parseInt(q)).join('、') + '條' : k); };
  const HOURS = '服務時間：週一至週五 上午 8:00–12:00、下午 1:30–5:30（國定假日除外）。';
  const openNow = () => { try { return window.ServiceTouch ? window.ServiceTouch.officeOpen() : true; } catch (e) { return true; } };
  const contactNote = () => openNow() ? HOURS : '現在不是上班時間，可以上班時間再打。' + HOURS;
  const topTitle = L => String(L.title).split(/[：:]/)[0];
  const POPULAR = [['怎麼成立協會', '我想成立協會'], ['改選理監事', '改選理監事要怎麼辦'], ['開會員大會', '會員大會要怎麼開'], ['財務報表', '財務報表要做哪些'], ['申請補助', '要怎麼申請補助'], ['解散協會', '協會要解散怎麼辦']];
  const askChips = () => POPULAR.map(([l, q]) => ch(l, q));
  const NOLAST = q => plain(q, { title: '請先問一個問題，小屏再幫您說明', summary: '目前還沒有上一則答案可以說明。您可以直接把想問的事打出來，或從下面選一個常見的主題。', choices: askChips(), choiceHeading: '常見的主題', mood: ['wave', '請說'] });

  const reply = {
    greet(q) { plain(q, { title: '您好，我是小屏', summary: '您好！人民團體（協會、公會、社區發展協會、合作社）的成立、開會、改選、財務報表、補助、解散，都可以問我；也可以直接說團體名稱，我幫您查立案資料和承辦人。\n\n用平常講話的方式問就可以，問完一題還可以接著問，例如「那監事呢」「要準備什麼」。', choices: askChips(), choiceHeading: '大家常問', mood: ['wave', '您好'] }); },
    intro(q) { plain(q, { title: '請說，小屏在聽', summary: '直接把情況講出來就可以，例如「我們理事長想辭職，要怎麼辦」。如果是社區發展協會、公會或合作社，也請順便告訴我，規定不太一樣。\n\n還不知道怎麼問的話，可以先從下面選一個主題。', choices: askChips(), choiceHeading: '常見的主題', mood: ['wave', '請說'] }); },
    /* 「查團體」：還沒說是哪一個 */
    find(q) { plain(q, { category: '團體查詢', title: '要查哪一個團體？把名字告訴小屏就可以', summary: '打團體的名字，例如「屏東縣登山會」。\n\n不確定名字的話，打鄉鎮或活動也可以，例如「潮州」「太極拳」。', choices: [ch('潮州鎮的團體', '潮州鎮有哪些團體'), ch('太極拳的團體', '有沒有太極拳的協會'), ch('全縣有幾個團體', '全縣總共有幾個人民團體')], choiceHeading: '試試看', actions: [{ label: '到團體查詢頁', view: 'search', sub: '' }], mood: ['listen', '要查哪一個呢'] }); },
    /* 只打了一個名詞：列出這件事常問的幾題，有書表的一起給 */
    topic(q, m) {
      let paper = ''; try { paper = window.Suggest.papers(m.t, STORE.forms.catalog.files, 1)[0] || ''; } catch (e) {}
      plain(q, { category: '請選擇問題', title: '「' + m.t + '」想知道哪一點？', summary: '點一題就有答案，也可以直接把您的情況說出來。' + (paper ? '\n\n要找範本的話，按最下面的「找書表」。' : ''), choices: m.list.map(x => ch(x)), choiceHeading: '大家常問', questionState: { focus: 'topic-menu' }, actions: paper ? [{ label: '找書表：' + m.t, view: 'forms', sub: '找:' + m.t }] : /期限|日期|時程/.test(m.t) ? [{ label: '算期限', view: 'meet', sub: 'm-dates' }] : [], mood: ['listen', '想知道哪一點呢'] });
      const at = Date.now(), k = window.WhichMatter ? window.WhichMatter.matterOf(m.t) : ''; // 記住這個詞，下一句「怎麼寫」「要多久」才接得上
      S.prev = { q: m.t.replace(/的(?=.{2,})/, ''), raw: q, title: '', root: m.t, at, dir: false, how: 'topic' }; S.matter = k ? { k, at } : S.matter && at - S.matter.at < FRESH ? { k: S.matter.k, at } : null; S.asking = null; // 談成立協會時打了「名稱」，接著打「費用」：還是在談成立協會
    },
    /* 「我是監事」：先記住，再列出這個職務常問的幾件事 */
    role(q, r) {
      const g = r.group === '社區發展協會' ? '社區發展協會的' : '';
      plain(q, { title: '知道了，您是' + g + r.w, summary: '小屏記住了，接下來您說「我」，就照' + r.w + '的身分回答。' + (g ? '\n\n社區發展協會的會務也適用人民團體法，另外還有社區發展工作要點；可以先問所在地的鄉（鎮、市）公所。' : '') + '\n\n點一題就有答案，也可以直接把您的情況說出來。', choices: ROLE_ASK[r.k].map(([l, x]) => ch(l, x)), choiceHeading: r.w + '常問', mood: ['happy nod', '記住了'] });
    },
    ability(q) { plain(q, { title: '小屏可以幫您做這些事', summary: '1. 回答會務問題：成立、開會、改選、財務報表、補助、勸募、解散等等，答案會附上法條原文。\n2. 查團體：說出團體名稱，查立案資料、任期和承辦人。\n3. 找書表：開會通知、會議紀錄、選票、委託書等範本，也可以在線上填好再下載。\n4. 算期限：什麼時候要寄開會通知、會議紀錄最晚哪一天要送縣府。\n\n問完可以接著問，不用重講一次；看不懂就說「講簡單一點」，想看依據就說「法條在哪」。', choices: askChips(), choiceHeading: '先試試看', actions: [{ label: '查團體', view: 'search', sub: '' }, { label: '下載書表', view: 'forms', sub: '' }], mood: ['talk point', '為您介紹'] }); },
    thanks(q) {
      const L = S.last; let tip = '';
      if (L) { const x = sentences(lite(L.a.summary)).find(t => /(?:\d+|[一二三四五六七八九十]+)\s*(?:日|天|個月|年)(?:之?內|之?前)|前\s*(?:\d+|[一二三四五六七八九十]+)\s*(?:日|天)/.test(t) && t.length <= 70); if (x) tip = '\n\n提醒您剛才那一題的期限：' + cut(x, 66); }
      plain(q, { title: '不客氣', summary: '不客氣，很高興能幫上忙！辦理過程中有不確定的地方，隨時再回來問我就好。' + tip, mood: ['happy nod', '不客氣'] });
    },
    /* 沒說是哪一件事：請民眾點一個 */
    which(q, asp) {
      const m = window.WhichMatter.menu(asp) || window.WhichMatter.menu('any'); S.asking = { k: asp, at: Date.now() };
      plain(q, { category: '請選擇問題', title: m.title, summary: m.summary, choices: m.choices.map(c => ch(c.label, c.question)), choiceHeading: '請點一個', questionState: { focus: 'which-matter-menu' }, mood: ['listen', '是哪一件事呢'] });
    },
    /* 「幫我記下來」「我記了什麼」：my-notes.js，只存在這台裝置 */
    keep(q) {
      const L = S.last, M = window.MyNotes, T = window.SiteTools, rec = window.__lastShown; if (!L || !M || !T || !T.askOf) return NOLAST(q);
      const k = T.askOf({ q: L.q, canon: rec && rec.a === L.a ? rec.canon : '' }), had = k && M.has(k); if (k && !had) M.keep(k, L.title);
      plain(q, k ? { title: had ? '這一題之前就記過了' : '記好了，下次打開首頁就看得到', summary: '「' + topTitle(L) + '」放在首頁的「我記下來的事」，點一下就會重新回答。\n只記在這台裝置，別人看不到；用的是共用的電腦，用完請到那裡按「全部清除」。', choices: [ch('我記下來的事')], mood: ['happy nod', '記好了'] }
        : { title: '這一題沒有記下來', summary: '您的問題裡有電話、證號這類個人資料，或是句子太長，小屏不會存起來。可以換成簡短的說法再問一次，再按答案下面的「記下來」。', mood: ['nod', '說明中'] });
    },
    notes(q) {
      const M = window.MyNotes, l = M ? M.list() : [], ans = l.filter(x => x.t === 'ans'), due = l.length - ans.length;
      if (!l.length) return plain(q, { title: '目前還沒有記下任何事', summary: '每一則答案下面都有「記下來」，按了就會放在首頁。\n到「會務辦理」的「期限試算」算好日期，按「記到首頁」，首頁會列出下一件要做的事和剩下幾天。', actions: [{ label: '算會議期限', view: 'meet', sub: 'm-dates' }], mood: ['listen', '請說'] });
      setTimeout(() => M.show(), 700);
      plain(q, { title: '您記下了 ' + l.length + ' 件事', summary: '都放在首頁的「我記下來的事」' + (due ? '，其中 ' + due + ' 件有期限' : '') + '。' + (ans.length ? '下面是記下來的答案，點一下就重新回答。' : ''), choices: ans.slice(0, 6).map(x => ch(x.title.split(/[：:]/)[0], x.q)), choiceHeading: '記下來的答案', mood: ['happy', '在這裡'] });
    },
    holiday(q) {
      const t = nfk(q), f = (t.match(new RegExp(FESTIVAL)) || [])[0] || '', wish = /端午/.test(t) ? '端午節安康' : /恭喜|新春|春節|農曆|過年|大吉/.test(t) ? '新春愉快、萬事如意' : f ? f + (/週末|假期|連假/.test(f) ? '愉快' : '快樂') : '祝您事事順心';
      plain(q, { title: wish + '！', summary: '謝謝您的祝福，也祝您和協會的夥伴平安順利。有會務上的事，隨時都可以問小屏。', choices: askChips(), choiceHeading: '大家常問', mood: ['happy nod', '謝謝您'] });
      try { if (window.PTStage) window.PTStage.shower(18); } catch (e) {}
    },
    slow(q) { plain(q, { title: '不好意思，讓您久等了', summary: '1. 如果是小屏回答得慢：比較複雜的問題會先請 Claude 核對，大約要等幾秒，請先不要關掉畫面。\n2. 如果是送縣府的案子等很久：這個網站查不到案件進度。請準備好團體名稱和送件日期，打縣府總機 08-7320415 轉社會處問承辦人員，最快。\n\n' + contactNote(), choices: [ch('送件以後多久會收到公文'), ch('我要找承辦人')], choiceHeading: '接下來', mood: ['nod', '不好意思'] }); },
    drop(q) { plain(q, { title: '好的，需要的時候再來問我', summary: '如果是小屏沒有聽懂，可以換個說法再試一次；想直接找人的話，打縣府總機 08-7320415 轉社會處。\n\n' + contactNote(), choices: [ch('我要找承辦人'), ...askChips().slice(0, 3)], choiceHeading: '或者', mood: ['wave', '隨時再來'] }); },
    elder(q) { plain(q, { title: '沒關係，這樣用比較輕鬆', summary: '1. 字太小：按最上面的「字放大」，按兩次會更大。\n2. 不想打字：按輸入框旁邊的麥克風，用講的就可以（有些手機沒有這個按鈕）。\n3. 不想看字：答案下面按「唸給我聽」。\n4. 還是不方便：直接打電話，縣府總機 08-7320415 轉社會處，承辦人員會跟您說。\n\n' + contactNote(), choices: [ch('我要找承辦人'), ...askChips().slice(0, 4)], choiceHeading: '想問的事', mood: ['happy nod', '慢慢來'] }); },
    mate(q) {
      const C = window.PTCast, st = window.PTStage && window.PTStage.state, w = C && st && st.mate ? C.WHO[st.mate] : null;
      const good = { hai: '成立、改選、開會的步驟', auntie: '志工和社區的事', turtle: '算期限、準備送件', deer: '書表下載、圖記和會議紀錄', hawk: '查團體的資料' };
      plain(q, w ? { title: '旁邊的是' + w.name + '，' + w.role, summary: w.name + '是今天的搭檔，最拿手的是' + good[st.mate] + '。點一下' + w.name + '，就會告訴您怎麼做。\n\n搭檔每次都不一定，想換人的話，按「換佈景」就可以選。', choices: askChips(), choiceHeading: '大家常問', mood: ['wave', '介紹一下'] } : { title: '今天只有小屏在櫃檯', summary: '想要有搭檔的話，按「換佈景」就可以選。', choices: askChips(), choiceHeading: '大家常問', mood: ['wave', '請說'] });
    },
    bye(q) { plain(q, { title: '再見，祝您會務順利', summary: '謝謝您來問小屏，祝您會務順利！之後有問題，隨時再回來問我。', mood: ['wave', '再見'] }); },
    simplify(q) {
      const L = S.last; if (!L) return NOLAST(q);
      if (L.a.multi) { const g0 = glossIn(L.a.multi.map(m => m.title).join('')); return plain(q, { title: '簡單說，' + ['', '', '兩', '三', '四'][L.a.multi.length] + '件事的結論是', summary: L.a.multi.map((m, i) => (i + 1) + '. ' + m.say + '\n' + (m.title ? cut(m.title.split(/[：:]/).slice(1).join('：') || sentences(m.body)[0] || m.title, 60) : '這一件要請承辦人員說明。')).join('\n') + (g0.length ? '\n\n這幾個字的意思：\n' + g0.map(([w, d]) => '• ' + w + '：' + d + '。').join('\n') : ''), choices: [ch('看原本完整的說明', '再說一次'), ch('還是看不懂，我要找承辦人', '我要找承辦人')], choiceHeading: '接下來', mood: ['talk point', '換個說法'] }); }
      const a = L.a, t = String(L.title), body = lite(a.summary), concl = /[：:]/.test(t) && t.split(/[：:]/).slice(1).join('：').length >= 6 ? t.split(/[：:]/).slice(1).join('：') : '';
      const ss = sentences(a.summary).map(x => lite(x)).filter(x => x.length >= 2 && !/^(?:依據的法條|其他細節請洽|實際個案請洽)/.test(x));
      const items = ss.filter(x => /^(?:[•・●]|\d+[.、．)）])/.test(x)), lead = ss.filter(x => !/^(?:[•・●]|\d+[.、．)）])/.test(x));
      const first = concl ? lite(concl).replace(/[。]$/, '') + '。' : cut(lead[0] || t, 90);
      const pts = (items.length ? items : lead.slice(concl ? 0 : 1)).map(x => cut(x, 46)).filter(x => x.length >= 4 && !first.includes(x.slice(0, 12))).slice(0, 3);
      const g = glossIn(first + pts.join(''));
      plain(q, { title: '簡單說：' + first.replace(/[。]$/, ''), summary: (pts.length ? '重點只有' + (pts.length === 1 ? '這一個' : ['', '', '兩個', '三個'][pts.length]) + '：\n' + pts.map((x, i) => (i + 1) + '. ' + x).join('\n') : cut(body, 120)) + (g.length ? '\n\n這幾個字的意思：\n' + g.map(([w, d]) => '• ' + w + '：' + d + '。').join('\n') : ''), choices: [ch('看原本完整的說明', '再說一次'), ch('那我要先做什麼'), ch('還是看不懂，我要找承辦人', '我要找承辦人')], choiceHeading: '接下來', mood: ['talk point', '換個說法'] });
    },
    source(q) {
      const L = S.last; if (!L) return NOLAST(q);
      const rows = statuteRows(L.a), names = lawNames(L.a, rows);
      if (!names.length) return plain(q, { title: '這一題沒有引用特定條文', summary: '剛才「' + topTitle(L) + '」這一則，是辦理方式或名冊資料的說明，沒有對應的特定條文。需要正式依據的話，請向承辦人員確認。\n\n' + contactNote(), actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }] });
      plain(q, { category: '法規依據', title: '依據是' + names.join('、'), summary: '剛才「' + topTitle(L) + '」這一題，是依這' + (names.length === 1 ? '一條' : '幾條') + '寫的：\n' + names.map(n => '• ' + n).join('\n') + '\n\n條文原文在下面，點開就能看，也可以連到全國法規資料庫核對。', statutes: rows, laws: rows.length ? [] : L.a.laws || [], open: true, choices: [ch('回到剛才的答案', '再說一次'), ch('講簡單一點')], choiceHeading: '接下來', mood: ['talk point', '依據在這裡'] });
    },
    certain(q) {
      const L = S.last; if (!L) return NOLAST(q);
      const rows = statuteRows(L.a), names = lawNames(L.a, rows);
      plain(q, { title: names.length ? '這一題有法條可以對照：' + names.slice(0, 2).join('、') : '這一題建議再向承辦人員確認', summary: names.length ? '剛才的答案是照' + names.join('、') + '整理的，條文原文放在下面，您可以自己對照。\n\n不過每個團體的章程和實際情況不一樣，正式辦理前，請以縣府承辦人員的說明為準：縣府總機 08-7320415 轉社會處。' + contactNote() : '剛才「' + topTitle(L) + '」這一則是辦理方式的說明，沒有引用特定條文。要確定的話，請打縣府總機 08-7320415 轉社會處，直接問承辦人員。' + contactNote(), statutes: rows, laws: rows.length ? [] : L.a.laws || [], open: true, actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], choices: [ch('回到剛才的答案', '再說一次')], choiceHeading: '接下來', mood: ['talk point', '依據在這裡'] });
    },
    yesno(q) {
      const L = S.last; if (!L) return NOLAST(q);
      const ss = sentences(L.a.summary).map(lite).filter(x => x.length > 1), P = /^(?:結論[：:])?(?:原則上)?(不可以|不行|不能|不用|不需要|不必|不一定|不算|不會|不是|沒有|可以|需要|要|會|算|能|有|是)(?=[，,。；;、：:]|$|的|，但)/;
      const hit = ss.find(x => P.test(x)), t2 = String(L.title).split(/[：:]/).slice(1).join('：');
      const say = hit ? hit.match(P)[1] : (t2.match(P) || [])[1];
      if (!say) return plain(q, { title: '這一題不是單純的可以或不可以', summary: '要看情況：' + cut(ss[0] || L.title, 110) + (ss[1] ? '\n' + cut(ss[1], 90) : ''), choices: [ch('講簡單一點'), ch('看完整的說明', '再說一次'), ch('我要找承辦人')], choiceHeading: '接下來' });
      const why = ss[ss.indexOf(hit) + 1] || ss.find(x => x !== hit) || '';
      plain(q, { title: '結論：' + say, summary: (hit || t2) + (why ? '\n\n' + (/^(?:但|不過|除非|如果)/.test(why) ? '' : '原因：') + cut(why, 110) : ''), choices: [ch('法條在哪裡'), ch('看完整的說明', '再說一次')], choiceHeading: '接下來', mood: ['talk point', '結論在這裡'] });
    },
    next(q) {
      let L = S.last; if (!L && S.newborn && Date.now() - S.newborn < FRESH) return nextAsk.call(null, '立案後要做什麼'); if (!L) return NOLAST(q);
      if (!(L.a.steps || []).length && S.flow && S.flow !== L && Date.now() - S.flow.at < FRESH && !/^\s*(?:\d+[.、．)）]|第[一二三四五六]步)/m.test(String(L.a.summary || ''))) L = S.flow;
      const a = L.a, st = (a.steps || []).map(x => Array.isArray(x) ? [x[0], lite(x[1] || '')] : ['', lite(x)]).filter(x => x[0] || x[1]);
      const items = st.length ? [] : sentences(a.summary).map(x => x.trim()).filter(x => /^(?:\d+[.、．)）]|第[一二三四五六]步)/.test(x)).map(x => cut(x, 80));
      if (st.length) return plain(q, { title: '先做這一步：' + (st[0][0] || cut(st[0][1], 26)), summary: (st[0][0] ? st[0][0] + '：' : '') + st[0][1] + (st.length > 1 ? '\n\n接著依序是：\n' + st.slice(1, 6).map((x, i) => (i + 2) + '. ' + (x[0] || cut(x[1], 40)) + (x[0] && x[1] ? '（' + cut(x[1], 40) + '）' : '')).join('\n') : ''), docs: a.docs || [], choices: [ch('有範本嗎'), ch('要多久'), ch('看完整的說明', '再說一次')], choiceHeading: '接下來', mood: ['talk point', '一步一步來'] });
      if (items.length >= 2) return plain(q, { title: '先做這一步：' + cut(items[0], 30), summary: items.map((x, i) => (i + 1) + '. ' + x).join('\n'), choices: [ch('有範本嗎'), ch('看完整的說明', '再說一次')], choiceHeading: '接下來', mood: ['talk point', '一步一步來'] });
      return near(L.q, 5, x => /怎麼|流程|步驟|準備|文件|先/.test(x)).then(r => plain(q, { title: '接下來可以先確認這幾件事', summary: '剛才「' + topTitle(L) + '」這一題沒有固定的步驟。下面是和它有關、常接著要辦的事，選一個小屏再說明；也可以告訴我您現在做到哪裡了。', choices: r.map(x => ch(x)), choiceHeading: '常接著問', actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }] }));
    },
    more(q) {
      const L = S.last; if (!L) return NOLAST(q);
      const n = (L.a.notes || []).map(lite).filter(Boolean), d = L.a.docs || [];
      return near(L.q, 4).then(r => plain(q, { title: n.length ? '還要注意這幾件事' : '這一題的重點就是剛才那些', summary: n.length ? n.slice(0, 5).map(x => '• ' + x).join('\n') : '剛才「' + topTitle(L) + '」該注意的都寫在答案裡了。如果是下面這些相關的事，可以接著問。', docs: d, choices: r.map(x => ch(x)), choiceHeading: '相關的問題', mood: ['talk point', '補充說明'] }));
    },
    repeat(q) { const L = S.last; if (!L) return NOLAST(q); return redraw(L); },
    human(q) {
      const g = S.group || (S.last ? groupsIn(S.last.q + S.last.title)[0] : '') || '';
      let a = null; try { a = staffAnswer(g && g !== '協會' ? g + '業務承辦人' : '人民團體承辦人', { kind: 'staff' }); } catch (e) {}
      const call = '小屏是電腦程式，沒辦法轉接，不過可以直接打電話找人：縣府總機 08-7320415，接通後說要找社會處，或直接轉下面的分機。\n\n' + contactNote();
      plain(q, Object.assign({}, a || {}, { category: '聯絡承辦', title: '找真人：縣府總機 08-7320415 轉社會處', summary: call + (g === '社區發展協會' ? '\n\n社區發展協會也可以先問所在地的鄉（鎮、市）公所。' : '') + (S.last ? '\n\n打電話時可以這樣說：「我想問' + topTitle(S.last).replace(/嗎$/, '') + '的事。」' : ''), notes: [], related: [], actions: [{ label: '看全部承辦人', view: 'contact', sub: '' }], direct: true, semantic: true, dialogue: true, topicGuard: true, mood: ['wave', '找承辦人'] }));
    },
    sample(q) {
      const L = S.last, r = formsFor((S.prev ? S.prev.q + ' ' + (S.prev.root || '') : '') + ' ' + (L ? L.title : ''));
      const list = r.files.map(f => f.name.replace(/\.(docx|xlsx)$/, '') + '（' + (f.ext === 'xlsx' ? 'Excel' : 'Word') + '）');
      if (S.group === '合作社') return plain(q, { title: '合作社的書表在「書表下載」的合作社分類', summary: '請到「書表下載」頁，上面選「合作社」，再依設立、變更、年度財務、社員大會、改選、解散選擇分類，可以單檔或整包下載。', actions: [{ label: '到書表下載', view: 'forms', sub: '合作社' }] });
      plain(q, { category: '書表範本', title: list.length ? '有，「' + r.folder + '」有這些範本' : '有，範本在「書表下載」頁', summary: (list.length ? '可以直接下載 Word 或 Excel 檔，照欄位填就可以：\n' + list.slice(0, 6).map(x => '• ' + x).join('\n') + '\n\n' : '請到「書表下載」頁，依申請、籌備會、成立大會、常年會、理監事會、改選、解散選擇分類。\n\n') + '不想用 Word 慢慢改，也可以用「會務文件線上填報」：在網頁上填一次團體名稱、日期和名單，會自動帶進通知單、會議紀錄和公文，再下載 Word 或 PDF。', actions: [{ label: list.length ? '下載「' + r.folder + '」的範本' : '到書表下載', view: 'forms', sub: r.folder || '' }], formsFlow: r.flow || 'home', mood: ['talk point', '範本在這裡'] });
      const act = board().querySelector('.actions'); if (act) { const b = document.createElement('a'); b.className = 'btn'; b.href = 'forms/' + (r.flow ? '#' + r.flow : ''); b.target = '_blank'; b.rel = 'noopener'; b.textContent = '線上填寫這些文件'; act.insertBefore(b, act.firstChild); }
    },
    wrong(q) {
      const P = S.prev, L = S.last; if (!P) return NOLAST(q);
      S.wrongs++;
      return near(P.q, 5, null, L ? L.title : '').then(r => plain(q, { title: '不好意思，小屏聽錯了。您想問的是哪一個？', summary: (L && bare(L.q) === bare(P.q) ? '您剛才問「' + (P.raw || P.q) + '」，小屏答的是「' + topTitle(L) + '」。' : '您剛才問「' + (P.raw || P.q) + '」，小屏還沒有找到合適的答案。') + '請從下面選最接近的一題；都不是的話，請把情況講具體一點，例如誰、要做什麼、卡在哪裡，像「理事長想辭職，要先開理事會嗎」。', choices: r.map(x => ch(x)).concat(P.how ? [ch('只看這句話：' + P.raw, '補問：' + P.raw)] : []), choiceHeading: '您想問的是', actions: [{ label: '直接找承辦人', view: 'contact', sub: '' }], mood: ['think', '再確認一次'] }));
    },
    complain(q) {
      const P = S.prev; if (!P) return plain(q, { title: '對不起，讓您不方便了', summary: '小屏還在學習，謝謝您告訴我。您可以把想問的事再說一次，講得具體一點，小屏會比較容易聽懂；急的話，請直接打縣府總機 08-7320415 轉社會處。', choices: askChips(), choiceHeading: '大家常問', actions: [{ label: '聯絡承辦', view: 'contact', sub: '' }], mood: ['think', '對不起'] });
      return reply.wrong(q);
    },
  };
  /* 書表：依剛才談的主題找範本 */
  const FORMSETS = [
    [/解散|清算/, '解散', 'dissolve'], [/改選|選舉|選票|投票|候選|當選|罷免|移交|交接/, '改選', 'renew'], [/成立大會|立案/, '成立大會', 'found'], [/籌備|入會申請/, '籌備會', 'prep'], [/成立|籌組|發起/, '申請表', 'prep'],
    [/會員大會|大會|常年會|手冊|委託/, '常年會', 'annual'], [/理事會|監事會|理監事|會址|搬|補選|辭職/, '理監事會', 'board'], [/財務|決算|預算|報表|工作計畫/, '常年會', 'annual'],
  ];
  const FORMKEY = [[/通知/, /開會通知/], [/紀錄/, /紀錄/], [/簽到/, /簽到/], [/委託/, /委託/], [/章程/, /章程/], [/選票|投票|選舉/, /選舉|選票/], [/移交|交接/, /移交/], [/財務|決算|預算|收支|報表|帳/, /財務報表|收支/], [/名冊/, /名冊/], [/會址|搬/, /會址/], [/辭職/, /辭職/], [/補選/, /補選/], [/入會/, /入會/], [/當選證/, /當選證明/], [/工作計畫/, /工作計畫/], [/手冊/, /手冊/], [/議程/, /議程/], [/公文|函/, /公文|函/]];
  function formsFor(text) {
    const t = nfk(text), set = FORMSETS.find(x => x[0].test(t)) || (/通知|紀錄|簽到/.test(t) ? FORMSETS[5] : null);
    if (!set) return { folder: '', flow: '', files: [] };
    let files = []; try { files = (STORE.forms.catalog.files || []).filter(f => f.f === set[1]); } catch (e) {}
    const keys = FORMKEY.filter(k => k[0].test(t)).map(k => k[1]), hit = keys.length ? files.filter(f => keys.some(k => k.test(f.name))) : [];
    return { folder: set[1], flow: set[2], files: hit.length ? hit : files.slice(0, 6) };
  }

  /* ---------- 找相近的題目（選單、接著可以問） ---------- */
  function localNear(q, n, keep, notTitle) {
    const lu = LU(), bank = bankOf(); if (!lu || !lu.ensure || !bank.length) return [];
    const I = lu.ensure(bank), g = lu.grams(q), s0 = lu.slots(q), qb = bare(q);
    let qw = 0; for (const x of g) qw += I.idf(x) ** 2; qw = Math.sqrt(qw) || 1;
    const out = [];
    I.rows.forEach(r => {
      if (bare(r.q) === qb || (keep && !keep(r.q)) || r.q.length > 28) return;
      const rs = {}; lu.slotNames.forEach((k, i) => { rs[k] = r.slots[i]; });
      if (!eq(rs.type, new Set(s0.type))) return;
      if (s0.topic.length && !s0.topic.some(x => rs.topic.has(x))) return;
      let s = 0; for (const x of g) if (r.g.has(x)) s += I.idf(x) ** 2;
      s = s / (qw * (r.w || 1)); if (s > 0.12) out.push({ q: r.q, s });
    });
    out.sort((a, b) => b.s - a.s);
    const picked = [], titles = new Set(notTitle ? [notTitle] : []);
    for (const x of out.slice(0, 40)) {
      if (picked.length >= n) break;
      if (picked.some(p => simi(lu, p, x.q) > 0.62)) continue;
      const t = dry(x.q); if (t && titles.has(t)) continue; if (t) titles.add(t);
      picked.push(x.q);
    }
    return picked;
  }
  const simi = (lu, a, b) => { const x = lu.grams(a), y = lu.grams(b); let k = 0; for (const g of x) if (y.has(g)) k++; return k / (Math.min(x.size, y.size) || 1); };
  async function near(q, n, keep, notTitle) {
    const su = window.SemanticUnderstand, lu = LU(); let top = [];
    if (!navigator.webdriver && su && su.search && !(typeof scrubPII === 'function' && scrubPII(q) !== q)) {
      try { const j = await Promise.race([su.search(q), new Promise(r => setTimeout(() => r(null), 2500))]); top = ((j && j.top) || []).filter(t => t.s >= 0.78 && (typeof t.r !== 'number' || t.r >= 0.5) && bare(t.q) !== bare(q) && (!lu || lu.sameType(q, t.q)) && (!keep || keep(t.q))).map(t => t.q); } catch (e) {}
    }
    const titles = new Set(notTitle ? [notTitle] : []), out = [];
    for (const x of top.concat(localNear(q, n + 3, keep, notTitle))) {
      if (out.length >= n) break; if (out.includes(x) || (lu && out.some(p => simi(lu, p, x) > 0.7))) continue;
      const t = dry(x); if (t && titles.has(t)) continue; if (t) titles.add(t); out.push(x);
    }
    return out;
  }

  /* ---------- 重新顯示上一則答案 ---------- */
  function redraw(L) { S.turn = L.turn || null; window.__p1Display = null; (window.renderPlainAnswer || renderAnswer)(L.q, Object.assign({}, L.a, { semantic: true })); afterShow(true); }

  /* ---------- 提問的入口 ---------- */
  const nextAsk = ask;
  let queued = '', qtimer = 0;
  function later1(raw) {
    queued = raw; clearInterval(qtimer); const t0 = Date.now();
    qtimer = setInterval(() => {
      if (Date.now() - t0 > 20000) { clearInterval(qtimer); queued = ''; return; }
      const b = board(); if (running || (typeof busy !== 'undefined' && busy) || (b && b.classList.contains('ac-wait'))) return;
      clearInterval(qtimer); const q = queued; queued = ''; if (q) ask(q);
    }, 120);
  }
  if (typeof window.askWithoutRoute !== 'function') window.askWithoutRoute = nextAsk; // 理解層換成標準問句重問時用，不再當成民眾新的一句話
  /* 前面問過的話（最多兩句）：請 Claude 核對答案時一併附上，它才知道「多久會下來」「可以叫我兒子去嗎」是在問哪一件事。
     實測（2026-12-22）：附上前文後，這類句子多半能找到題庫裡的那一題；和前文無關的新問題也不會被帶偏 */
  const HIST = [];
  let ctxOf = null;
  function remember(raw) {
    const now = Date.now(), pii = x => typeof scrubPII === 'function' && scrubPII(x) !== x;
    const old = HIST.filter(x => now - x.at < 10 * 60e3 && bare(x.q) !== bare(raw) && !pii(x.q)).slice(-2).map(x => (x.as || x.q).replace(/[\s「」<>]+/g, ' ').trim().slice(0, 42));
    ctxOf = old.length && raw.length <= 60 && !pii(raw) ? { raw, before: old.join('；'), say: raw } : null;
    HIST.push({ q: raw, at: now }); if (HIST.length > 6) HIST.shift();
  }
  // 這一題（還原後的句子）送雲端核對時要附的前文；民眾已經換題就不附
  const context = text => { if (!ctxOf) return null; const T = S.turn, b = bare(text); return b === bare(ctxOf.raw) || (T && bare(T.raw) === bare(ctxOf.raw) && bare(T.text) === b) ? { before: ctxOf.before, say: ctxOf.say, as: T && T.how === 'follow' && bare(T.text) !== bare(ctxOf.say) ? T.text : '', follow: !!(T && T.how === 'follow') } : null; };
  let running = false;
  ask = async function (q) {
    const raw = String(q == null ? '' : q).trim();
    if (!raw) return;
    if (running || (typeof busy !== 'undefined' && busy)) return later1(raw); // 小屏還在回答上一題：先記下來，答完馬上接著回答，不要讓民眾的問題不見
    running = true;
    try {
      S.turn = null;
      const m0 = raw.match(/^補問：(.+)$/); if (m0) return await nextAsk.call(this, m0[1]);
      // 選單列了好幾題時，回「第二個」「2」就是選那一題
      const n = nthOf(raw), btns = n ? [...document.querySelectorAll('#board .qbtn[data-q]')] : [];
      if (n && btns[n - 1] && !AUTO) { S.turn = { raw, text: btns[n - 1].dataset.q, how: 'nth' }; return await nextAsk.call(this, btns[n - 1].dataset.q); }
      if (!AUTO && raw.length <= 10 && window.TopicWord && window.Suggest && window.Suggest.load && !window.Suggest.ready()) await Promise.race([window.Suggest.load(), new Promise(r => setTimeout(r, 900))]); // 只打一個詞的要用到常問的題目清單；沒點過輸入框（用說的、從別的地方帶過來）時還沒下載
      const rd = readIt(raw), said = rd.text;
      let p = plan(said, S, { bank: bankOf(), LU: LU(), dry, dryText, has, auto: AUTO, WM: window.WhichMatter, TW: window.TopicWord, SG: window.Suggest, org: orgWord });
      if (p.type === 'pass' && said !== raw) p = { type: 'fixed', text: said, raw, maybe: p.maybe };
      window.__dialogueLast = p;
      // 換成另一件沒提團體類型的完整問題，就不再記著前面某一題提到的團體（民眾自己說「我們是…」的才繼續記）
      if (S.groupSrc === 'question' && (p.type === 'pass' || p.type === 'fixed') && !groupsIn(said).length) { S.group = ''; S.groupSrc = ''; }
      if (S.act === 'sample' && /^(?:那|是|要)*(?:在|去)?哪(?:裡|邊|兒)?(?:呢|啊)?$/.test(bare(raw))) return await reply.sample(raw);
      S.act = p.type === 'act' ? p.act : '';
      if (p.role || p.act === 'role') { S.role = p.role || p.aspect; if (S.role.group) { S.group = S.role.group; S.groupSrc = 'self'; } }
      if (p.type === 'act') return await reply[p.act](raw, p.aspect);
      remember(raw);
      if (p.type === 'self') return await tellGroup(raw, p.group);
      if (p.type === 'follow') p.text = await refine(p);
      if (p.type === 'follow' || p.type === 'group' || p.type === 'fixed') {
        if (HIST.length) HIST[HIST.length - 1].as = p.text; // 下一句要附前文時，用還原後的句子（「要開會嗎」→「協會搬家要開會嗎」），Claude 才看得懂在談什麼
        S.turn = { raw, text: p.text, how: p.type, look: !!p.look, me: p.how === 'role' && S.role ? S.role.w : '', group: p.group || '', alts: p.alts || [], root: p.root || '', matter: p.matter || '', before: S.last ? S.last.title : '', prevQ: S.prev ? S.prev.q : '', fixes: rd.fixes };
        return await nextAsk.call(this, p.text);
      }
      if (p.maybe && S.prev) S.turn = { raw, text: raw, how: 'maybe', alts: [], root: '', before: '', prevQ: S.prev.q };
      return await nextAsk.call(this, raw);
    } finally { running = false; }
  };
  /* 只打了地名、活動或某一類團體：換成查團體的問法。換完會變成在問別件事的（「記帳士」→ 記帳）就不換 */
  function orgWord(t) {
    try { const G = window.GroupServiceCore, q = window.TopicWord.org(t, STORE.dir.rows, { townOf: typeof townOf === 'function' ? townOf : null, wordsFor: G && G.wordsFor }); if (!q) return ''; const a = dry(q); return !a || /名冊|有關的團體|查詢/.test(a) ? q : ''; } catch (e) { return ''; }
  }
  /* 先整理民眾打的字（read-question.js）：有同音錯字的一定用改過的；只是口頭語多的，原句本來就有直接答案就不動 */
  function readIt(raw) {
    const R = window.ReadQuestion, no = { text: raw, fixes: [] }; if (!R || has(raw) || INTERNAL.test(raw) || raw.length > 200 || actOf(raw)) return no;   // 「我想問協會的事」「謝謝」這類反應的話不用整理
    let r = null; try { r = R.read(raw); } catch (e) { return no; }
    if (!r || !r.text) return no;
    if (r.fixes.length) return { text: r.text, fixes: r.fixes };
    if (bare(r.text) === bare(raw) || (dry(raw) && !dry(r.text))) return no;
    return { text: has(r.text) || dry(r.text) || !dry(raw) ? r.text : raw, fixes: [] };
  }
  /* 還原後的問句如果只會得到「和剛才同一則」、而且那一則沒寫到這一點，改找題庫裡專門講這一點的題目 */
  async function refine(p) {
    if (p.how === 'bank') return p.text;
    const t = dry(p.text), L = S.last, again = !!(t && L && t === L.title);
    if (t && !again) return p.text;
    if (again && pointOf(p.body || p.raw, L.a)) return p.text;
    const c = (p.cands || []).find(x => x.score >= 0.33 && x.cu >= 0.5 && dry(x.q) && dry(x.q) !== (L && L.title));
    if (again && c) return c.q;
    const su = window.SemanticUnderstand, lu = LU();
    if (navigator.webdriver || !su || !su.search || (typeof scrubPII === 'function' && scrubPII(p.text) !== p.text)) return p.text;
    try {
      const j = await Promise.race([su.search(p.text), new Promise(r => setTimeout(() => r(null), 2500))]);
      const hit = ((j && j.top) || []).find(x => x.s >= (again ? 0.84 : 0.9) && (typeof x.r !== 'number' || x.r >= 0.95) && (!lu || lu.sameType(p.text, x.q)) && (!su.guard || su.guard(p.text, x.q)) && dry(x.q) !== (L && L.title));
      if (hit) return hit.q;
    } catch (e) {}
    return p.text;
  }
  async function tellGroup(raw, g) {
    const P = S.prev; S.group = g; S.groupSrc = 'self'; if (/(?:新|剛)(?:剛)?(?:成立|立案|設立)|新的?協會/.test(raw)) S.newborn = Date.now();
    if (g === '工會') return nextAsk.call(null, raw);
    // 剛問完就補一句「我們是合作社」：用那一種團體的規定，把上一題重新回答一次
    if (P && Date.now() - P.at < FRESH && !P.dir && !groupsIn(P.q).includes(g)) {
      const base = nfk(P.q).replace(/^(?:一般)?(?:社區發展協會|社區協會|合作社|協會|公會)(?:的)?/, ''), t = withGroup(base, g);
      if (g !== '協會' && aboutOrg(base) && (dry(t) || g === '合作社')) { S.turn = { raw, text: t, how: 'regroup', group: g }; return nextAsk.call(null, t); }
    }
    const tip = { 合作社: '合作社適用合作社法，任期、開會和財務規定都和協會不一樣，接下來小屏會用合作社的規定回答。', 社區發展協會: '社區發展協會的會務也適用人民團體法，另外還有社區發展工作要點；可以先問所在地的鄉（鎮、市）公所。', 公會: '公會除了人民團體法，還有商業團體法、工業團體法等規定，接下來小屏會優先用公會的規定回答。', 協會: '好的，接下來小屏用一般協會（社會團體）的規定回答。' }[g] || '';
    plain(raw, { title: '知道了，您這邊是' + g, summary: tip + '\n\n請問想問什麼呢？', choices: [['改選', g + '多久要改選一次'], ['開會', g === '合作社' ? '合作社多久要開一次社員大會' : g + '會員大會要怎麼開'], ['財務報表', g + '財務報表要做哪些'], ['解散', g + '要解散怎麼辦']].map(([l, x]) => ch(l, x)), choiceHeading: '常見的主題', mood: ['happy nod', '記住了'] });
  }

  /* ---------- 答案顯示之後：標示理解方式、記住上一題 ---------- */
  const prevRender = renderAnswer;
  renderAnswer = function (q, a) { const out = prevRender.apply(this, arguments); try { afterShow(); } catch (e) {} return out; };
  function afterShow(again) {
    const rec = window.__lastShown, b = board(); if (!rec || !b || !rec.a || rec.a.dialogue) return;
    if (/^打招呼$/.test(String(rec.a.category || ''))) return;
    const T = S.turn, title = String(rec.a.title || ''), mine = T && [T.text, T.raw].some(x => bare(x) === bare(rec.q) || bare(x) === bare(rec.canon || ''));
    if (mine) {
      const ql = b.querySelector('.qline b'); if (ql) ql.textContent = T.raw;
      if (T.how !== 'nth' && T.how !== 'fixed' && T.how !== 'maybe' && !b.querySelector('.dlg-note')) {
        const lu = b.querySelector('.local-understand'), n = document.createElement('div');
        n.className = 'dlg-note'; n.setAttribute('role', 'note');
        n.innerHTML = T.how === 'follow' ? (/是不是要問/.test(title) || isMiss(title, rec.a) ? '小屏以為您是接著上一題在問，但沒有找到直接的答案。如果是另一件事，請把事情說完整一點。' : (T.me ? '您說過您是' + E(T.me) + '，小屏把這句話理解成：<b>「' : '小屏接著上一題，把這句話理解成：<b>「') + E(T.text) + '」</b>') : T.how === 'regroup' ? '改用' + E(T.group) + '的規定，重新回答：<b>「' + E(T.text) + '」</b>' : '您問的是' + E(T.group) + '，小屏用' + E(T.group) + '的規定回答。';
        const x = document.createElement('button'); x.type = 'button'; x.className = 'dlg-not'; x.textContent = T.how === 'group' ? '改用一般協會的規定' : '不是這個意思';
        x.onclick = () => { if (T.how === 'group') { S.group = '協會'; S.groupSrc = 'self'; ask('一般協會' + T.raw.replace(/^(?:請問|那)/, '')); } else ask('不是這個意思'); };
        n.appendChild(x); if (lu) lu.remove();
        const at = b.querySelector('.acat') || b.querySelector('.atitle'); if (at) at.parentNode.insertBefore(n, at); else b.prepend(n);
      }
      if ((T.fixes || []).length && !b.querySelector('.dlg-fix')) {
        const n = document.createElement('div'); n.className = 'dlg-note dlg-fix'; n.setAttribute('role', 'note');
        n.innerHTML = '<span>小屏把' + T.fixes.slice(0, 3).map(([x, y]) => '「' + E(x) + '」看成<b>「' + E(y) + '」</b>').join('、') + '來回答。</span>';
        const at = b.querySelector('.dlg-note') || b.querySelector('.acat') || b.querySelector('.atitle'); if (at) at.parentNode.insertBefore(n, at);
      }
      // 追問的答案和剛才同一則：直接指出這一點寫在哪裡，不要讓民眾把同一段再讀一次
      if (T.how === 'follow' && T.before && T.before === title && !b.querySelector('.dlg-point')) {
        const pt = pointOf(T.raw, rec.a), d = document.createElement('div'); d.className = 'dlg-point';
        d.innerHTML = pt ? '<strong>您問的這一點</strong>' + E(pt) : '<strong>您問的這一點</strong>剛才的答案沒有直接寫到「' + E(strip(T.raw)) + '」，建議向承辦人員確認：縣府總機 08-7320415 轉社會處。';
        const at = b.querySelector('.summary'); if (at) at.parentNode.insertBefore(d, at);
      }
    }
    const text = mine ? T.text : rec.canon && !rec.q ? rec.canon : rec.q, gs = groupsIn(text);
    // 雲端換成題庫另一題回答：主題相同（或看不出主題）才繼續記著原本在談的事；換過去的那一題講的是別的主題，就從那一題接下去
    const tp = x => { try { return LU().slots(x).topic; } catch (e) { return []; } }, kept = T && !mine && T.how === 'follow' && T.root && (!tp(text).length || tp(text).some(x => tp(T.root).includes(x)));
    if (gs.length === 1 && !again) { if (S.groupSrc !== 'self' || gs[0] !== S.group) S.groupSrc = 'question'; S.group = gs[0]; }
    if (!again) { // 記住剛才查到的團體（一個或一串），下一句「承辦人是誰」才知道在問誰
      const gl = /團體查詢/.test(String(rec.a.category || '')) ? (rec.a.groups || []).map(g => g && g.n).filter(Boolean) : [], one = gl.length > 1 && title && gl.includes(title) ? [title] : gl;
      const nm = gl.length !== 1 && S.org && mine ? (S.org.all || S.org.list).find(n => text.startsWith(n)) : ''; // 「第一個的電話」：接下來問的都是這一個
      if (nm) S.org = { list: [nm], all: S.org.all, at: Date.now() }; else if (one.length && one.length <= 10 && !/^本縣名冊$/.test(title)) S.org = { list: one, all: one.length > 1 ? one : (S.org && S.org.all) || one, at: Date.now() }; else if (S.org && bare(text).length >= 6 && !S.org.list.some(n => text.includes(n))) S.org = null;
    }
    const M = rec.a.multi && rec.a.multi.length ? rec.a.multi[rec.a.multi.length - 1] : null; // 一次問好幾件事：下一句多半接著最後一件
    if (!again && M) S.prev = { q: M.full || text, raw: mine ? T.raw : text, title: M.title || '', root: rec.a.multi[0].full || text, at: Date.now(), dir: false, how: '' };
    else if (!again) S.prev = { q: text, raw: mine ? T.raw : text, title: isMenu(title) || isMiss(title, rec.a) ? '' : title, root: (mine || kept) && T.root ? T.root : text, at: Date.now(), dir: /團體查詢/.test(String(rec.a.category || '')), how: mine ? T.how : '' };
    if (!again && window.WhichMatter && !(S.prev && S.prev.dir)) { // 記住正在談哪一件事；接著問的句子只要還在講同一件事就不換（搬家問到「要改章程嗎」，還是在談搬家）
      const X = window.WhichMatter, now = Date.now(), same1 = mine && (T.how === 'follow') && S.matter && now - S.matter.at < FRESH && X.still(S.matter.k, text);
      const short = S.matter && now - S.matter.at < FRESH && bare(mine ? T.raw : text).length <= 9; // 很短的一句話、又沒說是別件事：還是在談原本那一件，不要被答案的標題帶走
      const k = mine && T.matter ? T.matter : same1 ? S.matter.k : X.matterOf(M ? M.full || M.title : text) || (short ? S.matter.k : isMenu(title) || isMiss(title, rec.a) ? '' : X.matterOf(title));
      if (k) S.matter = { k, at: now }; else if (!mine && bare(text).length >= 8) S.matter = null; S.asking = null;
    }
    if (M || (!isMenu(title) && !isMiss(title, rec.a))) {
      S.last = { q: text, a: rec.a, title, turn: mine ? T : null, at: Date.now() }; S.wrongs = 0;
      if ((rec.a.steps || []).length >= 3) S.flow = S.last;
      later(rec, title, text);
    }
  }
  /* ---------- 答案下方：接著可以問 ＋ 常用的反應 ---------- */
  let timer = 0;
  function later(rec, title, text) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const b = board(); if (!b || window.__lastShown !== rec || b.querySelector('.dlg-next')) return;
      const box = document.createElement('div'); box.className = 'dlg-next';
      const rel = (rec.a.related || []).length || (rec.a.choices || []).length || rec.a.groups && rec.a.groups.length ? [] : localNear(text, 3, null, title);
      if (rel.length >= 2) box.innerHTML = '<h3>接著可以問</h3>' + rel.map(x => '<button type="button" class="qbtn" data-q="' + E(x) + '">' + E(x) + '</button>').join('');
      const at = b.querySelector('.actions'); if (rel.length >= 2 && at) at.parentNode.insertBefore(box, at);
      const quick = ['simple']; if ((statuteRows(rec.a).length || (rec.a.laws || []).length) && !b.querySelector('.statute-original,.lawrow')) quick.push('source'); /* 條文已經列在答案下面時，不用再放一顆「法條在哪裡」 */ if (formsFor(text + ' ' + title).folder && !/補助|勸募|志工|稅/.test(text)) quick.push('sample'); quick.push('human');
      decorateQuick(quick);
    }, 350);
  }
  const QUICK = { simple: ['講簡單一點', '講簡單一點'], source: ['法條在哪裡', '法條在哪裡'], sample: ['有範本嗎', '有範本嗎'], human: ['找承辦人', '我要找承辦人'], back: ['回到剛才的答案', '再說一次'] };
  function decorateQuick(keys) {
    const b = board(); if (!b || b.querySelector('.dlg-quick')) return;
    keys = keys.filter(k => k !== 'back' || (S.last && !b.querySelector('.qbtn[data-q="再說一次"]'))); if (!keys.length) return;
    const d = document.createElement('div'); d.className = 'dlg-quick'; d.setAttribute('aria-label', '也可以直接這樣說');
    d.innerHTML = keys.map(k => '<button type="button" data-q="' + E(QUICK[k][1]) + '">' + E(QUICK[k][0]) + '</button>').join('');
    const at = b.querySelector('.actions'); if (at) at.parentNode.insertBefore(d, at.nextSibling); else b.appendChild(d);
  }
  const css = document.createElement('style');
  css.textContent = '.dlg-note{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 14px;padding:10px 14px;border-radius:12px;background:var(--soft,#f6f1e8);font-size:.95em;line-height:1.7}.dlg-note b{font-weight:700}.dlg-not{font:inherit;font-size:.95em;color:var(--primary);background:none;border:0;border-bottom:1px solid currentColor;padding:4px 0;cursor:pointer;min-height:32px}.dlg-point{margin:0 0 14px;padding:14px 18px;border:1.5px solid var(--sun);border-radius:14px;background:var(--surface);line-height:1.85}.dlg-point strong{display:block;color:var(--primary);font-size:.92rem;margin-bottom:4px}.dlg-next{margin:22px 0 4px}.dlg-next h3{font-size:1rem;margin:0 0 8px}.dlg-quick{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 2px}.dlg-quick button{font:inherit;font-size:.95rem;color:var(--ink);background:var(--surface);border:1.5px solid var(--line);border-radius:999px;padding:8px 16px;min-height:42px;cursor:pointer}.dlg-quick button:hover{border-color:var(--primary);color:var(--primary)}.dlg-quick button:focus-visible,.dlg-not:focus-visible{outline:3px solid var(--sun);outline-offset:2px}#board.ac-wait .dlg-next,#board.ac-wait .dlg-quick{display:none}@media print{.dlg-quick,.dlg-next,.dlg-not{display:none}}';
  document.head.append(css);
  window.Dialogue = { state: S, context, orgWord, dry, dryText, near, localNear, formsFor, has, typedText: t => (S.turn && bare(S.turn.raw) === bare(t) ? S.turn.text : t) };
})(typeof window !== 'undefined' ? window : globalThis);
