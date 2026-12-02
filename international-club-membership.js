(function(root){
'use strict';
const ki={title:'Kiwanis International Bylaws（2026年10月生效），Article 8 §§1、3–5',source:'https://www.kiwanis.org/wp-content/uploads/2026/09/KI-Bylaws-OCT-2026.pdf'};
const lci={title:'Lions Clubs International 標準分會細則 LA-2（2026-2027），章程 Article III、X；細則 Article I、VIII',source:'https://cdn2.webdamdb.com/md_obXUa9JdT81.jpg.pdf?v=1'};
const lcindex={title:'Lions Clubs International：現行章程及法律資源',source:'https://www.lionsclubs.org/en/resources-for-members/resource-center/legal-resources'};
const pt={title:'人民團體法第12、16、17、18、41條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const civ={title:'民法第52、106條：利害關係與雙方代理',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0000001'};
const out=(kind,title,summary,steps,refs,mode)=>({direct:true,category:'人民團體｜分會會籍及代表',title,summary,steps,refs,questionState:{focus:'cross-international-club-membership'},clubMembershipContext:kind?{kind,mode}:null,actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
const memberRule={title:'人民團體法第12條：組織及會員資格、入會要列入章程',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=12'};
const groupRule={title:'人民團體法第39條：社會團體可由個人或團體組成',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=39'};
const filingRule={title:'人民團體法第54條：章程、選任職員及負責人名冊異動',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=54'};
const recordRule={title:'人民團體會務輔導辦法第12條：大會紀錄報主管機關',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'};
function federationFiling(raw,t,prior){
 if(!t||t.length>295||/^(?:換個問題|換題|另外問|另問)|商業同業公會|工業會|職業工會|合作社|農會|工會聯合會|漁會/.test(t))return null;
 const filing=/核准|核備|報備|備查|縣府|縣政府|主管機關|會員大會.{0,9}(?:要過|要開|決議)|名冊/.test(t);
 const district=/地區總監|分區主席|區總監|地區頭銜|國際(?:組織|團體).{0,8}區(?:會)?幹部/.test(t)&&/扶輪|Rotary|獅子會|國際(?:組織|團體|社團)|地方立案團體|縣內立案團體/i.test(t);
 if(filing&&district){
  const no=/(?:沒(?:有)?|未|不)(?:一併|同時)?(?:改|換|變更|更換).{0,14}(?:負責人|理事長|選任職員|章程)|只是國際組織的地區職務.{0,8}都沒變/.test(t.replace(/有沒有(?:改|換|變更|更換)/g,'未指定是否異動'));
  const yes=!no&&/(?:也|確實|同步|同時|一併).{0,18}(?:換了|有換|變更|改選|改了|要變更).{0,16}(?:負責人|理事長|選任職員|章程)|縣內立案團體的負責人也換了/.test(t);
  const result=out(null,'先分國際組織的區職，和臺灣立案團體的職務',yes?'若本縣立案團體的負責人、選任職員或章程確有異動，依人民團體法第54條於異動後30日內報原立案主管機關核備。不是因國際頭銜而要先核准。':no?'如果確定只換國際組織的地區職務，且在臺立案團體的章程、選任職員和負責人名冊都沒異動，第54條的名冊異動核備不會只因這個頭銜而觸發。':'不能只憑「地區總監」四個字判定要不要報。先看是否同時改了臺灣立案團體的負責人、選任職員或章程。',[
   ['用正式立案資料核對，不用名片判斷','先找立案全名、主管機關、現行章程及原核備名冊，確認這個區職是國際體系內的職務，還是也是立案團體的理事長或其他選任職員。若地方團體確有異動，地方立案向原縣市；全國性立案找原中央主管機關。法院登記事項也有變動者，另向原登記法院核對。'],
   ['區職的資格和產生方式另查','依國際組織及該區章程核對；第54條只處理立案團體的異動，不能把縣府核備當成國際總會的任命，也不從這一條推定特別許可或備查一律沒有。疑義可帶資料向原立案機關核對。']
  ],[filingRule,memberRule]);result.category='人民團體｜國際區職與地方立案';
  if(!yes&&!no){result.choiceHeading='這次也改了臺灣立案團體的職務嗎？';result.choices=[{label:'只有國際區職更換',question:raw+' 補充：沒有變更立案團體的負責人、選任職員或章程。'},{label:'地方立案團體負責人也換了',question:raw+' 補充：縣內立案團體的負責人也換了。'}];}
  return result;
 }
 const continuation=(prior?.kind==='federation'||/不是個人.{0,20}本會團體入會/.test(t))&&/^(?:不是個人|補充|那|更正)/.test(t)&&/團體.{0,5}入會|大會|報縣府|理事會/.test(t);
 const federation=/全國(?:性)?(?:總會|聯合會)|全國.{0,8}聯合會/.test(t)&&/協會|社會團體|本會|團體會員|團體身分/.test(t)&&/入會|加入|申請.{0,7}會員/.test(t);
 if(!filing||!(continuation||federation)||/設立|籌組|成立全國|分支機構/.test(t))return null;
 const r=out('federation','是協會以團體入會，不是個人加入多個協會','先核對兩個聯合會各自的章程是否接受團體會員、有沒有排他或組織區域限制，再看本會章程授權誰作成入會決議。現有一般規定不足以直接判定「一律可同時加入」或「一律須先報縣府」。',[
  ['分開核對兩會及本會章程','人民團體法第12、39條：社會團體可以由個人或團體組成，但何種團體可入會、是否可重疊入會及權利費用依適用法規與各會章程。不要把個人雙會籍解釋直接套在協會。先拿聯合會立案全名、本會與對方現行章程及入會申請資料。'],
  ['哪些已知情形會報主管機關','若因此修改本會章程、選任職員簡歷冊或負責人名冊，應按人民團體法第54條於異動後30日內報原立案主管機關。若由會員（代表）大會決議，依會務輔導辦法第12條，大會紀錄另於閉會後30日內報原主管機關備查。這兩個程序都不是「團體一申請入會就必然要先核准」。'],
  ['缺內規或個案依據，不先做結論','本會章程若已指定理事會或會員大會，按章程與適用規定；不明時把兩會章程、入會議案和會費預算帶給原立案機關核對。不要先替理事長保證可以自行決定。']
 ],[memberRule,groupRule,filingRule,recordRule],'federation');r.category='人民團體｜協會加入聯合會';return r;
}
function route(q,prior){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440)return null;
 const localFiling=federationFiling(raw,t,prior);if(localFiling)return localFiling;
 const relation=t.match(/;獅會關係確認:(branch|dual|transfer)$/)?.[1];
 const pick=t.match(/;會籍種類確認:(ki|lions|other)$/)?.[1];
 const b=t.replace(/;獅會關係確認:[a-z]+$/,'').replace(/;會籍種類確認:[a-z]+$/,'').replace(/(?:先)?不問(?:國際)?(?:同濟會|獅子會|Kiwanis|Lions)(?=改問|要問|轉問)/gi,'').replace(/(?:不是|也不是|並非)(?:在問|要問)?(?:國際)?(?:同濟會或獅子會|獅子會或同濟會|同濟會|獅子會|Kiwanis|Lions)(?=[、,;。是而或也])/gi,'');
 if(/(?:成立|設立|設置|創立|新設|籌組).{0,12}(?:分會|分支機構)|設分會|分會.{0,10}(?:成立|立案|法人登記)|(?:解散|清算|更名|改名字)|(?:拒收|刪除).{0,9}(?:行銷|個資)|會費.{0,5}(?:調漲|報備|核備)/.test(b)&&!/不是.{0,5}(?:成立|設立|設置).{0,9}分會/.test(b))return null;
 const negatedName=b.replace(/(?:不是|並非)(?:在問)?(?:國際)?(?:同濟會|獅子會|Kiwanis|Lions)(?=[,，、。；;])/gi,'');
 const kiWord=/同濟會|kiwanis/i.test(negatedName),lionWord=/獅子會|lions(?:club|\b)/i.test(negatedName);
 const local=/一般(?:文化|文史|社會)?協會|兩個.{0,12}(?:文化|地方|一般)協會|不同文化協會|兩邊.{0,8}協會/.test(b);
 // The ordinary-association answer concerns more than one distinct organization.
 // A broad cue like "also", "keep" or "transfer" is not proof of a second association.
 const localDual=/兩(?:個|家|間)(?:(?:沒有|不隸屬)(?:於)?國際總會的)?(?:不同(?:的)?)?(?:一般|社會|民間|文化|文史|地方)*協會|不同(?:的)?(?:一般|社會|民間|文化|文史|地方)*協會|(?:另一|第二)(?:個|家|間)?(?:一般|社會|民間|文化|文史|地方)*協會|雙會籍|(?:兩會|兩邊)(?:都|也|各|互相).{0,10}(?:入會|參加|出席|投票|繳|任職|擔任|會員|章程|理事|監事)|A(?:協會|會).{0,45}B(?:協會|會)/i.test(b);
 const multi=/兩(?:個|家|邊|會)|雙會|兩會|多(?:個|重)|多會籍|同時|主(?:要)?會|主(?:要)?分會|保留|另(?:一|外|入|加)|另一會|轉(?:會|入)|搬到|搬去|參加別的|再加入|加入別的|其他(?:分會|會籍|會)|別的(?:分會|會籍)|A會.{0,45}B會/.test(b);
 const member=/會籍|會員|入會|入社|轉會|繳費|區(?:會|大會)|大會代表|(?:兩邊|兩會).{0,9}(?:參加|繳|投|任職)|加入.{0,12}(?:會|分會)|參加別的(?:分會|會)/.test(b);
 const vote=/投票|表決|區會|區大會|國際年會|代表.{0,14}(?:會|國際|投票)|(?:分會|國際|區).{0,9}代表/.test(b);
 const office=/幹部|兼職|任職|當會長|(?:當|擔任|出任|競選|兼任).{0,5}(?:理事長|理事(?!會)|監事(?!會))|兩邊.{0,7}(?:理事長|理事(?!會)|監事(?!會))/.test(b);
 const life=/終身|lifemember/i.test(b),fees=/會費|欠費|繳費|催費|收費/.test(b);
 const topic=member||office||life||fees||vote||/成會|法定人數|計入人數|算.{0,6}人數/.test(b);
 const continuing=prior?.kind&&!kiWord&&!lionWord&&!local&&/^(?:那|這樣|補一|補充|更正|我更正|所以)/.test(b)&&!/再換|換一題|換個題|另問|新題/.test(b)&&!/(?:協會|合作社|人民團體|公會|鄉|地政士|扶輪|青商|崇她|捐款|補助|資遣|加班|公益勸募|會員大會)/.test(b);
 const branchWord=/母會|支會|分支|clubbranch/i.test(b);
 if(!topic||!(multi||continuing||relation||branchWord||kiWord&&life||lionWord&&/正式轉|舊會員卡|催費/.test(b)))return null;
 const kind=relation?'lions':pick||(kiWord&&lionWord?'both':kiWord?'ki':lionWord?'lions':local?'local':continuing?prior.kind:null);
 const sponsor=/補助|核銷|採購/.test(b);
 const lease=/租場地|租給|租賃|租約|簽約|契約/.test(b);
 const isTransfer=/轉(?:會|入)|把.{0,14}會員資格.{0,5}轉|遷移.{0,4}會籍/.test(b)&&!/(?:不是|不想|不辦|不用|不需要|不要|不想要|不是要)轉|不轉會/.test(b);
 const assertedDual=/保留.{0,20}(?:另|第二|加入|兩邊)|同時.{0,12}(?:保留|加入)|兩個.{0,9}(?:分會|會籍)|兩(?:邊|會).{0,12}(?:終身|一般正式)|雙會籍/.test(b)&&!/(?:不想|沒有|不會|不打算|不需|不用|不再|沒打算)保留/.test(b);
 const transfer=relation==='transfer'||!relation&&(isTransfer||continuing&&prior.mode==='transfer'&&!assertedDual);
 const dual=(!transfer&&(multi||continuing))||assertedDual;
 const branchUnclear=branchWord||/另一(?:個)?分會|其他分會|別的分會/.test(b)&&!/兩個一般分會/.test(b);
 const branchNeg=/(?:不是|並非|不屬).{0,13}(?:母會.{0,6}(?:分支|下面|支會)|同一.{0,5}母會|clubbranch)/i.test(b);
 const sameBranch=!branchNeg&&(/(?:未|沒(?:有)?|非|無|沒有單獨|並未|不曾)(?:單獨|正式)?獨立(?:授證|charter)|(?:沒有|未|無)(?:單獨|獨立)?charter|沒有自己.{0,4}(?:會號|號碼)|未獨立授證|(?:同一|這個|同個|原本的|我在的|原本|自己的|原來的)母會.{0,12}(?:分支|下面|支會)|母會下面.{0,12}(?:支會|clubbranch)/i.test(b));
 const independent=branchNeg||/(?<!未)(?<!沒)(?<!無)(?<!非)獨立(?:授證|成立|charter)|有自己.{0,4}(?:會號|號碼)|不同的?獅子會|別的獅子會|其他獅子會/i.test(b);
 const lionsMode=relation||(transfer&&!assertedDual?'transfer':sameBranch?'branch':independent?'dual':continuing&&prior.kind==='lions'&&prior.mode?prior.mode:branchUnclear&&!pick?'ask':'dual');
 if(kind==='lions'&&lionsMode==='ask'){
   const result=out('lions','先確認獅子會分會和原會的關係','若是同一母會下的 Club Branch，會籍在母會；若是另一個獨立授證的獅子會，才適用兩會會籍規則；若是結束原會籍，也有正式轉會程序。請選最接近的情況。',[],[lci,lcindex],'ask');
   result.choiceHeading='你說的「分會」是哪一種？';
   result.choices=[['同一母會下的支會（Club Branch）','branch'],['另一個獨立授證的獅子會','dual'],['結束原會籍，想正式轉會','transfer']].map(([label,k])=>({label,question:raw+'；獅會關係確認:'+k}));
   return result;
 }
 if(kind==='lions'&&lionsMode==='branch')return out('lions','同一母會的獅子會支會，不是第二個獨立會籍','同一母會下的 Club Branch 是母會的支會，成員的會籍在母會，不會因參加支會多一個正式會籍或多一票。依 LA-2 章程 Article X §§1–2 先向母會確認登錄。',[
  ['支會和母會在哪裡投票','細則 Article VIII §3：支會成員可就支會活動投票；出席母會會議時依母會規則行使表決權，支會成員只在親自到母會會議時才算進母會法定人數。仍須核對會員類別及有效會籍（good standing），不能算兩次。'],
  ...(fees?[['不是兩個獨立獅子會各收一份','細則 Article VIII §4 另訂支會收費方式；請母會或支會秘書分開列出適用的支會、區及國際費用，不要把支會費用當成第二個獨立會員會籍。']]:[])
 ],[lci,lcindex],'branch');
 if(kind==='lions'&&lionsMode==='transfer'){
  const ended=[...b.matchAll(/(?:終止|退會|退出|離會|失效|離開)(?:原會籍|會籍|原會)?(?:已經|已|剛好|滿|超過|了)?(\d{1,3})(?:個)?月/g)].map(m=>Number(m[1]))[0];
  return out('lions',ended>12?'獅子會原會籍終止超過12個月，改走一般邀請入會':'獅子會正式轉會：核對原會狀態及送件時間',ended>12?'按你說的時間，不能用舊會員卡當作一般正式轉會；依 LA-2 章程 Article III §2，改向接收會了解一般邀請入會程序。':ended===12?'若接收會收到合格文件時剛滿12個月，並未超過期限；仍要符合申請時的有效會籍狀態（good standing），不等於自動核准。':'結束或正要結束原會籍可向接收會辦轉會，但在申請時要符合 good standing，並核對會籍終止日期與接收會收到文件的時間。',[
   ['核對12個月及文件','細則 Article I §6：從原會籍終止到送交填妥的轉會表或現行會員卡，若已超過12個月，只能走一般邀請入會。向原會秘書確認終止日、目前會籍狀態、欠費和返還財物，再向接收會核對文件。'],
   ['欠費影響投票，不等於自動除名','細則 Article I §§2、4、6、7：仍在籍者自收到秘書書面催款起30天內未付清，即失去 good standing，付清才恢復，此期間不能投票或任職。自收到書面催款60天仍欠款，由理事會決定是否除名，不是自動除名。原會理事會可因欠款或未返還會產暫不接受辭會和轉會；已終止會籍者不能靠付清就自動恢復原會籍。']
  ],[lci,lcindex],'transfer');
 }
 const kiSteps=[
  ...(transfer?[['轉會：由接收的分會辦，不是搬家後自動轉','總會章程 Article 8 §5：可由接收分會依其程序處理邀請或轉會，經該會理事會或會員多數表決。先向原會核對會籍、是否欠費及生效日，再向接收會核對所需文件；不得從總會此條推定欠費必然能轉或必然不能轉。']]:[]),
  ...(dual?[['可以同時有多個同濟會會籍，個別入會仍須審查','Article 8 §3 明文允許一人加入不只一個同濟會。要指定一個主要分會，並負擔各分會及適用層級的應繳會費；不是繳一家就當兩家。新會是否接納另依 Article 8 §5 與該會程序。']]:[]),
  ...(life?[['國際總會的終身會員資格只能在一個分會登錄','Article 8 §§3–4：依主要分會核對國際終身資格；分會可有自己的會員類別，不等於第二份總會終身資格。終身資格屬於本人，仍是已授證分會會員時才有效，換會不必然失效。取得資格後，相關分會不再為該會員負擔總會會費，但地方分會、區、適用刊物及保險義務仍須核對，不是所有費用全免。']]:[]),
  ...(vote||office||dual?[['分會會籍、分會幹部和區會代表分開','Article 8 §3 規定，在區會或國際總會活動投票時只能代表一個分會。這條沒有寫一定只能代表主要分會；能否代表另一會須查有效指派、代表資格及該次會議規程，不是兩邊推薦就算有權。各分會內的表決、幹部資格及是否得同時任職，查分會、區章程及適用規則，不能從雙會籍直接推出。']]:[])
 ];
 const lionsSteps=[
  ['不能在兩會同時當一般正式會員','Lions Clubs International 標準分會細則 Article I §3 的例外是榮譽或 Associate，不是 Affiliate，也不能用年資或「資深會員」稱呼代替。'],
  ['保留主要會，住或工作地的另一會可核對 Associate','依 Article I §1(f)，主要會籍在另一獅子會、在這家分會服務的社區居住或工作者，可以由這家分會理事會邀請，資格每年檢視。國際及區層級不向該 Associate 身分收會費；該分會仍可能依規收取自訂費用。'],
  ['在第二會可能有會內投票，不能代表它去區或國際大會','Associate 親自在場時可能可以投會內事項，但不得透過這個身分代表第二會出席區或國際大會，也不能透過該會擔任分會、區或國際職務。原主要會的資格及正式授權另查。'],
  ...(transfer?[['若另一選項是結束原會籍而正式轉會','標準分會細則 Article I §6：申請時須符合 good standing；原會籍終止至送交合格文件已超過12個月，須改走一般邀請入會。不要把 Associate 當成正式轉會。']]:[])
 ];
 const officeOnly=office&&/不是問(?:當)?會員|不是問會籍|只問.{0,9}(?:幹部|兼任|任職)/.test(b);
 if(kind==='ki')return out('ki',officeOnly?'同濟會雙會籍不等於可以兼任兩會幹部':life?'同濟會可以有多個會籍，但國際終身資格只有一份':transfer&&!dual?'同濟會轉會：由接收分會依會內規則審議':'同濟會可以加入多個分會，但區會投票只代表一會',officeOnly?'能否同時任職，先查各分會及區章程；不能只憑兩邊有會籍或繳費就判定都可擔任。':life?'可加入不只一個同濟會；國際總會的終身會員資格只登錄一會，地方及區會費不一定免除。':transfer&&!dual?'Kiwanis 有轉會途徑，但搬家不會自動改會籍；先核對接收分會的申請和表決。':'Kiwanis 國際總會章程明文允許多個會籍；新會仍須接納，要指定主要分會，並履行各會會費義務。',kiSteps,[ki],transfer?'transfer':'dual');
 if(kind==='lions')return out('lions','獅子會不能同時有兩個一般正式會籍；另查 Associate','若保留主要會，可問工作或居住地分會有沒有資格接受 Associate。它不等於第二個正式會籍，也不能用它代表第二會到區或國際大會。',lionsSteps,[lci,lcindex],'dual');
 if(kind==='both')return out(null,'同濟會和獅子會的雙會籍規則不同','同濟會允許多會籍，區或國際活動投票只代表一會；獅子會一般不得兩個正式會籍，另有榮譽或 Associate 例外。',[
  ...kiSteps.map(([a,b])=>['同濟會｜'+a,b]),...lionsSteps.map(([a,b])=>['獅子會｜'+a,b])
 ],[ki,lci,lcindex]);
 if(kind==='local'&&(localDual||continuing)&&!kiWord&&!lionWord)return out('local','兩個一般協會：入會、任職和交易分開核對','不是國際分會的雙會籍問題。人民團體法未設一般協會跨會會員的一律禁令；兩會各自核對入會、選舉與任職資格。',[
  ['先按兩會章程分開核對','依人民團體法第12、16至18、41條，會員及候選資格、選任方式和有無兼任限制，各從適用法規、章程、有效名冊與選任程序。兩會都有合法會籍，按各會資格行使，不能把某一會的會員或理事資格直接移給另一會。'],
  ...((lease||sponsor)?[['同時參與兩會，不等於一人可替雙方決定或簽字','涉及兩會的租賃或政府補助契約，先揭露身分及利害、核對章程、授權和補助或採購條件；已登記法人社團的會員因自身利害可能讓團體受損時，依民法第52條第4項處理表決與代理表決。若同一人代表兩邊簽，另核對民法第106條的雙方代理限制與有無合法許諾，通常應由各團體依法授權無利害的代表。不能因兼任就一律適用公職利益衝突規則。']]:[])
 ],[pt,...(lease||sponsor?[civ]:[])]);
 if(pick==='other')return out(null,'其他國際組織：先找它自己的章程','不同組織的入會、雙會籍、會費與代表規則不一樣。請提供組織名稱，或查國際總會、區與實際分會的現行章程；不能套用同濟會或獅子會。',[],[]);
 if(!pick&&/國際(?:組織|性團體|社團)|哪個國際分會/.test(b)&&!/扶輪|青商|崇她/.test(b)){
  const a=out(null,'先確認是哪一個國際組織的分會','各總會的雙會籍、轉會及代表規則不同。請選你問的組織，不用重打一遍問題。',[],[]);
  a.choiceHeading='您問的是哪一個？';
  a.choices=[['國際同濟會','ki'],['國際獅子會','lions'],['其他國際組織','other']].map(([label,k])=>({label,question:raw+'；會籍種類確認:'+k}));
  return a;
 }
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedInternationalClubMembership=route;root.verifiedFederationFiling=q=>federationFiling(String(q??'').trim(),String(q??'').normalize('NFKC').replace(/\s/g,''),null);
})(typeof window!=='undefined'?window:globalThis);
