(function(root){
'use strict';
const cite=(n,title)=>({title:'民法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno='+n});
const finance={title:'社會團體財務處理辦法第16、17條：團體收入與收據',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'};
const taxes={title:'所得稅法第88、89條：租金扣繳與扣繳義務人',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0340003'};
const address={title:'人民團體法第6條與會務輔導辦法第6、8條：會址與分支',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'};
const cfg={direct:true,category:'社會團體會務｜活動場地租約',questionState:{focus:'cross-activity-lease'}};
function answer(q){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>740||/信用合作社|社員大會|工業同業公會|商業同業公會/.test(s))return null;
 const pick=s.match(/;櫃檯場地承租人:(association|personal|unknown)$/)?.[1];
 const setting=/(?:租場地|活動室|活動場地|上課地點|上課處|活動空間|借場地|分時使用|租約|房租|場地契約)/.test(s);
 const plainVenueTerm=/(?:租|承租)(?:活動)?場地.{0,7}(?:[一二兩三四五六七八九十0-9]+年|租期).{0,8}(?:書面|口頭|契約)/.test(s);
 const rental=plainVenueTerm||/承租|房東|租[約金]|房租|轉租|出租|租.{0,10}活動室/.test(s);
 const named=s.replace(/(?:不是|並非|不適用|不是在問)(?:一般)?(?:合作社|工會|公會)/g,'');
 const association=/協會|社會團體|社團法人/.test(named);
 if(/合作社/.test(named)&&association&&/(?:共用|合用|一起|分攤|怎麼分|各出)/.test(s))return null; /* 理解把關1201-32：「合作社跟協會共用會址，房租怎麼分攤」是兩個團體分攤，不是協會自己的租約 */
 if(/(?:我是|我們(?:是)?|本社|我們這家|這是)(?:一般|信用|消費|勞動)?合作社|(?:我是|我們是|這是|本會是).{0,10}(?:工會|公會)/.test(named)||!association&&/合作社|公會|工會/.test(named))return null;
 const scope=association||/理事長|總幹事/.test(s);
 const repair=/漏水|修繕|漏電|檢修|抵房租|不付租金/.test(s);
 const term=/口頭|書面|租(?:期)?[一二兩三四五六七八九十0-9]+年/.test(s);
 if(!pick&&!(rental&&(setting&&scope||repair&&term&&/房東/.test(s))))return null;
 if(/換一題[：:]?協會會員大會|不是協會|不是社會團體/.test(s))return null;
 if(!pick&&/(?:協會|本會|我們)(?:想|要|打算|把)?(?:場地|會址|空間|房子|辦公室|活動室)?(?:出租|租給|租出去|分租給)|收(?:取)?租金|當房東/.test(s)&&!/房東(?:要|說|不|漲)|向.{0,6}承租|跟.{0,6}租/.test(s))return null; /* 理解把關1201-39：協會把場地租出去收租金，不是協會承租活動場地 */
 /* 交叉巡檢 2026-11-30 第18輪：協會向會員、理事借錢付房租，問的是借款不是租約 */
 if(!pick&&/(?:跟|向|找)(?:會員|理事長|理事|監事|會長|幹部).{0,3}借(?:錢|款)|借(?:錢|款).{0,4}(?:付|繳)(?:房租|租金)/.test(s)&&!/房東|承租人|押金|轉租|租期|簽約|漏水/.test(s))return null;
 /* 巡檢第302輪：「協會付房租給房東要扣稅嗎」只問租金扣繳，交給租金扣繳答案，不回整套租約 */
 if(!pick&&/扣稅|扣繳|要繳稅|繳什麼稅|課稅|所得稅|補充保費|補充保險費|二代健保/.test(s)&&!/押金|租期|簽約|契約|承租人|漏水|修繕|轉租|分時|電費|授權|口頭|書面|個人房東|房東是個人|接手|換約/.test(s))return null;
 if(!pick&&/會址|會所|辦公室/.test(s)&&/(?:理事長|會長|理事|監事)(?:的)?(?:家|房子|房屋|住處)/.test(s)&&/要不要|需不需要|要付|可以付|可以收|能不能|可不可以/.test(s)&&!/場地|活動|上課|簽|承租人|漏水|修繕|押金|轉租|租期|稅|扣繳/.test(s))return null; /* 巡檢 2026-12-26：「辦公室設在理事長家要不要付房租」交給會址租金規則 */
 const party=/原理事長|個人名義|自己的名字|誰是承租人|接手|轉約|要寫誰|契約該寫誰/.test(s);
 if(!pick&&/(?:真的|確定|正式|準備|打算|要|想)?(?:搬遷|搬到|遷移|變更|遷出|移轉)(?:正式|登記)?會址|會址(?:已|要|想|將|確定)?(?:搬|遷|移到)/.test(s)&&!/不是|不搬|不變|留原處/.test(s)&&!party&&!repair&&!term&&!/分時|轉租|扣繳/.test(s))return null;
 /* 理解把關 1130 第16輪：「會址設在理事長家，要附租約嗎」問的是登記會址要附什麼文件，不是租活動場地 */
 if(!pick&&/會址/.test(s)&&/(?:附|檢附|提供|準備|繳交|交|給|看)(?:上)?(?:租約|租賃契約)|(?:租約|租賃契約).{0,6}(?:要附|要不要附|要給|要交|證明)/.test(s)&&!/活動室|場地|上課|活動空間|分時|承租人|房東|押金|租金|房租|轉租|簽約|漏水|修繕|總幹事|授權/.test(s))return null;
 const unclear=!pick&&/不確定|不知道|看不出|只看得出|給選項/.test(s)&&/承租人|原理事長/.test(s);
 const writtenStep=['租超過一年，請用書面','不動產租期超過一年應以書面訂立；如果只口頭說租三年，依法視為不定期租賃，不是三年租期有保障，也不是一律無效。把租期、押金、退還條件、用途與修繕責任寫進租約。'];
 const contractStep=['先核對承租人欄與簽章','若協會本來就是承租人，換理事長通常不等於換租約當事人；可拿章程、當選或授權文件向房東確認聯絡與付款資料。若原理事長確實是個人承租，不會因改選自動變成協會；應請房東、原承租人與協會協議換約或另訂契約，確認押金與舊欠款如何交接。'];
 const rep=['總幹事不能只憑職稱簽約','按章程、預算和理事會或大會的權限確認是否須先決議，由有權代表的人簽；若交總幹事代簽，先備書面授權，並在契約上寫清楚誰是承租人、誰是代表。'];
 if(unclear||pick==='unknown'){
  const clean=raw.replace(/[；;]櫃檯場地承租人:[a-z]+$/i,'');
  return {...cfg,title:'先看租約的承租人欄，不只看理事長簽名',summary:'不用上傳租約。先看承租人欄寫的是協會還是個人，以及簽名旁的身分或授權。只看到簽名，還不能判斷誰是承租人。',steps:[contractStep],refs:[cite(103,'代理效力')],choiceHeading:'租約的承租人欄寫誰？',choices:[['association','協會列為承租人'],['personal','個人列為承租人'],['unknown','還看不清楚']].map(([id,label])=>({label,question:clean+'；櫃檯場地承租人:'+id}))};
 }
 const steps=[],refs=[];
 let title='協會租活動場地：先確認契約、授權和付款',summary='先分清楚誰是承租人、用途寫什麼，以及場地是否真的要當登記會址。團體有義務的租金與款項，請依核定預算和憑證從協會帳務辦理。';
 if(pick==='association'){title='協會是承租人：先確認新代表與付款資料';summary='改選本身通常不會換掉承租人。備妥新代表權證明，向房東確認聯絡、付款和原押金紀錄，不必因換代表就自行當成新租約。';}
 if(pick==='personal'){title='原理事長個人承租：不能由協會自動接手';summary='先跟房東和原承租人談書面換約或重簽，寫清生效日、押金和舊租金。未確認契約與授權前，不要把個人租金直接記作協會支出。';}
 if(party||pick){steps.push(contractStep);refs.push(cite(103,'代理效力'));}
 if(term){steps.push(writtenStep);refs.push(cite(422,'超過一年應以書面訂立'));}
 if(/總幹事|授權|理事會/.test(s))steps.push(rep);
 if(/押金/.test(s))steps.push(['押金先核對原租約，不會因分時使用自動重算','把原押金金額、由誰付、何時退、可抵什麼及是否有另外約定做成記錄。若主租約不變，不要自行把主租押金轉成他團體押金或抵本期租金；如要換約或另外收押金，請把交接、金額和退還條件寫清楚。']);
 if(repair){
  steps.push(['先排除安全疑慮，再依租約催修','漏電或有疑慮要先停用、請場館與合格人員處理。修繕原則由出租人負擔，契約另約或另有習慣除外。屬房東責任時，先留紀錄並定相當期限催修；未修才依規定考慮終止，或自行修繕後請求必要費用或從租金扣除。不要直接停付全部租金。']);
  refs.push(cite(429,'修繕責任'),cite(430,'催修與後續處理'));
 }
 if(/轉租|分時|別團體用|借別團體/.test(s)){
  steps.push(['給別團體使用，先查租約並確認房東意見','轉租原則上要房東同意；房屋只轉租一部分、又沒有反對約定時有例外，但不能只憑「分時」認定適用。先看用途、交付範圍及禁止轉租或供他人使用條款，建議拿到書面同意，再收費或交付使用。']);
  refs.push(cite(443,'轉租與房屋部分例外'));
 }
 if(/會址|地址/.test(s)){
  steps.push(['上課地點不是一定要改會址','如果正式會址仍留在原處，只另借或租活動場地，不能單憑租約認定已遷址。若實際搬會址或設固定的正式分支，再依適用程序向原主管機關確認。']);
  refs.push(address);
 }
 if(/扣繳|個人房東|房東是個人|電費/.test(s)){
  steps.push(['付個人房東前，確認租金扣繳與帳單','團體支付租金須確認扣繳與憑單義務；提供房東居住身分、每次付款金額、租約與電費結算方式，請所轄國稅局核對。電費是否屬租金對價，不能單看名稱；以約定、帳單和實際收付確認。']);
  refs.push(taxes);
 }
 if(/帳|收據|憑證|費用|扣款/.test(s)){
  steps.push(['收支分開，留團體帳證','把租約（或授權）、收款或付款憑證、核准紀錄和匯款資料放在一起。團體收有償使用費應開正式收據並存入團體帳戶，不存到個人也不和房租坐抵。過去由個人先付的費用，先核對證據和內部程序，不能逕把個人租約列作團體支出。']);
  refs.push(finance);
 }
 if(!steps.length)steps.push(contractStep);
 return {...cfg,title,summary,steps,refs:refs.length?refs:[cite(103,'代理效力')]};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedAssociationActivityLease=answer;
})(typeof window!=='undefined'?window:globalThis);
