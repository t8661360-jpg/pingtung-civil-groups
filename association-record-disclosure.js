(function(root){
 "use strict";
 const group=/協會|社會團體|人民團體|社團法人|商業同業公會|工業會/;
 const specialized=/合作社|信合社|農會|漁會|工會|公會|工業會|社區發展協會|管委會|基金會/;
 const deny=/(?:不是|並非|不屬於)(?:一般|普通|商業同業|職業|信用)?(?:合作社|信合社|農會|漁會|工會|商業同業公會|公會|工業會|社區發展協會|管委會|基金會)/g;
 const disclose=/上網|公開|張貼|貼在|貼到|貼出|放網路|全發|整批寄|轉傳|全體傳|全部分享|下載|拍照帶走|發布/;
 const read=/查閱|閱覽|調閱|現場看|本人.{0,6}(?:看|查看)|現場查|想看/;
 const minutes=/會議(?:紀)?錄|會議決議|大會決議|理事會決議|理監事聯席|會議紀錄|原決議|章程/;
 const list=/名冊|簽到簿|簽到表|出席名單|委託書/;
 const data=/個資|電話|住址|地址|姓名|聯絡資料|候選資料|申訴單|投票內容|個別選票|個別.{0,4}選票|醫療證明|病歷|健康檢查|未成年.{0,8}(?:資料|個資)|會費紀錄|帳簿|查帳照片|錄影/;
 const med=/醫療證明|病歷|健康檢查/;
 const sensitive=/未成年|志工.{0,10}(?:個資|資料)|申訴單/;
 const ballot=/投票內容|個別.{0,9}(?:選票|表決|票件)|無記名|選票/;
 const reset=/^(?:新題|新問題|換題|換一題|換個問題|另外一題)/;
 const notPublic=/(?:不是|並非|不會|不打算|不要|不用|不想|不會也不應)(?:要|把|將|去)?(?:放(?:上|到)?網(?:路)?|上網|公開|傳(?:送|出去)?|下載)|只(?:想|是|要).{0,12}(?:現場|查閱|閱覽).{0,14}(?:看|決議|章程|紀錄)/;
 const law=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 const memberIdentity=/我(?:本人)?(?:目前|仍然|仍|現在|還|就是|依然|是|都還){0,3}是?(?:本會|協會|這個協會|該會|一般協會)?(?:的)?(?:現任|正式|現有|在籍|有效)?會員(?:代表)?|我(?:本人)?(?:在|是).{0,12}(?:現任|正式|現有|在籍|有效)會員(?:代表)?/;
 const memberOpposite=/(?:不是|已不是|不再是|並非)(?:本會|協會|該會)?(?:的)?(?:現任|目前|正式)?會員|已(?:經)?退會|前會員|沒有會員資格|非會員|尚未入會/;
 const minutesKind=/理監事(?:會)?(?:聯席|一起開|合開)|理事會|監事會|(?:臨時|定期)?會員(?:代表)?大會|(?:臨時|定期)大會/;
 const memberReader=/(?:本會|協會)(?:的)?(?:現任|在籍|正式)會員|(?:現任|在籍|正式)會員(?=問|想|要|希望|能否|可不可以|說|只要|打算)|協會會員(?:代表)?(?=只要|想翻|想查|想看|要看|能否)/;
 const decisions=/決議|議案|(?:理監事(?:會)?聯席|理事會|監事會|(?:臨時|定期)(?:會員)?大會).{0,10}(?:記載|決定|通過|結論)|會議(?:紀錄|記錄)|(?:理事會|監事會|大會)(?:的)?(?:紀錄|記錄)|(?:想看|只看|想查|要查|只查|要看).{0,18}(?:怎麼|如何|到底|有沒有|最後|當時).{0,12}(?:決定|處理|討論|通過)/;
 const wantsReview=/查閱|閱覽|調閱|要查|想查|只查|能查|可以查|想看|只看|要看|看決議|看紀錄|在會址看|看(?:大會|理事會|監事會)|查看|想翻|翻紀錄|去看|約.{0,4}去看|只要.{0,25}決議|(?:只想|只要)抄(?:自己|本人).{0,8}(?:那|這)一段/;
 const narrowReview=/不(?:是要|是|要|用|看|想看|需要|必|要求|拿).{0,12}(?:住址|地址|簽到|電話|姓名|個資|名冊|副本|影印|收據|憑證|原始帳|帳本)|只(?:要|想)?(?:在.{0,8})?看(?:決議|紀錄)|只給.{0,12}(?:收件|備查|函號)|(?:備查|收件|函號).{0,15}(?:代替|算有|算查閱|能當)|(?:電話|簽到|個資|住址|地址|姓名).{0,5}(?:不用|不必|不需要|不要)|不(?:涉及|要|拿|用|需要).{0,14}(?:別人|他人|完整附件)/;
 function memberMinuteVisit(q,previous){
   if(memberOpposite.test(q)||specialized.test(q.replace(deny,'')))return null;
   if(/(?:向|跟|到)(?:屏東)?(?:縣府|縣政府|公所|主管機關)(?:正式)?(?:申請|調閱|請求|查閱|索取)|政府資訊公開|個人資料保護法|確定只要查本人資料/.test(q))return null;
   const explicit=q.replace(/(?:不是|不要|不用|不看|不想看|不拿|不要求|不需要)(?:要|用|去|看|調|取得|拿)?(?:別人的|他人的|其他人的)?(?:未遮蔽的?|完整的?)?(?:副本|影印|複製|轉傳|上網|公開|電郵|原始(?:帳本|銀行資料|帳證|憑證|收據))/g,'');
   if(/(?:上網|公開|電郵|寄送|轉傳|影印|副本|複製|要.{0,3}(?:銀行|原始憑證|原始收據))/.test(explicit)||/(?:不是|並非)(?:要|在問)?(?:查閱|調閱|查|看|閱覽)(?:會議|會員大會|臨時(?:會員)?大會|決議|紀錄)/.test(q))return null;
   const positive=q.replace(/(?:而不是|不是|並非|不查|不是看)(?:要|在問)?(?:理監事聯席(?:會議|會)?|理事會|監事會|(?:臨時|定期)?會員(?:代表)?大會|臨時大會|定期大會)/g,'');
   const allKind=positive.match(minutesKind)?.[0];
   const kind=allKind?.startsWith('理監事')?'理監事聯席會議':allKind==='臨時大會'?'臨時會員大會':allKind==='定期大會'?'定期會員大會':allKind;
   const first=group.test(q)&&(memberIdentity.test(q)||memberReader.test(q))&&wantsReview.test(q)&&decisions.test(q)&&narrowReview.test(q);
   const follow=previous?.memberMinuteVisit&&/^(?:更正|是|不是|那|補充|改成|我只|可以|地點)/.test(q)&&((wantsReview.test(q)&&decisions.test(q))||kind&&/更正|不是|改成/.test(q)&&/紀錄|記錄|決議|抄(?:自己|本人)|查閱|會址看|函號/.test(q)||/在哪裡|約協會|約時間|會址看|收件號|備查號|函號/.test(q));
   if(!first&&!follow)return null;
   const target=kind||previous?.minuteKind||'相關會議';
   return {direct:true,questionState:{focus:'association-member-meeting-minute-visit'},category:'協會會務｜會員查閱會議紀錄',title:'會員可向協會查閱'+target+'紀錄',summary:'可以向協會查閱已留存的'+target+'紀錄，核對您要看的議案和決議。縣府備查函號或收件號不是實際提供查閱，不能代替讓會員查閱。',steps:[
     ['先約查閱時間，說清楚要看哪次、哪一案','向協會說明會議種類、日期或議案，請協會安排查閱時間和地點。可以詢問能否在會址看，不必為了查閱先向縣府申請文件。若不知道日期，可先用議案或大約時間請協會協助辨認。'],
     ['不用把別人的簽到或聯絡資料一起給出','保留要查的決議內容；可分開處理或遮蔽與查閱目的無關的姓名、住址或簽名等資料，不因遮蔽而妨礙法定查閱。查決議不是以監事身分查帳，也不等於取得原始帳證、未遮蔽副本或可以對外轉傳。'],
     ['如果只給函號、一直不安排','可書面重申要看的是協會保存的會議紀錄、不是要拿附件或縣府公文，保留請求和回覆。如仍拒絕查閱，可向主管機關反映。']
   ],refs:[law('人民團體會務輔導辦法第12條：會議紀錄留存與會員查閱','D0020094',12),law('個人資料保護法第5條：特定目的及必要範圍','I0050021',5)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],associationDisclosureRecordContext:{ordinary:true,memberMinuteVisit:true,minuteKind:target}};
 }
 function route(question,previous){
   const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
   if(!q||q.length>480||reset.test(q)||/^(?:我要報警|緊急求救)/.test(q))return null;
   const minuteVisit=memberMinuteVisit(q,previous);
   if(minuteVisit)return minuteVisit;
   const grp=group.test(q);
   const carry=!!previous&&/^(?:更正|補充|不是|如果|那|只|改問理事會)/.test(q)&&((read.test(q)&&minutes.test(q))||(disclose.test(q)&&(list.test(q)||data.test(q))));
   if(!grp&&!carry)return null;
   if(!(disclose.test(q)&&(list.test(q)||data.test(q))||carry&&read.test(q)&&minutes.test(q)))return null;
   const org=grp?!specialized.test(q.replace(deny,'')):previous.ordinary;
   const viewing=read.test(q)&&minutes.test(q)&&notPublic.test(q);
   const refs=[law('個人資料保護法第5條：特定目的及必要範圍','I0050021',5),law('個人資料保護法第20條：非公務機關利用個資','I0050021',20)];
   if(med.test(q))refs.push(law('個人資料保護法第6條：醫療等個資','I0050021',6));
   if(org)refs.push(law('人民團體會務輔導辦法第10條：應出席名冊提供會員閱覽','D0020094',10),law('人民團體會務輔導辦法第12條：會議紀錄留存與會員查閱','D0020094',12));
   const viewingText=org?'一般協會應提供會員（代表）查閱依法留存的會議紀錄，會員可向協會確認所需的章程版本和決議。可安排有權人員在場，分開提供適用的文件；不把無關的個資當成查閱必要項目，也不要用遮蔽不當妨礙法定查閱。':'向該團體受理窗口確認成員身分、文件和依據。先核對本團體適用的專法及章程，不能直接套用一般協會規定；如只需要決議或章程，先分開保留，不出示無關資料。';
   const steps=[
     ['先分公開與限定查閱',viewingText],
     ['名冊不等於網路公告',org?'一般協會的應出席名冊依法應提供會員閱覽，但這不等於可以公開網路、整批寄送，或交出完整簽到簿、委託書、收費紀錄。確認閱覽對象、用途與必要範圍；若另需提供複本或公告，先確認依據，再按用途處理。':'成員名冊、會費與出席資料是否有特定公告或查閱規定，按該團體適用規則核對；如須公告決議，優先提供不含無關個資的版本，不附可識別個人的原始附件。']
   ];
   if(ballot.test(q))steps.push(['候選資料和個別選票分開','依法需要公告的候選資訊或結果，依適用規定及必要欄位辦理；不把無記名選票和投票人對應，也不因決議可查就公開原始票件。']);
   if(med.test(q)||sensitive.test(q))steps.push(['醫療、未成年及申訴資料另外管控','醫療證明可能涉及第6條個資，須按適用例外及安全維護要求處理，不能當成一般會務附件上網。未成年或申訴材料須另核對必要性、授權及安全，不公開足以識別個人的原件；對外只需統計或結論時，改用確實無法識別個人的摘要。']);
   if(/查帳|帳簿|傳票|會費紀錄/.test(q))steps.push(['查帳不等於把財務原件公開','財務查核依該組織的職權與程序。對外只需說明決議或彙整數字時，不把含個資的帳簿、查帳照片或憑證一併公開。']);
   return {direct:true,questionState:{focus:'cross-association-record-disclosure'},category:'會務與個資｜公開、查閱與留存分開',title:viewing?'會員現場查閱，與上網公開是兩件事':'不要把可識別個人的會務資料整批上網或轉傳',summary:viewing?viewingText:'不應把這些資料整批公開。若會員只想看章程和決議，先按身分與規定安排查閱。依法須閱覽或公告的文件、會內資料和醫療等受限制的個資，分開處理；有法定依據也只提供必要範圍。',steps,refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],associationDisclosureRecordContext:{ordinary:org}};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationRecordDisclosure=route;
})(typeof window==='object'?window:globalThis);
