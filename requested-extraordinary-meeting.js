(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>law('人民團體法','D0050091',n), m=n=>law('人民團體會務輔導辦法','D0020094',n), c=n=>law('合作社法','D0050112',n);
const actForDisclosure=()=>law('個人資料保護法','I0050021',5);
const opts={assembly:'一般協會的會員（代表）大會',board:'一般協會的理事會或監事會',coop:'普通合作社的社員大會',coopboard:'普通合作社的理事會或監事會'};
const num=s=>/^\d+$/.test(s??'')?Number(s):s==='兩'?2:'零一二三四五六七八九'.indexOf(s);
// Establish registered status and a member request before the directory or registration routes.
function registeredMemberMeeting(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const same=prior?.registeredPetition===true&&Number.isInteger(prior.all)&&/^(?:只更正|更正|補充)/.test(raw)&&/其(?:他|餘)(?:條件)?(?:都)?(?:相同|一樣|不變)|同(?:一|樣)場/.test(raw)&&/書面|簽名|請求|連署|聯名|提請召集/.test(raw)&&!/另問|換.{0,5}(?:題|案)|不是(?:社團)?法人|沒(?:有)?(?:向|到)?法院|不是.{0,8}(?:請求|召集)/.test(raw);
 const t=same?'已向法院登記的社團法人；向理事請求召集臨時總會；全體'+( /(?:全體|共有|一共|總共|社員|會員)(?:共|有)?[0-9零〇一二兩三四五六七八九十百千]+(?:名|位|個|人)/.test(raw)?'':prior.all+'位合資格社員；')+raw:raw;
 if(!t||t.length>330||/合作社|工會|公會|公司|理事會|監事會|銀行|統編|法院撤銷|修章|改章程|改選|罷免|監察人|選舉|登記應備|不確定.{0,12}(?:法人|登記)/.test(t))return null;
 const subject=t.replace(/不是只在縣府立案/g,'').replace(/(?:不是|不問|不談)(?:要)?(?:還沒辦法人|怎麼登記|辦法人登記|問怎麼登記|問如何登記)(?=[,、。;!?]|$)/g,'');
 if(/尚未.{0,10}(?:法人|登記)|(?:沒有|沒|不是)(?:在|向|到)?法院(?:辦理?|完成)?(?:社團)?法人登記|如何登記|怎麼登記/.test(subject))return null;
 const official=/(?:已經?|已辦妥|確定已|已完成)向?法院登記(?:的|為)?(?:社團法人|法人|協會)|法院登記的?社團法人|已法院登記的協會|去法院辦好法人登記|法院(?:已)?辦妥法人登記|法院完成法人登記|向法院登記完成的?社團法人|已經?在法院登記(?:好|完)(?:成)?|法院那邊已經?登記好了|在法院登記(?:完成|好了)|已完成法院(?:社團)?法人登記|已登記的社團法人/.test(subject);
 const hasGoal=/總會|會員大會|召集|加開.{0,8}(?:全體會議|大家開會)|沒開會|自己開|叫大家開|自行發通知/.test(subject);
 if(!official||!hasGoal||!/請求|書面|簽(?:的|名|署)|目的|理由|聯名|連署|為什麼要開/.test(subject))return null;
 const count='([0-9]{1,4}|[零〇一二兩三四五六七八九十百千]{1,7})';
 const member='(?:有效|合格|合資格|有權)?(?:社員|會員|成員)';
 const unit='(?:名|位|個|人)';
 const parse=(...patterns)=>{for(const pattern of patterns){const x=subject.match(new RegExp(pattern));if(x&&!Number.isNaN(coopCount(x[1])))return x;}return null;};
 const total=parse('(?:全體|共有|一共|總共|共|有)?'+count+unit+'?'+member+'(?=[,、。;!?]|有|中|裡|當中|$)',
   member+'(?:共|有)?'+count+unit+'(?=[,、。;!?]|有|中|裡|$)',
   '(?:協會|全體|總共|一共)'+count+unit+'(?:人|社員|會員)?(?=[,、。;!?]|有|中|裡|$)', '(?:^|[,、。;!?])'+count+unit+'人?有(?=[0-9零〇一二兩三四五六七八九十])');
 const signed=parse(count+unit+'{1,2}(?:(?:有效|有權|合格|合資格)?(?:社員|會員|成員))?[,、]?(?:已經|原本|依法|正式|合法|已){0,2}(?:表明|請求|把|書面|簽|連署|聯名|寫(?:了|明)|已送|提出|提請召集|請理事)',
   '(?:收到|收了|已收到|送達|有效聯名(?:只有|為|是)|有效連署(?:只有|為|是))'+count+unit+'(?:[^,、。;!?]{0,6})(?:理由書|連署|聯名|(?:提)?請召集|$)');
 if(!total||!signed||signed.index<total.index+total[0].length&&total.index<signed.index+signed[0].length)return null;
 const all=coopCount(total[1]),yes=coopCount(signed[1]);
 if(!Number.isInteger(all)||!Number.isInteger(yes)||all<1||yes<1||yes>all)return null;
 const min=Math.ceil(all/10);
 const month=/(?:收件|收到|收了|送達|實收)/.test(subject)&&!/(?:是否|不確定|未確認|不知道|還沒|未證實).{0,8}(?:收到|收件|送達)/.test(subject)&&/(?:收件|收到|送達|已|過了)(?:已|後|超過|逾|滿|過了){0,2}(?:一|1)(?:個)?月|超過(?:一|1)個月/.test(subject)&&!/未滿|還沒滿|不到一個月|期限未到/.test(subject);
 const noCall=/仍未召集|未召集|沒有召集|沒召集|還沒召集|不召集|都沒召集|不肯開|不為召集|都沒(?:有)?開|沒叫我們開/.test(subject);
 const eligible=yes>=min;
 if(/已(?:經)?取得法院許可|後來已召集|其實已經召集/.test(t))return null;
 const steps=[['先保留書面及收件證明','由有權社員表明總會的會議目的與召集理由，向董事提出。保存名冊、請求和實際送達證明；只算有效請求人。']];
 if(eligible)steps.push(['滿一個月仍未召集才走法院','從董事收到有效請求起算一個月，不一律當30日。達人數不等於已獲許可；原請求人須先聲請法院許可，獲准後才能在許可範圍內召集，不是請縣府指定理事。']);
 else steps.push(['不足不能靠等候補足','不能靠先前送件或時間經過取代門檻。若另提出符合條件的請求，再核對董事實際收到該有效請求的日期。']);
 if(/通知|前一天|議程|告知/.test(t))steps.push(['日後合法召集仍要通知','民法第51條原則是30日前通知各社員，並載明會議目的事項；章程另有規定要核對，也要遵照法院許可的範圍。不因法院獲准就能只在前一天通知。']);
 return {direct:true,guarded:true,category:'社團法人｜少數社員請求召集總會',title:eligible?'達書面請求人數，不等於可逕自召集':'這次人數不足，不能憑這份請求自行召集',summary:'全體 '+all+' 名有效社員，十分之一至少 '+min+' 人。'+yes+' 人'+(eligible?'達到人數門檻。':'未達門檻，不能以這次請求走本條的自行召集程序。')+(eligible&&month&&noCall?'依所述已收件滿一個月仍未召集，由原請求人向法院聲請許可；不能先自行開會。':eligible?'仍須核對有效收件和是否已滿一個月；未獲法院許可不能自行召集。':''),steps,refs:[law('民法','B0000001',51)],requestedMeetingContext:{registeredPetition:true,all},questionState:{focus:'compound'}};
}
function petitionEvidenceForRefusal(t){return /書面|連署|簽名|簽[了書]|(?:誰|要怎麼).{0,8}召集/.test(t);}

const coopQuantity='([0-9]{1,4}|[零〇一二兩三四五六七八九十百千]{1,7})';
function coopCount(value){
 if(!value)return null;
 if(/^\d+$/.test(value))return Number(value);
 const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},units={十:10,百:100,千:1000};
 if(!/[十百千]/.test(value))return Number([...value].map(x=>d[x]).join(''));
 let n=0,v=0;
 for(const x of value){if(Object.hasOwn(units,x)){n+=(v||1)*units[x];v=0;}else v=d[x];}
 return n+v;
}
function coopSpecialPetition(raw,last){
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?協會/g,'').replace(/(?:不是|並非)信用合作社(?=[,.;、。；！？!?]|$)/g,'').replace(/不是問[^。；;!?！？]{0,18}(?:到場|人到)[。；;!?！？]?/g,'');
 if(!t||t.length>420||/信合社|信用合作社|農會|漁會|公會|社務會|臨時(?:理事|監事)會|(?:一般|普通)協會|法院法人/.test(t))return null;
 const correction=/^(?:承接|更正|補充|所以|那|還是上題|同一題)/.test(t)&&!/換題|另問|另起/.test(t);
 const prior=correction&&/召集|通知|提案|連署|聯名|書面|簽|十[天日]|10[天日]|成會|出席|幾票|門檻/.test(t)?last?.coopPetition:null;
 const first=typeof last?.q==='string'&&last.group==='coop'&&correction;
 const explicit=/合作社|社員大會/.test(t);
 if(!explicit&&!prior&&!first)return null;
 if(!prior&&!/請求|請.{0,4}理事會|簽名|書面|連署|十日|10日|十天|10天/.test(t))return null;
 if(!prior&&!/臨時(?:社員)?大會|社員大會|全體社員|(?:合作社|社員).{0,32}請理事會開會|(?:合作社|社員).{0,32}(?:十天|10天|十日|10日).{0,10}(?:通知|寄)/.test(t))return null;
 const total=t.match(new RegExp('(?:全體社員|社員(?:全體|一共|共|有)?|合作社(?:一共|共|有)?|全體(?:仍|有)?|總共)'+coopQuantity+'(?:個|名|位|人)?'))?.[1];
 const signText=t.replace(new RegExp('不是'+coopQuantity+'(?:人|位|個|名)?','g'),'');
 const sign=signText.match(new RegExp(coopQuantity+'(?:個|名|位|人)(?:人|社員)?(?:依法|合法|具名|正式|共同){0,2}(?:\u66f8面|寄|簽|提案|連署|聯名|送)'))?.[1];
 const all=coopCount(total)??prior?.all, yes=coopCount(sign)??prior?.yes;
 if(!Number.isInteger(all)||all<1||!Number.isInteger(yes)||yes<0||yes>all)return null;
 const threshold=Math.ceil(all/4), present=Math.floor(all/2)+1, enough=yes>=threshold;
 const summary='全體 '+all+' 名社員，四分之一以上至少 '+threshold+' 人。'+yes+' 人'+(enough?'達人數門檻。':'未達，還差 '+(threshold-yes)+' 人；不能憑本次請求逾期呈報自行召集。');
 const presentCount=coopCount(t.match(new RegExp('(?:實到|實際到場|出席)'+coopQuantity+'(?:個|名|位)?人'))?.[1]);
 const voteLine=Number.isInteger(presentCount)&&presentCount>0&&presentCount<=all&&/普通決議|幾票|表決/.test(t)?(presentCount<present?'本題只有 '+presentCount+' 人出席，依法不能成會，不能用贊成票補足。':'若本案是一人一票的一般決議，實到 '+presentCount+' 人，須過半數即至少 '+(Math.floor(presentCount/2)+1)+' 票同意。'):'';
 const steps=[
  ['10日是發召集通知，不是開完','有效請求須以書面寫明提議事項和理由，向理事會提出並留下提出證明。'+(enough?'自有效請求提出後10日內，理事會若沒有發召集通知，社員得先呈報原主管機關，再依法自行召集。':'先補足有效簽署並依法重新提出；從有效請求提出起算，不從原來不足額的請求起算。')],
  ['另算會前通知與實際出席','依法召集仍須在開會七日前以書面通知，載明召集事由與提議事項。題述全體 '+all+' 人，社員出席須過半，至少 '+present+' 人才成會；簽名請求不等於出席，也不算同意票。'+voteLine]
 ];
 return {direct:true,guarded:true,category:'普通合作社｜臨時社員大會書面請求',title:'連署、十日發通知和七日前書面通知分開算',summary,steps,refs:[c(46),c(47),c(48)],requestedMeetingContext:{q:raw,group:'coop',coopPetition:{all,yes}},questionState:{focus:'cross-explicit-answer-gate'}};
}
function route(question,last){
 const coopDeadline=root.verifiedCoopAnnualClosing?.(question,null);if(coopDeadline?.coopDeadlinePriority)return null;
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>420)return null;
 /* 只問要幾個人連署（2026-12-23）：直接回答人數，不走「先確認由誰召集」的分流 */
 if(!last&&raw.length<=30&&/(?:多少|幾)(?:個|位|名)?(?:人|會員)|幾分之幾|幾成|比例/.test(raw)&&/臨時/.test(raw)&&/大會/.test(raw)&&!/理事會|監事會|合作社|社員|公會|法人|法院|不(?:肯|願|開)|多久|幾天|期限|\d/.test(raw))return null;
 const parsedCoop=coopSpecialPetition(raw,last);if(parsedCoop)return parsedCoop;
 const pick=raw.match(/^櫃檯確認臨時召集:(assembly|corporate|board|coopboard|coop)$/)?.[1];
 const base=pick?last?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問)(?:要開|問|指的是|要問)?(?:臨時)?(?:會員(?:代表)?大會|社員大會|理事會|監事會)(?=[，。！？、；:!?,;]|$|而是|改成|改問|是(?:已|在|一般|普通))/g,'')
  .replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:協會|合作社)(?=[，。！？、；:!?,;]|$|而是|是(?:已|在|一般|普通))/g,'')
  .replace(/社員(?:這(?:個|兩個)字)?(?:我)?(?:打|寫|講|說)錯(?:了)?[,，、]?(?:其實|正確)?是會員/g,'會員');
 if(/信用合作社|信合社|同業公會|職業公會|商業公會|工會|農會|漁會|商業會|管委會|公司股東|換屆後.{0,9}首(?:次|場)|召集罷免|罷免案/.test(t))return null;
 const registrationDenied=/(?:尚未|還沒|沒有|未|不是)(?:在法院|辦理?|完成|做)?(?:法院)?(?:社團)?法人登記|只有(?:縣府)?立案/.test(t);
 const indeterminate=/(?:不確定|不知道|有人稱|聽說).{0,14}(?:法院|法人登記)/.test(t);
 const corporatePlain=/(?:法院法人(?:[,，、。;；]|$)|法院.{0,6}(?:做過|辦過|已辦|已完成|登記為).{0,3}(?:社團)?法人(?:登記)?|已(?:在|向)?法院登記(?:的|為)?(?:社團|法人)|已法院法人登記|確認已法院法人登記(?:的)?社團)/.test(t);
 const incorporated=!registrationDenied&&!indeterminate&&(corporatePlain||/(?:已經?|完成|有|辦過|已在法院)(?:辦理?|在法院|完成)?(?:法院)?(?:社團)?法人登記|(?:已經?|已在法院)登記(?:的|為)?社團法人|已(?:是|成立)(?:法院)?社團法人/.test(t));
 const isCoop=/合作社|社員大會/.test(t),isAssoc=/協會|社會團體|社團法人/.test(t)||incorporated;
 if(isCoop&&isAssoc)return null;
 const switchedBoard=raw.match(/(?:不是|並非|不問)(?:要開|問|指的是|要問)?(?:臨時)?(?:會員(?:代表)?|社員)大會[,，、；;]?(?:而?是|改成|改問|指的是)(?:要開|要問)?(?:臨時)?(理事|監事)會/);
 const explicitBoardOffice=t.match(/(?:要開|要召開|要召集|加開|要求開|請求開)(?:一場)?(?:臨時)?(理事|監事)會|臨時(?:開|召開)(?:個|一場|一次)?(理事|監事)會/)?.slice(1).find(Boolean);
 // “不肯開理事會” is affirmative evidence of the meeting being requested, not a negation of its type.
 const delayedOffice=t.match(/(?:不肯|不願|不願意|拒絕|一直不|遲遲不)(?:再|去)?(?:開|召開|召集)(?:一場)?(?:臨時)?(理事|監事)會/)?.[1];
 const refusedOffice=(isAssoc||isCoop)&&petitionEvidenceForRefusal(t)&&!/(?:會員(?:代表)?|社員)大會|理監事聯席|(?:理事會.{0,12}監事會|監事會.{0,12}理事會)/.test(t)?delayedOffice:null;
 const eligibleBoardSwitch=!!switchedBoard&&(isAssoc||isCoop||['assembly','corporate','board','coop','coopboard'].includes(last?.group));
 const boardOffice=eligibleBoardSwitch?switchedBoard[1]:/(?:會員(?:代表)?|社員)大會/.test(t)?null:(explicitBoardOffice||refusedOffice);
 const formal=/(?:臨時|要求|請求).{0,10}(?:大會|理事會|監事會|會議)|拒絕.{0,8}(?:開|召集)|不肯.{0,5}(?:開|召集)|召集人拒絕|誰.{0,5}召集/.test(t);
 const petition=/連署|合寫|聯名|共同寫|寫信|寄函|簽名|簽[了書]|請求|申請召集|提出.{0,5}書面|收到書面|書面.{0,9}(?:提|開|召集)|寄書面|會員.{0,12}提議|五分之一|四分之一/.test(t);
 const correctedCorporate=incorporated&&!!last?.q&&/^(?:更正|補充|其實|不是)/.test(t)&&/書面|收件|召集|開會|排會|自己開/.test(t);
 const follow=!!last?.q&&!pick&&(!isCoop&&!isAssoc&&!registrationDenied||last.group==='coopboard'&&isCoop&&/回執|雙掛號|書面收到|共同署名/.test(t))&&/^(?:更正|那|所以|如果|補充)/.test(t)&&/通知|收到|收件|回執|雙掛號|連署|簽名|召集|逾期|又過|開會/.test(t)&&!/另問|換題|新題|改選第幾|銀行/.test(t);
  const memberProof=/會員|社員|總會/.test(t)&&/連署|簽名|親簽|書面|簽署/.test(t)&&/議案|目的|理由|召集請求/.test(t);
 const delayProof=/(?:一|1|兩|二|2)個月|[0-9]{1,3}(?:天|日)|逾期/.test(t)&&/理事|董事|收件|送達/.test(t);
 const corporateMemberCue=incorporated&&memberProof&&(delayProof||/法院許可|(?:許可|請求人).{0,8}(?:開會|召集)|仍不召集/.test(t));
 const membersMeeting=/會員(?:代表)?大會|會員總會|臨時大會/.test(t);
 const unwilling=/(?:理事長|主席|負責人).{0,17}(?:不(?:肯|願)?(?:開|召集|召開)|沒(?:有)?(?:開|召集|召開)|拖(?:著|延)|不配合)|(?:一直|遲遲|拒絕).{0,6}(?:不開|開會|召集)/.test(t);
 const ordinaryPetition=(!isCoop&&(isAssoc||registrationDenied)&&membersMeeting&&unwilling&&petition);
 const memberPetition=petition&&/(?:不為|未|沒|不).{0,8}(?:排會|開完|召集|開會|發通知)|自己(?:開|召集)|書面.{0,12}收到|臨時.{0,8}大會/.test(t);
 // 2026-12-25 只是問「臨時大會誰可以提議開」：沒有連署、送達、拒絕這些情節，交給「誰可以要求開臨時會員大會」那一則直接回答
 if(!follow&&!correctedCorporate&&!pick&&/誰(?:才)?(?:可以|能|有權|有資格)?(?:來)?(?:提議|提出|提案|提|發起|要求|請求)/.test(t)&&!/連署|聯名|簽名|簽[了書]|書面|寄|收到|收件|送達|拒絕|不肯|不願|不開|不召集|沒開|[0-9]|逾期|法院|合作社|社員|理事會|監事會/.test(t))return null;
 if(!(formal&&petition||follow||correctedCorporate||ordinaryPetition||incorporated&&memberPetition||corporateMemberCue||boardOffice&&petition&&(isAssoc||isCoop||eligibleBoardSwitch)))return null;
 const board=!corporateMemberCue&&(!!boardOffice||/臨時(?:理事|監事)會|這次是(?:理事|監事)會|請(?:理事長|監事會召集人).{0,7}開.{0,3}(?:理事|監事)會/.test(t));
 const assembly=(/臨時會員|臨時大會/.test(t)&&!ordinaryPetition||ordinaryPetition&&registrationDenied)&&!isCoop;
 const correctedCoop=eligibleBoardSwitch&&!isAssoc&&!isCoop&&['coop','coopboard'].includes(last?.group);
 const group=pick||((isCoop||correctedCoop)?(board||follow&&last.group==='coopboard'&&!/社員大會/.test(t)?'coopboard':'coop'):board?'board':incorporated?'corporate':assembly?'assembly':follow?last.group:null);
 const supervisory=boardOffice?boardOffice==='監事':/臨時監事會|這次是監事會|請監事會召集人/.test(t)||(follow&&last?.sub==='supervisor');
 const director=!supervisory&&(boardOffice==='理事'||/理事會/.test(t)||follow&&last?.sub==='director');
 const switchedToAssembly=/(?:不是|並非|不問)(?:要開|問|指的是)?(?:臨時)?(?:理事|監事)會[,、。;]?(?:而?是|改成|改問|指的是)(?:要開)?(?:一般協會的?)?(?:臨時)?會員(?:代表)?大會/.test(raw);
 const steps=[];let summary='',refs=[];
 const N=t.match(/(?:全體(?:有)?|總共|共有|一共|有|團體|協會)([0-9]{1,4})[名個位]?會員/)?.[1],S=t.match(/([0-9]{1,4})[名個位]?(?:人)?(?:想|連署|已簽|已要求|寫信|簽名)/)?.[1];
 const smallN=t.match(/(?:監事|理事)(?:只有|一共|有)([0-9一二兩三四五六七八九]+)人/)?.[1],smallS=t.match(/[，、,]([0-9一二兩三四五六七八九]+)人簽/)?.[1];
 if(!group){summary='先看是哪一種會議。有人連署不表示可以自己發通知：哪個機關能召集、門檻與期限都依會議不同。';
  if(ordinaryPetition){
   summary='會員可先整理書面請求和送達證明，但現在不能只憑連署自行發正式通知。是否已在法院辦法人登記，會改變連署門檻和逾期後的程序。';
   refs=[p(25),p(32),m(15),law('民法','B0000001',51)];
   steps.push(['僅主管機關立案','會員（代表）五分之一以上可以書面連署請求，理事長收到後三十日內仍未召開完畢，報原主管機關處理，不能由會員逕自召集。'],
    ['已辦法院法人登記','全體有權社員十分之一以上表明目的、理由向理事提出；收件一個月仍不召集，請求人須先取得法院許可。']);
  }
 }
 if(group==='assembly'){
  summary=N&&S&&Number(S)<Math.ceil(Number(N)/5)?'按這組人數，還沒有達到會員連署門檻；可以補足連署人數，或走理事會、監事會的法定途徑，不能自己發通知。':'一般協會原則由理事長召集。會員聯署達門檻，也不能自行發成正式召集通知；理事長收件後30日內沒開完，可報主管機關依法指定一位理事召集。';
  if(switchedToAssembly&&!registrationDenied&&!incorporated){
   summary='您的更正是臨時會員大會，不是監事會或理事會。若只有主管機關立案、五分之一以上合資格會員有效書面連署，理事長實際收到後30日內要開完；15日原則是大會的會前通知，不是收件後期限。';
   steps.push(['若已另辦法院法人登記','請核對法人身分。已辦法院法人登記的社團另依民法第51條核對十分之一以上社員、理事收件一個月仍未召集及法院許可程序，不把兩種期限當成同一件事。']);
  }
  const math=N&&S?'若名冊確認應出席 '+N+' 人，至少需 '+Math.ceil(Number(N)/5)+' 人；'+S+' 人'+(Number(S)>=Math.ceil(Number(N)/5)?'達到人數門檻':'未達門檻')+'，仍須核對簽署資格與送達。':'題意若已達四分之一，超過一般協會的五分之一門檻；仍核對當次具資格人數與有效連署。';
  steps.push(['不一定要先有理事會決議','會員（代表）五分之一以上書面連署、理事過半數書面連署，或監事會發函，都是依規定請求理事長召開的途徑。'+(N&&S||/四分之一/.test(t)?math:'')],
             ['雙掛號送達，跟開會通知分開算','書面連署或監事會發函以雙掛號寄理事長，取得掛號回執後報主管機關備查。30日從理事長收到書面連署或發函後算，是期限內把會開完，不是到期限那天才寄通知；大會原則另須於召開15日前通知，法定緊急例外另核。'],
             ['逾期不是連署人自行召集','保留書面請求、送達證明及名冊，向原主管機關提出事實，由主管機關依法決定是否指定理事召集，不由全體簽署人自行公告代替。']);
  refs=[p(25),p(26),p(32),m(15),...((!registrationDenied&&!incorporated&&steps.some(x=>x[0]==='若已另辦法院法人登記'))?[law('民法','B0000001',51)]:[])];
 }
 if(group==='corporate'){
  const waited=t.match(/(?:收到|收件|提出|送達|過了|過)[^。;?!,，]{0,8}?([0-9]{1,3}|[一二兩三四五六七八九十]{1,3})(?:個)?(?:日|天)/);
  const digits=s=>{if(!s)return NaN;if(/^\d+$/.test(s))return Number(s);if(!s.includes('十'))return num(s);const [a,b]=s.split('十');return (a?num(a):1)*10+(b?num(b):0);};
  const days=digits(waited?.[1]);
  const explicitMonth=/(?:滿|超過|逾|過了|過|經過|收件後|送達後|等(?:了)?)(?:整)?(?:一|1)(?:個)?月|(?:一|1)(?:個)?月(?:又|期滿)|屆滿(?:一|1)個月|(?:兩|二|2)個月/.test(t)&&!/還沒滿|未滿|不到|不到一個月/.test(t);
  const nm=t.match(/(?:全體|共有|一共|總共|有)([0-9]{1,4})(?:名|位|個|人)?(?:正式)?(?:會員|社員)|([0-9]{1,4})(?:名|位|個|人)?(?:正式)?(?:會員|社員)/);
  const sm=t.match(/([0-9]{1,4})(?:名|位|人|個)(?:會員|社員)?(?:親簽|連署|已簽|正式送簽|書面|寫明|提出|簽名|簽署)/);
  const n=Number(nm?.[1]??nm?.[2]),signers=Number(sm?.[1]);
  const tally=Number.isInteger(n)&&n>0&&Number.isInteger(signers)&&signers>=0&&signers<=n;
  const min=tally?Math.ceil(n/10):null;
  const pending=/法院許可.{0,9}(?:還沒|未下|沒下|未准)|(?:未|尚未|還沒|沒)(?:有|拿到|取得)?法院許可/.test(t);
  const support=t.match(/(?:是|有|達|超過|已經)百分之([0-9一二三四五六七八九十]{1,3})|(?:是|有|達|超過|已經)([一二兩三四五六七八九十])成|(?:有|達|超過|是)([0-9]{1,3})%/);
  const rate=support?(support[1]?digits(support[1]):support[2]?10*digits(support[2]):Number(support[3])):NaN;
  const timing=!explicitMonth&&Number.isFinite(days)&&days<28?'您說收到後 '+days+' 天，還沒滿一個月，現在不能自行召集。':explicitMonth||days>31?'若已滿一個月且理事沒有召集，先由原請求人聲請法院許可；法院許可前不能自行召集。':'不能只憑連署自行召集。請從理事收到有效請求的日期核對是否已滿一個月；不是用 30 天一律代替。';
  summary='已辦法院法人登記的社團，用民法第51條，不套普通合作社或只有立案的協會。'+(tally&&signers<min?'全體 '+n+' 人至少需 '+min+' 位有效請求人；目前 '+signers+' 位不足，本次不能以此連署自行召集。':timing)+(pending?'法院許可目前還沒下來，請求人不要先發正式召集通知或先開會再補。':'');
  steps.push(['先保存請求及送達證明','全體有權成員十分之一以上，表明會議目的和召集理由，向理事請求召集。'+(tally?'全體 '+n+' 人至少需 '+min+' 位；'+signers+' 位'+(signers>=min?'達人數門檻，還要核對請求內容及有效送達。':'未達門檻，請先補足有效請求人。'):Number.isFinite(rate)?'您說 '+rate+'%，'+(rate>=10?'已達人數門檻，仍須核對簽署身分。':'未達十分之一，先補足有效請求人數。'):'請先核對全體有權成員及有效連署。')],
             ['滿一個月且未召集，再向法院聲請','從理事收到符合條件的請求算一個月；沒有召集時由原請求人向法院聲請許可，取得許可後才可依法召集。不是報了縣府就能自行發通知。']);
  steps.push(['不能互相代替的兩種召集','請求人依本條走法院許可；縣府收文、派員或監事代發，都不能代替許可。第51條第1項另有董事不為召集時監察人得召集的規定；監察人是否有獨立召集權、被稱為「監事」者是否具該身分及合法程序，要查章程與實際職務，不能逕認這張通知就有效。']);
  if(/通知|議案|修章|改章程|改選/.test(t))steps.push(['有權召集後，再核通知及議程','民法第51條原則上在30日前通知社員並列會議目的，章程另有規定要核對。拆開原定大會與法院許可的召集，按許可的範圍及正式通知，不臨時擴增未通知的議案。'+(/修章|改章程/.test(t)?'確實合法列案修章，依民法第53條另算全體社員過半出席、出席四分之三以上同意，或全體三分之二以上書面同意，另核主管機關許可。':'')]);
  if(/簽到|名冊|紀錄|記錄/.test(t))steps.push(['留存資料，不把簽到表公開','會議紀錄與依法核備分開保存；一般人民團體依法召開的會員（代表）大會紀錄依會務輔導辦法第12條於閉會後30日內報主管機關備查。報送由適用法令、章程及指定管道決定，不公開含電話、地址或簽名的完整名冊。']);
  refs=[law('民法','B0000001',51),...(/修章|改章程/.test(t)?[law('民法','B0000001',53)]:[]),...(/簽到|名冊|紀錄|記錄/.test(t)?[actForDisclosure(),m(12)]:[])];
 }
 if(group==='board'){
  summary=(supervisory?'臨時監事會由監事會召集人':director?'臨時理事會由理事長':'臨時理事會或監事會由各該召集人')+'於收到過半數書面連署後15日內開完，不用會員大會的30日。';
  const mth=smallN&&smallS&&num(smallN)>0&&num(smallS)>=0?'若在任有權者確為 '+num(smallN)+' 人，要至少 '+(Math.floor(num(smallN)/2)+1)+' 人；'+num(smallS)+' 人'+(num(smallS)>num(smallN)/2?'符合':'未達')+'過半數。':'';
  steps.push(['各自過半，不混算理監事','臨時理事會由理事過半數連署，臨時監事會由監事過半數連署。'+mth],
             ['從召集人實際收件後起算','把書面連署用雙掛號寄給'+(supervisory?'監事會召集人':director?'理事長':'相應的召集人')+'，保留連署書、郵件回執和實際簽收日期，再報主管機關備查。從召集人實際收到後算15日內召開完畢，不是從投郵日，也不只是在15日內發出通知。正式開會通知原則7日前；緊急臨時會議有前一日送達的例外。'],
             ['召集人未依法召集先走章程與指定','不能親自召集時照章程代理程序；不能依法召開時，由主管機關依人民團體法第32條視情況指定'+(supervisory?'監事':director?'理事':'理事或監事')+'一人召集。']);
  refs=[m(11),m(13),m(14),p(32)];
 }
 if(group==='coopboard'){
  summary='普通合作社的理事會或監事會：主席收到過半數書面連署後15日內未開完，得由過半數理事或監事共同署名召集，並互推一人為主席。不是等主管機關指定監事。';
  const mth=smallN&&smallS&&num(smallN)>0&&num(smallS)>=0?'若在任有權者確為 '+num(smallN)+' 人，至少要 '+(Math.floor(num(smallN)/2)+1)+' 人；'+num(smallS)+' 人'+(num(smallS)>num(smallN)/2?'符合':'未達')+'過半數。':'';
  steps.push(['先完成要求召開的書面程序','各自過半數連署並寫明理由，雙掛號寄合作社社址，取得回執後報主管機關備查；15日從書面通知送達後算。'+mth],
             ['屆期未開完才共同署名召集','理事會由過半數理事、監事會由過半數監事共同署名依法召集，各自互推主席；將開會通知副知主管機關備查。保存送達、回執、實際出席和決議紀錄。'],
             ['本場開會仍須達出席門檻','依合作社法第53、54條，應有該會成員過半數出席；一般決議按出席成員過半數，另有特別規定者另核。不要把社員大會的四分之一或十天套來。']);
  refs=[law('合作社法施行細則','D0050113',13),c(53),c(54)];
 }
 if(group==='coop'){
  summary='普通合作社走自己的規定：社員四分之一以上提出書面請求，理事會10日內沒發召集通知，社員得先呈報主管機關，再自行依法召集。';
  steps.push(['先把提議與理由寫清楚','合作社法第47條要求書面記明提議事項及理由。理事會通常是召集人；10日從第47條所指請求提出算，保存書面與提出證明。這是有沒有發通知，不是要求10日內開完。'],
             ['報機關後仍要通知和核出席','依法自行召集時，需就所召集的會議依第46條在七日前書面載明召集事由和提議事項通知社員。還要依第48條核對社員及出席，不以連署直接當成出席或表決。']);
  refs=[c(46),c(47),c(48)];
 }
 if(ordinaryPetition&&/(?:查|閱|調|看|索|影印).{0,9}(?:紀錄|記錄|決議)|(?:紀錄|決議).{0,5}(?:查閱|調閱)/.test(t)){
  steps.push(['上次紀錄另行申請','向協會指定要查的會議日期、議案或決議。先確認可查範圍及安排；查閱不等於可散發完整簽到簿、他人電話、身分證字號或簽名。']);
  refs.push(actForDisclosure());
 }
 if(ordinaryPetition&&/(?:換|撤換|罷免|改選|撤職).{0,8}(?:理事長|主席|負責人)|(?:理事長|主席|負責人).{0,8}(?:換掉|罷免|撤換)/.test(t)){
  steps.push(['換負責人不是這份連署本身的效力','請求召集大會和罷免、辭職或換屆是不同程序。先確認要處理的是理事長職務還是理事資格、原選任會議及章程；適用的罷免程序、通知及表決另行核對，不在未通知的議程直接換人。']);
 }
 const choiceSet=ordinaryPetition?{assembly:'只有主管機關立案',corporate:'已在法院完成法人登記'}:opts;
 return {direct:true,category:'會務｜請求召集臨時會議',title:'先確認由誰召集與期限從哪天算',summary,steps,refs,requestedMeetingContext:{q:base,group,sub:supervisory?'supervisor':director?'director':null},questionState:{focus:'cross-requested-extraordinary'},...(!group?{choiceHeading:ordinaryPetition?'有沒有法院發的法人登記證書？':'這次要請求召集哪種會議？',choices:Object.entries(choiceSet).map(([k,label])=>({label,question:'櫃檯確認臨時召集:'+k}))}:{})};
}
// Keep an explicitly named association when a resident says that it is not a cooperative.
function plainAssociationMemberRequest(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>225)return null;
 const t=raw.replace(/(?:不是|並非|我們不是)(?:一般或普通|普通|一般)?(?:商業同業公會|商業公會|商業會|公會|信用合作社|合作社)(?:或(?:信用)?合作社)?(?:喔|哦|啦|呢)?(?=[,，、;；。.!！?？]|$|[,，、]?(?:而)?是)/g,'');
 if(!/(?:一般|普通)(?:協會|社會團體|社團)|我們(?:是)?協會/.test(t)||!/會員(?:代表)?大會|會員.{0,8}(?:想|要|希望)(?:臨時)?開會|(?:讓|請)會員開大會/.test(t))return null;
 if(/合作社|社員|公會|工會|商業會|農會|漁會|理監事聯席|罷免|改選|書面表決|完成法人登記|已登記的|法人社團|法院已登記|已在法院|法院登記的|已開完|散會|閉會|會議紀錄|開會通知改期|不想開但已通知/.test(t))return null;
 const request=/連署|寫信.{0,6}(?:請|要求)|一起寫|紙本.{0,4}送|會員.{0,8}(?:請開會|請求|想臨時開會|想開大會)|多少人.{0,12}(?:書面|寫|簽)/.test(t);
 const dispatch=/送(?:到|給|哪)|寄(?:到|給|哪)|給理事長|他還不開|等多久|過多久|超過多久|找縣府|找主管機關|找誰|該去哪|去哪裡/.test(t);
 if(!request||!dispatch)return null;
 const filed=/(?:只有|僅|只)(?:在)?(?:縣府|主管機關)?立案|(?:未|還沒|沒|沒有)辦(?:法院)?(?:社團)?法人登記|沒有(?:在)?法院(?:辦)?(?:法人)?登記/.test(t);
 const base='一般協會臨時會員大會，會員要書面連署請求理事長召集、用雙掛號寄並保存送達證明；超過多久沒開完可找原主管機關？';
 const out=route(base,{q:base,group:'assembly'});
 const resolved=route('櫃檯確認臨時召集:assembly',{q:base,group:'assembly'});
 const ans=resolved??out;
 if(!ans)return null;
 if(filed)return ans;
 return {...ans,summary:'如果你們是只有主管機關立案的協會，會員（代表）可由五分之一以上聯名提出書面請求。理事長實際收到後30日內沒開完，才能據這個逾期請主管機關依程序處理；是否已向法院辦法人登記會改變程序。',refs:[...ans.refs,law('民法','B0000001',51)],requestedMeetingContext:{q:base,group:null},choiceHeading:'你們有法院發的法人登記證書嗎？',choices:[{label:'只有主管機關立案',question:'櫃檯確認臨時召集:assembly'},{label:'已在法院完成法人登記',question:'櫃檯確認臨時召集:corporate'}]};
}
function exactBoardPetitionCounts(raw,last){
 const normalized=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const follow=/^(?:更正|補充|那如果|如果改成)/.test(normalized)&&last?.group==='board'&&['director','supervisor'].includes(last.sub)&&/連署|書面|簽名/.test(normalized)&&!/(?:換|另)(?:題|一題|個問題|一案)/.test(normalized);
 if(!normalized||normalized.length>425||(!follow&&!/(?:一般|普通)(?:協會|社會團體)|(?:我們|本會)(?:是)?協會|(?:是|^)(?:本)?協會臨時(?:理事|監事)會/.test(normalized)))return null;
 const q=normalized.replace(/(?:不是|並非|不問)(?:要問|在問)?(?:一般|普通)?(?:合作社|商業同業公會|臨時會員(?:代表)?大會|會員(?:代表)?大會)(?=[,;、。:!?]|而是|$)/g,'')
  .replace(/(?:不是|並非)(?:才|只有)?[0-9一二兩三四五六七八九十百零]{1,8}(?:名|位|人|個)(?:理事|監事)?(?:寄|簽|署名|連署)?(?=[,;、。:!?]|而是)/g,'');
 if(/合作社|公會|工會|農會|漁會|會員(?:代表)?大會|理監事聯席|改選|罷免|召集其他|(?:理事會.{0,10}監事會|監事會.{0,10}理事會)/.test(q)||!(follow||/臨時|加開(?:理事|監事)會/.test(q)||/(?:15|十五)(?:日|天)|法定多久/.test(q)&&/雙掛號|已收|收到|收件/.test(q)&&/有效|書面|連署/.test(q))||!/連署|聯名|寫信|書面|簽名|署名|(?:人|位|名|個)簽/.test(q))return null;
 const stated=q.match(/(?:臨時(?:召開|開)?|要求開|要開|請求開|加開)(理事|監事)會/)?.[1];
 const roles=['理事','監事'].filter(role=>new RegExp('(?:總共|一共|共有|全體|在任|目前|[0-9一二兩三四五六七八九十])(?:名|個|位)?'+role+'(?!長|會)').test(q)||new RegExp(role+'(?:的)?(?:總數|總共|一共有|共有|有)'+ '[0-9一二兩三四五六七八九十]').test(q));
 const role=stated??(roles.length===1?roles[0]:follow?(last.sub==='supervisor'?'監事':'理事'):null);
 if(!role)return null;
 const count='([0-9]{1,4}|[零一二兩三四五六七八九十]{1,3})',unit='(?:個人|名|位|人|個)';
 const toNum=s=>{if(/^\d+$/.test(s??''))return Number(s);if(!s)return null;if(s.includes('十')){const [a,b]=s.split('十');return 10*(a?num(a):1)+(b?num(b):0);}return num(s);};
 const tallySet=patterns=>[...new Set(patterns.flatMap(p=>[...q.matchAll(new RegExp(p,'g'))].map(m=>toNum(m[1]))).filter(n=>Number.isInteger(n)&&n>0))];
 const aggregate=tallySet([
  '(?:\\(|[，,;、])(?:在任|現任)?(?:總共|一共|總數是?|共計|共)'+count+unit+'(?:'+role+')?(?=\\)|[，,;、。!?]|$)',
  '(?:總共|一共|總數是?|共計)'+count+unit+'(?=[，,;、。!?]|$)',
 ]);
 const labelledTotals=tallySet([
  role+'有'+count+unit+'(?=[,;、。!?]|其中|$)',
  role+'(?:的)?(?:總共(?:有)?|總數(?:有|是|為)?|一共(?:有)?|共有|共|現任(?:有)?|在任(?:有)?)'+count+unit,
  '(?:應到|總共(?:有)?|總數(?:有|是|為)?|一共(?:有)?|共有|共|全體(?:有)?|目前有|在任(?:有)?|現任(?:有)?)'+count+unit+'(?:在任|現任)?'+role+'(?!長|會)',
  '(?:現任|應到|在任|全體)'+role+count+unit,
 ]);
 const fallback=tallySet([
  count+unit+'(?:在任|現任)?'+role+'(?!長|會)(?=[,;、。!?]|中|裡|裏|內|只|有|但|已|$)',
 ]);
 const totals=aggregate.length?aggregate:labelledTotals.length?labelledTotals:fallback.length?fallback:follow&&Number.isInteger(last.all)?[last.all]:[];
 const signs=tallySet([
  '(?:只有|僅有|只|就|剛好|恰好|其中(?:有)?|有|已(?:經)?|但[有只])'+count+unit+'(?:'+role+')?(?:有效|已經?|有|都|共同|正式|書面|一起|實際){0,6}(?:連署|聯名|寫信|簽|署名)',
  count+unit+'(?:'+role+')?(?:有效|已經?|都|共同|正式|書面|一起|實際){0,6}(?:連署|聯名|寫信|簽名|簽了|署名)',
  count+unit+'(?:有效|在任|現任|合格){0,2}(?:'+role+')?(?:\\((?:總共|一共|共計|共)[0-9一二兩三四五六七八九十]{1,4}'+unit+'(?:'+role+')?\\))?(?:有效|已經?|有|都|共同|正式|書面|一起|實際|過來){0,6}(?:連署|聯名|寫信|簽名|簽了|署名|簽(?=書面)|請求|要求)',
 ]);
 if(totals.length!==1||signs.length!==1||signs[0]>totals[0])return null;
 const [all]=totals,[signed]=signs,need=Math.floor(all/2)+1,supervisor=role==='監事';
 const lead=supervisor?'監事會召集人（常務監事）':'理事長';
 const enough=signed>=need;
 const stages=[
  ['分母與簽名分開','就你提供的合格在任人數 '+all+' 人計算，過半須 '+need+' 人，並核對有效署名、章程當屆名冊與送達。理事、監事分開算，不以法定定額、實到或聯署數互相替代。'],
  ['寄件與通知分開','以雙掛號送'+lead+'並存回執，依第13條報主管機關備查。應自有效過半書面連署實收起15日內開完；會前原則7日通知，不再加到15日上。法定緊急事故才另看前一日送達。']
 ];
 if(!enough)stages.unshift(['目前還不算逾期','可核對並補足至少 '+(need-signed)+' 位有效署名，再依書面程序送交；這份不足門檻的函不能單憑到達就算逾期。']);
 if(/代理(?:召集|人)|委託|不能親自召集|無適任代理|無人可代/.test(q)){
  stages.push(['代理召集不等於委託出席',lead+'無法親自召集時，由章程所定的代理人依法召集，仍須在同一期限內開完。理事或監事的本人出席不可用委託書代替，簽過連署也不算當天到場。本案應按 '+all+' 位在任'+role+'計算，至少 '+need+' 位本人出席。']);
  stages.push(['找不到合法代理人怎麼辦','先核對章程及代理資格；若不能依法召開，可備書面請求、回執、章程及召集紀錄向原主管機關反映，由其依法審查指定事由。連署人不要自行代發通知。']);
 }
 stages.push(['逾期指定須另核條件','依第14條，真正取得有效請求後屆期未開完，或另有連續三次不成會的事由，可備資料報原主管機關，由其決定是否指定一位'+role+'召集。不可以自己代發召集通知。']);
 return {direct:true,guarded:true,numericBoardPetition:true,category:'一般協會｜臨時'+role+'會的有效連署',title:enough?'人數已過半，確認有效收件日':signed*2===all?'正好半數不等於過半數':'有效連署未過半',summary:enough?'依你提供的在任 '+all+' 人、'+signed+' 位有效書面連署，達到至少 '+need+' 位。'+lead+'收到有效請求後15日內須開完，原則會前7日通知。':'依你提供的在任 '+all+' 人、'+signed+' 位書面連署，未達過半所需的 '+need+' 位。這份連署不能啟動15日完會期限。',steps:stages,refs:[m(9),m(11),m(13),m(14),p(29),p(31),p(32)],requestedMeetingContext:{q,group:'board',sub:supervisor?'supervisor':'director',all,signed},questionState:{focus:'cross-requested-extraordinary'}};
}
function explicitAssnBoardReceipt(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>520||!/(?:一般|普通)(?:協會|社會團體)|(?:我們|本會)(?:是)?協會|^協會(?:目前|在任|有|十|10)/.test(q))return null;
 if(/合作社|公會|工會|農會|漁會|罷免|改選|解散|理監事聯席|監事會|罷免/.test(q))return null;
 const t=q.replace(/(?:不是|不問|並非)(?:要開|在問|問|說)?(?:臨時)?會員(?:代表)?大會(?=$|[，,。；;、：:]|而?是|要的是)/g,'');
 if(/會員(?:代表)?大會|會員總會/.test(t)||!/(?:理事會|理事的會)/.test(t))return null;
 if(!/理事.{0,12}(?:書面|連署|聯名|合寫|寫信)|(?:理事長|主席).{0,14}(?:書面|連署)|書面(?:連署|請求)/.test(t)||!/(?:開完|召開完畢|多久|幾[天日]|截止|逾期|何時|哪天)/.test(t))return null;
 if(!/(?:理事長|主席)|(?:實際)?(?:已)?(?:簽收|收件|收到)|信.{0,8}收/.test(t))return null;
 const digits=x=>x==='十'?10:x==null?null:num(x);
 // A number tied to a signer role is not evidence of the total roster.
 const totalsOnly=t.replace(/(?:只有|僅有|剛好|已經?|其中|有)?(?:[0-9]{1,4}|[一二兩三四五六七八九十]{1,3})(?:個人|位|人|名|個)理事(?:共同|一起|正式|有效|已經?|書面){0,5}(?:連署|聯名|合寫|寫信|簽名|簽署|簽了)/g,'');
 const all=digits(totalsOnly.match(/(?:在任|現任|應到|全體)(\d{1,4}|[一二兩三四五六七八九十])(?:席|位|名|個)?理事|(?:(?:有|共)(\d{1,4}|[一二兩三四五六七八九十])(?:席|位|名|個)理事)|(\d{1,4}|[一二兩三四五六七八九十])(?:席|位|名|個)(?:現任|在任)?理事/)?.slice(1).find(Boolean)??t.match(/理事會[，,：:]?(\d{1,4})(?:位|席|名)有\d{1,4}(?:位|名|個)(?:寫信|連署|聯名)/)?.[1]);
 const signed=digits(t.match(/(\d{1,4}|[一二兩三四五六七八九十])(?:位|人|名|個|票)(?:理事)?(?:有|已|正式|一起|共同){0,5}(?:書面|連署|聯名|合寫|寫信|簽)/)?.[1]);
 const known=Number.isInteger(all)&&all>0&&Number.isInteger(signed)&&signed>0&&signed<=all;
 const threshold=known?Math.floor(all/2)+1:null;
 const tally=known?'在任 '+all+' 人的過半數至少 '+threshold+' 人，'+signed+' 人'+(signed>=threshold?'達':'不足')+'人數門檻；仍須核對有效書面與送達。':'先核對書面連署者超過具資格的在任理事半數。';
 const insufficient=known&&signed<threshold;
 const steps=[
  ['由理事長收件及召集','書面連署以雙掛號交寄理事長，取得回執後報主管機關備查。若召集人不能親自召集，按章程由代理人於同一期限辦完；不是代理理事出席。'],
  ['會前通知與收件期限分開','理事會原則會前7日通知會議種類、時間、地點及議程；緊急事故依法召集臨時會議且前一日送達者例外。有效連署自實際收件後十五日內開完，不從投郵日算。'],
  ['連續三次不成會或逾法定期限','主管機關可依會務輔導辦法第14條及人民團體法第32條指定一名理事召集。保留通知、簽到、流會紀錄、章程、有效連署及回執；連署人不能只憑連署自行接手。']
 ];
 if(/代理|出席分母|應到|不能.{0,4}來|代簽/.test(t))steps.push(['只算有資格的出席者','理事須親自出席，不用委託補人數。以本次依法應出席的在任理事為分母、過半數出席才成會；不能把連署者當已出席。']);
 if(/紀錄|記錄|散會|閉會|[三3]十?日.{0,7}(?:送|報)|30天/.test(t))steps.push(['理事會紀錄不是一律三十日送','寫明開會日期、出缺席情形及決議，閉會後自行留存供會員（代表）查閱；依法須核辦的決議另附文件辦理，不套會員大會閉會後30日報紀錄。']);
 return {direct:true,guarded:true,category:'一般協會｜請求臨時理事會',title:'理事會：實收有效連署後十五日內開完',summary:insufficient?tally+'不從這份連署起算。':'理事長實收有效連署後15日內要把臨時理事會開完。'+tally,steps,refs:[m(11),m(12),m(13),m(14),m(16),p(31),p(32)],requestedMeetingContext:{q,group:'board',sub:'director'},questionState:{focus:'cross-requested-extraordinary'}};
}
// Member tally for a single ordinary association request; do not mistake a
// negated alternate reporting route for an actual request served by monitors.
function exactMemberPetitionCounts(raw,last){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>320)return null;
 const follow=last?.numericMemberPetition===true&&(/^(?:同一(?:場|個|件)|還是這(?:一)?家|同樣|更正|補充)/.test(t)||/^(?:一般|普通)協會.{0,55}原先說.{0,16}(?:其實|更正).{0,15}(?:寄|回執)/.test(t))&&!/換(?:個|一|新)?題|另外|另一(?:家|個|場)|不是同一|合作社|公會/.test(t);
 const clean=t.replace(/(?:不是|不問|並非)(?:要開|開|要|在問|問)?(?:臨時)?(?:理事會|監事會)(?=[,;、。:!?]|而是|$)/g,'');
 if(/合作社|社員|公會|工會|農會|漁會|基金會|管委會|理監事聯席|解散|罷免|公開名冊|另一次|另一場|已(?:經)?(?:辦理|完成|到|在|向).{0,9}法院.{0,9}(?:法人)?登記/.test(clean))return null;
 if(follow&&/(?:是|改問|改成)(?:要開|問的是)?(?:臨時)?(?:理事會|監事會)|有沒有連署/.test(clean))return null;
 if(!follow&&(!/(?:(?:一般|普通)(?:立案)?(?:協會|社會團體)|(?:咱|我們的?)協會)/.test(clean)||!/臨時(?:召開|開)?會員大會|加開會員大會|臨時(?:的)?大會|(?:而?是|改成)(?:要開)?會員大會/.test(clean)))return null;
 const filed=/(?:只有|只是|僅)(?:在)?縣府立案|縣府立案|(?:沒有|尚未|未|不曾)(?:辦理|辦|在|向)?(?:法院)?(?:社團)?法人登記|(?:沒有|尚未|未)(?:在|向)?法院(?:辦理|辦)?(?:社團)?(?:法人)?登記/.test(clean);
 const knownFiled=filed||!!(follow&&last.filed);
 if(!knownFiled&&!follow&&!/(?:實收|簽收|收到|收件|已收|收[了到]|回執|自行|自己|指定|門檻|夠(?:不夠|嗎)|人(?:數)?夠|達到|夠不夠|可以要求)/.test(clean))return null;
 if(/(?:不確定|不知道|不清楚).{0,10}(?:登記|法人)|(?:有|已經?)(?:向|在)?法院(?:辦理?|完成)?(?:社團)?(?:法人)?登記/.test(clean.replace(/(?:沒有|尚未|不曾).{0,16}登記/g,'')))return null;
 if(!/書面|連署|聯署|聯名|合簽|合寫|共同簽|雙掛號|簽名|有簽/.test(clean)||/只(?:有|是|用)口頭|沒(?:有)?書面|尚未連署/.test(clean))return null;
 if(/(?:假設|如果|萬一|假如|假使).{0,22}(?:理事|監事|連署|名冊|收到)/.test(clean))return null;
 const c=clean.replace(/(?:沒有|無|從未|並無|未曾)(?:理事過半(?:數)?|過半(?:數)?理事|多數理事)(?:以書面)?連署(?:或(?:有)?監事會發函)?|(?:沒有|無|從未|並無|未曾)監事會發函/g,'');
 if(/監事會.{0,8}(?:發函|寫信)|(?:理事過半(?:數)?|過半(?:數)?理事|多數理事).{0,8}連署/.test(c))return null;
 const digit='([0-9零〇一二兩三四五六七八九十百千]{1,7})',unit='(?:人|位|名|個(?:人)?)';
 const turns=c.replace(/(?:不是|並非)(?:原本的|只有)?[0-9零〇一二兩三四五六七八九十百千]+(?:人|位|名|個)(?:會員|連署)?(?=[,;、。:!?]|而是|$)/g,'');
 const toNumber=s=>{if(/^\d+$/.test(s??''))return Number(s);if(!s)return null;const n={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};let a=0,b=0;for(const k of s){const d=n[k];if(d===undefined)return null;if(d>=10){a+=(b||1)*d;b=0;}else b=d;}return a+b;};
 const take=patterns=>{for(const p of patterns){const a=turns.match(new RegExp(p));if(a)return toNumber(a[1]);}return null;};
 const total=take([digit+unit+'(?:人)?的名冊','(?:名冊(?:上|共|有)?|名單上|全體(?:有表決權)?(?:會員)?|總共|會員(?:總數|共有|總共|合計))(?:有|共|是|為|仍是)?'+digit+unit+'(?!會員?(?:[^,;、。!?]{0,5})(?:連署|簽名)|(?:正式|有效|以書面|書面|連署|簽名|合簽))',digit+unit+'(?:有表決權(?:的)?|合資格(?:的)?|有資格(?:的)?|現有)?會員(?=名冊|[中內有,;、。!?]|裡有|$)',digit+unit+'有表決權','會員'+digit+unit+'(?=[,;、。!?共有]|$)'])??(follow?last.all:null);
 const signed=take(['(?:書面(?:有效)?(?:簽名|連署)|確認有效連署|有效簽名|連署(?:人數)?(?:更正(?:為)?|改成|改為|為|是)?)(?:共|為|有|是)?'+digit+unit,digit+unit+'(?:有效|具名|正式|現有|會員|以|用|為|的|一起|共同|有|已){0,6}(?:書面|連署|聯署|聯名|合簽|共同簽|簽名|合寫)',digit+unit+'(?:合格|有效)?(?:會員)?(?:有)?簽(?=[,;、。!?)])'])??(follow?last.signed:null);
 if(!Number.isInteger(total)||total<=0||!Number.isInteger(signed)||signed>total)return null;
 const received=/(?:已(?:簽收|收到|收件|送達)|有(?:簽收|回執)|回執(?:有|已)|他收到了|(?:理事長|會長)(?:已收|收了)|理事長(?:昨天|昨日|今天|今日|當天)?(?:確實|已經|已|實際){0,3}(?:簽收|收到|收件|收(?=超過|已過))|簽收逾|收件超過)/.test(turns)&&!/(?:還沒|未|不確定|未知|不知|沒有證明|沒有|沒拿到|找不到|看不到)[^,;、。!?]{0,6}(?:簽收|收到|收件|送達|回執)|(?:只有|只是|僅)(?:用)?(?:雙掛號)?(?:交寄|寄出|投郵)/.test(turns);
 const overdue=/(?:(?:逾|超過|已過|超出)(?:30|三十)(?:天|日)|(?:拖了|收到|收件|簽收|已過|滿)(?:31|三十一)(?:天|日))/.test(turns)&&!/(?:還沒|未|不到|沒有)(?:到|滿|過)?(?:30|三十)(?:日|天)/.test(turns);
 const notComplete=/(?:還沒|未|沒|不)(?:把.{0,9})?(?:召集|召開|開完|開)|(?:30|三十)(?:天|日)(?:仍|還)沒開完/.test(turns);
 const need=Math.ceil(total/5),short=signed<need;
 let summary=(knownFiled?'':'如果只有主管機關立案：')+'以最近一次審定、具資格的 '+total+' 位會員計，至少要 '+need+' 人書面連署。'+signed+' 人'+(short?'不足。':'達人數門檻。');
 summary+=short?'這一份不足額的連署不啟動30日的完會期限，不能因簽收已過30天就視為符合此事由。':
 received&&overdue&&notComplete?'若書面、資格及送達均確認、理事長實收後逾30日仍未開完，可備件請原主管機關依法審查是否指定一位理事召集。':
 received?'理事長實收有效書面連署後30日內應把臨時會員大會開完；先核對實收日期及是否已開完。':'理事長實收有效書面連署後30日內應把臨時會員大會開完，不從投郵日起算。只憑寄出不能起算，未確認實收時請先查回執或其他送達紀錄，不能判定是否超過期限。';
 const steps=[
  ['先核對名冊及有效書面','以最近一次理事會審定的名冊核對會員資格。這是會員書面連署的人數，不等於開會當天的出席或表決票。'],
  ['雙掛號回執用來證明實收','以雙掛號函知理事長，取得回執後報原主管機關備查。回執可用來證明實收日；30日不是從投郵日算，也不只是期限內寄開會通知。'],
  ['連署人不自行當召集人',short?'先依法備妥達門檻的有效書面，再按合法實收日計算；只憑原不足額的連署，不能自行在群組發正式通知，也不是縣府已指定。':'不因連署或逾期而由會員自行在群組發正式通知；由原主管機關依法審查是否指定理事。大會原則依實際會期提前15日通知，與實收後30日內開完是兩件事。只有因緊急事故召集，才適用開會前一日送達的例外。']
 ];
 const minutes=/(?:大會|閉會).{0,13}(?:紀錄|記錄)|(?:會議|大會)(?:的)?(?:紀錄|記錄)/.test(t);
 if(minutes)steps.push(['大會紀錄從實際閉會另算','日後依法開會並實際閉會後30日內報大會紀錄，不能把連署收到的日期當閉會日。']);
 if(!knownFiled){const corporateNeed=Math.ceil(total/10);steps.push(['如果已完成法院社團法人登記','另依民法第51條，具資格社員至少 '+corporateNeed+' 人（'+signed+' 人'+(signed<corporateNeed?'未達':'達到')+'人數門檻），表明會議目的及召集理由向理事請求。理事收到合法請求後一個月內仍不召集，原請求人可向法院聲請許可，獲准才可自行召集。不從交寄日起算，也不把一個月當固定30日。']);}
 return {direct:true,guarded:true,numericMemberPetition:true,category:'一般協會｜臨時會員大會書面連署',title:short?'目前的連署人數不足':'先核連署，再看實收後30日',summary,steps,refs:[m(10),m(15),p(25),p(26),p(32),...(minutes?[m(12)]:[]),...(!knownFiled?[law('民法','B0000001',51)]:[])],requestedMeetingContext:{numericMemberPetition:true,clock:true,group:'assembly',all:total,signed,filed:knownFiled},questionState:{focus:'cross-requested-extraordinary'}};
}
function explicitAssociationPetitionClock(q,last){
 const numericMembers=exactMemberPetitionCounts(q,last);if(numericMembers)return numericMembers;
 const numericBoard=exactBoardPetitionCounts(q,last);if(numericBoard)return numericBoard;
 const exactBoard=explicitAssnBoardReceipt(q);if(exactBoard)return exactBoard;
 const plain=plainAssociationMemberRequest(q);if(plain)return plain;
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const carry=last?.clock===true&&last.group==='assembly'&&/^(?:同樣這件事|補充(?:一下)?|更正|所以|那)/.test(t)&&/五分之一|連署|簽收|收件|(?:30|三十)天|發通知|開完/.test(t)&&!/換題|換個|另外|理事會|監事會|合作社|依法登記|法院|法人登記|代表大會/.test(t);
 if(!t||t.length>275||!carry&&!/一般協會|普通協會|我們協會|本會.{0,8}立案|(?:只有|只是)縣府立案/.test(t))return null;
 if(/合作社|社員|公會|工會|農會|漁會|基金會|管委會|公司|法院(?:已)?登記的|法院法人|已.{0,6}(?:辦妥|完成)(?:法院)?法人登記|裁定|罷免|解散|改選|理監事聯席/.test(t))return null;
 if(!/發通知|通知寄|通知.{0,7}(?:寄|發)|寄通知|通知.{0,6}(?:前|幾天)|開完|召開完畢|起算|從哪(?:一)?天算/.test(t)||!/連署|書面請求|寫信|聯名.{0,6}(?:寄|書面|請求)|書面具名|會員.{0,8}提議|會員具名|具名提議|共同具名|五分之一/.test(t))return null;
 const board=/不是(?:臨時)?會員(?:代表)?大會.{0,9}(?:是|要開|改成)(?:臨時)?理事會|(?:是|指的是)(?:一般|普通)?協會理事會.{0,10}不是會員大會|(?:普通|一般)協會(?:的)?(?:臨時)?理事會|(?:不是問|不問|不是)(?:臨時)?會員(?:代表)?大會[，,、；;。](?:而?是|改問)(?:臨時)?理事會/.test(t);
 const members=(!board&&/會員(?:代表)?大會|臨時大會/.test(t))||carry;
 if(!board&&!members||board&&/監事會|聯席/.test(t))return null;
 if(board&&!/(?:15|十五)(?:日|天)|收件|收到|過半|逾期|簽收/.test(t))return null;
 if(members&&!/(?:30|三十)(?:日|天)|收件|收到|逾期|簽收|一個月|1個月/.test(t))return null;
 const int=(pattern)=>{const hit=t.match(pattern),s=hit?.[1]??hit?.[2];return s==='十'?10:s==null?null:num(s);};
 const rawAll=board?int(/(\d{1,5}|[一二兩三四五六七八九十])(?:位|名|個)理事(?=[中有裡僅只,;、]|$)/)??int(/(?:全體(?:理事)?|理事(?:總數|總共|共有))(\d{1,5}|[一二兩三四五六七八九十])(?:位|名|個|人)(?:理事)?/):int(/(\d{1,6})(?:位|名|個|人)?(?:有表決權的)?會員(?=[中有裡內])|(?:全部|一共|總會員)(\d{1,6})/);
 const rawSigned=int(/(\d{1,6}|[一二兩三四五六七八九十])(?:位|名|個|人)(?:理事|會員)?(?:有|都|已|僅|只|正式|具名){0,6}(?:寫信|提議|連署|聯名|共同具名|書面|簽字|簽名|簽)/);
 const correctedHeadcount=carry?int(/(?:總數|總人數|會員(?:有權)?總數)(?:不是\d+[,，、]?)?(?:是|改成|改為)(\d{1,6})(?:人|位|名)/):null;
 const all=carry?(correctedHeadcount??last.all):rawAll, signed=rawSigned??(carry?last.signed:null);
 if(carry&&/(?:總數|總人數|會員(?:有權)?總數|不是\d{1,6}|改(?:成|為)\d{1,6})/.test(t)&&correctedHeadcount===null)return null;
 if(all!==null&&signed!==null&&(all<1||signed<0||signed>all))return null;
 const sane=Number.isInteger(all)&&Number.isInteger(signed)&&all>0&&signed>=0&&signed<=all;
 const need=sane?(board?Math.floor(all/2)+1:Math.ceil(all/5)):null,short=sane&&signed<need;
 if(!sane&&board&&!/過半|書面連署/.test(t))return null;
 const tally=sane?'若有權人數為 '+all+' 人，至少 '+need+' 人；'+signed+' 人'+(short?'不足':'達人數門檻')+'。':'先核對具資格人數與書面連署。';
 const filed=(carry&&last.filed)||/(?:只有|只是|僅有)縣府立案|沒有(?:在)?法院(?:的)?(?:法人)?登記|尚未(?:辦)?法院(?:法人)?登記|(?:還沒|沒|未|尚未)登記法人|(?:只|僅)立案(?:但)?(?:沒|未)登記法人/.test(t);
 const received=board?'理事長收到符合過半數的書面連署後15日內要把臨時理事會開完，不是只發通知。':'理事長收到符合條件的書面請求後30日內要把臨時會員大會開完，不是只發通知。';
 const summary=short?tally+'未達門檻，不從這份連署開始算召集期限，也不能自行發通知。':(board||filed?'':'若你們只是主管機關立案，')+received+' '+tally;
 const steps=[
  ['先留書面與送達證明',(board?'理事須過半書面連署。':'會員（代表）須五分之一以上書面連署。')+'用雙掛號寄理事長，留實際收到日期與回執，並報原主管機關備查。'],
  ['收件期限和會前通知另算',received+(board?'開會通知原則是會前7日。':'大會通知原則是會前15日，並報請主管機關派員列席。')+'不要把會前通知天數當成收件後法定完成時限；緊急例外另依適用規定。'],
  ['不能直接另發正式召集通知','如果合法連署屆期仍未依法召集，先備齊書面與送達證明洽原主管機關，由主管機關依人民團體法第32條核對是否依法指定理事召集。不以連署本身當作召集權。']
 ];
 if(!board&&/連署.{0,12}(?:出席|表決|投票)|(?:出席|表決|投票).{0,10}連署/.test(t))steps.push(['連署只是請求召集','連署不是出席、委託書或表決票。開會當天另依實際出席等資料計算。']);
 if(short&&/補.{0,6}(?:簽|連署)|只寄通知/.test(t))steps.push(['先補足有效連署','備妥達門檻並符合程序的正式書面請求，留好實際送達及簽收證明；不能從原本不足額的收件日推定期限。合法收件後要在期限內開完，不能只寄通知。']);
 if(!board&&!filed)steps.push(['已辦法院法人登記要另分','如果已完成法院法人登記，會員請求召集另涉及民法第51條的一個月與聲請法院許可；不要直接用一般行政立案的30日處理。']);
 return {direct:true,category:'會務｜書面請求與會期',title:board?'臨時理事會的15日是開完，不是寄通知':'臨時會員大會的30日是開完，不是寄通知',summary,steps,refs:board?[m(11),m(13),m(14),p(32)]:[p(25),p(26),p(32),m(15),...(!filed?[law('民法','B0000001',51)]:[])],requestedMeetingContext:{clock:true,group:board?'board':'assembly',all,signed,filed},questionState:{focus:'cross-requested-extraordinary'}};
}
function qualifiedAssemblyReceipt(input,prior){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'')
  .replace(/(?:不是|並非|不問)(?:在問|要問)?(?:臨時)?(?:理事會|監事會)(?:喔|啦)?(?=[,;、。!?]|而是|$)/g,'');
 const selected=t.match(/^櫃檯補充大會收件:(filed|court)$/)?.[1];
 if(!t||t.length>355||(selected&&prior?.kind!=='member-receipt-scope'))return null;
 const follow=!selected&&prior?.kind==='member-receipt-scope'&&/^(?:更正|補充|同一)/.test(t)&&!/另案|(?:另外|另行|再)?改問|另問|換(?:一|個)?題|另一個協會|臨時理事會|臨時監事會|另一場/.test(t);
 const unsure=!selected&&/(?:不確定|不知道|不清楚|尚不知|沒說).{0,10}(?:法院|法人登記)|是否.{0,3}有(?:到|向)法院/.test(t);
 const explicitFiled=selected==='filed'||!selected&&!unsure&&/(?:只(?:有|在|向)?|僅(?:有|在|向)?)(?:屏東)?(?:縣府|主管機關|內政部)立案|(?:不是|並非|非)(?:法院(?:登記)?(?:的)?(?:社團)?法人|法院社團法人)|非社團法人(?:的)?協會|(?:未|沒|尚未)(?:辦理?|完成)?法人登記|(?:未|沒有|尚未|沒|無)(?:到|去|在|向|辦理?|完成){0,3}法院(?:法人|社團法人)?登記/.test(t)&&!/(?:不是|並非)只有縣府立案/.test(t);
 if(!selected&&!explicitFiled&&!unsure&&!(follow&&prior.filed))return null;
 if(!selected&&!follow&&((!explicitFiled&&!/協會|社會團體/.test(t))||!/臨時會員(?:代表)?大會|臨時大會|會員(?:代表)?大會.{0,14}(?:收件|收到)|書面.{0,15}開會員大會|親簽.{0,16}開會員大會|會員大會.{0,10}(?:逾期|已過|還能|嗎)|(?:已|還能|能否)要求.{0,8}開會員大會/.test(t)||!/連署|聯署|聯名|交書面|寫信.{0,8}(?:請求|請開|要求)|書面.{0,12}(?:請求|要求|交|開)|(?:個|位|人)(?:親簽|簽[,;、。!?])/.test(t)||!(/雙掛號|簽收|收件|收到|已收|回執|實收/.test(t)||/逾期|超過期限/.test(t))))return null;
 if(!selected&&/合作社|信合社|公會|工會|基金會|農會|漁會|財團法人|管委會|(?:監事會|理事會)[^,;。!?]{0,9}(?:函請|發函|書面連署|聯席)|(?:另場|另開|另一場|同日).{0,10}(?:理事會|監事會)|口頭連署|不是書面|沒有書面|(?:確已|已經|已|確定有)(?:到|在|向)?法院(?:辦好|辦理|完成)?(?:社團法人|法人)?登記/.test(t))return null;
 if(!selected&&/分開|兩個會|各自|另(?:一|個)場/.test(t)&&/理事會|監事會/.test(t)&&/會員(?:代表)?大會/.test(t))return null;
 const n='([0-9零〇一二兩三四五六七八九十百千]{1,7})', h='(?:位|名|人|個(?:人)?)';
 const signSuffix='(?:正式|有效|合格|合法|會員|已|都|有|具名|以){0,5}(?:書面(?:正式)?(?:請求|連署|要求)|連署|聯署|聯名|親簽|簽名|寫信請開)';
 const parse=x=>{if(/^\d+$/.test(x))return Number(x);if(!x)return null;const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},u={十:10,百:100,千:1000};let num=0,a=0;if(!/[十百千]/.test(x))return Number([...x].map(c=>d[c]).join(''));for(const c of x){if(c in u){num+=(a||1)*u[c];a=0;}else a=d[c];}return num+a;};
 const one=(s,ps)=>{const ns=new Set(ps.flatMap(p=>[...s.matchAll(new RegExp(p,'g'))].map(m=>parse(m[1]))));return ns.size===1?[...ns][0]:null;};
 const fact=t.replace(/(第)?([0-9零〇一二兩三四五六七八九十百千]{1,7})\/([0-9零〇一二兩三四五六七八九十百千]{1,7})(?=(?:位|名|人)?(?:正確|有效)?(?:會員)?(?:以)?書面(?:請求|連署))/g,(_,ordinal,sign,all)=>ordinal||!/^\d+$/.test(all)||Number(all)<=31?(ordinal||'')+sign+'/'+all:'會員'+all+'人,'+sign+'人')
  .replace(/(?:不是|並非)(?:今天)?第[0-9零〇一二兩三四五六七八九十百千]+(?:日|天)(?=[,;、。!?]|而是|$)/g,'').replace(/(?:不是|並非)(?:只有|原來的)?[0-9零〇一二兩三四五六七八九十百千]+(?:人|位|名|個)(?:會員|連署)?(?=[,;、。!?]|而是|$)/g,'');
 const all=selected?prior.all:one(fact,[n+h+'(?:核定|有資格(?:的)?|合格|正式|有效|全體|應出席|一般協會|一般社會團體|名冊上的合格)?(?:會員|名冊)(?=[,;、。!?]|裡|中|內|有|只|才|$)', '(?:核定會員|會員總數|名冊|會員|應到)(?:有|共|是|為)?'+n+h+'(?!有效|書面|連署|簽|人連署|人簽)(?=[,;、。!?]|有|$)',n+h+'(?:當中|中|裡)(?=(?:才|只|只有|僅|已有)?'+n.slice(1,-1)+h+'(?:已|有)?(?:交|提出)?書面)',
  '(?:會員(?:有)?|(?:我們)?協會(?:有)?)'+n+h+'(?:正式會員|有效會員)?(?:中|裡|內)?(?:只有|只|才|僅|有|其中)?(?='+n.slice(1,-1)+h+signSuffix+')',
  '(?:正式會員|有效會員|會員)(?:總共|一共|共有|有)?'+n+h+'(?=[,;、。](?:其中|當中|只有|僅有)?'+n.slice(1,-1)+h+signSuffix+')', '(?:臨時會員(?:代表)?大會)[,;、。]'+n+h+'(?='+n.slice(1,-1)+h+'(?:已|有)?(?:書面|連署|親簽))'])??(follow?prior.all:null);
 const signed=selected?prior.signed:one(fact,[n+h+'(?:當事人|會員|有效|合格|合法|具名|依法|書面|以書面|都|有|正式|已經|已|共同|一起){0,6}(?:連署|聯署|聯名|簽名|親簽|書面(?:正式)?(?:請求|要求)|正式書面請求|寫信請開|交書面|簽(?=[,;、。!?]|$))','(?:連署共|書面連署有|連署人數為)'+n+h])??(follow?prior.signed:null);
 if(!Number.isInteger(all)||!Number.isInteger(signed)||all<1||signed>all){
  if(!selected&&unsure&&/幾天|逾期|期限|拖過/.test(t))return {direct:true,guarded:true,category:'會務｜臨時大會連署',title:'先確認登記別和書面簽收',summary:'現在不能認定已逾期。請先確認是否已向法院登記為社團法人、具資格會員與書面連署各幾人，以及召集人實際簽收日。資料未核對前，不能以連署自行發正式開會通知。',refs:[m(15),law('民法','B0000001',51)],questionState:{focus:'compound',domain:'assembly-procedure-remedy'}};
  return null;
 }
 const unsureReceipt=selected?prior.unsureReceipt:/(?:還沒|還未|未|不確定|不清楚|不知道|尚無|還無法|無法|沒有|沒).{0,9}(?:證明|看見|拿到|收到|收件|簽收|送達|回執|實收)|只是寄出|僅寄出|(?:是|由|交給)(?:秘書|總幹事|其他人|門衛|家人)(?:代)?(?:簽收|收件|收到)/.test(fact);
 const beyond=selected?prior.beyond:!unsureReceipt&&/(?:實收|收件|收到|簽收)(?:已經|已)?(?:逾|超過|超出)(?:三十|30)(?:日|天)/.test(fact);
 const dayPatterns=['(?:已|確實|重新)(?:重新)?送達(?:理事長|會長)(?:已|了|滿|過)?'+n+'(?:日|天)','(?:實收|簽收|收件|收到|已收)(?:過|滿|經過|將滿)?'+n+'(?:日|天)','(?:簽收|收件|收到|已收|實收)(?:後)?[,、;。]?(?:才|已經|已|今天|今日|剛|剛好|只有){0,3}第'+n+'(?:日|天)',...(follow?['(?:只有|改成|改為|是|才|已|今天|今日){0,3}第'+n+'(?:日|天)']:[])];
 const days=selected?prior.days:unsureReceipt?null:one(fact,[...dayPatterns,'(?:實際|確實|確定|正式|有|已經|已|剛|逾|超過|收件)?(?:簽收|收件|收到了|已收|收到|實收)(?:已經|已|已有|已逾|超過|滿|了|已有|確實){0,3}'+n+'(?:日|天)(?!前寄)',n+'(?:日|天)前(?:理事長|會長)?(?:已|確實|才)?(?:簽收|收到|收件)','(?:理事長|會長|主席)(?:已|確實|實際){0,3}(?:收到了|簽收|收到)[,，]'+n+'(?:日|天)(?:了|仍|還)'])??(follow&&!/第|簽收|收件|收到|實收|又過|\d+[日天]/.test(fact)?prior.days:null);
 const notComplete=selected?prior.notComplete:/(?:還沒|一直沒|至今沒|一直未|仍未|還未|尚未|沒有|未|沒)(?:能|把|依法|真正|在期限內)?(?:開完|開(?:臨時|會員)?|召開|召集)|還不開/.test(fact);
 if(!selected&&!unsure&&!unsureReceipt&&days===null&&!beyond&&!/逾期|超過期限/.test(t))return null;
 const limit=selected==='court'?Math.ceil(all/10):Math.ceil(all/5);
 const counted='依最近一次審定名冊，題述有資格會員 '+all+' 人，書面連署 '+signed+' 人。';
 const title='臨時會員大會：簽收才開始算';
 const m12=/(?:會議|大會)(?:的)?紀錄|閉會後|(?:大會|閉會).{0,14}(?:紀錄|記錄)/.test(t);
 if(unsure)return {direct:true,guarded:true,category:'會務｜臨時大會連署',title,summary:counted+' 目前不知有沒有法院法人登記，不能先套其中一套程序；也不能從寄信日推定已送達。先核對登記身分與收件回執，不必重報人數。',steps:[['先保留原書面及送達證據','目前尚不能證明逾期，也不能以連署自己發正式召集通知。']],refs:[m(15),law('民法','B0000001',51)],receiptScope:{kind:'member-receipt-scope',all,signed,days,unsureReceipt,notComplete,beyond},
 choiceHeading:'這個協會是否已向法院登記為社團法人？',choices:[{label:'只有立案，沒有法院法人登記',question:'櫃檯補充大會收件:filed'},{label:'已向法院登記為社團法人',question:'櫃檯補充大會收件:court'}],questionState:{focus:'compound'}};
 if(selected==='court')return {direct:true,guarded:true,category:'社團法人｜臨時總會連署',title:'法人要看實收滿一個月及法院許可',summary:counted+' 全體十分之一至少 '+limit+' 人。'+(signed<limit?'這份人數不足。':'依題述已達人數門檻。')+' 另核書面載明目的、理由與實際送達；理事收到後一個月內不召集，才由原請求社員向法院聲請許可，獲准才能自己召集。無簽收日期不判定屆期，也不把一個月當成固定 30 日。',steps:[],refs:[law('民法','B0000001',51)],questionState:{focus:'compound'}};
 const summary=counted+' 至少 '+limit+' 人，'+(signed<limit?'這份書面連署人數不足，不能從這次請求起算。':unsureReceipt?'人數達標，但只知道寄出或還沒證明實收，不能判定30日已過。':beyond?'人數達標，按你所述實收後已超過30日。'+(notComplete?'大會仍未開完，可請原主管機關核實並決定是否指定一位理事召集。':'若大會尚未開完，可請原主管機關核實並決定是否指定一位理事召集。'):days!==null&&days>30&&notComplete?'人數達標；依你說的實收已 '+days+' 日、仍未開完，已超過實收後30日。可請原主管機關核實並決定是否指定一位理事召集。':days!==null&&days>30?'人數達標且實收後已 '+days+' 日。若臨時大會仍未依法開完，可請原主管機關核實並決定是否指定一位理事召集。':days!==null&&days<=30?'人數達標；依你說實收 '+days+' 日，現在不能認定已超過30日。期限內要開完，不是只發通知。':'人數達標；先確認實收日期和是否已依法開完，再判斷30日是否經過。')+' 會員不能只憑連署自己召集。';
 const steps=[['用回執核對實收日','書面連署以雙掛號送理事長，取得掛號回執後，連同書面送原主管機關備查。只有寄件收據不代表理事長已收；民眾不自行發正式召集通知。']];
 if(/決算/.test(t)&&/(?:尚未|還沒|未|沒)(?:被|經)?(?:大會)?通過|決算(?:尚未|還沒|未|沒)通過/.test(t))steps.push(['決算與召集另算','即使已超過召集期限，尚未經會員（代表）大會通過的決算，不能作為已通過的決算送主管機關備查。決算先由監事會審核，再提大會。']);
 const privacy=/連署|聯署|簽名|名冊/.test(t)&&/聯絡方式|電話|地址|手機|簽名|名冊/.test(t)&&/公開|發到.{0,5}群|群組|貼到|公告/.test(t);
 if(privacy)steps.push(['連署原件及個資不要公開','簽名、電話、地址等資料不能只因連署就整份貼到公開群組。請留在合法受理及核對所必要的範圍，只在確有權限及必要時提供；對外說明可用不含個人資料的數字與進度。']);
 if(/連署.{0,14}(?:當|視為|算作|代替).{0,8}(?:表決|投票)|(?:表決|投票).{0,12}(?:當|視為|等同).{0,8}連署/.test(t))steps.push(['書面召集請求不是表決','連署只是請求召開臨時大會，不是大會當日的出席、委託書或表決票。']);
 if(m12)steps.push(['大會紀錄是另一個30日','日後依法召開並實際閉會時，大會紀錄從該次閉會後起算30日內報原主管機關備查，不從本次連署寄送或簽收之日算。']);
 return {direct:true,guarded:true,category:'一般協會｜連署簽收與逾期',title,summary,steps,refs:[m(15),p(25),p(32),...(m12?[m(12)]:[]),...(steps.some(s=>s[0]==='決算與召集另算')?[law('社會團體財務處理辦法','D0050097',11)]:[]),...(privacy?[law('個人資料保護法','I0050021',5),law('個人資料保護法','I0050021',20)]:[])],receiptScope:{kind:'member-receipt-scope',all,signed,days,unsureReceipt,notComplete,beyond,filed:true},questionState:{focus:'compound'}};
}


function coopConvenerScope(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>310)return null;
 const credit=/信用合作社|信合社/;
 const mentionsBoth=/比較|分別|兩種|各自|[甲乙].{0,40}[乙甲]/.test(raw);
 if(mentionsBoth)return null;
 const t=raw.replace(/(?:不是|並非)(?:在問|要問)?(?:普通|一般)?(?:信用合作社|信合社|合作社)(?=[,.;、。；！？!?]|也|而|但|$)/g,'');
 if(credit.test(t)&&/(?:社員(?:代表)?大會|臨時大會|開會|召集|董事會.{0,12}(?:沒|不|無)動靜)/.test(t)&&/(?:連署|聯名|請求|書面|自行|自己開|四分之一|窗口)/.test(t)&&!/存款|貸款|匯款|利率|改選|罷免/.test(t)){
  return {direct:true,guarded:true,category:'信用合作社｜先確認金融監理規則',title:'信用合作社的召集請求：先核適用規則與監理窗口',
   summary:'你說的是信用合作社，不要直接用普通合作社的四分之一和十日，就認定可以自行開會。先向該信用合作社的金融監理主管機關確認這場是社員大會或社員代表大會，以及適用的章程與召集程序。',
   steps:[['找對主管機關','依信用合作社法第3條，中央是金管會，地方是所在地直轄市或縣市政府；在屏東可先洽屏東縣政府的金融監理承辦窗口。這不是普通合作社的社會處一般業務分流。'],
   ['把已知資料帶去核對','請保留已簽文件、送達證明及名冊依據。是否適用其他法律的補充規定，須先對照信用合作社法與所涉會議的章程；尚不具備資料時先不要自行發正式召集通知。']],
   refs:[{title:'信用合作社法第3條',source:'https://law.fsc.gov.tw/LawContent.aspx?id=FL006436'},c('2-1')],requestedMeetingContext:null,numericMemberPetition:true};
 }
 const notSupervisor=/(?:不是|並非)(?:由|要由)?監事(?:會)?(?:要|自行|自己)?(?:召集|開會|開社員大會)/.test(raw);
 if(notSupervisor||credit.test(t)||!/(?:普通|一般|這間|我們(?:這個)?)(?:的)?合作社/.test(t)||!/社員(?:代表)?大會|臨時大會/.test(t)||
    !/監事(?:會)?.{0,24}(?:監查|查帳|翻帳|看帳)|(?:監查|查帳|翻帳|看帳).{0,10}監事/.test(t)||!/召集|開(?:一次|一場|社員)?(?:臨時|大會|會)|找社員來開/.test(t)||
    /改選|罷免|解散|選票|信用合作社|選舉|會議紀錄/.test(t))return null;
 return {direct:true,guarded:true,category:'普通合作社｜監事召集臨時社員大會',title:'監事因執行監查有必要，可以召集',
  summary:'可以。監事為執行監查職務認為有必要時，可以召集臨時社員大會。不必先湊四分之一社員簽名，也不是等理事會十日後才可召集。',
  steps:[['書面通知，不只口頭轉達','仍應在會議七日前，以書面寫清召集事由及提議事項，通知社員。把監查原因及通知紀錄保留下來。'],['與社員聯名分清楚','四分之一社員書面請求、理事會十日內未發召集通知的規則，是社員請求的另一條程序，不是監事依法召集的前提。']],
  refs:[c(39),c(46),c(47)],requestedMeetingContext:null,numericMemberPetition:true};
}
function earlyMemberPetitionClock(q,last){
 const registered=registeredMemberMeeting(q,last);if(registered)return {...registered,numericMemberPetition:true};
 const scope=coopConvenerScope(q);if(scope)return scope;
 const coop=coopSpecialPetition(String(q??'').normalize('NFKC').replace(/\s/g,''),last);
 return coop?{...coop,numericMemberPetition:true}:explicitAssociationPetitionClock(q,last);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,earlyMemberPetitionClock,explicitAssociationPetitionClock,plainAssociationMemberRequest,exactBoardPetitionCounts,qualifiedAssemblyReceipt,registeredMemberMeeting};return;}
root.verifiedQualifiedAssemblyReceipt=qualifiedAssemblyReceipt;
root.verifiedRequestedMeeting=route;
root.verifiedAssociationPetitionClock=earlyMemberPetitionClock;
})(typeof window!=='undefined'?window:globalThis);
