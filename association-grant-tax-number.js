(function(root){
'use strict';
const refs=[
 {title:'屏東縣政府對民間團體補助經費作業要點第2、3、5、6、8點',source:'https://portal.ptc.edu.tw/bulletin/attachment.php?a_sn=33872&b_sn=B114003910'},
 {title:'南區國稅局：扣繳單位統一編號設立及變更申辦',source:'https://www.ntbsa.gov.tw/multiplehtml/29cabe55b8ff469eb0c23ce6a970a074'},
 {title:'南區國稅局：非營利事業扣繳單位統編編配流程',source:'https://www.ntbsa.gov.tw/singlehtml/96f3ebafa58345d994d504e83789210b?cntId=7f08479695fd46dcaff76c0b458e07d6'}
];
function route(q,prior){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>390)return null;
 const reset=/^(?:換題|換一題|換個問題|換問題|另問|跟上題無關)[,:，：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 t=t.replace(/(?:不是|並非|不問|非屬)(?:一般|普通)?(?:財團法人|基金會|合作社|社團法人)(?=$|[,，。;；]|而是)/g,'');
 if(/(?:不是|非)屏東|中央(?:部會|補助)|文化部|教育部|內政部|衛福部|勞動部|國科會|高雄(?:市|縣)?(?:府|政府|補助)|(?:臺北|台北|台中|臺中|新北|嘉義|台南|臺南|花蓮|臺東|台東|桃園|新竹|彰化|雲林|宜蘭|南投|苗栗)(?:縣|市)?(?:政府|府|補助)|公會|工會|合作社|基金會|財團法人|公司行號|租屋補助|低收入戶|急難救助|醫療補助|勞保/.test(t))return null;
 if(/(?:不是要|不再|不問|不是問)(?:去|談|問)?(?:申請補助|補助)/.test(t))return null;
 const follow=!!prior&&/^(?:補充|更正|那|所以|是已|這次|已核定)/.test(t);
 const club=/協會|社會團體|人民團體|社團法人|本會/.test(t)||follow;
 const grant=/補助|核銷|核定(?:函|公文)|補件/.test(t)||follow;
 const id=/統編|統一編號|扣繳編號|稅籍編號/.test(t);
 const replace=/立案(?:証書|證書|文號|字號)|(?:負責人|理事長).{0,8}(?:個人資料|姓名|身分證)|身分證字號/.test(t);
 const insufficient=/沒有|沒統|沒辦|未(?:申請|取得|編配|有)|還沒|尚未|等.{0,8}(?:統編|統一編號)|必(?:填|備|須)|要填|要附|要求填|可用|能用|可以|可不可以|能不能|代替|頂替|先送|補件|欠|缺|代填/.test(t);
 if(!club||!grant||!insufficient||!(id||follow&&replace))return null;
 const noRegister=/未立案|還沒立案|沒(?:有)?立案|還沒成立|未核准立案/.test(t);
 const tooNew=/立案(?:還)?未滿(?:一|1)年|立案(?:不到|還沒(?:有)?)一整?年/.test(t);
 const approved=/核銷|請款|領據|撥款|(?:已(?:經)?|收到|通過).{0,9}(?:核定|核准)/.test(t)&&!/尚未核定|還沒(?:收到|核定)|未曾核定|尚未核准/.test(t);
 const local=/屏東|縣府|縣政府|鄉鎮市公所/.test(t)||!!prior?.local;
 const stage=approved?'claim':noRegister||tooNew?'eligible':'application';
 const county=local?'屏東縣民間團體補助通案':'若您問的是屏東縣民間團體補助通案';
 const app=[ '先看當期公告與申請表，不用立案字號填成統編',
  county+'，第6點列申請函、申請單位聲明書、實施計畫及經費概算明細表，沒有把統一編號列為所有案件共同附件；第3點允許各機關依補助性質訂審查規範。當期表件若要統編，立案證書是另一項文件，不能自行代填。截止日前找該計畫收件窗口核對「能否先受理、可補什麼、何時補」，不保證補件一定可行。'];
 const tax=['在國稅局查或辦團體的扣繳統一編號',
  '先確認已立案的團體是否已有編號；沒有就依國稅局的扣繳單位設立程序準備團體立案等文件，聯絡會址所轄國稅局。補助承辦確認欄位與補件，國稅局處理統編，這是兩件事。不要在聊天室貼身分證、存摺或完整帳號。'];
 const claim=['已核定後，按核定函和核銷表件補正',
  '表單如果指定受補助團體的統編，不能自行改填立案字號、理事長的身分證字號或其他團體統編。用原核定的團體名義，及早向原核定機關確認能否補齊編號、是否需要正式補正及其截止；不要因等國稅局就自行延後核銷。若適用屏東通案，第8點一般為計畫執行完竣後二十日內辦理，實際仍核對該案規定。'];
 const eligibility=['立案身分、期間與稅籍編號分開',
  '屏東一般民間團體補助依第2、5點核對團體身分；對一般申請協會，通案列立案未滿一年不予補助。統編不是立案，也不能補足身分或期間。若某專案另明定收未立案團隊或個人，只能按該專案公告辦，不能套一般團體的申請方式。'];
 const titles={application:'缺統編能否送補助，先看這一案的申請表',claim:'核銷要團體統編，不能拿立案字號或個資代填',eligible:'統編不能代替立案或補助資格'};
 const sums={application:'沒有團體統編，不等於一律不能送件，也不能保證可以先送。先用計畫名稱核對這一案是在申請時必填、可依通知補件，或到核銷、撥款時才需填。',claim:'您已到核銷或請款階段，請用原核定的團體資料，不要改用理事長個資或把立案字號當統編。先向原補助機關確認正式補正及期限。',eligible:'不能只憑新申請的統編就當成已立案或符合屏東縣一般民間團體補助資格。先確認補助方案收哪些團體。'};
 return {direct:true,category:'協會補助｜團體統編與補件',title:titles[stage],summary:sums[stage],steps:stage==='claim'?[claim,tax]:stage==='eligible'?[eligibility,app]:[app,tax],refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],grantTaxNumberContext:{local,stage},questionState:{focus:'compound'}};
}
root.verifiedAssociationGrantTaxNumber=route;
if(typeof module==='object'&&module.exports)module.exports={route};
})(typeof window==='object'?window:{});
