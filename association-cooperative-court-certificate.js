(function(root){
'use strict';
const law=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const assocRefs=[law('人民團體法第9、10、11條：先立案，再選擇辦理法院法人登記','D0050091'),
 {title:'司法院：辦理社團法人登記之手續',source:'https://www.judicial.gov.tw/tw/cp-1358-2734-9a89f-1.html'},
 {title:'地方法院社團法人登記應備文件範例（請核對管轄法院清單）',source:'https://sld.judicial.gov.tw/tw/dl-17945-2ea191c6617d42ee877d10f35a851306.html'}];
const coopRefs=[law('合作社法第2、5、9、10條：法人及成立登記','D0050112'),law('合作社法施行細則第8條：主管機關核發成立登記證','D0050113')];
const a=['一般協會有兩個不同階段','先向人民團體主管機關辦成立及核准立案，領立案證書。若另要取得社團法人資格，再向主事務所所在地之管轄地方法院申請法人登記。法院常需立案證書、理事長當選證明、主管機關核准或備查文件、章程和會議紀錄等，按管轄法院清單備齊，不是只交一張證書。依第11條，完成法人登記後30日內把法院登記證書影本送原主管機關備查。'];
const c=['普通合作社不是以協會立案證書去法院登記','合作社依法為法人，走合作社主管機關的成立登記。創立會後依合作社法第9條於一個月內，檢具創立會紀錄、章程和社員名冊等依法辦理；核准後由合作社主管機關發給成立登記證。這不是協會立案後另申請地方法院社團法人登記的程序。專業業別的許可、金融及稅籍另外核對。'];
const x=['兩種都還沒有決定時，先釐清要做的事','是以會員共同興趣或公益會務為主，還是社員共同經營事業或服務？若只是另一機關說要「法人證明」，先確認它要求的文件名稱及用途，再選擇正確制度。不要把身分證、會員或社員名冊與財產文件放在聊天裡。'];
const opts=[
 {label:'一般協會要辦社團法人',question:'一般協會已立案，現在要向法院辦社團法人登記，準備什麼證書？'},
 {label:'要成立一般合作社',question:'我已確定要成立一般合作社，需到法院登記嗎，會拿到什麼證書？'},
 {label:'仍不確定要成立哪一種',question:'我仍不確定要成立哪一種團體，法院登記要的證書是協會還是合作社的？'}
];
function certificateClock(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>320||/清算|解散|補發|換發|信用合作社|信合社|股東|財團法人|祭祀公業|所有權|撤銷登記|章程變更|負責人異動/.test(q))return null;
 const t=q.replace(/(?:不是|不問|並非)(?:剛才的|一般)?協會(?:法院法人登記|法人登記)?(?=[,、;。!?]|$)/g,'')
   .replace(/(?:不是|不問|並非)(?:網路上說的)?(?:人民團體|一般協會)(?:的)?(?:30天|30日|三十天|三十日)(?=[,、;。!?]|$)/g,'');
 const asksClock=/多久|幾日|幾天|期限|起算|開始算|要算|從哪|從[哪何一兩二三四五六七八九十0-9]|30日|30天|三十日|三十天|才開始|開始了|辦好算|簽收算|收到.{0,10}算/;
 const registrationWord=/登記|(?:交|送|檢具).{0,15}(?:籌組文件|創立會紀錄|會議紀錄|社員名冊)/;
 const social=/協會|人民團體|社會團體|社團(?:已|有)?向(?:縣|市)府立案/.test(t);
 const ref=(label,p,n)=>({title:label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
 const refs=[ref('人民團體法第11條：登記完成後送證書影本','D0050091',11)];
 const steps=[];
 if(/合作社/.test(t)&&!/協會|社團法人/.test(t)&&/創立會/.test(t)&&registrationWord.test(t)&&(asksClock.test(t)||/一個月/.test(t))){
  return {direct:true,guarded:true,category:'一般合作社｜成立登記期限',title:'普通合作社創立會後一個月內辦成立登記',summary:'普通合作社在創立會後一個月內，向合作社所在地主管機關以書面申請成立登記。這不是向地方法院辦協會法人登記，也不是固定30日。',steps:[c],refs:[ref('合作社法第9條：創立會與成立登記','D0050112',9)]};
 }
 if(!social||/合作社|公會|工會|農會|漁會/.test(t)||!asksClock.test(t))return null;
 const administrativeOnly=/成立大會/.test(t)&&/(?:尚未|還沒|未曾|沒)(?:先)?向(?:縣府|市府|主管機關)(?:申報|報備|報請立案|送件|立案)|(?:還沒|尚未)到法院(?:登記)?階段|(?:不是|不問|並非)(?:法院|社團法人)(?:的)?(?:登記)?(?:證書|證明|階段|登記)(?=[,、;。!?]|$)/.test(t)
  &&!/(?:已|已經)完成法院(?:法人)?登記|法院(?:法人)?登記(?:已|已經)完成|兩階段|分別|各自|兩個期限/.test(t);
 if(administrativeOnly)return {direct:true,guarded:true,category:'一般協會｜成立大會後申請立案',title:'協會成立大會後30日內向主管機關申請核准立案',
  summary:'這一步還不是法院法人登記。從成立大會後起算30日內，向人民團體的主管機關申請核准立案；地方性協會向立案所屬的縣市政府辦理。',
  steps:[['先備成立大會相關資料','檢具章程、會員名冊、選任職員簡歷冊，並依原主管機關正式清單備齊；不要把名冊或身分證明貼在聊天裡。']],
  refs:[ref('人民團體法第10條：成立大會後申請核准立案','D0050091',10)],questionState:{focus:'compound'}};
 if(!/法院/.test(t))return null;
 if(!/證書|證明|影本|法人紙|法院.{0,14}(?:法人)?登記(?:完成|做完|已經辦好|後|還沒完成)|(?:完成|做完)(?:法院)?法人登記/.test(t)&&!/只是.{0,12}法院遞件.{0,12}(?:登記|證書)/.test(t))return null;
 if(/沒收到(?:縣府)?補正函|法院通知.{0,8}補正|(?:何時|幾天)會.{0,6}核發/.test(t)&&!/證書影本.{0,8}(?:縣府|備查)/.test(t))return null;
 const pending=/(?:法院|法人登記|登記).{0,9}(?:還沒|尚未|還未|未)(?:完成|辦妥)(?:登記)?|還沒(?:完成|辦妥)(?:法院)?法人登記|只是.{0,11}法院遞件|只(?:是)?遞件/.test(t);
 const dual=/成立大會/.test(t)&&!/不是成立大會|不問成立大會/.test(t)&&/哪個|分別|分開|兩個|兩階段|各自|各期限/.test(t);
 let summary=pending?'法院如果確實還沒完成法人登記，證書影本報備查的30日期限還沒開始。遞件、補件或預計寄證書都不是完成登記。'
   :'以法院實際完成法人登記為準，不是以收到或簽收證書影本為準。完成後30日內，把法院登記證書影本送原立案主管機關備查。';
 if(dual){
  summary='兩個30日是不同手續。成立大會後30日內向原主管機關申請核准立案；'+(pending?'法院還沒完成法人登記，證書影本的30日尚未起算。':'完成法院法人登記後30日內，再把法院登記證書影本送原主管機關備查，不從證書簽收算。');
  steps.push(['成立大會後申請立案','向團體主管機關檢具章程、會員名冊及選任職員簡歷冊；另核對原機關正式清單。若已核准立案，不要把寄證書的事情答成重送成立大會立案資料。']);
  refs.unshift(ref('人民團體法第10條：成立大會後申請核准立案','D0050091',10));
 }
 steps.push(['先確認法院登記的完成日期',pending?'用法院登記機關紀錄確認何日完成，而非預定的寄件日期。法定期限是完成後30日內；證書遲未收到，及早向原承辦或管轄法院確認取證及送件安排，不自行當作期限延後。':'查法院的登記完成日期。不是以立案證書的核發日、受理法院聲請的日期或影本寄達日替代；若已明知完成但沒拿到證書，儘快向法院及原主管機關確認取得影本和送件，不假定期限順延。']);
 return {direct:true,guarded:true,category:'一般協會｜法院法人登記證書備查',title:pending?'只有遞件，法人證書備查期限尚未起算':'法院法人登記完成後30日內送原主管機關',summary,steps,refs,questionState:{focus:'compound'}};
}
function certificate(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>210||!/法院登記|法院.{0,9}(?:法人登記|登記)|社團法人.{0,7}登記/.test(t)||!/證書|證明|哪一張|立案證|備什麼|要什麼/.test(t)||/變更|清算|解散|換發|遺失|補發|信合社|信用合作社|祭祀公業|財團法人|公司|地政/.test(t))return null;
 const social=/一般協會|協會|人民團體/.test(t), coop=/合作社/.test(t);
 if(!social&&!coop)return null;
 const unknown=/(?:還沒確定|仍不確定|不確定|不知道|分不清).{0,10}(?:要成立|要設|哪一種團體|團體類型|是協會還是合作社)/.test(t);
 const base={direct:true,category:'法人及團體登記｜區分證書',questionState:{focus:'compound'}};
 if(social&&coop||unknown){
  const stop=/仍不確定要成立哪一種團體/.test(t);
  return {...base,title:'先選組織，協會與合作社不是同一張證書',summary:'一般協會先領主管機關的立案證書，想辦社團法人再去法院；一般合作社向合作社主管機關申請成立登記，核准後領成立登記證。若還未決定，先不要準備一套通用的法院文件。',steps:[a,c,x],refs:[...assocRefs,...coopRefs],...(!stop?{choiceHeading:'您打算辦哪一類？',choices:opts}:{})};
 }
 if(coop)return {...base,title:'一般合作社：向主管機關登記，領成立登記證',summary:'一般合作社不是走地方法院社團法人登記。創立會後向合作社主管機關登記，核准後領成立登記證。',steps:[c],refs:coopRefs};
 return {...base,title:'一般協會辦社團法人：先備立案證書和當選證明',summary:'已有主管機關的立案證書後，向管轄地方法院辦社團法人登記。先備立案證書、負責人當選證明及主管機關的核准設立文件，然後照該法院清單備齊。',steps:[a],refs:assocRefs};
}
if(typeof module!=='undefined'&&module.exports){module.exports={certificate,certificateClock};return;}
root.verifiedAssociationCoopCourtCertificate=certificate;
root.verifiedAssociationCourtCertificateClock=certificateClock;
})(typeof window!=='undefined'?window:globalThis);
