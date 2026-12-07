(function(root){
'use strict';
const civil=(n,title)=>({title:'民法第'+n+'條：'+title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno='+n});
const vote=civil(52,'總會表決及利益迴避'), relief=civil(56,'總會決議的撤銷與無效'), signing=civil(106,'自己代理與雙方代理'), lease=civil(422,'不動產租期逾一年');
const supervision={title:'人民團體法第58條：主管機關監督',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=58'};
const evidence={title:'民事訴訟法第368條：保全證據',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0010001&flno=368'};
const election={title:'人民團體選舉罷免辦法第7條：委託出席及投票',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=7'};
const config={direct:true,category:'協會｜租約迴避與大會決議',questionState:{focus:'cross-association-resolution-conflict'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
const statusOptions={corp:'已到法院登記為社團法人',local:'只有主管機關立案，未做法人登記',unknown:'不確定有沒有法人登記'};
const reset=/^(?:換(?:個|一個)?(?:新)?(?:題目|問題)|換一題|另問|新題|另外問)/;
const cross=/合作社|商業(?:同業)?公會|工業(?:同業)?公會|職業公會|財團法人|基金會|管委會|區分所有權人會議|股東會/;
const electionTopic=/改選|補選|罷免|候選|選舉|參選|選票/;
const issue=/(?:會議|大會|決議|召集|表決|臨時提案|臨時動議)/;
const complaint=/撤銷(?!立案|許可|登記)|程序違法|決議方法|內容違法|當場.{0,8}(?:異議|反對)|事後.{0,8}(?:異議|反對)|沒.{0,8}(?:異議|反對)|三個月.{0,10}(?:告|期限|撤)|保全資料/;
const ownInterest=/(?:會員|主席|理事長|理事|監事|他|本人).{0,14}(?:自己的(?:公司|場地|房子|房屋|店面|土地|辦公室)|自己場地|本人.{0,6}(?:租|收)|自己收|會拿租金)|(?:跟|向|租).{0,10}(?:會員本人|自己(?!的?(?:名字|名義|名稱|個人名義))|他的公司)|利益迴避|自身利害|利害關係|收租的會員/;
const business=/租場地|租約|租賃|租金|租房|租給(?:協會|本會|會裡)|簽約|簽契約|簽名|報價|同一人.{0,9}(?:代表|代簽)|雙方代理|兩邊都簽/;
const voteWords=/投票|表決|代投|委託|迴避|決議|簽約|簽名/;
function route(q,prev){
 const s=String(q||'').normalize('NFKC').trim().replace(/\s+/g,'');
 const tag=/[;；]櫃檯決議法人:(corp|local|unknown)$/.exec(s);
 const t=tag?s.slice(0,tag.index):s;
 if(!t||t.length>700||cross.test(t))return null;
 const continuation=!!(prev&&!reset.test(t)&&/^(?:如果|那|剛才|剛剛|其實|更正|補充|所以|散會|我在場)/.test(t)&&
    (electionTopic.test(t)||complaint.test(t)||ownInterest.test(t)||/登記|立案|縣府|租約|簽約/.test(t)));
 const society=/協會|社團法人|社會團體/.test(t)||continuation;
 const wrongVote=electionTopic.test(t)&&/(?:不是|並非|不是在)(?:理監事|理事|監事|任何)?(?:選舉|改選)/.test(t);
 const electionOnly=electionTopic.test(t)&&!wrongVote;
 const conflict=ownInterest.test(t)&&(business.test(t)||/利益迴避|自身利害|利害關係/.test(t))&&voteWords.test(t);
 const challenge=issue.test(t)&&complaint.test(t)&&(!electionOnly||business.test(t))||continuation&&prev.type==='challenge'&&complaint.test(t)&&!electionOnly;
 if(!society||!(conflict||challenge||continuation&&electionOnly&&prev.type==='conflict'))return null;
 const explicitlyLocal=/(?:不是|並非|尚未|還沒|未辦|沒有|未)(?:已|經|有|到法院|法院|辦理|辦)?(?:登記(?:成|為)?社團法人|法人登記|社團法人|登記為法人)|(?:只|僅)(?:有|在|向|經過)?(?:縣府|縣政府|主管機關|社會處).{0,5}立案/;
 const explicitlyCorp=/(?:已(?:經)?|有|完成)(?:到法院|於法院|法院)?(?:辦理|辦)?(?:登記(?:成|為)?社團法人|社團法人登記|法人登記)|已登記的社團法人|登記成立的社團法人/;
 const status=tag?.[1]||(explicitlyLocal.test(t)?'local':explicitlyCorp.test(t)?'corp':continuation?prev.status:'unknown');
 const type=challenge?'challenge':'conflict';
 const base={...config,resolutionConflictContext:{status,type}};
 if(continuation&&electionOnly&&!conflict&&!challenge){
  return {...base,title:'租約表決迴避，不等於不能選理事',summary:'租約的利益迴避是針對那一個議案，不會因此一併取消本人在另一個改選議案的選舉權、被選舉資格或委託效力。',steps:[
   ['分開看改選','先核對本人在這次改選的會員資格及選舉規定；委託書是否涵蓋這次會議及選舉、受託人是否合格、一人是否只接受一人委託，也要另外查。不能因為前一案要迴避，就認定這張委託書一定有效或一定無效。']
  ],refs:[vote,election]};
 }
 const corpVote=['這一案不能自己投，也不能替他人投','已登記社團法人的會員大會，會員有自身利害關係且有損害社團利益之虞時，依民法第52條，該議案不得加入表決，也不得代理他人行使表決權。本人收租是需要揭露的直接利害；要查租金、比較報價及交易條件，不是說收租當然違法。'];
 const safeVote=['揭露利害並先避開表決','把對方身分、租金及其他報價交給沒有利害關係的人比較，先不要由有利害者就這個議案投票或代投。把揭露、迴避、出席、票數與如何決議記明，保留報價、租約及付款憑證給監事查核。僅主管機關立案不是法院法人登記，不直接判定適用社團法人總會條文；查章程、會議類型及授權。'];
 const signer=['決議與代表簽約分開查','先對照章程、核定預算與決議，確認哪個機關可決定，請沒有利害關係且有權的人代表協會簽。若簽署者又是交易相對人，或同時代理對方，民法第106條原則上須有相關本人的許諾（專為履行債務除外）；不是在會上口頭說一下就有權代兩方簽。已簽約的效力另查，不從表決瑕疵直接判定。'];
 const asksLeaseLength=/(?:[二三四五六七八九十2-9]|一年以上)年(?:租|租約|期)?|租期|書面(?:租|簽)/.test(t);
 const contractLength=['不動產租期超過一年要另訂書面','若這筆是三年不動產租約，別只口頭說三年；民法第422條下，未以字據訂立視為不定期限。書面租約不能取代內部授權或迴避。'];
 const save=['現在先留資料，不等縣府回覆','保存合法取得的會議通知、原議程、議事錄、出席與代理記載、決議、報價和租約，不要拿走原件或公開個資。證據恐滅失或日後難以使用，可依民事訴訟法第368條詢問向法院聲請保全，由法院判斷。'];
 const askNow=['如果還在開會，當場提出','說明你反對的是召集程序、臨時提案或表決方法哪一點，請主席記入議事錄及票數。臨時提案不一律無效，須查議案性質、章程、通知及實際表決。'];
 const oversight=['縣府查核不是法院救濟','可把具體違反法令或章程的事證交原主管機關查核；主管機關依人民團體法第58條得依法處理，不保證一定撤銷。向縣府反映不等於向法院起訴，不要等回覆才確認法院時限。'];
 const late=/(?:沒(?:有)?|未(?:曾)?|未在.{0,6})(?:當場|在會議中|.{0,5})?(?:表示)?(?:異議|反對)|(?:散會|會後).{0,8}(?:才|只|傳|提)/.test(t);
 const main=challenge?(status==='corp'?
  {title:'大會決議有爭議：先分程序與內容，不套選舉異議',summary:late?'若你已出席，且沒有當場就召集或表決方法表示異議，不能只因還在三個月內就主張可依第56條第1項撤銷；散會後才傳訊息，不等同當場異議。':'依法登記的社團法人，租約議案不是改選。若爭的是大會召集或表決方法，記住當場異議及決議後三個月；若爭的是決議內容本身，法律效果不同。',steps:[
   askNow,['程序或表決方法違反法令、章程','民法第56條第1項：會員可在決議後三個月內請求法院撤銷；但出席而未當場表示異議的會員，不得依這一項請求撤銷。'],
   ['決議內容本身違反法令、章程','民法第56條第2項規定無效，不直接套用前述三個月或當場異議要求；是否真屬內容違法、能主張什麼和已簽租約有何影響，宜及早由法律專業核對。'],
   ...(conflict?[corpVote,signer]:[]),save,oversight],refs:[relief,...(conflict?[vote,signing]:[]),evidence,supervision]}:
  {title:'大會決議有爭議：先保留異議，再確認法人登記及救濟',summary:status==='local'?'只有縣府立案與法院登記為法人不同。不能只憑立案證書，就套用民法第56條的三個月與當場異議規則判定個案，也不要改套選舉異議期限。':'租約或一般大會議案的異議，不宜用選舉期限。可以先保留異議與文件；是否適用社團法人總會規則先查法院法人登記。',steps:[askNow,...(conflict?[safeVote,signer]:[]),save,oversight],refs:[relief,...(conflict?[signing]:[]),evidence,supervision]}):
  {title:'協會跟會員或理事長租場地：公開利害，表決與簽約分開',summary:status==='corp'?'先把租金利益說清楚。對該議案有自身利害，且有損害社團利益之虞的會員，自己不能投票，也不能替別人投。':'不是口頭說明後就能照常代投和簽約。先揭露交易關係、交無利害關係者審查並確認章程與簽署授權。',steps:[...(status==='corp'?[corpVote,['把過程記下來','記載報價、討論、迴避情況、票數與決議，留資料供監事查核。']]:[safeVote]),signer,...(asksLeaseLength?[contractLength]:[])],refs:[...(status!=='local'?[vote]:[]),signing,...(asksLeaseLength?[lease]:[])]};
 return {...base,...main,...(status==='unknown'&&!tag?{choiceHeading:'協會有到法院辦法人登記嗎？',choices:Object.entries(statusOptions).map(([key,label])=>({label,question:t+'；櫃檯決議法人:'+key}))}:{})};
}
function corporateVotePriority(q){
 const s=String(q??'').normalize('NFKC').trim().replace(/\s+/g,'');
 if(!s||s.length>390)return null;
 const t=s.replace(/(?:不是|並非)(?:在問)?(?:理事會|監事會|法院開庭)(?=[,。;、]|也|$|而是)/g,'');
 if(cross.test(t)||/工會|未完成.{0,6}登記|(?:沒有|尚未|未|沒|未辦)法院法人登記|只有.{0,6}立案|民事法庭|開庭通知|法定代理人|訴訟代理人/.test(t))return null;
 const corporate=/已登記的社團法人|法院.{0,3}(?:法人)?登記的?(?:協會|社團法人)|(?:有|已|已辦|完成).{0,4}法院法人登記|已(?:辦|完成)法人登記(?:的|之)?(?:協會|社團法人|會員大會)|法院法人登記的?(?:會員(?:代表)?大會|總會|協會|社團法人)|社團法人.{0,7}法院登記/.test(t);
 if(!corporate||!/會員(?:代表)?大會|總會|大家要投票|這一票是決定/.test(t)||/理事會|監事會/.test(t))return null;
 if(!/自己.{0,5}投|能.{0,4}投|可.{0,3}投|提票|表決|代票|代投|委託|迴避|不給他投|不讓他投/.test(t))return null;
 const justOpinion=/(?:只是|只有|單純).{0,10}(?:反對|立場不同|意見不同|不同意)/.test(t)&&!/(?:不是|不只是|並非)(?:單純|只).{0,4}(?:意見不同|反對|立場不同)/.test(t);
 const excluded=/沒有(?:任何)?(?:交易(?:或)?|其他個人|直接|個人|自身)?(?:利益|利害)|沒有交易|不是借他錢|不涉及(?:本人|他的公司|自身)|沒有要給他(?:錢|交易)/.test(t);
 const memberContract=/(?:某位?|某個|其中一(?:個|位)|個別|一(?:個|位))?會員(?:本人)?(?:的(?:自家)?公司|自己(?:的|開的)公司)[^，。；?!,;]{0,9}(?:要接|想接|承接|承包|得標|接下|承攬)(?:本會|協會|我們|這次|付費|活動|案子|這個案|訂單)|(?:把|讓|由)[^，。；?!,;]{0,11}(?:案子|活動|採購|工作)[^，。；?!,;]{0,8}(?:給|交)[^，。；?!,;]{0,10}會員(?:的公司|自己(?:開)?的公司)/;
 const transaction=memberContract.test(t)||/(?:借(?:款|錢|.{0,5}的錢)給|給).{0,16}(?:會員本人|社員本人|某會員|其中一(?:個|位)會員|會員的自家公司|會員自己的公司|某會員的自家公司)|(?:承包|發包|交由|租).{0,20}(?:會員.{0,10}自己的公司|會員本人|會員.{0,5}自家公司)|(?:本人|會員).{0,7}(?:直接交易利益|自身利害)|(?:自身利害|直接交易利益|他(?:自家|本人)的公司|會員.{0,6}自家公司.{0,8}(?:承接|承包|接下|承攬))/.test(t);
 const factual=t.split(/[，。；?!,;]+/).filter(c=>!/(?:如果|假如|要是|若|假設|沒法證明|無法證明|不確定|不知道|不能確定|不會多花|沒有不利)/.test(c)).join('。');
 const harm=/可能.{0,7}(?:損害|傷害|多付|受損|吃虧|不利|拿不回)|有.{0,7}(?:損害|受損|不利).{0,5}(?:之虞|風險)|協會.{0,5}(?:可能|恐怕).{0,6}(?:多付|受損|吃虧)|對會裡的錢可能不利|可能對協會不利|會裡可能受損|(?:會裡|協會|本會|會內).{0,7}(?:可能|恐怕|會)?多(?:花|付).{0,4}(?:錢|費用)|可能.{0,5}(?:害|讓|使)(?:會裡|協會|本會|會內).{0,6}(?:多花|多付|吃虧|付更多)|比(?:其他|正常|外面|市價).{0,5}(?:更貴|貴很多|還貴)/.test(factual);
 if(justOpinion&&excluded){
  return {...config,category:'社團法人｜總會表決',title:'立場不同，不是剝奪表決權的理由',summary:'不能只因他反對提案或理事長，就不讓他投票。民法第52條的迴避，要同時有會員自身利害關係與損害社團利益之虞。',steps:[['只看該議案的具體利害','依會員資格及該案的事實判斷。若沒有個人利害，不因立場不同排除；其餘議案的資格另按規定核對。']],refs:[vote]};
 }
 if(!transaction||excluded)return null;
 const steps=[['把事實和投票分開記','記錄這位會員在本案的交易利害、可能損害協會的原因、是否迴避、實際有無自行投票或受委託代投，以及會議實際出席、有效票數與決議。只在有權查閱範圍留存必要資料。'],
 ['股權、借款或承包是否可辦是另一題','即使完成表決迴避，也不表示這筆交易已合法或完成授權。另核章程、實際契約、代表權和適用規定；不以全體都同意為由省略第52條的迴避。']];
 if(/分母|原本.{0,6}出席|出席人數|算在.{0,6}(?:人數|票數)|多少票/.test(t))steps.push(['不要把到場紀錄當成這一案的有效表決','同一人的到場紀錄照實保留；若依法須迴避，才不能在該案本人投票或替他人投票。按本案的議案類型、法定門檻、章程和有效出席、委託重新核對票數；只給在場總數，無法直接認定本案幾票通過，也不能自己改寫原出席名冊。']);
 if(harm&&/(?:無法|沒法|不能).{0,6}證明|尚未確定|不確定|還不清楚/.test(t))steps.push(['如果目前沒有足夠事實判斷損害之虞','先把關係、報價與風險揭露並請無利害關係者核對；如果事實仍不清楚，先保留疑義，不直接宣告這位會員當然有權或無權投票。']);
 if(!harm)steps.unshift(['還要核對一件事','這筆交易因會員自身利害，是否有損害協會的可能？例如條件明顯不利或協會有收不回的風險。先揭露並核對，不只因會員有交易就宣告他一律不能投。']);
 return {...config,category:'社團法人｜總會表決',title:'會員在這一案有直接利害：先查是否必須迴避',summary:harm?'依題意有自身利害，也有損害協會利益之虞。依民法第52條，該會員就這一案不能自己投，也不能代理其他會員投。':'須同時有自身利害及損害社團利益之虞，才依民法第52條不得就本案自行投票或代投。',steps,refs:[vote]};
}
// Handle waiver of a member's own debt, not litigation or corporate registration.
function corporateMemberDebtVote(q){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>283||cross.test(t)||/工會|董事會|理事會|監事會|開庭|訴訟|法院救濟|起訴|解散|選舉|罷免|不確定.{0,11}(?:法人|登記)|(?:尚未|沒有|並未|還沒|不是).{0,5}(?:法院登記|法人登記|社團法人)|(?:只有|僅有).{0,8}立案/.test(t))return null;
 const known=/(?:已(?:經)?)?(?:在|向)?法院(?:已)?登記(?:過)?(?:的|成|為)?社團法人|法院(?:的)?(?:社團)?法人登記.{0,7}(?:協會|法人)|已(?:完成|辦妥).{0,5}法院(?:社團)?法人登記/.test(t);
 if(!known||/(?:假如|假設|如果|倘若|是否|尚待確認)(?:我們|本會)?(?:是|已|在)?法院(?:已)?登記/.test(t)||!/表決|投票|舉手|想投|能.{0,2}投|可以.{0,4}投|贊成票|代投/.test(t))return null;
 const general=/所有(?:社員|會員)|全體(?:社員|會員)/.test(t)&&/同一(?:收費)?標準|同樣(?:的)?(?:標準|金額)/.test(t)&&/會費/.test(t)&&/沒有.{0,7}(?:利害衝突|個人利害)/.test(t);
 if(general&&!/另外問|另一案|同時還問/.test(t))return {...config,category:'社團法人｜總會表決',title:'不因全體同一會費標準就禁止投票',summary:'依你說的，這是全體同一標準，沒有其他個人利害衝突。不能只因此禁止某會員整場投票；他的會員資格以及會費案本身的法定程序要分開核對。',steps:[['迴避按個別議案判斷','民法第52條是會員對某議案有自身利害，且有損害社團利益之虞時，才不得就該案自行或受託表決。']],refs:[vote]};
 const scope=t.replace(/(?:並非|不是|不問)(?:只|要)?(?:免掉|免除|免收).{0,20}(?:欠款|債務|欠.{0,6}款)/g,'');
 if(!/(?:免掉|免除|免還|不必還|不用還|不用繳|不用還款)/.test(scope)||!/欠款|欠(?:協會|社團|會).{0,5}(?:錢|款)|(?:自己|本人|社員|會員).{0,5}(?:欠的)?債(?:務)?/.test(scope)||!/自己|本人|讓他|他的/.test(scope))return null;
 const actualRisk=scope.split(/[，,。；;?!？！、]+/).filter(part=>!/(?:如果|假如|假設|還不確定|不清楚|不確定|會不會|有沒有|會否|有無|無法確定).{0,8}(?:損害|社團|協會|少收)/.test(part)).join('。');
 const risk=/(?:且|會|可能|恐怕).{0,9}損害.{0,5}(?:協會|社團)(?:利益)?|(?:協會|社團).{0,8}有損害之虞|(?:協會|社團).{0,8}(?:會|可能)?少收錢|恐害到(?:協會|社團)/.test(actualRisk.replace(/(?:無|沒有|不會|不致|不至於|不一定有|沒法證明有).{0,8}(?:損害|少收).{0,8}(?:之虞|風險|錢)?/g,''));
 const meeting=/會員(?:代表)?大會|總會|會員的大會|(?:會員|社員)欠[^,。;.]{1,13}[,，]大會/.test(scope);
 const summary=(meeting?'':'如果你指的是社團法人會員大會，')+(risk?'免除自己的欠款屬個人利害，而且照你描述有損害協會利益之虞。這位會員就這一案不能自己投票，也不能受託替別人投票。':'免除會員自己的欠款，該會員有個人利害。若有損害社團利益之虞，這一案本人與代理表決都不得行使；請先揭露並由無利害關係的人核對影響。');
 const steps=[['針對這一案，不等於禁止整場出席','把本人到場、利害揭露、這一案的迴避與有效票分開照實記錄；不把這張贊成票算入應迴避者的該案表決，也不擴大剝奪其他議案的權利。'],['是否能免債及由誰辦，另核授權','表決迴避不等於免債一定合法。先看章程、會議權限、債務文件及實際決議；這題不僅憑表決資格認定免債生效。']];
 return {...config,category:'社團法人｜總會表決',title:'免除會員本人欠款的表決迴避',summary,steps,refs:[vote]};
}

function corporateLeaseVote(q,previous){
 const t=String(q??'').normalize('NFKC').trim().replace(/\s+/g,'');
 const prior=previous?.scope==='corp-lease-vote';
 if(!t||t.length>360||cross.test(t)||reset.test(t)||/工會|理事會|監事會|簽(?:約|契約)|代表.{0,7}簽|起訴|撤銷|列入人數|分母|出席人數|作成決議的票數|選舉|改選|罷免/.test(t))return null;
 if(/(?:不是|尚未|還沒|沒有|未辦理|未辦|僅立案)[^，,。；;]{0,8}(?:法院(?:法人)?登記|(?:登記為)?社團法人)|(?:只|僅).{0,6}縣府立案/.test(t))return null;
 const corp=/法院(?:辦理|辦)?(?:法人)?登記(?:的)?(?:社團法人|協會)|(?:有|已|去).{0,6}法院(?:辦理|辦)?法人登記|(?:已|經)法院登記/.test(t);
 const follow=prior&&/^(?:更正|只改|只更正|補充)/.test(t);
 if(!(corp||follow)||!/租約|租他的|租用|租場地|店面|房東/.test(t)||!/投票|投.{0,6}(?:自己|一票|兩票|他人|別人)|代投|委託(?:的)?票|表決|能投|他.{0,4}能投/.test(t))return null;
 const knownReplacement=/(?:改(?:為|成|向|表決向)|真正(?:是|由)|這次是).{0,11}(?:無關|無利害|獨立|不相關)的?第三人/.test(t)&&/(?:沒有|無|不具).{0,8}(?:利害|損害.{0,4}(?:社團|協會))/.test(t);
 const statement={...config,category:'社團法人｜租約表決迴避',resolutionConflictContext:{scope:'corp-lease-vote',status:'corp',type:'conflict'},refs:[vote]};
 const eligible='若他仍具社員表決資格，且章程沒有另行限制，可以投自己的一票；接受合規書面委託時至多代一位社員。';
 if(knownReplacement){
   return {...statement,title:'改成無利害關係的第三人，不因職稱排除表決',summary:'在你更正的情況下，他對本案沒有自身利害，不必只因是理事長而迴避。'+eligible,steps:[['只改這一案','照實確認新租約對方與是否另有利害，按本案資格與有效委託記錄。']]};
 }
 const direct=/(?:理事長|會長).{0,13}(?:本人|個人|當房東|是房東|自己)|(?:向|跟|和|與)(?:理事長|會長).{0,9}(?:本人|自家|自己的|租他的)|(?:房東|出租人).{0,5}(?:是|為)(?:理事長|會長)/.test(t);
 const detrimental=!/(?:如果|假設|不確定|不知道|會不會|是否會)[^，,。；;]{0,10}(?:損害|吃虧|受損)/.test(t)&&/(?:損害.{0,5}(?:協會|社團)(?:利益)?|(?:社團|協會).{0,8}(?:吃虧|受損)|(?:對|使)(?:協會|社團).{0,8}(?:不利|吃虧)|損害.{0,6}之虞)/.test(t)&&!/(?:沒有|不會|無|不致).{0,8}(?:損害|吃虧|受損)/.test(t);
 if(!direct||!detrimental)return null;
 const paired=/(?:另一|另一個|第二|另一是|另有).{0,15}會費|會費案.{0,14}(?:另一|沒有.{0,5}利益)/.test(t)
   && /(?:沒(?:有)?|無)(?:任何)?(?:個別|個人|特殊|另外的|自身)(?:利害|利益|關係)/.test(t);
 if(/另一|另有|第二案/.test(t)&&!paired)return null;
 return {...statement,title:'對租約有自身利害且有損害之虞，本人和代投都要迴避',
 summary:'理事長以個人身分當房東，且按題意有損害協會利益之虞。這個租約案不能投自己的一票，也不能代理別的社員投票，即使拿到合規書面委託也一樣。'+(paired?'另一個沒有個別利害的普通會費案不因此一併排除。'+eligible:''),
 steps:[['只針對該案迴避','照實記載利害揭露、迴避及有效票，不因本案迴避就刪除會員資格或剝奪其他議案表決。租約另核會議權限及簽署授權。']]};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route,corporateVotePriority,corporateMemberDebtVote,corporateLeaseVote};else {root.verifiedCorporateLeaseVote=corporateLeaseVote;root.verifiedAssociationResolutionConflict=route;root.verifiedCorporateVotePriority=corporateVotePriority;root.verifiedCorporateMemberDebtVote=corporateMemberDebtVote;}
})(typeof window!=='undefined'?window:globalThis);
