(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const law=(title,pcode,n)=>ref(title+'第'+n+'條','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+n);
const g=n=>law('政府採購法','A0030057',n), r=n=>law('政府採購法施行細則','A0030058',n);
const pcc=ref('工程會：政府採購法公告金額（150萬元）','https://www.pcc.gov.tw/content/cp.aspx?lang=1&n=7C2882A8AA7EB4B0');
const county=ref('屏東縣政府對民間團體補助經費作業要點（縣府公告附件）','https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910');
const finance=ref('工程會：政府財務協助、貸款／融資保證與採購法','https://www.pcc.gov.tw/content/index?eid=14175&ltype=N&nn=C61062639C0CD29F&sms=21EF9CF82726C1BB');
const art=ref('法人或團體接受機關補助辦理藝文採購監督管理辦法','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=H0170154');
const base={direct:true,questionState:{focus:'compound',domain:'grant-procurement-threshold'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
function money(q,pattern){
 const m=pattern.exec(q);
 if(!m)return null;
 const n=Number(m[1].replaceAll(',',''))*(m[2]==='萬'?1:m[2]==='千'?0.1:m[2]==='億'?10000:0.0001);
 return Number.isFinite(n)&&n>0?n:null;
}
const amount='([0-9]+(?:,[0-9]{3})*(?:\\.[0-9]+)?)(萬|千|億|元)';
const parse=(x)=>money(x,new RegExp(amount));
const provider='縣政府|縣府|中央(?:機關)?|公所|文化處|教育處|(?:另(?:一|個|家)?|第[二三四])?(?:公部門|政府機關)|政府|[甲乙丙丁]機關';
function subsidy(q){
 const re=new RegExp('('+provider+')(?:那|分別|的)?(?:再|也|另|均|實際)?(?:補助|補|核給|獎助|出資|出)?[為是:約]*'+amount,'g');
 const amounts=new Map();
 for(const m of q.matchAll(re)){
  const after=q.slice(m.index+m[0].length).split(/[，,。；;？?]/)[0];
  if(/(?:只補|只用於|另補|不用在).{0,20}(?:講師|其他|另一|不同)|非同一採購|不是同一採購|不同採購|另件|另一案/.test(after)&&!/全用於這批|同一採購的補助/.test(after))continue;
  const v=parse(m[0]);if(v!==null)amounts.set(m[1].replace('縣政府','縣府').replace('中央機關','中央'),v);
 }
 return [...amounts.values()];
}
function correction(s,initial,total){
 if(!s||!/(?:沒(?:有)?|不再|不是|只是|改由|其實|換成|改成|是由|是民間|是私人|是企業|重新算)/.test(s))return null;
 const replacement=/(?:民間|私人|企業|自籌|基金會)/.test(s)&&!/(?:不是|並非)(?:民間|私人|企業)/.test(s);
 if(!replacement&&!/(?:更正|改成|更改)/.test(s))return null;
 const local=money(s,new RegExp('(?:只剩|只有|只用|僅有|更正後|改成|改為)(?:縣府|縣政府|中央|政府(?:機關)?|公部門|機關)(?:共|合計|補助|補|出)*[為是:約]*'+amount))
   ??money(s,new RegExp('(?:政府|機關|公部門)(?:補助|補)?(?:只剩|只有|僅有|改成|改為)[為是:約]*'+amount));
 if(local!==null&&local<=total)return local;
 if(replacement&&initial===null)return null;
 const removed=money(s,new RegExp('(?:那筆|那|原先|原來|原本|第[二三四]筆|中央(?:機關)?(?:那筆|那)?|政府(?:補助)?(?:的|那筆|那)?|公所(?:那筆|那)?|另一筆|把)'+amount))
   ??money(s,new RegExp(amount+'(?:元)?(?:的)?(?:改成|改為|是|其實是|不是政府|不算政府)'));
 return replacement&&initial!==null&&removed!==null&&removed<=initial?initial-removed:null;
}
function route(input,prior){
 const raw=String(input??'').trim(),q=raw.normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>600||/公益勸募許可|行車|買股票|證券|信用合作社/.test(q))return null;
 const selected=/性質確認:([^。；]+)/.exec(q)?.[1]??'';
 const txt=q.replace(/；性質確認:[^。；]+。?/g,'');
 const asksFollow=!!prior&&follow(raw);
 const context=asksFollow&&!(/合作社/.test(q)&&!prior.coop||/一般(?:社會)?協會/.test(q)&&prior.coop||/另一(?:筆|案)|別項/.test(q)&&!/那(?:筆|項).{0,12}(?:補助|贊助)/.test(q))?prior:null;
 const scope=/協會|社區|民間團體|社團|公益團體|藝文團體|受補助團體|合作社|補充:[^。]{0,30}採購/.test(q);
 const authority=/縣府|縣政府|公所|中央|國家|機關|公部門|教育處|文化處|政府/.test(q);
 const funded=/補助|獎助|機關.{0,12}(?:捐助|出錢)|縣府補|中央補|機關.{0,8}(?:合計|共|總共|再)補|發包|代辦採購/.test(q);
 const procurement=/採購|招標|[0-9]+萬(?:元)?設備|買.{0,10}(?:設備|器材|東西)|設備.{0,8}(?:預算|費|價|採購)|比價|報價|器材.{0,8}講師|拆.{0,4}發票|買屋/.test(q);
 const focused=/門檻|單看總額|(?:兩|二|2)筆.{0,5}(?:算|相加)|放在一起算|50%|適用|採購法|招標|監督|公告金額|達.{0,4}半數|過半|比價|核定函|發包|代辦採購|幾家|能不能買|先買|購買|預算|設備.{0,6}費/.test(q);
 const unknownSource=/兩(?:家|邊|筆|個)補助/.test(q)&&/只知道|還不知道|不確定/.test(q);
 const numericExample=/政府採購法.{0,5}[4四]條/.test(q)&&/補助[0-9,.]+(?:萬|元)/.test(q)&&/採購[0-9,.]+(?:萬|元)/.test(q)&&!/機關自行|機關自己|公所自行|縣府自行/.test(q);
 const privateGrant=/非政府補助|不是政府補助|完全自籌|(?:只有|只向|僅向|僅由|全由|純屬|全部是).{0,15}(?:私人|民間|企業).{0,14}(?:贊助|捐助|基金會|出資)|沒有任何(?:政府|公部門|機關)(?:款|補助)/.test(txt)&&!/(?:如果|假如|要是).{0,24}(?:非|不是|私人|民間|企業)/.test(txt)&&!context;
 const financialAid=/(?:政府|縣府|公部門|機關).{0,20}(?:保證|擔保|財務協助|承諾|保貸)|(?:融資|貸款)保證/.test(txt.replace(/(?:沒有|並無|從未有)(?:任何)?(?:政府|公部門|機關)(?:提供)?(?:財務協助|保證|融資保證|擔保)/g,''));
 if(!context&&((!scope&&!numericExample)||(!authority&&!unknownSource&&!privateGrant&&!financialAid)||(!funded&&!privateGrant&&!financialAid)||!procurement||!focused))return null;
 if(/發票.{0,16}(?:都想用|兩邊.{0,4}全額|各.{0,3}全額)|重複核銷/.test(q)&&!/採購法|招標|公告金額|半數/.test(q))return null;

 const clarified=/補充:.*(?:全用於這批|同一採購補助|機關買服務|委託代辦採購)/.test(q);
 const unclear=!selected&&!clarified&&/可能.{0,35}(?:也可能|還是|或).{0,15}(?:自辦|發包|代辦|買服務|補助)|不知道補到哪|只知道.{0,8}(?:活動總額|計畫總額)|不確定.{0,14}(?:核定|補助還是|哪一筆)/.test(q);
 const modes=q.replace(/不是(?:機關)?委託(?:代辦)?採購|不是代辦採購|不(?:是|屬)發包/g,'').replace(/補充:[^；]{0,16}不是同一採購/g,'');
 const serve=selected==='機關買服務'||(!selected&&!unclear&&/機關買服務|發包.{0,12}(?:提供|請|承作)|政府委託.{0,7}(?:辦課|教課|上課|執行服務)/.test(modes)&&!/補助.{0,14}自辦/.test(modes));
 const delegate=selected==='委託代辦採購'||(!selected&&!unclear&&/(?:縣府|機關|政府).{0,8}委託.{0,8}(?:代辦|代為)採購/.test(modes));
 const arts=/藝文採購|藝文團體.{0,70}(?:演出|展演|創作)|補助.{0,55}(?:受託|舞團|劇團|團隊).{0,14}演出/.test(modes)&&!/不是藝文|非屬藝文/.test(q);
 const divided=/拆.{0,7}(?:發票|單|批)|分(?:開|成|兩|二|2).{0,6}(?:發票|張單)|安裝.{0,6}第二張單|(?:兩|二|2)批交貨|分批|同規格.{0,9}器材|化整為零|能先拆開/.test(q);
 const u='(萬|千|億|元)';
 const n='([0-9][0-9,.]*)';
 const hypot=txt.match(/(?:如果|假如|要是|假設)(?:後來|後續|那)?(?=[^。？！?]{0,45}(?:民間|私人|企業|換成|改由|不是政府))/);
 const core=hypot?txt.slice(0,hypot.index):txt;
 const alternative=hypot?txt.slice(hypot.index):'';
 const t0=money(core,new RegExp('(?:採購計畫總價|採購(?:的)?(?:總價|金額|預算|總額)|同一採購總價|設備採購|採購|器材報價|設備報價|報價)[為是:約值]*'+amount))
  ??money(core,new RegExp('(?:採購|設備|器材|標案|標的|報價)[^，,。；;？?]{0,16}(?:總共|總計|金額為|共|合計|預算(?:是|為)?|要花|花費|價值)[為是:約]*'+amount));
 const batch=/同一批|同批|同一筆採購|同一包/.test(core)&&/器材|設備|採購/.test(core)&&!/活動總(?:額|預算)|整場活動/.test(core);
 const t=t0??(batch?money(core,new RegExp('預算[為是:約]*'+amount)):null)??context?.total??null;
 const portions=subsidy(core);
 const group=money(core,new RegExp('(?:[0-9一二三四兩]個?(?:政府)?機關|(?:政府|機關|公部門))(?:(?:一)?共|合計|總共|共計|一起|總計)(?:補助|補|出資|出)?[為是:約]*'+amount))
   ??(!portions.length?money(core,new RegExp('(?:政府|機關)(?:補助|補)[為是:約]*'+amount)):null);
 const separate=/不是同一採購|非同一採購|不同(?:個|項)?採購|只補不同場次|分別補(?:給|助)?不同/.test(core);
 const generic=money(core,new RegExp('(?:同一採購補助|這筆補助|補助金額|政府補助|補助總額|補助)[為是:約]*'+amount));
 const ambiguousMoney=/活動總(?:額|預算)|整場活動|整案補助|不清楚.{0,12}(?:補|哪案)|不知道.{0,12}(?:補到|哪筆)|(?:採購|買).{0,5}(?:有|分)[二兩2三3](?:筆|項)|只看總額/.test(core)&&!/不是領整個活動/.test(core)&&!/只補不同場次|全用於這批|同一採購補助/.test(core);
 const initial=group??(portions.length?portions.reduce((x,y)=>x+y,0):!separate?generic:null);
 const privateCorrection=/(?:更正|改口|原先算錯|那不是|其實).{0,45}(?:民間|私人|贊助|企業)/.test(core)&&!hypot;
 const recalculated=context?correction(core,context.funding,t):null;
 const duplicateFunding=/中央.{0,19}(?:經|透過|轉撥|轉給|委由).{0,12}(?:縣府|縣政府)|(?:同一筆錢|重複算|同一來源).{0,16}(?:補助|縣府|中央)/.test(core);
 const planNotAllocated=/活動|計畫|整案/.test(core)&&/(?:活動|這場|整案|整個計畫)(?:預算|總(?:額|共|計))|(?:機關.{0,14}合計補.{0,14})活動/.test(core)&&!/(?:同一|這一|該)筆?採購|(?:全|都)(?:用|補)於|專款/.test(core);
 const uncertainNumber=/[0-9](?:億|千萬|萬|千)(?:[0-9一二三四五六七八九]+)(?:千|萬|百|元)|(?:約|大概|近乎|不到|將近|超過|至少|最多)[0-9]+(?:[.,][0-9]+)*(?:萬|元|億)|[0-9](?:萬|億|元)[上下左右多]/.test(core);
 const perItemUnknown=ambiguousMoney||planNotAllocated||duplicateFunding||uncertainNumber;
 const f=recalculated??(privateCorrection?null:initial);
 const artsOrAid=financialAid&&!serve&&!delegate;
 const know=t!==null&&f!==null&&t>=f&&!perItemUnknown&&!unclear&&!artsOrAid;
 const eligible=know&&f>=150&&f*2>=t;
 const alternativeFunding=know&&alternative?correction(alternative,f,t):null;
 const altEligible=alternativeFunding!==null&&alternativeFunding>=150&&alternativeFunding*2>=t;
 const knownShort=know?(f<t/2?'沒達本採購金額半數': '達半數')+'，'+(f>=150?'補助本身達150萬元':'補助本身未達150萬元'):'';
 const show=x=>String(Math.round(x*100)/100);
 const coop=/合作社/.test(core)&&!/不是合作社/.test(core)||context?.coop;
 const refs=[g(4),r(2),r(3),pcc,...(!coop?[county]:[])],steps=[];
 if(serve||delegate)refs.push(g(serve?3:5));
 if(arts)refs.push(art);
 if(serve||delegate)steps.push(['先看縣府是買服務，還是請協會代辦採購',serve?'縣府如果是花錢向協會購買長照授課等服務，原則由縣府依法辦自己的勞務採購（第3條），協會是服務提供者；不能拿補助是否過半來決定縣府的採購程序。':'機關若委託協會替它辦採購，依第5條等規定辦理並受委託機關監督，和協會受補助自辦、或機關向協會買服務不同。']);
 if(artsOrAid){refs.push(finance);steps.push(['政府提供融資保證時，不可當純民間款','依工程會說明，政府用保證、承諾或其他方式協助取得採購資金時，須查實際政府經費或財務責任及用於本採購的金額；不要直接排除、也不要一律把全筆貸款當補助。向出資、保證及主管機關確認文件及金額。']);}
 if(!serve&&!delegate&&(!privateGrant||artsOrAid)){
  steps.push(['一般受補助自辦：兩個門檻要同時達到','按政府採購法第4條第1項，看用在「這一筆採購」的機關補助是否至少占該採購金額半數，且該補助金額本身至少150萬元。剛好半數或剛好150萬元均含在內；不能拿整個活動總預算、發票張數或非該採購的補助作分母或分子。'+(know?' 若核定與實際使用確是所列金額：補助'+show(f)+'萬元 ÷ 採購'+show(t)+'萬元＝'+show(100*f/t)+'%，'+knownShort+'。':' 現有資料不足時先核對該採購的預算、標的與核定用途，不認定已達或未達。')]);
  steps.push(['中央、縣府兩邊有錢，不必然都加','只有共同補助同一筆採購才加總；另場講師費或其他標的的款不併算。達到第4條門檻時，受補助者應通知各補助機關，由各機關共同或指定代表機關監督；包括依法應監督的開標、比價、議價、決標與驗收。'+(separate&&know?' 依你補充，應只以該設備的'+show(f)+'萬元計算。':'')]);
  if(alternativeFunding!==null)steps.push(['改由民間提供那筆錢時，要另算一次','若該筆確實是民間款且沒有政府財務協助，政府補助改為'+show(alternativeFunding)+'萬元 ÷ 採購'+show(t)+'萬元＝'+show(100*alternativeFunding/t)+'%，'+(altEligible?'兩項門檻仍達到。':'兩項門檻沒有同時達到，不因第4條第1項適用。')+' 原本和更正後是假設不同的兩種情況，不混成同一個答案。']);
  if(duplicateFunding)steps.push(['同一筆政府款轉撥，先排除重算','請核中央與縣府核定文件及實際負擔，不能把同一筆經費轉撥前後各算一次。']);
  if(!eligible||unclear||alternativeFunding!==null&&!altEligible)steps.push(['沒觸發本條，也不等於可以直接採買','先看這一案的核定函、預算表、適用的補助作業規範與採購／比價條件；不要假定一定要找固定家數。'+(coop?'合作社是否適用特定補助要點，查這筆核定之受補助資格，不套協會條件。':'屏東縣政府對民間團體補助經費作業要點第4點第2款要求涉及採購時遵守相關規定，補助仍需按准予的項目及受理機關要求辦理。')]);
 }
 if(arts&&!serve&&!delegate)steps.push(['符合定義的補助藝文採購：走另一套監督','屬受補助藝文採購者，不適用第4條第1項的一般採購途徑。補助占半數且金額達公告額時，依藝文採購監督管理辦法受補助機關監督並依規範辦理，不能當成無監督。用契約載明採購與權利義務，按規定提供資料；不是所有藝文團體購買一般設備都屬藝文採購。']);
 if(divided){
  refs.push(g(14),r(6));
  steps.push(['同一採購不能靠拆發票規避','同一採購即使有多次交貨或多張發票，不能藉分批規避適用。確有必要分批時，按該採購各批預算總額計算，事先向補助／監督機關確認第14條應辦的核准及招標方式，而不是拆單後自行判斷不用招標。程序依案件適用的規則，不是每案只有一種方式。']);
 }
 if(!privateGrant||artsOrAid)steps.push(['先確認再簽約、下單或請款','先確認補助是政府機關或私人提供，再準備核定函、採購標的、完整預算和各機關補助用途，向該補助機關承辦確認。執行後按適用程序留存採購或比議價、契約、決標（如有）、驗收紀錄、付款證明、實際支用明細及原始憑證。'+(coop?'合作社另依適用財務規範及核定文件整理股金以外的採購支出、安裝、設備登帳與處分限制。':'屏東補助要點第8點另列核准文件、領款收據、實際支用明細及支用單據；多機關的補助項目和金額逐一列明，設備補助附納入團體財產證明。')+'各計畫仍按各自核定條件核銷，不拿同一筆支出兩邊各請全額。']);
 if(!serve&&!delegate&&/(?:已經|已|先).{0,9}(?:簽約|下單|決標|買了)|補辦招標/.test(core))steps.push(['已簽約時，先保全原始文件','把已簽的契約、付款、核定及當時流程留存，儘速請原補助／監督機關確認能否繼續履約、請款及如何處理，不倒填日期或補做假比價。是否可補正不能由本站保證。']);
 const isPrivate=privateGrant&&!artsOrAid;
 const needs=!serve&&!delegate&&!isPrivate&&!arts&&(unclear||!know);
 const kindKnown=!!selected||context?.kindKnown||know||/補助自辦|自辦採購|同一(?:筆|項|包|套)採購|各筆採購|採購.{0,5}(?:有|分)[二兩2三3](?:筆|項)|單看總額/.test(core);
 return {...base,category:arts?'補助｜藝文採購及監督':'補助｜同一採購、金額門檻及監督',title:isPrivate?'純私人贊助不直接觸發機關補助採購規則':serve?'政府向協會買服務，不是統一當補助自辦':delegate?'機關委託協會代辦採購與補助自辦不同':arts?'藝文採購適用特別的監督規則':'先看是不是同一筆採購，再核對半數及150萬元',
 summary:isPrivate?'沒有機關補助且非政府委託採購，不因私人贊助觸發第4條；仍按捐助契約和組織程序辦理。若另有政府保證、承諾或其他財務協助，不能沿用這個結論。':serve||delegate?'先認清案件是機關買服務、委託代辦採購或給團體補助；不同情況不能混著算。':arts?'先確認標的是否真的屬藝文採購。若屬之，在法定門檻下受補助機關依藝文採購規則監督，不套一般第4條第1項。':know?(eligible?'以所述情況，兩項門檻都達到，原則適用政府採購法並受補助機關監督。':'以所述情況，兩項門檻沒有同時達到，不因第4條第1項適用；核定函及補助條件仍要遵守。'):kindKnown?'不能只看整個活動或兩項採購合計；請分別核對該筆的採購金額與實際用在該筆的機關補助。':'先確認是補助自辦還是機關採購，以及該筆採購的預算和實際對應的補助，不拿整個活動金額直接算。',
 steps,refs:[...new Map(refs.map(r=>[r.title,r])).values()],needsProcFacts:needs,procFacts:!serve&&!delegate&&!isPrivate?{total:t,funding:know?f:null,coop,kindKnown,original:raw}:null,
 ...(needs&&!kindKnown?{choiceHeading:'這筆是補助自辦、機關買服務，還是請協會代辦採購？',choices:[
 {label:'補助自辦採購',question:raw+'；性質確認：補助自辦採購。'},
 {label:'機關買服務',question:raw+'；性質確認：機關買服務。'},
 {label:'委託代辦採購',question:raw+'；性質確認：委託代辦採購。'}
 ]}:{})};
}
function follow(q){const s=String(q??'').trim();return s.length<235&&!/另問|換(?:一|新|個)題|新問題/.test(s)&&/^(?:那|更正|補充|這批|這一筆|剛才|改成)/.test(s)&&/這批|同一(?:筆|套|項|包)?採購|同一包|設備採購|採購預算|縣府補|機關買服|代辦採購|政府補助|企業贊助|重新算|再補/.test(s)&&!/信用合作社|生存會員|開理事會|文化團體有幾/.test(s);}
if(typeof module!=='undefined'&&module.exports){module.exports={route,follow};return;}
root.verifiedGrantProcurementThreshold=route;
root.isGrantProcurementFactReply=follow;
})(typeof window!=='undefined'?window:globalThis);
