/* Separate business/industrial guild vote rules from generic question matching. */
(function(root){
'use strict';
const LAW='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=';
const E=n=>({title:'人民團體選舉罷免辦法第'+n+'條',source:LAW+'D0050093'});
const clean=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
function ballot(t){
 const tel={label:'聯絡承辦',view:'contact',sub:''};
 const TAIL='\n\n其他細節請洽縣府社會處承辦人員，縣府總機 08-7320415。';
 /* A change in voting method is not a change in the office or the purpose of the vote. */
 const guild=(/(同業公會|商業(?:公會|會)|工業(?:公會|會))/.test(t)||/^公會(?:選(?:舉)?(?:理監事|理事(?!長)|監事)|修章|改章程|修改章程)/.test(t))&&!/(合作社|工會|自由職業|醫師|律師|會計師|技師|建築師|藥師|護理)/.test(t);
 const mail=/(通訊(?:投票|選舉|方式)|郵寄|寄(?:送)?(?:紙本)?選票|回寄.{0,6}(?:同意票|表決票|選票))/.test(t);
 const remote=/(LINE|遠端|遠距|線上|手機|網路).{0,8}(投票|選舉|表決)|(投票|選舉|表決).{0,8}(LINE|遠端|遠距|線上|手機|網路)/i.test(t)||/(?:電子郵件|E-?mail).{0,10}(?:寄回|傳回|交回|回傳)|(?:選票|投票).{0,9}(?:電子郵件|E-?mail)/i.test(t);
 const choice=t.replace(/不是(?:問|要)?(?:能不能|可不可以|是否|可以)?(?:線上開會|遠端投票|理監事改選|改選|罷免)[，,、。；; ]*/g,'');
 const elect=/(選(?:舉|出|任)?(?:新一屆)?(?:理監事|理事(?!長)|監事)|(?:理監事|理事(?!長)|監事).{0,5}(?:選舉|改選|選票)|(?:理監事|理事(?!長)|監事).{0,6}(?:郵寄投票|通訊投票)|改選|公會選舉)/.test(choice);
 const recall=/罷免/.test(choice), amend=/修章|改章程|章程修正|修改章程/.test(choice)&&/表決|議案|要不要改|同意票/.test(choice);
 const delegates=/(選|選舉|推選|改選)(?:各區|分區)?會員代表|會員代表.{0,6}(選舉|改選)/.test(choice);
 const chair=/互選.{0,4}理事長|選(?:(?:舉|出|任))?理事長|理事長.{0,5}(改選|選舉)/.test(choice);
 if(guild&&(mail||remote)&&(recall||amend||delegates||chair||remote&&elect)){
  const ans=(title,summary,statutes)=>({direct:true,category:'工商團體選務',title,summary,statutes,notes:[],questionState:{focus:'guild-ballot-scope',domain:'guild',guildBallotType:/工業/.test(t)?'工業同業公會':/商業/.test(t)?'商業同業公會':'同業公會'},actions:[tel]});
  if(recall)return ans('公會罷免理監事，不能套紙本通訊選舉', '不能用第23條寄選票罷免。第23條只適用章程明定的理事、監事選舉；罷免原則是同地點集會，由有權選舉的人依法行使罷免權。電子罷免票是票的形式，不等於遠端投票。商業公會還要核對商業團體法第66條等適用事由與程序。',[E(3),E(6),E(23),E(34),{title:'商業團體法第66條',source:LAW+'D0050100'}]);
  if(amend)return ans('公會修章表決不適用紙本通訊選舉', '通訊選舉不等於修章表決。商業同業公會應由會員大會依商業團體法第29條辦理，章程變更須有會員代表三分之二以上出席、出席代表三分之二以上同意；工業同業公會依其專法。不要把寄選票當開會。',[E(23),{title:'商業團體法第29條',source:LAW+'D0050100'},{title:'工業團體法',source:LAW+'D0050103'}]);
  if(delegates)return ans('分區選會員代表，不套公會理監事紙本通訊選舉', '第23條的紙本通訊選舉只規範理事、監事，不是選會員代表的依據。若依法辦分區代表選舉，先看各該團體專法、施行細則與章程，及第24條適用條件，不要自行比照寄票；工業同業公會先核工業團體法第30條及施行細則第27條。',[E(23),E(24),{title:'內政部：選會員代表與理監事通訊選舉不同',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256671'},{title:'工業團體法第30條及施行細則第27條',source:LAW+'D0050104'}]);
  if(chair)return ans('選理事長不適用理監事紙本通訊選舉', '第23條的郵寄程序只適用理事、監事的選舉，不等於可以郵寄選理事長。依法由理事互選；設常務理事時，依適用專法自常務理事中選。',[E(3),E(23),{title:'商業團體法第20條',source:LAW+'D0050100'},{title:'工業團體法第20條',source:LAW+'D0050103'}]);
  return ans('公會改選不能用 LINE 遠端投票代替紙本', '章程寫可通訊選舉，也不能把第23條的紙本選票換成 LINE 或遠端網路或電子郵件回傳。章程未明定時須先依法修章；第6條允許現場電子選票，是票的形式，與遠端不同；要採紙本通訊，按第23條審定名冊、寄票與選務辦法辦。',[E(3),E(6),E(23)]);
 }
 if(guild&&mail&&elect&&!recall&&!amend&&!delegates&&!chair){

  return{direct:true,category:'職業團體',title:'同業公會理監事選舉可以用通訊選舉，但要先在章程訂定',summary:'可以，但要先在章程訂定。\n\n商業同業公會的選舉罷免，除商業團體法及施行細則以外，依人民團體選舉罷免辦法辦理（商業團體法施行細則第45條）；工業同業公會也一樣（工業團體法施行細則第52條）。\n\n人民團體選舉罷免辦法第23條規定：理事、監事的選舉，得於章程訂定採用通訊選舉。辦理時：\n1. 理事會在開票日四十五日前開會，審定會員（會員代表）資格，造具名冊供閱覽。\n2. 開票日三十日前，依名冊印製並寄送紙本通訊選舉票。\n3. 要訂定通訊選舉辦法，載明選舉通知、選務人員、投票規則及認定、開票、選舉爭議、當選人通知、公告等事項，經理事會通過後實施，並報主管機關備查。\n\n章程還沒有訂的，要先修改章程。'+TAIL,statutes:[{title:'商業團體法施行細則第45條',source:LAW+'D0050101'},{title:'工業團體法施行細則第52條',source:LAW+'D0050104'},{title:'人民團體選舉罷免辦法第23條',source:LAW+'D0050093'}],notes:[],questionState:{focus:'guild-ballot-scope',domain:'guild',guildBallotType:/工業/.test(t)?'工業同業公會':/商業/.test(t)?'商業同業公會':'同業公會'},actions:[tel]};
 }

 return null;
}
function roster(t){
 const tel={label:'聯絡承辦',view:'contact',sub:''};
 const TAIL='\n\n其他細節請洽縣府社會處承辦人員，縣府總機 08-7320415。';
 const S=(n,p)=>({title:n,source:LAW+p});
 const mk=(cat,title,summary,st)=>({direct:true,category:cat,title,summary:summary+TAIL,statutes:st,notes:[],questionState:{focus:'cross-1130r7'},actions:[tel]});
 const OTHER=/(合作社|社員|工會|政黨|基金會|寺廟|宮廟)/;
 const commercial=/商業同業公會|商業公會|商業會/.test(t);
 const notWithdrew=/(?:未|沒(?:有)?|不是|並未|不曾)(?:(?:公司|行號|工廠)(?:要|已)?)?(?:正式)?退會/.test(t);
 if(commercial&&/(改派|換|更換|換掉|變更).{0,7}(會員代表|代表)/.test(t)&&/(原(?:本|來)?代表|原(?:本|來)?會員代表|舊代表|舊會員代表)/.test(t)&&/(選舉|投票|表決|罷免權|理事|監事)/.test(t)){
  return mk('商業公會選務','公司改派代表不是退會：新代表派定後，舊代表不能投票',
    '先核對公司是否已正式派定新代表。只有換人，公司不因此退會。依商業團體法第16條，公司經正式派定新代表，原代表喪失代表資格；第18條的表決、選舉、被選舉及罷免權，不再由原代表行使。新代表的身分與資格須依公會名冊及本次選務程序核對。若尚未派定，不能因此認定舊代表已被改派，也要確認他仍符合職務等資格。若原代表兼理事、監事，其喪失代表資格後應即解任，候補依次遞補（第25條第1款）；不是公司退會的第4款。',
    [S('商業團體法第16條、第18條、第25條','D0050100'),S('商業團體法施行細則第13條及第14條','D0050101')]);
 }
 const explicitReplacement=/(改派|換|替換|變更).{0,7}會員代表/.test(t);
 if(explicitReplacement&&notWithdrew&&/(?:公會|同業公會)/.test(t)&&!OTHER.test(t)&&!/(醫師|律師|會計師|技師|建築師|藥師|護理)/.test(t)){
  const industrial=/工業/.test(t);
  return mk('工商團體選務','公司只換派會員代表，不是辦退會',
    '只換公司派出的代表，和公司退出公會是兩件事。'+(commercial?'商業同業公會的公司可依業務需要改派，正式派定後原代表喪失資格；通知公會更新名冊。':industrial?'工業同業公會的工廠應以書面通知公會改派代表；確認新代表資格並更新名冊。':'請確認是商業還是工業同業公會，以核對代表資格及通知方式；這裡不直接當成公司退會。'),
    [...(!industrial?[S('商業團體法第14條、第16條及第18條','D0050100')]:[]),...(!commercial?[S('工業團體法施行細則第15條','D0050104')]:[])]);
 }
 /* 每日巡檢 2026-12-28：「贊助會員有沒有選舉權」的「有沒有」是問句，不是名冊註明沒有選舉權 */
 const onlyIneligible=/(?:只|僅|只有)(?:有|是|限制|沒有|無)?(?:被選舉權|參選資格)|(?:(?<!有)沒有|(?<!有)無|限制).{0,2}被選舉權/.test(t)&&/(領票|投票|選舉權|表決)/.test(t);
 const noVote=/(?:(?<!有)無|(?<!有)沒有|不得行使|限制).{0,2}(?<!被)選舉權/.test(t)&&!/(?:不是|並非|並沒有)(?:無|沒有|限制)選舉權/.test(t);
 if(!OTHER.test(t)&&(!/公會/.test(t)||/(?:工商|商業|工業)?同業公會/.test(t)&&!/(醫師|律師|會計師|技師|建築師|藥師|護理)/.test(t))&&/(協會|社會團體|人民團體|會員|名冊|^(?:更正|不是|補充))/.test(t)&&/(領票|投票|選舉|表決)/.test(t)&&(onlyIneligible||noVote)){
  return mk('選舉與改選','選舉名冊上的出席、投票及參選資格要分開',
    noVote&&!onlyIneligible?'如果本次選舉的有效審定名冊註明沒有選舉權，不能因列在名冊就領票投票。先核對限制依據、範圍及效力；有爭議要依法更正，不先投了再說。名冊列名關係出席資格，並不一律等於享有投票、參選或罷免權。':'只有被選舉權限制，不等於沒有選舉權。若已具本次出席及選舉資格，沒有其他有效的投票限制，仍可依法領票；不能因可領票便把他列為候選人。有爭議先比對有效名冊及限制依據。',
    [S('人民團體會務輔導辦法第10條','D0020094'),S('人民團體選舉罷免辦法第5條','D0050093'),S('人民團體法第16條','D0050091')]);
 }

 return null;
}
function route(q,prior){
 const t=clean(q);
 if(!t||t.length>650)return null;
 const primary=ballot(t);
 if(primary)return primary;
 if(prior?.focus==='guild-ballot-scope'&&['工業同業公會','商業同業公會','同業公會'].includes(prior.guildBallotType)&&/^(?:那|所以|更正|補充|如果)/.test(t)&&!/(公會|協會|合作社|社員|基金會|工會|另問|換題)/.test(t)&&/(?:罷免|會員代表|理監事|理事|監事|修章|改章程)/.test(t)&&/(?:寄.{0,4}選票|郵寄|通訊選舉|通訊投票|LINE|遠端投票|回寄.{0,6}(?:同意票|表決票|選票)|電子郵件)/i.test(t)){
  const carried=ballot(prior.guildBallotType+'，'+t);
  if(carried)return carried;
 }
 return roster(t);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedGuildElectionScope=route;
})(typeof window!=='undefined'?window:globalThis);
