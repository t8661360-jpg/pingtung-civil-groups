(function(root){
'use strict';
const pd=n=>({title:'個人資料保護法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno='+n});
const rosterRef={title:'人民團體會務輔導辦法第10條：會員大會應出席名冊',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=10'};
const publicRef={title:'政府資訊公開法第18條：限制與可分部分',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0020026&flno=18'};
const contact=/(?:電話|手機|住址|地址|聯絡資料|個人資料|個資|資料|複本|副本)/;
const self=/(?:我本?人的?|我的|我自己的?|我自己|自己(?:的)?|本人(?:的)?)(?:在[^，,。；;]{0,11})?[^，,。；;]{0,10}(?:手機|電話|門牌|地址|住址|聯絡資料|個人資料|個資|資料|複本|副本)|(?:我就是本人|我是本人|自家(?:的)?(?:住址|地址|電話|手機))/;
// Colloquial own-contact reading, with explicit privacy and scope guards.
function plainOwnReading(t){
 if(!/(?:想|只想|要|可以)瞧(?:一下|一眼)?/.test(t))return null;
 if(!/協會|一般社會團體/.test(t)||/縣(?:市)?(?:政)?府|合作社|公會|工會|公司|會議紀錄|查帳|選舉|出席|個資外洩|通報|病歷|銀行|公文|聲請閱卷/.test(t))return null;
 let q=t.replace(/(?:不是|並非|不要|沒有要|沒要|不要求|未要求|不用|不想)(?:要|想|申請|請求|要求)?(?:更正|修改|補正|改)(?:本人|我的|自己的)?(?:個資|地址|住址|電話|手機|資料)?(?=[,、。;!?]|而是|只是|$)/g,'');
 q=q.replace(/(?:不是|不要|不查|沒要|並非)(?:要看|要查|要|想看|想查)?(?:全體|全份|整份|整本|所有)(?:會員)?(?:聯絡)?名冊(?=[,、。;!?]|$)/g,'');
 if(!/(?:我本?人的?|我的|我自己(?:的)?|自己(?:的)?|本人(?:的)?)[^,。;!?]{0,16}(?:電話|手機|地址|住址|欄位|那筆)/.test(q))return null;
 if(!/查詢|查閱|閱覽|想瞧|只要看|只想看|只申請看|想看|想查|要查|想弄清楚|給我看/.test(q)||!/申請|受理|多久|幾日|幾天|時限|期限|准駁|答覆|找誰/.test(q))return null;
 if(/更正|補正|修改|登錯|寫錯|打錯|另外|同時|順便|改(?:電話|地址|資料|手機)|名冊|他人|別人|其他會員|全體|夫妻|家人|刪除|停止|不(?:想|要)看/.test(q))return null;
 return {direct:true,guarded:true,category:'一般協會｜只查閱本人聯絡資料',title:'只看本人聯絡資料：向持有資料的協會申請',summary:'只查閱你本人的電話或地址，向持有資料的協會申請，受理後 15 日內作成准駁。',steps:[['用正式管道，私下核對身分','可指出想看的是哪個本人聯絡欄位，不用提供整份名冊。不要在小屏或公開群組貼證件、完整電話或門牌。'],['期限只算查閱，不是更正','必要時最多再延 15 日，應以書面通知原因；是否能提供仍須按依法不予提供的例外判斷。']],refs:[pd(3),pd(10),pd(13)],subjectAccessContext:{own:true,assoc:true,ordinaryPrivateContact:true,ownContactPriority:true,ask:true,fix:false},questionState:{focus:'cross-association-own-contact-priority'}};
}
// A member's colloquial request for their own copy is not a change of the association's address.
function narrowPersonalCopy(t){
 if(t.length>175||!/協會|一般社會團體/.test(t)||/縣(?:市)?(?:政)?府|合作社|工會|公會|公司|會址|章程|會議紀錄|查帳|選舉|外洩|通報|醫療|銀行|家人|親友|委託/.test(t))return null;
 const q=t.replace(/(?:不是|不要|只要本人不查|不查|沒要|不用)(?:要|查|看|索取)?(?:一?整份|整本|全部)(?:的)?(?:會員)?名冊(?=[,，、。;；]|$)/g,'').replace(/(?:其他人|別人)的?(?:不用|不需要|不查)(?=[,，、。;；]|$)/g,'');
 const own=/(?:我本人的?|我自己的?|我自己|我留在|我的|本人的?|自己的?)[^,，。;；？?]{0,16}(?:電話|手機|家裡地址|住址|地址|聯絡資料|連絡資料)/;
 const wantsCopy=/(?:想|就想|只要|請|要|可以|打算).{0,11}(?:向|跟|請|要|拿|取|申請|調)[^。;；]{0,18}(?:一份|副本|複本|複製本)|(?:想|就想|只要|請|要|可以|打算)[^。;；]{0,36}(?:副本|複本|複製本)|(?:想|要|拿|調|申請)[^。;；]{0,45}(?:紀錄|記錄)/;
 if(!own.test(q)||!wantsCopy.test(q)||!/受理|收件|收到了|接受申請|幾天|幾日|多久|答覆|准駁|給不給/.test(q))return null;
 if(/更正|補正|改(?:電話|住址|地址|手機)|修正|寫錯|登錯|搬家|刪除|停用|停止|名冊|其他會員|第三人|順便|還要|另(?:問|有一件)|不是要|不再要|不想要|不需要/.test(q))return null;
 return {direct:true,guarded:true,category:'一般協會｜本人聯絡資料副本',title:'自己的聯絡資料，向持有資料的協會申請副本',summary:'向持有資料的協會正式申請你本人的聯絡資料副本。受理後 15 日內作成准駁；必要時最多再延 15 日，須書面通知原因。',steps:[['只核對本人和必要欄位','請用協會正式管道私下核對身分，指出要取哪項資料，不用在公開群組或小屏貼證號、電話或門牌。是否提供仍須核對個資法第10條的例外。'],...(/(?:費用|收費|多少錢|免費)/.test(q)?[['必要費用','依個人資料保護法第14條，製給複製本可酌收必要成本費用。']]:[])],refs:[pd(3),pd(10),pd(13),...(/(?:費用|收費|多少錢|免費)/.test(q)?[pd(14)]:[])],subjectAccessContext:{own:true,assoc:true,ordinaryPrivateContact:true,ownContactPriority:true,ask:true,fix:false},questionState:{focus:'cross-association-own-contact-priority'}};
}
// A request to correct one's own entry and request others' contacts has two holders/rights, not a second venue.
function correctionAndRoster(t){
 const publicHolder=/(?:縣(?:市)?(?:政)?府|縣府)(?:承辦(?:處|單位|科)?|這邊|那邊|手上)?(?:目前|實際|已|所)?(?:持有|保有|保存|保管|存有)/.test(t);
 const uncertain=/不(?:知道|清楚|確定|知|明).{0,22}(?:誰|持有|保管|名冊|縣府)|(?:可能|未確認|還在查).{0,9}(?:是|持有)/.test(t);
 const privateHolder=/協會.{0,12}(?:自存|自己存的|自行(?:保管|保存)|自己保管|保管|持有|留存)/.test(t)&&!/不是協會.{0,12}(?:自存|自己存|保管|持有)/.test(t);
 if((!uncertain&&publicHolder===privateHolder)||/不問名冊|不(?:想|要|用)(?:申請|取得|索取|看|拿)[^,。;!?]{0,13}(?:全體|全部|所有|整份)|(?:也想|另外想|順便想)(?:刪除|停止)|(?:擷取|公開)證件/.test(t))return null;
 const split=t.match(/(?:另外(?:還)?|同時(?:也)?|順便|[,。;]還(?:想|要)|跟向(?:機關|縣府)申請).{0,22}(?:拿|看|查閱|取得|索取|提供).{0,12}(?:全部|全體|所有|每位|其他|全份|整份)(?:的)?(?:會員|名冊)/);
 if(!split||!/(?:電話|手機|地址|住址|聯絡資料)/.test(t.slice(split.index)))return null;
 const mine=t.slice(0,split.index);
 if(!/(?:我的|我本人|本人(?:的)?|我自己|我在協會|只要改自己的)/.test(mine)||
    !/(?:電話|手機|地址|住址|通訊資料|聯絡資料|個資)/.test(mine)||
    !/(?:錯(?:了)?[^,。;!?]{0,10}(?:改|補正)|寫錯|登錯|更正|只要改自己的)/.test(mine)||
    /(?:不是要|不想|不要|不必|不用)(?:更正|改|查閱)|會議紀錄|目錄|簽到|應出席|查帳/.test(t))return null;
 if(uncertain)return {direct:true,guarded:true,category:'本人個資更正與他人名冊',
  title:'先確認是哪一方保管寫錯的資料',summary:'不論哪一方保管，都只更正你本人的資料，受理後 30 日內作成准駁；不是取得其他會員完整地址或電話的依據。',
  steps:[['那份名冊是由協會還是縣府保管？','請先核對資料來源，再向實際持有該份資料的一方正式提出。必要時最多再延 30 日，須書面說明；不要在小屏貼個資。']],
  refs:[pd(3),pd(11),pd(13)],subjectAccessContext:{kind:'correction-roster-choose-holder'},
  choiceHeading:'這份資料放在哪裡？',choices:[{label:'協會保管',question:'櫃檯確認本人聯絡更正:協會'},{label:'縣府保管',question:'櫃檯確認本人聯絡更正:縣府'}],
  questionState:{focus:'compound'}};
 const holder=publicHolder?'持有那一份資料的縣府機關':'持有資料的協會';
 return {direct:true,guarded:true,category:'本人個資更正與他人名冊',title:'更正自己的資料，和索取全體會員名冊不同',
 summary:'更正本人的資料，向'+holder+'正式提出，受理後 30 日內作成准駁；更正自己不等於可以取得其他會員的完整地址或電話。',
 steps:[['只更正本人的聯絡資料','向'+holder+'說明哪一欄錯了，按需要私下核對身分、提供必要佐證。必要時最多再延 30 日，須書面告知原因；不要在小屏或群組貼證件、電話、地址或名冊。'],
  publicHolder?['若另向縣府申請其持有的名冊','公開政府資訊是另一項申請。縣府應依法審核第三人隱私；有侵害隱私之虞原則限制，不逕交完整未遮蔽名冊；可分離時提供其餘可公開部分。']:['若另向協會索取他人聯絡資料','本人個資權不及於他人的完整名冊。依會務規定在特定場合可以查閱應出席名冊，也不等於能拿走可轉傳的全部地址或電話；另有合法提供依據時，也只提供必要範圍。']],
 refs:[pd(3),pd(11),pd(13),...(publicHolder?[publicRef]:[pd(5),pd(20),rosterRef])],
 subjectAccessContext:{own:true,assoc:!publicHolder,ordinaryPrivateContact:!publicHolder,ownContactPriority:!publicHolder,ask:false,fix:true},questionState:{focus:'compound'}};
}
function route(raw,last){
 const q=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const chosen=q.match(/^櫃檯確認本人聯絡更正:(協會|縣府)$/)?.[1];
 if(chosen)return last?.kind==='correction-roster-choose-holder'?correctionAndRoster(chosen==='協會'
  ?'我的聯絡資料在協會保管的名冊寫錯，另外要拿所有會員電話。'
  :'我的聯絡資料在縣府持有的名冊寫錯，另外要拿所有會員電話。'):null;if(!q||q.length>465||/^(?:換(?:一|新)?題|另問|再問另一)|(?:(?:已經|已|不小心)(?:被|把)?.{0,11}(?:外流|外洩|誤寄|誤傳|貼到公開|寄錯))|通報|遭外洩|遭外流|資料外洩|銀行|股金|收據|發票|退費|聲請閱卷|戶籍謄本|醫療|病歷|掛號回執|法院法人|選舉人名冊|罷免名冊|員工名簿/.test(q))return null;
 const clean=q.replace(/(?:不是|不是在問|不是要問|不談|不問)(?:商業(?:同業)?公會|公會|合作社|工會|信用合作社)(?=[,，、;；。]|$)/g,'');
 if(!/合作社|工會|公會|(?:我|替|幫)(?:朋友|配偶|家人)|不是本人/.test(clean)){const split=correctionAndRoster(clean);if(split)return split;}
 if(/合作社|工會|公會|不是協會|(?:我|替|幫)(?:朋友|配偶|家人)|不是本人/.test(clean))return null;
 const bare=plainOwnReading(clean);if(bare)return bare;
 const simpleCopy=narrowPersonalCopy(clean);if(simpleCopy)return simpleCopy;
 const assoc=/協會|一般社會團體/.test(clean);
 const follow=!!(last?.ownContactPriority&&/^(?:只)?(?:更正|補充)(?:上一題|剛才|前面|同一件)/.test(clean));
 if(!assoc&&!follow||!self.test(clean)&&!follow)return null;
 const t=clean.replace(/^(?:只)?(?:更正|補充)(?:上一題|剛才|前面|同一件)[^,，。;；]{0,9}[,，。;；]/,'');
 const negRead=/(?:不是|並非|不要|不想|不用|沒有要|不必)(?:要|在)?(?:查閱|查詢|查|看|索取|拿|取)(?:資料|副本|複本|複製本|影本|整份名冊|同一筆資料)?(?=[,，、。;；]|$)/g;
 const negFix=/(?:不是|並非|不要|沒有要|不想|不請|不用|不必)(?:要|我|申請)?(?:請求)?(?:更正|修改|改|糾正|補正)(?:自己的|本人的|我的)?(?:資料|地址|住址|電話)?(?=[,，、。;；]|$)/g;
 const scope=t.replace(declineContactChange,'，').replace(declineContactCopy,'').replace(negRead,'').replace(negFix,'').replace(/(?:不是|沒有要|不想)(?:要|申請|給我)?(?:整本|整份)(?:名冊|資料|會員名冊)(?:要|的)?(?:副本|複本|複製本|影本)?(?=[,，、。;；]|$)/g,'');
 const personalPieces=scope.split(/(?:第二[件項]|第三[件項]|另外(?:仍|還|要看|我也是)|其餘|旁邊另有)/);
 const mine=personalPieces[0];
 const onlyReading=/(?:不是要|不請|不想|不用|現在不是要)(?:更正|改)(?:本人的|自己的|資料)?[,，].{0,15}只(?:要|想|問)/.test(t);
 const fix=!onlyReading&&/更正|補正|登錯|記錯|寫錯|打錯|資料有誤|改一改|改成(?:新的?|最新的?)|請(?:協會|他|會方)改/.test(mine)&&contact.test(mine);
 const read=/(?:查(?:詢|閱|看)?|閱覽|看(?!到)|索取|拿|給我|申請)[^，,。;；]{0,10}(?:我本人的|我的|本人(?:的)?|自己的|同一筆(?:本人)?)(?:原本的|原本)?(?:資料|電話|地址|原本|個資|複本|副本)|(?:資料|個資)(?:的)?(?:複本|副本|複製本|影本|影印本)|查本人(?=[及與、，,。]|$)|只要.{0,9}(?:複本|副本)/.test(mine)&&!/(?:不想|不是要|沒有要)(?:索取|拿|要)(?:副本|複本|影本)/.test(mine);
 const checkRoster=/大會|會前/.test(scope)&&/應出席|資格審定|審定資格|查名冊|閱覽名冊|閱覽應出席|(?:查|看)[^。；;]{0,18}名冊/.test(scope);
 const gov=/(?:向|跟|請|由|找)縣府/.test(scope)&&/(?:一般民眾|申請資訊|政府資訊|公眾調閱|申請.{0,12}名冊|提供未遮蔽)/.test(scope)&&/名冊|其他會員|第三人/.test(scope);
 if(!fix&&!read||!contact.test(mine)||!self.test(mine)&&!follow)return null;
 if(/(?:整份|整本)(?:名冊|會員名冊|聯絡資料)/.test(scope)&&!checkRoster&&!gov)return null;
 const disputed=fix&&/資料.{0,12}有爭議|有爭議|沒釐清|可能沒錯|爭議時/.test(mine);
 const onlyFollow=follow&&/只(?:要|答|問)|第一件事/.test(t)&&!fix&&read;
 const who='透過持有資料的協會正式管道申請，說明要改哪裡或查哪一欄，私下核對身分；不在公開群組、小屏或轉傳連結貼證件，也不用交整本名冊。';
 const lines=[];
 if(fix)lines.push(['更正你本人的資料','由持有資料的協會受理；說明錯的是哪個欄位並適當釋明。受理後 30 日內作成准駁，必要時最多再延 30 日，應書面通知原因。這是准駁期限，不是限期保證修改。']);
 if(read)lines.push(['查詢、閱覽或取得本人副本','受理後 15 日內作成准駁；必要時最多再延 15 日，書面通知原因。這只限本人留存資料，依法有不提供的例外時另核對。']);
 if(!onlyFollow)lines.push(['安全核對身分',who]);
 if(disputed)lines.push(['資料正確性有爭議，先停用','正確性尚有爭議的部分，原則應主動或依請求停止處理或利用。因執行職務或業務確有必要，或經你書面同意，並註明有爭議，才得例外；不要把有疑義的資料當確定資料轉發。']);
 if(!onlyFollow&&checkRoster)lines.push(['會員大會名冊另走會員閱覽','理事會應在會員（代表）大會召開 15 日前審定應出席資格、造冊供會員閱覽。可在會所或有身分驗證的管道閱覽依法應記載的欄位；不要以保護個資拒絕法定閱覽，也不要把整份可下載轉傳的名冊貼到公開網路或群組。']);
 if(!onlyFollow&&gov)lines.push(['向縣府申請公開，不等同會內閱覽','先查縣府是否持有這份資料；不能假定縣府都有協會會員名冊。有持有時也應依法核對：涉及第三人住址、電話等有侵害隱私之虞的，原則限制；法定公益、生命身體健康必要或當事人同意等例外另審查。能分開提供的其餘部分，依法評估分離後提供，不直接交付未遮蔽整份。']);
 return {direct:true,guarded:true,category:'一般協會｜本人聯絡資料',title:'本人資料請求與名冊查閱要分開',summary:fix&&read?'更正本人的資料：受理後 30 日內准駁。查閱本人資料或取副本：受理後 15 日內准駁。兩件事向持有資料的協會分開提出。':fix?'可以向持有資料的協會請求更正你本人的資料，受理後 30 日內作成准駁。':'本人查閱或取得副本，受理後 15 日內作成准駁；必要時最多延長 15 日，須書面通知原因。',steps:lines,refs:[pd(3),...(fix?[pd(11)]:[]),...(read?[pd(10)]:[]),pd(13),...(!onlyFollow&&checkRoster?[rosterRef]:[]),...(!onlyFollow&&gov?[publicRef]:[])],subjectAccessContext:{own:true,assoc:true,ordinaryPrivateContact:true,ownContactPriority:true,ask:read,fix},questionState:{focus:'cross-association-own-contact-priority'}};
}
// An all-member contact export is not an individual's subject-access request.
function explicitRosterContacts(t){
 if(!/一般協會|普通協會|一般社會團體/.test(t)||/縣(?:市)?(?:政)?府|合作社|公會|工會|監事查帳|理事會審定|應出席名冊|選舉人名冊|公文|外洩|通報|死亡|訴訟/.test(t))return null;
 if(!/(?:每個|每位|所有|全體|全名冊|整份|整本|全部)(?:的)?(?:會員|聯絡資料|名冊|會員名冊)/.test(t)||!/(?:手機|電話|住址|地址)/.test(t))return null;
 const other=t.match(/(?:另(?:外)?(?:還)?有人|還有人|另一份|第二件|同時也(?:要|想)|(?:還要|我也要|順便要)).{0,55}(?:每個|每位|所有|全體|整份|整本|全部)(?:的)?(?:會員|聯絡資料|名冊)/)?.[0];
 const only=/(?:不是|並非|沒有要|不打算|不想|不用)(?:我)?(?:要|在|想|申請)?(?:查詢|查閱|查|看|拿|申請)(?:我)?(?:自己|本人|我的)[^,。;!?]{0,13}(?:資料|地址|電話|手機|住址)/.test(t);
 const request=/(?:索取|拿|看|寄給|寄出|提供|下載|給我|交給|取得).{0,20}(?:每個|每位|所有|全體|整份|整本|全部)(?:的)?(?:會員|聯絡資料|名冊)/.test(t)||!!other;
 if(!request||!other&&!only)return null;
 const own=!only&&/(?:本人|自己|我的)[^,。;!?]{0,22}(?:電話|手機|地址|住址|資料)/.test(t)&&/查閱|閱覽|查詢|要.{0,6}看|給.{0,4}看/.test(t);
 if(other&&!own)return null;
 const no='不能用本人個資查閱的15日規則，要求協會寄出其他會員的完整聯絡名冊。';
 const steps=[['他人資料：查閱不等於可索取整份','若你是會員且要依法閱覽會員大會的應出席名冊，可向協會正式申請，按會務輔導辦法第10條核對身分與法定範圍；這不等於取得可下載、轉寄或公開的全體住址與電話。若另有合法提供的依據，仍只提供必要範圍，取用或轉發須另核。']];
 if(own)steps.unshift(['本人的資料向協會另外申請','查詢、閱覽或取得本人資料複製本，協會受理後15日內作成准駁；必要時最多再延15日，須以書面通知原因。請用正式管道核對身分，不在聊天室貼個資。']);
 return {direct:true,guarded:true,category:'一般協會｜本人資料與他人名冊',title:'本人查閱與索取全體名冊是不同請求',summary:(own?'本人查閱或取複製本，由協會受理後15日內准駁，必要延長須書面告知原因。 ':'')+no,steps,refs:[pd(5),pd(10),pd(13),pd(20),rosterRef],questionState:{focus:'compound'}};
}
function oralContactCorrection(t,prior){
 if(!t||t.length>190||/縣府|市府|政府|法院|銀行|合作社|信合社|公會|工會|醫療|外洩|誤寄|通報|會議紀錄|撤銷|改選|應出席/.test(t))return null;
 const formal=/協會|社會團體/.test(t);
 const priorOwn=prior?.own===true&&prior?.fix===true;
 const nonOwner=/不是(?:我(?:本人|自己)?|本人)(?:的)?(?:手機|電話|聯絡資料)[，,。;]?(?:其實)?是(?:別位|別的|其他|另一位)會員的/.test(t);
 if((formal||priorOwn)&&nonOwner&&/(?:沒有|沒|未(?:經|獲))(?:他(?:的)?|對方(?:的)?|當事人(?:的)?)?(?:書面)?授權/.test(t))return {
  direct:true,guarded:true,category:'會務｜他人聯絡資料',title:'不是本人、也沒有授權，不能代行更正',
  summary:'不能以自己的名義代另一位會員行使個資更正請求。可以請他向持有資料的協會正式提出，或請協會私下通知本人核對；不要把他的聯絡資料貼出來。',
  steps:[['協會可依法核對準確性','可以反映某項資料可能有誤，但不等於有權取得或替換另一人的聯絡資料。若由代理人提出，協會應先確認授權。']],
  refs:[pd(3),pd(5),pd(11)],subjectAccessContext:null,questionState:{focus:'personal-data-other-person'}};
 const denyRoster=/^(?:不是|並非)(?:在)?問(?:查|看|調)(?:整本|整份|全部)(?:的)?(?:會員冊|會員名冊|名冊)[，,。;]/.test(t);
 const speech=/會裡(?:留|存)(?:的)?我的(?:手機|電話)(?:寫錯|記錯|登錯)了?[，,。;]我只想改自己/.test(t);
 const ownField=/(?:本人|自己的|我自己(?:的)?|我的)(?:聯絡)?(?:手機|電話|手機號碼)/.test(t);
 const correcting=/更正|改正|修改|改自己的|(?:想|要)改(?:我)?自己/.test(t);
 const allContact=/(?:又想|另想|也想|另(?:拿|索取)|還要|另外).{0,14}(?:全體|所有|每位)會員(?:的)?(?:手機|電話).{0,12}(?:貼|公開|轉傳|群組)/.test(t);
 if(!(formal&&(denyRoster||allContact)||speech)||!ownField||!correcting||/請求查閱本人|想查閱自己|刪除|停用|限制處理/.test(t))return null;
 if(!allContact&&!/幾天|幾日|多久|期限|准駁|答覆/.test(t))return null;
 const steps=[['只更正你本人的資料','用正式管道向實際持有資料的一方說明哪個欄位有誤，依要求私下核對身分及提出必要佐證。受理後 30 日內作成准駁；必要時最多再延 30 日，須書面通知理由。不要在這裡貼完整電話或證件。']];
 if(allContact)steps.push(['全員電話不能順手拿去貼群組','自己請求更正不會取得其他會員的完整聯絡資料。沒有合法依據與必要性時，協會不宜提供，也不能拿來公開轉貼；另有群組通知需求，可由協會轉發必要訊息。']);
 return {direct:true,guarded:true,category:'會務｜本人聯絡資料更正',title:allContact?'更正自己與取得全員電話要分開':'這是更正本人聯絡資料，不是查閱名冊',
  summary:'可以請持有資料的一方更正你的資料，受理後 30 日內決定准駁。'+(allContact?'不能因此取得全體會員手機號碼來貼群組。':''),
  steps,refs:[pd(3),pd(11),pd(13),...(allContact?[pd(5),pd(19),pd(20)]:[])],
  subjectAccessContext:{own:true,assoc:formal,ordinaryPrivateContact:formal,ownContactPriority:true,ask:false,fix:true},questionState:{focus:'personal-data-contact-correction'}};
}
// Keep the requested object separate from the negative clauses and from another holder's government record.
const cancelCopy=/(?:並非|不是|不再|不需要|不想要|不要|不用|不必)(?:再|要|想|申請|請求|拿|取|看|給我){0,3}(?:(?:一般)?協會(?:留存|保有|手上)?(?:的)?)?(?:(?:我(?:自己|本人)?(?:的)?|本人(?:的)?|自己(?:的)?)?(?:聯絡)?(?:電話|手機|地址|住址|個人資料|個資|資料)(?:的)?)?(?:複製本|複本|副本|影本|影印本)(?:了)?(?=[,、。;!?]|但|而是|只(?:想|要)|$)/g;
// Strip only a locally negated operation; keep later affirmative clauses.
const declineContactChange=/(?:^|[,:、。;!?])(?:我)?(?:不再|不需要|不想|不要|不用|不必|不是要|不)(?:再|要|想|請求|申請|辦理){0,2}(?:更改|更正|修改|補正|改)(?:(?:我(?:自己|本人)?(?:的)?|本人(?:的)?|自己(?:的)?)?(?:電話|手機|地址|住址|個資|資料))?(?:了)?(?=[,、。;!?]|而是|只是|$)/g;
const declineContactCopy=/(?:不要|不想|不用|不必|不是要|沒有要|沒要|沒打算|沒有打算|未申請|不申請)(?:再|想|要|去|申請|請求|拿|取|索取|取得|看|給我){0,3}(?:任何|那份|一份|我(?:自己|本人|的)?|本人|自己的|我的|的|電話|手機|地址|聯絡|個資|資料){0,8}(?:影印本|複製本|副本|複本|影本)(?:了)?(?=[,、。;!?]|但|而是|只是|$)/g;
function personalCopyAndMinutes(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'').replace(/(?:不是|並非)(?:在|要)?替(?:他|別人|家人)拿(?:個人)?資料(?=[,、。;!?]|$)/g,'');
 const cancel=prior?.kind==='own-copy-minutes'&&/^(?:更正|補充|只改)[,:，：]?(?:地址|電話|資料)(?:沒有錯|沒錯|不用(?:更正|改)|不需要(?:更正|改))/.test(t)&&/其他(?:都)?不變|其他照舊/.test(t);
 if(!t||t.length>195||/^(?:換題|換一題|換個問題|另外問)/.test(t)||/縣府|政府|機關(?:已|持有)|合作社|公會|工會|銀行|外洩|通報|替(?:他|別人|家人)|(?<!不)要全(?:名冊|會員名冊)/.test(t))return null;
 const neg=/(?:不是|不要|不想|不用|不需要|不必)(?:要|想)?(?:更正|改)(?:我(?:的)?|自己(?:的)?|本人(?:的)?)?(?:電話|手機|地址|住址)[,，、。;；]/g;
 const split=t.replace(declineContactChange,'，').replace(declineContactCopy,'').replace(cancelCopy,'').replace(neg,'').replace(/(?:也)?不是要(?:全會員名單|全體會員名單|整份名冊|全名冊)[,，、。;；]/g,'');
 const own=/(?:我自己的?|我本人的?|本人的?|我的|自己的|自己那份|我那份)[^,，、。；;？?]{0,18}(?:入會資料(?:的)?(?:影本|複製本|副本)?|資料(?:的)?(?:影本|複製本|副本)|影印本|複製本|影本|副本)/.test(split);
 const wants=/(?:想|只要|要|申請|請求|拿)[^,，、。；;？?]{0,20}(?:資料|複製本|影本|影印本|副本)/.test(split);
 const hasMinutes=cancel?!!prior.minutes:/(?:看|查閱|閱覽|想查)[^,，、。；;？?]{0,16}(?:會員大會|大會)?(?:會議)?紀錄/.test(split);
 const fix=!cancel&&/(?:更正|改掉|補正)[^,，、。；;？?]{0,12}(?:地址|住址|手機|電話)|(?:我的|我本人的|自己(?:的)?)(?:地址|住址|電話|手機)(?:改掉|更正)/.test(split);
 if(!cancel&&(!/協會|一般社會團體/.test(t)||!own||!wants||!/[幾多]天|多久|期限|准駁|幾日|何時|窗口/.test(t)))return null;
 const record={title:'人民團體會務輔導辦法第12條：會員查閱會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'};
 return {direct:true,guarded:true,category:'一般協會｜本人影本及會議紀錄',title:'本人影本、本人更正與會議紀錄分開辦',
 summary:(cancel?'保留本人影本的申請，不再辦地址或電話更正。 ':'')+'本人資料影本向持有資料的協會正式申請，受理後 15 日內作成准駁。'+(fix?' 本人資料更正是另一件事，受理後 30 日內作成准駁。':'')+(hasMinutes?' 如果你是會員或會員代表，會議紀錄可另外向協會申請查閱。':''),
 steps:[['本人影本｜15 日內准駁','用協會正式管道私下核對身分，只處理本人資料。必要時最多再延 15 日，應書面通知原因；依法不予提供的例外須個別核對。'],...(fix?[['本人更正｜30 日內准駁','說明哪個欄位錯誤並適當釋明。必要時最多再延 30 日，應書面通知原因；不是保證期限內已改好。']]:[]),...(hasMinutes?[['會員查閱紀錄另辦','依法保留可查閱內容，不把他人的電話、地址或簽名整份提供；不套本人個資請求的准駁期限。']]:[])],
 refs:[pd(10),...(fix?[pd(11)]:[]),pd(13),...(hasMinutes?[record]:[])],subjectAccessContext:{kind:'own-copy-minutes',minutes:hasMinutes},questionState:{focus:'personal-copy-and-minutes'}};
}
// Each holder handles the person's request about the version it actually holds.
function twoOwnContactHolders(t,prior){
 const amendRead=prior?.kind==='two-own-contact-holders'&&/^(?:只)?更正[,，:：]?(?:兩邊|兩份)(?:現在)?(?:都)?只(?:要)?(?:查(?:閱|詢)?|看)(?:自己的)?(?:資料)?[,，;；]?(?:不改|不(?:再)?更正)(?=[,，。;；!?！？]|$)/.test(t);
 if(!t||t.length>310||/^(?:換題|換一題|另外問|另問)|合作社|公會|工會|政府資訊|會議紀錄|應出席|通報|外洩|銀行|醫療|不(?:確定|知道|清楚)|未確認|沒有(?:收到|保存|留存|持有)|沒(?:收到|保留|留存)|(?:代|替|幫)(?:別人|其他人|配偶|家人|朋友)|不是本人/.test(t))return null;
 const only=t.replace(/(?:不是要|不查|不看|不收|不拿)(?:看|查|收|拿)?(?:其他會員|別人)(?:的)?(?:資料|電話|名冊)?(?=$|[,，。;；!?！？但])/g,'')
  .replace(/(?:不是要|不查|不看|不收|不拿)(?:看|查|收|拿)?(?:整份|全份|整本)(?:會員)?名冊(?=$|[,，。;；!?！？但])/g,'');
 if(/名冊|所有會員|其他會員|別人|刪除|停止蒐集|退出|會址/.test(only))return null;
 if(!amendRead){
  const holder=/(?:協會|社會團體)(?:這邊|那邊)?[^，,。;；!?！？]{0,8}(?:保存|保留|留存|留了?|收到|持有|有一份)|協會(?:跟|與|和|及)縣(?:政)?府/.test(only)
    &&/縣(?:政)?府(?:這邊|那邊|手上)?[^，,。;；!?！？]{0,8}(?:保存|保留|留存|留了?|收到|持有|有一份|收過)|協會(?:跟|與|和|及)縣(?:政)?府(?:各|都)/.test(only);
  const own=/(?:我自己的?|本人(?:的)?|我的|我(?:填|留)的|我本人(?:的)?)[^，,。;；!?！？]{0,10}(?:聯絡資料|電話|住址|地址|手機|個資)/.test(only);
  const pair=/(?:兩邊|兩份|兩處|各自|各|都)(?:都|各|分別)?(?:先|想|要|可以)?(?:查(?:閱|詢)?|看|閱覽)[^，,。;；!?！？]{0,12}(?:跟|也|與|及|並)(?:要|能|想|各|都)?(?:更正|改(?:掉|正)?)(?=[，,。;；!?！？]|[^，,。;；!?！？]{0,8}$)|(?:兩邊|兩份)(?:都|各)(?:要|想)?(?:查(?:閱|詢)?|看|閱覽)[，,、]?(?:兩邊|兩份)?(?:也|都|各|再|又|以及|跟){1,3}(?:要|想|各)?(?:更正|改(?:掉|正)?)/.test(only);
  if(!holder||!own||!pair||/(?:縣府(?:那份)?只|協會(?:那份)?只|只查後者|只改前者)/.test(only))return null;
 }
 return {direct:true,guarded:true,category:'本人資料｜協會及縣府各有一份',
  title:'各自向實際持有資料的協會與縣府申請',
  summary:amendRead?'這次兩邊都只查閱、不更正：協會及縣府各從受理日起 15 日內作成准駁。':'協會和縣府若各持有一份，請分別向協會與保有該份的縣府承辦機關提出。查閱或取本人副本是受理後 15 日內准駁，更正是受理後 30 日內准駁，各自起算。',
  steps:[['兩份資料各自申請','請用協會和縣府各自的正式管道，說明要核對的本人欄位，依要求私下核對必要身分。不要在小屏或公開群組貼證件、電話或門牌。'],
   ['查閱及本人副本','每一方如有必要最多再延 15 日，要書面通知原因；是否提供仍須依法核對例外。'],
   ...(!amendRead?[['更正或補充','說明各自哪個欄位有誤並適當釋明。每一方如有必要最多再延 30 日，要書面通知原因；期限是准駁，不是保證已完成修改。']]:[])],
  refs:[pd(3),pd(10),...(!amendRead?[pd(11)]:[]),pd(13)],subjectAccessContext:{kind:'two-own-contact-holders'},questionState:{focus:'dual-holder-own-contact'}};
}
// Identify whom the latest request concerns before restoring an older own-data intent.
function directContactIntent(t,prior){
 if(!t||t.length>225||/縣府|市府|縣政府|政府|法院|合作社|信合社|公會|工會|醫療|外洩|通報|會議紀錄|銀行|會址|授權|代理/.test(t))return null;
 const scoped=/協會|社會團體/.test(t);
 const priorOwn=prior?.own===true&&(prior.assoc===true||prior.ordinaryPrivateContact===true);
 const switched=/(?:不是|並非)(?:要)?(?:查|改|看|要|的是){0,2}(?:我(?:本人|自己)?|本人)(?:的)?(?:舊)?(?:電話|手機|住址|地址|聯絡資料)[,，、;；。]?(?:而|其實)?是(?:另一(?:位|個)?|別(?:位|的)|其他)(?:的)?會員(?:留(?:下|存)?的|的)?(?:電話|手機|聯絡資料|住址|地址)/.test(t);
 if((scoped||priorOwn)&&switched&&/(?:要|給|提供|查|拿|十五|15|交)/.test(t))return {
  direct:true,guarded:true,category:'一般協會｜他人聯絡資料',title:'改問其他會員，不適用本人查閱期限',
  summary:'不用在 15 日內把另一位會員的聯絡資料交給你。這是其他人的資料，不適用你查詢自己資料的期限；沒有合法依據與必要性，協會不應提供。',
  steps:[['要聯絡對方，可請協會轉達','用協會正式方式說明目的，請協會在適當時轉達，不必先取得對方的電話或住址。不要在小屏貼其他會員的資料。']],
  refs:[pd(5),pd(10),pd(13),pd(20)],subjectAccessContext:null,questionState:{focus:'personal-data-other-person'}};
 const former=/退會|早就退|前會員|以前是會員/.test(t);
 const own=/(?:我的|本人|我自己|自己(?:的)?)[^,，。;；!?！？]{0,12}(?:電話|手機|住址|地址|聯絡資料)/.test(t);
 const reads=/(?:查閱|查詢|只想看|先看看?|想翻(?:一下)?|想查|要先查|想先查|想看|看(?:留的|自己|原來|資料))/.test(t);
 const fixes=/(?:也|再|順便|並|和|跟)(?:想|要|申請|把錯的){0,3}(?:更正|改(?:對|掉|正)?)|(?:寫錯|記錯|錯的).{0,10}改/.test(t);
 const extras=/(?:順便|另外|可不可以|能不能)[^,，。;；!?！？]{0,10}(?:拿|查|看|索取|取得)[^,，。;；!?！？]{0,8}(?:其他|另一位|別的)會員/.test(t);
 const both=/各(?:要|須|會|自|分別)?(?:多久|幾日|幾天|等)|(?:查|看).{0,9}(?:改|更正).{0,12}(?:期限|多久|幾天)|兩(?:件|種).{0,7}(?:期限|多久|幾天)|只要(?:15|十五|30|三十)(?:日|天)/.test(t);
 if(!(scoped||priorOwn&&(/^(?:補充|還是|同一案|更正)/.test(t)||former&&!/換題|另問|另一(?:家|個)協會|新的團體/.test(t)))||!own||!reads||!fixes||!both&&!former||/不(?:再|用|想|要)(?:查|看|改|更正)|只改不查|刪除|停止|名冊/.test(t.replace(/不是只改不查/g,'')))return null;
 return {direct:true,guarded:true,category:'一般協會｜本人查閱與更正',title:'查閱與更正分開，退會不會失去本人權利',
  summary:'向保有資料的協會申請。查閱本人資料是受理後 15 日內准駁；更正是受理後 30 日內准駁，兩件各自起算。'+(extras?' 這不代表可順便拿其他會員的聯絡資料。':''),
  steps:[['延長時要書面通知','有必要時，查閱最多再延 15 日，更正最多再延 30 日；協會都要以書面通知原因。'],['只核對本人的欄位','更正時說明錯在哪裡並適當釋明，用協會正式管道私下核對身分，不在小屏貼個資。依法不予提供的例外另核。']],
  refs:[pd(3),pd(10),pd(11),pd(13),...(extras?[pd(5),pd(20)]:[])],subjectAccessContext:{own:true,assoc:true,ordinaryPrivateContact:true,ask:true,fix:true},questionState:{focus:'dual-own-contacts'}};
}
// Answers a person's read-then-correct request even when they deny
// wanting the membership list and do not name who holds the phone number.
function readFirstCorrectIfWrong(t,prior){
 if(!t||t.length>220||/縣府|市府|縣政府|政府|會議紀錄|法院|銀行|公司|醫療|合作社|信合社|公會|工會|外洩|通報|刪除|停止|代辦|委託|授權/.test(t))return null;
 const excluded=/(?:不是|不要|不想|沒有要|不需要)(?:要|在|想|查|看|拿|索取){0,4}(?:整團|全體|整份|整本|全部|所有)(?:的)?(?:會員)?(?:聯絡)?(?:名單|名冊)/;
 const isAssoc=/一般協會|普通協會|協會|社會團體/.test(t);
 const next=/^(?:更正|補充|同一件|剛才)/.test(t)&&prior?.conditionalPersonalContact===true;
 if(!isAssoc&&!next&&!(excluded.test(t)&&/會員/.test(t)))return null;
 const clean=t.replace(excluded,'');
 const ownAsk=/(?:只想|就想|想先|先|要|想|請).{0,4}(?:查閱|查一下|查|看看?|核對)(?:我(?:自己|本人)?|自己|本人)(?:的|之前|先前)?(?:留(?:下|存)?|填(?:的)?|登記(?:的)?|原來(?:的)?)*(?:的)?(?:電話|手機|住址|地址|聯絡資料)/.test(clean);
 const conditional=/(?:如果|若|要是|之後|日後|後來|等到).{0,20}(?:抄錯|有錯|錯了|寫錯|填錯|登錯|有誤|不對).{0,15}(?:改|更正|補正)/.test(clean)||/(?:查|看).{0,30}才.{0,10}(?:更正|改正)/.test(clean);
 if(!ownAsk||!conditional||!/多久|幾天|幾日|期限|何時|怎麼算/.test(clean))return null;
 if(/其他會員|別人|他人|家人|全體|整份|整團|名冊|名單|(?:不想|不必|不用|不要)(?:查|更正|改)|(?:不(?:是|要|想)看)(?:我|自己|本人)/.test(clean))return null;
 const holder=isAssoc||next&&prior.assoc?'保有該筆資料的協會':'實際保有這筆聯絡資料的團體或機關';
 return {direct:true,guarded:true,category:'本人個資｜先查閱、再視情況更正',title:'自己的聯絡資料，查閱和更正分開計時',
 summary:'先向'+holder+'正式申請查閱本人資料，受理後 15 日內作成准駁。若確認有誤，再提出更正，從更正申請受理後另算 30 日內作成准駁，不從查閱那天一起算。',
 steps:[['必要延長要書面告知原因','查閱最多延長 15 日；更正最多延長 30 日。法定例外及是否准予提供或更正，仍須按各案核對。'],['只核對自己的資料','不是申請全體名冊。請私下走正式管道確認本人和欲查欄位；更正時說明哪裡錯並適當佐證，不要在小屏貼電話、門牌或證號。']],
 refs:[pd(3),pd(10),pd(11),pd(13)],subjectAccessContext:{conditionalPersonalContact:true,assoc:isAssoc||prior?.assoc===true,own:true,ask:true,fix:false},questionState:{focus:'dual-own-contacts'}};
}
// Former membership does not cancel the requester's own-data rights.
function formerMemberOwnData(t,prior){
 const continuation=prior?.kind==='former-member-own'&&/^(?:只)?更正/.test(t)&&!/換題|另問|改問|新題|別的(?:協會|團體)/.test(t);
 const former=/已(?:經)?(?:退(?:出)?(?:一般)?協會|退會|不是[^,。;]{0,9}會員)|我退會了|以前加入的協會|以前是[^,。;]{0,8}會員/.test(t);
 if(!(former&&/協會|社會團體/.test(t)||continuation)||t.length>310||/合作社|公會|工會|銀行|外洩|通報|病歷/.test(t))return null;
 const parts=t.split(/[,。;！？!?]/).filter(Boolean);
 const own=/(?:我自己|自己|我本人|我的|我先前|我以前|我(?:的)?舊|本人(?:的)?)[^,。;]{0,11}(?:會員資料|住址|地址|電話|手機|聯絡資料|個人資料|個資)|自己先前會員資料|(?:更正|修改|修正)我(?:的)?(?:住址|地址|電話|手機|個資)/.test(t);
 const rejectOthers=/(?:不是|不(?:要|用|含)|沒有要)(?:叫縣府給|索取|拿|給|整本|全部)?(?:別人|其他(?:人|會員)|全體|會員名單|會員名冊)/;
 const third=parts.some(p=>/(?:索取|申請|給我|想(?:要|拿)|直接要)[^,。;]{0,9}(?:全體會員|其他會員|別人|全部會員|整本名冊)/.test(p)&&!rejectOthers.test(p));
 if(!own||third||/(?:不是|並非)(?:我本人|我自己|我的)(?:的)?(?:聯絡資料|資料|電話|地址|住址)|(?:不知道|不確定)[^,。;]{0,10}(?:誰持有|在協會還是縣府)/.test(t)||/(?:縣府手上|縣府持有)我(?:的|自己).{0,10}(?:電話|地址|個人資料)/.test(t))return null;
 const noCopy=/(?:不要|不需|不用|不再(?:要)?)\s*(?:申請|拿|取)?(?:任何)?(?:副本|複本|影本|複製本)/.test(t);
 const copyParts=parts.map(p=>p.replace(/(?:不是|並非|不要|不用|不想)(?:要|想)?(?:拿|取|申請|索取)?(?:任何|一份)?(?:副本|複本|影本|複製本)/g,''));
 const hasCopy=copyParts.some(p=>!rejectOthers.test(p)&&/(?:自己的|我本人|我的|本人(?:的)?|我(?:的)?舊)[^,。;]{0,18}(?:副本|複本|影本|複製本)|(?:副本|複本|影本|複製本|要一份|拿一份)[^,。;]{0,20}(?:本人|自己|我的)/.test(p))||copyParts.some(p=>!rejectOthers.test(p)&&!/(?:縣府|大會|會議紀錄)/.test(p)&&/(?:副本|複本|影本|複製本|要一份|拿一份)/.test(p));
 const copy=!noCopy&&hasCopy;
 const noFix=/(?:不是|並非|不要|不再(?:要|想)?|不需要)(?:要|想|再)?(?:改|更正|修正)[^,。;]{0,12}(?:住址|地址|電話|手機|個資)(?:了|[,。;]|而是|$)/.test(t);
 const correct=!noFix&&parts.some(p=>!/^只?更正第/.test(p)&&/(?:更正|修正|修正為|改成)[^,。;]{0,18}(?:住址|地址|電話|手機|個資)/.test(p));
 const explicitCounty=/縣(?:市)?(?:政)?府(?:自己|實際|確實|已|手上|那邊){0,2}(?:保管|保存|持有|保有|留存)[^,。;!?]{0,16}(?:大會|會議)(?:的)?紀錄[^。;!?]{0,12}(?:申請|閱覽|查閱|調閱|想看)|(?:向|跟|找)縣府(?:另)?申請[^,。;]{0,18}(?:大會)?(?:會議)?紀錄|縣府那份(?:仍|也)?(?:只)?要會議紀錄|(?:向|跟|找)(?:確實|實際|已)?持有(?:的)?縣府申請[^,。;]{0,25}(?:大會|會議)(?:的)?紀錄|(?:申請|調閱)[^,。;]{0,12}縣府(?:確實|實際|已)?持有[^,。;]{0,20}(?:大會|會議)(?:的)?紀錄/.test(t);
 const noCounty=/(?:縣府|縣政府)(?:其實|確實|已)?(?:沒有|未|不再)(?:持有|保留|保存|保管|那份)|(?:不要|不再)(?:向|跟)縣府/.test(t);
 const county=!noCounty&&(explicitCounty||(continuation&&prior.county===true&&/縣府[^。;]{0,28}(?:不變|照舊|仍)|其他(?:都)?不變/.test(t)));
 if(!copy&&!correct)return null;
 let steps=[];
 if(copy)steps.push(['向持有資料的原協會申請本人副本','退會不取消你本人可依法查詢、閱覽或請求副本的權利。協會受理後 15 日內作成准駁；必要時最多再延 15 日，須書面通知理由。是否提供仍須核對個資法第10條例外。']);
 if(correct)steps.push(['向持有錯誤資料的原協會更正','書面說明要更正的欄位，透過正式管道安全核對身分及必要佐證。受理後 30 日內作成准駁；必要時最多再延 30 日，須書面通知理由。']);
 if(county)steps.push(['縣府手上的會議紀錄另向縣府申請','必須是機關實際持有且申請人符合法定資格。受理之日起 15 日內作准駁；必要時最多再延 15 日。依法審查隱私，能遮蔽電話、證號等再提供其餘可公開的部分。']);
 steps.push(['用正式管道安全核對','不在小屏、公開表單或群組貼完整電話、地址、證號或他人名冊；只向有權處理的窗口提供必要資料。']);
 return {direct:true,guarded:true,category:'一般協會｜退會後的本人資料',title:'自己的資料找原協會，縣府持有的紀錄另外申請',summary:[copy?'向原協會申請本人資料副本，15 日內准駁。':'',correct?'更正本人地址等資料，向原協會申請，30 日內准駁。':'',county?'縣府持有的會議紀錄另向縣府申請，15 日內准駁。':''].filter(Boolean).join(' '),steps,refs:[pd(3),...(copy?[pd(10)]:[]),...(correct?[pd(11)]:[]),pd(13),...(county?[{title:'政府資訊公開法第12條：受理與准駁',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0020026&flno=12'},publicRef]:[])],subjectAccessContext:{kind:'former-member-own',county},questionState:{focus:'compound'}};
}
function specificPrivateRecordRequest(t,prior){
 const pick=t.match(/^櫃檯確認本人資料影本持有人:(協會|縣府)$/)?.[1];
 if(pick&&prior?.kind!=='own-copy-holder-only')return null;
 if(!pick&&(t.length>210||/合作社|公會|工會|金融|銀行|醫療|外流|外洩|通報|法院|刑事|稅務|委託|代辦|替他/.test(t)))return null;
 const who=pick==='協會'?'實際持有資料的協會':pick==='縣府'?'實際持有該筆本人資料的縣府機關':'實際持有該筆資料的一方';
 const uncertainty=/(?:不清楚|不知道|不確定|未確認).{0,32}(?:保管|持有|保有|保存|是協會還是縣府)|(?:由誰|哪一方).{0,9}(?:保管|持有|保有|保存)/.test(t);
 const sameRight=/我(?:的|自己(?:的)?|本人(?:的)?)|本人(?:的)?|自己(?:的)?/.test(t)&&/(?:電話|手機|地址|聯絡資料|連絡資料|個資)/.test(t)&&/複製|副本|影本|複本/.test(t)&&!/會議紀錄|名冊|全體|他人|其他會員|更正|刪除|不(?:用|要|想)(?:申請|複製|拿)/.test(t);
 const options=!pick&&sameRight&&uncertainty&&/協會/.test(t)&&/縣(?:政)?府/.test(t);
 if(pick||options)return {direct:true,guarded:true,category:'本人資料｜確認持有方',title:'本人影本向真正保有資料的一方申請',
  summary:'本人聯絡資料影本，向'+who+'正式申請；受理後 15 日內作成准駁。'+(options?'只要確認這份資料由協會或縣府保有，不必提供電話或證件。':'這不是申請協會的會議紀錄或別人的名冊。'),
  steps:[['受理後另算期限','必要時最多再延 15 日，須有書面理由。由持有方核對身分及法定例外；如果對方說未保存，先確認另一方是否有那份資料，不要求兩邊交出不持有的檔案。']],
  refs:[pd(3),pd(10),pd(13)],subjectAccessContext:options?{kind:'own-copy-holder-only'}:null,
  ...(options?{choiceHeading:'這份本人資料是誰保有的？',choices:[{label:'協會保有本人資料',question:'櫃檯確認本人資料影本持有人:協會'},{label:'縣府保有本人資料',question:'櫃檯確認本人資料影本持有人:縣府'}]}:{}),questionState:{focus:'compound'}};
 const onlyOthers=/前會員|退會|不是(?:當事人|本人|會員)|並非(?:當事人|本人)/.test(t)&&/協會|社會團體/.test(t)&&!/(?:縣|市)(?:政)?府|會員(?:代表)?大會|應出席名冊|(?:不|沒)想(?:拿|要|調)|不是(?:要|想)(?:拿|調)/.test(t);
 const roster=/(?:所有|全體|全部|每位|每個|整本)(?:的)?(?:現任|在籍|其他)?會員(?:的)?[^,。;!?]{0,9}(?:電話|手機|聯絡資料)/.test(t)&&/(?:調|索取|申請|提供|想拿|直接要|影本|副本)/.test(t);
 if(onlyOthers&&roster&&!/(?:另外|順便|及我本人|同時)|(?:我的|本人(?:的)?)[^,。;!?]{0,8}(?:電話|手機|聯絡資料)/.test(t))return {
  direct:true,guarded:true,category:'一般協會｜其他會員非本人資料',title:'曾是會員，不等於能取得全體聯絡資料',
  summary:'不能只憑曾經是會員，要求協會交出所有現任會員的手機或電話影本。你不是這些資料的當事人，不適用本人資料的 15 日准駁規則。',
  steps:[['用不取出名冊的方法聯絡','沒有其他合法提供依據，不宜揭露全體聯絡資料。有正當通知需求，可請協會轉達；不要在小屏、公開群組或轉寄檔案貼別人的電話。']],
  refs:[pd(5),pd(10),pd(19),pd(20)],subjectAccessContext:null,questionState:{focus:'personal-data-other-person'}};
 return null;
}
function explicitPrivateContactSplit(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const focused=specificPrivateRecordRequest(t,prior);if(focused)return focused;
 const former=formerMemberOwnData(t,prior);if(former)return former;
 if(prior?.conditionalPersonalContact&&/^(?:更正|補充|其實)/.test(t)&&/不是(?:我(?:本人|自己)?|本人)(?:的)?(?:電話|手機|住址|地址|聯絡資料)[，,。;；]?(?:而|其實)?是(?:另(?:一)?位|別位|其他)會員/.test(t)&&/(?:沒有|沒|未經)(?:取得|獲得)?(?:他(?:的)?|對方(?:的)?|本人(?:的)?)?(?:書面)?授權/.test(t)&&!/縣府|合作社|公會|銀行|通報|外洩|會議紀錄/.test(t))return {
  direct:true,guarded:true,category:'個資｜改問他人的聯絡資料',title:'他人的電話不是你的個資查閱請求',
  summary:'改問另一位會員的電話，不能沿用你查自己資料的期限。沒有合法依據與必要性，不應把他人的電話交給你；你也未獲他的授權代為請求。',
  steps:[['如需聯絡，請團體代為轉達','使用持有資料的團體正式聯繫管道，說明聯繫目的，請其視情況轉達，不用先取得或公開對方電話。']],
  refs:[pd(5),pd(10),pd(13),pd(20)],subjectAccessContext:null,questionState:{focus:'personal-data-other-person'}};
 const conditionalContact=readFirstCorrectIfWrong(t,prior);if(conditionalContact)return conditionalContact;
 const preciseContact=directContactIntent(t,prior);if(preciseContact)return preciseContact;
 const two=twoOwnContactHolders(t,prior);if(two)return two;
 const copy=personalCopyAndMinutes(t,prior);if(copy)return copy;
 const oralFix=oralContactCorrection(t,prior);if(oralFix)return oralFix;
 const choose=t.match(/^櫃檯確認資料持有人:(assoc|county)$/)?.[1];
 if(!t||t.length>440||choose&&prior?.kind!=='contact-holder-split')return null;
 if(!choose&&(!/協會|社會團體/.test(t)||/合作社|信合社|公會|工會|醫療|病歷|失竊|已外洩|通報|法院閱卷|勞動事件|原告/.test(t)))return null;
 const explicitRoster=!choose&&explicitRosterContacts(t);if(explicitRoster)return explicitRoster;
 const bare=!choose&&plainOwnReading(t);if(bare)return bare;
 const minutes=/(?:會員(?:代表)?大會|大會|已備查|已閉會|會議)(?:的)?(?:會議)?紀錄|會議決議內容/;
 const publicOwnMinutes=/(?:縣(?:市)?(?:政)?府|縣府)(?:這邊|那邊|手上|自己|實際|確實|目前|已|所){0,3}(?:持有|保有|保留|保存|保管|留存|收到|已備查)[^,。;!?]{0,14}(?:會員(?:代表)?大會|大會|會議)(?:的)?紀錄|(?:會員(?:代表)?大會|大會|會議)(?:的)?紀錄[^,。;!?]{0,16}(?:縣(?:市)?(?:政)?府|縣府)(?:這邊|那邊|手上|自己|實際|確實|目前|已|所){0,3}(?:持有|保有|保留|保存|保管|留存|收到)/;
 const govRecordOnly=publicOwnMinutes.test(t)&&/(?:申請|請求|閱覽|查閱|調閱|索取|取得|想看|想拿)/.test(t)&&!/(?:不是要|不想|不要|不再|不用)(?:向|跟|找)?(?:縣(?:市)?(?:政)?府|縣府)?(?:申請|請求|閱覽|查閱|調閱|索取|取得)[^,。;!?]{0,18}(?:紀錄|文件)|沒(?:有)?(?:保管|保有|持有|收到)|尚未(?:保管|保有|持有|收到)|(?:還)?不(?:確定|清楚|知道)[^,。;!?]{0,14}(?:是否|有無|有沒有|縣府(?:保管|持有))/.test(t);
 const publicAsk=/(?:向|跟|找|請|由)縣(?:市)?(?:政)?府(?:那邊)?(?:申請|請求|要求|拿|索取|調閱|查閱)|縣(?:市)?(?:政)?府(?:持有|收到|手上|已備查|已收)/;
 const actor=/會員|本人|自己|申請人/;
 const county=choose==='county'||!choose&&(govRecordOnly||publicAsk.test(t)&&minutes.test(t));
 const ownUnclear=!choose&&/(?:不確定|不清楚|還不知|不知道|不知).{0,15}(?:要先|要|是|資料|自己|申請)/.test(t)
   &&/(?:自己|本人).{0,3}(?:個資|資料)/.test(t)&&/縣(?:市)?(?:政)?府/.test(t)&&minutes.test(t);
 const minutesOwn=!choose&&!county&&minutes.test(t)&&/(?:同一|這個|本|我們)協會.{0,14}(?:已|正式|大會)|(?:想|要|請求)(?:查閱|閱覽|看).{0,12}(?:會員|大會)|會員(?:代表)?(?:可以|想|要).{0,8}(?:查閱|閱覽)/.test(t);
 const prep=t.replace(/^(?:我要|我再|我|再|只)?更正(?:上一題|剛才|前面|只改一點)?(?:的(?:目的|請求|意思))?[,:;。！？!?]+/,'');
 const pieces=prep.split(/(?:[。;；!?！？]|另(?:有一件|外(?:我|要)?|問|案)|第[二三23]件)/).filter(Boolean);
 const doingFix=/(?:更正|補正|修改|修正|改成(?:新的?|最新的?)|改回去|改(?:本人|自己|我的)[^,。;!?]{0,17}(?:電話|手機|地址|住址)|(?:他|協會|會方)(?:幫我)?改|把.{0,10}(?:改過來|改正))/;
 const doingRead=/(?:查閱|查詢|查一下|瀏覽|閱覽|(?:想|要|先|請求|讓我)看|索取|取得|(?:要|拿|給|申請).{0,6}(?:影本|副本|複本)|看(?:它|原本|本人|我自己|我的))/;
 const denyNoun=/(?:不是|並非|不要|不想|不用|没有|沒有|並不|不)(?:要|去|再)?(?:申請|請求|取得|要)(?:整份|任何)?(?:複本|副本|複製本|影本)[^,、]{0,5}(?=[,、]|但|只|$)/g;
 const denyFix=/(?:並非|不是|不需要|不要|不想|沒有|沒|不必|不用|並不|暫不|先不|不)(?:打算|想|要求|要|再|請求|申請|辦理){0,4}(?:更正|補正|修改|修正|改(?:電話|地址|個資))[^,、]{0,25}?(?=[,、]|但|而是|只(?:想|要|請求)|$)/g;
 const denyRead=/(?:並非|不是|不需要|不要|不想|沒有|沒|不必|不用|並不|暫不|先不|不)(?:打算|想|要|再|請求|申請){0,4}(?:查閱|閱覽|查詢|看|抄|拿|給我|索取)[^,、]{0,12}(?=[,、]|但|只|$)/g;
 const selfItem=/我在[^,。;!?]{1,10}的(?:電話|手機|地址|住址|聯絡資料)|(?:我(?:本人的?|自己(?:的)?|的|留在|留給)|自家(?:的)?|自己(?:的)?|本人(?:的)?).{0,12}(?:電話|手機|地址|住址|聯絡資料|資料|個資|個人資料)|(?:電話|地址|手機|住址).{0,8}(?:是我|我本人的|我自己的)/;
 let read=choose==='assoc',fix=false;
 let denied=/(?:^|[。;,:])(?:我)?(?:沒有|沒|不曾)(?:要求|請求)(?:改(?:電話|地址|住址|手機)|更正(?:地址|電話|個資))(?=[,、。;!?]|$)/.test(prep);
 for(const piece of pieces){
  if((publicAsk.test(piece)||minutes.test(piece))&&!selfItem.test(piece))continue;
  const own=selfItem.test(piece)||selfItem.test(prep)&&pieces.length===1;
  if(!own)continue;
  const s=piece.replace(declineContactChange,'，').replace(declineContactCopy,'').replace(/(?:並非|不是|不想|不用|不請)(?:要|再|想)?改(?=[,、]|但|而是|只(?:想|要)|$)/g,'').replace(cancelCopy,'').replace(denyNoun,'').replace(denyFix,'').replace(denyRead,'');
  denied||=s!==piece;
  if(doingFix.test(s))fix=true;
  if(doingRead.test(s))read=true;
 }
 if(!choose&&!ownUnclear&&!govRecordOnly&&!(actor.test(prep)&&selfItem.test(prep)&&(read||fix)&&(county||minutesOwn||read&&fix||denied)))return null;
 const county12={title:'政府資訊公開法第12條：受理及准駁期間',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0020026&flno=12'};
 const record12={title:'人民團體會務輔導辦法第12條：會員查閱會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'};
 const steps=[];
 if(read&&!ownUnclear)steps.push(['向持有本人資料的協會查閱','受理後 15 日內作准駁。必要時最多再延 15 日，應以書面通知原因；涉及依法不予提供的例外再個別核對。']);
 if(fix&&!ownUnclear)steps.push(['向持有錯誤資料的協會更正','適當說明哪一項不正確並提供必要佐證。受理後 30 日內作准駁；必要時最多再延 30 日，應以書面通知原因。']);
 if(minutesOwn)steps.push(['如果你是會員：協會自己的會議紀錄另向該協會查閱','會員或會員代表可依規定查閱依法留存的會議紀錄；這不等於可取得全體會員的住址、電話、簽名或公開傳閱原始簽到資料。']);
 if(county||ownUnclear)steps.push(['縣府手上的既有紀錄另向縣府申請','依政府資訊公開法提出，無須是該協會的會員，但仍須符合法定申請資格，且確實為機關持有。縣府受理後 15 日內作准駁，必要時最多延 15 日；涉及應限制或不予提供的個人隱私須依法審查，可以分離時提供其他部分，不發未遮蔽整份名冊。']);
 if(read||fix||ownUnclear)steps.push(['用正式管道、不貼個資','不用把證號、完整電話地址、會員名冊或簽到表貼到小屏或群組。'+(read&&fix?'查閱及更正各從被受理時起算，不共用最早的詢問日期。':'')]);
 const fast=ownUnclear?'看自己聯絡資料，要找實際持有的協會；若要申請縣府已持有的會議紀錄，則找縣府。你要哪一種？':[
 read?'查閱本人資料：受理後 15 日內准駁。':'',fix?'更正本人資料：受理後 30 日內准駁。':'',minutesOwn?'會員大會會議紀錄是另一件事，可向協會提出查閱。':'',county?'縣府所持會議紀錄另向縣府申請，受理後 15 日內准駁。':''
 ].filter(Boolean).join(' ');
 return {direct:true,guarded:true,category:'一般協會｜個資與會議紀錄',title:'先分資料由誰持有，再按各項申請計算',summary:fast,steps,refs:[...(read?[pd(10)]:[]),...(fix?[pd(11)]:[]),...(read||fix||ownUnclear?[pd(13)]:[]),...(minutesOwn?[record12]:[]),...(county||ownUnclear?[county12,publicRef]:[])],
 subjectAccessContext:ownUnclear?{kind:'contact-holder-split'}:null,
 ...(ownUnclear?{choiceHeading:'您要查哪一類資料？',choices:[{label:'向協會查閱我本人的資料',question:'櫃檯確認資料持有人:assoc'},{label:'向縣府申請它持有的會議紀錄',question:'櫃檯確認資料持有人:county'}]}:{}),questionState:{focus:'compound'}};
}

if(typeof module==='object'&&module.exports)module.exports={route,explicitPrivateContactSplit};
else {root.verifiedPersonalCopyAndMinutes=personalCopyAndMinutes;root.verifiedAssociationOwnContactPriority=route;root.verifiedPrivateContactSplit=explicitPrivateContactSplit;}
})(typeof window!=='undefined'?window:globalThis);
