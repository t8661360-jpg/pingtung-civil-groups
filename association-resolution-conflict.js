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
const ownInterest=/(?:會員|主席|理事長|理事|監事|他|本人).{0,14}(?:自己的(?:公司|場地|房子)|自己場地|本人.{0,6}(?:租|收)|自己收|會拿租金)|(?:跟|向|租).{0,10}(?:會員本人|自己|他的公司)|利益迴避|自身利害|利害關係|收租的會員/;
const business=/租場地|租約|租賃|租金|租房|簽約|簽契約|簽名|報價|同一人.{0,9}(?:代表|代簽)|雙方代理|兩邊都簽/;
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
if(typeof module!=='undefined'&&module.exports)module.exports={route};else root.verifiedAssociationResolutionConflict=route;
})(typeof window!=='undefined'?window:globalThis);
