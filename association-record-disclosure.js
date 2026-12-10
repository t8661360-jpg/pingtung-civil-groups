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
  if(root.RegistryCountIntent?.publicListClaim(question))return null;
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
 function salaryRecordDisclosure(question,prior){
   const t=String(question??'').normalize('NFKC').replace(/\s+/g,'');
   if(!t||t.length>490||/急救|救護車|離職欠薪|職場霸凌|勞資調解|投票內容|家暴|醫療證明|病歷|未成年/.test(t))return null;
   const clear=t.replace(/(?:不是在問|不是|並非|非屬)(?:商業(?:同業)?公會|工業(?:同業)?公會|工業會|公會|(?:信用)?合作社)/g,'');
   if(specialized.test(clear)||/^(?:更正|補充)[,，:：]?(?:已退會|我是前會員)/.test(t))return null;
   const scope=/(?:一般|普通)?協會|(?:一般)?社會團體/.test(clear);
   const same=!!prior?.salaryPrivacy&&/^(?:更正|補充|那|所以|如果|這樣)/.test(t)&&!/(?:不談|不是|改問).{0,8}(?:薪資|公開|協會)/.test(t);
   if(!scope&&!same)return null;
   const clean=clear.replace(/(?:不公開|不上網|不轉傳|不外流)(?=[員工薪水個資原始名冊簽到、，,。；？！]|$)/g,'').replace(/(?:不用|不要|不想|沒有打算|不會|不是要|並非要)(?:把|將)?[^，,。；;？！]{0,18}(?:公開|上網|上傳公網|貼到群組)/g,'');
   if(!/薪資|薪水|薪酬|個別員工.{0,6}報酬|員工.{0,6}薪金/.test(clean)||!/上網|上傳|公網|公開|(?:貼|放|傳).{0,8}(?:群組|網站|網頁)|轉傳|全體.{0,6}(?:群組|分享)/.test(clean))return null;
   if(/不能辨識個人|不可識別個人|匿名總額|彙總薪資/.test(clean)&&/只有|僅有|只(?:公告|公布|提供|公開)/.test(clean)&&!/逐筆|未遮蔽/.test(clean))return null;
   const own=/(?:只|僅).{0,7}(?:我自己的|自己那|本人的)|我是薪資當事人/.test(clean);
   if(own&&!/全員|其他人|逐筆|員工的|該員工/.test(clean))return null;
   const issues=/決議|紀錄|記錄|監事|會長|理事長|同意|備查|查閱|政府|縣府|會員/.test(clean);
   if(!issues)return null;
   const steps=[
     ['先不要上傳可識別個人的薪資、聯絡資料或簽到原件','一般協會使用個資須有依據，且限於目的所需。會長、理事長或大會同意，不等於可代替資料當事人同意；主管機關收到或備查，也不是准許對外公開。若確有公開義務，先核對法令、對象、欄位與範圍；否則先用不能辨認個人的彙總金額或遮蔽後的決議摘要。'],
     ['現任會員向協會查議案決議，不必等縣府回函','會員（會員代表）可向協會約查依法留存的大會、理事會、監事會或理監事聯席紀錄。寫明會議、日期或議案即可先申請。不等同任意拍整套、帶走未遮蔽副本或取得逐筆薪資及原始帳證；如要取副本，先請協會確認範圍及必要遮蔽。縣府持有的公文或附件，另由持有機關依法處理。'],
     ['監事查帳與一般會員查決議是兩件事','社會團體財務處理辦法第22條由監事會依職權查核，可按查核議題和本會程序核對必要的帳簿、憑證及薪資支付依據。不要因此把原件拿去公開，或讓未經授權的會員直接查整套明細。'],
     ['核身夠用就好；有爭議留書面','可先問能否在會址出示證件或用會員資料核對；不要把身分證影本貼群組或把原件傳到公開表單。若協會說必須留影本，可先問用途、必要性、保管方式與替代方案。仍拒絕安排查閱或有不當公開的疑慮，可先書面請協會處理、留存回覆，必要時向原主管機關反映。']
   ];
   return {direct:true,category:'一般協會｜薪資個資與會議紀錄',title:'不要公開可識別的薪資明細；會員可另向協會查決議',summary:'不要把可辨識員工的逐筆薪資、聯絡電話或未遮蔽簽到表放上網。理事長同意、表決通過或縣府備查不等於有公開依據。要查決議，現任會員可以向協會預約，不必等主管機關回函。',steps,refs:[law('個人資料保護法第5條：特定目的和必要範圍','I0050021',5),law('個人資料保護法第19條：蒐集或處理','I0050021',19),law('個人資料保護法第20條：非公務機關利用','I0050021',20),law('人民團體會務輔導辦法第12條：會議紀錄','D0020094',12),law('社會團體財務處理辦法第22條：監事會查核','D0050097',22)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],associationDisclosureRecordContext:{salaryPrivacy:true},questionState:{focus:'cross-association-salary-record-privacy'}};
 }
 function memberAccessScope(question,previous){
   const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
   if(!q||q.length>360||/急救|家暴|涉及選票|改選資格|薪資.{0,10}(?:公開|上網)|醫療證明|未成年/.test(q))return null;
   const t=q.replace(/(?:不是|並非)(?:工業(?:同業)?公會|商業(?:同業)?公會|合作社|公會)/g,'');
   if(specialized.test(t)||memberOpposite.test(t.replace(/(?:不是|不問|不查)會員(?:代表)?大會/g,''))||/我(?:已|是|為)?(?:退會|離會|離開協會)|原會員|只問本人資料|只看我自己的資料|只想更正/.test(t))return null;
   const current=/(?:現任|普通|一般|正式|在籍)會員|(?:我|我們)是.{0,10}會員|(?:協會|社會團體)(?:的)?會員|會員(?:代表)?(?:想|只|要|可否|可以|能不能|能否)/.test(t)||memberIdentity.test(t);
   const first=/(?:一般|普通)?協會|(?:一般)?社會團體/.test(t)&&current;
   const follow=!!previous?.memberFileAccess&&/^(?:更正|改一下|補充|那|可否|如果|所以)/.test(t)&&!/換題|新問題|新案/.test(t);
   if(!first&&!follow)return null;
   const wants=/(?:約|先約|預約|當面|會所|會址|會裡|會內|向協會|會方).{0,14}(?:查|看|閱)|會員.{0,12}(?:看|查|閱)|想看|只看|只想看|找會內還是縣府|應找誰查|想閱覽|可否先閱覽|(?:先|可以|可否|能不能|能)約/.test(t);
   const detailed=/(?:等|尚未|還沒|沒收到|未收到|先拿|先看).{0,12}(?:回函|備查函|核備函|送縣府|報縣府)|(?:回函|備查|核備).{0,8}(?:才|沒|不給看)|核身|當場驗證|面驗|當面核對|出示證件|出示身分證|證件影本|身分證影本|證件雙面|拍.{0,7}(?:原始|簽到)|官方副本/.test(t);
   if(!wants||!detailed||!/決議|會議(?:紀錄|記錄)|監事會紀錄|理事會紀錄/.test(t))return null;
   if(/只(?:向|到)(?:縣府|縣政府|公所)|只申請縣府持有|只想查政府資料/.test(t))return null;
   const so=t.replace(/(?:不是|不問|不查)(?:理事會|監事會|會員(?:代表)?大會|理監事聯席會議)/g,'');
   const meeting=so.match(minutesKind)?.[0]||so.match(/決算大會|年度大會/)?.[0]||(follow?previous?.minuteKind:null)||'相關會議';
   return {direct:true,category:'一般協會｜會員查閱與核身',title:'向協會約查'+meeting+'紀錄，不必等縣府回函',summary:'現任會員或會員代表可以先向協會預約，查閱已留存的'+meeting+'紀錄或其中一項決議。協會尚未送件、縣府還沒回函或只提供收件號，都不取代會內依法安排查閱。',steps:[
     ['先說要看哪個決議','告知協會會議種類、日期和議案。可問是否能在會所查閱，只看需要的決議。一般會員大會的會議紀錄，從實際閉會後三十日內報主管機關備查；理事會、監事會或聯席紀錄不一律比照三十日，只有依法須報核的事項另行辦理。'],
     ['出示證件核對，可先詢問這種做法','協會可用必要的方式確認會員身分；可先問能否當面出示證件或比對既有會員資料。若表示一定要留影本，請對方說明用途、必要性、保存及替代方式。請勿在群組或不明表單上傳證件雙面。'],
     ['查閱、拍照副本及縣府資料分開','副本、拍攝或攜出原始簽到表，不能單憑查閱權當然取得。可以先問有無該項決議的抄錄、遮蔽或摘錄，避免帶走他人的電話、住址與簽名；必要遮蔽不能用來阻止法定查閱。向縣府要求取得它確實持有的文件，則是另一項資訊申請。'],
     ['會方仍不安排，留書面與回覆','可書面向協會說明要看的紀錄及希望的核對方式；如果只給函號或一直拒絕現任會員依法查閱，可保留回覆向原主管機關反映。']
   ],refs:[law('人民團體會務輔導辦法第12條：會議紀錄留存與查閱','D0020094',12),law('個人資料保護法第5條：核身與資料必要範圍','I0050021',5),law('政府資訊公開法第9條：申請政府資訊的資格','I0020026',9)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],associationDisclosureRecordContext:{ordinary:true,memberFileAccess:true,memberMinuteVisit:true,minuteKind:meeting},questionState:{focus:'cross-association-meeting-member-access'}};
 }
 function associationVoucherAudit(q,previous){
  const cleaned=q.replace(/(?:不是|並非)(?:問|要問|屬於)?(?:的)?(?:商業(?:同業)?公會|職業公會|普通合作社|合作社|工業會)/g,'');
  if(specialized.test(cleaned)||/^(?:換題|換個問題|新問題|另問)|(?:我是|改成|更正).{0,6}(?:一般會員|前會員)|不是監事|兼任|兼做|兼管|自己經手|(?:更正|刪除)(?:我|本人)的|稅務查核|政府資訊公開|主管機關抽查|已經.{0,12}(?:誤傳|外流)|個資外洩/.test(cleaned))return null;
  const org=/協會|社會團體|社團法人/.test(cleaned);
  const role=/監事(?:會)?(?:想|要|正在|在|能|可|受託|依職權)|(?:是|身為|擔任)(?:本會|該會)?監事|監事會.{0,12}(?:查核|核帳|核對)/.test(cleaned);
  const audit=/(?:對|核|查)(?:去年的?|這筆|這一筆|年度|決算|收支|歷年|本會|協會的?){0,2}(?:帳|款|支出|原始|憑證|單據)|查核|審核|查(?:支付|付款)憑證|看(?:付款|支付|原始)憑證/.test(cleaned);
  const records=/憑證|單據|收據|帳號|存摺|轉帳|傳票|支出明細|原件/.test(cleaned);
  const follow=!!previous?.voucherAudit&&/^(?:那|所以|補充|如果|不過|只)/.test(cleaned)&&records&&/帳號|遮|群組|原件|副本/.test(cleaned);
  if(!(org&&role&&audit&&records)&&!follow)return null;
  return {direct:true,guarded:true,category:'一般協會｜監事查帳及憑證保護',title:'監事會可查必要憑證，不要把整份原件傳會員群組',
   summary:'可以依監事會的財務查核程序核對必要的付款或原始憑證。這不等於可以把整份未遮蔽資料傳到會員群組；對會員說明時，優先用彙整數字或有依據且限於必要範圍的遮蔽副本。',
   steps:[
    ['查核時先列明要核對的款項','依監事會程序請會方安排查核，核對支出傳票、原始憑證與付款紀錄。把核對範圍、差異和查核結果記在紀錄裡。是監事會依法查核，不是個別監事可以自行把整套原件攜出或轉傳。'],
    ['只在副本遮蔽，原件完整保留','提供副本前先確認有無依據及對象；與說明無關的銀行帳號、簽名與聯絡資料，可整欄遮掉。保留足以說明事項的日期、項目、金額。輸出後再開一次，確認遮住的內容不能靠移除圖層或複製文字還原，不要改動原始憑證。'],
    ['會員查閱會議紀錄是另一條路','會員若要核對大會通過了什麼，可向協會申請依法留存的會議紀錄；這與監事會核對原始付款憑證不同。不要用群組轉傳代替依法查閱。']
   ],
   refs:[law('社會團體財務處理辦法第22條：監事會查核','D0050097',22),law('社會團體財務處理辦法第21條：帳證保存','D0050097',21),law('人民團體會務輔導辦法第12條：會員查閱會議紀錄','D0020094',12),law('個人資料保護法第5條：必要範圍','I0050021',5),law('個人資料保護法第20條：非公務機關利用個資','I0050021',20)],
   associationDisclosureRecordContext:{voucherAudit:true},questionState:{focus:'association-voucher-audit'}};
 }
 function verifiedPlainMinuteRequest(input,prior){
  const q=String(input??'').normalize('NFKC').replace(/\s+/g,'');
  if(!q||q.length>400||/^(?:另問|新題|新問題|換題|換個問題|換一題)|前會員|已(?:經)?退會|不再是會員|不是會員(?:了|身分)|合作社|工業會|公會|工會|公司|社區發展協會|法院|才想入會|申請入會|請求資訊公開|政資法|(?:向|跟|到)(?:屏東)?(?:縣府|縣政府|公所|主管機關)(?:申請|索取|調閱)|個別選票|誤寄|外流|外洩|更正.{0,9}(?:地址|手機|電話號碼)|搬會址|會址.{0,6}(?:變更|搬遷)|原始憑證|監事核帳/.test(q))return null;
  const assoc=/協會|社會團體/.test(q);
  const follow=!!prior?.plainMinute&&/^(?:不是|更正|那|補充|如果|我只想|改問)/.test(q);
  if(!assoc&&!follow)return null;
  const member=/我是.{0,12}會員|(?:我會員|現任會員|在籍會員|正式會員|會員(?:代表)?)(?:只想|只要|想|可|能|向|到|去|查)|(?:一般)?協會的?會員|我只是現任會員|身為(?:本會|協會)?會員|(?:(?:我|本人)(?:一般|普通)?協會)?(?:還|仍|尚)在籍/.test(q);
  const decisionsHere=/(?:決議|會議紀錄|會議記錄|會議結果|表決結果|投完章程|已表決的)/.test(q);
  const see=/(?:想|只|要|能|可以|先|讓|不讓|不給|去).{0,11}(?:查|看|閱)|怎麼約|如何約|先閱|給我看|給會員看/.test(q);
  const issue=/函號|收件號|回函|回公文|備查|30天|三十天|三十日|核身|留影本|不讓|不給|沒有紀錄可看|只公布|只有表決結果/.test(q);
  const yes=q.replace(/(?:而)?(?:不是|並非|不查|不問|不是要看)(?:要|在問)?(?:理監事聯席(?:會議)?|理事會|監事會|(?:臨時|定期)?(?:會員(?:代表)?)?大會)(?:紀錄)?/g,'');
  const k=yes.match(/理監事聯席(?:會議)?|監事會|理事會|(?:臨時|定期)?(?:會員(?:代表)?)?大會/)?.[0];
  const plainRead=Boolean(k&&/(?:看|查|閱|翻).{0,9}(?:決議|會議(?:紀錄|記錄))/.test(yes)&&!/(?:誰能|誰可|公開|補簽|補製|改選|發通知|通知期限|會費|活動|選舉|表決門檻|重新表決|主席權限|幾個人)/.test(yes));
  if(!(decisionsHere&&(see||plainRead)&&(issue||plainRead)&&(member||follow)))return null;
  const rawKind=k||(follow?prior.plainMinuteKind:null);
  const kind=rawKind&&/大會/.test(rawKind)&&!rawKind.includes('會員')?rawKind.replace('大會','會員大會'):rawKind;
  const assembly=kind&&kind.includes('大會'),title=kind||'相關會議';
  const clock=assembly?'會員（會員代表）大會紀錄應在實際閉會後30日內報主管機關備查，不從承辦收到或回函那天起算。':kind?'這是'+title+'，不一律比照會員大會的閉會後30日；只有決議依法另須報核時，按該事項規定辦理。':'會員大會是閉會後30日報備；如果是理事會、監事會或聯席會議，則依決議事項有沒有另須報核分開看。';
  return {direct:true,guarded:true,category:'一般協會｜會員查閱會議紀錄',title:'向協會約查'+title+'紀錄，不必等縣府回函',summary:'現任會員可向協會約查依法留存的'+title+'紀錄。協會的收件號、備查函號或只公布票數，不代替實際提供查閱。'+clock,
   steps:[
    ['寫明哪次會議與哪一項決議','可聯絡協會指定的會務窗口，寫明大約日期、議案和要查的範圍，先問能否到會址看。如果真的沒有作成原紀錄，請協會查明並用現存資料補正，保留原有材料，不可虛構會議紀錄、日期或表決結果。'],
    ['問能否當面核對身分，不在群組貼證件','協會可用必要方式核對會員資格。可先問能否當面出示證件或核對既有會籍；不推定一律要留影本。這是查紀錄，不等於拿整份名冊或其他會員不相關的電話、住址。'],
    ['查閱與報送各自處理',clock+' 如果會方不安排依法查閱，可留存書面請求及回覆，再請原主管機關協助。']],
   refs:[law('人民團體會務輔導辦法第12條：紀錄、查閱及備查','D0020094',12),law('個人資料保護法第5條：必要範圍','I0050021',5)],associationDisclosureRecordContext:{plainMinute:true,plainMinuteKind:kind},questionState:{focus:'verified-plain-member-minute'}};
 }
 function supervisorAuditCorrection(question,prior){
  const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  const t=q.replace(deny,'');
  if(!t||t.length>350||specialized.test(t)||/薪資|保險理賠|稅務|(?:確定|已經).{0,12}(?:誤寄|外洩|誤傳|外流)|政府資訊公開|年度決算.{0,12}(?:核退|不通過)|新題|行政處分/.test(t))return null;
  const supervisor=/監事(?:會)?/.test(t)&&!/(?:不是|並非)(?:協會(?:的)?)?監事(?:會)?(?=[,。;]|而是|$)/.test(t);
  const finance=/錢.{0,4}花|帳|財務|財報|收支|憑證|收據|花費|付款|經費|支出/.test(t);
  const audit=/查核|查核憑證|糾正|不當|有問題|不對|違規|發現|看出|已讀不理|不處理|沒處理|不回應|帶去大會|提會員大會/.test(t);
  const direct=/協會|社會團體|人民團體|社團法人/.test(t)&&supervisor&&finance&&audit;
  const follow=prior?.supervisorAudit===true&&/^(?:補充|更正|那|如果|剛才|剛剛)/.test(t)&&!/另問|換題|我只是會員|改成會員|單純會員|不是監事/.test(t)&&/(?:不理|沒處理|不處理|不回應|交給理事會|送理事會|給理事會|能不能提大會|可否提大會|放群組|貼群組|收據|憑證)/.test(t);
  if(!direct&&!follow)return null;
  const unsent=/(?:尚|還|仍|目前)?(?:未|沒|沒有)(?:把|將|正式|曾|已經)?[^,。;]{0,23}(?:送|交|給|交付|發函)[^,。;]{0,12}理事會|(?:糾正意見|這份糾正)[^,。;]{0,12}(?:還沒|尚未)送/.test(t);
  const given=!unsent&&(/(?:已經|已|剛|用書面|書面)[^，。；,;]{0,16}(?:送|給|交|向|提(?:出)?|發函)[^，。；,;]{0,9}理事會|(?:對|向)理事會.{0,12}(?:已(?:經)?提出|提出正式)糾正/.test(t));
  const carry=follow&&!direct;
  const resolved=/(?:不是|並非)(?:不理|未處理|沒處理)|(?:理事會|對方)(?:現在|其實|已經|已)(?:有回覆|回了|處理了|完成處理)/.test(t);
  const stalled=!unsent&&!resolved&&(/(?:已讀不理|不處理|沒處理|未處理|不理|不回應)/.test(t)||!!(carry&&prior.stalled));
  const summary=unsent?'還沒送的話，現在先由監事會把糾正意見送理事會處理。送達後若理事會不處理，才提會員（代表）大會審議。':stalled&&(given||carry&&prior.given)?'監事會已把糾正意見送理事會，理事會沒有處理時，監事會可以提會員（代表）大會審議；不是監事個人直接撤銷理事會決議。':'監事會查到不當支出，要先把糾正意見送理事會處理。理事會不處理，監事會才可提會員（代表）大會審議。';
  const hasRecords=/憑證|付款|收據|原件|原本|帶回家/.test(t),hasData=/群組|上網|公開|轉傳|電話|住址|個資|受補助人/.test(t);
  const steps=[['先由監事會核對並留書面紀錄','核對是哪筆經費、有何差異及依據，記下查核日期、監事會意見及送達理事會的情況；把糾正意見送理事會處理，不能以監事個人口頭指示取代理事會決議。'],['理事會未處理再提大會審議','由監事會把查核結果、糾正意見、理事會有無回覆及建議處理方向提會員（代表）大會，並按章程和召集程序列入議程。向縣府反映與團體內部糾正是兩件事，不表示主管機關必定抽查、撤銷或代為召集。']];
  if(/每次|每回|平常收支|例行|不(?:是|等).{0,10}(?:年底|年度決算)|要不要等年底/.test(t))steps.unshift(['經費和工作進度每次都要審','每次理事會都應提出經費收支和工作執行情形審議，再由理事會送監事會監察，不是等年度決算才查。']);
  if(/(?:誰|自己|監事).{0,13}(?:追回|把錢追回)/.test(t))steps.push(['不要自行追回款項','第17條沒有授權監事個人自行追回款項；可先保留憑證，依糾正程序交權責單位處理，是否可求償再依實際事證及法律判斷。']);
  if(hasRecords)steps.push(['可核對必要憑證，不能自行帶走原件','財務查核以監事會職權辦理，可核對必要的傳票、原始憑證與付款紀錄。原件由協會依規保存；不要自行把整套帶回家或替換原件。']);
  if(hasData)steps.push(['對會員說明不等於公開完整個資','不要把完整收據、受補助人電話、住址或帳號貼群組。可用金額、項目等必要資訊，依法需要副本時再確認閱覽對象、依據、必要範圍並適當遮蔽。不需要把個資貼進櫃檯。']);
  return {direct:true,guarded:true,category:'一般協會｜監事會財務糾正',title:'監事會先送理事會處理，未處理再提會員大會',summary,steps,refs:[law('人民團體會務輔導辦法第17條：監察及糾正','D0020094',17),...(hasRecords?[law('社會團體財務處理辦法第21條：憑證保存','D0050097',21),law('社會團體財務處理辦法第22條：監事會查核','D0050097',22)]:[]),...(hasData?[law('個人資料保護法第5條：必要範圍','I0050021',5),law('個人資料保護法第20條：資料利用','I0050021',20)]:[])],associationDisclosureRecordContext:{supervisorAudit:true,stalled,given:!unsent&&(given||!!(carry&&prior.given))},questionState:{focus:'association-supervisor-audit-correction'}};
 }
 const auditPick=/^櫃檯確認查帳身分:(member|supervisor)$/;
 function memberAuditPublicScope(q,previous){
  const t=q.replace(/(?:不是|並非)(?:一般|普通|信用)?(?:合作社|信合社|商業(?:同業)?公會|工會)/g,'');
  if(specialized.test(t)||/(?:已(?:經)?|剛才|不小心|誤傳|錯傳|誤貼|外洩|撤回).{0,12}(?:貼|傳|丟|上網)|已外洩|外洩事故|誤傳|錯傳|誤貼/.test(t))return null;
  const refs=[law('個人資料保護法第5、20條：利用目的與必要範圍','I0050021',20),law('人民團體會務輔導辦法第12條：會員查閱會議紀錄','D0020094',12),law('社會團體財務處理辦法第22條：監事會財務查核','D0050097',22)];
  const next=previous?.auditPublicScope&&!reset.test(t)&&/不公開|不貼|不傳|不放群/.test(t)&&/只想看|只要看|只查|只看|查閱|想查/.test(t)&&/會員(?:代表)?大會(?:的)?(?:紀錄|記錄)|大會紀錄/.test(t);
  if(next)return {direct:true,category:'協會會務｜會員查閱紀錄',title:'不必等縣府回函才向協會查閱大會紀錄',summary:'會員可以向協會查閱已留存的會員大會紀錄。協會尚未送縣府備查，不會取代會內安排查閱。',steps:[['先用書面約查閱','說明要看的年度、會議或議案，請協會安排當面查閱；只查會議紀錄，不必索取或公開他人的電話、帳號。可遮蔽與查閱無關的資料，不因此拒絕法定查閱。'],['若不安排，保留答覆','請會方說明理由；仍拒絕時可保留往來紀錄，向原立案主管機關反映。']],refs,questionState:{focus:'association-audit-public-privacy'},associationDisclosureRecordContext:{auditPublicScope:true}};
  if(!/(?:一般|普通)?協會|(?:一般)?社會團體/.test(t)||memberOpposite.test(t)||!/(?:協會|社會團體)(?:的)?會員|一般會員|正式會員|在籍會員/.test(t))return null;
  if(!/查帳|翻.{0,8}帳|核對.{0,6}帳|看.{0,7}(?:憑證|收支|財報|決算)/.test(t)||!/電話|帳號|地址|住址|身分證|個資/.test(t)||!/憑證|原始資料|帳冊|帳簿|單據|明細|收據/.test(t))return null;
  if(!/公開(?:群|群組|網站|網路)|大家都看得到|所有人都看得到|(?:上網|公佈|公布)|社群平台/.test(t)||!/貼|丟|傳|上網|分享|公開/.test(t)||!/可以|能不能|能否|想|可否|要不要|還沒/.test(t))return null;
  if(/不(?:會|想|打算|要)(?:貼|傳|放|公開|上網)|只(?:想|要)給監事/.test(t))return null;
  return {direct:true,category:'一般協會｜查帳與個資',title:'會員查帳，不等於可以把原始資料貼到公開群',summary:'不要把含他人電話、銀行帳號或其他可辨識資料的原始憑證貼到公開群組或網路。會員查閱、監事會查核與對外公開，是三件不同的事。',steps:[
   ['先向協會指定要核對的資料','可以書面說明要核對的年度、議案或收支項目，向協會查閱已留存的會議紀錄、核對依法公告的收支或詢問決算；不是先拿走全部原件。'],
   ['需要核對原始帳證，交由有權者辦理','監事會可依職權與需要核對帳簿及必要憑證；一般會員並非當然有權帶走、拍攝或分享所有原件。可提供依法可公開的彙整；依法須閱覽資料時，保存原件並遮蔽與目的無關的私人電話或帳號，不妨礙必要查閱。'],
   ['若已經誤送，先不要再轉傳','先限制存取、保留事發紀錄，再依實際範圍查明後續處理；不要把原始檔或個資再貼給小屏。']
  ],refs,questionState:{focus:'association-audit-public-privacy'},associationDisclosureRecordContext:{auditPublicScope:true}};
 }
 function financeAuditAccess(question,previous){
  const q=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  if(!q||q.length>330)return null;
  const memberBank=/協會|社會團體/.test(q)&&!specialized.test(q)&&/(?:一般|普通|只是)(?:的)?會員|(?:我只是|我是)(?:一般|普通)?協會(?:的)?會員/.test(q)&&!/(?:擔任|身為|我(?:同時|也是|是))監事|(?:已|有|持|拿)(?:正式|書面)?授權|法院|檢察|政府資訊公開|自己(?:的)?帳戶|本人(?:的)?帳戶/.test(q)&&/銀行/.test(q)&&/帳戶(?:明細|資料)|銀行(?:交易)?明細|對帳單|匯款(?:資料|明細|紀錄)|交易明細/.test(q)&&/(?:向|從|找|叫|請)銀行|銀行.{0,8}(?:調|給|提供|申請)/.test(q)&&/可(?:不可以|以|否)|能(?:不能|否|直接|向|從|找|調)|可以直接|我要|想/.test(q);
  if(memberBank)return {direct:true,guarded:true,category:'一般協會｜會員查帳與銀行保密',title:'一般會員不能僅憑會籍向銀行調取協會明細',summary:'不行。光憑一般會員身分，不能直接向銀行調取協會存款、整份帳戶明細或他人的匯款資料。',steps:[
   ['向協會提出具體查閱請求','可先列出要核對的年度、款項或議案，向協會查看依法公告的財務收支與留存的大會紀錄；有疑義可請監事會按職權查核，不把監事會查核權當成一般會員可以直接向銀行索取。'],
   ['原始紀錄與對外提供分開','協會依法保留原始帳證；如確有提供依據，按前述目的和必要範圍處理，勿公開他人帳號、聯絡資料或完整匯款紀錄。不要在櫃檯貼帳號或完整單據。']
  ],refs:[law('銀行法第48條：銀行客戶往來資料保密','G0380001',48),law('社會團體財務處理辦法第20條：財務收支公告','D0050097',20),law('社會團體財務處理辦法第22條：監事會財務查核','D0050097',22),law('人民團體會務輔導辦法第12條：會員查閱會議紀錄','D0020094',12)],questionState:{focus:'association-member-bank-records'}};
  const publicScope=memberAuditPublicScope(q,previous);
  if(publicScope)return publicScope;
  const correction=supervisorAuditCorrection(q,previous);
  if(correction)return correction;
  const voucherAudit=associationVoucherAudit(q,previous);
  if(voucherAudit)return voucherAudit;
  const selection=q.match(auditPick)?.[1], previousQuestion=previous?.auditAccessQuestion;
  const t=(selection?previousQuestion||'':q).replace(/(?:不是|並非|與其無關的)(?:本縣)?(?:勞工|職業|商業(?:同業)?|一般)?(?:工會|合作社|公會)/g,'').replace(/不是(?:一般|普通|社區(?:發展)?)協會/g,'');
  if(!t||memberOpposite.test(t.replace(/不是監事|不問會員大會/g,''))||/工會|(?:工業|商業|職業)(?:同業)?公會|合作社|信合社|基金會|農會|漁會|稅務查核|勞資調解|報案|地政|未成年|醫療|行政救濟|查自己的個資|政府資訊公開|法院調查/.test(t))return null;
  const report=/決算|財報|財務報表|收支報表|收支明細|財產清冊|財產目錄|預算表|監事查核意見/;
  const docs=/原始憑證|核銷|憑證|單據|收據|轉帳紀錄|付款|銀行帳|存摺|原帳|原簽名|薪資|薪水|受助|救助家庭|領物家庭/;
  const wants=/想查|要查|想核對|要核對|會員請看|會員要求查|請看|想看|只看|看近|查今年|想拿|要看|先拿|閲覽|閱覽|查閱|調閱|不給|哪些.{0,8}(?:先給|能給|能先提供)|怎麼要求|誰查|能不能先拿/.test(t);
  const priorNarrow=!!previousQuestion&&/^(?:更正|補充|那|我只想|如果|只要)/.test(q)&&!/另問|換題|新題|新問題/.test(q)&&/只(?:想|是|要)?(?:要)?看|不索取|不要個資|不拿正本/.test(t)&&report.test(t);
  const current=/會員|監事|有權查核/.test(t);
  const grp=/協會|社會團體|社團法人/.test(t);
  if(!priorNarrow&&!(grp&&current&&wants&&report.test(t)&&(docs.test(t)||/大會議程|已通過|書面要求|會方拒絕|說不給/.test(t))))return null;
  if(/本人是縣府|我是縣府|只向縣府申請|向主管機關申請資訊/.test(t))return null;
  const asMember=selection==='member'||/不是監事|不當監事|我是會員|正式會員|會員代表|協會會員|社員.{0,9}(?:講錯|說錯)/.test(t);
  const asSupervisor=selection==='supervisor'||(!asMember&&/(?:我是|我們是|以|擔任|身為)(?:本會|該會)?監事/.test(t));
  const narrow=priorNarrow||/只(?:是|想|要){0,2}(?:要)?看.{0,28}(?:議程|決算)|只查.{0,9}(?:財務報表|決算)/.test(t);
  const limited=!asMember&&!asSupervisor;
  const steps=[['先拿適合會員核對的資料','社會團體的財務收支依法定期公告。決算要先送監事會審核，再連同審核結果提會員（代表）大會。請先按年度、會議與款項，向協會查閱依法留存的會議紀錄，或要求財報摘要、已通過的決算及相關審核意見；不要假定已通過，先核對書面決議。']];
  if(!narrow){
   steps.push(['正本查核與提供會員副本是兩件事','監事會依權限安排例行或臨時查核，得依需要核對原帳、付款及憑證；主管機關依法得抽查。會員要看個別付款、原始單據或完整帳戶明細，先說明所需範圍，由會方按法規與章程核對能否提供、可否閱覽或用遮蔽副本。沒有一概全給、或一概不給的規則。']);
   steps.push(['個資不用跟著報表一起交出去','如涉及員工薪資、私人帳號、受助者身分住址、簽名或交易對象，先看權限、用途及必要範圍。對一般會員或對外，可先給彙整或合理遮蔽的副本，原始憑證、完整簽名與對帳紀錄照實保留，不刪原件、不重造單據。']);
   if(/補助|核銷|縣府抽查/.test(t))steps.push(['補助另看核定函和原憑證','請保存核定與變更文件、來源用途、交易憑證、付款及查核紀錄。縣府或補助機關依法依約查核時，依其所需安全送件；補助的核銷正本、收支和公開摘要不是同一份。一般會計帳簿、憑證和表冊於決算程序畢至少保存十年，永久或未結事項例外。']);
  }
  steps.push(['書面列清楚要看什麼','可寫：「我是本會會員，想核對○年度決算、大會通過該案的紀錄及相關查核意見。請告知可查閱的時間；若只能提供不含個資的摘要，也請說明。」如拒絕，請會方說明理由並保留回覆；疑義可提監事會或依法循主管機關管道，別把資料全部轉公開。']);
  const refs=[law('人民團體法第34條：預算與決算程序','D0050091',34),law('人民團體會務輔導辦法第12條：會議紀錄的留存及會員查閱','D0020094',12),law('人民團體會務輔導辦法第17條：監事查核與糾正','D0020094',17),...([20,21,22].map(n=>law('社會團體財務處理辦法第'+n+'條','D0050097',n))),law('個資法第5條：必要範圍','I0050021',5),law('個資法第20條：利用個資','I0050021',20)];
  const lead=asSupervisor?'監事會依法查核；可依職責核對必要原始憑證，與給一般會員或公開網站看的版本不同。':narrow?'可先向協會書面索取依法可提供的年度決算摘要，或約查大會紀錄；不必索取個人帳號及薪資。':'先從依法應公告的財務收支、決算與相關會議紀錄查起；普通會員查閱不等於有權把全部原始憑證或個資帶走，監事會查核是另一件事。';
  return {direct:true,category:'一般協會｜財報查閱與監事查核',title:'會員看財報、監事查原帳、對外公開要分開',summary:lead,steps,refs,associationDisclosureRecordContext:{auditAccessQuestion:selection?previousQuestion:q},questionState:{focus:'cross-association-finance-audit-access'},
   ...(limited&&!narrow&&!selection?{choiceHeading:'你是以哪個身分查這些文件？',choices:[{label:'我是一般會員',question:'櫃檯確認查帳身分:member'},{label:'我是監事，辦理查核',question:'櫃檯確認查帳身分:supervisor'}]}:{})};
 }
 if(typeof module==='object'&&module.exports){module.exports=route;module.exports.salaryRecordDisclosure=salaryRecordDisclosure;module.exports.memberAccessScope=memberAccessScope;module.exports.financeAuditAccess=financeAuditAccess;module.exports.supervisorAuditCorrection=supervisorAuditCorrection;module.exports.plainMinuteRequest=verifiedPlainMinuteRequest;}else {root.verifiedAssociationRecordDisclosure=route;root.verifiedAssociationSalaryRecordPrivacy=salaryRecordDisclosure;root.verifiedAssociationMemberAccessScope=memberAccessScope;root.verifiedAssociationFinanceAuditAccess=financeAuditAccess;root.verifiedPlainMemberMinuteRequest=verifiedPlainMinuteRequest;}
})(typeof window==='object'?window:globalThis);
