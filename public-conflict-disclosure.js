(function(root){
'use strict';
const refs=[
 {title:'公職人員利益衝突迴避法第2、3、5、6、10、14條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0070008'},
 {title:'法務部廉政署｜事前揭露與事後公開表',source:'https://www.aac.moj.gov.tw/6398/6548/6598/6602/625859/'},
 {title:'法務部廉政署｜少額例外與年度加總',source:'https://www.aac.moj.gov.tw/6398/6548/6598/6600/1284980/post'}
];
const labels={grant:'政府補助的關係人揭露',tender:'政府採購或公告交易',private:'只有協會內部會費或私人往來'};
const caseLabels={grant:'協會向機關申請補助',direct:'公所直接向商家買',internal:'協會用補助款向商家買'};
const caseRefs=[...refs,
 {title:'廉政署：鄉民代表、協會及獨資商號的少額計算',source:'https://www.aac.moj.gov.tw/6398/6548/6598/6600/887523/post'},
 {title:'廉政署：公開公平補助的判斷',source:'https://www.aac.moj.gov.tw/6398/6548/6598/6600/979621/'},
 {title:'公職人員利益衝突迴避法施行細則：揭露與公開內容',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0070009'},
 {title:'政府採購法第4、14條：受補助採購、規避適用',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030057'},
 {title:'屏東縣教育處：115年度公告及事前揭露表例',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'}];
const roleStep=['先確認哪個職務和哪一筆關係','鄉民代表是法定列管的民意代表；協會的理事長若同時是該代表，協會屬他的關係人。配偶亦是關係人，配偶擔任負責人的商號要另外看。一般縣府員工或僅稱主管，不當然屬第2條，應核實職務與是否依法代理。另確認實際接受申請或交易的是該人服務或監督的機關；自己的鄉民代表會監督本鄉公所是廉政署已有的案例。'];
const grantStep=['申請本鄉公所補助，查今年公告，不用去年公告代替','向服務或受監督機關申請，原則受第14條限制，先由原機關政風及補助承辦確認例外。符合依法公開公平方式者，申請文件應據實附公職人員及關係人身分關係揭露表；私人通知不能代替依法的公開條件。其他法定身分、經核定的公益例外及少額例外各有條件，不能因不接觸案子就推定都能申請。'];
const directStep=['機關直接跟商號買，是機關那筆交易','先由機關採購與政風核對採購的相對人、有無監督關係、公告程序或其他第14條例外。適用第1項但書第1至3款的事前揭露，應隨申請或投標文件處理，不能等付款後才補。'];
const internalStep=['協會拿補助款發包，不等於縣府直接買','先看實際簽約方、核定項目及憑證要求。一般法人或團體接受補助辦採購，補助占採購金額半數以上且補助金額達公告金額，才依政府採購法第4條適用並受補助機關監督；有特殊採購類型另查規定。協會理事親屬交易不是一律套公職利衝表；仍要按章程、原核定條件向有權審查的人說明關係，建議利益當事人不評選，留合法報價與會議紀錄。未確認是否准支前不要核銷。'];
const limits=['金額按真實交易，不按發票張數','第14條少額例外每筆新臺幣1萬元，同一年度同一補助或交易對象合計不逾10萬元，仍須核對同一機關及實際當事人，不拆同一案規避。廉政署函按協會、獨資商號是不同對象分算的案例，不等於同一相對人可以用兩張發票分開。適用政府採購法時，不得意圖規避適用而拆分公告金額以上的採購。'];
const publicStep=['迴避、揭露、事後公開是三件事','知有利益衝突時，依法立即自行迴避並書面通知法定機關；民代不參與相關議案審議及表決，也不能以不簽名代替。第14條第2項適用時，由申請方事前揭露、成立後由機關按法定欄位主動公開，不是協會自行上傳身分證或原始名冊。法定身分補助與少額例外的揭露規則另核。'];
function localCase(t,p){
 const pick=t.match(/^櫃檯利衝確認:(grant|direct|internal)$/)?.[1];
 if(pick&&p?.flow!=='local')return null;
 const reset=/^(?:換一題|換個問題|換題|新題|另問)/.test(t);
 const rep=/鄉民代表|鎮民代表|市民代表|縣議員|縣議會議員|鄉代/.test(t)&&!/不是(?:鄉民代表|鎮民代表)/.test(t);
 const gov=/公所|縣府|機關/.test(t);
 const grant=/補助|公開徵件/.test(t);
 const buy=/採購|租器材|租音響|租商號|租設備|跟.{0,22}(?:買|租)|發包|商號.{0,10}(?:收|器材)|發票/.test(t);
 const party=/理事|監事|配偶|太太|親屬|哥哥|姊姊|關係人/.test(t);
 const direct=/(?:公所|縣府|機關)(?:自己|直接|要自己).{0,25}(?:跟|買|採購|發包)|(?:由)?(?:鄉|鎮|市)?公所.{0,10}(?:跟|向).{0,24}(?:買|租)/.test(t);
 const internal=/協會.{0,18}(?:買|租|拿到.{0,10}補助|用.{0,8}補助)|補助.{0,18}(?:器材|租音響|發票)/.test(t);
 const want=/先.{0,4}選|給選項|能不能選|不確定|不知道|還不知道/.test(t);
 const index=want&&/(?:公所|機關).{0,8}(?:買|發包|採購)/.test(t)&&/協會.{0,8}(?:買|租|採購)/.test(t);
 if(reset||!pick&&!(index||rep&&gov&&party&&(grant||buy)||gov&&grant&&buy&&party&&/租音響|租器材|拆.{0,4}發票|一定是政府採購/.test(t)))return null;
 const k=pick||(index?'index':rep&&grant&&buy?'combined':direct?'direct':grant&&buy&&internal?'internal':'grant');
 const title={index:'先分申請補助、公所買，或協會用補助款買',combined:'鄉民代表關係人：補助、機關採購及協會採購分開',grant:'公所補助：先確認關係人及今年的公開公平程序',direct:'公所直接向商號採購：先找機關採購和政風',internal:'協會用補助款向商家買：先核核定項目與採購條件'}[k];
 const summary={index:'先確認哪一方簽約和給付；公職職稱不明時可照這三路選，再核實職務及監督關係。',combined:'把協會向公所申請、商號和公所交易、以及協會向商號租器材各列一筆。先拿今年公告、核定項目和簽約方給原機關查；沒有釐清，不先簽約或核銷。',grant:rep?'鄉民代表兼社區協會理事長，協會就是他的關係人。向本鄉公所申請不能只看去年徵件，今年先確認例外及揭露表。':'先查實際申請機關、是否為關係人及當年度公告，不能以口頭通知取代。',direct:'這是公所跟店家的交易，不是協會向理事親友採購。先確認有無第14條例外及應否事前揭露。',internal:'不是只因錢來自縣府就一律用政府採購程序。先看誰簽、補助比例和金額、核定用途，以及親屬關係怎麼處理。'}[k];
 const steps=k==='index'?[roleStep]:k==='combined'?[roleStep,grantStep,directStep,internalStep,limits,publicStep]:k==='direct'?[directStep,roleStep,limits,publicStep]:k==='internal'?[internalStep,limits,roleStep,publicStep]:[roleStep,grantStep,limits,publicStep];
 return {direct:true,category:'協會補助與採購｜公職利益衝突',title,summary,steps,refs:caseRefs,questionState:{focus:'public-conflict-disclosure'},publicConflictContext:{kind:k,flow:'local'},...(k==='index'?{choiceHeading:'現在要先看哪一筆？',choices:Object.entries(caseLabels).map(([id,label])=>({label,question:'櫃檯利衝確認:'+id}))}:{})};
}
function route(q,p){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>750)return null;
 const local=localCase(t,p);if(local)return local;
 const pick=t.match(/^櫃檯利衝確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const grant=/補助|公開徵件/.test(t), tender=/採購|投標|招標|標租|標售/.test(t), internal=/會費|私人贊助|內部|向會員收費/.test(t);
 const official=/公職|公務員|公所人員|公所主管|機關.{0,12}(?:首長|主管)|縣府.{0,12}(?:主管|評審)|官員|政風|列管|我.{0,10}(?:服務|監督).{0,8}機關/.test(t);
 const relation=/配偶|親屬|親等|關係人|姊姊|姐姐|兄弟|親戚|家屬|本團體監事/.test(t);
 const explicit=/利衝|利益衝突|關係人.{0,12}揭露|揭露.{0,12}關係人/.test(t);
 const officialProcess=/迴避|揭露|評審|評分|經手|簽核|政風|監督機關|少額|公告/.test(t);
 const none=/沒有(?:任何)?政府(?:補助|採購)|非政府(?:補助|採購)|只(?:是|有).{0,18}(?:內部|會員).{0,8}會費|不涉及政府.{0,8}(?:補助|採購)/.test(t);
 const choice=/能.{0,9}選|讓我選|我還不知道是|不確定要選/.test(t);
 const follows=p&&/^(?:更正|補充|那|所以|其實|剛才)/.test(t)&&/(?:揭露|迴避|政風|利衝|少額|政務|公開徵件|申請時要填)/.test(t);
 if(!pick&&!follows&&!(explicit&&(grant||tender||official||internal||relation))&&!(officialProcess&&relation&&(official||grant||tender))&&!(choice&&grant&&tender&&internal))return null;
 const ambiguous=/還不知道|不確定|不知道.{0,8}要/.test(t);
 const k=pick||(choice&&grant&&tender&&ambiguous?'index':none&&internal?'private':choice&&grant&&tender?'index':grant&&tender?'both':grant?'grant':tender?'tender':follows&&p?.kind&&!['index','private'].includes(p.kind)?p.kind:'index');
 const title={grant:'政府補助：公職迴避與關係人揭露要分開',tender:'政府採購：先核對可交易例外，再填身分揭露',both:'政府補助、採購和協會內部費用，要各自判斷',private:'只有協會內部收會費，不是向機關申請補助或投標',index:'先分政府補助、政府採購，或只是協會內部收費'}[k];
 const summary={grant:'自己不簽核、不經手，也不會自動免除協會的揭露。先分對方是否為法律列管公職人員、協會是否是關係人，以及案件是否向他服務或監督的機關申請。',tender:'先確認這是否為公職人員服務或監督機關的交易、申請方是否為關係人，以及是否屬法定允許的公告程序。不要把「有公開消息」直接當作核准交易。',both:'先把政府補助與公告採購分案核對；個人迴避不能代替團體事前揭露，也不因此讓所有交易合法。純會員會費、私人贊助或印刷委託，要看實際相對人和補助條件，不混算。',private:'如果確實只有協會依章程向會員收費，沒有與該主管服務或監督的機關發生補助或交易，不用把這筆內部會費當成第14條的申請／投標揭露。',index:'三種程序不同。已涉及服務或監督機關、可能的關係人或評分，先保留資料並由原機關政風和業務承辦核對，不要先填成「沒有關係」。'}[k];
 const steps=[];
 if(['grant','tender','both'].includes(k)){
  steps.push(['先查職務和關係，不以頭銜猜測','第2條只列特定公職人員及依法代理期間的人，不是所有公務員或所有主管。配偶、共同生活家屬、二親等內親屬及其擔任負責人、理監事等相類職務的非營利法人、非法人團體或公司，可能是關係人；政府指派等例外另核對。']);
  steps.push(['公職人員知道有利益衝突，立即書面迴避','即使不簽字，仍參與評分、推薦或個案決定可能是在執行職務。適用第6、10條時應書面通知法定機關，停止參與該職務，由代理人接手。這與協會是否能申請、誰應揭露，是三件事。']);
  if(k!=='tender')steps.push(['公開徵件不等於一定可申請','同一服務或監督機關的補助原則上有禁止，先核對第14條但書。依法令公開公平的關係人補助、法定身分補助及經核定符合公共利益例外等，適用條件不同，由原核定機關確認。']);
  if(k!=='grant')steps.push(['公告採購和私人委託別混在一起','檢查該交易是否依法經公告或符合其他例外。協會自己向廠商採購與機關直接採購不同；另看補助條件、實際交易相對人，以及有無其他採購或關係人規則。']);
  steps.push(['符合應揭露情形：申請或投標時填，成立後由機關公開','第14條第2項的義務原則適用第1至3款例外，基於法定身分依法申請的補助除外。應在申請或投標文件據實填身分關係，成立後由機關主動公開；不要假定事後補表等於已履行。若考慮少額例外，先核對單筆與同一機關同一對象的年度累計，不把它當通用免填。']);
 }
 if(k==='private')steps.push(['內部會費照內部章程辦','會費的標準、決議與核備仍看人民團體法、團體章程及原主管機關程序。若同時申請政府補助、投標、或使用補助款委託關係人，應就那一筆另向政風與承辦核對，不把所有款項當同一案。']);
 return {direct:true,category:'協會補助與採購｜公職利益衝突',title,summary,steps,refs,questionState:{focus:'public-conflict-disclosure'},publicConflictContext:{kind:k},...(!pick&&k==='index'?{choiceHeading:'請選目前的交易或收費情況',choices:Object.entries(labels).map(([id,label])=>({label,question:'櫃檯利衝確認:'+id}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedPublicConflictDisclosure=route;
})(typeof window==='object'?window:globalThis);
