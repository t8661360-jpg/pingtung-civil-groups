(function(root){
'use strict';
const law=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const registry=law('道路交通安全規則第15、16、22條','K0040013');
const finance=law('社會團體財務處理辦法第4、5、8、12、20條','D0050097');
const people=law('人民團體法第11條：立案及法人登記','D0050091');
const roads={title:'交通部公路局：機車過戶',source:'https://www.thb.gov.tw/cp.aspx?Create=1&n=526'};
const motor={title:'交通部公路局：監理服務網（考照、車籍及監理所站）',source:'https://www.mvdis.gov.tw/'};
const moi={title:'內政部常見問答：社團法人開立捐物證明',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&n=174&page=64&sms=9015'};
const county={title:'屏東縣政府對民間團體補助經費作業要點第8點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const norm=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const vehicle=/機車|摩托車|摩托|車子|車輛|(?:一台|一臺|一輛|贈|捐|收|送|舊|這)車|汽車|車籍|車主|行照|行車執照/;
const org=/協會|社區發展|社區協會|社會團體|人民團體|社團法人|公益團體/;
const gift=/捐(?:贈|來|物|車|收據|的|給)|捐|贈送|受贈|留給(?:我們|協會)|送給(?:協會|團體|我們)|贈與/;
const transfer=/過戶|換名|換.{0,4}(?:名字|行照|行車執照)|登記.{0,9}(?:名下|名義|個人|協會|團體)|(?:理事長|協會|團體|個人).{0,9}(?:名下|名義|名字)|車籍|名下|轉名/;
const books=/入帳|登帳|列財產|記入財產|列(?:入)?帳|財產登記|財產目錄|列冊|登錄財產|收據|捐贈證明/;
const roles={g:'協會實際受贈車輛',r:'個人租用或借用的車',t:'個人車籍異動或駕照'};
function parse(q,prior){
 const full=norm(q);if(!full||full.length>580)return null;
 const fresh=/^新題[:：]?/.test(full), raw=full.replace(/^新題[:：]?/,'');
 const rawPersonal=/(?:我|個人|自己).{0,14}(?:租的|租來|租用|駕照|考照|自己的|車行租)|不是(?:送給|贈送給|捐給|捐贈給|給)?(?:一般)?協會.{0,16}(?:個人|自己|車行|租)/.test(raw);
 const t=raw.replace(/(?:不是|並非|不問|不談|不涉及)(?:送給|贈送給|捐給|捐贈給|給)?(?:一般)?(?:協會(?:的)?|社團法人|捐贈|補助|我要考照)|(?:不是|不要|不想)(?:去|要)?考照/g,'');
 if(/地政|土地|不動產|房子|房屋|報廢回收|電動自行車|微型電動二輪車|腳踏車|交通違規申訴|信用合作社|合作社|工業同業公會|商業同業公會|工會/.test(t))return null;
 if(/(?:過戶|賣|轉讓|移轉|轉)(?:給|到)?.{0,3}(?:自己|理事長|會長|理事|監事)(?:名下)?|買下協會/.test(t)&&!/(?:受贈|捐贈|捐車|送給協會)/.test(t))return null; /* 第37輪交叉：財產過戶給理事長是財產處分，交給 round-fixes */
 const pick=Object.keys(roles).find(k=>raw==='確認車輛問題:'+roles[k]);
 const follow=!!prior&&!fresh&&(pick||/^(?:更正|補充|其實|確認|不是|剛才|剛剛|那|這台)/.test(raw)&&(vehicle.test(t)||org.test(t)||transfer.test(t)||books.test(t)));
 const p=follow?prior:{};
 const hasOrg=org.test(t)||/團體想|登在理事長|團體名義/.test(t);
 const donation=gift.test(t)||books.test(t)&&/要捐|送給|給我們/.test(t);
 const driving=/考(?:駕照|照)|駕照.{0,4}(?:考|領|換)|駕駛執照|怎麼考/.test(t);
 const rental=/車行租|租(?:用|來|的)(?:一台|一臺|一輛|的)?(?:機車|車子|車輛)|租賃(?:機車|車輛)|租車|租用.*行照/.test(t);
 const personal=rawPersonal&&!hasOrg||/(?:自己的|本人|我自己|個人的).{0,8}(?:機車|車輛|車籍)/.test(t)&&!donation;
 if(!follow&&!(vehicle.test(t)&&(transfer.test(t)||driving||rental&&/換|辦|怎麼/.test(t)||books.test(t)||donation||hasOrg&&/收下|怎麼辦|可先用/.test(t))))return null;
 if(!follow&&!donation&&hasOrg&&!transfer.test(t)&&!driving&&!rental&&/補助.{0,10}(?:買|購)/.test(t))return null;
 const explicit=pick||(personal?(rental?'r':'t'):hasOrg&&(donation||transfer.test(t)||books.test(t))?'g':driving?'t':rental?'r':null);
 const mode=explicit||p.mode||null;
 const changed=!pick&&!!p.mode&&!!explicit&&explicit!==p.mode;
 const yes=/法院登記|已(?:經)?(?:完成|辦理|辦)?(?:社團)?法人登記|社團法人/.test(t);
 const no=/不是社團法人|不是法人|只有(?:縣府)?立案|只立案|沒(?:有)?辦(?:法院)?(?:社團)?法人登記|未(?:辦|完成).{0,5}法人登記/.test(raw);
 const keep=(r,k)=>!!(r.test(t)||!changed&&p[k]);
 return {mode,rental:rental||!changed&&p.rental,driving,reg:no?'no':yes?'yes':!changed?p.reg:null,
   gift:keep(gift,'gift'),motorbike:keep(/機車|摩托/,'motorbike'),inspection:keep(/(?:[5-9]|\d\d|五|六|七|八|九|十)[年歲]|車齡|舊車|臨檢|驗車/,'inspection'),
   inUse:keep(/被借|借(?:人|去|給)|第三人|先用|先騎|舊牌|仍在使用|代團體|先登個人|名字可否代|個人.{0,6}名義|理事長.{0,8}個人/,'inUse'),
   restrict:keep(/限定用途|限制用途|限用途|指定用途|口頭限|送餐|指定.*用/,'restrict'),
   tax:keep(/抵稅|扣稅|扣除|報稅|節稅/,'tax'),
   grant:!/(?:不問|沒有|不涉及|無).{0,6}(?:政府|縣府)?補助/.test(raw)&&keep(/補助|核銷|核定的經費/,'grant')};
}
// Frozen #230: a plate, an association sticker, and a vehicle-title change are different things.
const plateRef=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const plateLabels={'plate':'借用／換掛正式車牌','mark':'只貼協會名稱或標誌','owner':'把車輛過戶給協會'};
function plateRoute(q,prior){
 const t=norm(q);
 if(!t||t.length>320||/合作社|商業公會|工業會|工會|公會|車禍|理賠|油錢|捐贈|贈送|受贈|捐物|抵稅|扣稅|罰單申訴|檢舉|考駕照|報牌照稅/.test(t))return null;
 const pick=t.match(/^協會車輛牌子確認:(plate|mark|owner)$/)?.[1];
 const follow=!!prior?.plateQuestion&&/^(?:更正|不是|我是說|是指|只是|只想|那|如果)/.test(t);
 if(pick&&!prior?.plateQuestion)return null;
 if(!pick&&!follow&&(!org.test(t)||!/(?:車|機車|車上|車身)/.test(t)))return null;
 const markPattern=/(?:會名(?!義)|協會名稱|識別牌|貼紙|標誌|會徽|logo)/i;
 const mark=markPattern.test(t)&&!/(?:不是|不要|不問|並非|不是要)(?:貼|掛|放)?(?:協會)?(?:貼紙|標誌|logo|會名)/i.test(t);
 const pp=t.replace(/(?:不是|不問|不換|不動|不用|不借|並非)(?:汽車|正式|真的|原本的)?(?:車牌|牌照|號牌|掛牌)/g,'');
 const actualPlate=/(?:借掛|換掛|借用|共用|借|拿|換|掛).{0,12}(?:車牌|牌照|號牌)|(?:車牌|牌照|號牌).{0,12}(?:借掛|換掛|掛到|掛上|借用|借給|交換|互換|共用|共享)/.test(pp);
 const owner=/(?:過戶|車籍).{0,10}(?:協會|團體|名下)|(?:改登記|改名義|車主換成|登記到|登記在).{0,8}(?:協會|團體)|(?:協會|團體).{0,6}(?:名義|名下).{0,8}(?:過戶|登記)/.test(t);
 const ambiguous=/掛.{0,14}(?:牌子|牌吧|協會牌)|(?:牌子|協會牌).{0,8}(?:掛|上路)/.test(t);
 if(!pick&&!(actualPlate||mark||ambiguous||follow&&owner))return null;
 const mode=pick||(owner&&!actualPlate?'owner':mark&&!actualPlate?'mark':actualPlate&&!mark?'plate':'ask');
 const plate=['如果是監理機關核發的車牌：不能借掛或換掛','每輛車使用該車依法領用的號牌，不能拿協會另一輛車的號牌掛在理事長私人車上。即使協會同意，也不能使用他車牌照。'];
 const markStep=['如果只是協會名稱或標誌：標誌不是車牌','先確認協會是否授權使用名稱或標誌。不遮蔽、不黏在正式號牌上，也不把私人車對外說成協會所有。若要做特殊廣告、改裝或專用車標示，先向公路監理所站確認適用規定。'];
 const ownerStep=['如果是改成協會名下：辦車籍過戶','不是自行換牌。先由有權代表備妥團體正式證明和財稅機關編配的統一編號，並向公路監理所站核對此車的過戶資格、行照及保險文件；不能只用理事長同意或一張標誌代替登記。'];
 const neutral=mode==='ask';const lead=neutral?'如果是正式車牌，不能掛他車的；如果只是協會貼紙，和車籍是兩件事。您說的是換掛正式車牌、只貼協會標誌，還是要辦過戶？':mode==='plate'?'不可以把協會另一輛車的正式車牌借掛在私人車上。':mode==='mark'?'如果只是貼協會名稱或標誌，先取得協會授權；貼標誌不會變更車主，也不能遮住正式號牌。':'要把車登記在協會名下，請按程序辦理過戶，不是換掛協會另一輛車的號牌。';
 return {direct:true,category:'協會車輛｜號牌、標誌與過戶',title:neutral?'「掛協會的牌子」先分清車牌、標誌或車籍':mode==='plate'?'不能借掛另一輛車的正式車牌':mode==='mark'?'協會標誌不等於正式車牌或車籍':'車輛登記在協會名下，請辦理監理過戶',summary:lead,
  steps:neutral?[plate,markStep,ownerStep]:mode==='plate'?[plate]:mode==='mark'?[markStep]:[ownerStep],
  refs:[...(neutral||mode==='plate'?[plateRef('道路交通管理處罰條例第12條','K0040012',12)]:[]),...(neutral||mode==='mark'?[plateRef('道路交通安全規則第11條','K0040013',11)]:[]),...(neutral||mode==='owner'?[plateRef('道路交通安全規則第16條','K0040013',16)]:[]),motor],
  vehicleRegistryContext:{plateQuestion:true},questionState:{focus:neutral?'clarify':'compound'},...(neutral?{choiceHeading:'您指的是哪一種？',choices:Object.entries(plateLabels).map(([key,label])=>({label,question:'協會車輛牌子確認:'+key}))}:{})};
}
function route(q,prior){
 const plate=plateRoute(q,prior);if(plate)return plate;
 const s=parse(q,prior);if(!s)return null;
 const steps=[],refs=[registry];
 const add=(h,b)=>steps.push([h,b]);
 const out=(title,summary,choices)=>({direct:true,category:'車輛過戶與團體財產',title,summary,steps,refs,vehicleRegistryContext:s,questionState:{focus:choices?'clarify':'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(choices?{choiceHeading:'您問的是哪一種情況？',choices}:{})});
 if(s.mode==='t'||s.mode==='r'){
  refs.push(motor,...(!s.driving?[roads]:[]));
  return out(s.driving?'個人機車考照請洽公路監理機關':'個人車籍或租車行照請洽車主及監理所站',s.driving?'機車駕照不是人民團體櫃檯的業務。請至交通部公路局監理服務網或就近監理所站確認考照報名、體檢及應備資料。':s.mode==='r'?'承租人或實際騎乘者不一定是登記車主。先看租賃契約並請車行或登記車主確認能否辦理；換發行照、更名和移轉所有權並不相同，由公路監理所站確認。這不是協會改名或捐贈。':'個人車籍更名、換行照與過戶請分別向公路監理所站查核，不是修改協會章程。');
 }
 if(!s.mode){
  refs.push(motor);
  return out('先分清個人車籍、租用或協會受贈','如果只是更改車籍資料，先找公路監理所站，不是協會改名。若有團體受贈，再分開確認財產與捐物證明。',Object.values(roles).map(v=>({label:v,question:'確認車輛問題:'+v})));
 }
 // Separate purchase/registration from donation, and new plates from used-vehicle title transfer.
 if(!s.gift&&!s.tax&&!s.grant&&(s.reg||/(?:買車|買汽車|買機車|購車|購買.{0,5}(?:汽車|機車|車輛)|新車領牌)/.test(norm(q)))){
  refs.push(people,motor);
  add('先確認團體登記資格與代表文件','道路交通安全規則第16條規定，團體名義登記要備團體正式證明文件及財稅機關編配的統一編號。'+(s.reg==='no'?'人民團體法第11條的立案與法院法人登記是兩件事；只經縣府立案，請洽監理站確認哪些立案及代表文件可以採認，不能說一律不准或保證可登記。':s.reg==='yes'?'已辦法院法人登記，也請洽監理站核對登記證明、團體統編及代表資格。':'如果不確定有沒有法院法人登記，請洽監理站確認可採認的團體證明及代表資格。'));
  add('新車領牌，已領牌中古車辦過戶','先確認是新車初次登記領牌，還是把已有車籍的車過戶給協會，再依該車種向監理站核對應備文件。理事長依法代表團體送件，不等於把車登到理事長個人名下。');
  return out('以協會名義登記車輛，先確認文件與車況','先用團體正式證明及統一編號向監理站確認資格；初次領牌和中古車過戶不要混在一起。');
 }
 refs.push(roads,finance,people,moi);
 add('過戶找監理所站，團體名義和代表代辦是兩件事','道路交通安全規則第16條對以團體名義辦理登記，要求團體正式證明文件及財稅機關編配的統一編號。'+(s.reg==='no'?'只在縣府立案而未辦法人登記，請洽監理站確認哪些立案及代表文件可以採認；不能說一律不准或保證可登記。':s.reg==='yes'?'已辦法院登記，先讓監理所站核對登記證明、團體統編與代表資格，不代表所有車都能直接移轉。':'若不清楚有無法院登記，可備正式立案與代表證明詢問；車籍和土地登記不同。')+'理事長可依規定持權限文件代表團體送件，不要以理事長的私人名義取代團體車主。');
 add('先核對車籍、保險和臨時檢驗','備行照、過戶登記書、雙方證明及印章、強制汽車責任保險證明等；團體的證件及可否委託以監理所站查核為準。'+(s.motorbike?'公路局說明，機車出廠5年以上辦過戶須臨時檢驗合格。':'如為機車，公路局說明出廠5年以上過戶須臨時檢驗合格；汽車不要照套這個年數。')+'辦機車過戶前先把強制險改到新車主名義或依法移轉權益，證明的剩餘效期須至少30日；舊保單還有效不表示已符合。檢查有無欠費、查封或其他限制。');
 if(s.inUse||s.gift)add('還有人在用、牌照未核對，先別當作協會的車上路','查登記車主有無權處理、是否仍外借或有契約限制；保留書面贈與、交付及確認現況的紀錄。不要因拿到鑰匙、已有保險或只是由理事長代辦，就認定能上路或由誰負事故責任。須確定保險、車籍、權限與使用安全；事故責任依實際行為、契約、保險與法律另判。');
 add('受贈後按實際取得認列，不把借用物當自有','社會團體財務處理辦法第4、5、12條：有憑據且確定屬團體的財物，登記在財產登記簿並列年度財產目錄；備贈與、交付、車籍和可核對的價值依據。不確定或只是借用，先列待查／保管，不能僅因在協會手上就認成自有。'+(s.restrict?'約定送餐或其他指定用途要留書面、列入財產資料並依約使用；不要擅轉成個人使用。':''));
 if(s.gift||s.tax)add('捐物證明可開，能否扣稅由國稅局判斷','確實受贈時，以團體全名開捐物收據，寫品名、數量、日期及實際受領資料，依規定用章留存根（第8條及內政部說明）。不任意估價、開現金收據或保證能扣除。抵稅、實物價值及證明由所在地國稅局依實案認定。');
 if(s.grant){refs.push(county);add('修理費或保險費能否用補助，另看核定','受贈和過戶不自動讓維修、檢驗、保險或運送成為核定支出。先送原補助單位核對項目、期限、用途及有無變更同意，不用另案補助或個人收據自行抵扣。');}
 return out(s.tax?'協會受贈車輛：監理過戶、列帳，扣稅洽國稅局':'協會受贈或登記車輛：監理過戶與列帳分開','公路監理所站處理車籍；協會自己依實際受贈與取得資料列財產並開捐物證明。沒有核對過戶資格前，別先用理事長私人名義登記。');
}
const fuelFinance={title:'社會團體財務處理辦法第5、11、17、19、21、22條：核准、憑證、交通與查核',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097'};
const fuelCounty={title:'屏東縣政府對民間團體補助經費作業要點第3、5、8、10點',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=2'};
const fuelPrivacy={title:'個人資料保護法第5、19、20條：必要範圍及利用',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'};
function fuel(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換個(?:新)?問題|換新問題|新問題|換題|另問|換一題)/.test(raw);
 const t=raw.replace(/^(?:換個(?:新)?問題|換新問題|新問題|換題|另問|換一題)[,。:;!?]*/,'');
 if(!t||t.length>360)return null;
 const burning=/(?:汽車|車輛|車子|機車|廂型車|加油).{0,20}(?:已(?:經)?起火|正在起火|現在起火|起火|火燒|著火|燃燒)|火燒車/.test(t)&&!/(?:如果|假設|演練|預防|昨天|火已滅|已撲滅|已滅火|已經撲滅|沒有起火|沒有著火|沒起火|未起火|並未起火|不會起火|是否起火|會不會起火|不是.{0,6}起火)/.test(t);
 if(burning)return {direct:true,category:'安全｜車輛起火',title:'車輛已起火：先撤離，再打119',summary:'先讓所有人離開車輛和濃煙，到安全處立即打119。不要回車內拿東西，也不要靠近車輛處理漏油。',steps:[['到安全位置等消防人員','如果正在行駛，能安全停車時靠邊停、熄火並迅速撤離；已停車就先遠離，不要再發動。告訴119確切地點、是否漏油、有人受困或受傷，按接線員指示行動。']],refs:[{title:'高雄市政府消防局：車輛冒煙或起火的撤離與報案',source:'https://fdkc.kcg.gov.tw/News_Content.aspx?n=EF5454228AD21A21&s=F682E218D33AE77C&sms=6BCA88A6633BE86E'},{title:'消防署：119、112',source:'https://www.nfa.gov.tw/cht/?code=list&ids=66'}],questionState:{focus:'cross-vehicle-fire-immediate'}};
 if(/合作社|社員|工會|公會|消防|火災|漏油|漏汽油|起火|事故|車禍|傷者|酒駕|贈送|捐車|過戶|監理站|員工薪資|理賠/.test(t))return null;
 const follow=!reset&&!!prior&&/^(?:那|如果|所以|更正|補充|還有|是|車是|只有|這張|用|要問)/.test(t)&&
  /油錢|油費|加油|保養|收據|憑證|車牌|私人行程|自籌|補助|團體的車|私人車|協會的車/.test(t);
 const selector=t.match(/^協會用車確認:(private|association)$/)?.[1];
 const org=/協會|社會團體|社區發展協會/.test(t);
 const money=/報|核銷|支出|費用|付|出錢|自籌|補助|憑證|報帳|退費|領|可以|能不能/.test(t);
 if(!(selector&&!reset&&prior||follow||org&&money&&/油錢|油資|油費|加油|燃料費|(?:公務車|協會.{0,4}車|名下的車).{0,13}保養/.test(t)))return null;
 const mine=/私人車|個人車|自用車|自己的車|名下的私人車|租自己/.test(t)&&!/(?:不是|並非|沒有用).{0,12}私人車/.test(t);
 const ours=/協會(?:名下|所有|的車|自有|公務車)|團體(?:名下|自有|的車)|社團公務車/.test(t)&&!/(?:不是|並非).{0,5}(?:協會名下|團體名下|協會的車)/.test(t);
 const owner=selector||(ours&&!mine?'association':mine&&!ours?'private':(follow?prior.owner:null));
 const self=/自籌|協會(?:自己的錢|自有經費)|不是補助款/.test(t);
 const subsidized=/補助|核定(?:案|函)|公部門款/.test(t)&&!/(?:不拿|不是|沒有|不用).{0,3}補助/.test(t);
 const grant=self&&!subsidized?'self':subsidized?'grant':(follow||selector)?prior.grant:null;
 const expose=/群組|公開|公布|貼.{0,3}(?:明細|車牌)|貼出|車牌/.test(t);
 const suspected=/疑似|看起來|可疑|私人行程|私用|假報|不實/.test(t)&&!/只有公務|全部是公務/.test(t);
 const summary=expose?'不要先把車牌、行程和原始明細貼在群組，也不要未核實就要求退款。先把必要證據交有權人員查。':owner==='association'?'車在協會名下，也不是每筆油錢或保養都可報。先查這筆用車目的、預算與實際憑證，補助款另核核定項目。':owner==='private'?'不是拿一張加油發票就能報。要能說明是哪趟協會公務、准用的經費及算法；私人或無法核對的部分先不要請款。':'私人加油不能直接拿協會款支出。若是辦協會業務，先分車主、行程和經費來源，再查這筆可否報。';
 const steps=[];
 if(expose||suspected)steps.push(['保留證據，先讓有權查核的人核對','把發票、車輛使用日期、用途及申請項目按權限交監事會或有權窗口，核對是否公務、有無重複或超額及如何補正。依法可閱覽的資料按必要範圍提供；會員查帳不等於把可識別個人、住址、車牌、行程或原始憑證傳給全體。已經付款者先查清實際金額及程序，不先宣布違規。']);
 steps.push(['看這筆是交通費，還是私人車固定開銷',owner==='association'?'協會車的公務油資和例行保養是不同項目；做行程或派車紀錄，憑實際發票、保養明細與章程／預算核支。私人用車的部分不列公務。車已是協會名下，也不代表可將購車、保養和某場交通費混報。':'理監事無給；依財務處理辦法第19條，因執行職務需要，團體得按交通工具憑票證酌發交通費。先查章程、預算、核准與合法報支方式；留事由、日期、地點路線及可核實的計算依據。沒有里程紀錄時先補其他可查事證，不自己補造一份或僅憑任一張油單，也不要把全年油費、私人行程或固定津貼直接算成團體支出。']);
 if(grant==='grant'||!grant)steps.push(['若用補助，另外查原核定函','查原補助的活動、日期、交通費列法、油資或保養有無獲准及可接受憑證。適用屏東縣通案時，列有部分相關活動的交通費，不代表油錢、保養或購車都准；超出計畫、不是必要支出或上限不明時，先問原補助單位，不用自籌款的核准直接當補助核可。']);
 steps.push(['申請、付款與查核分開','由團體依章程與核准權限，由財務核實用途、憑證並留下核簽；領款者不要自己批准自己的款。監事會依第22條查核，不等於每一筆先交監事批准；補助核銷另依原核定單位要求。']);
 const choices=!owner&&!selector&&!expose&&!suspected?[{label:'理事長或個人的車',question:'協會用車確認:private'},{label:'協會名下的車',question:'協會用車確認:association'}]:null;
 return {direct:true,category:'協會財務｜車輛、油資與查核',title:expose?'加油支出有疑問：先查核，不公開原明細':'加油可否報帳，先看車主、用途及經費',summary,steps,refs:[fuelFinance,...(grant!=='self'?[fuelCounty]:[]),...(expose||suspected?[fuelPrivacy]:[])],questionState:{focus:'cross-association-fuel-cost'},fuelContext:{owner,grant},...(choices?{choiceHeading:'這次是哪一種車？',choices}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route,fuel};
else {root.verifiedVehicleGiftAndRegistry=route;root.verifiedAssociationVehicleFuel=fuel;}
})(typeof window==='object'?window:globalThis);
