(function(root){
'use strict';
const link=(code,n,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const law=n=>link('D0050138',n,'公益勸募條例第'+n+'條');
const finance=n=>link('D0050097',n,'社會團體財務處理辦法第'+n+'條');
const publicIntent=/(?:主動|公開|對外|向外|向不特定|向所有人|向大眾|向社會).{0,32}(?:公開勸募|募款|募資|勸募|募集|邀募|邀捐|號召|呼籲|徵(?:米|物資|捐款)|請.{0,6}捐)|(?:公開臉書|臉書|粉專|社群|貼文|網路).{0,24}(?:向.{0,12})?(?:募集|募款|勸募|號召|徵(?:米|物資|捐款)|(?:公開)?請(?:大家|外人|陌生人|不認識的人|不特定人)(?:捐|匯錢))|(?:不是|不再)只(?:坐)?等.{0,12}(?:捐|送)|(?:公開|對外)貼.{0,10}(?:捐款|收款)帳號|(?:公開|對不特定人).{0,10}(?:請|邀)(?:外人|陌生人|不認識的人)(?:捐|匯錢)/;
const passiveIntent=/(?:主動|自發|自願|自己|自行|自動|沒人找.{0,8})(?:來|就|地|的)?(?:捐|送|給)|(?:外界人士|外人|民眾|路人|捐贈人|外面的人|好心人|對方).{0,12}(?:自己|自行|自發|主動).{0,5}(?:捐|送)|接受外界主動捐贈/;
const negPublic=/(?:不是|並非|不曾|不會|從未|沒有|沒|無)(?:要|打算|計畫|我們|曾|先|做|做過|任何|向任何人){0,3}(?:公開招募|公開募款|公開募集|公開勸募|對外募款|對外勸募|對外呼籲|向外呼籲|向外募集|上網募款|對外募|發文邀捐)/g;
const ordinary=/(?:只有|僅有|只在|只向|僅向|只是).{0,14}(?:縣府|縣政府|政府|屏東).{0,8}(?:立案|備案)|(?:沒有|未曾|尚未|不曾|從未|沒).{0,8}(?:法院|法人).{0,7}(?:法人)?登記|不是(?:依法登記的)?公益(?:性|目的的)?社團法人/;
const registered=/(?:公益(?:性|目的)社團法人|公益(?:性|目的)的(?:社團)?法人|(?:已依法登記|已登記|法院已登記)的公益社團法人)/;
const excluded=/合作社|信用合作社|公會|工會|政黨|政治獻金|宮廟|寺廟|財團法人|公立學校|行政法人|個人發起|義賣|票券|戰爭|國際人道救援|急難救助專案|個案家屬|急難個人/;
function route(q,prior){
 const text=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!text||text.length>320||excluded.test(text))return null;
 const fresh=/(?:換新題|換題|另問|換一題|新題)/.test(text.slice(0,12));
 const carry=!fresh&&prior&&/^(?:更正|還是同|同一|補充|那我|不是|只說另外那筆)/.test(text);
 const org=ordinary.test(text)?'ordinary':registered.test(text)?'qualified':carry?prior.org:null;
 if(!org)return null;
 if(/廢止|撤銷|期間展延|必要支出比率|活動結束後.{0,8}(?:結案|銷戶)|變更(?:核准)?用途/.test(text))return null;
 const t=text.replace(negPublic,'')
  .replace(/(?:沒有|沒有要|並未|從未|不曾|不)(?:對外|向外|向(?:公眾|大眾|社會大眾|不特定(?:人|對象)|所有人))(?:公開)?(?:募集(?:物資|款項|捐款|財物)?|募款|勸募|喊(?:捐款|捐物|捐)?|邀捐|請捐)(?=[,，。；;!?！？]|$)/g,'')
  .replace(/(?:不是|並非|不再)(?:只(?:收|接受|等))?(?:民眾|外界人士|陌生人|對方)(?:自己|自行|自發|主動)(?:送|捐)(?:來|物資|米)?(?=[,，。；;]|而是)/g,'')
  .replace(/(?:不是|並非)只(?:收|接受)[^,，。；;]{1,20}(?=[,，。；;](?:而|其實)?是)/g,'')
  .replace(/(?:不是|並非|不問)(?:要|在)?(?:只)?(?:收|接受)?(?:會員的東西|會員捐贈|外界自發捐贈|自發捐贈|公益勸募|公開募款|公開邀募|公開向外募款)(?=[,，。；;]|而是)/g,'')
  .replace(/(?:沒|沒有|從未|沒有要)(?:對外|向外)?(?:發文)?(?:叫|找|請|邀)(?:任何人|人|大家|外人|陌生人)?(?:捐款|捐錢|捐|送)(?=[,，。；;]|$)/g,'');
 const memberOnly=/只(?:有|向|收|請)(?:自己的|本會的|本會)?(?:會員|所屬人員).{0,14}(?:捐|募)/.test(t);
 const receiptFacts=t.replace(/(?:能不能|可不可以|是否可以|能否)(?:當成|算成|用|視為)?(?:真正)?(?:外界)?(?:主動|自發)捐贈[^,，。；;!?！？]*/g,'');
 const spontaneous=passiveIntent.test(receiptFacts)||memberOnly;
 // Inquiry about a permit for an already spontaneous gift is not an intention
 // to launch a public appeal. Separate clauses only when action is explicit.
 const approved=org==='qualified'&&/(?:已(?:經)?取得|已(?:經)?拿到|已(?:經)?獲准|已核准|已獲).{0,25}(?:勸募許可|許可勸募|公開勸募|公開邀募)/.test(t)&&!/(?:未|尚未|還沒|未曾)(?:依法)?(?:獲准|核准|取得許可|拿到許可)/.test(t);
 const cleaned=t.replace(/(?:申請|取得|需要|要不要|有沒有|是否要).{0,5}(?:公開)?勸募許可/g,'');
 const licensedCloseout=org==='qualified'&&/(?:另(?:一筆|一案)|乙(?:筆|案)|另一個活動|這項公開勸募)[^，,。；;!?！？]{0,12}(?:已有許可|有許可|取得許可|獲准勸募|已獲許可)(?=[，,。；;、!?！？]|但|而|且|的|$)/.test(t)&&/活動(?:已|已經)?(?:期滿|結束)|(?:使用)?計畫(?:仍|還|尚)?(?:沒|未)做完/.test(t)&&!/假設|如果|若乙|可能有許可|不知道|不確定/.test(t);
 const wantsPublic=approved||licensedCloseout||cleaned.split(/[。；;!?！？]/).some(clause=>publicIntent.test(clause));
 const wantsPastReceipt=spontaneous&&(!/不再是只等/.test(text)||/之前|先前|原來那筆|混為/.test(text));
 const actionable=/許可|收據|結報|決算|徵信|帳戶|帳號|專戶|收支|資格|公文|要送|報哪|報給|核備|備查|報備|哪(?:一)?個機關|多久報/.test(text);
 if(!actionable||(!wantsPublic&&!spontaneous))return null;
 // Do not make a legal-status determination based only on a bare "association".
 const steps=[],refs=[];
 if(licensedCloseout){
  steps.push(['已有許可、活動期滿後先報收支','勸募活動期滿的翌日起30日內，公告並公開徵信捐贈資料、活動所得及收支報告，並報主管機關備查。不等使用計畫做完。'],
   ['使用計畫真正做完後再報成果','等核准使用計畫執行完竣，再於30日內把使用情形提經理事會或董事會通過、公告並公開徵信，附成果、支出明細與相關證明報主管機關備查；有正當理由可申請延長，至多30日。計畫未完成時這第二個30日尚未起算。']);
  refs.push(law(18),law(20));
 }
 if(org==='qualified'&&wantsPublic&&!licensedCloseout){
  steps.push(approved?['已許可的活動按核准範圍辦','這一件既已取得許可，可依核准對象、期間與方式辦理。活動只在一個縣市由所在地縣市主管機關管轄；跨縣市由中央衛生福利部主管。']:['公開向不特定人邀捐，要先取得許可','公益性社團法人屬法定勸募團體，但資格不是活動許可。先送勸募活動與財物使用計畫，取得許可後，才依核准期間與方式發布邀捐及收款資訊；不能先發文貼帳號開始募。活動只在一個縣市，由活動所在地縣市主管機關受理；跨兩個以上縣市向中央主管機關申請。若只說在網路公開，先向主管機關確認活動範圍，不僅憑帳號或粉絲位置認定。'],
   ['公開勸募用專戶，開始後七日內報備','依第13條，應於郵局或金融機構開立捐款專戶，並在活動開始後七日內報該活動的主管機關備查；不是從許可日或活動結束日起算。'],
   ['許可勸募收據才有這次許可文號','依第16條開立收據，載明這次勸募許可文號、捐贈人、金額或物品及捐贈日期。活動所得另行管理。第18條規定活動期滿翌日起三十日內，公告、公開徵信捐贈資料、所得與收支報告，並報主管機關備查；不拿這個期限算真正自發捐贈。']);
  if(/媒體|文宣|宣傳頁|邀募頁/.test(t))steps.push(['媒體宣傳載許可文號','第15條允許以媒體宣傳時僅載明或敘明勸募許可文號；現場進行則有出示許可文件及工作證的規定。']);
  refs.push(law(5),law(7),law(13),...(/媒體|文宣|宣傳頁|邀募頁/.test(t)?[law(15)]:[]),law(16),law(18));
 }
 if(org==='qualified'&&wantsPastReceipt){
  steps.push(['會員內募與真正自發捐贈另記，不另申請公開活動許可','依第6條開立收據並定期公開徵信；有指定用途要按捐贈目的使用。與另一件許可勸募分開登帳，不借用該活動許可文號，也不把先發文邀來的款項事後改稱主動捐贈。'],
    ['自發捐贈按年度，不是從活動結束算三十日','公益性社團法人在年度終了後五個月內，將辦理情形及收支決算函報許可其設立、立案或監督的機關備查；不是自收款日算，也不是每捐一筆都向法院報。']);
  refs.push(law(6));
 }
 if(org==='ordinary'&&wantsPublic){
  steps.push(['只有立案，不是公益勸募資格也不是許可','一般協會僅有屏東縣府立案，不是第5條所稱公益性社團法人，不能用立案證書或用個人名義替協會對不特定人公開募款。先向屏東縣政府公益勸募承辦確認資格與申請機關，沒有許可前不要公開邀請或貼收款方式。']);
  refs.push(law(5),law(7));
 }
 if(org==='ordinary'&&spontaneous){
  steps.push(['沒有邀募而自行送來的物資，按協會財務另外處理','先留存對方確為自發及用途的紀錄，依實際收到的品項數量登帳／列財產，應開正式收據時留存根。款項使用團體帳戶，不用理事長私人帳戶代收；尤其不能把自己主動公開募集所得假記成自發。這不是法定公益性勸募團體的第6條五個月申報，個別捐贈條件、特定物資或其他申報另核對。']);
  refs.push(finance(16),finance(17));
 }
 if(!steps.length)return null;
 const summary=licensedCloseout?(wantsPastReceipt?'自發捐贈不用申請公開勸募許可，須開收據與定期徵信，年度終了後五個月內報備；另一筆已許可活動，另算期滿翌日與計畫完竣後各30日。':'已許可活動分兩次報：活動期滿翌日起30日內先報收支；使用計畫完成後30日內再報成果。'):org==='ordinary'&&wantsPublic?'只有縣府立案，不能以立案證書對外公開公益勸募。若有人真正自發捐贈，那是另一件事。':org==='ordinary'?'確認不是你們先公開邀募後，再把這筆按協會的財務規定記錄。':wantsPublic?(approved?'這件已取得許可，依核准範圍開募；自活動開始後七日內報專戶。':'要先取得勸募許可，不能先貼帳號邀捐。')+(wantsPastReceipt?' 另有的真正自發捐贈或會員內募，不併進許可活動。':''):'不用為這筆申請公開勸募許可，但仍要開收據、定期公開徵信，並在年度終了後五個月內報備。';
 return {direct:true,guarded:true,title:'公開邀捐與自發捐贈分開辦',category:'公益勸募｜先看有沒有主動向外邀募',summary,steps,refs,questionState:{focus:'compound'},voluntaryDonationContext:{org}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedVoluntaryDonationVsPublic=route;
})(typeof window!=='undefined'?window:globalThis);
