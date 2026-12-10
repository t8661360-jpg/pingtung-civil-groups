(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const act=n=>ref('個人資料保護法','I0050021',n), rule=n=>ref('合作及人民團體類個資安全維護管理辦法','D0020085',n);
const old12={title:'個資法第12條：已施行條文與修正對照',source:'https://www.pdpc.gov.tw/News_Html/100/'};
const tags={yes:'已經外流／誤寄',no:'尚未送出／仍在規劃'};
const mailChoices={
 '未獲授權的人看得到個人信箱':'emails-visible',
 '確認僅有權限者能看到信箱':'emails-hidden'
};
// Separate the number affected by this event from routine holdings and people.
function incidentScopeStillOpen(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/(?<=\d)[,，](?=\d{3}(?!\d))/g,'');
 return raw.split(/[,，。;；!！?？]/).some(p=>
  /(?:轉寄|轉傳|外流|外洩|外傳|影響|涉及|曝光)(?:的)?(?:範圍|總數|筆數|規模|多少筆).{0,6}(?:還在查|仍在查|還沒查清|尚未查清|未查明|未確認|不確定|不清楚|還沒清點)/.test(p)||
  /(?:目前|現階段|暫時|到目前為止)(?:只|僅)(?:先)?(?:確定|確認|點到|查到|清出)(?:有|了)?(?:[0-9]{1,7}|九百九十九|八百|六百)筆/.test(p)||
  /(?:還有|其餘|剩下|後面).{0,8}(?:多少筆|筆數|範圍).{0,10}(?:不清楚|不確定|還在查|還沒查清|未清點)/.test(p)
 );
}
function incidentRecordThreshold(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/(?<=\d)[,，](?=\d{3}(?!\d))/g,'');
 const parts=raw.split(/[,，。;；!！?？]/);
 const n='(?:[0-9]{1,7}|一千(?:[二兩五]百)?|八百|九百九十九|六百)';
 const number=x=>({'一千':1000,'一千二百':1200,'一千兩百':1200,'一千五百':1500,'八百':800,'六百':600,'九百九十九':999}[x]??Number(x));
 const findings=[];let unknown=false;
 for(const p of parts){
  if(!p||!new RegExp(n+'(?:筆|人)').test(p)&&!/還在清點|還沒清點|筆數(?:未確定|不確定)|沒有確認筆數/.test(p))continue;
  const t=p.replace(new RegExp('(?:平常|平時|原本|全會|全社|系統|總名冊)(?:保有|總共|存有|保存|原有|合計|有|存著|的資料){0,4}'+n+'筆','g'),'').replace(new RegExp('(?:會|社)員(?:資料)?(?:一共|共有|只有|總共|全部)(?:有)?'+n+'筆','g'),'');
  if(/還在清點|還沒清點|筆數(?:未確定|不確定)|沒有確認筆數|不確定|不知道|大約|(?:約|估|大概|可能|暫估)(?:有|共|計)?(?:[0-9一八六九])|(?:筆還是|是筆不是)人|(?:筆或|筆還是)人|\d(?:至|到|～|~|–|-)\d/.test(t)){unknown=true;continue;}
  for(const m of t.matchAll(new RegExp('(?:不到|未滿|未達|低於|少於|少過|至少|多於|超過|不超過|最多|不是|並非)?('+n+')筆(?:以上|以下)?','g'))){
   const a=number(m[1]),sign=m[0].slice(0,m[0].indexOf(m[1]));
   if(/不是|並非/.test(sign))continue;
   if(/(?:以下)$/.test(m[0])||/不超過|最多/.test(sign)){unknown=true;continue;}
   if(/不到|未滿|未達|低於|少於|少過/.test(sign)){if(a<=1000)findings.push({tier:'below',count:null});else unknown=true;continue;}
   if(/至少|多於|超過/.test(sign)||/以上$/.test(m[0])){if(a>=1000)findings.push({tier:'over',count:null});else unknown=true;continue;}
   findings.push({tier:a>=1000?'over':'below',count:a});
  }
 }
 if(unknown||new Set(findings.map(x=>x.tier+'|'+x.count)).size!==1)return {tier:'unknown',count:null};
 return findings[0].tier==='below'&&incidentScopeStillOpen(raw)?{tier:'unknown',count:null}:findings[0];
}
function reportingThresholdLine(state){
 const n=state.count===null?'':String(state.count).replace(/\B(?=(\d{3})+(?!\d))/g,',');
 if(state.tier==='over')return (n?'這次確認 '+n+' 筆，已達門檻。':'這次確認至少達 1,000 筆，已達門檻。')+'若適用內政部這項安維辦法，自發現後 72 小時內書面通報主管機關。';
 if(state.tier==='below')return (n?'這次確認 '+n+' 筆':'這次確認不到 1,000 筆')+'，未達這項安維辦法第 8 條的書面通報門檻。';
 return '';
}
function noticeDelivery(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>425||/信用合作社|銀行客服|帳號被盜|測試郵件設定|登入失敗/.test(t))return null;
 const picked=mailChoices[t];
 if(picked&&prior?.mode!=='notice-mail-check')return null;
 const f=t.match(/(?:^|[,，。;；])(?:更正(?:一下)?|我說錯了|剛才講錯)(?:[:,，： ]+)?(.+)/)?.[1]||t;
 const noFuture=!/(?:若|如果|假如|假設|萬一|想先).{0,11}(?:交給|給|傳|寄|露出|發給)/.test(f);
 const photo=/通知(?:的)?(?:照片|截圖|圖檔|相片)|(?:照片|截圖|圖檔|圖片).{0,6}(?:有|附|看得到|列出).{0,8}(?:電話|手機)|(?:通知|公告).{0,8}(?:照片|圖檔|截圖)/.test(f)&&/(?:附了|附有|有|含|列有|看得到|露出)[^,。！？;、]{0,9}(?:全員|會員|社員)?(?:電話|手機|聯絡資料)/.test(f);
 const sent=noFuture&&/(?:確定|已(?:經)?|誤|不小心|真的).{0,6}(?:交|發|傳|寄|給|轉)(?:給|予|到|至)?[^,。！？;、]{0,7}(?:非會員|外部|陌生人|外人|未授權)|被(?:非會員|外部|外人|陌生人).{0,6}(?:拿到|收到了|看到)/.test(f)&&!/還沒.{0,5}(?:交|送|傳|寄|發)給|(?:尚未|並未|沒有|沒).{0,4}(?:交|傳|寄|發)給(?:非會員|外人|外部)/.test(f);
 const mail=(/信箱|電郵|電子郵件|電郵地址|電子信箱|email/i.test(f)||prior?.mode==='notice-mail-check'&&/^(?:那|補充|更正|確認)/.test(t))&&/副本|收件(?:人|欄)|群寄|群發|密件|(?:^|[^a-z])(?:cc|bcc)(?:[^a-z]|$)/i.test(f);
 const meetingDoc=/通知|簽到表|名冊|日期(?:和|跟|與|、)?地點|會議/.test(f)||prior?.mode==='notice-mail-check'&&/^(?:那|補充|更正|確認)/.test(t);
 const stale=/還沒(?:有)?(?:寄出|發送|傳出)|(?:尚未|未)(?:寄出|發送)|(?:只是|仍是)郵件草稿/.test(f)&&!/(?:已|確定)(?:經)?(?:寄|發|傳)/.test(f);
 const hides=/(?:全部|所有人|全都|都)(?:放|用|在|列|填)(?:在)?(?:密件副本|BCC)|(?:只有|僅)有權限者可見|確認未(?:露出|外傳)|沒有讓不該看的人看到/i.test(f);
 const clearExposure=/(?:確定|確認|查到|已經)(?:有|讓|可以)?[^,。！？;、]{0,10}(?:能看|可以看|看得到|看到|露出|可見|列出)|(?:副本|收件欄).{0,12}(?:列出|露出|展示)(?:了)?(?:全部|全體|每個人)|外人.{0,5}(?:確定看|已看到)/.test(f)&&!/可能|不確定|還在查|搞不清楚|查不到/.test(f);
 const mode=photo&&sent?'photo-sent':picked||(mail&&meetingDoc?(stale?'mail-draft':hides?'emails-hidden':clearExposure?'emails-visible':'notice-mail-check'):null);
 if(!mode)return null;
 const names={ 'photo-sent':'含會員電話的通知照片已給外人，先停止轉傳','notice-mail-check':'先查收件人與副本欄，不把信箱問題當成名冊外流','emails-visible':'其他收件人能看見信箱，先停止轉傳、查明影響','emails-hidden':'確認信箱沒給未授權者，不先當成個資外洩','mail-draft':'還沒寄出，先把收件人改用密件或個別寄送'};
 const text={ 'photo-sent':'先處理已交給非會員、含個人電話的照片；即使未寄出完整名冊，照片中的個資也要單獨處理。能撤的分享先撤，請誤收者不要再轉，並查誰收到、哪些電話可見。','notice-mail-check':'先看原寄件的收件人（To）、副本（Cc）、附件和連結。空白表或只有日期地點的通知，不等於寄出名冊；但若副本欄露出可識別個人的信箱，應另外查誰能見、是否有權見。','emails-visible':'把確認可見的信箱和未傳的名冊分開。請勿再轉寄或群回原信；先核地址能否識別人、可見對象是否有權，再依法處理。','emails-hidden':'如果從寄出起就沒有讓未授權者看到可識別的信箱，附件與連結亦無個資外傳，不能光憑群寄就認定名冊外洩。','mail-draft':'郵件還沒寄，不當成既成外洩。先核對收件對象、附件、連結權限及寄送欄位；寄給多人可採密件副本（Bcc）或個別寄送。'};
 const steps=[
  ...(mode==='photo-sent'?[['保留紀錄，先別再傳原照片','記錄何時交付、收件範圍及實際可見欄位，限制原證據的存取。要更正會期，另發無電話的正確通知。']]:[['更正通知與寄件紀錄分開','重發只載必要日期、地點及議程；用密件副本（Bcc）或個別寄送，不在群組貼原信和地址。保留限制存取的寄件及權限紀錄。密件副本只能保護新寄件，不會收回原信。']]),
  ['通知當事人與機關通報不是一回事','確認違反個資法並造成個資遭受侵害時，依現行第 12 條查明後通知實際受影響的當事人；是否另向機關通報，依團體類型和適用的安全維護規定判斷。不要一律通知全體會員，也不要因為只有地址就不查。']
 ];
 return {direct:true,category:'個資｜通知照片與郵件收件欄',title:names[mode],summary:text[mode],steps,refs:[act(2),act(5),old12,rule(8)],dataIncidentContext:{mode,ask:false,q:t},noticeChoiceDisplay:picked?t:null,questionState:{focus:'cross-notice-delivery-privacy'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(mode==='notice-mail-check'?{choiceHeading:'查看原信後，目前能確認哪一種？',choices:Object.keys(mailChoices).map(k=>({label:k,question:k}))}:{})};
}
function vendorExit(raw){
 const t=raw.replace(/(?:不是|並非)(?:普通|一般|社區)?(?:協會|合作社|社會團體)(?=[,，。;；、]|$)/g,'');
 if(!/協會|合作社|社會團體/.test(t)||/信用合作社|信合社|商業同業公會|醫院|銀行/.test(t))return null;
 if(!/委外|受託|外包|舊廠商|原廠商|前廠商|客服廠商|廠商.{0,12}(?:還保有|還留|已結束)/.test(t)||!/個資|人名|姓名|電話|名冊|名簿|社員名單|會員資料/.test(t))return null;
 const ended=/(?:合約|契約|前約|委託).{0,7}(?:終止|期滿|到期|結束|解除)|(?:換掉|更換|改用).{0,9}(?:廠商|委外)/.test(t);
 const planned=/(?:還|目前|仍|原本)?只是.{0,5}(?:想|規劃|提議|準備)|尚未(?:傳|寄|上傳|分享)/.test(t);
 const noProof=/無(?:法證實|可靠)?外流證據|無外洩證據|沒有(?:證據|資料).{0,7}(?:外流|外洩)|尚未確認外(?:流|洩)|暫無外(?:洩|流)證據|還不知道.{0,7}(?:外流|外洩)/.test(t);
 const facts=t.split(/[,，。;；！？]/).filter(x=>!/(?:是否|是不是|算不算|算已|如果|假如|尚未確認|未確認|沒有證據).{0,12}(?:誤寄|外洩|外流|收到)|(?:外洩|外流)(?:了)?嗎$/.test(x)).join('，');
 const sent=/(?:名冊|名簿|資料).{0,9}(?:已確認|確認|確定|實際|誤)(?:寄到|寄給|送給|傳給|傳到|寄|送|傳).{0,8}(?:不相干|無關|未授權|非會員|外人)|(?:確定|確實|確認|已經|實際)(?:曾|有|被)?(?:誤寄|外流|外洩)|(?:外人|未授權者).{0,5}(?:已|確認)(?:能開|取得|收到|下載)/.test(facts);
 if(sent&&(ended||planned)){
  return {direct:true,guarded:true,category:'個資｜委外資料已寄出',title:'已確認寄給無權收件者，先停止轉傳',summary:'已確認的誤寄要先止損，不只處理契約。能關閉的連結或權限先撤；請未授權收件者停止使用及轉傳，不再回覆附原名冊。',steps:[
   ['限權保留必要紀錄','保留發現時間、實際接收及可存取對象、涉及欄位及是否另有轉寄；確認能否安全返還或刪除副本，而非先銷毀必要證據。'],
   ['分別確認通知與機關通報','團體查明範圍及責任。違反個資法造成資料侵害時，依現行第12條查明後通知實際受影響當事人；是否須向主管機關通報另依團體及適用規定，不用收件人數當成受影響資料筆數。依委託終止規定撤回權限並核對交接。']
  ],refs:[act(5),old12,rule(8),ref('個人資料保護法施行細則','I0050022',8)],questionState:{focus:'compound'}};
 }
 if(!(ended&&noProof||planned&&!sent))return null;
 const coop=/合作社/.test(t);
 const refs=[act(5),act(11),act(20),ref('個人資料保護法施行細則','I0050022',8),old12];
 const steps=[
  ['先清冊核對、終止舊存取','由團體的資料管理人員與原受託方核對持有資料、帳號、共用連結及可知的存取紀錄；終止不再需要的權限。依契約及法律要求返還載體、交接後刪除受託留存的副本，書面確認範圍、時間及結果。依法須保留或為查證必要的資料另限權保全，不先把證據全刪。'],
  ['新廠商依任務設定最少可存取範圍','寫明工作目的、欄位、權限、保密及事故回報。不為了客服把整份名冊、給付明細或影像交給新廠商；不寄社群。主管機關若依正式通知調閱，再核法源、必要資料和正式安全管道。'],
  ['分辨缺失、疑似或確認外流','契約結束仍保存資料，需查用途及權限，但不等於對外外流已發生。記錄實際保留的欄位、存取範圍、已核的時間、回收或刪除措施。若查到未授權者取得或有其他侵害，先止損，再按適用個資法區分依法查明後的當事人通知與主管機關通報。']
 ];
 if(/自己|本人|債權人|債主|查閱/.test(t)){
  steps.push(['本人及債權人查閱另行處理',(coop?'社員或合作社的債權人可依合作社法第37條申請查閱第35、36條法定書類，先查實際身分及範圍。':'會員依法可閱覽的正式資料，依章程及會務規則辦理，不把名冊給無關人。')+'只問本人個資則用團體既有安全管道核身分、提供本人部分，不把其他人的電話、照片或帳務附給他。']);
  refs.push(act(3),act(10));if(coop)refs.push(ref('合作社法','D0050112',37));
 }
 return {direct:true,guarded:true,category:'個資｜終止委託與會籍查閱',title:ended?'先關閉舊廠商權限，不把留存直接當成外洩':'只是規劃上傳，不等於已外洩',summary:ended?'還沒有外流證據，不先判定已外洩。立即收回不需要的權限，按契約與法令確認哪些資料應返還、刪除或依法保全；新廠商只拿工作所需。':'如果只是還沒做的規劃，不能判定已發生外洩。不要先上傳整份社員名單；先確認合法用途、必要欄位與受託管道及存取權限。',steps:ended?steps:steps.slice(1),refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'}};
}
// For a still-pending disclosure decision, do not jump to an already-public incident.
function plannedEventShare(raw){
 const correction=raw.match(/(?:^|[，,。;；])(?:更正(?:一下)?|補充|說錯了|剛才講錯)[：:,，]?(.+)/)?.[1];
 const t=correction||raw;
 if(/信用合作社|信合社|病歷|醫療證明|國民身分證影本|新聞採訪|網路霸凌/.test(t))return null;
 const parts=t.split(/[，,。；;！？!?]|但是|可是|不過|然而|但(?=昨|今|剛|確定|已|有|另)/).filter(Boolean);
 const neg=/(?:尚未|還沒(?:有)?|並未|未曾|從未|沒有|沒|不曾|並沒有).{0,15}?(?:貼出去|貼照片|貼上(?:網|社群)|寄出|送出|傳出|外流|外洩|公開|上傳|對外開放)|(?:沒(?:有)?|尚未|未)[把將].{0,12}(?:貼|寄|送|傳|公開|上傳)|(?:不是|並非)(?:說|指)?(?:已經|已)?(?:有|發生)?(?:個資)?(?:外流|外洩|公開)|(?:還沒(?:有)?|沒有|尚未)(?:任何|發生)?(?:個資)?事故|(?:只有|只在|只)(?:放在|放|存在|保存在|留在)(?:自己|內部|電腦)|(?:通知|照片|名冊|分享).{0,5}(?:只是草稿|尚在草稿|未曾送出)/;
 const noEvent=parts.some(x=>neg.test(x));
 if(!noEvent||/不確定|不知道|聽說|疑似|可能(?:已|有|外)|看不出來/.test(t))return null;
 const confirmed=parts.some(x=>{
  const clean=x.replace(neg,'');
  return /(?:確定|實際|確實|剛才|剛剛|昨天|先前|之前|曾|已(?:經)?).{0,14}(?:寄到|寄給|寄出|傳給|傳出|貼了|貼上|貼在|貼出|公開|上傳|轉傳|外流|外洩)|誤寄(?:給|到)|寄錯(?:人|地址|信箱)|未授權者.{0,5}(?:可|能).{0,5}(?:閱覽|存取|開啟|下載)/.test(clean);
 });
 if(confirmed||!/(?:可以|能否|能不能|可否|要不要|需要嗎|是否|怎樣|如何|怎麼|想先|想請|打算|只問|要先|先寄|請問)/.test(t))return null;
 if(!/公開|對外|貼出|貼上|轉發|上傳|傳給|交給|先傳|只寄|先寄|對方看|個人帳號|給.{0,8}(?:場館|場地|贊助|廠商|業者)/.test(t))return null;
 const photo=/照片|合照|特寫|肖像|影像|影片/.test(t)&&/小孩|孩子|家長|兒童|學童|兒少|未成年|志工|贊助(?:者|商)|學員|參加者|活動|報名/.test(t);
 const roster=/(?:志工|全部|整本|整份|全體|家長|會員|社員|學員|參加者).{0,14}(?:名單|名冊|名簿|聯絡資料|電話|住址)|電話名冊|聯絡名單|簽到表/.test(t)&&/場地|場館|廠商|志工|活動|贊助(?:者|商)|私人|公開網站|社群|家長/.test(t);
 if(!photo&&!roster)return null;
 const personal=/私人|個人.{0,4}(?:帳號|臉書)|自己的帳號|志工.{0,10}(?:想|要|想先|可以|先|傳|貼|上傳)/.test(t);
 const summary=(photo?'先不要上傳或把可辨識的照片傳給他人。報名時同意活動聯絡，不等於同意公開照片、提供給贊助方或讓志工在私人帳號貼出。':'不宜把全體聯絡名冊直接交給場館、廠商或貼上網。先看接收人是否真的需要個別資料，再核對可提供的依據與最少範圍。')+'依你說的資料尚未對外送出或公開，目前是事前確認，不是已發生的外洩。';
 const steps=[];
 if(photo){
  steps.push(['用照片前，先確認目的、對象及權限','先核對原先告知的目的、實際接收人和用途。如果要另作成果、宣傳或提供贊助者，先確認是否有適用的合法依據；要用同意作依據，先說明用途與分享範圍，確認取得有效同意並留存紀錄。兒少照片應核對是否須由法定代理人同意。']);
  steps.push(['家長不同意的人，不放入可辨識的畫面','可選已就該用途同意、而且沒有其他未同意者可被辨識的照片；也可用活動物品或確實無法辨識個人的畫面。'+(personal?'不要由志工拿原檔在私人帳號上傳；另由主辦單位核對適用的發布範圍。':'先由主辦單位篩選，不要先把整批原檔寄出去。')]);
 }
 if(roster)steps.push(['名冊優先以人數、分組或單一聯絡人代替','場館、贊助方或受託者若只需場地安排，用人數、分組或主辦聯絡人即可。確實有合法且必要的個別欄位才以指定安全管道提供，限制用途、權限和保存時間；不要貼個人電話或完整名冊到公開網站或群組。']);
 return {direct:true,guarded:true,category:'活動資料｜先核對再分享',title:photo?'尚未傳出的活動照片，先確認能不能分享':'尚未提供名冊，先核對必要欄位',summary,steps,refs:[act(5),act(8),act(19),act(20)],dataIncidentContext:{mode:'no',ask:false,q:raw},questionState:{focus:'planned-event-data-share'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function routineNoticeNotIncident(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>320||!/(?:一般|普通)協會|一般社會團體/.test(raw)||/合作社|公會|工會|理事會|監事會|緊急|改期|流會|改選|罷免/.test(raw))return null;
 const yesNotice=/會員(?:\(代表\)|代表)?大會|(?:例行|定期|正常)?大會/.test(raw)&&/通知/.test(raw)&&/(?:提前|幾|多少|多久|何時|天前|日前)/.test(raw);
 const denied=/(?:從未|不曾|並未|尚未|沒有|沒|未)(?:有)?(?:把)?(?:會員名冊|名冊|會員資料|個資|資料)?(?:寄給外人|寄出去|寄出|寄錯|外流|外洩|誤寄)|(?:會員名冊|名冊|會員資料|個資|資料)(?:從未|不曾|並未|尚未|沒有|沒|未)(?:寄給外人|寄出去|寄出|寄錯|外流|外洩|誤寄)|(?:不是|並非)(?:個資事件|個資事故|名冊外流)/g;
 if(!yesNotice)return null;
 const positive=raw.replace(denied,'');
 if(positive===raw)return null;
 // Remove only the explicit negated fact, never a full clause. Any
 // separate evidence of disclosure or a privacy task stays eligible.
 if(/誤寄|寄錯|發錯|錯寄|誤傳|外流|外洩|公開名冊|發到群組|發到公開|資料(?:被|已)(?:看|下載)|通報|刪除|收到陌生|貼上網/.test(positive))return null;
 return {direct:true,category:'一般協會｜會員大會通知',title:'例行會員大會：提前十五日通知',
  summary:'一般協會的例行會員（代表）大會，應在開會15日前通知各應出席的會員或代表。依你說的，沒有誤寄個資或把名冊寄出去；這題不用當成個資外洩處理。',
  steps:[['把開會資訊通知到人','載明會議種類、時間、地點和議程，並按規定報請主管機關派員列席。只問通常通知期限，不必先給開會日期或貼會員名冊。']],
  refs:[ref('人民團體法','D0050091',26),ref('人民團體會務輔導辦法','D0020094',10)],questionState:{focus:'routine-assembly-no-data-incident'},actions:[]};
}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>620)return null;
 const routine=routineNoticeNotIncident(raw);if(routine)return routine;
 const exit=vendorExit(raw);if(exit)return exit;
 const planned=plannedEventShare(raw);if(planned)return planned;
 const pick=raw.match(/^櫃檯確認名冊事故:(yes|no)$/)?.[1];
 if(pick&&!prior?.ask)return null;
 const t=pick?prior?.q??'':raw;
 if(!t||/信用合作社|信合社|銀行客服|報案紀錄查詢|軟體漏洞|如何入侵|帳號被盜/.test(t))return null;
 // Corrections and file-specific facts are evaluated separately from policy words like 「要不要通報外洩」.
 const correction=t.match(/(?:^|[,，。;；])(?:更正(?:一下)?|我說錯了|剛才講錯)(?:[:,，： ]+)?(.+)/);
 const fact=correction?.[1]||t;
 const rosterPending=/(?:名冊|電話名單|簽到表|電話草稿).{0,10}(?:還在(?:內部|電腦|草稿)|只是草稿|仍在草稿|沒(?:有)?(?:寄|發|傳|送)|未(?:寄|發|傳|送)|未外傳)|(?:還|根本)(?:沒|未)(?:把)?(?:含電話的)?(?:名冊|簽到表).{0,4}(?:寄|發|傳|送)/.test(fact);
 const onlyNotice=/(?:只|僅)(?:有|是|把|寄|發|轉|傳|貼|送|寫|附){0,4}(?:不含.{0,7})?(?:開會通知|通知|日期|時間|會址|地點|議程)|通知.{0,3}(?:只有|只寫|僅列)(?:時間|日期|地點|會址|議程)|寄出只(?:載|寫|列)(?:日期|地點|時間).{0,7}的通知/.test(fact);
 const explicitSent=(!/(?:若|如果|假如|萬一|打算|假設).{0,10}(?:另|再|把|誤寄|轉給|傳給)/.test(fact))&&(/(?:誤(?:把|寄|傳|發|送|貼)|已(?:經)?(?:寄|傳|發|送|轉|貼)|不小心.{0,5}(?:寄|傳|發|送|轉|貼))[^,，。;；！？]{0,18}(?:含|有|列有|附上)(?:會員|社員|全員)?(?:的)?(?:電話|手機|身分證|個資)[^,，。;；！？]{0,14}(?:非會員|外人|外部|無關|陌生人|未授權)|(?:名冊|簽到表|電話(?:名單|附件)|含(?:會員)?電話的(?:通知)?附件)[^,，。;；！？]{0,10}(?:已(?:經)?(?:被)?(?:寄|轉|送|貼|傳)|誤(?:寄|傳|發|送)|不小心.{0,3}(?:寄|傳|轉))[^,，。;；！？]{0,8}(?:非會員|外人|外部|陌生人|未授權)/.test(fact)||/(?:另外|再)把.{0,6}(?:含|有|附)(?:全員|會員|社員)?電話.{0,7}(?:附件|名冊).{0,4}(?:轉|寄|傳|發)(?:給|到)(?:非會員|外人|外部|未授權者)/.test(fact));
 const link=/名冊.{0,8}(?:連結|網址)|(?:連結|網址).{0,8}名冊|只貼.{0,10}連結/.test(fact);
 const linkOpen=link&&/(?:開放|開給|公開|可存取|打得開).{0,6}(?:非會員|外部|外人|所有人)|(?:非會員|外部|外人|任何人).{0,10}(?:都能|可以|能直接)(?:開|看|下載|存取)/.test(fact)&&!/沒有(?:對)?開放|未對外開放|沒有開放|不確定|不知道/.test(fact);
 const restricted=link&&/(?:只|僅)(?:允許|有|限|讓)(?:承辦|內部|授權).{0,6}(?:登入|開|存取|查看|看)|(?:從未|確認|確定|本來).{0,5}(?:沒有開放給外部|不對外開放|未對外開放)/.test(fact)&&!/曾公開|曾經開放|現在改成|剛(?:關|撤回)|不確定|不知道/.test(fact);
 const linkUnclear=link&&/(?:不確定|不知道|還沒查|未查清|不曉得).{0,15}(?:能|權限|存取|公開|開|點|下載)/.test(fact);
 const noticeCase=pick&&prior?.noticeLink?(pick==='yes'?'sent':'limited'):explicitSent&&(rosterPending||/通知附件|通知.{0,8}含/.test(fact))?'sent':linkOpen&&rosterPending?'sent':linkUnclear?'verify':rosterPending&&link&&restricted?'limited':rosterPending&&onlyNotice&&!link?'notice':rosterPending&&link?'verify':null;
 if(noticeCase&&(!pick||prior?.noticeLink)){
   const sent=noticeCase==='sent',verify=noticeCase==='verify';
   const steps=sent?[
    ['先把已外傳的附件或連結停下來','收回含個資的附件或取消非授權連結，請誤收者停止使用和轉傳。另確認仍在草稿、未送出的簽到表或名冊，不把它也算進外傳範圍。'],
    ['查明之後分開決定通知和通報','限權保留寄件紀錄、分享權限沿革、涉及欄位與可確認的查閱情形。確認有個資遭受侵害時，依現行個資法第 12 條及適用的安全維護規定判斷通知對象及機關通報，不是一律通知全體會員。']
   ]:[
    ['先分開核對通知、附件和收件人','保留原寄件與更正紀錄，確認已寄的正文、附件及收件欄位沒有另外露出個人資料。通知的日期或地點有誤，另發不含名冊的更正；不要為了確認而重傳名冊。'],
    ...(link?[['查連結的權限與存取歷史','只需內部使用就限制給指定帳號，移除不必要的分享，查從發送時起是否曾讓未授權者存取；不能只看有沒有下載紀錄。若發現曾經能被未授權者存取或已被轉傳，再按事故範圍辦理。']]:[])
   ];
   const summary=sent?'先處理已讓非會員取得或可存取的含個資附件或連結。未送出的另一份草稿不算同一次外傳；查明受影響範圍後，再分開判斷通知當事人和向機關通報。':verify?'先限縮連結權限、查誰能開。貼出網址不等於名冊已外洩，但也不能因看不到下載就當成沒事；確認有無未授權存取前，不先認定或通知全體會員。':link?'如果確認從送出時起只有有權帳號能開、沒有把個資另行傳出，不能只因貼了網址就認定名冊外洩，不必據此通知全體會員。':'如果寄出的只有不含個資的會議通知，電話名冊確實沒送、也沒讓外人存取，就不因為寄錯通知而通報名冊外洩或通知全體會員。先更正通知，再核對實際送出的內容。';
   return {direct:true,category:'個資｜會議通知與名冊分開處理',title:sent?(pick||linkOpen?'外部可開名冊連結，先取消公開或外部存取':'有個資的附件已外傳，未送的草稿另計'):verify?'名冊網址能不能對外開，先查權限':'只送通知或受限連結，不等於名冊外洩',summary,steps,refs:[act(5),old12,rule(8)],dataIncidentContext:{mode:sent?'yes':verify?'ask':'no',ask:verify,q:t,noticeLink:verify},noticeChoiceDisplay:pick?(sent?'確認外部可以開':'確認外部從未有權限'):null,questionState:{focus:'cross-meeting-notice-privacy'},...(verify?{choiceHeading:'核對權限後，現在能確定哪一種？',choices:[{label:'確認外部可以開',question:'櫃檯確認名冊事故:yes'},{label:'確認外部從未有權限',question:'櫃檯確認名冊事故:no'}]}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 const wrongTarget=/(?:(?:寄|送|傳|發)(?:到)?錯(?:了|的)?)(?:地址|信箱|收件人|郵件|對象|群組)|(?:寄|送|傳|發)[^,。?!;]{0,13}(?:至|到)錯(?:的)?(?:地址|信箱|收件人|群組)|(?:地址|信箱|收件人)填錯|(?:收件人|郵件地址)搞錯/.test(t);
 const crossed=wrongTarget&&/(?:已|實際|確實|剛才|剛剛|真的).{0,8}(?:寄出|寄了|發出|送出|傳給|寄到)|(?:寄|送|傳|發).{0,10}(?:外部|外人|陌生人|不相干|未授權|無關廠商)/.test(t);
 const cooperativeRoster=/社員(?:名(?:冊|單|簿)|表)|社員.{0,8}(?:住址|地址|電話|手機)/.test(t);
 const local=/協會|社會團體|地方人民團體|一般合作社|普通合作社|合作社|人民團體|職業團體|商業(?:同業)?公會/.test(t)||(cooperativeRoster&&crossed);

 const people=/名(?:冊|單|簿)|個資|個人資料|會員.{0,8}(?:資料|地址|電話|手機|住址|戶籍)|社員.{0,6}(?:資料|電話)|社員表|捐款明細|欠費名單/.test(t);
 const falseEvent=/^(?:更正|補充|其實)?[：:,，]?(?:還)?沒(?:有)?(?:寄出去|寄出|傳出|公開|外洩)|(?:並未|尚未|根本沒|不是已經)(?:寄出|傳出|公開|外洩)|只是.{0,10}(?:打算|規劃|要求開放|想開放)|未對外開放|沒有真的外流|(?:寄出前|送出前|還沒寄).{0,8}(?:攔下|攔截|發現|更正)|(?:尚未|仍未|還沒)寄出|(?:沒有|未讓)未授權者(?:取得|存取)/.test(t);
 const policyQuestion=clause=>/(?:(?:外洩|外流|洩漏|個資事故).{0,13}(?:真的|實際|確實|一定要|發生才|後才|後要|要不要|多久|什麼時候|幾筆|達幾筆)|(?:是不是|是否|請問|如果|假如|萬一|要是|沒有|未發生).{0,16}(?:外洩|外流|個資事故)).{0,15}(?:通報|通知)|(?:何時|什麼情況|什麼時候|怎樣|要怎麼|幾筆|是否).{0,10}(?:通報|通知).{0,12}(?:外洩|外流|個資事故)/.test(clause);
 const clauses=t.split(/[。！？?！;；,，]/).filter(Boolean);
 const neutralClauses=clauses.filter(policyQuestion);
 const policy=neutralClauses.length>0;
 const incidentText=clauses.filter(c=>!policyQuestion(c)||/^(?:(?:補充|更正|其實)[:：]?)?(?:本會|我們|本社|我們的會員資料|名冊)?(?:昨晚|今早|剛剛|昨天|確定|實際)?已(?:經)?/.test(c)).join('，');
 const unauthorizedRead=incidentText.split(/[，,。;!?]/).some(c=>/(?:已(?:經)?被|確定被)(?:外人|陌生人|未獲授權者)(?:讀到|看到|讀取|存取)/.test(c)&&!/(?:假如|假設|如果|萬一|是否|不確定|確認沒有|並未)/.test(c));
 const happened=unauthorizedRead||/誤寄|誤傳|誤.{0,10}(?:寄|發|傳|貼|給)|寄錯|傳錯|失手|外洩|外流|洩漏|已.{0,10}(?:貼到|貼在|傳到|寄給|公開)|被人看到|被陌生人下載/.test(incidentText)||crossed;
 const unsure=/不知道.{0,10}(?:外流|外洩|寄出|公開)|不確定.{0,12}(?:寄出|外流|公開|外洩|有人下載)|可能已.{0,8}(?:看|寄|公開|外流)|查不到.{0,10}誰看過/.test(t)||wrongTarget&&/(?:收件者|收件人|地址).{0,12}(?:是不是|是否|能不能)(?:已|有)?授權|(?:還不清楚|不確定).{0,15}(?:已寄出|寄出了|有權收件)/.test(t);
 const follow=!pick&&!!prior?.mode&&/^(?:更正|補充|那|如果|所以|其實)/.test(t)&&!/換題|新題|另問|預算/.test(t)&&/(?:筆|外洩|外流|誤寄|寄出|傳出|安全維護|通報|通知|分享|連結)/.test(t);
 if(!pick&&!follow&&!(local&&people&&(happened||policy||unsure||falseEvent&&/分享|連結|下載|公開|雲端/.test(t))))return null;
 if(!pick&&!happened&&!policy&&!unsure&&!falseEvent&&!follow)return null;
 const mode=pick||(falseEvent?'no':unsure?'ask':happened?'yes':policy?'policy':follow?prior.mode:'ask');
 const refs=[],steps=[];const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 const threshold=incidentRecordThreshold(t);
 const thresholdLine=reportingThresholdLine(threshold);
 let summary;
 if(mode==='yes'||mode==='ask'){
  summary=mode==='ask'?'先收回公開連結或停止繼續寄送，留好時間及資料範圍。要分清檔案已讓未授權的人取得／可存取，還是根本沒對外開放。':'先阻止資料繼續流出去：立即關閉公開連結或取消分享，請誤收的人停止使用、轉傳，並確認如何安全刪除或返還。保留必要紀錄，不要為了留證再傳整份名冊。';
  if(mode==='yes'&&thresholdLine)summary=thresholdLine+' 這和通知當事人是兩件事；確認違反個資法並造成侵害，查明後仍要適當通知。 '+summary;
  add('留證據、查明後通知當事人','記下發現時間、錯寄對象、公開期間、涉及欄位、可確認的瀏覽或下載與受影響筆數，並限權存放。若違反個資法致資料受到侵害，依已施行的個資法第 12 條查明後，以當事人可知悉的方式通知，說明發生什麼、已做的補救和諮詢聯絡方式。只讓受託廠商自行刪檔，不等於團體已完成查明、通知或必要通報。未確認前不要把個人姓名、電話或欠費細目再次公開。',old12,ref('個人資料保護法施行細則','I0050022',22),rule(8));
  add('當事人通知和機關通報分開','適用這套人民團體、合作社安全維護規定時，達 1,000 筆以上，須從發現起 72 小時內書面通報其主管機關。'+(threshold.tier==='over'&&threshold.count!==null?'您提供的 '+threshold.count+' 筆已達這個門檻。':threshold.tier==='below'?'以這次受影響範圍，'+(threshold.count===null?'確認不到 1,000':threshold.count)+' 筆，未達這一條的 1,000 筆門檻，但仍要查明、依適用規定通知當事人。':thresholdLine||'筆數還沒確定，不能先認定低於門檻；應立即清點並向主管機關確認，不要等事情處理完才開始算時間。這是這次事故涉及的資料筆數，不是平時保有筆數或當事人人數。')+(/\d+份|[一二三四五六七八九十兩]+份|這幾份/.test(t)?'檔案或信件的份數不是個資筆數，每份可能含很多人的資料；請按實際受影響的內容核對，不要拿份數推定沒有達到門檻。':'')+'也要核特別行業規定、契約或安全維護計畫；不要把報警當成已完成主管機關通報。',rule(2),rule(8));
  if(/會計師|查帳|更正|刪除|媒體|存檔|出納/.test(t))add('依法查帳和個人請求另處理','有委任的會計師也只在約定與法定查帳需要內接觸，不能沿用公開連結。更正、刪除請求核法定依據，把依法須保存的會計憑證或事故證據限權留存；對外說明只報事件與措施，別再次公開名單。',act(4),act(5),act(11),act(20),ref('個人資料保護法施行細則','I0050022',8));
 }else if(mode==='policy'){
  summary='只是詢問規定，或確定沒有發生個資事故，不會啟動第 8 條的通報時限。但事故不只指外洩，也包括竊取、竄改、毀損或滅失；若有跡象，先查權限、寄件與存取紀錄，不要等別人證明已下載才開始查。';
  add('何時通報主管機關、何時通知當事人','適用這項內政部辦法且發生達 1,000 筆以上的個資事故，應在發現後 72 小時內書面通報主管機關，不是等調查完才起算。通知當事人是另一件事：依已施行的個資法第 12 條，違反個資法致個資遭受侵害者，查明後應適當通知；不是低於 1,000 筆就不用通知。',rule(2),rule(3),rule(8),old12);
 }else{
  summary='如果確實尚未寄出或讓未獲授權者存取，先不要公開或開啟全檔下載；先分清楚哪些資料讓誰依法查閱，不把事前規劃當已發生的外洩。';
  if(/選舉|大會|名冊/.test(t)&&!/普通合作社|一般合作社|社員/.test(t))add('選舉名冊的查閱不是全部資料公開','一般人民團體依法應供會員閱覽的選舉名冊有姓名、聯絡電話及地址；身分證影本、簽名、欠費資料不是因此一併開放。可以限定到有權閱覽者、期限及必要欄位，保留必要的查閱紀錄，不以全面下載代替依法閱覽。',ref('人民團體選舉罷免辦法','D0050093',5),act(5),act(20));
  add('如果一度可公開，要回頭查','確認連結是否曾對外開放或被未授權者使用；若已外流就改按事故處理，不能只因現在已關就認定沒發生。',rule(8),old12);
 }
 if(/協會|社會團體/.test(t)&&/監事.{0,12}(?:要|查|調|看)|(?:給|供)監事/.test(t)&&/名單|名冊|名簿/.test(t)){
  add('協會監事查核：按職務及必要範圍提供','若是財務查核，依法由監事會辦理。先請監事會指明要查的事項和必要欄位，採受控閱覽或提供必要資料；不因是內部監事就把整份個資檔交出去。',ref('社會團體財務處理辦法','D0050097',22),act(5),act(20));
 }
 if(/政府|公所|縣府|主管機關/.test(t)&&/公開.{0,12}(?:受益|受助|補助|名單)|(?:受益|受助)人名單.{0,12}公開/.test(t)){
  add('民眾向政府申請：由持有資料的機關審查','不是由協會直接提供整份名單。機關依法審查隱私與法定例外，能分離的部分應分離提供；可從不含個資的統計或遮蔽後仍可公開的資料開始，不把身分證字號、住址或銀行資料一併公開。',{title:'政府資訊公開法第18條',source:'https://mojlaw.moj.gov.tw/LawContentExtent.aspx?LSID=FL037987&LawNo=18'});
 }
 const p=pick?prior.q:t;
 return {direct:true,category:'個資｜資料外流與事故處理',title:mode==='policy'?'個資事故：何時通報、何時通知':mode==='no'?'個資尚未外流：先處理權限與查閱範圍':mode==='ask'?'個資可能外流：先確認是否發生事故':'會員資料誤寄或外流，先阻止繼續擴散',summary,steps,refs,dataIncidentContext:{mode,ask:mode==='ask',q:p},questionState:{focus:'cross-data-incident'},...(mode==='ask'?{choiceHeading:'目前確定是哪一種情況？',choices:Object.entries(tags).map(([k,label])=>({label,question:'櫃檯確認名冊事故:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={routineNoticeNotIncident,route,noticeDelivery,incidentRecordThreshold,reportingThresholdLine,incidentScopeStillOpen};return;}
root.verifiedMeetingDataIncident=route;
root.verifiedIncidentRecordThreshold=incidentRecordThreshold;
root.verifiedReportingThresholdLine=reportingThresholdLine;
root.verifiedIncidentScopeStillOpen=incidentScopeStillOpen;
root.verifiedMeetingNoticeDelivery=noticeDelivery;
})(typeof window!=='undefined'?window:globalThis);
