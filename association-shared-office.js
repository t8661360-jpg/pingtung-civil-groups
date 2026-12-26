(function (root) {
'use strict';
const law = (title, code) => ({title, source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+code});
const assocOffice = law('人民團體會務輔導辦法第3、8條','D0020094');
const assocCharter = law('人民團體法第12、27、54條','D0050091');
const coopOffice = law('合作社法第9、9-1條','D0050112');
const tenancy = law('民法第443條','B0000001');
const rentalHousing = law('租賃住宅市場發展及管理條例第9條','D0060125');
const building = law('建築法第73條','D0070109');
const court = law('法人及夫妻財產制契約登記規則第22、30條','B0010017');
const nonContentious = law('非訟事件法第82、85條','B0010008');
const finance = law('社會團體財務處理辦法第5條','D0050097');
const assocRe = /協會|人民團體|社會團體|社團法人/;
const coopRe = /合作社|社員大會/;
const officeRe = /會址|社址|正式地址|登記地址|主事務所|同址|同一(?:個)?(?:門牌|地址)|同[一個]*地點|地址|遷址/;
const contact = /通訊地址|聯絡地址|聯繫地址|收信地址|郵寄地址|收件地址|地址只.{0,5}(?:收信|收件)|只.{0,5}(?:改|換).{0,6}(?:收信|收件)/;
const shared = /同址|同一(?:個)?(?:門牌|地址)|同[一個]*層|同[一個]*棟|共用.{0,6}(?:地址|會址|社址|場地|電錶|電表|辦公室|會議室)|地址.{0,7}(?:共用|一起|分開)|使用同.{0,3}(?:地址|會址|社址)|一起.{0,5}登記/;
const crossRe = /跨縣市|換縣市|外縣市|遷(?:到|去)?(?:高雄|臺南|台南|臺東|台東)|搬(?:到|去)?(?:高雄|臺南|台南|臺東|台東)|跨(?:法院)?轄區|不同法院|舊法院.{0,12}(?:移|轉)/;
const narrowStop = /信用合作社|信合社|農會|漁會|工會|公會|財團法人|商業登記|戶籍|身分證|駕照|車籍|移民|選舉投票|開什麼會員大會的日期|過世|稅務申報/;
const options = {
  contact:['只改收信／聯絡地址','確認只改聯絡地址'],
  assoc:['協會正式會址變更','確認協會正式會址變更'],
  coop:['一般合作社社址變更','確認一般合作社正式社址變更'],
  shared:['協會和合作社共用地址','確認協會和合作社共用地址'],
  venue:['只是借場地，不登記地址','確認只借場地不登記地址'],
  registered:['有法院法人登記','確認協會已辦法院法人登記'],
  nonregistered:['沒有法院法人登記','確認協會未辦法院法人登記'],
};
const norm = q => String(q || '').normalize('NFKC').replace(/\s/g,'');
function parse(q, prior) {
  const t = norm(q);
  if (!t || t.length>520 || /^新題/.test(t) || narrowStop.test(t)) return null;
  /* 理解把關第57輪：「協會跟合作社可以用同一個地址嗎，負責人可以同一個人嗎」後半問負責人兼任，這則只講會址，不由它整句回答，交給拆題 */
  if (!prior && /[，,；;？?]|還有|另外/.test(t) && /(負責人|理事長|理事主席|會長|理監事|理事|監事|總幹事).{0,8}(同一(?:個)?人|同一位|兼任|兼|一樣的人|一起當|同時當)/.test(t) && !/(負責人|理事長).{0,6}(地址|住址|家)/.test(t)) return null;
  /* 理解把關1130-11：名稱和會址一起改（「章程要改名稱和會址」「協會要改名又要搬家」），這則只講搬會址，不由它回答 */
  if (!prior && /(?:改|換|變更|更改|修改).{0,6}(?:名稱|會名|名字)|(?:名稱|會名)[^，,。]{0,10}(?:要改|都改|都要改|一起改|也要改|變更|更改)|改名|更名/.test(t) && /會址|會所|地址|搬/.test(t)) return null;
  /* 巡檢第310輪：協會遷址要不要通知會員，交規則層「會址搬家要不要通知會員」 */
  if (!prior && /會員/.test(t) && /通知|告訴|告知|知會|跟會員(?:說|講)|讓會員知道|寄信/.test(t) && /協會|本會|會址|會所|遷址|搬/.test(t) && !/縣府|主管機關|備查|核備|合作社|社員|共用|收信|聯絡地址|通訊地址/.test(t)) return null;
  /* 巡檢第313輪：單純問「會址搬到隔壁鄉鎮／村可以嗎」，交規則層直接回答「可以搬，理事會決議後報縣府備查」 */
  if (!prior && /^(?:我們)?(?:協會|社團|學會|本會)?(?:的)?(?:會址|會所|辦公室)搬(?:家|到|去)?(?:隔壁|附近|旁邊)?(?:的)?(?:鄉鎮|鄉|鎮|村|里|鄉鎮市|市區)(?:可以|可不可以|行不行|能不能|可以嗎)嗎?[？?]?$/.test(t)) return null;
  const picked = Object.entries(options).find(([,p])=>p[1]===t)?.[0];
  const correction = !!prior && /^(更正(?:一下)?|補充(?:一下)?|其實|不是|我剛才說錯)/.test(t);
  const localMove = /搬(?:到|去)?隔壁|搬遷.{0,8}同(?:一)?鄉|搬.{0,13}還在原鄉/.test(t);
  if (!officeRe.test(t) && !localMove && !picked && !correction) return null;
  const reduced = t.replace(/(?:不是|並非|而非)(?:一般)?(?:勞動|社區)?(?:合作社|協會)/g,'');
  let a = assocRe.test(reduced), c = coopRe.test(reduced);
  /* 第259輪：「會址／會所」是人民團體（協會）的用語，合作社叫社址；沒提合作社也沒提社址，就當協會，不再反問 */
  if (!a && !c && /會址|會所/.test(t) && !/社址|合作社|社員|聯絡地址|通訊地址|收信|收件|登記地址|共用|同址|同一(?:個)?(?:門牌|地址)/.test(t)) a = true;
  /* 第262輪：「地址」前後有章程、縣府、報備、備查等協會會務字眼，沒提合作社／社址／聯絡地址，也當協會，不再反問（選單裡的「換地址要不要改章程」不能自己答反問） */
  if (!a && !c && /地址/.test(t) && /章程|縣府|縣政府|報備|備查|核備|通知縣|通報縣|大會|理事會/.test(t) && !/社址|合作社|社員|聯絡地址|通訊地址|收信|收件|登記地址|共用|同址|同一(?:個)?(?:門牌|地址)|稅|銀行|公司|商業|戶籍|郵局/.test(t)) a = true;
  const stationary = /合作社.{0,5}(?:不跟著搬|不一起搬|不搬|沒搬|不變|不動)|只有協會.{0,5}(?:搬|遷)|不是合作社.{0,3}(?:要|在)?(?:搬|遷)/.test(t);
  let cross = !/(?:沒有|不會?|沒|未)(?:跨縣市|跨轄區|跨法院)|還在同一(?:鄉|縣)|同一鄉地址/.test(t) && crossRe.test(t);
  let noncorp = /(?:沒有|沒|未曾?|尚未|並未)(?:辦過?|做過?|向)?(?:法院)?(?:辦理)?(?:法人)?登記|不是社團法人/.test(t);
  let corp = !noncorp && /(?:已(?:經)?|有)(?:向|辦過?|辦理|辦了)?(?:法院)?(?:辦理)?(?:法人)?登記|社團法人|法院登記(?:過|的)/.test(t);
  const local = /同一(?:鄉|縣|市)|隔壁|同一村|還在原鄉|留在原鄉/.test(t);
  const contactOnly = contact.test(t) && !/(?:不是|不只)(?:改|換)?(?:通訊|收信|聯絡)地址/.test(t) && (!/正式會址|登記地址|主事務所|登記會址|正式社址/.test(t) || /(?:正式會址|登記地址|主事務所|登記會址|正式社址).{0,4}(?:不變|沒變|不動|不改|不搬)/.test(t));
  const venueOnly = /只是借(?:場地|會議室)|只借場地/.test(t) && /不(?:做|辦)?登記(?:地址|會址|社址)|不(?:設|改)會址/.test(t);
  let sharing = !stationary && shared.test(t) && a && c;
  if (stationary) {a = a || correction && !!prior.a; c = false;}
  if (correction && !a && !c) {a=prior.a; c=prior.c;}
  if (correction && !cross && !local && !/沒有跨|不跨|沒跨/.test(t)) cross = prior.cross;
  if (correction && !noncorp && !corp) {noncorp=prior.noncorp; corp=prior.corp;}
  const grant= /補助|核銷|補助款|核定函/.test(t);
  const lease= /租約|房屋|屋主|房東|所有權人|所有人|借用|轉租|租客|承租|契約/.test(t);
  const act= /搬|改|遷|換|變更|異動|登記|設址|聯絡地址/.test(t);
  const mail= /公文|掛號|寄信|郵件|送達|收文/.test(t);
  const charter= !/不改(?:章程|組織區域)|沒有改(?:章程|組織區域)|章程.{0,5}(?:未|沒)(?:有)?(?:寫|載).{0,5}(?:門牌|地址)/.test(t) && /章程.{0,14}(?:改|寫|載|換|決議)|修章|組織區域.{0,5}(?:改|換)|完整門牌/.test(t);
  const directory = /有哪些|有幾個|名冊清單|查詢團體|清單|列出|地址在哪/.test(t) && !/要不要調|要改|異動|變更/.test(t);
  if(directory || /理事長住址|會員(?:聯絡|通訊)?地址|社員(?:聯絡|通訊)?地址|社員資料|開會地點|活動地點/.test(t) && !shared.test(t) && !/正式會址|社址|登記地址/.test(t)) return null;
  const x={a,c,stationary,sharing,cross,local,noncorp,corp,grant,lease,mail,charter,contactOnly,venueOnly};
  if(picked) {
    const maybe=prior||{};
    if(picked==='registered'||picked==='nonregistered') return {...maybe,a:true,c:false,question:false,corp:picked==='registered',noncorp:picked==='nonregistered'};
    if(picked==='contact') return {...maybe,a:maybe.a,c:maybe.c,question:false,contactOnly:true};
    if(picked==='assoc') return {...maybe,a:true,c:false,sharing:false,question:false,contactOnly:false,venueOnly:false};
    if(picked==='coop') return {...maybe,a:false,c:true,sharing:false,question:false,contactOnly:false,venueOnly:false};
    if(picked==='shared') return {...maybe,a:true,c:true,question:false,sharing:true,contactOnly:false,venueOnly:false};
    return {...maybe,question:false,venueOnly:true,contactOnly:false,sharing:false};
  }
  if(cross&&a&&!c&&/(?:可以|可不可以|行不行|能不能|可否|嗎)/.test(t)&&!/(?:已經|已|搬了|搬完|搬走|搬過去|遷了|遷完|之後|以後|後|法院|國稅|稅籍|銀行|登記)/.test(t)&&!sharing&&!contactOnly&&!venueOnly) return null;
  if(contactOnly||venueOnly||sharing||cross&&a&&act||a&&!c&&local&&act&&(localMove||lease||charter||correction)||correction&&a&&act&&stationary) return x;
  /* 第299輪：「地址換了沒報會被罰嗎」問的是沒報備的後果，交給「章程或會址異動沒有在30日內報縣府」答案，不反問是哪一種地址 */
  if(!a&&!c&&/(?:沒有?報|未報|忘記報|忘了報|漏報|沒有?備查|沒有?通知|被罰|會罰|罰款|罰錢|處罰|逾期)/.test(t)&&!/社址|合作社|社員|聯絡地址|通訊地址|收信|收件|稅|銀行/.test(t)) return null;
  if(!a&&!c&&act&&t.length<55&&/搬家|地址|遷址|會址|社址/.test(t)&&!/開戶|稅籍|銀行|開課|工作場地|(?:立案)?證書|換證|換發/.test(t)) return {...x,question:true};
  return null;
}
const choice = keys => keys.map(k=>({label:options[k][0],question:options[k][1]}));
function route(q,prior) {
  const x=parse(q,prior);
  if (!x) return null;
  const result = (title,summary,steps,refs,extra) => ({direct:true,category:'會址與聯絡資料',title,summary,steps,refs,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],officeAddressContext:x,...extra});
  if (x.question) return result('先確認要改哪一種地址','只改收信地址、正式遷會址／社址，或兩個團體共用場地，辦法不一樣。先選一項，不用在這裡輸入完整地址或貼公文。',[],[assocOffice,coopOffice],{choiceHeading:'請選最符合的情況',choices:choice(['contact','assoc','coop','shared'])});
  const mail = ['舊公文與在途掛號不要當作失效','保留信封、收件日期及原文；通知發文機關更新聯絡資訊並核對現有期限。搬家、轉寄或換地址不會自動讓已收到的公文重起算；如有疑問持原件向發文機關確認，勿先假設可延後。'];
  if (x.contactOnly) return result('只改聯絡地址，不等於遷會址或社址','正式地址不變，就不要申報成正式遷址；但只通知會員可能不夠，仍應更新實際收信的管道。',[
   ['對外更新聯絡和收信資料','先確認主管機關名冊上是分開的通訊欄位，還是正式會址／社址欄。請原承辦確認通訊欄位如何更新，也通知會員或社員和仍寄件的機關；不要因此改動立案證書、合作社登記或法院所載主事務所。'],
   ...(x.mail?[mail]:[])
  ],x.c?[coopOffice]:x.a?[assocOffice]:[assocOffice,coopOffice]);
  if (x.venueOnly) return result('只借場地，不等於可以登記地址','先問場地管理人允許的使用日期、用途與簽約名義。借一次開會或拿到鑰匙，不等於可以長期辦公、收件或設址。',[
   ['租借證明不要當成正式設址文件','若之後還要設址，再取得有權人明確允許，核對契約、建物用途及主管機關需要的文件。']
  ],[tenancy,building]);
  const steps=[], refs = [];
  if (x.c && !x.a || x.sharing) {
   steps.push(['合作社只辦自己的社址','社址是合作社登記及章程事項；依合作社法第9、9-1條，若社址登記事項異動，依規定於一個月內辦變更。若章程也必須更改，由社員大會決議後於一個月內報主管機關辦理變更。不要因另一團體同址就代辦或沿用它的文件。']);
   refs.push(coopOffice);
  }
  if (x.a) {
   steps.push(['協會正式會址由理事會決議、向主管機關備查','先確認新址可使用，再把新址及決議寫入理事會紀錄，向立案主管機關備查；準備場地使用證明，書表及附件問承辦。若只換門牌而不必改章程，不因搬家就必須開會員大會。']);
   refs.push(assocOffice,assocCharter);
  }
  if(x.sharing || x.lease) {
   steps.unshift(['租約、所有人同意與實際用途要分別核對','同一門牌不代表必然可以或必然不能各自設址。明定禁止轉租，不能靠民法第443條房屋一部分轉租例外逕行轉租。由有權人與各方確認獨立租約、共同使用或明確書面變更；須釐清空間、用途、期限及可否登記，先不要認定一張同意書能替兩個團體辦。屬租賃住宅者，如適用租賃住宅市場發展及管理條例第9條，轉租住宅全部或一部分，都要先有出租人書面同意。']);
   steps.push(['先核對建物用途與各團體的資格','使用權與建物可否作辦公／辦活動是兩件事。把樓層或實際使用範圍、原核定用途交由地址所在地建管窗口核對；社區發展協會也要確認組織區域及在地主管機關口徑。不用先猜全國一律要幾張書件。']);
   refs.push(tenancy,rentalHousing,building);
  }
  if (x.cross || (x.a && x.charter)) {
   if(x.a&&x.cross){steps.unshift(['正式會址跨出原轄區，先確認核准','依人民團體法第6條向原立案主管機關確認並申請核准。跨區本身不自動移轉主管機關；先拿現行章程向原立案機關、新址機關確認資格及受理順序。']);refs.push(law('人民團體法第6條：會址跨區須核准','D0050091'));}
   const unincorporated='未辦法院法人登記的協會，依人民團體法第27條由會員（代表）過半出席、出席三分之二以上同意。';
   const incorporated='已有法院法人登記，依民法第53條由全體會員過半出席、出席者四分之三以上同意，或全體會員三分之二以上書面同意；依法須經主管機關許可者另辦。';
   if(x.a){
    steps.push(['若改組織區域或章程所載地址，另辦修章','不要用理事會的會址決議取代修章。'+(x.corp?incorporated:x.noncorp?unincorporated:unincorporated+incorporated)+'按人民團體法第54條於異動後三十日內報核備。']);
    if(!x.noncorp)refs.push(law('民法第53條：社團法人變更章程','B0000001'));
   }
  }
  if (x.a && x.corp) {
   steps.push(['已做法人登記，要另辦法院主事務所變更','向法院法人登記處確認收件法院、書件、用印與主管機關文件；非訟事件法第85條由董事聲請並附變更證明，應經主管機關核准的事項另附核准文件。跨出原法院管轄而辦變更登記時，依登記規則第30條，原法院記明原因，將原登記簿謄本或影本移送管轄法院。不是自己搬登記簿，也不是重新成立法人。']);
   refs.push(court,nonContentious);
  } else if (x.a && x.noncorp) {
   steps.push(['沒有法院法人登記，本次不辦法院主事務所變更','依團體原立案主管機關的會址備查程序處理；不要把這次搬址當作法院設立。']);
  }
  if (x.sharing) steps.push(['租金、水電由實際負擔的一方列帳','共用電錶可先約定合理可查的分攤方式，保留契約、原帳單、分攤明細和各自付款證明。不是兩邊都把同一張帳單全額入帳或核銷；是否接受相關佐證仍問核定機關。']);
  if (x.grant) {
   steps.push(['補助與借用設備先找原機關，不要先自行改用','原核定只給協會，合作社不能拿同一費用列自己的補助，借設備也不能當成資產移轉。先看核定函、場地契約、借用清冊及實際付款；有變場地、用途、保管地址或餘款，問原機關是否須事先同意、歸還或繳回，不能假設一律能轉用或一律立即繳回。']);
   refs.push(finance);
  }
  if (x.mail) steps.push(mail);
  if (x.stationary) steps.push(['合作社沒搬，不跟著協會改社址','兩個團體的登記、租約與公文各自處理。']);
  const extra = x.cross && !x.corp && !x.noncorp ? {choiceHeading:'協會是否已做法院法人登記？',choices:choice(['registered','nonregistered'])} : undefined;
  return result(x.sharing?'同一門牌，兩個團體分開確認':x.cross?'跨區遷會址：主管機關與法院分開':x.a?'協會換正式會址':'一般合作社換正式社址',
    x.sharing?'先看場地使用權、租約和核定用途，再分開決議、登記與列帳。只有收信、借場地或共用電錶，不能當作兩個團體都有正式設址資格。':
    x.cross?'先核對章程的組織區域、新址使用權及新舊主管機關。已登記為社團法人者，另確認法院主事務所的變更。':
    '確認正式地址才走遷址程序；聯絡資料、章程與法院登記是否要跟著改，分開核對。',steps,refs,extra);
}
const scopeRule=law('人民團體法第3、5、6、12、27、54條：區域、會址與修章','D0050091');
const moveRule=law('人民團體會務輔導辦法第3、6、8條：證書、分支及會址','D0020094');
const corpVote=law('民法第53條：社團法人變更章程','B0000001');
const moveCourt=law('法人及夫妻財產制契約登記規則第21、22、28、30條','B0010017');
const moveOptions={registered:'有法院法人登記',notregistered:'沒有法院法人登記',formal:'要搬正式會址',local:'原縣市內搬正式會址',cross:'跨縣市搬正式會址',service:'本址不動，另設固定服務點',mail:'只改收信地址'};
const ntbAddress={title:'財政部國稅局｜非營利扣繳單位地址變更',source:'https://www.ntbna.gov.tw/singlehtml/788baf9fafd2417bb29016347750da3d?cntId=90c13dc3bc264896b94b3c0b17f3f5aa'};
// Parse only a clearly stated full-member assembly count; never combine written consent.
function moveCharterCounts(t){
 const writtenScope=t.replace(/(?:房東|地主|所有權人|有權人|出租人)[^。;；]{0,10}書面(?:使用)?同意/g,'');
 const ownership=/(?:房東|地主|所有權人|有權人|出租人).{0,8}口頭/.test(t);
 const countedScope=ownership?writtenScope.replace(/(?:是否|還要|要不要|需不需|需不需要)(?:要|需)?書面(?:使用)?同意/g,''):writtenScope;
 if(/會員代表|代表大會|書面|補票|連署|聯署|約有|大概|不確定|視訊|線上/.test(countedScope))return null;
 const n='([0-9]{1,6}|[零〇一二兩三四五六七八九十百千]{1,8})', unit='(?:人|位|名|個|票)?', gap='[,，、；;]?';
 const total='(?:(?:全體會員|全體|會員總數|會員一共|會員共|會員有|會員)'+n+'(?:人|位|名|個)|(?:總共|共有|一共)?'+n+unit+'會員)';
 const attendance='(?:(?:實際|實到|出席|到場)(?:有|共|為)?'+n+unit+'|'+n+unit+'(?:出席|到場|到了?|來了?))';
 const agree='(?:'+n+unit+'(?:都|投)?(?:同意|贊成)|(?:同意|贊成)(?:票數|有|為)?'+n+unit+')';
 const m=t.match(new RegExp(total+gap+'(?:當天|當日|當場)?'+attendance+gap+agree));
 if(!m)return null;
 const value=v=>{
  if(/^[0-9]+$/.test(v))return Number(v);
  const digit={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
  const unitValue={'十':10,'百':100,'千':1000};
  if(!/[十百千]/.test(v))return Number([...v].map(c=>digit[c]).join(''));
  let subtotal=0,last=null,previous=Infinity;
  for(const c of v){
   if(c in digit){if(last!==null&&last!==0)return NaN;last=digit[c];}
   else{if(unitValue[c]>=previous||last===0)return NaN;subtotal+=(last??1)*unitValue[c];previous=unitValue[c];last=null;}
  }
  return subtotal+(last??0);
 };
 const [members,attended,yes]=[m[1]??m[2],m[3]??m[4],m[5]??m[6]].map(value);
 return [members,attended,yes].every(Number.isSafeInteger)?{total:members,attended,yes}:null;
}
function moveDetails(q,prior){
 const t=norm(q);
 if(!t||t.length>510||/^(?:換題|新題|另問)/.test(t))return null;
 if(/合作社/.test(t)&&!/信用合作社|信合社/.test(t)&&/(?:設|開|成立|新增|要有).{0,8}分社/.test(t)&&(!/協會/.test(t)||/(?:不是|不屬|而非)(?:一般)?協會/.test(t)))return {direct:true,category:'合作社會務｜分社',title:'一般合作社設分社：設立後一個月內備查',summary:'不是協會的分支機構程序。一般合作社有需要得設分社，依合作社法第10-2條，設立後一個月內報請主管機關備查。',steps:[['分社、變更正式社址及章程不同','依合作社章程確認內部決定程序及所需書件；如另有登記事項或章程變更，依合作社法第9、9-1條分別處理。信用合作社不套用本答覆。']],refs:[law('合作社法第9、9-1、10-2條','D0050112')]};
 if(/合作社|社員大會|公會|工會|財團法人|農會|漁會|管委會/.test(t))return null;
 if(!prior&&/章程/.test(t)&&/錯字|打錯|寫錯|筆誤|漏字|誤植|錯別字/.test(t)&&!/搬|遷|門牌/.test(t))return null; /* 巡檢 2026-12-26：章程錯字不是搬會址 */
 /* 理解把關1130-11：名稱和會址一起改，這則只講搬會址，不由它回答 */
 if(!prior&&!/^櫃檯會址確認:/.test(t)&&(/(?:改|換|變更|更改|修改).{0,6}(?:名稱|會名|名字)|(?:名稱|會名)[^，,。]{0,10}(?:要改|都改|都要改|一起改|也要改|變更|更改)|改名|更名/.test(t))&&/會址|會所|地址|搬/.test(t))return null;
 const command=t.match(/^櫃檯會址確認:([a-z]+)$/)?.[1];
 if(command&&(!prior||!moveOptions[command]))return null;
 const continuing=prior&&/^(?:我剛(?:確認|查到)|剛查到|更正|其實|那|所以)[,:、]?(?:不是|我們|有|沒有|還|搬|要|只|也|已|這|了|是)/.test(t)&&/會址|法院|章程|縣市|內埔|正式|據點|地址|銀行|補助/.test(t);
 const filedOnly=/(?:僅|僅有|只有|只在|只向|只跟)(?:在|向)?(?:縣府|縣政府|主管機關|內政部|縣內)?(?:報)?立案|(?:已立案|立案了)[,，]?(?:但是|但)?不是(?:法院|社團)?法人|(?:還沒|尚未|沒有|沒|未曾|未)(?:去|到|向|在)?法院(?:辦(?:理)?|做|完成)?(?:社團)?(?:法人)?登記/.test(t);
 const association=filedOnly&&/協會|本會|團體|會址|章程/.test(t)||/協會|社會團體|人民團體|社團法人|屏東.{0,6}(?:的|立案).{0,5}團體|(?:不是要搬|不搬)正式會址|會址暨章程/.test(t)||continuing||/會址/.test(t)&&/主管機關|章程|立案證書/.test(t);
 const renumber=/門牌.{0,8}(?:改編|整編|重編)|(?:改編|整編|重編).{0,5}門牌/.test(t)&&/沒搬|同一間|同一地點|原地|本址不動/.test(t);
 const informalMove=/(?:協會|社會團體|社團法人).{0,12}(?:要|想|準備|打算|已經)?(?:搬到|搬去|搬往|搬家|搬遷)|(?:搬到|搬去|搬往|搬遷).{0,28}章程|(?:辦公室|主要辦公處).{0,22}(?:搬到|搬去|搬往|搬家|搬遷)/.test(t)&&/章程.{0,18}(?:門牌|地址|只寫|只載)|修章|修改章程/.test(t)&&!/會場|場地改期|開會地點|改選|換(?:新)?理事長|罷免/.test(t);
 const office=/會址|主事務所|登記地址|正式地址|正式辦公地|實際辦公地|原辦公室/.test(t)||informalMove;
 const move=/搬|換|遷|改|移到|移往|異動|變更|舊址|舊會址/.test(t)||filedOnly&&/新地址|新會址/.test(t)&&/報|備查|核備/.test(t);
 const servicePoint=/(?:據點|服務點|辦事處|分支機構|分會)/.test(t);
 const noMove=/(?:不是|不|沒有要)(?:要|打算)?(?:搬|遷|變更|改)(?:正式|屏東)?(?:會址|主事務所)|(?:正式會址|登記地址|主事務所|原辦公室|本址)(?:都|仍|維持)?不(?:變|搬|動|改)/.test(t);
 const negCross=/(?:不是|沒有|不)(?:要)?(?:搬去|搬到|遷往)?外縣市|沒(?:有)?跨縣市|都在屏東|還在屏東|縣內|同一縣市/.test(t);
 const cross=!negCross&&/外縣市|跨縣市|別的縣市|別縣市|他縣市|屏東.{0,45}(?:高雄|臺南|台南|臺東|台東)|(?:會址|主事務所).{0,12}(?:高雄|臺南|台南|臺東|台東)/.test(t);
 const newCorp=/(?:現在|如今|後來|目前|更正[,，]?我們)(?:已經|已|有)(?:在|向|完成|辦(?:理|妥|好)?)?法院(?:辦(?:理)?|完成)?(?:社團)?法人登記/.test(t);
 const noCorp=!newCorp&&(filedOnly||/(?:沒有|並未|未曾|還沒|沒)(?:去|向|在)?(?:法院)?(?:辦過|辦理|做過|做|辦)?(?:法院)?(?:法人)?登記|(?:不是|非)社團法人/.test(t));
 const uncertainCorp=/(?:不知|不確定|不知道|不清楚).{0,9}(?:法人(?:.{0,5}登記)?|法院.{0,7}登記)/.test(t);
 const corp=!noCorp&&!uncertainCorp&&(newCorp||/社團法人|(?:已|有).{0,6}(?:法院|法人)登記|法院.{0,6}登記成法人/.test(t));
 const requestIndex=/(?:能|可|讓我|想).{0,7}(?:先)?選|不確定.{0,16}(?:郵寄|收信|會址)/.test(t)&&/收信|郵寄地址|通訊地址/.test(t)&&/據點|服務點|辦公室|會址|跨縣市設點/.test(t);
 if(renumber&&(association||prior&&/^(?:更正|其實|不對)[:：]?/.test(t))&&/是否|要|怎麼|如何|可|換證|報/.test(t)&&!servicePoint)return {direct:true,category:'人民團體會務｜會址與分支',questionState:{focus:'cross-office-renumber'},title:'同一地點門牌改編，不等於搬家',summary:'先保留戶政的門牌改編證明。是否要改章程文字、立案資料或法人登記，要看這些文件原本怎麼記載；不宜直接套用搬家的決議流程，也不能只改收信地址就算辦完。',steps:[['向原立案主管機關確認','若章程列舊門牌，先請承辦說明可否憑改編證明辦更正、是否仍需修章；已有法院法人登記，也向登記法院確認應附文件。']],refs:[scopeRule,moveRule],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 const narrow=(office&&move&&/章程|修章|換證|立案證書|法院|組織區域|主管機關/.test(t))||(servicePoint&&(office||noMove)&&/分支|服務點|據點/.test(t));
 if(!command&&!requestIndex&&!continuing&&(!association||!narrow||noMove&&!servicePoint&&!/通訊地址|聯絡地址|收信地址/.test(t)))return null;
 const known=continuing||command?prior||{}:{};
 const noNumber=/章程.{0,12}(?:只寫|只載|只列).{0,12}(?:屏東縣|縣市|所在縣|鄉鎮)|章程.{0,15}(?:沒寫|沒載|沒有寫|未載|不寫|不載|不是).{0,5}(?:完整)?(?:門牌|地址)/.test(t);
 const charter=!noNumber&&/章程.{0,12}(?:門牌|舊會址|舊地址|完整地址|完整會址|全址)|章程上.{0,5}(?:寫|有).{0,6}(?:門牌|地址)/.test(t);
 let kind=requestIndex&&!command?'unclear':/^(?:formal|local|cross)$/.test(command||'')?'formal':command==='service'?'service':command==='mail'?'mail':noMove&&servicePoint?'service':office&&move?'formal':known.kind||'unclear';
 if(!command&&!servicePoint&&(noMove&&/通訊地址|聯絡地址|收信地址/.test(t)||/只(?:要)?(?:改|換)(?:通訊|聯絡|收信)地址/.test(t)&&!cross&&!office))kind='mail';
 if(!command&&/只改通訊地址/.test(t)&&cross&&!noMove)kind='formal';
 const ctx={kind,cross:command==='local'?false:command==='cross'?true:cross||!!known.cross&&!negCross&&!/搬到(?:內埔|潮州|東港|佳冬|枋寮)|搬往(?:內埔|潮州|東港|佳冬|枋寮)/.test(t),
  status:command==='registered'?'yes':command==='notregistered'?'no':uncertainCorp?'unknown':corp?'yes':noCorp?'no':known.status||'unknown',
  charter:charter?'exact':noNumber?'county':known.charter||'unknown',
  branches:servicePoint||!!known.branches,business:/銀行|國稅|統編|稅籍|補助|核銷/.test(t)||!!known.business,
  site:/口頭|房東|租約|場所證明|使用證明/.test(t)||!!known.site, voteQuestion:/三分之二|2\/3|同意.{0,8}(?:夠|通過)|票數|門檻|幾票|多少人/.test(t)||!!known.voteQuestion, minutes:/會議紀錄|會議記錄|大會紀錄|閉會|紀錄.{0,5}(?:報|備查)|不同日|隔週/.test(t)||!!known.minutes};
 const counts=kind==='formal'&&ctx.charter==='exact'&&['yes','no'].includes(ctx.status)?moveCharterCounts(t):null;
 const hasReceipt=/(?:縣府|主管機關).{0,6}(?:已經|已)?(?:收件|收文|收執聯|受理|已收(?:會議紀錄|紀錄))/.test(t);
 const steps=[], refs=[scopeRule,moveRule]; let title,summary,keys=[];
 if(kind==='unclear'){
  title='先分收信、正式遷址或另設服務點'; summary='收信地址與正式會址是不同資料；若正式會址要搬，還要分原縣市內或跨縣市。請選一項，不用輸入門牌。'; keys=['mail','local','cross','service'];
 }else if(kind==='mail'){
  title='只改收信地址，不是正式遷址'; summary='實際會址沒有搬，才可以只更新收信地址。若人員、主要辦公處與會務已搬走，不要把它報成只改通訊。';
  steps.push(['分開更新收信資料','向原承辦確認通訊欄位，另通知仍寄件的單位，保留原公文和期限。沒有變更正式會址時，不因此去法院變更主事務所。']);
 }else if(kind==='service'){
  title='新增固定服務點，不等於搬正式會址';
  summary='先說明在新點做什麼、是否常設、是否有負責人或對外辦理會務。固定服務點不一定是分支，也不會因借到辦公室就改變會籍或組織區域。';
  steps.push(['若實際要設正式分支','依章程擬組織簡則，經會員（代表）大會決議後報主管機關核准，才實施。跨縣市由原立案主管機關先確認適用範圍及資格；若章程缺少依據或要改組織區域，再確認修章，不因服務點自動改主管機關。'],['只有口頭答應時','先向有權提供場地的人取得載明用途、期限的書面同意，並向承辦確認應附的場所證明，不用在櫃檯貼完整門牌或契約。']);
  if(ctx.business||/另辦立案/.test(t))steps.push(['先確認是否為同一團體的內部單位','本址不動、另設分支，不當然成立另一個團體，也不先假定要換統編。若新點實際獨立經營、僱人或成為扣繳單位，向國稅局按實際運作確認。']);
 }else{
  title=ctx.cross?'跨縣市搬正式會址：先確認縣府程序，再分辨法院登記':'協會搬正式會址：先分清會址備查與修章';
  summary=ctx.cross?'不能用「只改通訊地址」代替正式遷址。原則上會址設於主管機關所在地區；要設在外縣市，先向原立案主管機關確認並依法申請核准。搬家本身不自動變更會籍、組織區域或主管機關。':'若在原主管機關轄區內搬正式會址，先經理事會決議並報立案主管機關備查。若章程的條文也會變，不能只靠理事會辦理。';
  steps.push(['會址與場所文件','理事會紀錄載明新址，準備由會址所有權人或有權人出具的書面使用同意等佐證。請屏東縣原承辦確認申辦表和附件，以及立案證書是否另需處理；不要和法院的法人登記證書混為一談。']);
  if(ctx.charter==='county'&&!ctx.cross) steps.push(['若新址仍符合章程','章程只寫屏東縣、未列門牌且新址仍符合章程，不因門牌變動而必須修章或重新成立。']);
  else {
   const group='一般未辦法院法人登記的協會修章，須會員（代表）過半出席、出席者三分之二以上同意。';
   const legal='已辦法院登記的社團法人：依民法第53條，以全體會員過半數出席、出席者四分之三以上同意，或有全體會員三分之二以上書面同意。這裡的三分之二不是出席人數。受設立許可的社團，修章另須得主管機關許可。';
   steps.push(['條文真的要改才另辦修章', (ctx.charter==='exact'?'章程載明舊門牌，換正式地址要修改相應條文。':'若新址超出章程所載地址範圍，或組織區域要變，先向主管機關確認修章程序。')+(ctx.status==='yes'?legal:ctx.status==='no'?group:group+legal)+'修章後三十日內報主管機關核備。']);if(ctx.status!=='no')refs.push(corpVote);
   if(ctx.charter==='exact'&&ctx.status==='yes'&&ctx.voteQuestion)summary='不能只用出席者三分之二通過。章程寫了舊門牌，搬正式會址要分開辦：理事會決議新址、依法修章、再更新法院的登記。';
  }
  if(counts){
   const {total,attended,yes}=counts;
   const minAtt=Math.floor(total/2)+1, minYes=Math.ceil(attended*(ctx.status==='yes'?3/4:2/3));
   if(!total||attended>total||yes>attended)summary='這組會員、出席和同意人數對不起來，先核對簽到與表決紀錄。';
   else if(attended<minAtt)summary='這案不能當作已修章。全體 '+total+' 人至少要 '+minAtt+' 人出席，'+attended+' 人未達門檻。';
   else if(yes<minYes)summary='這案不能當作已修章。'+attended+' 人出席至少要 '+minYes+' 票同意，'+yes+' 票不夠。';
   else summary=(ctx.status==='no'?'只有立案、未辦法院法人登記。按人民團體法第27條，以 '+attended+' 人出席計算，至少需 '+minYes+' 票同意；'+yes+' 票達門檻。':'以全體會員大會計算，'+attended+' 人出席、'+yes+' 票同意達人數門檻；')+'還要確認召集、議程和表決程序。';
   if(hasReceipt)summary+=ctx.status==='no'?'縣府收件不等於修章已經核備，也沒有既存法院登記可改。':'縣府收件不等於修章通過、主管機關許可或法院登記完成。';
  }else if(hasReceipt&&ctx.charter==='exact')summary+='縣府收件不等於修章通過或法院登記完成。';
  if(ctx.status==='yes'){
   steps.push(['已辦法人登記：縣府程序之外，另辦法院變更','由董事向管轄法院登記處聲請，附會址變更證明及依法應備的主管機關核准文件。跨法院轄區時，原登記法院依登記規則第30條記明原因並移送登記簿謄本或影本，先向登記處核對受理地院和文件。完成才換發法院法人登記證書。']);refs.push(moveCourt,nonContentious);
  }else if(ctx.status==='no'){
   steps.push(['未辦法人登記：這次不用去法院變更','縣府立案不等於法院法人登記。依原立案主管機關程序辦會址，不需先新辦法人登記，也不因這次搬家重辦成立。']);
  }else if(ctx.cross||/法院|法人登記/.test(t)||ctx.charter==='exact'&&ctx.voteQuestion){
   steps.push(['先找是否有法院核發的法人登記證書','縣府立案證書不能代替。已有法院登記才另外辦主事務所變更；沒有就走原立案機關程序，不先跑法院。']);keys=['registered','notregistered'];
  }
  if(ctx.minutes){steps.push(['會議紀錄和異動申報不是同一件事','依實際召開的會議分別作成紀錄：理事會記會址決議，會員（代表）大會記修章議案和表決結果。會員（代表）大會紀錄於閉會後三十日內報備查（會務輔導辦法第12條）；章程異動依人民團體法第54條於三十日內報核備。不要用搬家日或收信日代算大會期限。']);refs.push(law('人民團體會務輔導辦法第12條：會議紀錄','D0020094'));}
  if(ctx.branches)steps.push(['舊址若要留作分會，另看實際用途','只是借場地或收件，和設正式分支機構是不同事；正式設分支須依章程擬組織簡則，經會員（代表）大會通過並報主管機關核准。']);
  if(/原址.{0,9}(?:信件|郵件|公文)|舊址.{0,9}(?:信件|郵件|公文)|原章程|舊章程/.test(t))steps.push(['舊址信件及章程留存','保留原版章程、修正對照表、實際議程與票數、核備或許可文件；舊址郵件保留原送達紀錄，向發文機關更新實際收件地址，不因改址重算既有期限。']);
  if(ctx.business){steps.push(['銀行、稅籍、補助不會一起自動更新','保存核備或核准文件。有戶頭或已辦統編者，向往來銀行確認異動文件、是否須出示變更後的法人登記證書及是否另辦留存印鑑異動；非營利扣繳單位地址變更，向遷入地國稅局所屬分局或稽徵所辦理，不把換地址當成重申請統編。補助聯絡資料或核定場地不同，先按核定函向原補助承辦確認是否要事先同意。']);refs.push(ntbAddress);}
  if(ctx.cross||/公文|網站|公告|通知會員/.test(t))steps.push(['收公文、通知會員及網站公告不是立案變更','保留原收文管道，另向發文機關確認通訊欄位或掛號。不要以收信、轉寄或網站的新門牌當成正式改址。正式程序確認後，再依有效地址通知會員、更新網站及對外資訊。']);
 }
 return {direct:true,category:'人民團體會務｜會址與分支',title,summary,steps,refs,questionState:{focus:'cross-association-office-move-details'},officeMoveContext:ctx,exactMoveVote:!!counts,actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(keys.length?{choiceHeading:'請確認一項，其他已知條件會保留',choices:keys.map(k=>({label:moveOptions[k],question:'櫃檯會址確認:'+k}))}:{})};
}
if (typeof module === 'object' && module.exports) module.exports = {route,moveDetails};
else {root.verifiedAssociationSharedOffice=route;root.verifiedAssociationOfficeMoveDetails=moveDetails;}
})(typeof window === 'object' ? window : globalThis);
