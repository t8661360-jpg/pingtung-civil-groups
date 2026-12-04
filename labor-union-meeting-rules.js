(function(root){
'use strict';
const ref=(p,n,t)=>({title:t+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const u=n=>ref('N0020001',n,'工會法'), rules=n=>ref('N0020016',n,'工會會員大會或會員代表大會委託出席辦法');
const proxy=/委託|代理|代投|代到|代開|替人投|帶兩張/;
const voting=/門檻|表決|票數|幾票|過半|出席|親自|簽到|退席/;
const notice=/通知|送達|召集|延期|改期|提早|臨時|幾天/;
const general=/會員(?:代表)?大會|代表大會|工會大會|工會.{0,7}大會/;
const committee=/理事會|監事會/;
const statute=/停權|除名|改章|修章|章程變更|處分財產|財產處分|決算/;
const negative=/(?:不是|並非|非屬|不屬於)(?:(?:職業|企業|產業|勞工)工會|工會)(?!會員|理事|監事)/;
const clearGroup=/工會/;
const selected={assembly:'會員／會員代表大會',board:'理事會／監事會'};
const key=/^櫃檯確認工會會議:(assembly|board)$/;
const finances=n=>ref('N0020014',n,'工會財務處理準則');
function annualFiling(q,prior){
 const t=q.replace(/(?:不是|並非|不問)(?:要問的?是?|要問|問的是)?(?:一般協會|普通協會|商業同業公會|商業公會|工商團體|合作社)[，,；;：:]?/g,'');
 if(/協會|公會|工商團體|工商會|合作社|工會聯合組織|總工會|工會聯合會|不確定|沒說/.test(t)||negative.test(t))return null;
 const follow=prior?.filing===true&&/^(?:那|更正|補充|所以|再問|如果)/.test(t);
 const clean=t.replace(/(?:不是問|不問|並非在問)(?:理事會)?(?:編表|編製|開會通知|票數|表決門檻)[，,；;：:]?/g,'');
 if(!clearGroup.test(clean)&&!follow)return null;
 if(/改選|選票|罷免|委託|代理|法定出席|幾票|幾%|過半|表決門檻|出席門檻|能不能表決|投票數|成會|通知|送達|年費|補助|核銷|報稅|所得稅|欠費|清算|動支|財產處分|停權|除名|監事查帳|原始憑證|會議紀錄|會議記錄/.test(clean))return null;
 const subject=/決算|年度.{0,5}(?:帳|報表)|去年.{0,8}(?:帳|會計報告|財報)/.test(clean);
 const sendDate=/報(?:給|送|請|備|主管機關|縣府)|備查|送(?:到|出|件|主管機關|縣府|政府)|交(?:到|主管機關|政府|縣府)|多久.{0,7}(?:送|報|交)|(?:哪(?:一)?天|何時|什麼時候|幾天|多(?:久|長)).{0,5}(?:起算|開始算|送)|是不是.{0,6}(?:30|三十)日/.test(clean)||follow&&/(?:三十|30)[日天].{0,24}(?:開始算|起算)/.test(clean);
 if(!(subject&&sendDate||follow&&sendDate&&/三十[日天]|30[日天]|起算|開始算/.test(clean)))return null;
 const unapproved=/(?:還沒|未|沒有|尚未)(?:正式|依法|表決)?(?:通過|承認|議決)|(?:還沒|未|沒有|尚未)(?:開|召開)大會|只(?:有|經).{0,8}(?:理事會|監事會|監事).{0,12}(?:先|通過|審|看過|編)/.test(clean);
 const approved=/(?:大會).{0,19}(?:已(?:經)?(?:正式|表決)?(?:通過|承認|議決)|點頭了|(?:已經)?通過了)|(?:已(?:經)?(?:正式|表決)?通過|點頭了).{0,7}(?:決算|去年(?:的)?帳)|(?:決算|年度.{0,5}帳).{0,12}(?:已(?:經)?(?:正式)?通過|大會通過了)/.test(clean);
 const deadline='從會員大會或會員代表大會議決通過決算後算三十日內，報主管機關備查。';
 return {direct:true,category:'工會｜年度決算報備',title:'工會年度決算：大會通過後三十日內報備',
  summary:unapproved?'還不能把它當成已通過的決算報備。大會還沒通過，三十日的期限還沒開始。':approved?deadline:'要看大會是否議決通過。'+deadline+'只有討論或投票沒通過，不能按已通過報備。',
  steps:[['三個月是編製期限','理事會應在年度結束後三個月內編製該年度業務報告書及決算書（表），不是在這三個月內一律完成報備。'],['先審核，再由大會議決','送監事審核；有監事會的要由監事會決議。審核意見送理事會，再提會員大會或會員代表大會議決。'],['按實際通過日期起算','大會議決通過後三十日內報主管機關備查；不以理事會編好、監事簽名或年底作為這三十日的起算點。請用大會紀錄核對通過日期。']],
  refs:[finances(13)],laborUnionMeetingContext:{q,filing:true,mode:''},questionState:{focus:'labor-union-annual-filing'}};
}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>375)return null;
 const selection=raw.match(key)?.[1];
 if(selection&&!prior?.q)return null;
 if(selection)return route(prior.q,null,selection);
 const forced=arguments[2];
 if(!forced){const filing=annualFiling(raw,prior);if(filing)return filing;}
 if(negative.test(raw)&&/(?:一般|普通|屏東).{0,6}(?:協會|社會團體)/.test(raw)&&(proxy.test(raw)||/撤回|終止委託/.test(raw))&&!/(?:只問|確定是).{0,4}(?:理事會|監事會)/.test(raw)&&(!committee.test(raw)||general.test(raw))){
  return {direct:true,category:'一般社會團體｜會員大會委託',title:'一般社會團體不是工會：同一人最多代理一人',summary:/(?:本人|自己).{0,12}(?:到場|趕到|到了)|(?:書面)?撤回|終止委託/.test(raw)?'你說的是一般社會團體，不是工會。選舉或罷免時，委託人本人到場，依人民團體選舉罷免辦法第7條，應書面終止委託、辦理簽到，再行使本人權利。':'你說的是一般社會團體，不是工會。不能把兩張委託書都算給同一位受託人。',steps:[['大會書面委託','依人民團體法第42條，不能親自到會員（代表）大會時，可書面委託同團體其他合格會員（代表），每人最多代理一人；該條沒有商業公會半數或工會三分之一的總量上限。'],['各項議案及權利分開核對','依實際有效會員資格、代理文件和議案核對出席及表決。改章與除名之決議各須出席者三分之二以上同意，不能用一張票替代不同議案；若本人到場涉及選舉或罷免，依人民團體選舉罷免辦法第7條書面終止委託並簽到。已發選票而未投，請主席及發票人員核對並據實更正，不發重複票；若票已入匭，不自行抽票或再投同一資格，交由選務依規保全處理。確已離席或發現重複代理應據實登記，依法清查後不足成會人數就不續行。']],refs:[ref('D0050091',42,'人民團體法'),ref('D0050091',27,'人民團體法'),ref('D0050093',7,'人民團體選舉罷免辦法'),ref('D0020094',16,'人民團體會務輔導辦法')],questionState:{focus:'compound'}};
 }
 if(negative.test(raw)||/勞資會議|勞保|勞保局|罷工|集體協商|勞動契約|集體勞動條件|工會聯合組織|總工會|工會聯合會/.test(raw))return null;
 const clean=raw.replace(/(?:不是|並非)(?:(?:商業|職業|工業)(?:同業)?公會|公會|一般協會|社會團體)[，,；;：:]?/g,'');
 if(/(?:工業|職業|商業)(?:同業)?公會|社會團體|協會|合作社|沒說是工會|不確定是工會/.test(clean))return null;
 const follow=!!prior&&!/^(?:另案|另問|換一題|換題|新題|重問)/.test(clean)&&/^(?:那|更正|補充|如果|其實|後來|再問)/.test(clean);
 const isUnion=clearGroup.test(clean)||follow;
 if(!isUnion||!(proxy.test(clean)||notice.test(clean)||voting.test(clean)||statute.test(clean)))return null;
 const unsure=/(?:沒說是|沒有說是).{0,14}(?:還是|或)|不知道是.{0,14}(?:還是|或)|未確認.{0,10}會議/.test(clean);
 let m=general.test(clean), b=committee.test(clean);
 if(/(?:不是|不開|不是要開)(?:工會)?會員(?:代表)?大會/.test(clean))m=false;
 if(/(?:不是|不開)(?:工會)?(?:理事會|監事會)/.test(clean))b=false;
 if(forced){m=forced==='assembly';b=forced==='board';}
 else if(unsure){m=false;b=false;}
 if(!m&&!b&&follow&&prior.mode){m=prior.mode==='assembly';b=prior.mode==='board';}
 if(!m&&!b&&!proxy.test(clean)&&!notice.test(clean)&&!/停權|除名/.test(clean))return null;
 const isProxy=proxy.test(clean), wantsNotice=notice.test(clean), isStatus=/停權|除名/.test(clean);
 const special=/改章|修章|章程.{0,5}(?:變更|修正)|財產.{0,3}處分|處分財產/.test(clean);
 const num=clean.match(/(?:親自出席|親到|本人|自己到(?:了)?)(\d{1,5})(?:個?人|位|席)/);
 const total=num?Number(num[1]):0;
 const needsPick=!m&&!b&&!isStatus;
 const steps=[],refs=[u(24),u(27)];
 if(isStatus){
  steps.push(['還沒生效，不先當成已停權或除名','欠費、催繳通知或有人提案，不等於處分已生效；先核對工會章程的資格、條件與程序。依《工會法》第26條，會員停權或除名前，於會員或會員代表大會議決前必須給當事人陳述意見的機會。不能把不准說明當成處分程序；按實際有效的會員資格核對名冊與投票。']);
  refs.push(u(12),u(26));
 }
 if(m||needsPick||isStatus){
  if(isProxy||needsPick) {
   steps.push(['會員大會的書面代理：上限是親到三分之一','只有同會另一位合格會員或會員代表能受書面委託，每人最多受託一人，全場代理人數不得超過親自出席者的三分之一。'+(total?'若 '+total+' 人都是有效親到，最多 '+Math.floor(total/3)+' 人可受託出席。':'')+'全場超額按受託簽到先後，無法辨別先後才抽籤，不能只看帶來幾張紙。']);
   steps.push(['受託人與委託人到場分開登記','先核名冊和簽到，受託人不能同時代理兩人；同一委託人重複委託多人的，其重複委託都無效。委託人本人後來親自出席即視為終止委託，應更正簽到、出席證和可用票數。主席宣布開始選舉或罷免後，不得再行委託或受託，不把本人、代理算成兩票。']);
   refs.push(rules(3),rules(4),rules(5),rules(6),rules(7));
  }
  if(wantsNotice&&m){
   steps.push(['會員或會員代表大會通知要送達','定期大會每年至少一次，十五日前送達。真正召集臨時會員（代表）大會，原則三日前送達，只有因緊急事故召集才可於一日前送達。通知寫事由、時間和地點；原會議改期不自動成為緊急臨時大會。']);
   steps.push(['有合法請求卻沒有召集','工會監事可以依第23條請求開臨時大會；設監事會時由監事會決議提出。理事長自合法請求之日起十日內仍未召集，原請求人之一人或數人可申請主管機關指定召集。十日不是臨時大會的通知期限，也不是一般協會的三十日。']);
   refs.push(u(22),u(23),u(25),ref('N0020002',24,'工會法施行細則'));
  }
  if(voting.test(clean)||special||isStatus){
   steps.push(['先算成會，再逐案算同意票','工會會員或會員代表大會要有應出席人數過半才開會。一般議決如承認決算，要實際有效出席人數過半同意；第26條第一項第1到5款，如改章、處分財產、停權及除名規定，須出席三分之二以上同意。沒有應到和實際有效出席資料，不說一定成會或猜同意票數。']);
   if(!refs.some(v=>v.source.endsWith('flno=26')))refs.push(u(26));
  }
 }
 if(b||needsPick){
  steps.push(['理事會、監事會不套大會代理規則','依第24條，理事會應由理事親自出席，書面委託或朋友帶來的票不算理事出席；設有監事會者也準用。'+(wantsNotice?'理事會定期會議通常七日前送達通知；真正臨時會議最遲一日前送達。三分之一以上理事請求，或理事長認為有必要，可召集臨時理事會。':'')]);
 }
 const lead=isStatus?'工會停權或除名不能只看欠費。大會表決前，必須讓當事人有機會說明。':m&&b?'兩場算法不一樣：工會理事、監事會須親自出席；會員（代表）大會可依規委託，但上限是親到人數的三分之一。':needsPick?(wantsNotice&&!isProxy?'先確認會議種類。工會大會和理事會的通知日數不同，臨時改期不等於召集臨時會。':'先分會議：工會大會可以依法書面委託，理事會或監事會要本人出席。'):b?'工會理事會、監事會不能拿書面委託代替本人出席。':wantsNotice&&!isProxy?'工會臨時會員大會一般要三日前送達通知，緊急事故才可一日前；有合法請求卻沒召集則另看十日。':!isProxy?'工會會員（代表）大會先看應出席者過半，再按議案算同意票；兩個過半的分母不同。':'工會會員（代表）大會的代理上限是親自出席人數的三分之一，不是商業公會的一半。';
 return {direct:true,title:(b&&!m?'工會理事會、監事會：出席與委託':'工會會員大會：委託、通知和表決門檻')+(isStatus?'（含欠費停權與除名）':''),category:'工會｜會議及會員權利',summary:lead,steps,refs,
  laborUnionMeetingContext:{q:raw,mode:m&&b?'':m?'assembly':b?'board':''},questionState:{focus:'compound'},
  ...(needsPick?{choiceHeading:'你說的是工會哪一種會議？',choices:Object.entries(selected).map(([k,label])=>({label,question:'櫃檯確認工會會議:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedLaborUnionMeetingRules=route;
})(typeof window==='object'?window:globalThis);
