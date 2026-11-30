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
 const offer=status==='unknown'&&!pick;
 return {direct:true,category:'協會會務｜請假、辭任、代理與授權',title,summary,steps,refs:[people,meeting,election,...(status==='vacancy'&&org?[vacancyClock,form]:[])],
  questionState:{focus:offer?'cross-chair-status-clarify':'cross-chair-status',domain:'association-chair-status'},chairStatusContext:stage,
  actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(offer?{choiceHeading:'目前能確認哪一種情況？',choices:Object.values(options).map(label=>({label,question:'確認理事長狀態:'+label}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route,outgoingLetter};else {root.verifiedAssociationChairStatus=route;root.verifiedOutgoingAssociationLetter=outgoingLetter;}
})(typeof window==='object'?window:globalThis);
