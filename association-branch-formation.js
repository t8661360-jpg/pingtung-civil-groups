(function(root){
'use strict';
const ref=(title,code)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+code});
const people=ref('人民團體法第3、5、6、8至10、13、16、27、28、54、56條','D0050091');
const guide=ref('人民團體會務輔導辦法第4至8條','D0020094');
const moi={title:'內政部：社會團體分（支）會與分支機構',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=220308&sms=12360'};
const industry=ref('工業團體法第5、6、30、56、58條','D0050103');
const industryRules=ref('工業團體法施行細則第3、27條','D0050104');
const courtroom={title:'司法院：社團法人登記與分事務所',source:'https://www.judicial.gov.tw/tw/cp-1303-2734-9a89f-1.html'};
const topic=/^(?:換(?:個|一個)?(?:新)?(?:問題|題目)|另外問|新題)/;
const correction=/^(?:補充|更正|剛才|其實|那(?:如果|這個|改成))/;
const form=/分會|支會|分支機構|分事務所|分級組織|據點|辦事處|下級團體|分立|拆成|另(?:外)?立案|另(?:立|組|成立).{0,8}協會/;
const ask=/準備|想|設|成立|掛牌|立案|章程|大會|議決|理事會|選|分立|分級|費|證書|會員|代表|一起辦|合作辦/;
const options=[['branch','本會自己的分支機構'],['new','另立獨立協會'],['level','依章程設下級團體'],['split','既有團體正式分立']];
const branch=['本會自己的分支：不是另一個協會','先查本會章程有沒有設置分支的依據；只寫本會會址、沒有分支依據時，先向原主管機關確認章程及必要修正。再依章程擬組織簡則，由本會會員（會員代表）大會通過，報請主管機關核准後才實施；不能只有理事會同意就以已核准分會名義掛牌。屏東縣級立案團體向縣府，其他層級向原主管機關。'];
const internal=['直屬分會不另設一套會員與理監事','依內政部函釋，直屬分支屬內部組織，不另設自己的會員、會員大會、理事會或監事會。也不是自訂一套會員費的另一團體；如有總會經費或授權的活動收款，仍依總會程序及組織簡則。分會負責人不因頭銜自動成為總會會員代表；例如經會員單位推派、下級團體選派或依法分區選出的代表，才按各自適用規則確認。'];
const newOrg=['獨立協會要申請自己的立案','若地方成員要成立自己的協會，依人民團體法第8至10條另向主管機關申請許可、籌組及召開成立大會，成立大會後30日內檢具章程、會員名冊及選任職員簡歷冊申請立案，不能沿用原協會的證書。兩邊若均合法取得正式會籍，依各自資格名冊及章程核對表決權，不因一起辦活動就自動取得另一會的投票資格。'];
const level=['真正的下級團體：走分級，不是總會內部的分會','同一行政區域內依規定設分級組織，上級章程應載明名稱、下級團體選派代表名額與雙方權利義務等，並由上級出具同意文件、由下級向當地主管機關辦理。是否適用還要查組織類別及實際區域；不是掛「分會」牌或由分會會長自動當上級代表。'];
const split=['真的要分立才另提移轉方案','一起辦活動不等於正式分立。若既有團體真的要分立，依人民團體法第56條向主管機關申請核定；人事、財產、契約等權利義務如何處理，依會務輔導辦法第7條先由會員（會員代表）大會決議，再報請主管機關核定。原會的錢與欠款不會因另立協會自動移轉；有補助限制、契約或債權人時另核，不先過戶、轉款或承諾免責。'];
function branchApproval(q,last){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>380||/合作社|農會|漁會|公司|公會|工會|財團法人|外國/.test(t))return null;
 const unapproved=/沒(?:有|拿到)?(?:縣府)?核准|還沒准|尚未(?:取得)?核准|縣府卻還沒准|只(?:收到|有).{0,12}(?:收件|回執)/.test(t);
 const named=/分支機構|直屬分會/.test(t);
 const assoc=/協會|社會團體/.test(t);
 const corrected=last?.approval===true&&/^(?:更正|我只改|補充|那)/.test(t)&&named&&unapproved;
 if(/不是要開新分支|不是設分支|只把原本會址搬/.test(t))return null;
 const mixed=assoc&&named&&/下級團體|分級組織/.test(t)&&/簡則|決議|誰.{0,4}辦|同一個/.test(t);
 const oral=assoc&&/總部沒搬|原會址不搬|總會沒搬/.test(t)&&/另一個鄉|別的鄉|在外鄉/.test(t)&&/有組織的點|設.{0,8}據點|設.{0,8}分會/.test(t)&&/章程/.test(t)&&unapproved;
 if(!(mixed||oral||corrected||(assoc&&named&&unapproved&&/收件|簡則|章程|理事會|大會/.test(t))))return null;
 const first=unapproved?'還不能開始。主管機關收件或理事會同意，都不等於已核准。':mixed?'是兩個不同程序，既有會址不搬不必因此辦遷址。':'若說的是本會直屬分支，要先依章程和法定程序核准。';
 return {direct:true,category:'社會團體｜分支核准與分級',title:'直屬分支要核准後才實施',summary:first,steps:[...(mixed?[level]:[]),branch],refs:[people,guide],branchFormationContext:{kind:'branch',approval:true},questionState:{focus:'cross-association-branch-formation'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function route(q,last){
 const clean=String(q||'').normalize('NFKC').trim().replace(/\s+/g,'');
 if(!clean||clean.length>470)return null;
 const choice=/[;；]櫃檯分會型態確認:(branch|new|level|split)$/.exec(clean);
 const t=choice?clean.slice(0,choice.index):clean;
 /* 理解把關 1130-3：『想設分會也想改名／搬會址／辦法人登記，要先辦哪一個』是問兩件事的先後，這裡只答得了分會那一半，交回一般流程（把關層會出選單） */
 if(!choice&&/(先辦哪|先做哪|先弄哪|先處理哪|先申請哪|哪(一)?(個|件|樣|項)(要|應該|該)?先|先[^，,。？?]{1,10}還是先|誰先誰後|先後順序)/.test(t)&&/(改名|更名|換名字|改會名|會址|搬家|遷址|法人登記|改選|解散|修改?章程|統編|開戶)/.test(t))return null;
 /* 理解把關 1130-12：『關懷據點、共餐據點、長照據點』是服務方案，不是協會設分支機構 */
 if(!choice&&/(關懷據點|照顧據點|共餐據點|長照據點|巷弄長照|C據點|文健站)/.test(t)&&!/分會|支會|分支|辦事處|分立|分級|下級團體|另立/.test(t))return null;
 const target=/工業同業公會|工業會/.test(t)&&!/不是(?:工業同業公會|工業會)[，,。].{0,6}(?:是|一般|文化)/.test(t);
 if(target&&/服務據點|辦事處|分支機構/.test(t)&&/分區|外縣市|會址|分會/.test(t)){
  return {direct:true,category:'工業團體｜辦事處、分區代表與會址',title:'辦事處、分區選代表及搬主會址是三件事',summary:'先核立案所載的工業團體種類，再分別辦理，不能用同一個理事會決議取代。',steps:[
   ['只是服務據點','若要正式設辦事處，依工業團體法第6條及施行細則第3條，經會員大會決議，報請主管機關核准。設辦事處不會改掉主會址，也不因此產生新的代表。'],
   ['要分區選代表','工業同業公會依第30條先核對會員代表人數是否超過300人，再由理事會訂分區及名額，依細則第27條報主管機關核准，按各區代表比例辦預備會議和合開代表大會。若立案名稱為工業會，先核第56條的會員類別與代表產生法，再依第58條判斷何者準用；不能只由名稱推定同一套。'],
   ['要搬到其他縣市','工業團體主會址依第6條設於主管機關所在地。跨縣市先按第5條及組織區域查主管、地址與是否涉及變更組織，不套一般社會團體的會址備查，也不先假定可搬。']
  ],refs:[industry,industryRules],questionState:{focus:'cross-association-branch-formation'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(/合作社|農會|漁會|商業同業公會|工業同業公會|工業會|職業工會|工會|財團法人|管委會|外國機構|外國.{0,9}總會|境外|分公司|銀行/.test(t))return null;
 if(!choice&&/搬到|搬去|換去|搬遷|改郵寄|通訊地址/.test(t)&&/會址|辦公室|外縣市|高雄|法院/.test(t))return null;
 if(/發文|發函|借場|借用|簽(?:約|契約)|蓋章|印章|查(?:詢)?名冊|有幾個分會|分會有幾個|分會有哪幾個|分會名單/.test(t)&&!/掛牌|另.{0,4}立案|(?:設|成立).{0,5}(?:分會|分支|下級團體)|分立/.test(t))return null;
 const follow=!!(last&&!topic.test(t)&&correction.test(t)&&/分會|分立|分支|下級團體|獨立立案|另立|自己申請|總會/.test(t));
 if(!choice&&!follow&&!(form.test(t)&&ask.test(t)&&/協會|社會團體|人民團體|總會|本會/.test(t)))return null;
 const fork=/還沒決定|不確定|如果走前者|如果走後者|還是.{0,14}(?:另立|另組|另成立|另行立案|獨立協會)|差別|哪一種/.test(t);
 const noNew=/不(?:打算|想|會)?(?:另外|再|另行)?立案|不是另組|不要另立/.test(t);
 const newPath=/(?:另|獨立).{0,5}(?:立案|組協會|成立協會|成立.{0,4}協會)|(?:自己|當地人).{0,8}(?:申請|新設|成立).{0,7}協會|另立(?:自己的|獨立)?協會|新會.{0,8}立案/.test(t)&&!noNew&&!/(?:分會|支會|分支機構|辦事處)[^，,。？?]{0,3}(?:也|還|就)?(?:要不要|需不需要|需要|是否要?|要|得|應該)[^，,。？?]{0,3}另外?(?:行)?(?:立案|申請立案|登記)/.test(t); // 理解把關 20261130-15：「分會要另外立案嗎」問的是分會本身，不是另立獨立協會
 const direct=/本會.{0,15}(?:分會|分支|據點)|(?:設|開|弄|成立).{0,10}(?:分會|分支)|分事務所|直屬分會|總會.{0,12}(?:分支|辦事處)/.test(t)&&!/不是.{0,10}(?:底下的分會|直屬分會|分支機構)/.test(t);
 const hasLevel=/分級組織|下級團體/.test(t);
 const hasSplit=/分立|拆成|移轉.{0,5}(?:欠款|財產)|款項.{0,12}欠款/.test(t);
 const kind=choice?.[1]||(fork?'':hasLevel?'level':newPath?'new':(direct||noNew)?'branch':hasSplit?'split':follow?last.kind:'');
 const selected=kind==='branch'?[branch,internal]:kind==='new'?[newOrg,...(hasSplit||/合作辦|合辦|欠款|財產/.test(t)?[split]:[])]:kind==='level'?[level]:kind==='split'?[split]:[branch,internal,newOrg,...(hasSplit?[split]:[])];
 const court=/社團法人|已辦法院登記|法院法人登記|分事務所/.test(t)&&!/未辦法院|尚未登記|沒辦法院/.test(t);
 if(court&&kind==='branch')selected.push(['已有法院法人登記：另外查分事務所','主管機關核准不等於法院已完成分事務所登記。若是社團法人的分事務所，另向原登記法院確認許可文件、負責人證明與用印等。']);
 const label=options.find(([key])=>key===kind)?.[1];
 return {direct:true,category:'社會團體｜分會、分級與另立',title:label?'協會組織路徑：'+label:'先分清楚：直屬分會、另立協會、分級或分立',
 summary:kind==='branch'?'不能只靠理事會同意就掛牌。直屬分支要照章程擬簡則，經大會決議並報主管機關核准。':kind==='new'?'新成立的協會要辦自己的立案，不借原會證書。兩會合辦活動不等於分立。':kind==='level'?'依章程和上下級組織關係辦理，不是把總會分會當成新協會。':kind==='split'?'真正的分立涉及主管機關核定和財產、契約等移轉程序，不能先把錢或欠款搬走。':'本會的服務點和新的獨立協會，走不同程序；若真的要把原會的款項或欠款轉給別人，還要再分清楚是否屬正式分立。',
 steps:selected,refs:[people,guide,moi,...(court&&kind==='branch'?[courtroom]:[])],questionState:{focus:'cross-association-branch-formation'},
 branchFormationContext:{kind},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(!kind?{choiceHeading:'您想辦的是哪一種？',choices:options.map(([value,label])=>({label,question:t+'；櫃檯分會型態確認:'+value}))}:{})};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route,branchApproval};else {root.verifiedAssociationBranchFormation=route;root.verifiedAssociationBranchApproval=branchApproval;}
})(typeof window!=='undefined'?window:globalThis);
