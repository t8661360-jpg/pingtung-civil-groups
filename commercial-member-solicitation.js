(function(root){
'use strict';
const url='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100';
const ref=n=>({title:'商業團體法第'+n+'條',source:url});
const label={chamber:'縣（市）商業會',guild:'商業同業公會'};
const org=/(?:縣|市)(?:（市）|\(市\))?商業會|商業同業公會|商業公會/g;
function route(q,last){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>450||/公開勸募|向不特定|向大眾|向外界|社會大眾|募款所得|勸募所得|一萬元|社會團體|一般協會|合作社|工業同業公會|職業工會|醫師公會/.test(t))return null;
 const hit=[...t.matchAll(org)], toKind=x=>/商業會$/.test(x)?'chamber':'guild';
 const prior=last?.scope==='member-solicitation'?last:null;
 const askFollow=prior&&/^(?:前半|後半|只更正|更正|不是發|補充|再問|同一)/.test(t)&&!/新問題|另問|換題/.test(t);
 const goal=/勸募|募捐|募集捐款|樂捐|募款|收捐款|開募|向.{0,10}會員募/.test(t);
 const inside=/自己.{0,7}會員|自家|所屬會員|公會的會員|公司會員|團體會員|直接入會|向.{0,9}會員|會員樂捐/.test(t);
 if(!(goal&&inside||askFollow&&/許可|勸募|募捐|募款|理事會通過/.test(t)))return null;
 const read=(s,kind,old={})=>{
  const aNo=/(?:還|尚|仍|也)?(?:沒有|沒|未)(?:正式)?(?:議決|決議|同意|通過)|(?:只有|只是|只經)理事會|大會.{0,7}沒有決議/.test(s);
  const aYes=/(?:會員代表大會|會員大會|大會)(?:也)?(?:已(?:經)?|有)(?:正式|依法)?(?:同意|通過|過|決議)|大會通過但|大會通過後/.test(s);
  const pNo=/(?:還|尚|仍)?(?:沒有|沒|未)(?:向縣府申請|申請許可|獲許可|獲得許可|有許可|許可|點頭)|還沒有許可|未獲.{0,7}許可/.test(s);
  const pYes=/(?:主管機關|許可條件).{0,9}(?:已(?:經)?(?:正式|有效)?許可|假設具備)|有效許可|已經獲得許可|已獲許可/.test(s);
  return {kind,assembly:aNo?false:aYes?true:old.assembly??null,permit:pNo?false:pYes?true:old.permit??null};
 };
 let cases=[];
 if(askFollow&&/前半|後半|只更正/.test(t)&&prior.cases.length){
   const old=/後半/.test(t)?prior.cases.at(-1):prior.cases[0]; cases=[read(t,old.kind,old)];
 }else if(hit.length){
  for(const [i,h] of hit.entries()){
   const k=toKind(h[0]),s=t.slice(h.index,hit[i+1]?.index??t.length);
   if(!cases.some(a=>a.kind===k)&&/大會|勸募|募捐|收捐款|募款|樂捐|許可|開募/.test(s))cases.push(read(s,k));
  }
 }else if(askFollow&&prior.cases.length===1)cases=[read(t,prior.cases[0].kind,prior.cases[0])];
 if(!cases.length){
  if(!goal||!inside||!/公會/.test(t)||!/會費|大會|許可|點頭/.test(t))return null;
  return {direct:true,category:'公會｜先確認適用團體法',title:'先確認公會類型，不把會費當募捐',summary:'如果是商業同業公會，向自己會員勸募不是收常年會費；即使大會已通過，沒有主管機關許可也不能先募。若是其他類型，請先確認公會種類再適用相關規定。',steps:[],refs:[ref(69)],questionState:{focus:'clarify'}};
 }
 const verdict=a=>{
  const meeting=a.kind==='chamber'?'會員代表大會':'會員大會';
  if(a.assembly===true&&a.permit===true)return '可以依有效許可的範圍和條件，只向自己的會員勸募；不等於可以對外公開勸募。';
  if(a.assembly===false&&a.permit===false)return '現在不能募，還缺'+meeting+'通過和主管機關許可；理事會不能代替大會。';
  if(a.permit===false&&a.assembly===true)return '大會已通過，但尚未獲主管機關許可，不能先向會員募捐。';
  if(a.assembly===false)return '沒有'+meeting+'通過，不能開始；理事會不能代替。'+(a.permit===true?'即使已取得主管機關許可，仍須大會通過。':'此外仍須確認有主管機關許可。');
  if(a.permit===false)return '已知還沒有主管機關許可，不能先募；是否已經大會通過要另外核對。';
  return '要有'+meeting+'通過與主管機關許可兩項；尚未確認兩項都具備前，不要先募。';
 };
 const steps=cases.map(a=>[label[a.kind],verdict(a)]);
 const dues=/會費/.test(t)&&!/^不是發常年會費/.test(t)&&/(?:另外|都要|還是|要當成).{0,12}常年會費|常年會費.{0,12}(?:要當成|也要申請|算募款)/.test(t);
 if(dues)steps.push(['常年會費不等於募捐','按章程依法收取常年會費，不是第69條的向會員勸募；同業公會費用看第33條，縣商業會看第59條。若實際是向會員募集捐款，不能因稱為會費就省略大會與許可。']);
 const summary=cases.map(a=>label[a.kind]+'：'+verdict(a)).join(' ');
 return {direct:true,category:'商業團體｜向所屬會員勸募',title:'先有大會通過，也要主管機關許可',summary,steps,refs:[ref(69),...(dues?[ref(33),ref(59)]:[])],commercialMemberSolicitationContext:{scope:'member-solicitation',cases},questionState:{focus:'cross-commercial-member-solicitation'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCommercialMemberSolicitation=route;
})(typeof window!=='undefined'?window:globalThis);
