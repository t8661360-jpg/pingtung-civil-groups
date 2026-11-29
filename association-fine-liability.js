(function(root){
'use strict';
const exec={title:'行政執行法第9、11、14、24、42條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030023'};
const penalty={title:'行政罰法第15、16條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030210'};
const faq={title:'行政執行署屏東分署：常見問題',source:'https://www.pty.moj.gov.tw/259660/259692/259740/259741/Lpsimplelist'};
const moi={title:'法務部：公法上金錢給付的義務人與執行（法務部函）',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?id=FE324625&type=E'};
const appeal={title:'訴願法第14、58、93條：期限、提出及停止執行',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030020'};
const installment={title:'行政執行署：無法一次繳清時如何申請分期',source:'https://www.tpk.moj.gov.tw/9539/9747/9783/1574573/post'};
const grants={title:'屏東縣政府對民間團體補助經費作業要點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const fundraising={title:'公益勸募條例第6、19、20條：用途及徵信',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050138'};
const coopLaw={title:'合作社法第30、35、39、63條：股金、簿冊、代表及清算',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
function deniesAdmin(t){return /不(?:是|屬於|曾)(?:收到|接到|在問|指)?(?:行政執行|分署命令)|並非(?:收到|接到)?行政執行/.test(t);}
function adminExecution(t){return /行政執行(?:分署|署|機關)?|行政執行分署/.test(t)&&/(?:扣押|扣款|執行命令|執行通知|執行分署命令|帳戶.{0,6}(?:凍|扣)|(?:凍|扣).{0,8}(?:帳戶|戶頭)|移送執行)/.test(t)&&!deniesAdmin(t);}
function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>520||/^(?:新題|另問|另外問)|(?:不(?:是|談)|並非)(?:行政)?(?:罰鍰|罰款|裁罰)|違約金|刑事罰金|法院判刑|信用合作社|公會|工會|工廠|股東|農會|漁會/.test(t))return null;
 const pick=t.match(/;櫃檯確認罰單對象:(group|person|unknown)$/)?.[1];
 const b=t.replace(/;櫃檯確認罰單對象:[a-z]+$/,'');
 const coop=/合作社/.test(b)&&!/不是合作社|並非合作社/.test(b);
 const assoc=/協會|社團法人|社會團體|人民團體/.test(b)&&!/不是協會|並非協會/.test(b);
 const follow=!!prior&&/^(?:那|所以|補充|更正|我更正)/.test(b)&&!/換一題|換個題|另問|其他團體/.test(b)&&/(?:個人|前任|該筆).{0,18}(?:裁罰|罰鍰|罰款)|行政執行|(?:分期|停止執行|聲明異議)/.test(b);
 if(!assoc&&!coop&&!follow)return null;
 if(deniesAdmin(b)&&!/(?:罰鍰|裁罰)/.test(b))return null;
 const kind=coop?'coop':assoc?'association':prior?.kind;
 const entity=kind==='coop'?'合作社':'協會';
 const currentAdmin=adminExecution(b);
 const explicitSeparate=/(?:另(?:一|有一)份|另有一筆|另外一筆|又一份|分開|兩份|兩筆).{0,40}(?:前任|前負責人|原理事長|理事長|代表人|個人).{0,18}(?:受處分人|被罰|裁罰|罰鍰)|(?:前任|原任|前負責人|理事主席).{0,20}(?:另被|另受|另外被|另遭)(?:個人)?裁罰/.test(b);
 const personalSpend=/(?:個人|私人|前任).{0,12}(?:罰鍰|罰款|裁罰)/.test(b)||/(?:募款|補助|股金|會費).{0,10}(?:繳|墊|付|還)(?:給|他的|個人|私人)?/.test(b)&&/給個人|個人錢|那筆/.test(b);
 if(kind==='coop'&&!currentAdmin&&!explicitSeparate&&!(follow&&personalSpend))return null;
 if(!currentAdmin&&!follow&&!/(?:罰鍰|罰款|裁罰|被罰|處分書|受處分人|執行分署|執行署|行政執行)/.test(b))return null;
 if(!currentAdmin&&!follow&&!pick&&!/(?:個人|自己|本人|理事長|負責人|代表人|執行署|行政執行|沒繳|未繳)/.test(b))return null;
 const anyPerson=explicitSeparate||/(?:另列|另對|也罰|也裁罰|同時裁罰|另.{0,5}罰)(?:我|本人|理事長|負責人|代表人|個人)|重大過失/.test(b);
 const group=/(?:只|僅)(?:罰|列|寫|處罰|處分|裁罰)(?:本會|協會|社團法人|團體)|(?:受處分人|義務人)(?:欄)?(?:只|僅)?(?:是|寫|列)(?:本會|協會|社團法人|團體)/.test(b);
 const unknown=/(?:不知道|不確定|看不懂).{0,28}(?:處分書|個人|協會|義務人|受處分人)|(?:誰|哪裡).{0,5}(?:罰|繳)/.test(b);
 const late=/逾期|未繳|沒繳|不繳|執行署|行政執行|扣款|帳(?:戶|號)|扣我|被扣/.test(b);
 const result=(title,summary,steps=[],refs=[exec,penalty])=>({direct:true,category:entity+'｜行政罰鍰及執行',title,summary,steps,refs,fineContext:{kind,personal:personalSpend||anyPerson||pick==='person',admin:currentAdmin||follow&&prior?.admin},...(pick?{questionState:{focus:'cross-association-fine-recipient'}}:{})});
 const roles=['先看主文，不看信封收件人','核對處分書的受處分人、罰鍰主文、金額及救濟教示；收件人是理事長，可能只是依法代表協會收文。行政執行文件另看「義務人」。請不要在這裡貼姓名、證號、帳號或完整公文。'];
 const cooperation=['代表人可能要到場或說明協會財產','執行分署依法通知到場、提出資料或報告團體財產，應按通知期限處理；行政執行法第14、24條的程序義務，不等於理事長要用個人財產替協會繳款。'];
 const statement=['先看是否真的另有一筆個人罰鍰','有時姓名只是代表人欄，不是裁罰對象；若主文確有另對個人的金額或法律依據，它可能是另一筆裁罰，不是替協會代繳。行政罰法第15、16條在符合要件時可另裁罰有代表權的人。本人因故意或重大過失使團體違規，或對受僱人等違規故意或重大過失未盡防止義務，才可能適用；另須查有無特別法。不因單任理事長就當然成立。'];
 const lateStep=['逾期移送與救濟分開','公法罰鍰逾期且符合法定移送要件，由行政執行分署就義務人財產執行（第11條）；行政執行法第42條排除舊的公法金錢給付移送法院規定。原處分內容、金額或救濟請先向裁罰機關查詢，執行措施向通知的分署查詢。若個人帳戶已遭執行而不認同，請立即核對名義並向該分署詢問依第9條聲明異議；不要等回覆才查看其他救濟期限。'];
 const separateAppeal=['對原裁罰不服，各看送達與期限','先看每份處分各自的救濟教示。一般訴願依訴願法第14、58條，自處分送達次日起30日內，經原處分機關提起；特別程序另依其規定，另有個人處分時，團體文書的收件日期不等於個人處分的送達日。依第93條，訴願原則不自動停止執行，符合條件另申請停止。'];
 const spending=['團體款與前任個人的罰鍰分開','不能只因他曾是負責人，就以'+(kind==='coop'?'合作社的社員股金或政府補助':'協會的會費、政府補助或公益勸募款')+'代繳他的個人罰鍰。公益勸募財物依其合法用途，不可自行改成這項支出；如有文件主張另有合法負擔依據，應另核章程、利益迴避、資金用途及法律規定，不能自行報支、改帳或移到私人帳戶。'];
 const coopFinance=['普通合作社的股金、補助、代表權分開','股金不是用來償還理事主席個人欠款。出社退股核對社員資格、章程及合作社法第30條，不能以這封扣押命令判定應立即退股或進入清算；確已清算才另看第63條清償順序。保存原始帳冊、扣押及補助文件。合作社若與其理事訂契約或有訴訟行為，依第39條由監事代表合作社，不讓一位理事替雙方逕簽。'];
 if(currentAdmin)return result('行政執行分署扣押'+entity+'帳戶：先分扣押與原處分','先找執行命令上的分署、執行案號和義務人，向分署查扣押；原裁罰的內容及送達，向原處分機關核對。這不是法院民事支付命令的20日程序。',[
  roles,
  ['不服扣押範圍、方法或程序，向分署聲明異議','依行政執行法第9條，義務人或利害關係人在執行程序終結前，向執行機關聲明異議；不是一律送達後30天。聲明異議不會自動停止，必要時提出理由及資料，另請分署審查是否停止。送達有爭議要留原文件、信封與日期，不要等對方答覆才處理期限。'],
  ['想分期或請人代辦，先核申請資格','經濟上不能一次繳清，可提供獲准代表、授權與財務資料，向同一分署申請分期。分署需評估個案並徵得移送機關同意，不會自動核准、解除扣押或停執行。填表不等於可以未經授權替團體簽名。'],
  ['補助和薪資用途不會自動解除扣押','把款項來源、補助核定、銀行明細、費用到期日及已依法需付款的文件先保留，向分署及原補助機關確認具體款項權利和是否有法定例外。不可私下搬移款項、通知銀行繞過命令或把補助改作私人支出。'],
  ...(anyPerson||personalSpend?[statement,spending]:[]),...(kind==='coop'?[coopFinance]:[]),separateAppeal
 ],[exec,penalty,appeal,installment,faq,...(kind==='coop'?[coopLaw]:[grants])]);
 if(follow&&personalSpend&&!pick&&!explicitSeparate)return result('前任個人的罰鍰，不會因職務變成團體應付','如果處分書所罰的是前任本人，和'+entity+'的罰鍰是兩筆。先核實處分對象及法律依據，不用團體或補助款逕自代繳。',[spending,...(kind==='coop'?[coopFinance]:[]),separateAppeal],[penalty,appeal,fundraising,...(kind==='coop'?[coopLaw]:[grants])]);
 if(!pick&&explicitSeparate)return result(entity+'與前任個人是不同受處分人','依你說的是兩份處分，'+entity+'處理自己的罰鍰，前任處理以本人為對象的另筆裁罰；換任不把任一筆自動轉給現任。',[roles,statement,separateAppeal,spending,...(kind==='coop'?[coopFinance]:[]),...(late?[lateStep]:[])],[exec,penalty,appeal,fundraising,...(kind==='coop'?[coopLaw]:[grants])]);
 if(pick==='group'||!pick&&group&&!unknown&&!anyPerson)return result('只裁罰協會，理事長不會只因身分就要自掏腰包','若協會才是義務人，沒有另對理事長的裁罰或其他獨立責任依據，原則只能執行協會財產，不能只因他是理事長就扣他個人所有的帳戶。',[roles,cooperation,...(late?[lateStep]:[])],[exec,penalty,moi,faq]);
 if(pick==='person'||!pick&&anyPerson&&!unknown)return result('協會罰鍰和另列個人的罰鍰，要看是不是兩筆裁罰','請看主文是只處罰協會並列理事長為代表人，還是確實另外處罰自然人。兩者不同，不能只看名字欄就認定要個人負責。',[roles,statement,separateAppeal,...(personalSpend?[spending]:[]),...(late?[lateStep]:[])],[exec,penalty,appeal,faq,...(personalSpend?[fundraising]:[])]);
 if(pick==='unknown')return result('先辨認「受處分人」和「義務人」欄，再決定向哪邊查','找不到欄位或文件互相矛盾時，以通知及處分書所載的聯絡方式向原機關或執行分署核對，不猜由誰繳。',[roles,cooperation,lateStep],[exec,penalty,faq]);
 return {...result('協會被罰，先看處分書究竟罰誰','如果只處罰協會，不會只因理事長身分就扣他的個人財產；如果另對他個人裁罰，要另看那筆處分。收到執行通知也不要不理。',[roles]),choiceHeading:'處分書「受處分人」欄列誰？',choices:[['只列協會','group'],['也另對個人裁罰','person'],['不確定列誰','unknown']].map(([label,c])=>({label,question:String(q??'')+'；櫃檯確認罰單對象:'+c}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,adminExecution};return;}
root.verifiedAssociationFineLiability=route;
root.isClearAdministrativeExecution=adminExecution;
})(typeof window!=='undefined'?window:globalThis);
