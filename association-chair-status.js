(function(root){
'use strict';
const ref=(title,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+n});
const people=ref('人民團體法第18、25、31、54條','D0050091');
const meeting=ref('人民團體會務輔導辦法第10至15條','D0020094');
const election=ref('人民團體選舉罷免辦法第17、27條','D0050093');
const form={title:'司法院：法人變更登記聲請書',source:'https://www.judicial.gov.tw/tw/cp-1387-4097-a0467-1.html'};
const vacancyClock={title:'內政部：理事長准辭及補選的起算日',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&n=174&page=82&sms=9015'};
const options={absence:'仍在任，只是請假或出國',vacancy:'已確認理事會准辭',unknown:'還沒查清是否准辭'};
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
const action=/補選|出缺|接任|代理|代簽|簽名|誰.{0,8}(?:開|召集|簽|主持)|理事會|監事會|銀行|合約|公文|印鑑|報備|法院|何時|怎麼辦/;
const absent=/出國|請假|因病|住院|暫時不能視事|暫時不能出席/;
const handoverAct=ref('人民團體會務輔導辦法第11、12、18條','D0020094');
const filingAct=ref('人民團體法第17、18、41、54條','D0050091');
const termAct=ref('人民團體選舉罷免辦法第11、17、28條','D0050093');
const externalAct=ref('民法第27、31、169、170條：法人代表、登記及代理','B0000001');
const outgoingTags={new:'新理事長已經就任',old:'新任未就任，原理事長仍在任',gap:'前任已卸任，但接班或授權不清楚'};
function outgoingLetter(q,previous){
 const raw=norm(q);if(!raw||raw.length>345)return null;
 const fresh=/^(?:換題|換一題|換新題|換個問題|新題|新問題)[,，:：]*/;
 if(fresh.test(raw))previous=null;
 const t=raw.replace(fresh,'').replace(/(?:不是|並非|不問|不談)(?:一般|普通)?(?:合作社|公司|農會|漁會|商業公會|工業公會)/g,'');
 const tag=t.match(/^櫃檯確認協會對外發文:(new|old|gap)$/)?.[1];
 if(tag&&!previous)return null;
 if(/合作社|公司負責人|工會|公會|農會|漁會|基金會|公職|公開募款|持有銀行|網銀|提款|開戶|薪資|罷免|死亡|過世|內部個資/.test(t))return null;
 const action=/發文|公文|對外(?:發函|發信|代表|簽[字署約]|聲明)|舊圖記|對方收到|發給廠商|函已發|授權.{0,5}用印/.test(t);
 const trans=/理事長/.test(t)&&/卸任|前任|新任|接班|接任|就任|改選|交接/.test(t);
 const follow=!!previous&&!tag&&/^(?:補充|更正|那|所以|其實|剛才|剛剛)/.test(t)&&/(?:前任|任期|就任|登記|核備|備查|發文|公文|廠商|授權)/.test(t);
 if(!tag&&!(follow||trans&&action&&/協會|社團法人|社會團體/.test(t)))return null;
 const noNew=/新(?:理事長|任).{0,8}(?:未|沒|尚無|預定|才)(?:正式)?(?:就任|接任|上任)|新.{0,8}(?:尚未|還沒|未)就任/.test(t);
 const oldStill=/(?:前任|原任|現任|舊任).{0,12}(?:任期.{0,5}(?:沒到|未滿|未屆|尚未|沒屆)|仍在任|還在任|尚未卸任)/.test(t);
 const newIn=!noNew&&/(?:新任|新理事長).{0,8}(?:已經|已|確定|正式)(?:經|正式)?(?:就任|接任|上任)|(?:新任|新理事長).{0,5}就任後/.test(t);
 const gone=/(?:前任|原任|舊任|理事長).{0,10}(?:已經|已|正式)卸任|明確.{0,5}(?:期滿|卸任)|任期.{0,5}(?:已屆滿|已滿)/.test(t)&&!/未卸任|尚未卸任/.test(t);
 const stage=tag||(newIn?'new':noNew&&oldStill?'old':gone?'gap':noNew?'unknown':follow?previous.stage:'unknown');
 const legal=/(?:法院.{0,7}(?:改|變更)?登記|社團法人)/.test(t)&&!/沒有.{0,7}法人登記|不是社團法人|未辦過法人登記/.test(t)||!!((follow||tag)&&previous?.legal);
 const sent=/已.{0,10}(?:發|寄|收到)|已經.{0,10}給廠商|收到之後|直接宣布不算|效力|信賴/.test(t)||!!((follow||tag)&&previous?.sent);
 const steps=[];
 const result=stage==='new'?['新理事長已就任，前任不再以舊職名義發文','前任不因還持有圖記、沿用網站資料或縣府尚未核備而保留理事長權限。確有合法的另行授權，也只在其範圍內代表團體，不能冒稱現任理事長。']:
   stage==='old'?['接班人尚未就任、原任仍在任，由原任依法處理','先確認原任任期、章程和實際授權；原任仍在任且事項在職權內，依既有程序發文或依規定召集。新任可備件，不因先當選就以新任名義行使尚未生效的權限。']:
   stage==='gap'?['前任已卸任，不能從缺口推論原任自動續權','查有效遞補或代理的決議、章程和核定／適用規則。代表未確認前不要自行以協會名義簽署、用印或作承諾；急件先核對受理程序。']:
   ['卸任不會自動保留對外發文權','若新任已就任，由現任有權人員處理；若只是已選好但尚未就任，仍要核對原任是否確實在任。有明確的額外代理也要能證明範圍，不能只看手上有印章。'];
 steps.push(result);
 steps.push(['交接期限、報主管機關及法院登記是不同事情','整屆改選時，依會務輔導辦法第18條，從新任就任起十五日內與監交人接收立案證書、圖記和未了文件；逾期按規定請主管機關處理。人民團體法第54條的負責人名冊等有異動，三十日內報核備；如有法院法人登記且應登記事項變更，另查法院變更登記。這些行政程序不能直接代替判斷就任或授權。']);
 if(sent||legal)steps.push(['已收到的函不要立刻認為有效或無效','保留原函、發出和收受日期、傳送資料和附件。用立案資料已有的聯絡方式向團體現任有權代表核對發文、授權與內容；若涉及合約、付款或期限，暫不只憑該函行動，及早核對。'+(legal?'法人登記未變更對第三人的作用、章程、實際或表見授權及可能承認，按民法第27、31、169、170條及個案判斷；不能只憑未更登就保證一律有效或無效。':'若是實質法律行為，是否有代表／代理權、授權或第三人效果要依文件和個案查明。')]);
 const offer=stage==='unknown'&&!tag;
 return {direct:true,category:'協會改選｜卸任理事長與對外發文',title:result[0],summary:stage==='new'?'新理事長已就任時，前任不能再以理事長身分對外發文；未完成交接或核備不等於延任。':stage==='old'?'原任仍在任且在其權限內，可依原有程序發文或召集；新任還沒就任不可先用新任身分簽發。':'已卸任不能再用原職發文；先核對新任是否已就任及有無有效代理。',steps,refs:[filingAct,handoverAct,termAct,...(sent||legal?[externalAct]:[])],outgoingLetterContext:{stage,legal,sent},questionState:{focus:'compound'},
 ...(offer?{choiceHeading:'新任是否已就任，原任是否仍在任？',choices:Object.entries(outgoingTags).map(([k,label])=>({label,question:'櫃檯確認協會對外發文:'+k}))}:{})};
}

function route(q,prev){
 const raw=norm(q);
 if(!raw||raw.length>700||/^(?:換一題|新題|改問別的|另外一題)/.test(raw))return null;
 const pick=Object.keys(options).find(x=>raw==='確認理事長狀態:'+norm(options[x]));
 if(pick&&!prev)return null;
 const t=raw.replace(/(?:不是|並非|不談|不問)(?:一般|普通)?(?:合作社|公會|工會)/g,'');
 if(/合作社|公會|工會|農會|漁會|基金會|家長會|大樓|管委會|不續任|撤回辭呈|收回辭呈|村長|里長|罷免|死亡|過世|理事長確定失聯|叫不醒|沒有呼吸|窒息|昏倒|喘不過氣|打119|視同辭職|任期早已屆滿/.test(t))return null;
 const yes=/(?:已確認|已正式|已經|已)?(?:正式)?(?:提出|提交)?辭(?:職|任)(?:並|已|正式|已經|且|正式且){0,3}生效|(?:理事會)?(?:確定|已|決議).{0,4}准辭|(?:已|正式|決議)(?:同意|通過).{0,6}(?:理事長)?辭(?:職|呈|任)/.test(t);
 const no=/(?:沒有|沒|未|不曾|尚未)(?:提出|提交|遞交|提|送)?(?:辭職|辭呈|辭任)|還在任|仍在任|職務沒變|沒有出缺|不算出缺|沒有要辭/.test(t);
 const uncertain=/(?:不確定|不知道|尚不清楚|還沒查清|還不能確定).{0,22}(?:辭職|出缺|准辭|辭呈|生效)|(?:是不是|是否|有沒有)(?:已(?:經)?|正式)?(?:辭職|出缺|准辭|生效)|(?:有人說|聽說).{0,12}(?:出國|請假|辭職|辭呈)|(?:收到|收了|送了|提出)辭呈.{0,16}(?:還沒|未|沒有|尚未).{0,8}(?:決議|准辭|開|生效)|(?:沒看到|未看到).{0,7}(?:准辭|生效)/.test(t);
 const clearVac=(!no&&!uncertain&&yes)||/^(?:更正[:：]?)?(?:已確認|確定).{0,5}(?:辭職|准辭).{0,5}生效/.test(t)&&!no;
 const clearAbs=!uncertain&&no&&absent.test(t);
 const questionOnStatus=/理事長/.test(t)&&(action.test(t)||pick)&&(uncertain||clearVac||clearAbs);
 const follow=!!prev&&(pick||/^(?:那|所以|這幾天|這樣|更正|補充|其實|銀行|公文|合約|印鑑|薪資|工資|誰).{0,45}/.test(raw)&&action.test(t));
 if(!questionOnStatus&&!follow)return null;
 if(!questionOnStatus&&!pick&&/章程修改|會計年度|會費|捐贈|補助申請|銀行開戶需要|租約終止/.test(t))return null;
 const org=/協會|社會團體|社團法人|人民團體/.test(t)||!!prev?.org;
 const status=pick||(clearVac?'vacancy':clearAbs?'absence':uncertain?'unknown':follow?prev.status:'unknown');
 const monthRaw=t.match(/(?:剩下|剩餘|任期還有|尚有|剩|還有|所遺)([一二兩三四五六七八九十]|[0-9]{1,2})個月/)?.[1];
 const monthMap={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 const months=monthRaw?(monthMap[monthRaw]??Number(monthRaw)):/剩(?:下|餘)?(?:一年|1年)/.test(t)?12:prev?.months;
 const noStanding=/(?:未設|沒有|沒設|無)常務理事/.test(t)||!!prev?.noStanding;
 const bank=/銀行|印鑑|提款|薪資|工資|轉帳|付款/.test(t);
 const sign=/公文|合約|簽|對外/.test(t);
 const stage={status,months,noStanding,org};
 const steps=[];
 const add=(title,body)=>steps.push([title,body]);
 const relay='理事長請假也不等於所有權限自動交給同一人。';
 if(status==='unknown'){
  add('先確認是不是已經准辭','如果是一般協會，先看本人是否有書面辭職，並查理事會有無准辭決議及日期；只聽說出國、律師收到辭呈或收到副本，不能據此認定已出缺或已准辭。');
  add('未確認前，哪些事仍可先做','先把會員大會、理事會和監事會依各自規定及章程安排，分開保留通知、簽到、議案與決議；監事會不因傳言自動停開。不要只靠傳言補選、變更對外代表或用印。待狀態確認後，再核對應報縣府或法院的異動。');
 }
 if(status==='absence'){
  add('仍在任，先查章程怎麼代理','僅請假、因病或出國且仍在任，不走出缺補選。會員大會與理事會的召集／主持依人民團體法、會務輔導辦法與章程確認，不把監事會召集人當成當然代理理事長。監事會由監事會召集人（常務監事）依規定及章程召集。章程沒寫清楚時，請持章程及會議資料向原主管機關核對，不自行宣布由誰接任。');
 }
 if(status==='vacancy'){
  add('先看准辭決議與剩餘任期','一般協會理事長應書面辭職，由理事會決議准辭，並於會員（代表）大會報告。由准辭造成出缺者，依內政部說明以准辭決議日算出缺日，非收到辭呈日。原則一個月內補選；不足六個月時，得在同一個月內依章程或由常務理事互推代理，未設常務理事才由理事互推。'+(noStanding?'本題確認未設常務理事，選擇代理時才走理事互推。':'個別常務理事請假，不等同團體沒設常務理事。'));
  add('人事紀錄、主管機關與法院分開','保留准辭與改選／代理的有效決議、交接及授權。章程、選任職員簡歷冊或負責人名冊有異動，依法三十日內報主管機關核備；原已向法院登記且法院登記事項有變更，另辦變更登記。臨時代理須查實際規定，不等同負責人已換人。');
 }
 if(sign||status!=='vacancy'||bank) add('公文及合約，查代理或代表權','查章程、有權人簽發的有效授權、決議適用的範圍與期間。能主持、召集或代開會，未必能對外代表、簽公文或簽約。未確認先不要以他人名義簽署或用印；急件由原主管機關或公文收件單位核對。');
 if(bank||status!=='unknown')add('銀行授權不能只憑內部代理','向原開戶銀行核對帳戶留存的代表人、印鑑或網銀權限，以及需附的決議、代理文件和核驗方式。暫代開會或簽公文不等於可以操作帳戶；工資等急件優先查有權的既有程序，不用別人的帳密或印鑑。');
 const wantsDetail=follow&&!pick&&!uncertain&&(/^(?:那|銀行|公文|誰|這幾天|所以)/.test(raw)||/^(?:更正|補充|其實)/.test(raw)&&bank&&/能|直接|怎麼|辦/.test(raw));
 const title=status==='unknown'?'先確認理事長是否已正式出缺，再決定補選':wantsDetail&&bank?'銀行授權和會務代理要分別確認':wantsDetail&&sign?'先確認誰有權對外代簽':status==='absence'?'只是請假仍在任，不用按出缺辦補選':months!==undefined&&months<6?'理事長已出缺、剩不到六個月，可以依法代理':'理事長已正式出缺，原則一個月內補選';
 const summary=status==='unknown'?'還不能判定要不要補選。若只是暫時請假不用補選；若已依法准辭，才從出缺日查補選或代理期限。':
 wantsDetail&&bank?'不能只因可代理開會，就直接辦銀行事務。先向原銀行核對授權與帳戶設定。':
 wantsDetail&&sign?'能不能代簽，要看有權人授權的範圍；能召集會議不等於能簽公文或合約。':
 status==='absence'?relay+'目前不用補選。會議召集、公文簽署及銀行授權分開確認。':
 months!==undefined&&months<6?'已確認辭職生效、剩不到六個月，可以在出缺後一個月內依法選擇代理，不必直接認定一定要補選。':'已確定出缺才啟動程序。原則從出缺日起一個月內補選；確定所遺任期不足六個月時，才可依規定辦代理。';
 const alternateLead=status==='vacancy'&&months!==undefined&&months<6&&/候補理事|候補.{0,8}(?:代理|接任)/.test(t)?'不能只因是候補就直接代理理事長。'+summary:summary;
 const offer=status==='unknown'&&!pick;
 return {direct:true,category:'協會會務｜請假、辭任、代理與授權',title,summary:alternateLead,steps,refs:[people,meeting,election,...(status==='vacancy'&&org?[vacancyClock,form]:[])],
  questionState:{focus:offer?'cross-chair-status-clarify':'cross-chair-status',domain:'association-chair-status'},chairStatusContext:stage,
  actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(offer?{choiceHeading:'目前能確認哪一種情況？',choices:Object.values(options).map(label=>({label,question:'確認理事長狀態:'+label}))}:{})};
}
const lawPart=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
function suspensionPeriod(t){
 const numeric='[0-9]{1,3}|[一二兩三四五六七八九十半]{1,3}';
 const number=v=>{if(/^\d+$/.test(v))return +v;const n={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,半:.5};if(v.includes('十')){const [a,b]=v.split('十');return (a?n[a]:1)*10+(b?n[b]:0)}return n[v]};
 const length=new RegExp('(?:任期(?:是|為|共)?|(?:這屆|本屆|一屆))('+numeric+')(年|個月)|('+numeric+')(年|個月)(?:的)?任期');
 const m=t.match(length);
 const term=m?number(m[1]||m[3])*((m[2]||m[4])==='年'?12:1):null;
 const less=t.match(new RegExp('(?:還不到|尚不到|實際未滿)('+numeric+')(年|個月)'));
 if(less&&term&&number(less[1])*(less[2]==='年'?12:1)<=term/2)return {term,result:'below'};
 const started=t.match(new RegExp('(?:實際(?:上)?(?:只|才)?(?:已經|已|滿|停|執行|經過|了)*|已經停了?|已停了?|停權已(?:滿|經)?|停了)('+numeric+')(年|個月)(又幾天|多(?:一點|幾天)?|(?:又|零)(?:[1-9][0-9]{0,2}|[一二兩三四五六七八九十]{1,3})(?:日|天))?(?![年月日天]|左右|上下|半|多月)'));
 if(!started)return {term,result:null};
 const elapsed=number(started[1])*(started[2]==='年'?12:1);
 if(!term||!Number.isFinite(elapsed)||elapsed<term/2&&started[3])return {term,result:null};
 return {term,result:elapsed>term/2||elapsed===term/2&&started[3]?'over':elapsed===term/2?'equal':'below'};
}
/* 2026-12-14 使用者截圖：「理事任期20270101到20301231，20270112決議把某理事停權到20300201，會立刻被解職嗎？」
   原本只回「先確認停的是哪種身分」。民眾給了完整日期時，直接比對「停權處分的期間」和「整屆任期」：
   依人民團體法第23條第1項第4款（已對照原文），受停權處分期間逾任期二分之一者應即解任；站內已收錄的內政部函釋也說明，
   理事的會員資格經理事會決議停權，停權期間沒有超過任期二分之一仍具理事資格，超過的應即解任，由候補理事遞補。 */
function datedSuspension(q){
 const raw=norm(q); if(!raw||raw.length>350)return null;
 if(!/停權/.test(raw)||!/(理事|監事)/.test(raw)||/理事長/.test(raw))return null;
 if(!/(解職|解任|解除|失去|喪失|還是理事|還能當|還可以當|資格|出缺|遞補|還算)/.test(raw))return null;
 if(/合作社|公會|工會|農會|漁會/.test(raw))return null;
 const ds=[...raw.normalize('NFKC').matchAll(/(?:(\d{4})|(\d{2,3})年?)[\/\-.年]?(\d{1,2})[\/\-.月]?(\d{1,2})日?/g)].map(m=>{const y=m[1]?+m[1]:+m[2]+1911;const d=new Date(Date.UTC(y,+m[3]-1,+m[4]));return (m[3]>=1&&m[3]<=12&&m[4]>=1&&m[4]<=31&&y>1990&&y<2200)?d:null}).filter(Boolean);
 if(ds.length===0&&raw.length<=40&&/(還能|還可以|能不能|可不可以|會不會|是否).{0,4}(當|擔任|是|算|做)|解職|解任|資格/.test(raw)){
  const role0=/監事/.test(raw)&&!/理事/.test(raw.replace(/監事/g,''))?'監事':'理事';
  return{direct:true,guarded:true,category:'一般協會｜停權與理事解任',title:role0+'被停權，還能不能當'+role0+'：看停權期間有沒有超過任期一半',
   summary:'要看停權的期間有多長。\n\n• 停權期間沒有超過任期的一半：仍然保有'+role0+'資格，可以執行職務。\n• 停權期間超過任期的一半：依人民團體法第23條第1項第4款，應即解任，缺額由候補'+role0+'依次遞補。\n\n內政部函釋也說明：停權的規範只及於會員，審定會籍是理事會的職權；停權期間由團體在章程或理事會議中訂定或議決。理事的會員資格經理事會決議停權，期間沒有超過任期二分之一的仍具理事資格；超過的應即解任。\n\n如果您告訴小屏任期起訖和停權起訖的日期（例如「任期20270101到20301231，停權20270112到20300201」），小屏可以幫您算算看有沒有超過一半。',
   statutes:[{title:'人民團體法第23條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'}],
   notes:['停權決議是否有效有爭議時，請洽縣府總機 08-7320415，請總機轉接社會處承辦人員。'],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(ds.length!==4)return null;
 const [ts,te,ss,se]=ds, day=864e5;
 if(!(te>ts&&se>ss&&ss>=ts))return null;
 const term=(te-ts)/day+1, susp=(se-ss)/day, half=term/2;
 const role=/監事/.test(raw)&&!/理事/.test(raw.replace(/監事/g,''))?'監事':'理事';
 const ymd=d=>d.getUTCFullYear()+'年'+(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日';
 const yrs=x=>{const y=Math.floor(x/365.25),m=Math.round((x-y*365.25)/30.44);return (y?y+'年':'')+(m?m+'個月':'')||Math.round(x)+'天'};
 const over=susp>half, eq=Math.abs(susp-half)<1;
 const lead=over?'會。停權的期間超過任期的一半，依法應即解任，由候補'+role+'依次遞補。':eq?'不會。停權期間剛好是任期的一半，沒有「超過」，仍然保有'+role+'資格。':'不會。停權期間沒有超過任期的一半，仍然保有'+role+'資格。';
 return{direct:true,guarded:true,category:'一般協會｜停權與理事解任',title:over?'停權期間超過任期一半：'+role+'應即解任，由候補依次遞補':'停權期間沒有超過任期一半：仍保有'+role+'資格',
  summary:lead+'\n\n依您提供的日期：\n• 任期：'+ymd(ts)+'到'+ymd(te)+'，約'+yrs(term)+'（'+Math.round(term)+'天），一半是'+Math.floor(half)+'天。\n• 停權：'+ymd(ss)+'到'+ymd(se)+'，約'+yrs(susp)+'（'+Math.round(susp)+'天）。\n\n人民團體法第23條第1項第4款規定，理事、監事受停權處分期間逾任期二分之一者，應即解任，缺額由候補依次遞補。內政部函釋也說明：理事的會員資格經理事會決議停權，停權期間沒有超過任期二分之一的，仍具理事資格、可以執行職務；超過的，應即解任，由候補理事遞補。'+(over?'\n\n所以停權決議生效時就應即解任，不是等停權期滿才處理，缺額由候補依次遞補。':'')+'\n\n前提是這個停權決議本身有效：停權要依章程規定、由理事會決議；停權的期間由團體在章程或理事會議中訂定。',
  statutes:[{title:'人民團體法第23條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'}],
  notes:['停權決議是否有效有爭議時，請洽縣府總機 08-7320415，請總機轉接社會處承辦人員。'],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function suspendedChair(q,prior){
 const dated=datedSuspension(q); if(dated)return dated;
 const raw=norm(q);if(!raw||raw.length>350||/急救|119|昏倒|昏迷|死亡|過世|理事長停權無關|不談理事長停權|不是要問停權/.test(raw))return null;
 const t=raw.replace(/(?:不是|不問|並非)(?:合作社|(?:工業|商業)(?:同業)?公會|公會)/g,'');
 if(/合作社|公會|工會|農會|漁會|基金會|財團法人|管委會|政黨/.test(t))return null;
 const pick=t.match(/^理事長停權確認:(office|member|unclear)$/)?.[1];
 if(pick&&!prior?.suspension)return null;
 const follow=!!prior?.suspension&&/^(?:更正|改一下|補充|那|其實|所以)/.test(t)&&!/換.{0,8}(?:題|案|問題)|新題|另外/.test(t);
 const association=/協會|社會團體|社團法人/.test(t)||/理事長/.test(t)&&/停權/.test(t)&&/理事會|召集/.test(t)&&t.length<=30; /* 1214：短句「理事長被停權，誰召集理事會」沒寫協會，也以一般協會回答（其他團體類型在上一行已排除） */
 const requestWords=/連署|聯署|親簽|本人簽|親自簽|親自簽字|(?:代為?|替.{0,7})簽(?:名|字)?/;
 const deliveryWords=/雙掛號|掛號回執|回執|十五[日天]|15[日天]|送達|實收|郵局收據/;
 const otherMeeting=/(?:不是|改問|換成)?(?:臨時)?(?:社員|會員)(?:代表)?大會/;
 const onlyOther=!(follow&&prior.boardRequest&&!/改問|換成|換題/.test(t))&&otherMeeting.test(t)&&!/理事會|臨時連署/.test(t)&&!/親簽|本人簽|理事.{0,3}連署/.test(t);
 const boardRequest=!onlyOther&&((/臨時理事會/.test(t)||/理事會|九(?:位|席|名|個)理事|理事.{0,10}連署/.test(t)&&deliveryWords.test(t))&&requestWords.test(t)||follow&&prior.boardRequest&&/連署|全體過半|回執|掛號|還沒開會|指定|本人簽|親簽|各自都簽|代簽/.test(t));
 const missedMeetings=/(?:連續|接連).{0,6}(?:[3-9]|三|四|五|六|七|八|九|十)(?:次|回|場)/.test(t)&&/未能成會|流會|沒開成|未開成|都開不成|不足.{0,5}法定/.test(t)&&/理事會/.test(t);
 const memberMark=/會員(?:的)?權(?:利|益)?(?:被|遭|已|受)?(?:停|限制)|(?:限制|暫停|停的是|停了|(?:只|僅)?被停).{0,6}會員(?:的)?權|會籍(?:被|已|遭|受)?停/;
 const subject=t.match(/(理事長|理事(?!長)|監事)(?:本人|自身|自己|的|被|遭|只|已|僅|受到|因){0,5}(?:會員|會籍|停權|停職|暫停)/)?.[1];
 const person=subject?(subject==='理事長'?'chair':'officer'):/理事長/.test(t)?'chair':null;
 if(!pick&&!follow&&(!association||(!(boardRequest||missedMeetings)&&(!person||!(/停權|停職|停止行使.{0,10}職務|暫停.{0,12}(?:行使|執行|理事長)?職務/.test(t)||memberMark.test(t))))))return null;
 if(!pick&&!boardRequest&&!missedMeetings&&!/理事會|召集|秘書|補選|代理|出缺|解任|職權/.test(t))return null;
 const withoutVacancy=t.replace(/(?:尚未|還沒(?:有)?|沒有|沒(?:有)?被|未曾|未被|並未|不是(?:縣府)?)(?:被)?(?:撤免|罷免|辭職|准辭|正式出缺)|沒有.{0,6}(?:永久)?出缺/g,'');
 if(/已(?:正式|依法|經)?(?:被)?(?:撤免|罷免)|已(?:經)?准辭|辭職生效|正式出缺/.test(withoutVacancy))return null;
 const uncertain=/(?:不知道|不確定|未明載|沒寫清楚|不清楚|(?:沒有|沒|未)寫(?:是|究竟|明白)|函.{0,7}(?:沒寫|未寫|沒有明寫|沒說))/.test(t);
 const negMember=/(?:不是|並非|不是指|並不是)(?:已|只有|只停)?(?:會員(?:的)?權|會籍)/.test(t);
 const scopeMember=!negMember&&(memberMark.test(t)||/(?:只|僅|只有|只是).{0,9}(?:限制.{0,4})?會員(?:的)?(?:權利|權益|停權|會籍)/.test(t))&&!/(?:也|同時).{0,6}(?:停職|理事長職務)/.test(t);
 const scopeOffice=/(?:暫停|停止|不得)(?:行使|執行|擔任)?(?:理事長)?(?:的)?職務|暫停.{0,12}職務|(?:理事長|本職).{0,7}(?:停職|暫停職務)/.test(t)&&!/沒(?:有)?明寫.{0,8}職務|沒有停止理事長職務|不是(?:理事長)?職務停職|並非停職/.test(t);
 const kind=pick||(scopeMember&&(!uncertain||/(?:只|僅|不是職務停職)/.test(t))?'member':scopeOffice&&!uncertain?'office':follow&&prior.kind&&!uncertain&&!/停權函|處分.{0,6}(?:不清楚|沒說)/.test(t)?prior.kind:boardRequest||missedMeetings?'request':'unclear');
 const heldPerson=person||(pick||follow?prior?.person:null);
 const suppliedPeriod=kind==='member'?suspensionPeriod(t):{term:null,result:null};
 const carriedPeriod=kind==='member'&&!suppliedPeriod.term&&(follow||pick)&&prior?.term&&/實際|已停|已經停|停了|還不到|尚不到/.test(t)?suspensionPeriod(t+'，任期'+prior.term+'個月'):suppliedPeriod;
 const term=carriedPeriod.term||((follow||pick)&&kind===prior.kind?prior?.term:null);
 const periodLine=carriedPeriod.result==='over'?'依你提供的時間，會員停權如果有效且實際已超過任期的一半，該名理事或監事應即解任，由對應候補依序遞補。若該人同時擔任理事長，再確認解任生效及理事長出缺規定；不能只因另一名理事解任就換理事長。':
  carriedPeriod.result==='equal'?'按你提供的時間，實際停權剛好是任期一半，未超過門檻；不能以此認定理事或監事已解任。':
  carriedPeriod.result==='below'?'按你提供的時間，實際停權還不到任期一半，不能以此認定已解任。':
  '要比對實際生效並經過的停權期間及理事、監事的整屆任期；例如四年任期，實際執行超過兩年才達門檻，剛滿兩年不算。';
 const halfOnly=/(?:有|只有|剛好|正好|僅)(?:全體)?(?:理事)?(?:半數|一半)(?:的?理事)?(?:書面|連署|聯署|親簽)/.test(t)&&!/過半/.test(t);
 const received=/(?:回執.{0,10}(?:收件|簽收|已收)|已(?:經)?收到|簽收滿|收件滿|實收了)/.test(t);
 const notReceived=/(?:還沒|尚未|沒有|未曾)(?:有|能|確認|看到)?(?:簽收|收件|收到|實收|證明理事長實收)|只有(?:郵局|寄件)(?:的)?(?:收據|證明)[^。；]{0,20}(?:沒有|沒|未)|只有寄(?:出|了).{0,12}(?:無|不知)(?:回執|有沒有收到)/.test(t);
 const ownSigned=/均(?:是|由)?(?:本人|親自)簽|理事(?:各自都|均|親自)簽|(?:五|5)(?:位|名)(?:理事)?(?:本人簽|親簽)|(?:(?<!是)不是|沒有|並非|無人).{0,4}代(?:為)?簽/.test(t);
 const proxySignature=!ownSigned&&/(?:家人|親友|授權人|他人|請人|親戚|另有人|有人另外|第五位).{0,12}(?:代(?:為)?|替.{0,5})簽|(?:代理|授權|代為)簽(?:名|字)|一張授權.{0,6}代簽/.test(t);
 const fiveOfNine=/(?:九|9)(?:位|席|人|名|個)(?:理事|席次)?/.test(t)&&/(?:五|5)(?:位|名|人)(?:理事)?(?:本人|親自|親簽)|(?:五|5)位親簽/.test(t);
 const fourOfNine=/(?:九|9)(?:位|席|人|名|個)(?:理事|席次)?/.test(t)&&/(?:四|4)(?:位|名|人)(?:理事)?(?:本人|親自|親簽)|(?:四|4)位親簽/.test(t)||(follow&&prior.fourOfNine&&!ownSigned)||(follow&&prior.fiveOfNine&&!ownSigned&&proxySignature&&/第五位/.test(t));
 const uncertainSignature=proxySignature&&/(?:不確定|未確定|不知道|可能|聽說|有人說|還沒查).{0,15}(?:代(?:為)?簽|代理簽|替.{0,5}簽)/.test(t);
 const caseLead=boardRequest&&uncertainSignature?'先核對連署原件：如果有人代簽，就不能把那一份簽名計入。扣除代簽後仍須有理事過半親簽，不能先認定連署有效或已逾十五日。':boardRequest&&proxySignature?(fourOfNine?'九席至少要五名理事本人簽署。四人親簽加一人代簽，仍只算四人，不是過半。':'理事本人親自連署，代簽不能算進過半門檻。先確認扣除代簽後是否仍過半。')+'若未過半，即使理事長已收到這份文件，也不能按這份連署計十五日。可另取得足數親簽，再按雙掛號送達並保留回執。':boardRequest&&notReceived&&!received?'如果只寄出、還沒有實際送達，十五日未起算；只有寄件收據，先查理事長的收件日期，不從投郵日算。':'';
 const district=boardRequest&&/臨時會員(?:代表)?大會/.test(t)?'臨時會員大會不是同一程序：會務輔導辦法第15條另列理事過半、會員（代表）五分之一以上書面連署或監事會發函，期限是收件後三十日內開完。':'';
 const boardLine=caseLead+(halfOnly?'如果簽的只有理事半數，不是過半，不能把這份連署當成第13條的法定請求，也不能單憑它經過十五天要求指定召集。':'')+'先確認是理事全體過半以書面連署，各理事應親自簽署，不用代簽湊人數，以雙掛號交寄理事長，拿到回執後報原主管機關備查。收到後十五日內須開會完畢，召集人不能親自召集時依章程代理。若合格連署已收件且逾期未開完，或已連續三次以上召集都未成會，原主管機關可指定一名理事召集，不是連署人、秘書或監事自動接手。若要核對是否已符合條件，可準備章程、連署與掛號回執；不需要在這裡上傳名冊。'+district;
 const negDeputy=/(?:沒有|未訂|沒寫|無|未設)[^，,。；;？！]{0,9}(?:代理|副理事長)/.test(t);
 const deputy=!negDeputy&&(/章程.{0,14}副理事長.{0,7}(?:代理|代行)|副理事長.{0,7}(?:依|按)章程.{0,7}代/.test(t)||!!(pick&&prior.deputy)||!!(follow&&kind===prior.kind&&prior.deputy));
 const def=kind==='office'?['明確停的是理事長職務','若確有合法有效的職務限制，在其生效期間和範圍內，不由原理事長行使已被停止的召集權；單憑內部寫了「停職」不代表處分當然有效。'+(deputy?'若章程確實指定副理事長代理，且副理事長資格與代理範圍有效，由副理事長依章程召集，不用讓秘書自行決定。':'先依章程找有權代理人；無明文、不能依法開或有爭議，向原主管機關核對，不能自行指定秘書或監事會接手。')]:
   kind==='member'?['會員停權與理事、監事解任要分開看',periodLine+' 決定書預定停多久，不等於已經停了多久。未達門檻且沒有其他解任事由時，單純會員權停權不影響原有理事職權；理事會原由理事長召集；是否另有有效的限制或代理，要核對決定和章程。']:
   kind==='request'?['核對書面連署送達與開會期限',boardLine]:
   ['先看決定究竟限制哪一種身分','停權可能只限制會員權，或明確停止理事長職務，不能由「停權」二字判定代理或出缺。請先查決定主文、生效日期及章程，不需要上傳姓名或完整公文。'];
 const steps=[def,['停職不等於辭職、撤免或出缺','若只是暫時停止職務、沒有依法出缺，不用因此補選。只有另有真正出缺事由才查人民團體選舉罷免辦法第27條，不可把停權日當成出缺起算日。'],['會議通知與行政代發分開','理事會原則應在開會七日前把種類、時間、地點、議程通知各應出席人員。只有因緊急事故召集臨時會議，通知前一日實際送達才適用例外；想三天後開會不表示當然緊急。秘書可在有權召集人的授權下處理發送，不可自行成為召集人或冒名落款。'],['沒辦法依法召集，依法確認下一步','會務輔導辦法第13、14條處理臨時連署、章程代理及指定召集的條件；符合人民團體法第32條時，主管機關可指定一名理事召集理事會，監事會召集人不因此自動接手。已發的通知或紀錄留原件，若須更正，依實情與程序留更正紀錄，不倒填或私改。']];
 if(kind==='member')steps[1]=['不要直接改人或推定舊決議無效','留存停權決定主文、實際生效日期及原會議資料；申覆是否影響執行、有無其他出缺事由、補選起算或舊決議效力，要按具體文件確認。候補理事遞補與理事長真正出缺時另辦補選，並不是同一程序。'];
 if((boardRequest||missedMeetings)&&kind!=='request')steps[3]=['連署已送達或多次流會，何時可請主管機關指定',boardLine];
 if(kind==='request')steps.splice(1,1);
 return {direct:true,category:'一般協會｜停權與理事會召集',title:kind==='request'?def[0]:kind==='office'?'暫停理事長職務，先依有效章程代理，不當然補選':kind==='member'?(heldPerson==='chair'?'只停會員權益，先確認有沒有達到解任門檻':def[0]):'先確認停的是理事長職務還是會員權益',summary:def[1],steps,refs:[...(kind==='member'?[lawPart('人民團體法第23條：理事與監事解任','D0050091',23),{title:'內政部台內團字第1110131620號：停權實際經過期間',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=297791'}]:[]),lawPart('人民團體會務輔導辦法第11條：理事會通知與召集','D0020094',11),lawPart('人民團體會務輔導辦法第13條：臨時連署及章程代理','D0020094',13),lawPart('人民團體會務輔導辦法第14條：指定召集條件','D0020094',14),...(district?[lawPart('人民團體會務輔導辦法第15條：臨時會員（代表）大會','D0020094',15)]:[]),lawPart('人民團體法第32條：不能依法召開時','D0050091',32),lawPart('人民團體選舉罷免辦法第27條：出缺','D0050093',27)],...(kind==='unclear'&&!pick?{choiceHeading:'停權決定的文字限制哪一項？',choices:[{label:'停止理事長職務',question:'理事長停權確認:office'},{label:'只限制會員權益',question:'理事長停權確認:member'},{label:'還沒查清楚',question:'理事長停權確認:unclear'}]}:{}),chairStatusContext:{suspension:true,kind,deputy,term,person:heldPerson,boardRequest,fourOfNine,fiveOfNine},actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-association-chair-suspension'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,outgoingLetter,suspendedChair};else {root.verifiedAssociationChairStatus=route;root.verifiedSuspendedAssociationChair=suspendedChair;root.verifiedOutgoingAssociationLetter=outgoingLetter;}
})(typeof window==='object'?window:globalThis);
