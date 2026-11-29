(function(root){
'use strict';
const ki={title:'Kiwanis International Bylaws（2026年10月生效），Article 8 §§1、3、5',source:'https://www.kiwanis.org/wp-content/uploads/2026/09/KI-Bylaws-OCT-2026.pdf'};
const lci={title:'Lions Clubs International 標準分會細則 LA-2（2026-2027），Article I',source:'https://cdn2.webdamdb.com/md_obXUa9JdT81.jpg.pdf?v=1'};
const lcindex={title:'Lions Clubs International：現行章程及法律資源',source:'https://www.lionsclubs.org/en/resources-for-members/resource-center/legal-resources'};
const pt={title:'人民團體法第12、16、17、18、41條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'};
const civ={title:'民法第52、106條：利害關係與雙方代理',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0000001'};
const out=(kind,title,summary,steps,refs)=>({direct:true,category:'人民團體｜分會會籍及代表',title,summary,steps,refs,questionState:{focus:'cross-international-club-membership'},clubMembershipContext:kind?{kind}:null,actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
function route(q,prior){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440)return null;
 const pick=t.match(/;會籍種類確認:(ki|lions|other)$/)?.[1];
 const b=t.replace(/;會籍種類確認:[a-z]+$/,'').replace(/(?:先)?不問(?:國際)?(?:同濟會|獅子會|Kiwanis|Lions)(?=改問|要問|轉問)/gi,'').replace(/(?:不是|也不是|並非)(?:在問|要問)?(?:國際)?(?:同濟會或獅子會|獅子會或同濟會|同濟會|獅子會|Kiwanis|Lions)(?=[、,;。是而或也])/gi,'');
 if(/(?:成立|設立|設置|創立|新設|籌組).{0,12}(?:分會|分支機構)|設分會|分會.{0,10}(?:成立|立案|法人登記)|(?:解散|清算|更名|改名字)|(?:拒收|刪除).{0,9}(?:行銷|個資)|會費.{0,5}(?:調漲|報備|核備)/.test(b)&&!/不是.{0,5}(?:成立|設立|設置).{0,9}分會/.test(b))return null;
 const kiWord=/同濟會|kiwanis/i.test(b),lionWord=/獅子會|lions\b/i.test(b);
 const local=/一般(?:文化|文史|社會)?協會|兩個.{0,12}(?:文化|地方|一般)協會|不同文化協會|兩邊.{0,8}協會/.test(b);
 const multi=/兩(?:個|家|邊|會)|雙會|兩會|多(?:個|重)|多會籍|同時|主(?:要)?會|主(?:要)?分會|保留|另(?:一|外|入|加)|另一會|轉(?:會|入)|搬到|搬去|參加別的|再加入|加入別的|其他(?:分會|會籍|會)|別的(?:分會|會籍)|A會.{0,45}B會/.test(b);
 const member=/會籍|會員|入會|入社|轉會|繳費|區(?:會|大會)|大會代表|(?:兩邊|兩會).{0,9}(?:參加|繳|投|任職)|加入.{0,12}(?:會|分會)|參加別的(?:分會|會)/.test(b);
 const vote=/投票|表決|區會|區大會|國際年會|代表.{0,14}(?:會|國際|投票)|(?:分會|國際|區).{0,9}代表/.test(b);
 const office=/幹部|兼職|任職|當會長|(?:當|擔任|出任|競選|兼任).{0,5}(?:理事長|理事(?!會)|監事(?!會))|兩邊.{0,7}(?:理事長|理事(?!會)|監事(?!會))/.test(b);
 const continuing=prior?.kind&&/^(?:那|補一|補充|更正|我更正|所以)/.test(b)&&!/再換|換一題|換個題|另問|新題/.test(b);
 if(!multi||(!member&&!office))return null;
 const kind=pick||(kiWord&&lionWord?'both':kiWord?'ki':lionWord?'lions':local?'local':continuing?prior.kind:null);
 const sponsor=/補助|核銷|採購/.test(b);
 const lease=/租場地|租給|租賃|租約|簽約|契約/.test(b);
 const transfer=/轉(?:會|入)|把.{0,14}會員資格.{0,5}轉|遷移.{0,4}會籍/.test(b)&&!/不是轉|不想轉|不轉會|不辦轉會/.test(b);
 const dual=multi&&!transfer||/保留.{0,20}(?:另|第二|加入)|同時.{0,10}(?:保留|加入)/.test(b);
 const kiSteps=[
  ...(transfer?[['只轉會：由接收的分會辦，不是搬家後自動轉','總會章程 Article 8 §5：可由接收分會依其程序處理邀請或轉會，經該會理事會或會員多數表決。先向原會核對會籍、是否欠費及生效日，再向接收會核對所需文件；不得從總會此條推定欠費必然能轉或必然不能轉。']]:[]),
  ...(dual?[['可以同時有多個同濟會會籍，個別入會仍須審查','Article 8 §3 明文允許一人加入不只一個同濟會。要指定一個主要分會，並負擔各分會及適用層級的應繳會費；不是繳一家就當兩家。新會是否接納另依 Article 8 §5 與該會程序。']]:[]),
  ...(vote||office||dual?[['分會會籍、分會幹部和區會代表分開','Article 8 §3 規定，在區會或國際總會活動投票時只能代表一個分會。這條沒有寫一定只能代表主要分會；能否代表另一會須查有效指派、代表資格及該次會議規程，不是兩邊推薦就算有權。各分會內的表決、幹部資格及是否得同時任職，查分會、區章程及適用規則，不能從雙會籍直接推出。']]:[])
 ];
 const lionsSteps=[
  ['不能在兩會同時當一般正式會員','Lions Clubs International 標準分會細則 Article I §3 的例外是榮譽或 Associate，不是 Affiliate，也不能用年資或「資深會員」稱呼代替。'],
  ['保留主要會，住或工作地的另一會可核對 Associate','依 Article I §1(f)，主要會籍在另一獅子會、在這家分會服務的社區居住或工作者，可以由這家分會理事會邀請，資格每年檢視。國際及區層級不向該 Associate 身分收會費；該分會仍可能依規收取自訂費用。'],
  ['在第二會可能有會內投票，不能代表它去區或國際大會','Associate 親自在場時可能可以投會內事項，但不得透過這個身分代表第二會出席區或國際大會，也不能透過該會擔任分會、區或國際職務。原主要會的資格及正式授權另查。'],
  ...(transfer?[['不保留原主要會而想轉會','標準分會細則 Article I §6 另有轉會程序。請向實際分會核對轉會資格、原會退出與接收文件，不要把 Associate 當成正式轉會。']]:[])
 ];
 const officeOnly=office&&/不是問(?:當)?會員|不是問會籍|只問.{0,9}(?:幹部|兼任|任職)/.test(b);
 if(kind==='ki')return out('ki',officeOnly?'同濟會雙會籍不等於可以兼任兩會幹部':transfer&&!dual?'同濟會轉會：由接收分會依會內規則審議':'同濟會可以加入多個分會，但區會投票只代表一會',officeOnly?'能否同時任職，先查各分會及區章程；不能只憑兩邊有會籍或繳費就判定都可擔任。':transfer&&!dual?'Kiwanis 有轉會途徑，但搬家不會自動改會籍；先核對接收分會的申請和表決。':'Kiwanis 國際總會章程明文允許多個會籍；新會仍須接納，要指定主要分會，並履行各會會費義務。',kiSteps,[ki]);
 if(kind==='lions')return out('lions','獅子會不能同時有兩個一般正式會籍；另查 Associate','若保留主要會，可問工作或居住地分會有沒有資格接受 Associate。它不等於第二個正式會籍，也不能用它代表第二會到區或國際大會。',lionsSteps,[lci,lcindex]);
 if(kind==='both')return out(null,'同濟會和獅子會的雙會籍規則不同','同濟會允許多會籍，區或國際活動投票只代表一會；獅子會一般不得兩個正式會籍，另有榮譽或 Associate 例外。',[
  ...kiSteps.map(([a,b])=>['同濟會｜'+a,b]),...lionsSteps.map(([a,b])=>['獅子會｜'+a,b])
 ],[ki,lci,lcindex]);
 if(kind==='local'&&!kiWord&&!lionWord)return out('local','兩個一般協會：入會、任職和交易分開核對','不是國際分會的雙會籍問題。人民團體法未設一般協會跨會會員的一律禁令；兩會各自核對入會、選舉與任職資格。',[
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
root.verifiedInternationalClubMembership=route;
})(typeof window!=='undefined'?window:globalThis);
