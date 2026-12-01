(function(root){
'use strict';
const law=(p,n,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const credit=/信用合作社|信合社/;
const financial=/年度(?:財報|帳|書類|報表|書表|營業|報告|決算)|(?:營業|會計)年度|年底.{0,7}(?:關|結)?帳|財報|財務報(?:告|表)|決算|營業書表|會計報告|驗收.{0,5}(?:帳|決算)/;
const filing=/備查|申報|報送|報備|補報|報哪|報給|報.{0,5}(?:誰|機關|縣府)|中央銀行|金管會|一個月|1個月|十五日|15日|十五天|15天|期限|算嗎|多久|送件/;
const annualMeeting=/社員(?:代表)?大會|代表大會/;
const delay=/還沒開|未開|延期|延後|逾期|幾個月|三個月|3個月|四個月|4個月|年度終了|年度結束|開不成/;
const address=/(?:社址|地址|址).{0,11}(?:更動|變更|要換|改了|要改|遷移|搬)|(?:更動|變更|改|換|遷移|搬).{0,12}(?:社址|地址|總社|分社|原址|新址)|(?:總社|分社|管理部門|行政辦公室).{0,6}(?:遷址|搬家|搬遷|搬走)|換照/;
const reset=/^(?:另案|另問|換一題|換題|新題|重問一件|換個問題)/;
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>375)return null;
 const t=raw.replace(/(?:不是|並非|非)(?:一般|普通)?(?:消費|勞動|生產)?合作社[，,；;]?(?:而是|是)?/g,'');
 if(/(?:不是|並非|非)(?:信用合作社|信合社)|(?:一般|普通|消費|勞動|生產)合作社|公會|工會|協會|社會團體/.test(t))return null;
 const f=financial.test(t), m=annualMeeting.test(t), d=delay.test(t);
 const a=address.test(t)&&(f||/社址|總社|分社|營業執照|換照|管理部門|辦公室|我們(?:的)?(?:信用合作社|信合社)/.test(t));
 const newTurn=credit.test(t);
 const follow=!!prev&&!reset.test(t)&&/^(?:那|如果|更正|補充|後來|其實|再問)/.test(t)&&(a||f||m&&d);
 if(!newTurn&&!follow)return null;
 if(!a&&!((f&&(filing.test(t)||m&&d))||m&&d&&/營業年度|會計年度|財報|決算/.test(t))&&!(follow&&f&&/承認|通過|討論|表決/.test(t)))return null;
 if(/(?:帳戶|存戶|貸款人|借款人|會員個人|社員個人|通訊|戶籍).{0,6}地址|假訊息|撤銷決議|罷免|遺失存摺/.test(t))return null;
 const noApproval=/只(?:有)?討論|尚未(?:正式)?(?:通過|承認)|還沒(?:表決|正式)?(?:通過|承認)|沒(?:有)?(?:表決|正式)?(?:承認|通過)|未經(?:大會)?承認|沒有表決/.test(t);
 const yesApproval=/(?:已|正式|後來).{0,8}(?:承認|通過|點頭)|大會.{0,12}(?:過了|點頭)/.test(t);
 const pending=noApproval?true:yesApproval?false:!!(follow&&prev.pending);
 const useAddress=a;
 const useFinancial=f||m&&d;
 const combined=useAddress&&useFinancial;
 const steps=[],refs=[];
 const push=(x)=>{if(!refs.some(y=>y.source===x.source))refs.push(x)};
 if(useAddress){
  steps.push(['先確認變更的是哪個地址','如果是營業執照上記載的地址，依《信用合作社法》第49條，要先經中央主管機關金融監督管理委員會（金管會）許可，再申請換發執照；不是先搬再只向縣府備查。若只搬總社的非營業管理部門，不等於營業部遷移；依金管會函釋，應按非營業用辦公場所規定事先申請同意。總社營業部與分社也須分開確認，請用實際變更項目核對各自的申請程序。']);
  push(law('G0380058',5,'信用合作社法第5條：主管機關'));push(law('G0380058',49,'信用合作社法第49條：營業執照變更'));
  refs.push({title:'金管會函釋：總社非營業管理部門地址變更',source:'https://law.fsc.gov.tw/LawContent.aspx?id=GL002532'});
 }
 if(useFinancial){
  steps.push(['開大會與報送是兩個期限','提請承認年度財務及營業書表的社員（代表）大會，原則上應在每個營業年度終了後三個月內召集。有正當事由，須報請縣（市）政府或直轄市政府財政局核准，並非單純知會。']);
  steps.push(['正式承認後才開始算十五日',(pending?'只討論、尚未正式承認，不會開始算這一段十五日；不等於可以忽略召集期限。':'從社員（代表）大會正式承認年度財務及營業書表算，不是從年底、搬遷日或選舉日算。')+'承認後十五日內，依《信用合作社法》第37條準用《銀行法》第49條，分別向主管機關及中央銀行報備。不要套用一般合作社的「承認後一個月」。地方與中央的實際收件分工，請向所在地主管機關及金管會銀行局確認。']);
  push(law('G0380072',7,'信用合作社法施行細則第7條：年度大會及例外'));push(law('G0380058',37,'信用合作社法第37條：準用銀行法'));push(law('G0380001',49,'銀行法第49條：年度書表備查與公告'));
 }
 if(combined||/改選|會議紀錄|補寄/.test(t)){
  steps.push(['按事項分開辦理','總社地址或執照變更、年度財務備查、改選與會議紀錄各有目的與程序。即使同一天辦，也不要用同一個期限或一張表替代。改選及紀錄的報送請另按信用合作社的選務規則與個別應報事項核對；本站未確認此情境的收件表單及期限，不先替你猜。']);
  push(law('G0380058',16,'信用合作社法第16條：理監事任期與改選'));
 }
 const title=combined?'信用合作社：地址變更和年度書表備查要分開':useAddress?'信用合作社：先確認營業執照與地址變更':'信用合作社：大會召集三個月，財務書表承認後十五日';
 const lateQuestion=m&&d&&/還沒開|未開|延期|延後|逾期|開不成/.test(t);
 const summary=combined?'這是信用合作社，不是一般合作社。營業執照地址變更須先查金管會許可及換照；年度財務書表則從社員（代表）大會承認後算十五日，不能共用一個月。':useAddress?'營業執照上的地址如果要變更，須先經金管會許可再申請換照；只搬非營業的管理辦公室是另一項程序。':lateQuestion?'不能只知會縣府。信用合作社原則上應在營業年度終了後三個月內召集財報承認大會；有正當事由，須報主管機關核准。':(pending?'只討論、尚未正式承認，不會開始算年度書表報備的十五日。':'年度書表經社員（代表）大會正式承認後，十五日內分別報主管機關及中央銀行。')+'大會原則上另須在營業年度終了後三個月內召集。';
 return {direct:true,category:'信用合作社｜變更及年度書表',title,summary,steps,refs,creditCoopFilingContext:{pending},questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedCreditCoopFilingTimelines=route;
})(typeof window==='object'?window:globalThis);
