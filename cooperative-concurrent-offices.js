(function(root){
'use strict';
const act=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const coop=act('合作社法','D0050112',40);
const charter=act('合作社法','D0050112','9-1');
const creditLaw={title:'信用合作社法第17條（銀行局）',source:'https://law.banking.gov.tw/Chi/FLAW/PrintFLAWDOC01.aspx?lno=17&lsid=FL006436'};
const association=act('人民團體法','D0050091',17);
const staffAct=act('社會團體工作人員管理辦法','D0050096',4);
const coopStaff=act('合作社法','D0050112',44);
const creditRules={title:'信用合作社經理人資格及選聘辦法（金管會）',source:'https://law.fsc.gov.tw/LawContent.aspx?id=FL006469'};
const creditScope={title:'信用合作社法第4、5、16、17條（金管會）',source:'https://law.fsc.gov.tw/LawContent.aspx?id=FL006436'};
const roleChoices={
 covered:'確認是本社事務員或技術員',
 unknown:'只知道叫經理，職務類別未確認',
};
function managerRole(question,prev){
 const q=String(question??'').normalize('NFKC').replace(/\s/g,'').replace(/^(?:換一題|換個問題|換新題)[,，:：]*/,'');
 if(!q||q.length>330)return null;
 const pick=q.match(/^櫃檯確認合作社經理職務:(covered|unknown)$/)?.[1];
 if(pick&&!prev?.general)return null;
 const follow=/^(?:補充|更正|那)/.test(q)&&/(?:代班|經理|薪|管帳|迴避)/.test(q)&&/監事|迴避/.test(q)&&!/(?:協會|社會團體|合作社|信合社)/.test(q);
 const initial=/監事/.test(q)&&/(?:經理|總幹事|秘書長)/.test(q)&&/(?:兼|聘|代行|代班|接任|當經理|做經理|是否可|可以嗎)/.test(q);
 if(!pick&&!(prev&&follow)&&!initial)return null;
 if(/供銷部|農會|漁會|工會|公會|公司監察人|儲蓄互助社|共同投標|簽約代表/.test(q))return null;
 const s=q.replace(/(?:不是|並非|不問|不談)(?:任何|一般|普通|同一間)?(?:信用合作社|信合社|合作社|協會|社會團體)/g,'');
 const credit=/信用合作社|信合社/.test(s)||!!(follow&&prev?.credit);
 const general=(!credit&&/合作社/.test(s))||!!(follow&&prev?.general)||!!pick;
 const social=/協會|社會團體/.test(s)&&/(?:總幹事|秘書長)/.test(s)||!!((follow||pick)&&prev?.social);
 const mixed=general&&social;
 if(!credit&&!general&&!social)return null;
 if(credit&&(social||/(?:兼任|兼當|擔任)(?:別家|其他)?銀行(?:的)?(?:總經理|經理|副總經理)/.test(s)))return null;
 if((social||general||credit)&&/另一(?:家|間|個)|其他(?:家|間|個)|不同(?:家|間|個)|跨(?:團體|機構)|分別任職|別家|外社|別的(?:協會|合作社)/.test(s))return null;
 const negative=/不(?:是|算|屬於)(?:本社)?(?:事務員|技術員)|不是聘任|僅臨時協助/.test(s);
 const covered=pick==='covered'||(!pick&&!negative&&((follow&&prev?.covered)||/(?:列為|列成|屬於|就是|編制為|以|聘為|擔任|同時當)(?:本社)?(?:事務員|技術員)/.test(s)));
 const steps=[],refs=[];
 if(general){
  steps.push(['一般合作社先查經理實際屬於哪一職務','合作社法第40條第1項禁止本社監事兼任理事、事務員或技術員。法條沒有單列「經理」，要查該社章程、員額編制、聘任或代行文件及實際職務。'+(covered?'題目已確認列為本社事務員或技術員，因此不能同時擔任監事。':'若實際屬事務員或技術員，就不能兼；資料不足時，不能先依職稱答可以，也不把臨時幫忙一律當正式任職。')]);
  steps.push(['不靠無給或迴避替代','在受法定禁止的職務範圍內，無給、本人不投票、別人代審或理事會同意都不能排除禁止。未釐清前不先讓監事代行經理業務，持編制與職權資料向合作社主管機關確認。']);
  refs.push(coop,coopStaff,{title:'合作社組織編制及人事管理準則',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050198'});
 }
 if(social){
   steps.push(['同一社會團體的監事不得兼聘僱總幹事','選任監事不能同時擔任該團體依工作人員管理辦法聘僱的總幹事或秘書長。迴避、安排另一人審帳、理事會通過或報主管機關，不能取代第4條。若不是聘僱職務，而是臨時協助，應核對有無實質執行該職及派任依據。'+(!mixed&&/(?:不是|並非|不問|不談)(?:任何|一般|普通)?合作社/.test(q)?'您已說不是合作社，因此這一部分不套合作社法。':'')]);
   refs.push(staffAct);
 }
 if(credit){
   steps.push(['信用合作社要核對金融專法，不套用外部兼任條文','信用合作社法第17條談的是其他信用合作社及金融機構的兼任，不能單靠該條認定同一家代行總經理可行或不可行。應核對信用合作社法、經理人資格及選聘辦法、章程與實際代理授權。沒加薪、他人代監查或一紙理事會決議，不代表具備任職與簽核權限。']);
   steps.push(['新簽核先交有權人；已簽案件保留紀錄','授權未釐清前，不由該監事繼續代行尚有疑問的簽核。保留派令、決議及既有簽核資料，由法遵與有權人員釐清個案並按事項洽金管會或縣（市）政府主管窗口；不能概括宣告既有案件有效、無效，或保證補報即可。']);
   refs.push(creditScope,creditRules);
 }
 const title=credit?'信用合作社監事代行經理：先核實金融規則與授權':mixed?'監事兼職：合作社經理和協會總幹事要分開看':general?'合作社監事能否兼經理：先看是否屬事務員或技術員':'一般協會選任監事不能同時受聘為同一協會的總幹事';
 const summary=credit?'不能先說可以代行或簽核。先檢核資格、聘任及代理授權。':mixed?'同一協會的聘僱總幹事不可由選任監事兼任；合作社先看經理的實際職務，不能只看職稱。':general?(covered?'已確認是本社事務員或技術員，不能同時擔任監事。':'已知事務員或技術員不得兼任；只知道職稱叫「經理」時，還不能直接判定。'):'同一協會的選任監事不得兼任聘僱的總幹事；不因迴避或報備而例外。';
 return {direct:true,category:'會務｜監事與受聘職務',title,summary,steps,refs,managerRoleContext:{general,social,credit,covered},questionState:{focus:'compound'},
   ...(!pick&&general&&!covered?{choiceHeading:'本社的經理職務有沒有列為事務員或技術員？',choices:Object.entries(roleChoices).map(([key,label])=>({label,question:'櫃檯確認合作社經理職務:'+key}))}:{})};
}

const assocCharter=act('人民團體法','D0050091',41);
const assocOperation=act('人民團體法','D0050091',18);
const shareFinance={title:'社會團體財務處理辦法第16、17條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'};
const sharedData={title:'個人資料保護法第8、19、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'};
const cooptags={member:'我在合作社只是社員',officer:'我在合作社是現任理事或監事',unknown:'不確定在合作社有無任職'};
function memberChair(question,previous){
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>375)return null;
 const fresh=/^(?:換題|換一題|換新題|換個問題|另一個新問題|新題|新問題)[,，:：]*/;
 if(fresh.test(raw))previous=null;
 const q=raw.replace(fresh,'');
 const pick=q.match(/^櫃檯確認合作社社員兼職:(member|officer|unknown)$/)?.[1];
 if(pick&&!previous)return null;
 if(!pick&&/信用合作社|信合社|工業公會|商業公會|同業公會|工會|農會|漁會|基金會|解散|罷免|補選|投標|招標|監事.{0,12}(?:兼任|兼當|代行).{0,4}(?:經理|總幹事)/.test(q))return null;
 const related=/合作社|社股/.test(q)&&/協會|社會團體/.test(q)&&/理事長|會長/.test(q)&&!/(?:錢|款|經費|公款|資金|會費).{0,10}(?:存|放|借|轉|匯|投資)|(?:存|放|轉|匯)(?:到|在|進|入|去).{0,6}(?:合作社|信合社)|開戶/.test(q); /* 理解把關1130-20：問協會的錢能不能存到合作社，不是問兼職 */
 const cont=!!previous&&!pick&&/^(?:補充|更正|其實|剛剛|那|只知道|不是)/.test(q)&&/社員|理監事|監事|合作社|競爭|同(?:一批|類)服務|競業/.test(q);
 if(!pick&&!related&&!cont)return null;
 const uncertainty=/不確定|不知道|沒把握|只知道.{0,10}名字/.test(q);
 const noOfficer=/(?:不是|沒有兼任|沒有擔任|並非|沒當過|沒有當)(?:合作社)?(?:理事也不是監事|監事也不是理事|理監事|理事、監事|理事或監事)/.test(q);
 const onlyMember=/(?:只有|只是|僅是|僅為|就是|一般|普通)(?:在.{0,10}合作社)?(?:買股當|當|是|合作社)?(?:一般|普通)?社員|(?:合作社|那邊)只有社員身分/.test(q);
 const cleaned=q.replace(/(?:不是|並非|沒有擔任|沒有兼任)(?:合作社)?(?:理事主席|理事長|理監事|理事|監事)/g,'');
 const officer=/(?:我是|我是現任|現任|擔任|兼任|當|真的是|其實)(?:.{0,7}合作社)(?:的)?(?:理事主席|理事長|理監事|理事|監事)|(?:我是|其實|擔任|現任|不是一般社員.{0,5})合作社(?:的)?(?:理事主席|理監事|理事|監事)/.test(cleaned);
 if(!pick&&!cont&&/(?:理事會)?主席|理事主席/.test(q)&&!noOfficer&&!onlyMember)return null;
 const role=pick||(noOfficer||onlyMember?'member':officer&&!/(?:不確定|不知道).{0,10}(?:有沒有|是否|是不是).{0,6}(?:理事|監事)/.test(q)?'officer':uncertainty?'unknown':cont?previous.role:null);
 if(!pick&&!role&&!/社員|社股/.test(q))return null;
 const knownCompetition=!/不確定|不知道|算不算|是否|可能/.test(q)&&/確實(?:有|存在)競爭|已確認(?:有|存在|構成)競爭|確有(?:業務)?競爭/.test(q);
 const noCompetition=!/不確定|不知道|沒把握/.test(q)&&/沒(?:有)?(?:業務)?競爭|無(?:業務)?競爭|業務沒重疊|業務不重疊|業務沒有重疊/.test(q);
 const clues=/同一批.{0,5}(?:客戶|業者|人)|同類(?:服務|商品)|相同(?:市場|業務|服務|商品)|同業競爭/.test(q);
 const competition=knownCompetition?'yes':noCompetition?'no':clues?'clue':(cont||pick?previous.competition:null);
 const activity=/共辦|合辦|簽約|開收據|款項分攤|資料共享/.test(q)||!!((cont||pick)&&previous?.activity);
 const steps=[],refs=[coop,association,assocCharter];
 let title,summary;
 if(role==='officer'){
  title='合作社現任理監事兼協會理事長：是否競爭很重要';
  summary=competition==='yes'?'若確認兩邊有競爭關係，合作社現任理事或監事不能兼任該協會職務。':competition==='no'?'如果確實沒有競爭關係，這項競業禁止不適用；仍需核對其他適用規定及兩邊資格。':'相同收費服務及客群是可能競爭的線索，不能只看是不是公益。若確認競爭，現任理事或監事就不得兼任。';
  steps.push(['何時適用合作社法第40條第3項','理事或監事不能兼任業務性質相同的同級合作社的理事或監事，也不得兼任與本社有競爭關係的團體或事業的職務。公益團體、不分紅、本人迴避或兩邊同意都不能取代法定禁令；先比對實際服務、收費對象和市場，需要時向主管機關確認。']);
 }else{
  title=role==='member'?'合作社社員想當協會理事長：不用只為社員身分先退社':'合作社社員想當協會理事長：先分社員與現任理監事';
  summary=role==='member'?'如果在合作社只是普通社員或持有社股，單憑這個身分不適用第40條第3項，通常不必先退社。這不等於已具備協會的選任資格。':'先分合作社普通社員和現任理事、監事。只有普通社員或社股不會自動構成競業限制；有任職要再查實際業務，不能還沒核對就認定一定可兼。';
  steps.push(['不把合作社社員資格帶到協會','第40條第3項限制的是合作社理事、監事，不是單純持股或入社的人。若兩邊有交易，該筆交易的授權或利益衝突另核對，不能只用有無交易判斷競爭。']);
 }
 steps.push(['協會入會和選任仍要按本會規則','合作社社員不會因此成為協會會員或自動當選。先看協會的會員資格及章程，按法令及經核准的選任方式取得相應資格、辦理選舉；一般是由會員中選理事，再依規定選理事長，章程有主管機關核准的不同規則則另行核對。']);
 if(activity){
  steps.push(['合辦活動、簽約與各團體決議分開','兩邊先依章程、會議決議及各自權限同意方案，由各自獲授權的人簽約；普通社員身分不讓您自動代表合作社。共辦不等於必然競爭，也不把不同團體的印章或決議混用。']);
  steps.push(['先約定收款、憑證、費用與資料用途','約定哪一方收費開憑證、各負擔哪些費用及如何核對帳目，協會收入和支出據實分別登帳。若有採購或受補助，另查適用的約定和規則；不要把每一種收費當成勸募。需要共享報名資料時，先查告知、原目的及合法依據，只提供必要欄位及授權人員；未釐清不共用整份資料。']);
  refs.push(assocOperation,act('合作社法','D0050112',34),shareFinance,sharedData);
 }
 const choices=!pick&&(!role||role==='unknown')?{choiceHeading:'您在合作社是哪一種身分？',choices:Object.entries(cooptags).map(([k,label])=>({label,question:'櫃檯確認合作社社員兼職:'+k}))}:{};
 return {direct:true,category:'合作社與協會｜社員身分及理事長資格',title,summary,steps,refs,memberChairContext:{role,competition,activity},questionState:{focus:'compound'},...choices};
}

function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>180||!/合作社|信合社/.test(t)||!/(?:理事會)?主席|理事主席/.test(t)||!/兼|同時|一人.{0,7}當/.test(t)
  ||/工會|公會|漁會|農會|基金會|農漁會|社員資格|罷免|補選|解任|簽約|買賣契約|核銷|扶輪|退社|股金|解散|清算/.test(t))return null;
 const assoc=/協會|社會團體/.test(t)&&/理事長|會長/.test(t);
 const credit=/信用合作社|信合社/.test(t);
 const bank=credit&&/銀行.{0,7}(?:董事|監察人)|(?:董事|監察人).{0,8}銀行/.test(t);
 if(!assoc&&!bank)return null;
 if(!credit&&/銀行|保險公司|金融機構|證券/.test(t))return null;
 const society=['協會資格與選任要另外核對','協會端先核對本人在該協會的會員、理事資格、選任程序及適用章程；不是擔任另一個團體主席，就自動成為協會理事長。仍須看實際業務、職權與個案是否受其他規定限制，不能只憑兩個職稱判定。'];
 if(credit){
  const financial=['銀行董事：原則不得兼任，投資例外須核准','依信用合作社法第17條，信合社理事、監事、經理人或職員，不得兼任其他信用合作社、銀行、保險、證券或其他金融機構的職務。但因投資關係且經中央主管機關核准，可兼任被投資銀行的董事或監察人；不能只憑投資或銀行邀請就兼任。'];
  const nonprofit=['協會理事長：不能直接套銀行的兼職結論','第17條所列金融機構的兼職限制，不能僅因對方名稱是協會就直接套用，也不能反推一定可兼。先確認協會的實際業務與法律性質、兩邊章程和職權；如涉及業務競爭或金融業務，請先向信合社的金融主管機關及協會主管機關確認。'];
  return {direct:true,category:'信用合作社｜跨組織兼職',title:bank&&assoc?'信合社主席兼任銀行董事和協會理事長，要分開看':bank?'信合社理事主席兼任銀行董事，原則禁止':'信合社理事主席能否兼協會理事長，要另查',
   summary:bank?'銀行董事原則不得兼任；只有投資關係且經中央主管機關核准的被投資銀行董事或監察人，才可能適用例外。'+(assoc?'協會職務要另看實際情況。':''):'不能把銀行兼任限制直接套作協會職務一律禁止或一律可以。',
   steps:bank&&assoc?(t.indexOf('銀行')<t.search(/協會|社會團體/)?[financial,nonprofit,society]:[nonprofit,society,financial]):bank?[financial]:[nonprofit,society],
   refs:[creditLaw,...(assoc?[association]:[])],questionState:{focus:'compound'}};
 }
 const noCompetition=/沒有(?:業務)?競爭|無(?:業務)?競爭|未(?:有|形成)競爭|不構成競爭|不(?:會)?和[^。？！,，;；]{0,15}競爭|沒有和[^。？！,，;；]{0,15}競爭/.test(t)&&!/不確定|不清楚|不知道/.test(t);
 const confirmed=!noCompetition&&!/不確定|不清楚|不知道|算不算|是否|如果|假如/.test(t)&&/確實(?:有|存在)競爭|確有(?:業務)?競爭|已確認(?:有|構成)競爭|兩邊(?:有|存在)(?:業務)?競爭關係/.test(t);
 const clues=!noCompetition&&!confirmed&&/同一(?:批|群|類).{0,6}(?:人|客戶)|同類商品|相同商品|相同服務|相同市場|同業競爭/.test(t);
 const general=['合作社理事主席也是理事，受合作社法第40條限制','不能兼任性質相同、同一層級的其他合作社的理事或監事，也不能在與本社有競爭關係的團體或事業任職。名稱叫「協會」而非公司，不代表這項競業限制就不適用。'];
 const decision=confirmed?['有競爭關係：不得兼任','依題目已確認兩邊有競爭關係，依第40條，不得兼任對方團體職務。不是簽署一般迴避聲明就能取代法定禁止。']:
   noCompetition?['沒有競爭，不等於已核准兼任','若確實沒有競爭關係，這一款競業禁止不適用；仍要確認兩邊章程、職務資格及其他適用規範。涉及兩邊交易或代表衝突時，再按實際關係確認迴避及合法代表，不以此答覆作個案認定。']:
   ['先把兩邊實際業務比對清楚','例如服務或商品、收費對象、區域、是否爭取同樣的客戶或交易。業務或對象重疊是判斷線索，不等於已由主管機關認定；未釐清先向合作社與協會主管機關詢明，不能只看是否公益或團體名稱。'];
 return {direct:true,category:'一般合作社｜跨組織兼任',title:'合作社理事主席兼協會理事長，先看有沒有競爭關係',
  summary:confirmed?'如果兩邊確有競爭關係，依法不得兼任。':noCompetition?'沒有競爭關係時，第40條的競業禁止不適用；但還要查資格及兩邊章程，不能直接認定可兼。':clues?'同一批客戶或同類商品是競爭線索；若確有競爭關係，依法不得兼任，須先核對實際業務。':'不能只憑職稱答可以或不可以。若兩邊有競爭關係，依法不得兼任；沒有競爭時，仍要查資格與章程。',
  steps:[general,decision,society],refs:[coop,act('合作社法','D0050112',53),charter,association],questionState:{focus:'compound'},
  ...(!confirmed&&!noCompetition?{choiceHeading:'兩個團體實際有業務競爭嗎？',choices:[
   {label:'已確認有業務競爭',question:'一般合作社理事主席要兼協會理事長，兩邊確實有競爭關係，能兼嗎？'},
   {label:'沒有競爭，想確認其他條件',question:'一般合作社理事主席要兼協會理事長，兩邊沒有競爭關係，能兼嗎？'}
  ]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,managerRole,memberChair};return;}
root.verifiedCooperativeConcurrentOffices=route;
root.verifiedSupervisorManagerRole=managerRole;
root.verifiedCoopMemberAssociationChair=memberChair;
})(typeof window!=='undefined'?window:globalThis);
