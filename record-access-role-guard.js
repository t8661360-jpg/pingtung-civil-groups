(function(root){
'use strict';
const law=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const minutes=law('人民團體會務輔導辦法第12條','D0020094',12);
const audit=law('社會團體財務處理辦法第22條','D0050097',22);
const coopAccess=law('合作社法第37條','D0050112',37);
const coopAudit=law('合作社法第39條','D0050112',39);
const privacy=law('個人資料保護法第5條','I0050021',5);
const disclosure=law('政府資訊公開法第18條','I0020026',18);
const choices=(pairs)=>pairs.map(([label,key])=>({label,question:'櫃檯確認查閱身分:'+key}));
function knownAssociationMemberMixed(q){
 if(!/(?:協會|社會團體|社團法人)/.test(q)||/合作社|公會|工會|已退會|以前是會員|前會員|不是會員|未入會|(?:不知道|不確定|還沒說).{0,10}(?:在籍|現任|正式)?會員|(?:我|本人)(?:同時|也是|現在)?是(?:現任)?監事/.test(q))return null;
 if(!/(?:在籍|現任|現有|正式)會員|(?:我|本人)(?:目前|現在|還)?是(?:一般)?會員|我是.{0,16}(?:協會|社會團體)的?會員/.test(q))return null;
 if(!/(?:查|看|閱|拿|索取|複印|影印|申請)/.test(q)||!/(?:會員|代表)?大會(?:的|怎麼決議|上次)?(?:會議)?(?:紀錄|記錄|決議)|(?:大會|會議)怎麼決議/.test(q))return null;
 if(!/(?:全員|會員|全體|完整|其他人).{0,10}(?:電話|手機|聯絡)|(?:電話|手機|聯絡)(?:簿|名單|名冊)/.test(q)||!/(?:會計|原始|整本|全部|所有).{0,5}(?:憑證|單據|收據)|憑證|收據/.test(q))return null;
 if(/(?:要|想|可否|能否)(?:兼任|當|應徵|受聘).{0,6}(?:總幹事|會計|監事)|(?:已|剛)(?:外流|誤寄|洩漏)|撤銷決議|報案/.test(q))return null;
 return {direct:true,guarded:true,category:'協會資料｜在籍會員查閱',title:'可以查指定會議紀錄，電話和原始憑證另分',
 summary:'在籍會員可向協會申請查閱上次會員大會紀錄；但會員身分不等於可以拿走全員電話、整本原始憑證或無條件複印。',
 steps:[
 ['會議紀錄：先告知協會日期和議案','可請協會安排查閱要看的會議紀錄與決議。查閱與索取完整影本不同；影本及附件的提供，須依資料性質、適用規定和必要範圍處理。'],
 ['電話名單：不是查紀錄就能一起拿','全員電話涉及他人個資。未有合法依據與必要範圍，不應整份提供或直接貼群組。'],
 ['原始憑證：提出想核對的項目','財務查核由監事會負責。一般會員不是以監事身分查帳，不能光憑會員資格取走或整批複印；可說明疑義及年度、項目，請協會依章程和適用規定核對閱覽範圍，或向監事會反映。']
 ],refs:[minutes,audit,privacy],recordAccessRoleContext:null,questionState:{focus:'confirmed-record-access-roles'}};
}
function route(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const known=knownAssociationMemberMixed(q);
 if(known)return known;
 const pick=q.match(/^櫃檯確認查閱身分:(assoc|coop|member|supervisor|public)$/)?.[1];
 let domain,purpose,role;
 if(pick){
  if(!prior)return null;
  ({domain,purpose}=prior);
  if(pick==='assoc'||pick==='coop'){if(domain)return null;domain=pick;}
  else {if(!domain)return null;role=pick;}
 }else{
  if(!q||q.length>275||/撤銷|駁回|申訴救濟|公會|工會|信用合作社|持有機關|政府資訊公開|補助核銷|除名|退會|選舉|買賣|票數|個人資料外洩/.test(q))return null;
  const appearsUnknown=/(?:還|都|也)?(?:沒(?:有)?說|還未說|未說|沒(?:有)?交代|還沒講|沒講).{0,12}(?:身分|身份|我是|自己是|我算|我屬於)|(?:不知道|不確定|還不清楚).{0,13}(?:是|算)(?:社員|會員|監事|一般民眾)|(?:需要|先要|要不要).{0,10}(?:先說|先問|先知道|確認).{0,7}(?:身分|身份|我是)/.test(q);
  const unexplainedOrg=/(?:沒說|沒講|沒交代|還沒確認|不確定|不知道).{0,10}(?:團體類型|團體種類|哪一種團體|是協會還是合作社)/.test(q);
  const lookup=/查|看|閱|索取|拿/.test(q);
  const records=/帳|財務|報表|憑證|簽到簿|簽到表|(?:會議|大會).{0,8}(?:紀錄|記錄)/.test(q);
  const hasActualRole=/(?:我|本人)(?:目前|現在|實際上|確定|其實)?是(?:這個|本會|本社)?(?:正式)?(?:會員|社員|監事|一般民眾)(?=$|[，,。；;、]|，不是)/.test(q.replace(/(?:沒說|沒講|還沒說|不知道|不確定)[^，,。；;]{0,6}(?:我|本人)是[^，,。；;]*/g,''));
  if(!appearsUnknown||!lookup||!records||hasActualRole)return null;
  const actual=q.replace(/(?:不是|而非|並非)(?:普通|一般)?(?:協會|合作社)(?=$|[，,。；;、])/g,'');
  const a=/協會|社會團體|社團法人/.test(actual),b=/合作社/.test(actual);
  domain=unexplainedOrg||a===b?null:a?'assoc':'coop';
  purpose=/帳|財務|報表|憑證/.test(q)?'finance':'minutes';
 }
 const out=(title,summary,steps,refs,opts={})=>({direct:true,category:'團體資料｜查閱身分',title,summary,steps,refs,recordAccessRoleContext:role?null:{domain,purpose},questionState:{focus:'confirmed-record-access-roles'},...opts});
 const care=['先不要公開具名原件','不把整份簽到簿、電話、簽名或含第三人資料的憑證貼到群組。保留原始通知、書面申請及對方答覆；不必在這裡貼姓名、證件或帳號。'];
 if(!domain)return out('先確認團體類型與查閱身分','查閱權跟團體類型、您的身分及想看的資料都有關。您還沒表明這兩件事，因此我先不假定您是社員、監事或一般民眾。',[care],[privacy],{choiceHeading:'是哪一種團體？選完再確認查閱身分。',choices:choices([['一般協會','assoc'],['普通合作社','coop']])});
 if(!role)return out('已知道團體，下一步只確認查閱身分','已知道是'+(domain==='coop'?'普通合作社':'一般協會')+'。'+(domain==='coop'?'社員或債權人查法定書類，和監事查核內部帳務不同。':'會員查閱會議紀錄，和監事執行財務查核的範圍不同。')+' 一般民眾也不能直接索取內部帳簿。',[care],[domain==='coop'?coopAccess:minutes,privacy],{choiceHeading:'您是用哪一種身分申請查閱？',choices:choices([[domain==='coop'?'社員／債權人':'協會會員','member'],['執行查核的監事','supervisor'],['一般民眾／不是會員','public']])});
 if(role==='public')return out('一般民眾：先分公開資料與團體內部資料','只有一般民眾身分，不會因此取得協會或合作社的整份內部帳簿。若資料已公開，可先找該團體公告；若要查主管機關依法取得且持有的資料，可向持有機關申請，由機關依法審查是否提供。',[care],[disclosure,privacy]);
 if(role==='supervisor')return out('監事查核：向團體索取職務必要資料','如果是在執行監事職務，向'+(domain==='coop'?'合作社依監查程序':'協會依章程與監事查核程序')+'提出，說明要查的年度、項目和資料範圍。查核不等於將完整原件轉交外部或直接公開。',[care],[domain==='coop'?coopAudit:audit,privacy]);
 return out(domain==='coop'?'社員或債權人：向合作社查法定書類':'協會會員：先向協會申請查閱',domain==='coop'?'向合作社說明您要查的年度、法定報表或會議紀錄。第37條查閱指定書類，不等於取走、公開或一律取得原始憑證。':'可以向協會申請查特定會議的紀錄，說明日期與議案。若也想看財務報表、簽到簿或原始憑證，請分開列明，依章程、資料性質和查閱依據核對，不是整份都能拿走。',[care],[domain==='coop'?coopAccess:minutes,privacy]);
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedRecordAccessRoleGuard=route;
})(typeof window==='object'?window:globalThis);
