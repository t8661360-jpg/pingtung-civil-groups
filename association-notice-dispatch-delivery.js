(function(root){
'use strict';
const refs=[
 {title:'人民團體法第26條：大會通知及緊急送達例外',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=26'},
 {title:'人民團體會務輔導辦法第10、11條：大會及理監事會通知',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'},
 {title:'內政部台內團字第1080040493號：章程規定書面通知',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256748'},
 {title:'內政部台內團字第1080050300號：可證明的通知及相對人可取閱',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256749&sms=12360'},
 {title:'內政部會務輔導辦法第10、11條說明：發送時點與舉證',source:'https://www.puli.gov.tw/attachment/31550_%E4%BA%BA%E6%B0%91%E5%9C%98%E9%AB%94%E6%9C%83%E5%8B%99%E8%BC%94%E5%B0%8E%E8%BE%A6%E6%B3%95%E7%B8%BD%E8%AA%AA%E6%98%8E.pdf'}
];
const faq={title:'內政部 FAQ：12月15日開大會的通知日期例子',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&n=174&page=83&sms=9015'};
const paper=['先查章程和大會通過的通知方式，不限所有團體都須紙本','一般會議可採能證明確實通知的郵寄、電子郵件等方式。章程明定書面或特定方式時，要依章程，不能只在群組公告當作每位應出席者都已收到。通知應含會議種類、時間、地點及議程，對象依審定名冊；以電郵通知可留寄件、收件人清單與退信紀錄，不在聊天室張貼。'];
const read=['有寄件紀錄，不等於退信或寄錯也有通知','內政部就一般大會通知的時點採發送日觀點，但也要求團體發生爭議時舉證；通知須使相對人可以取閱。不是要每位會員都回覆或點開才有效；若退信、地址錯誤或根本沒寄給應出席人，儘速依適用方式補送、保留紀錄；無法確保法定程序前，先考慮改期，不逕判任何一場有效或無效。'];
const urgent=['真正緊急才可用前一日送達例外','臨時會議不等於當然緊急。要有緊急事故，而且在開會前一日確實送達；今天只寄出、不能證明收件人可取閱，不等於明天可以依法召開。如果只是來不及，按一般通知期安排。'];
const admin=['通知成員不等於通知主管機關','會員（代表）大會依法另有報請主管機關派員列席之規定；向縣府報送與通知會員是不同程序，不用其中之一替代另一個。若問的是縣府收件、紙本掛號或電子報送，依各機關申辦規定確認送達。'];
const eLaw={title:'電子簽章法第5、8、9條：電子形式及收發紀錄',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=J0080037'};
const noticeOptions={paper:'章程要求紙本或掛號郵寄',electronic:'章程或會員大會已同意電子通知',unknown:'還沒有查到章程或大會規定'};
function handbookNotice(question,prior){
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>395)return null;
 const reset=/^(?:換題|換一題|換新題|換個問題|新題|新問題)[,，:：]*/;
 if(reset.test(raw))prior=null;
 const t=raw.replace(reset,'').replace(/(?:不是|並非|不問|不談)(?:一般|普通)?(?:合作社|工會|商業(?:同業)?公會|工業(?:同業)?公會|職業公會)/g,'');
 const option=t.match(/^櫃檯確認大會通知方式:(paper|electronic|unknown)$/)?.[1];
 if(option&&!prior)return null;
 if(/合作社|社員|工會|公會|管委會|區分所有權|學校|股東|法院通知|行政處分|送達證書|追債|暴力/.test(t))return null;
 const handbook=/手冊|議程附件|附件PDF|大會資料/.test(t);
 const electronic=/電子郵件|電郵|電子信箱|[Ee][-]?[Mm]ail|[Ll][Ii][Nn][Ee]|群組|退信|電子(?:通知|寄送|版本)/.test(t);
 const delivery=/寄|通知|送達|收不到|未收到|已讀|收件|紙本|掛號|電子版|沒看|轉傳/.test(t);
 const follow=!!prior&&!option&&/^(?:補充|更正|那|所以|其實|剛剛)/.test(t)&&(handbook||electronic||/章程|決議|掛號|送達|通知|紙本/.test(t))&&delivery;
 const meeting=/會員(?:代表)?大會|大會|理事會|監事會|理監事聯席|開會|會議/.test(t);
 const core=meeting&&delivery&&(handbook&&/紙本|電子|[Ee][-]?[Mm]ail|寄/.test(t)||electronic&&/章程.{0,16}(?:掛號|紙本|書面|郵寄)|群組.{0,22}(?:已讀|看不到|沒加入)|(?:沒加入|看不到).{0,15}群組|不同意.{0,8}電子|退信.{0,12}補送/.test(t));
 if(!option&&!follow&&!core)return null;
 const boardMention=/(?:理事會|監事會|理監事聯席)(?:的)?(?:開會|會議)?(?:通知|議程|在|[，,。；;])/.test(t)&&!/理事會(?:想|要|決定|通過)/.test(t);
 const assemblyMention=/會員(?:代表)?大會|大會(?:手冊|通知)|(?:定期|臨時)大會/.test(t)&&!(boardMention&&/會員(?:代表)?大會.{0,8}(?:通過|決議|同意)/.test(t)&&!handbook);
 const kind=assemblyMention?'assembly':boardMention?'board':follow||option?prior.kind:handbook?'assembly':'unknown';
 const paperClause=/章程.{0,12}(?:明定|規定|寫|要求|須|必須).{0,9}(?:掛號|郵寄|紙本)/.test(t)&&!/章程.{0,8}(?:沒寫|沒有|未規定)|(?:不用|不必|無須|不需要)(?:寄|用)?紙本/.test(t);
 const agreed=/(?:章程|會員(?:代表)?大會|大會決議).{0,10}(?:可用|同意|允許|通過|明定).{0,12}(?:電子郵件|電郵|電子通知|[Ee][-]?[Mm]ail|[Ll][Ii][Nn][Ee])/.test(t)&&!/(?:未|沒有|沒)(?:同意|通過|明定)/.test(t);
 const ability=option||(paperClause?'paper':agreed?'electronic':follow?prior.ability:'unknown');
 const urgent=/(?:緊急事故|緊急決定|緊急.{0,7}臨時|臨時.{0,7}緊急)/.test(t)&&!/不是緊急|非緊急/.test(t)||!!((follow||option)&&prior?.urgent)&&!/不是緊急|非緊急/.test(t);
 const miss=/退信|沒加入|沒進群|看不到|沒有同意|不同意|沒同意|地址寄錯|未收到|收不到/.test(t)||!!(option&&prior?.miss);
 const steps=[];
 const heading=urgent&&kind==='assembly'?'緊急臨時大會：開會前一日要送達':ability==='paper'?'章程要求紙本或掛號，不能只改用電郵':ability==='electronic'?'已有電子通知依據，退信或收不到的要另處理':'大會手冊不等於開會通知：紙本或電郵先看規定';
 const summary=urgent&&kind==='assembly'?'只有確有緊急事故，且開會前一日已有效送達，才可用例外。沒加入群組或拿不到通知的人，不能用群組總已讀數代替；先查實際會議日期與個別通知。':ability==='paper'?'章程已明訂紙本或掛號時，仍要照章程。理事會不能只以決議換成電郵；PDF可另作輔助。':ability==='electronic'?'章程或會員大會已允許電子通知時，可依規則使用；退信、未收得到或不採電子的人要用可證明的方式處理，不是寄出就算。':'沒有一律要求每位會員都收到紙本大會手冊。先看章程、會員大會決議及應附文件；手冊可以另提供，但不能取代正式開會通知。';
 steps.push(['正式通知和大會手冊分開','正式通知要有會議種類、時間、地點與議程，並通知依名冊應出席的每一人。手冊是否另寄紙本，查章程、決議、必要附件及該議案適用規則；不把手冊的形式誤作法定通知已完成。']);
 steps.push(['電子通知先確認採用依據與收件人能否取閱','內政部認可可證明有效通知的電郵做法，方式宜依章程或會員（代表）大會決議。章程明寫掛號就按掛號；電子簽章法適用時，留意相對人已同意或事前獲合理反對機會等要求，不把主管機關網路送件通道當成會員通知。']);
 if(miss||electronic)steps.push(['看退信與個別收受，不看群組總已讀','查指定信箱、正確收件對象、附件可開啟，以及發送、退信或收受紀錄。退信、沒加入群組、取不到通知或明確不採電子者，應依章程與適用規則及早改以可證明方式補送；通常不是每個人都要逐一回覆或點開，單有「已寄」或群組已讀數也不能證明每人可取閱。']);
 if(kind==='assembly')steps.push(['不要把一般大會與緊急例外混算','一般會員（代表）大會十五日前通知。'+(urgent?'本題問緊急臨時大會：須確有緊急事故，且開會前一日送達各應出席人，不能僅憑當天發群組而照開。未確認何日開會，先確認實際會議日期，再看是否需改期。':'一般通知時點依內政部說明先看發送日，但須可證明有效通知，有退信不能不處理。若補送已無法符合程序，先考慮改期，不逕判有效。')+'依規定另報請主管機關派員列席，不用通知會員替代。']);
 else if(kind==='board')steps.push(['理事會、監事會原則七日前通知','如屬緊急事故召開臨時理事會或監事會，才適用開會前一日送達例外；不套用會員大會十五日。']);
 else steps.push(['日數要看哪一種會議','會員（代表）大會通常十五日前，理事會、監事會通常七日前。先確認會議類型與日期，再看是否真的符合緊急例外。']);
 const offers=ability==='unknown'&&!option&&!urgent;
 return {direct:true,category:'一般協會｜大會手冊與電子通知',title:heading,summary,steps,refs:[...refs,eLaw],handbookNoticeContext:{ability,kind,urgent,miss},questionState:{focus:'compound'},
 ...(offers?{choiceHeading:'您們目前採用哪種通知規定？',choices:Object.entries(noticeOptions).map(([k,label])=>({label,question:'櫃檯確認大會通知方式:'+k}))}:{})};
}

function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>230||!/大會|理事會|監事會|理監事|開會|會議/.test(t)||!/通知|寄信|送達/.test(t)||/合作社|社員|工會|公會|區分所有權|管委會|學校|股東|法院通知|公告地址/.test(t))return null;
 if(!/電子郵件|電郵|沒收到|未收到|退信|寄錯|紙本|寄出.{0,5}(?:或|還是)送達|最晚哪天.{0,9}(?:寄|送)|今天寄.{0,8}明天|前一天.{0,5}(?:寄|送達)/.test(t))return null;
 /* 理解把關第57輪：「理事會決議要開除會員，他說沒收到通知，有效嗎」重點是除名要誰決議，不是開會通知怎麼送 */
 if(/(開除|除名|停權|撤銷.{0,3}會籍)/.test(t)&&!/(開會通知|會議通知|大會通知|理事會通知)/.test(t))return null;
 const board=/理事會|監事會|理監事/.test(t)&&!/不是(?:臨時)?(?:理事會|監事會|理監事)/.test(t);
 const assembly=/大會/.test(t)&&!/不是(?:臨時)?(?:會員|會員代表)?大會/.test(t);
 const isUrgent=/前一天|前一日|今天|明天|緊急/.test(t)&&/臨時|緊急/.test(t);
 const usual=assembly&&!board?'會員（代表）大會原則十五日前通知。':board&&!assembly?'一般協會理事會、監事會或理監事聯席會議，原則七日前通知。':'先分會議：大會原則十五日前、理事會或監事會原則七日前。';
 const example=assembly&&!board&&/12月15日|12月15號/.test(t)&&/最晚|哪天/.test(t);
 const summary=isUrgent?usual+' 如果只是今天寄信、明天要開，不能僅憑寄出就算符合緊急例外。':usual+(example?' 內政部以12月15日開大會為例，說明應在12月1日前通知會員；保險起見建議在11月30日或更早發出，並保存證明。':' 使用電子郵件前先核對章程或大會決議；已知有人未收到，先確認退信、收件地址與通知紀錄再決定是否補送或改期。');
 return {direct:true,category:'人民團體會務｜開會通知時點',title:'一般會議發送通知，和緊急例外送達要分開',summary,steps:[paper,read,urgent,...(assembly?[admin]:[])],refs:example?[...refs,faq]:refs,questionState:{focus:'compound'}};
}
function plainBoardEmergency(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const t=raw.replace(/(?:不是|並非)(?:臨時)?會員(?:代表)?大會(?=[，,。；;]|而是|$)/g,'');
 if(t.length>310||!/協會|社會團體|(?:更正.*)臨時理事會/.test(t)||!/理事會/.test(t)||/合作社|公會|工會|監事會|聯席|公文|行政處分|法院|改選|罷免|補助/.test(t))return null;
 if(!/前一[天日]|前一天|今天.{0,12}(?:通知|傳|送)|明天|確實送達/.test(t)||!/通知|收到|送達|才.{0,4}傳|才群發/.test(t))return null;
 const no=/(?:沒有|沒|並非|不是|無|根本沒)(?:什麼|有)?(?:緊急事故|急件|急事)|平常開的理事會|理事會原為例行會|例行理事會/.test(t);
 const actual=!no&&/緊急事故|真有急事|臨時發生事故|突然出事|突發急事|說出事了/.test(t)&&/臨時理事會/.test(t);
 if(!no&&!actual)return null;
 const unknown=/(?:不清楚|不知道|未提供|未確認|不確定).{0,14}(?:送達|收到)|只知道群組說有通知/.test(t);
 const delivered=actual&&!unknown&&(/前一日|前一天/.test(t)||/今天/.test(t)&&/明天/.test(t))&&/(?:已|都|確實|真正|已經)送達(?:到|給)?(?:各|每位|每一位|全體|所有)(?:應出席的?)?理事|(?:各|每位|全體)(?:應出席的?)?理事.{0,10}(?:已收到|都收到)/.test(t)&&!/有人沒|有人未|並非都|不是已送|並非已送|還沒送|未送達/.test(t);
 const compare=/會員(?:代表)?大會/.test(t);
 const summary=no?'沒有緊急事故，不能只改叫臨時或緊急會。一般協會理事會須於開會七日前通知；只提前一天，不符通常通知期，宜另排符合期限的會期。':delivered?'確有緊急事故而召集臨時理事會，且通知已在開會前一日送達每位應出席理事，依所述可用通知例外；不是把出席門檻一起降低。':'緊急臨時理事會至少要在開會前一日送達通知。不清楚理事何時可收受，或只知道群組發過，還不能判定符合。';
 const delivery=['先核通知資料','通知要寫明會議種類、時間、地點與議程。留下召集人、通知內容、個別送達時間與可查證資料；例行時間不夠，要保留原通知和改期紀錄，不倒填。'];
 const steps=[delivery];
 if(actual||/門檻|出席|表決/.test(t))steps.push(['通知縮短不改出席、表決','理事會仍須理事過半數出席才可開會，按適用的表決規則決議。不能把「通知已到」當成已有足夠理事到場。']);
 if(compare)steps.push(['會員大會不套理事會七日','一般協會會員（代表）大會通常在開會十五日前通知。若確有緊急事故召集臨時大會，才另查法定的前一日送達例外。']);
 return {direct:true,category:'一般協會｜理事會通知送達',title:no?'例行理事會不能用更名縮短通知':delivered?'緊急理事會：送達與成會分開':'先確認每位理事的送達',summary,steps,refs:[refs[1],...(compare?[refs[0]]:[]),...(actual?[{title:'人民團體法第29條：理事會出席決議',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=29'}]:[])],questionState:{focus:'verified-plain-board-emergency-notice'}};
}
function boardNoticeReceipt(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>350||/工會|公會|合作社|社員大會|管理委員會|理監事聯席|監事會|會員大會|法院|公文|行政處分|開罰|代收|改選|罷免|解散|補助款/.test(t))return null;
 const meeting=/一般協會|普通協會|社會團體/.test(t)&&/理事會/.test(t)&&!/不是(?:臨時)?理事會/.test(t);
 const follow=prior?.mode==='board-notice-receipt'&&/^(?:補充|更正|同一場|前題)/.test(t)&&!/換題|另一場|另問|下一個|不是理事會/.test(t);
 const present=/通知|收件|寄出|送達/.test(t);
 const urgentMention=/緊急事故|緊急例外|緊急臨時/.test(t);
 const knownMissing=/(?:還|仍)?(?:沒(?:有)?|未)(?:真正|實際)?收到|還沒送到|未送達|只(?:是|有)?.{0,6}(?:按寄出|寄出|寄送)/.test(t);
 const noUrgent=/(?:沒有|並非|不是|無|不構成)緊急(?:事故)?/.test(t);
 const positiveUrgent=urgentMention&&!noUrgent&&/(?:確實|確有|有|真的是)緊急事故/.test(t);
 if(!present||!(meeting||follow)||!(urgentMention||knownMissing&&follow))return null;
 if(/撤銷|決議無效|現場補投|本人出席|委託票/.test(t))return null;
 const late=!noUrgent&&(knownMissing&&urgentMention||follow&&(knownMissing||urgentMention));
 const summary=late?'緊急例外看開會前一日確實送達，不只看寄出。如果到前一日仍有人沒有收到，不能當成已符合例外。':positiveUrgent?'你說有緊急事故，還要確認通知最晚在開會前一日已送達；只寄出不夠。':'這場是一般協會理事會。沒有緊急事故時，照開會七日前通知，不因是臨時會或改期就縮短。';
 const steps=[
  ['平常通知要到應出席的理事','原則在開會七日前，通知各應出席的理事，寫明會議種類、時間、地點和議程。由有權召集人依程序辦理。'],
  ['緊急不等於來不及','確有緊急事故而召集臨時理事會，通知才可在開會前一日確實送達。剛寄出、退信或明確未收到，不等於送達。若仍是會前一日，可儘速依章程選擇可證明的方式個別補送。無法在適用期限通知並舉證時，先另定合規會期，不把原通知視為完成。']
 ];
 if(/紀錄|記錄|流會|沒開成/.test(t))steps.push(['若沒開成，仍保留實際紀錄','留下原通知、新通知、實際發送及送達證明、到場及未開成原因；不補作不存在的出席或決議。']);
 if(/核銷|報銷|費用/.test(t))steps.push(['費用有實支再處理','先保留實際費用與契約證明，按章程、核定條件及機關口徑確認可否核銷；不把沒有發生的開會費用列支。']);
 return {direct:true,category:'一般協會｜理事會通知送達',title:late?'緊急理事會須在會前一日送達':'先分正常七日與緊急送達',summary,steps,refs:[refs[1]],noticeReviewContext:{mode:'board-notice-receipt'},questionState:{focus:'compound'}};
}
function explicitSupervisoryNotice(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'').replace(/(?:不是|並非|不問)(?:一般協會的)?定期監事會(?=[,，。；;、]|而是)/g,'');
 if(!/(?:一般|普通)協會|一般社會團體/.test(t)||/合作社|公會|工會|法院|機關公文|行政處分|會員大會(?:也|同時|另)|理事會|理監事聯席|內部處分|日期.{0,4}更正|延期|改期/.test(t))return null;
 if(!/監事會|監事(?:固定|例行|定期)那場/.test(t)||!/通知|丟訊息|送達/.test(t)||!/明天|前一日|提前一天|提早一天|緊急事故|突發急事|緊急臨時/.test(t))return null;
 const regular=/定期監事會|例行監事會|監事固定那場|原本排定/.test(t);
 const noEmergency=/(?:不是|沒有|並非|無)(?:什麼|有)?(?:的)?(?:緊急|突發急事)|不構成緊急/.test(t);
 const urgent=/緊急事故/.test(t)&&/臨時監事會/.test(t)&&!regular&&!noEmergency;
 const delivered=/(?:前一日|前一天)(?:已|確實|已確實|真正|已經)*送達(?:所有|各|全體)(?:應出席|應出席的)/.test(t)&&!/(?:未|沒有|還沒)(?:實際|確實)?送達|(?:有人|並非都|尚有).{0,10}(?:未|沒有|沒)(?:收到|送達)/.test(t);
 if(!regular&&!noEmergency&&!urgent)return null;
 const summary=regular||noEmergency?'不能套用前一日送達的例外。一般協會定期監事會須在開會七日前通知各應出席者；如果只提早一天通知，不符合一般通知期。':delivered?'依你說的條件，可以適用前一日送達的通知例外：確因緊急事故召集臨時監事會，且開會前一日已確實送達所有應出席者。':'緊急臨時監事會要在開會前一日確實送達。只寄出不算，先核對每位應出席者的送達情形；尚未確認，就不能先認定可用例外。';
 const steps=[['先把會期和通知記錄留好','通知應記載會議種類、時間、地點與議程。定期會期若已來不及，宜先另訂符合通知期的時間，保留更正程序，不把過短的通知當作完成。']];
 if(/紀錄|記錄|報主管機關/.test(t))steps.push(['監事會紀錄另處理','原則閉會後自行留存，依法供會員查閱。不是一律在30日內報；依法須報請核辦的個別決議，再依規定辦。']);
 return {direct:true,category:'一般協會｜監事會通知',title:regular||noEmergency?'監事會：一般七日前通知':'緊急臨時監事會：前一日確實送達',summary,steps,refs:[refs[1],...(/紀錄|記錄|報主管機關/.test(t)?[{title:'人民團體會務輔導辦法第12條：紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}]:[])]};
}
function ordinaryAssemblyNoticeOrganization(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const supervisory=explicitSupervisoryNotice(raw);if(supervisory)return supervisory;
 if(!raw||raw.length>270||!/提前|前幾(?:天|日)|最晚|多久前|早(?:多少|幾)(?:天|日)|先幾(?:天|日)|是否書面|要(?:不|不要)書面|書面|口頭|嘴巴/.test(raw)||!/通知|邀請|告知|叫.{0,5}來|先.{0,8}發/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不屬於|而非)(?:普通|一般)?(?:信用合作社|信合社|合作社|協會|社會團體)(?:的)?(?:(?:定期|臨時)?(?:社員|會員(?:代表)?)大會)?(?=[,，。；;、:：]|而是|$)/g,'')
   .replace(/(?:不能再|不用|不要)(?:套用|照用|用)(?:普通)?合作社(?:的)?(?:七|7)日/g,'')
   .replace(/不是(?:社員|會員)(?:要求|請求)(?:召集)?(?=[,，。；;、]|$)/g,'')
   .replace(/(?:不是|並非)(?:臨時會|臨時社員大會)(?=[,，。；;、]|$)/g,'');
 if(/不確定|不知道是哪|信用合作社|信合社|公會|工會|農會|漁會|社員代表|理監事|監事會|罷免|改選|董事會|書面連署|延期|改期|流會|緊急事故|提前.{0,7}(?:[1-9]\d*月|民國)|\d{1,2}月\d{1,2}日|不召集|不發通知|出席不足|縣府公文|立法院|法院|資料外流/.test(t))return null;
 const assoc=/一般協會|普通協會|社會團體/.test(t)&&/會員(?:代表)?大會/.test(t)&&!/(?:合作社|社員大會|理事會|臨時大會)/.test(t);
 const cooperative=/普通合作社|一般合作社/.test(t)&&/(?:社員大會|社員.{0,12}(?:開|參加)(?:例行|定期)?大會|年會)/.test(t)&&/(?:理事會.{0,14}(?:召集|發通知|辦|開|叫大家)|定期|例行|年會)/.test(t)&&!/協會|會員大會|社員.{0,6}(?:要求|請求|自行召集)|代理|表決|決算/.test(t);
 if(assoc===cooperative)return null;
 if(assoc&&!/(?:不是|並非|不屬於|而非)(?:普通|一般)?合作社/.test(raw))return null;
 const notice=cooperative?'普通合作社由理事會召集社員大會，原則要在開會七日前以書面通知社員；只口頭說不夠。書面要寫明召集事由和提議事項。':'一般協會會員大會通常在開會十五日前通知應出席的會員，並另外報請主管機關派員列席。不是合作社社員大會的七日前。';
 const steps=cooperative?[['理事會自行召集的正常流程','提前七日通知、書面交代為什麼開以及要討論哪些提案。你只問提前幾天，不用先提供實際會議日期。']]:[['通知事項和例外','通知應寫明會議種類、時間、地點與議程，章程要求的方式也要遵循。只有因緊急事故召集臨時會議，並於開會前一日送達通知，才另依例外。']];
 return {direct:true,category:cooperative?'普通合作社｜社員大會通知':'一般協會｜會員大會通知',title:cooperative?'社員大會：七日前書面通知':'會員大會：十五日前通知',summary:notice,steps,refs:cooperative?[{title:'合作社法第46條：社員大會通知',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=46'}]:[refs[0],refs[1]],questionState:{focus:'compound'}};
}
const timingNames={assembly:'會員（代表）大會',board:'理事會',supervisors:'監事會',joint:'理監事聯席會'};
const timingMeeting=/(?:確(?:實|有)?因緊急事故(?:召集)?的?|因緊急事故(?:召集)?的?|緊急事故的?|緊急的?|非緊急的?|不緊急的?)?(?:一般|定期|臨時)?(?:(?:會員(?:（會員代表）|代表)?)?(?:臨時)?大會|(?:理(?:事)?監事)?聯席(?:會議|會)|理事會(?:議)?|監事會(?:議)?)/g;
const timingKey=s=>/聯席/.test(s)?'joint':/監事/.test(s)?'supervisors':/理事/.test(s)?'board':'assembly';
const timingOther=/合作社|工會|公會|縣(?:市)?商業會|股份有限公司|社員|股東|公寓|管委會|法院|公文|行政處分|消費爭議|報價|採購|更正會址|議程(?:變更|追加)|提案(?:表決|門檻)|章程修正|罷免|換屆|選舉|改選|請求召集|(?:連署|聯署)|未召集|授權書|解散|補助|捐款|費用|核銷|財報|決算|財務|退會|開除|退信|寄錯|群組|公告(?:地址|欄)|不是(?:一般|普通)協會|(?:不是|不問|不談|並非|而非)(?:會員(?:代表)?大會|理事會|監事會|理監事聯席會)/;
const timingOrdinary=/不是(?:什麼|真正的|因為|有|發生)?緊急|非緊急|無緊急|不緊急|沒有(?:任何)?緊急|沒(?:有)?急事|不急|全都不急|都不急|非急|只是來不及|(?:定期|例行)/;
const timingUncertainty=/還(?:沒|未|不)確認|未確認|不確定|不知道|不清楚|沒核實|未核實|尚未核實|還沒核對|不知是否|尚無法確認/;
const timingSend='(?:寄出去(?:了)?|寄(?:出)?(?:開會)?通知|掛號寄出|郵寄|寄出|寄發|寄了|發了|發出|發送|發(?:送)?(?:開會)?通知|通知(?:已)?發出|(?:已)?寄給|交寄|發信|送出(?:通知|開會單)|先寄|才寄|寄(?=[、，,。；;]|$)|發(?=[、，,。；;]|$)|(?:寄|發)(?=(?:前)?(?:[0-9]{1,2}|[一二三四五六七八九十])(?:日|天)(?:前)?(?:才|就)?(?:收到|收|到)))';
const timingReceived='(?:送達|送到|送至|收到|拿到|收件(?=[，,。；;！？?、」』]|$)|收到了|已收|獲送達|到了|到(?=[，,。；;！？?]|$)|收(?=[，,。；;]|$))';
const timingNumber='(?:[1-9][0-9]?|十[一二三四五六七八九]?|[一二三四五六七八九]|兩)';
const timingDays='(?:(?:至少)?(?:提前|提早|開會前|會前|距開會|先於開會|前)('+timingNumber+')(?:天|日|週|周|星期)(?:以前|前)?|('+timingNumber+')(?:天|日|週|周|星期)(?:以前|前))';
function timingNum(s){
 const n='零一二三四五六七八九';
 return /^\d+$/.test(s)?Number(s):s==='兩'?2:s.charAt(0)==='十'?10+(n.indexOf(s.charAt(1))||0):n.indexOf(s);
}
const timingAllRecipients='(?:(?:全體|各位|各個|各|所有|每位|每個|全部)(?:應(?:該)?出席的?(?:人員|人|者|會員|理事|監事)?|出席人(?:員)?|(?:該|要|應該)來的?(?:人員|人|者|監事)|人員|理事|監事|人|會員))';
const timingAnyReceipt='(?:實際|確實|真的|已經|已|才|都|皆|有|通知|時間|日期|的){0,8}'+timingReceived;
const timingNegativeReceipt=new RegExp('(?:不是|並非|沒有|沒在|並未|未在)(?:在|於)?(?:開會|會議)?(?:當天|當日|前一天|前一日|前1天|前1日|會前一天|會前一日)'+timingAnyReceipt,'g');
function timingDay(s,verb){
 const numeric=(m)=>timingNum(m[1]??m[2]) * (/(?:週|周|星期)/.test(m[0])?7:1);
 // A calendar anchor is mandatory: “晚一天” is elapsed time, not “會前一天”.
 const attendance=timingAllRecipients;
 const tail='(?:確實|實際|真的|確定|才|就|已先|已經|已|有|都|全|皆|依章程|按章程|照章程|用掛號|以掛號|個別|書面|把通知|把開會通知|把開會單|通知|給大家|開會信|信|'+attendance+'){0,8}';
 const a=new RegExp(timingDays+'(?:，|,)?'+tail+verb).exec(s);
 if(a)return numeric(a);
 const today=new RegExp('(?:開會|會議)(?:當天|當日)(?:才|才有|才真的|才實際|已|就|確實|通知){0,4}'+verb).test(s);
 if(today&&verb===timingReceived&&!/(?:假如|如果|假設|可能|不確定).{0,10}(?:開會|會議)(?:當天|當日)/.test(s))return 0;
 const b=new RegExp(verb+'(?:在|都在|時間為|日期是|是|於|只在)?'+timingDays).exec(s);
 return b?numeric(b):null;
}
const receiptIsKnown='(?:送達|送到|送至|收到|拿到|收件|收到通知)';
const factUnknown='(?:(?:尚未(?:能)?|仍未|未能|無法|無從|不能|還沒(?:有)?)(?:確認|確定|核實|核對|查證|查清|證實)|不確定|不清楚|還沒弄清楚|還在查|還在核對|沒(?:確認|核實|查證)|未(?:確認|核實|查證)|待(?:查|核實|查證)|不曉得|不知道|未明)';
const receiptSubject='(?:是否|有沒有|到底有沒有|是不是|到底|有沒有人|何時|哪(?:一)?天)';
const notReceiptFact=new RegExp(
 factUnknown+'[^。；;！？?，,]{0,18}'+receiptSubject+'[^。；;！？?，,]{0,37}'+receiptIsKnown+
 '|'+factUnknown+'(?:實際|確實|確定|會前一日|前一日|各位|全體|各應出席者|是否){0,5}'+receiptIsKnown+
 '|'+receiptSubject+'[^。；;！？?]{0,42}'+receiptIsKnown+'[^。；;！？?]{0,26}'+factUnknown+
 '|(?:不是|並非)(?:說)?(?:有人|各位|全體)?(?:已)?(?:確定|確認|證實)[^。；;！？?]{0,38}'+receiptIsKnown+
 '|'+receiptIsKnown+'(?:[」』])?(?:的)?(?:日期|日|時間|時點|資料|證明|情形|狀況)(?:[，,、：:]|目前|至今){0,4}'+factUnknown
);
const urgentCauseUnknown=new RegExp(
 '(?:是否|是不是|有沒有)(?:確實|確有|真的是|真|因為|確因|因|存在|發生){0,3}(?:緊急事故|急事)(?:而|要|才|召集|召開|開|屬實|的|，|,|目前|仍|也|還){0,9}'+factUnknown+
 '|'+factUnknown+'(?:是否|是不是|有沒有)(?:確實|確有|真的是|真|因為|確因|因|存在|發生){0,3}(?:緊急事故|急事)'+
 '|(?:緊急事故|緊急事由|是否緊急)(?:是否屬實|有無|目前|仍|也|還|，|,){0,5}'+factUnknown
);
function timingState(s,old,common){
 const receiptDoubt=notReceiptFact.test(s);
 const mode=urgentCauseUnknown.test(s)?'unknown':timingOrdinary.test(s)?'ordinary':/緊急(?:事故|的?臨時)|臨時.{0,6}(?:緊急|突發)|確因緊急|真的有急事|確有急事|因實際急事/.test(s)?'urgent':old?.mode||common||'ordinary';
 const doubt=receiptDoubt||/(?:還沒|還未|未|沒有|不|尚不|不知|沒)\s*(?:確認|核對|確定|知道).{0,9}(?:實際)?(?:送達|送到|送至|收到)|(?:未|尚未|還沒|沒有|沒)(?:確實|實際)?(?:送達|送到|收到)|(?:是不是|是否|有沒有)(?:實際)?(?:送達|收到).{0,8}(?:不知|不清楚|沒確認|不確定)|(?:收到|送達)(?:時間|日|證明)?(?:還沒核對|還沒確定|還不確定)/.test(s);
 const fact=s.replace(timingNegativeReceipt,'');
 const retracted=fact!==s;
 const received=doubt?null:timingDay(fact,timingReceived);
 const unknownSend=/(?:還不知道|不知道|還不確定|不確定|尚未核實|無法確認|還沒核對).{0,12}(?:寄出|發出|發送|發信|郵寄)(?:的)?(?:日期|日|時間|時點|何時)|(?:寄出|發出|發送|寄發|發信)(?:日|日期|時間)(?:未知|查不到|還不知道|還要查|待查|還在查|沒核對)/.test(s);
 const negativeSend=new RegExp('(?:不是|並非|沒有|沒在|並未|未在)(?:在|於)?'+timingDays+'(?:已經|已|確實|實際|才|就){0,4}(?:寄出|寄發|發出|發送|發信|郵寄|寄(?:了|通知)?|發(?:了|通知)?)','g');
 const sendFacts=s.replace(negativeSend,'');
 const retractedSend=sendFacts!==s;
 const sent=unknownSend?null:timingDay(sendFacts,timingSend);
 const uncertainDate=/(?:不確定|還沒核實|還在查|還不知道|不清楚|記錯|說錯|沒把握).{0,12}(?:哪天|哪一日|哪一天|收件日|送達日|是否在會前|實際.*收到)|(?:收到|收件|送達)(?:日|時點|時間|日期|是哪一天).{0,10}(?:還在查|待查|不確定|說錯|沒把握|記錯)/.test(s);
 const all=new RegExp(timingAllRecipients+'[^。；;]{0,14}'+timingReceived+'|'+timingReceived+'[^。；;]{0,8}'+timingAllRecipients) .test(fact)||/(?:確定|確實|已證實)(?:已)?(?:送達|送到)/.test(fact);
 const incomplete=/部分|有一位沒|還有.{0,8}沒收到|只有(?:一位|一人|少數)/.test(fact);
 const clear=doubt||uncertainDate||(retracted&&received==null);
 return {mode,sent:unknownSend||(retractedSend&&sent==null)?null:sent??old?.sent??null,received:clear?null:received??old?.received??null,confirmed:!clear&&(received!=null?all&&!incomplete:!!old?.confirmed)};
}
const historicalAfter=/^(?:(?:和|與|及|、)(?:會員(?:代表)?大會|理事會|監事會|理監事聯席會))?(?:都|也|均)?(?:已經|已實際|已確實|已|前次|實際|確實|正式){0,3}(?:開完|閉會|開成|開過|結束|散會)[^。；;]{0,22}(?:紀錄|記錄)/;
// Calendar questions with named actors: an arrival date is not a dispatch date.
function datedAssociationNotice(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>280||!/一般協會|普通協會|一般社會團體/.test(raw)||!/通知|發出|首次發|第一次發/.test(raw)||!/(?:夠|期限|逾期|遲|幾天|幾日|來得及|有沒有符合|提早)/.test(raw))return null;
 if(/合作社|公會|工會|法院|改期|改選|延期|罷免|章程變更|決算|除名|委託|名冊|個資|退信|寄錯|群組|公告|連署|聯署|書面請求|臨時.+(?:事故|緊急)|突發|確因緊急|確有緊急/.test(raw))return null;
 // Only the month/day form is supported here and only within the same month.
 if(/\d{2,4}年|(?:民國|西元)|(?:去年|今年|明年)/.test(raw))return null;
 const date='([0-9]{1,2}|[一二三四五六七八九十]{1,3})月([0-9]{1,2}|[一二三四五六七八九十]{1,3})[日號]';
 const toNum=x=>/^\d+$/.test(x)?Number(x):x.includes('十')?((x.split('十')[0]?'〇一二三四五六七八九'.indexOf(x.split('十')[0]):1)*10+(x.split('十')[1]?'〇一二三四五六七八九'.indexOf(x.split('十')[1]):0)):'〇一二三四五六七八九'.indexOf(x);
 const known=new RegExp(date,'g');
 // Negated dates must not displace a positive date.
 const t=raw.replace(new RegExp('(?:不是|並非)(?:在|於)?'+date+'(?:第一次發|首次發|收到|收件|發出|首次寄)?(?=[，,。；;！？?、])','g'),'').replace(/(?:不是|並非)(?:緊急臨時|臨時)?(?:會員(?:代表)?大會|理事會|監事會)(?=[，,。；;！？?、]|$)/g,'');
 const all=[...t.matchAll(known)];
 if(all.length!==2)return null;
 const k='(會員(?:代表)?大會|理事會|監事會)';
 const meeting=new RegExp(k+'(?:定在|訂在|排在|訂於|仍定在|仍是|仍|在|是|:|於|開會日是)?'+date+'(?=(?:才)?(?:要?開|召開)|[，,。；;！？?、])').exec(t);
 if(!meeting)return null;
 const safety=t.replace(/(?:不是(?:因為|因|有|發生)?|並非(?:因|有)?|非|不|沒有(?:任何)?|無)緊急(?:事故|會)?/g,'');
 if(/緊急|(?:不是|並非)(?:因)?臨時事故.{0,5}(?:改期|延期)/.test(safety))return null;
 const named=[...t.matchAll(/會員(?:代表)?大會|理事會|監事會/g)].map(x=>/大會/.test(x[0])?'assembly':x[0]);
 if(new Set(named).size>1)return null;
 const mm=toNum(meeting[2]), day=toNum(meeting[3]); const kind=meeting[1];const assembly=/大會/.test(kind);
 const notice=all.find(m=>m.index!==meeting.index+meeting[0].indexOf(meeting[2]+'月'));
 if(!notice||toNum(notice[1])!==mm||mm<1||mm>12)return null;
 const sentDay=toNum(notice[2]);const end=new Date(Date.UTC(2001,mm,0)).getUTCDate();
 if(day<1||day>end||sentDay<1||sentDay>end)return null;
 const clause=t.slice(Math.max(0,notice.index-12),notice.index+notice[0].length+36);
 const incoming=/(?:收到|送達|收件|通知到各|通知到全|拿到)/.test(clause);
 const unsure=/(?:實際|真正)?(?:何時|哪天|日期|日子)?(?:發出|寄出|寄發)(?:日|日子|日期|時間)?(?:還)?(?:未知|不(?:清楚|知道|確定)|沒核對|待查)|(?:不知道|不清楚|尚未核實).{0,9}(?:發出|寄出|寄發)/.test(t);
 const outgoing=new RegExp(date+'(?:才|就|這天才)?(?:首次|第一(?:次|擺))?(?:發出(?:通知)?|寄出(?:通知)?|發(?:開會)?通知|寄(?:開會)?通知|發(?=[，,。；;！？?]))|(?:發出|寄出|首發|首次發|第一次發)(?:日期|日|時間)?(?:是在|是|在|於)?'+date).test(clause);
 if((!incoming&&!outgoing)||(unsure&&!incoming))return null;
 const ordinary=/不是(?:臨時事故|緊急)|非緊急|不緊急|沒有緊急|沒啥急事|例行|定期|普通(?:理事會|監事會)/.test(t)||unsure;
 if(!ordinary)return null;
 const diff=day-sentDay,min=assembly?15:7;
 if(diff<0)return null;
 // At an exact boundary do not contradict official examples or assume a specific delivery form.
 if(outgoing&&!unsure&&!incoming&&diff===min)return null;
 const notCertain=!outgoing||unsure||incoming;
 const haveRecords=/(?:紀錄|記錄).{0,12}(?:報|送)|(?:開完|閉會|散會|尚未開).{0,14}(?:紀錄|記錄)/.test(t);
 const status=notCertain?'只知道'+mm+'月'+sentDay+'日收到，距開會相隔 '+diff+' 天，但不能用收到日直接判逾期；先核對實際發出日及依法通知的證明。':mm+'月'+sentDay+'日發出到'+mm+'月'+day+'日開會，相隔 '+diff+' 天；就一般通知時間而言，'+(diff<min?'未達通常會前 '+min+' 日。':'已達通常會前 '+min+' 日，仍須使用適用的通知方式。');
 const steps=[['一般通知與緊急例外','一般'+kind+'通常須於會前 '+min+' 日通知。依法通知須能證明對應出席人發出、內容與方式。只有因緊急事故召集臨時會議，才另核對開會前一日確實送達。']];
 if(haveRecords)steps.push(assembly?['會員大會會議紀錄','若尚未召開，不開始算閉會期限；實際閉會後 30 日內報原主管機關備查。通知期限和紀錄期限不能互相代替，不用預定日期或寫好紀錄日開始。']:['一般理事會、監事會會議紀錄','例行會議紀錄自行留存及依法提供閱覽，不是所有會議都要 30 日內報備；特定事項依法應報的另行辦理。']);
 return {direct:true,guarded:true,category:'一般協會｜開會通知與會議紀錄',title:kind+'：通知發出與實際收到分開',summary:status,steps,refs:[refs[0],refs[1],refs[2],refs[3]],questionState:{focus:'compound'}};
}

function socialNoticeTimeline(raw,prior){
 const dated=datedAssociationNotice(raw);if(dated)return dated;
 const reset=/^(?:換個題|換個問題|換新題|換一題|換題|新題|新問題|另問|改問)[，,：:\s]*/;
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(reset.test(t)){t=t.replace(reset,'');prior=null;}
 if(!t||t.length>485||timingOther.test(t))return null;
 const held=prior?.scope==='social-notice-timeline'?prior:null;
 const correction=held&&/^(?:只更正|更正|只改|只補充|補充|只有(?=監事會|理事會|理監事聯席|會員大會))/.test(t);
 const pastKinds=new Set();
 const hits=[...t.matchAll(timingMeeting)].filter(h=>{
    const tail=t.slice(h.index+h[0].length);
    const head=t.slice(Math.max(0,h.index-18),h.index);
    const kind=timingKey(h[0]);
    if(historicalAfter.test(tail)||/(?:已開完的?|已閉會的?|已結束的?|實際開完的?|閉會的?)$/.test(head)&&/(?:紀錄|記錄|報|備查|送縣府)/.test(tail.slice(0,20))){pastKinds.add(kind);return false;}
    if(/^(?:的)?(?:會議)?(?:紀錄|記錄)/.test(tail)){if(/(?:上次|前次|上一場|前一場|已開的|已結束的|已開完的)$/.test(head))pastKinds.add(kind);return false;}
    if(timingKey(h[0])==='assembly'&&/^(?:何時|多久|幾日|幾天)(?:內|前)?(?:報|送|備查)[^。；;]{0,8}(?:紀錄|記錄)/.test(tail))return false;
    return true;
 });
 const asks=/(?:(?:請|分別|分開)(?:說|判斷|回答|分答)|分答|分[三四五七十]項|各自|可(?:以|否)|是不是|怎麼(?:判|算)|夠不夠|算(?:寄|發|收)|(?:要看|是看|從).{0,15}(?:寄|發|收|到).{0,10}(?:還是|算|日期)|(?:寄|發|收).{0,8}還是.{0,8}(?:寄|發|收|到)|通知有沒有|有沒有(?:算)?逾期|逾期嗎|是否合規|合乎期限|合規嗎|這樣有過嗎|算嗎|可用(?:緊急)?(?:通知)?例外|符合(?:通知|法定|緊急)?(?:時限|期限|例外)?嗎|有符合|是否有效|有過嗎|太晚|(?:會|算)(?:因此|不算)?逾期|期限|會不會|是否太晚|夠嗎|(?:幾|三|四|五|七|十)項(?:分開|各自)|(?:多久|何時|哪天|幾日|幾天)(?:內|以前|前)?(?:向主管機關)?(?:報|送|備查)|能(?:否|不能|用)|是否)/.test(t);
 let states, records=false, labels={}, otherRecords=[];
 if(correction){
  const first=hits[0];
  const label=t.match(/^(?:只更正|更正|只改|只補充|補充)(?:第)?([甲乙丙丁戊己庚辛壬癸])/)?.[1];
  const order=t.match(/^(?:只更正|更正|只改|只補充|補充)第([一二三四五1-5])(?:件|場|項)/)?.[1];
  const wasLabel=(label&&held.labels?.[label])||(order&&Object.keys(held.states)[timingNum(order)-1]);
  const k=wasLabel||(first&&timingKey(first[0]));
  if(!k||!Object.hasOwn(held.states,k)||(first&&wasLabel&&timingKey(first[0])!==k))return null;
  const leadingNonurgent=first&&!wasLabel&&hits.length===1&&timingOrdinary.test(t.slice(0,first.index));
  const tail=t.slice((wasLabel||order||leadingNonurgent)?0:(first?.index??0),hits[1]?.index??t.length).split(/[；;。]/)[0];
  if(!/寄|發|通知|送[達到]|收到|拿到|收件|緊急事故/.test(tail))return null;
  const sentOnly=/(?:只有|只是|僅(?:有)?).{0,18}(?:寄出|寄發|發出|發送|交寄)/.test(tail)&&!/(?:送達|收到|拿到|收件)/.test(tail);
  const previous=sentOnly?{...held.states[k],received:null,confirmed:false}:held.states[k];
  states={...held.states,[k]:timingState(tail,previous)};records=held.records;labels=held.labels||{};otherRecords=held.otherRecords||[];
 }else{
  if(!/(?:一般|普通)(?:立案)?(?:社會團體|協會)|社會團體|我們(?:的)?協會|同一(?:個)?協會/.test(t)||!hits.length||!asks)return null;
  if(!/(?:寄出|寄通知|寄了|交寄|掛號|郵寄|寄了|送達|送到|送至|發出|發了|才收到|才拿到|拿到(?:開會)?通知|[天日]收件(?=[，,。；;！？?、」』]|$)|通知.{0,10}拿到|(?:開會|會議)(?:當天|當日)(?:才|已|就)?到|發送|發信|發通知|前收|[天日]收(?=[；;，,。]|$)|收到|沒收到|沒確認|收的|寄的|寄信)/.test(t)||!new RegExp(timingDays+'|緊急事故|緊急(?:的)?臨時').test(t))return null;
  if(hits.length===1&&!/(?:寄|發).{0,40}(?:收|送達|後|到)|(?:收|送達).{0,35}(?:寄|發)|(?:前一日|前一天|一天前).{0,20}(?:當天|當日).{0,6}(?:收到|送達|送到)|(?:緊急|有急事).{0,45}(?:前一日|前一天|一天前|開會當天|會議當日)/.test(t))return null;
  if(hits.length>5)return null;
  const k=hits.map(h=>timingKey(h[0]));
  if(new Set(k).size!==k.length)return null;
  const common=/(?:三|兩|二|四|五)場都(?:不是緊急|不緊急|不急)|都沒有緊急事故/.test(t)?'ordinary':null;
  states={};
  for(let i=0;i<hits.length;i++){
   const h=hits[i],end=hits[i+1]?.index??t.length;
   const lead=t.slice(i?hits[i-1].index+hits[i-1][0].length:0,h.index);
   const label=lead.match(/([甲乙丙丁戊己庚辛壬癸])(?:為|是|的|例行|普通|確有|因|：|:)*$/)?.[1];
   if(label)labels[label]=k[i];
   const start=i===0&&h.index<34?0:h.index;
   const text=t.slice(start,end).replace(/[甲乙丙丁戊己庚辛壬癸](?:為|是|的|例行|普通|確有|因|：|:)*$/,'');
   states[k[i]]=timingState(text,null,common);
  }
  records=pastKinds.has('assembly')||/(?:開完|閉會|散會|已開|實際開過|已結束).{0,5}會員(?:代表)?大會.{0,8}(?:紀錄|記錄)|紀錄應分.{0,18}閉會.{0,14}報/.test(t);
  otherRecords=[...pastKinds].filter(x=>x!=='assembly');
 }
 const steps=Object.entries(states).map(([k,r])=>{
  const n=k==='assembly'?15:7;
  const ordinary='一般通知是開會 '+n+' 日前發出；按章程或大會通過的方式通知應出席者，並留存寄發、對象及退信等證明。';
  let result;
  if(r.mode==='urgent'){
   const actual=r.received===0?'依你提供的情況，開會當天才送達，未符合這項緊急通知例外。':r.received!=null?'你提供的是會前 '+r.received+' 日收到。':'目前還不能確認會前一日已送達。請核對實際送達日，以及是否已送達各應出席者。';
   result='確因緊急事故召集的臨時會，通知最晚須在開會前一日確實送達各應出席者，光寄出不夠。'+actual+(r.received>=1&&r.confirmed?'按已說明的實際送達時點，可用緊急通知例外；前提是已確實送達各應出席者。':r.received>=1?'按已說明的時點是在期限內；還要確認是否已送達所有應出席者。':r.received===0?'':'在核對送達前，不把緊急通知當作完成。');
  }else if(r.mode==='unknown'){
   result=ordinary+' 若要改用前一日送達例外，還要先確認是否確有緊急事故而召集臨時會議。';
  }else if(r.sent!=null){
   result=ordinary+(r.sent>=n?' 所述會前 '+r.sent+' 日發出，按發送時點符合一般期限；若有效通知，不能僅因較晚收到就說逾期。':' 所述會前 '+r.sent+' 日才發出，未達一般 '+n+' 日通知期；非緊急不能靠前一日收到補足。');
  }else if(r.received!=null&&r.received>=n){
   result=ordinary+' 依所述會前 '+r.received+' 日已送達，該時點並未晚於一般期限；仍須確保應出席者均獲有效通知。';
  }else{
   result=ordinary+' 只知道'+(r.received!=null?'會前 '+r.received+' 日才收到':'是否收到仍不清楚')+'，不宜先判通知期限；請確認實際何時發出，以及是否依適用方式通知。';
  }
  return [timingNames[k],result];
 });
 if(records)steps.push(['已閉會的會員（代表）大會紀錄','另從實際閉會起 30 日內報主管機關備查，不用發出通知或收到通知日期起算。']);
 const sources=[refs[0],refs[1],{title:'行政院公報：第10、11條說明及發送時點',source:'https://gazette2.nat.gov.tw/EG_FileManager/eguploadpub/eg029163/ch02/type1/gov10/num2/images/AA.pdf#page=5'}];
 for(const kind of otherRecords)steps.push(['前次'+timingNames[kind]+'的會議紀錄','原則自行留存並提供會員或會員代表閱覽，不適用會員大會的例行30日報備。如果該場特定決議依法須報主管機關或目的事業主管機關核辦，另依該事項附文件辦理。']);
 if(records||otherRecords.length)sources.push({title:'人民團體會務輔導辦法第12條：會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'});
 return {direct:true,guarded:true,category:'一般協會｜各場會議的通知期限',title:'一般通知看發出日期，緊急例外看實際送達',summary:(correction?'只更新你指定的那一場，其他場次保留。':'每場會議分開看，不能把緊急開會的送達方式套進一般通知。')+'下列只判通知條件，不逕認定會議或決議有效、無效。',steps,refs:sources,questionState:{focus:'social-notice-timeline'},socialNoticeTimelineContext:{scope:'social-notice-timeline',states,records,labels,otherRecords}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,handbookNotice,boardNoticeReceipt,ordinaryAssemblyNoticeOrganization,plainBoardEmergency,socialNoticeTimeline,datedAssociationNotice};return;}
root.verifiedAssemblyNoticeOrganization=ordinaryAssemblyNoticeOrganization;root.verifiedBoardNoticeReceipt=boardNoticeReceipt;root.verifiedPlainBoardEmergency=plainBoardEmergency;root.verifiedAssociationNoticeDispatch=route;
root.verifiedHandbookNotice=handbookNotice;
root.verifiedSocialNoticeTimeline=socialNoticeTimeline;
})(typeof window!=='undefined'?window:globalThis);
