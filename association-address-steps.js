(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const assoc=n=>law('人民團體法','D0050091',n), civil=n=>law('民法','B0000001',n);
const office=law('人民團體會務輔導辦法','D0020094',8), coop=law('合作社法','D0050112',9);
const court={title:'司法院：法人變更登記聲請書',source:'https://www.judicial.gov.tw/tw/cp-1387-4097-a0467-1.html'};
const tax={title:'財政部：非營利機關團體統一編號的變更',source:'https://www.etax.nat.gov.tw/etwmain/attachments/DpRWVRj?dl=%E9%9D%9E%E7%87%9F%E5%88%A9%E4%BA%8B%E6%A5%AD%E5%85%AC%E7%A4%BA%E8%B3%87%E8%A8%8A%E6%8F%90%E4%BE%9B%E6%9F%A5%E8%A9%A2%E7%96%91%E7%BE%A9%E8%A7%A3%E7%AD%94QA%28%E5%90%AB%E8%AB%AE%E8%A9%A2%E7%AA%97%E5%8F%A3%29.pdf'};
const labels={assoc:'一般立案協會，未辦法院法人登記',legal:'已辦法院法人登記的協會',cooperative:'普通合作社'};
const key=/^櫃檯確認會址團體:(assoc|legal|cooperative)$/;
const venueKey=/^櫃檯確認會場和會址:(event|formal)$/;
function explicitMeetingSite(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const picked=raw.match(venueKey)?.[1];
 const carry=picked||/^(?:更正|補充|剛剛說錯)/.test(raw)&&!/(?:新的一題|換一題|另外一題)/.test(raw);
 const old=carry?prev?.siteContext:null;
 const explicitlyAssoc=/(?:一般)?協會|社會團體|社團法人/.test(raw);
 if(raw.length>330||/(?:合作社|社員大會|農會|漁會|工會|商業同業公會|工業同業公會|公司)/.test(raw)||!(explicitlyAssoc||old))return null;
 if(/補助|核銷|保險|罷免|選舉|改選|網路直播|視訊|出席.{0,6}(?:票|表決)|\d+(?:票|人贊成|人同意)|統編|印鑑|逾期|漏報/.test(raw))return null;
 const text=raw.replace(/(?:不是|並非|不只是)(?:只有|只是|只)?(?:借|租|換)(?:個|一個)?(?:臨時)?(?:場地|會場|地方)/g,'');
 const board=/理事會|監事會|理監事會/.test(text)&&!/(?:不問|不是問)(?:理事會|監事會)|(?:先|經)理事會決議/.test(text);
 const assembly=/會員(?:代表)?大會|會員總會/.test(text)&&!/(?:不問|不是問)會員(?:代表)?大會/.test(text);
 const kind=board?'board':assembly?'assembly':old?.kind||null;
 const ctx={siteContext:{kind}};
 const unconfirmed=/(?:不確定|不知道|還沒查明).{0,16}(?:登記會址|正式會址|會址|主事務所).{0,10}(?:搬|改|變|換|動)/.test(text);
 const noMove=/(?:沒有|並未|不是|不會|不用|沒)\s*(?:要)?(?:遷址|搬址|(?:更換|更動|換|改|異動|動到)(?:(?:登記|正式)的?)?會址|搬(?:了)?(?:登記|正式)?會址|(?:搬|變更)(?:正式|登記)?地址)|(?:正式會址|法人地址|登記會址|登記地址|原會址|原(?:本的)?地址|會址)(?:和法人地址|完全|都|也|並)?(?:仍在原址|仍不變|沒變|沒換|未換|不換|沒有換|沒更動|沒有更動|未變|沒搬|不變|沒改|沒動|沒有變更)/.test(text);
 const meetingPlace=/((?:只(?:是)?|臨時|這次|這回|下次).{0,13})?(?:借用|只借|借|租|換到|改到|改在).{0,18}(?:場地|會場|地方|教室|中心|禮堂|學校|場館|開會)|(?:換|改)(?:了|這次|同一天)?(?:場地|會場|會議地點)|(?:場地|會場).{0,7}(?:不能用|臨時不用)/.test(text);
 const didMove=/(?:真的|確實|正式|已(?:經)?|也要)(?:也|一起)?(?:遷址|搬家|搬(?:了|到)?|換(?:了)?|變更|異動).{0,5}(?:會址|登記地址|登記會址|正式地址|主事務所)|(?:正式|登記|立案)(?:地址|會址).{0,8}(?:真的|確定|確實|已經)(?:也)?(?:換|搬|要移|變更)/.test(text);
 const base={direct:true,category:'協會會務｜會場與正式會址',associationAddressContext:ctx,questionState:{focus:'compound'}};
 const guide=law('人民團體會務輔導辦法','D0020094',kind==='board'?11:10);
 const contradictory=/(?:不是|並非)沒有(?:換|改|搬|更動)(?:正式|登記)?會址|(?:不是|並非)(?:正式|登記)?會址(?:沒換|沒變|未換|不換|沒有更動)|(?:但|不過|其實)(?:正式|登記)?會址.{0,6}(?:也換|也搬|已搬|也要更動)/.test(text);
 if(picked==='event'||noMove&&meetingPlace&&!unconfirmed&&!didMove&&!contradictory){
  const record=law('人民團體會務輔導辦法','D0020094',12);
  const asksRecord=/會後|閉會後|紀錄|報哪個地址/.test(text);
  const when=kind==='assembly'?'會員（會員代表）大會原則在會議十五日前通知各應出席人員（人民團體法第26條、會務輔導辦法第10條）。':kind==='board'?'理事會、監事會原則在七日前通知應出席人員（人民團體會務輔導辦法第11條）。':'會員大會和理、監事會的通知期限不同；請按原會議種類核對。';
  return {...base,title:'只換這次開會地點，不用變更正式會址',summary:'團體正式會址和章程沒有改，只是到別處開這一次會，不用因此修章或辦會址異動；有法院法人登記的，也不必只因這次換會場就變更法院地址。',steps:[
   ['開會通知寫實際會場',when+'把會議種類、時間、實際地點和議程寫清楚。'],
   ['已寄舊地址就更正通知','把更正送給所有應出席者、保留送達紀錄，並核對是否需更正原報請主管機關列席的資料。若已來不及按期通知，先問原承辦是否須改期；不要把同一天換會場當成可免通知或當然屬緊急例外。'],...(asksRecord?[['會後紀錄照實寫實際會場','填這次開會的實際地點，不用把正式會址改成會場。若原主管機關的報送表另有「會址」欄，該欄仍填團體正式會址；與「開會地點」分開。'+(kind==='assembly'?'會員（會員代表）大會紀錄於閉會後三十日內報主管機關備查。':'請依實際會議種類辦理應有的留存或報送。')]]:[])],refs:[...(kind?[office,guide,...(kind==='assembly'?[assoc(26)]:[])]:[office,assoc(26),guide,law('人民團體會務輔導辦法','D0020094',11)]),...(asksRecord?[record]:[])]};
 }
 if(picked==='formal'||didMove&&!noMove&&!unconfirmed){
  if(!picked&&!/(?:原縣|同一(?:縣|主管)|沒改章程|章程.{0,9}(?:不變|沒變|不必改|沒改|不改))/.test(text))return null;
  return {...base,title:'登記會址確實搬了：先理事會決議，再向主管機關備查',summary:'不是只換開會場地。正式會址確實異動，應先經理事會決議通過，再向原立案主管機關備查（人民團體會務輔導辦法第8條）。',steps:[
   ['把新會址和使用依據記清楚','理事會決議寫明新址，向主管機關確認所需會址使用證明；跨出原立案組織區域時，另確認主管機關及應辦程序。'],
   ['確認章程與法人登記','同一主管轄區且章程文字沒有變，單純會址異動不必只為此修章。若章程寫了舊門牌而必須改，另行修章。已在法院登記的社團法人，如同時變更登記主事務所，另向管轄法院辦理。']],refs:[office,assoc(27),assoc(54),civil(29),civil(31)]};
 }
 if(unconfirmed&&kind){
  return {...base,title:'先分清楚：只換會場，還是登記會址也搬了？',summary:'只換開會地點，辦的是通知；正式會址也要搬，才有理事會決議與主管機關備查。先核對本次是暫借場地，還是團體登記地址真的要更新。',refs:[office,guide],choiceHeading:'這次有沒有更動團體的登記地址？',choices:[{label:'只換開會場地',question:'櫃檯確認會場和會址:event'},{label:'會址也正式搬遷',question:'櫃檯確認會場和會址:formal'}]};
 }
 return null;
}

const courtRules=law('法人及夫妻財產制契約登記規則','B0010017',28);
const courtChange=law('法人及夫妻財產制契約登記規則','B0010017',22);
function courtAddressAfterFiling(t,prev){
 const selected=t.match(/^櫃檯確認會址團體:(assoc|legal)$/)?.[1];
 const follow=prev?.courtMove===true&&/^(?:所以|那|補問|接著問)/.test(t)&&/證書|登記簿|縣府回函/.test(t)&&!/換題|另[一個]|合作社|公會|改選/.test(t);
 if(follow)t=prev.q+'；'+t;
 if(!selected&&!follow){
  if(!/協會|社會團體|社團法人|(?:法院|地院)的?法人登記證書|(?:法院|地院).{0,8}法人登記.{0,24}會址/.test(t)||/合作社|公會|農會|漁會|只換會場|只改通訊|同時改選|同時換理事長|跨縣市|移出組織區域/.test(t))return null;
  if(!/(?:正式會址|登記地址|原址|舊址|舊門牌|主事務所|會址|地址|辦公室).{0,17}(?:搬|變更|改|換|移)|法院(?:簿|資料|登記).{0,9}(?:仍|還)(?:是|留)?(?:舊址|舊地址)|(?:新會址|會址備查).{0,24}(?:法院|地院).{0,14}(?:舊址|舊地址)|(?:正式搬家|搬家|搬遷|換辦公室|正式搬|遷址|搬址|搬了)|(?:換|搬|移).{0,8}(?:會址|辦公室|地址)/.test(t))return null;
  if(!/縣府.{0,9}(?:已|備查|收到|收件|收妥)|(?:已報|已經報|報完|報了|已送|送了|已經送).{0,8}縣府|(?:會址|公文).{0,8}備查好了|縣政府.{0,7}備查/.test(t)||!/法院|地院/.test(t))return null;
 }
 if(selected&&!prev?.courtMove)return null;
 const unknown=/(?:不清楚|不確定|不知道|忘了|還沒查|查不到|不明)(?:自己|我們|協會|目前)?(?:有沒有|是否|有無|到底有沒).{0,10}(?:法院|地院|法人登記)|(?:是否|有沒有|有無|到底有沒).{0,10}(?:法院|地院)?(?:的)?(?:社團)?法人登記(?:過|辦過|這件事)?(?:，|,)?(?:我|我們|協會|目前|現在|也|還|都){0,5}(?:不清楚|不確定|不知道|忘了|還沒查|查不到|不明)|(?:法院|地院)(?:的)?(?:社團)?法人登記(?:有沒有|有無|是否)?(?:辦過|辦|這件事)?(?:，|,)?(?:我|我們|協會|目前|現在|也|還|都){0,5}(?:不清楚|不確定|不知道|忘了|還沒查|查不到|不明)|(?:不清楚|不確定|不知道)(?:法院|地院)的?(?:社團)?法人登記(?:有沒有|有無|是否)(?:辦過|完成)/.test(t);
 const affirmative=/(?:法院|地院)(?:的)?(?:法人)?登記證書.{0,10}(?:有了|拿到|在手)|(?:已|早就|以前有|有去).{0,11}(?:法院|地院).{0,10}(?:法人|登記)|早(?:就|已).{0,5}(?:法院|地院).{0,9}(?:登記|辦理)|法院(?:已|早已|已經)登記|(?:法院|地院)(?:的)?法人登記(?:確實|確定|已經|早就)?辦好了|(?:協會|社團).{0,6}是法院登記過的法人/.test(t);
 const negative=/(?:從來)?(?:從沒|未曾|並未|沒有|沒|未|尚未|還沒)(?:向|在|到|去)?(?:法院|地院)?(?:辦理|辦過|辦|做過|做|完成|申請)?(?:法院|地院)?(?:社團)?法人登記|只有縣府立案/.test(t)&&!/(?:不是|不只|並非)只有縣府立案/.test(t);
 const justConfirmed=/(?:現已|已經|剛才|後來|現在)(?:確認|查明|查證)(?:已|是)?(?:向|在)?(?:法院|地院)(?:辦了|辦完|完成|有|已)?(?:社團)?法人登記/.test(t);
 const status=selected==='legal'?'yes':selected==='assoc'?'no':justConfirmed?'yes':unknown?'unknown':negative?'no':affirmative?'yes':null;
 if(!status)return null;
 const result={direct:true,category:'協會會務｜法院法人地址',title:'協會搬址：縣府備查和法院變更分開',refs:[office,civil(29),civil(31),law('民法','B0000001',48),courtChange,courtRules,court],associationAddressContext:{courtMove:true,q:selected?prev.q:t},questionState:{focus:'compound'}};
 if(status==='yes')return {...result,summary:'要另辦。已在法院登記的協會正式搬址，須向管轄地方法院登記處聲請變更；縣府備查不等於法院已經變更。',steps:[['先核對法院登記地址','以實際生效的會址變更和所需證明聲請，不用把縣府備查當作法院已完成。登記處辦完後會換發法人登記證書，核對新證書所載的地址；不以舊證書或縣府函代替。']]};
 if(status==='no')return {...result,summary:'不用到法院辦變更。這個協會沒有辦過法院法人登記，沒有既存的法院法人地址可改；和向縣府辦的會址備查是不同程序。'};
 return {...result,summary:'縣府備查不能用來判斷有沒有法院法人登記。先找法院核發的法人登記證書或查法院法人登記：已有登記且正式地址有異動，要另辦法院變更；從未登記則不用。',choiceHeading:'是否已有法院法人登記？',choices:[{label:labels.legal,question:'櫃檯確認會址團體:legal'},{label:labels.assoc,question:'櫃檯確認會址團體:assoc'}]};
}
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const courtMove=courtAddressAfterFiling(raw,prev);if(courtMove)return courtMove;
 const onlyContact=/(?:只|僅)(?:是)?(?:改|變更|更新|換)(?:收信|通訊|聯絡)(?:地址|資料)/.test(raw)&&/(?:不|沒(?:有)?|未)(?:更動|變更|改|搬)(?:章程(?:和|及|與))?(?:正式|登記)?會址|(?:正式|登記)會址(?:不變|不動|沒變|沒有改)/.test(raw);
 if(onlyContact&&/一般協會|普通協會|社會團體|協會/.test(raw)&&!/公會|合作社|會址.{0,8}(?:也改|一起改|也搬|一起搬)/.test(raw)){
   return {direct:true,category:'一般協會｜通訊與正式會址',title:'只改收信地址，不當成正式會址遷移',summary:'正式會址和章程都沒變，不因只改通訊地址就辦理正式遷址或修章。先請原立案主管機關核對是否有獨立通訊欄位，再更新收信資料。',steps:[['保留原會址與文件','通知仍會寄件的機關或相關對象更新聯絡地址。若不能再使用原正式會址，才另核第8條的正式變更程序。']],refs:[office],questionState:{focus:'compound'}};
 }
 const focused=explicitMeetingSite(q,prev);if(focused)return focused;
 const detailedMove=root.verifiedAssociationOfficeMoveDetails;
 if(detailedMove&&(prev?.officeMove||/章程.{0,18}(?:門牌|地址|會址)/.test(String(q)))) {
  const d=detailedMove(q,prev?.officeMove);
  if(d&&(d.exactMoveVote||d.officeMoveContext?.kind==='formal'&&d.officeMoveContext.charter==='county'||prev?.officeMove&&d.officeMoveContext?.status==='no')){
   return {...d,associationAddressContext:{officeMove:d.officeMoveContext}};
  }
 }
 const sel=raw.match(key)?.[1];
 let t=sel?prev?.q:raw;
 if(!t||t.length>330||/信用合作社|農會|漁會|工會|公司遷址|商業同業公會|一般商業登記|稅籍遷入營業|門牌整編|門牌改編|門牌錯|地政士/.test(t))return null;
 t=t.replace(/(?:不是|並非)(?:普通|一般)?(?:合作社|社區發展協會|社區協會|一般協會|協會)/g,'');
 const loc=/會址|原址|新址|(?:法人|立案|正式|登記)地址|遷址|搬址|辦公室|主事務所/.test(t);
 const temporary= !/(?:不是|並非)只(?:是)?(?:借|租|換)/.test(t)&&/(?:只是|只(?:是)?|臨時).{0,12}(?:借|換|租|到).{0,14}(?:開|辦).{0,10}(?:大會|會議)|(?:只|臨時).{0,6}借.{0,15}(?:場地|教室|中心|開會|開.{0,5}大會)/.test(t);
 const noMove=/(?:會址|法人地址|正式地址|立案地址).{0,9}(?:沒搬|不變|沒改|沒動|沒有變更)|(?:沒有|沒)搬(?:正式)?會址/.test(t);
 if(temporary&&noMove&&!/合作社|社員大會/.test(t))return {direct:true,category:'協會會務｜正式會址與單次會場',title:'借別處開一次會，不是變更正式會址',summary:'如果正式會址和法人地址都沒有搬，只在別處開這一次會，不必因此辦會址、法院法人或扣繳統編的地址變更。',steps:[['把正確會場通知會員','依該次會議的種類和適用期限，通知實際地址、時間與議程。已送出的通知寫舊場地時，請依法確認如何重新通知，不用原地址讓民眾找錯；照實記入會議紀錄。']],refs:[office,assoc(26)],questionState:{focus:'compound'}};
 const move=/遷址|搬址|搬(?:了|去|走|到|家|辦公室|會址|正式)|(?:會址|主事務所|法人地址|立案地址|正式地址).{0,11}(?:異動|變更|搬|同一天動|換了|移到)|(?:變更|更換|異動|調整|要換|搬).{0,7}(?:會址|主事務所|立案地址)|原址.{0,15}(?:要|已|準備)搬/.test(t);
 if(!(loc||/小協會.{0,14}搬/.test(t))||!move||noMove)return null;
 const late=/沒(?:有)?(?:去|向|跟)?(?:縣府)?報備|沒(?:有)?(?:報|備查)|未報|沒變更|尚未變更|逾期|超過.{0,5}個月|漏報|會被罰|罰鍰|被罰|(?:先)?補報|現在應補|沒更新/.test(t);
 const admin=/法院|國稅局|扣繳|統編|銀行|存摺|印鑑|提款|憑證|納稅|租約只寫/.test(t);
 if(!late&&!admin&&!sel)return null;
 const isCoop=sel==='cooperative'||/合作社/.test(t);
 const explicitNo=sel==='assoc'||/(?:尚未|還未|還沒(?:有)?|沒有|並未|未曾|未|沒)(?:向|在|到)?(?:法院)?(?:辦理|辦|完成|申請|作|做)?(?:法院)?(?:社團)?法人登記|(?:尚未|還沒(?:有)?|沒有|未|沒)(?:登記|登錄|辦)(?:為|成)(?:社團)?法人|沒(?:辦|有)?(?:到)?法院(?:法人)?登記|未(?:曾)?到法院|沒(?:辦|有)社團法人登記|從未(?:到)?法院|還沒辦法人|未辦(?:理)?法人登記/.test(t);
 const skipCourt=/不是法院的法人登記問題|不問法院/.test(t);
 const legal=sel==='legal'||(!explicitNo&&/已.{0,9}(?:社團法人(?:登記)?|法院法人登記)|有(?:做|辦)?(?:法院)?法人登記|已.+辦社團法人|本會是社團法人/.test(t));
 const group=/協會|社會團體|社團法人/.test(t);
 const ambiguous=!sel&&!group&&!isCoop&&!legal;
 const changeOfficer=/會址和理事長.{0,8}(?:都|同)|也換理事長|同時換理事長|也變更理事長|負責人也換/.test(t)&&!/沒(?:有)?換理事長/.test(t);
 const full=/章程.{0,10}(?:列了?|寫(?:了|著)?|載明|載有).{0,6}(?:完整地址|完整門牌|舊門牌|全址|會址門牌|門牌|地址)|(?:舊地址|會址門牌|原門牌|地址).{0,11}(?:寫|載|列)在章程/.test(t)&&!/章程.{0,8}(?:沒|未)(?:寫|載|列)/.test(t);
 const regionOnly=/章程.{0,8}只寫(?:屏東縣|本縣|組織區域)/.test(t);
 const steps=[],refs=[];
 if(isCoop||ambiguous){
  steps.push(['普通合作社：一個月從已登記事項真實變更起算','依《合作社法》第9條，主事務所等已登記事項有變更，應於變更後一個月內以書面向主管機關聲請；租約簽日不必然就是地址實際變更日，應核對合法決議生效、搬遷及辦公情形。章程修改是另件，從社員大會決議後一個月內檢具紀錄辦。已超期就據實補件，未登記前不得以變更對抗善意第三人；不自行倒填日期。']);
  refs.push(coop);
 }
 if(!isCoop||ambiguous){
  steps.push(['正式會址：先辦理事會決議，再報原立案機關備查','同一主管轄區內，依《人民團體會務輔導辦法》第8條，檢附載明新址的理事會決議及所有權人同意團體使用等文件，向原立案主管機關辦理。私人名義租約不要直接當成地主同意協會設址；超出立案的組織區域，請先讓原主管機關核對範圍。'+(full?'章程既明載舊完整門牌，另按程序修章。':regionOnly?'章程若只寫在屏東縣，搬到同範圍且章程文字不變，不必只為換門牌而修章。':'章程若寫了舊門牌或有應變更的範圍，再另走修章。')+'《人民團體法》第54條關於三十日，適用章程、選任職員簡歷冊或負責人名冊異動，不直接套純會址備查。']);
  refs.push(office,assoc(54));
  if(full&&explicitNo&&/修章|改章程|多少人同意|怎麼表決|多少票|幾票/.test(t)){
   steps.push(['另由會員（代表）大會修章','章程明載的門牌／地址隨本案改變，不能只靠理事會改章。一般未法院法人登記的協會，依法須會員（代表）過半數出席，出席者三分之二以上同意；章程異動後30日內報主管機關核備。這是修章的期限，不是純會址備查一律30天。']);
   refs.push(assoc(27));
  }
  if(late||ambiguous){
   steps.push(['先補報，不自行認定一定要繳罰鍰','單純逾期未報備不能直接說一定有固定罰鍰；違反法令或章程時，主管機關可依《人民團體法》第58條警告、限期改善等。先按實際地址、日期及文件補送；已收到通知按通知補正，請主管機關核對其他適用規定。']);
   refs.push(assoc(58));
  }
  if(legal||ambiguous||!skipCourt&&!explicitNo&&/法院|法人/.test(t)){
   steps.push(['法院法人登記是另一本資料','如果已在法院登記為社團法人，主事務所搬遷要另向管轄法院聲請變更；原立案主管機關回函不替代法院，未登記變更不能以其對抗第三人。'+(changeOfficer?'同時已合法改選或異動理事長者，一併核對代表人及所需證明。':'只搬地址，沒有換理事長時，不必把本案當改選。')+' 未曾辦理法院法人登記者，沒有既存法院登記可改。']);
   refs.push(civil(29),civil(31),court);
  }else if(explicitNo)steps.push(['沒有辦法人登記，不用到法院變更','你說的是已立案但沒有法院法人登記，先辦原立案主管機關的會址異動，沒有既存法院法人資料要改。']);
  if(admin){
   steps.push(['國稅局、銀行與往來地址，各自更新','既有扣繳單位地址有異動，向新址管區的國稅局確認申辦既有統編資料變更，不因搬址就先申新號；另有營業稅籍則另核。銀行依開戶資料更新通訊資料；若同時換負責人，按銀行文件更新代表人和印鑑，未辦完不要自行用新印鑑提款。通知往來對象及新會議地點，後續憑證使用核對完成的資料、不可倒改原始憑證。']);
   refs.push(tax);
  }
 }
 const summary=ambiguous?'要先分團體。一般協會沒報備不一定有固定罰鍰；普通合作社正式搬主事務所有一個月的登記期限。已辦法人登記的協會，還有法院的變更。':isCoop?'普通合作社的主事務所一旦正式變更，要在變更後一個月內申請，不只看簽租約日期。若已超期先按事實補件。':legal?'已辦法人登記的協會搬正式會址，原立案機關備查與法院變更是兩件事。'+(changeOfficer?'另核理事長異動和銀行印鑑，不要直接用新印鑑提款。':''):full&&explicitNo?'章程寫的地址跟著變，就要由會員（代表）大會另辦修章；尚無法院法人登記，不用到法院辦變更。正式會址仍向原立案機關備查。':'協會搬正式會址，要報原立案機關備查。'+(late?'沒報先據實補辦，不是一定有固定罰鍰。':'');
 return {direct:true,category:'團體會務｜正式會址與登記變更',title:'正式遷址：先分團體、再分要改的登記',summary,steps,refs,associationAddressContext:{q:sel?prev.q:raw},questionState:{focus:'compound'},...(ambiguous?{choiceHeading:'你說的是哪一種團體？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認會址團體:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationAddressSteps=route;
})(typeof window==='object'?window:globalThis);
