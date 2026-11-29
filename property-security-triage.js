(function(root){
'use strict';
const law=(title,code,no)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+no});
const auth={vote:law('人民團體法第27條：財產處分決議','D0050091',27),land:law('社會團體財務處理辦法第13條：不動產處分','D0050097',13),registration:law('民法第758條：不動產物權登記','B0000001',758),guarantee:law('民法第739條：保證契約','B0000001',739),proxy:law('民法第106條：代表或代理的利益衝突','B0000001',106),conflict:law('民法第52條：社團社員自身利害的表決','B0000001',52),coop:law('合作社法第34條：依章程與社員大會決議執行及代表','D0050112',34),coopOfficer:law('合作社法第39條：監事的監查與代表權','D0050112',39),finance:{title:'合作社財務報表及經費處理準則第2、5、7條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050114'},grant:{title:'屏東縣政府對民間團體補助經費作業要點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'}};
const land=['大會與地政各有一步','一般協會的房地買賣、轉讓或設定抵押，依社會團體財務處理辦法第13條，原則先由會員（代表）大會通過。依人民團體法第27條，應有會員（代表）過半數出席、出席者三分之二以上同意。特殊需要時，須有大會事前授權，經理事會及監事會或理監事聯席會議通過，再提大會追認；不是單一監事簽名或先做再補。依民法第758條，抵押等不動產物權設定另須書面及登記，登記不能補足內部授權。'];
const grant=['有補助，先核對原核定文件','把核定函、補助契約、核銷與補助財產登錄一併核對。若有用途、處分或設定擔保限制，先依約定向原補助機關確認；不能憑「有補助」就說一律可抵押或一律禁止，也不能把一般立案或名冊核備當成同意。'];
const fn=(title,summary,steps,refs,kind)=>({direct:true,category:'團體財產｜借款、保證與抵押',title,summary,steps,refs,questionState:{focus:'cross-property-security'},propertySecurityContext:typeof kind==='string'?{kind}:kind});
function route(q,prior){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>480)return null;
 if(/(?:向|跟)(?:屏東縣政府|縣府|公所|主管機關|政府).{0,12}(?:查|調閱|申請.{0,8}(?:文件|資料|憑證)|索取).{0,24}(?:核銷|文件|資料|報表|單據)|政府資訊公開/.test(t)&&!/不是.{0,5}(?:向|跟)(?:縣府|公所).{0,4}(?:查|調閱)/.test(t))return null;
 const b=t.replace(/(?:不是|並非)(?:在問|要問)?(?:一般)?(?:協會或信用合作社|協會或信合社|信用合作社|信合社|社會團體|協會|合作社)(?=[,、;。是而])/g,'');
 if(/信用合作社|信合社/.test(b)&&/理事(?:長)?|負責人|授信職員/.test(b)&&/借款|貸款|房貸|抵押/.test(b)&&/簽|代表|核准|授信|放款|誰辦/.test(b)){
  const pick=b.match(/;授信人確認:(inside|outside)$/)?.[1];
  const inside=pick==='inside'||/(?:向|跟|找)(?:自己的?信合社|本信用合作社|本社)(?:辦|申請)?(?:借|貸|房貸|授信)|(?:本信用合作社|本社)(?:要|想|可)?(?:放款|貸款|提供授信)給(?:本社)?理事/.test(b);
  const outside=pick==='outside'||/(?:其他|別家|另一家|外部)(?:銀行|信用合作社|信合社).{0,9}(?:借|房貸|貸款)/.test(b);
  const result=fn('信用合作社的理事借款：先辨認誰放款',inside?'若本人向自己任職的信用合作社借款，先按利害關係人授信審查，不能由借款理事自己決定或替金融機構簽。':outside?'若理事個人只向其他金融機構借、原任職信合社不是借款、作保或抵押的一方，先由承貸機構依自己的授權辦理，不把它當成本社對理事放款。':'請先確認是任職的信合社放款，還是外部金融機構放款，兩者不能套用一般合作社借款規則。',[
   ['本社對關係人授信不是一般合作社的借款','信用合作社法第37條準用銀行法第32、33條等規定。涉及本社負責人或利害關係人時，須核對擔保及不得有較優惠條件等規範；達法定門檻需依特別程序。個案請由信合社的授信、法遵和監督程序查授信者、借款人與有權簽署職位，不依理事頭銜或章程單獨推定。']
  ],[{title:'金管會：信用合作社法第37條',source:'https://law.fsc.gov.tw/LawContent.aspx?id=FL006436'},law('銀行法第33條：關係人擔保授信','G0380001',33),{title:'信用合作社準用銀行法第33條的授權辦法',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380235'}],'credit');
  if(!inside&&!outside){
   result.choiceHeading='這筆是由哪一家放款？';
   result.choices=[['由理事任職的信合社放款','inside'],['理事向其他金融機構借款','outside']].map(([label,k])=>({label,question:raw.replace(/[;；]授信人確認:[a-z]+$/,'')+'；授信人確認:'+k}));
  }
  return result;
 }
 if(/信用合作社|信合社|農會|漁會|工會|公會|公寓大廈|解散|清算/.test(b))return null;
 const assoc=/協會|社會團體|社團法人/.test(b);
 const cooperative=/合作社|社員大會/.test(b)&&(/合作社|本社|社方/.test(b));
 const continuing=prior&&/^(?:那|更正|我更正|補充|上面|前面)/.test(b)&&!/另問|換一題|換個題|新問題/.test(b);
 const officialProperty=/房地|房屋|房子|不動產|土地|會館|會所|地政|場地尾款|會址/.test(b);
 const mortgage=/抵押|設定擔保|房貸/.test(b);
 const loan=/貸款|借款|借錢|借入|借出|轉借|貸給|轉貸|再融資|尾款|債務|舊貸/.test(b);
 const guarantee=/保證人|連帶保證|保人|作保|擔保他/.test(b);
 const officerLoan=/(?:理事長|主席|理事)(?:自己|本人的?|個人的?|私人).{0,9}(?:銀行|房貸|借款|貸款|簽)|(?:理事長|主席|理事)(?:的)?(?:個人|私人).{0,7}(?:貸|借)|(?:私人|個人)(?:的)?(?:貸款|房貸|借款)|(?:轉借|借給|貸給|轉貸給)(?:本社|那位|該名|該|本會)?理事(?:本人)?/.test(b);
 const noOfficer=/(?:不|沒有|沒)(?:要|會|再|會再)?(?:把錢)?(?:轉借|借給|貸給|轉貸給)(?:該|本社)?理事|只(?:有|是)(?:社方|本社|合作社)(?:自己)?(?:的)?契約/.test(b);
 const subsidy=(/補助/.test(b)||continuing&&prior?.kind==='coop'&&prior?.subsidy)&&!/不涉及補助|沒有補助|沒用補助/.test(b);
 const soleOfficer=/只有.{0,13}(?:理事長|主席|理事).{0,5}(?:個人簽|私人簽|自己簽)|(?:理事長|主席)自己.{0,7}(?:貸款|借款).{0,9}(?:當成|算|列).{0,9}(?:協會|團體)/.test(b)&&/(?:沒有|沒有做|不是|未曾)(?:協會|團體).{0,5}(?:保證|作保)/.test(b);
 if((cooperative||continuing&&prior?.kind==='coop')&&loan&&(officerLoan||noOfficer||/個人交易|兩份契約/.test(b))){
  const related=officerLoan&&!noOfficer;
  return fn(related?'合作社借款與轉借理事：兩份契約分別確認代表':'只有合作社自己的借款：先查正常的代表及決議',
   related?'銀行借給合作社，和合作社再借給理事本人，是兩份契約。確認兩筆各自可以辦、由誰決定、由誰簽，不能讓同一名借款理事代合作社簽自己的借款。':'照你更正的事實，若借款只供合作社自己使用，且銀行契約不是與理事本人訂立，就不因理事兼主席而套用第39條的理事本人交易。',
   [['銀行貸款由哪一方簽','合作社法第34條：理事依法律、章程和社員大會決議執行，由互推的一人或數人對外代表。先核對章程、借款及抵押的金額與決議權限、實際登記或授權；不直接套一般協會財務辦法。沒有章程及決議，不能判定要不要另經社員大會。'],
   ...(related?[['另外轉借本社理事本人：監事才代表合作社','合作社法第39條第1項第4款適用於合作社與該理事本人訂約；監事代表合作社這一方。先釐清轉借是否符合社務目的與適用規定、由誰核准，利害理事不要參與決定自己的條件，也不要替合作社簽；監事知情不是同意。']]:[]),
   ...(mortgage?[['設定新抵押與清掉舊擔保分開','查登記謄本、舊貸清償與塗銷文件，和銀行確認新貸、權利順位與設定時間。依民法第758條，不動產物權的法律行為須書面和登記；是否清掉舊貸也要分開確認。']]:[]),
   ['本金、利息與費用留原始憑證',related?'將銀行借款與可能的轉借應收分開，利息及銀行費用按實際契約、憑證和歸屬年度處理；不要帳上只列淨額。記帳不能代替核准私人轉借。':'以社方借款與實際場地價款的文件分別留憑證，利息、費用依合作社會計基礎及歸屬年度處理。'],
   ...(subsidy?[grant]:[])],[auth.coop,...(related?[auth.coopOfficer]:[]),auth.finance,...(mortgage?[auth.registration]:[]),...(subsidy?[auth.grant]:[])],{kind:'coop',subsidy:!!subsidy});
 }
 if(!assoc&&!continuing)return null;
 if(!cooperative&&soleOfficer&&loan){
  return fn('理事長個人債務，不因協會收到或更新名冊就變成會債','按你說的情況，借款只由理事長個人簽、協會未作保，不能單憑他是理事長或縣府收件，把個人債務列為協會債務。',[
   ['先核對契約上有哪些人承擔義務','核對借款人、共同借款人、保證人與抵押人，是否另簽保證、承擔或有其他約定；縣府名冊不是借款文件。不要為還私人債務先用協會帳戶或印章。若銀行已主張團體有責任，保留文件並向法律專業確認。']
  ],[auth.guarantee,auth.registration],'association');
 }
 const thirdTitle=officialProperty&&/(?:登記|謄本|名義).{0,12}(?:創辦人|前任|個人|私人|本人)|(?:創辦人|前任|理事長|別人).{0,9}(?:名下|名義)/.test(b)&&/過戶|移轉|轉讓|登記給/.test(b);
 if(!cooperative&&thirdTitle&&mortgage){
  return fn('會館在個人名下：先查所有權及補助，不要過戶給新任後再抵押','協會出錢或曾受補助，不等於謄本上的所有權已移到協會。沒有查明前，先不要過戶、抵押或替任何一方簽字。',[
   ['先查謄本和出資、登記的關係','查最新登記所有權與抵押、買賣契約、出資及使用紀錄，是否另有借名、返還或其他約定。登記變更不是改選交接；理事會的同意或縣府核備，不會自行移轉登記，也不會把協會資金變成新任私人財產。必要時由法律或地政專業確認誰有權辦。'],
   ['先釐清產權，才談協會大會','確認為協會財產時，處分及抵押才按社會團體財務處理辦法第13條與人民團體法第27條辦大會程序。即使有大會決議，也不能單獨代替所有權人依法簽署、取得權利或登記。'],
   ...(subsidy?[grant]:[]),
   ['不要用職稱判誰還款','借款人、保證人和提供房地抵押的人可能不同，須逐份核對契約與登記，協會沒有授權不得拿印章或帳戶代私人借貸。']
  ],[auth.registration,auth.land,auth.vote,auth.guarantee,...(subsidy?[auth.grant]:[])],'association');
 }
 if(!cooperative&&guarantee&&officerLoan){
  const notMortgage=/不抵押|未抵押|沒有抵押|不設定抵押/.test(b)&&!/若|如果|假如|也要/.test(b);
  return fn('理事長私人借款：協會作保不是協會自己借錢','先不要蓋章。即使不抵押會產，團體簽保證仍可能在借款人不還時承擔清償責任；理事會同意或有縣府核備文件，都不能單獨證明能辦。',[
   ['先辨認銀行文件上的角色','依民法第739條，保證是對債權人承擔債務人不履行時代為履行的契約。把私人借款人、協會保證人、抵押所有權人和誰代表協會分開。應先確認章程目的、適用的法律、完整授權和是否損及團體利益，不直接判保證有效。'],
   ['先處理利益衝突，再決定由誰簽','不要讓個人借款的理事長同時代表協會處理自己的保證。依民法第106條所涉自己代理或雙方代理及實際契約逐件核對；已登記的社團法人，涉及自身利害關係而可能使社團受損的會員，民法第52條第4項不得表決或代理表決。用章程、合法決議及有權代表文件核實，不能只拿立案或理事名冊核備。'],
   ...(!notMortgage&&mortgage?[land]:[]),...(subsidy?[grant]:[])
  ],[auth.guarantee,auth.proxy,auth.conflict,...(!notMortgage&&mortgage?[auth.land,auth.vote,auth.registration]:[]),...(subsidy?[auth.grant]:[])],'association');
 }
 if(!cooperative&&assoc&&officialProperty&&mortgage&&loan&&/(?:大會|監事|理事會).{0,14}(?:沒|未|通過|同意|簽名|能|要)|送地政|先簽/.test(b)&&!/不抵押|未設定且不會設定|沒有抵押/.test(b)){
  return fn('協會房地抵押：先查大會決議及授權，再送地政','不要僅憑理事會通過或監事簽名，先代表協會簽抵押或辦地政設定。',[
   land,['借款契約也看授權','再分開核對實際借款人、借款用途、章程授權、預算及還款安排；大會同意抵押不代表所有借款或擔保條件都已獲准。'],...(subsidy?[grant]:[])
  ],[auth.land,auth.vote,auth.registration,...(subsidy?[auth.grant]:[])],'association');
 }
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedPropertySecurityTriage=route;
})(typeof window!=='undefined'?window:globalThis);
