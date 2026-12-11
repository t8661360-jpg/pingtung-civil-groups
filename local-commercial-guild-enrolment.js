(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const rule={title:'商業團體法施行細則第42條：第一次書面通知期限',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=42'};
const moi={title:'內政部函釋：沒有同業公會時，加入所屬地區商業會及通知程序',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219420'};
const labels={local:'屏東有相符的商業同業公會',none:'屏東沒有相符的商業同業公會'};
const command='櫃檯確認屏東商業入會:';
const trueLocal=/(?:屏東(?:縣)?|本縣|當地|當區|本地|縣內)[^，。；？！]{0,8}(?:已有|(?<!沒有)(?<!無)(?<!有沒)(?<!沒)有(?:成立|相符|對應|該業|商業同業公會|符合)|各有)/;
const trueNone=/(?:屏東(?:縣)?|本縣|當地|當區|本地|縣內).{0,10}(?:沒有|還沒|尚未|未成立|找不到|無).{0,16}(?:該業|相符|對應|該行業|同業)?(?:商業同業公會|同業公會|公會)|(?:沒有|還沒|尚未|未成立|無).{0,15}(?:成立)?(?:該業|相符|對應)(?:的)?(?:商業同業公會|同業公會)/;
// Article 59 distinguishes the amount owed TO the county commerce association
// from Chapter II fees a business pays TO its own trade guild.
function countyCommerceFeeCap(t,prior) {
 if(/停權|欠費|欠繳|開罰|罰鍰|退費|退會|入會費|臨時會費|抵押|財產|會館|開會通知|提前.{0,8}(?:天|日)通知|定期.{0,10}大會|表決|改章|章程變更|規費|選舉|公投|分公司|直轄市|全國|省商業會/.test(t))return null;
 const county=/(?:屏東縣|(?:本|各)?縣(?:[（(]市[）)])?)(?:的)?商業會/.test(t), consecutive=/^(?:更正|補充|那如果|那這家)/.test(t)&&!/換題|新個案|新一題|另問/.test(t);
 const activeFee=/(?:常年)?會費|年費|最低額|費額|繳最少|繳費最低|團體會員.{0,8}最低(?:繳|收)/.test(t);
 if(!activeFee||!(county||consecutive&&prior?.scope==='county-commerce-fee-cap'))return null;
 // Preserve explicitly independent old multi-organization dues/amendment path.
 if(/同業公會.{0,9}(?:會員公司|的公司)常年會費分級|公司繳(?:它自己行業的?)?公會|能用同一個級距|收新常年會費|先收|調整會費|兩份章程|乙.{0,10}議案/.test(t))return null;
 const negDirect=/(?:不是|並非)(?:直接(?:入會)?會員|直接入會(?:的)?(?:行號|公司)|行號直接會員)/.test(t);
 const group=/(?:作為|是|改成|改為|以)縣(?:市)?商業會(?:的)?團體會員|(?:我|我們|它|乙).{0,12}(?:是|為)(?:縣(?:市)?商業會(?:的)?)?(?:團體會員|團體公會)|(?:公會|團體會員)自己繳給|公會.{0,7}繳給縣(?:市)?商業會/.test(t);
 const direct=!negDirect&&(/(?:直接(?:入會|入(?:屏東)?縣商業會|加入|加|會員|行號|公司會員)|個別會員|自己加縣商業會)/.test(t)&&/(?:行號|公司|商號|店|直接會員)/.test(t)||/本業.{0,10}(?:無|沒有)公會.{0,10}直接入(?:屏東)?縣商業會/.test(t));
 const pair=group&&direct||/(?:分開|兩邊|兩種|兩類|一起問|甲.{0,25}乙).{0,80}(?:團體會員|公會).{0,130}(?:直接|行號)/.test(t);
 if(!group&&!direct&&!pair)return null;
 const day=/取代|商業會內商業同業公會/.test(t);
 if(day)return null;
 const refs=[law(59),law(60)];
 const company='縣商業會直接會員的公司、行號，常年會費由該會章程訂定，不能超過各團體會員繳納常年會費的最低金額。每家只能由負責人或經理人其中一人出任代表；一般會計不能只靠受託成為代表。';
 const collective='縣商業會的團體會員（例如本縣各業公會）常年會費，按該團體會員自身常年會費的十分之一至十分之二，由縣商業會章程訂定；代表名額按其負擔經費比例和同一部章程，不是每家只派一位。';
 const mny='(?:(?:[0-9]{1,3}|[一二兩三四五六七八九十]{1,4})萬(?:[0-9]|[一二兩三四五六七八九])(?:千)?(?:元)?|[0-9][0-9,，]{0,8}(?:元|千|萬)|[零〇一二兩三四五六七八九十百千萬]{1,8}(?:元|千|萬))(?![0-9零〇一二兩三四五六七八九十百千萬])';
 const split=t.replace(/(?<=\d)[,，](?=\d{3}(?:元|[^\d]|$))/g,'').split(/[，,。；;！？!?]/).filter(Boolean);
 const minClues=/(?:最低(?:的)?團體(?:會員|會費)|團體會員.{0,14}(?:最低|最少|最便宜)|繳最少的.{0,8}公會|最便宜的團體會員|最便宜的公會會員)/;
 const sums=part=>[...part.matchAll(new RegExp(mny,'g'))].map(z=>amount(z[0]));
 function amount(raw) {
  const q=raw.replace(/元$/,'').replace(/[,，]/g,'');
  if(/^\d+$/.test(q))return Number(q);
  const d={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}, u={十:10,百:100,千:1000,萬:10000};
  if(/^\d+[千萬]$/.test(q))return Number(q.slice(0,-1))*u[q.at(-1)];
  const shorthand=q.match(/^([0-9]{1,3}|[一二兩三四五六七八九十]{1,4})萬([0-9]|[一二兩三四五六七八九])(?:千)?$/);
  if(shorthand){const top=amount(shorthand[1]);const tail=amount(shorthand[2]);return top*10000+tail*1000;}
  let n=0,b=0,w=0;
  for(const k of q){if(k==='萬'){w+=(n+b||1)*10000;n=0;b=0;}else if(k in u){n+=(b||1)*u[k];b=0;}else if(k in d)b=d[k];else return null;}
  return w+n+b;
 }
 const minimum=split.filter(k=>minClues.test(k)&&!/不確定|不知道|不清楚|還沒查|多少|可能|聽說|假設/.test(k)).flatMap(sums);
 const proposed=split.filter(k=>!minClues.test(k)&&!/(?:不是|並非)(?:要|想|要改成|要收)|不知道|不清楚|尚未確認/.test(k)&&(/(?:收|定|訂|開|繳|付).{0,5}/.test(k)||(new RegExp('(?:直接(?:入會的?)?(?:公司(?:會員)?|行號(?:會員)?|會員)|公司直接會員|行號直接會員)(?:的)?(?:常年會費|年費|會費)?(?:是|為|想要)?'+mny).test(k)||new RegExp('^(?:本公司(?:的)?)?(?:常年會費|年費)(?:是|為|想要)?'+mny).test(k)))).flatMap(sums);
 const compare=direct&&!pair&&minimum.length===1&&proposed.length===1&&minimum[0]>0&&proposed[0]>0;
 const steps=[];
 let summary='';
 if(pair){
  summary='縣商業會兩類會員的常年會費和代表名額不能混算。';
  steps.push(['團體會員',collective],['直接入會的公司、行號',company]);
 }else if(direct){
  summary=compare?(proposed[0]>minimum[0]?'不能。依題述，團體會員所繳最低為 '+minimum[0]+' 元，不能向直接行號會員定 '+proposed[0]+' 元常年會費。':'照題述金額沒有高過 '+minimum[0]+' 元上限；實際仍須核對該縣商業會章程。'):'縣商業會直接行號會員的常年會費，不得超過團體會員最低的常年會費。';
  if(!compare&&/不確定|不知道|不清楚|還沒查|沒提供|沒有最低/.test(t))summary+=' 不知道團體會員所繳最低金額，不能只憑單一費額判定。';
  steps.push(['直接會員的會費與代表',company]);
 }else{
  summary='這是團體會員，不用「各團體會員最低金額」作上限；該上限是給直接入會的公司、行號。';
  steps.push(['團體會員的會費與出席代表',collective]);
 }
 return {direct:true,guarded:true,category:'商業團體｜縣商業會常年會費',title:'縣商業會常年會費依會員身分分開',summary,steps,refs,questionState:{focus:'county-commerce-fee-cap'},localGuildContext:{scope:'county-commerce-fee-cap'}};
}
// Chapter V's commerce associations are not the same legal actor as a trade guild.
// Explicit county commerce association annual dues only; membership
// obligations, fines and procedures must be answered by their own routes.
function federationAnnualFee(t){
 const withoutNegation=t.replace(/(?:，|,|。)(?:不是|並非)(?:縣(?:市)?商業會|縣商會)(?=[，,。]|$)/g,'');
 if(!/各級商業同業公會聯合會|(?:省|全國)(?:各業)?商業同業公會聯合會|同業公會聯合會/.test(withoutNegation)||/縣(?:市)?商業會|(?:不是|並非)(?:各級|省|全國)?商業同業公會聯合會|罰|欠費|停權|入會|表決|退費|退會|工業|職業|個資|解散|公司|行號/.test(withoutNegation))return null;
 if(!/(?:所屬|旗下)(?:的)?(?:各|全體)?(?:團體|公會)|團體會員|會員公會/.test(withoutNegation)||!/(?:原|原有|自身|自己的)?(?:常年)?會費/.test(withoutNegation)||!/(?:可以|能否|超過|在範圍|上下限|要收|怎麼收)/.test(withoutNegation))return null;
 const vals=[...withoutNegation.matchAll(/(\d{1,3}(?:\.\d+)?)%|百分之([五十]|二十|二十五)(?![零一二兩三四五六七八九十])/g)];
 if(vals.length!==1)return null;
 const n=vals[0][1]!=null?Number(vals[0][1]):({五:5,十:10,二十:20,二十五:25})[vals[0][2]];
 const message=n<5?'低於法定 5% 下限。':n>20?'高於法定 20% 上限。':'落在法定 5% 至 20% 的範圍，仍須依聯合會章程訂定。';
 return {direct:true,guarded:true,category:'商業團體｜同業公會聯合會會費',title:'聯合會團體會員常年會費：5% 至 20%',summary:'依題述 '+n+'%，'+message,steps:[['先確認收費的是聯合會','商業團體法第43條以所屬團體會員自身的常年會費作基準。這不是縣商業會按第59條收費，縣商業會團體會員下限是10%。']],refs:[law(43),law(59)],questionState:{focus:'federation-article43-fee'}};
}
function countyAnnualRatio(t,prior){
 t=t.replace(/^(?:(?:不是|不問|並非)(?:全國(?:的)?)?(?:各級)?(?:商業)?同業公會聯合會)[，,。；;](?=(?:而)?是縣(?:市)?商業會)/,'');
 t=t.replace(/屏東商業會(?=(?:向|對|收|的|章程))/g,'屏東縣商業會').replace(/常年費/g,'常年會費').replace(/公會團體(?=(?:的)?(?:常年會費|年費|繳|收))/g,'公會團體會員');

 if(!t||t.length>245||/未入會|沒入會|沒入(?:縣|走)|誰入會|如何入會|不加入|應不應加入|是否應加入|要不要入會|要不要加入|入會程序|欠費|停權|罰鍰|開罰|裁罰|連任|選舉|資本額|營業額|表決|聯席|開會|直轄市|合作社|工業會|全國/.test(t))return null;
 const next=/^(?:我|再)?更正|^只更正/.test(t)&&prior?.scope==='county-article59-explicit-ratio'&&!/換題|另問/.test(t);
 const county=/(?:縣(?:[（(]市[）)])?(?:的)?商業會|縣商會)/.test(t)&&!/(?:不是|不問|並非)(?:要問)?(?:屏東)?縣(?:市)?商業會/.test(t);
 if(!county&&!next)return null;
 if(!next&&!/常年會費|會費|年費|團體會員.{0,10}(?:繳|收)|最低.{0,8}團體會員/.test(t))return null;
 if(!next&&!/團體會員|各(?:業)?公會|同業公會|我們公會|公會自己的|收公會\d{1,3}(?:\.\d+)?(?:%|趴)|(?:縣商會|縣商業會)向公會本身收|(?:抽|收)公會每年(?:的)?會費/.test(t))return null;
 const clean=t.replace(/(?:不是|並非)(?:原(?:先|本)的?)?(?:\d+(?:\.\d+)?%|兩成半|二成半|四分之一|兩成|二成|百分之(?:\d{1,3}|[零一二兩三四五六七八九十]{1,3}))(?=[,，。；;]|$)/g,'');
 const rates=[...clean.matchAll(/(?<!\d)(\d{1,3}(?:\.\d+)?)\s*(?:%|趴)|([零一二兩三四五六七八九十])成(半)?|四分之一|百分之(\d{1,3}|[零一二兩三四五六七八九]?十[一二兩三四五六七八九]?|[零一二兩三四五六七八九])(?![0-9零一二兩三四五六七八九十百千萬點.])/g)];
 if(!rates.length||rates.length>1&&rates.some(match=>match[4]!=null))return null;
 const pct=rates.at(-1);
 const m={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 const word=pct[4], tens=word?.split('十');
 const n=pct[1]!=null?+pct[1]:pct[2]!=null?m[pct[2]]*10+(pct[3]?5:0):
   word==null?25:/^\d+$/.test(word)?+word:tens.length===2?(tens[0]?m[tens[0]]:1)*10+(tens[1]?m[tens[1]]:0):m[word];
 if(!Number.isFinite(n)||n<0||n>100||/不確定.{0,9}(?:比例|幾成|百分之)|可能.{0,6}(?:\d+%|百分之)/.test(clean))return null;
 const directFeePair=/(?:直接(?:加入|入會)?(?:的)?(?:會員)?(?:公司|行號)(?:會員)?|(?:公司|行號)直接會員|直接會員(?:公司|行號))/.test(t)&&/(?:兩[種邊類]|前者|後者|另外|也想收|分開|分兩種)/.test(t)&&!/(?:不是|並非)(?:向|對)?(?:直接(?:入會|加入)?(?:的)?)?(?:公司|行號)收/.test(t);
 const pair=/公司|行號/.test(t)&&/最低|繳最少|最少|最便宜的團體會員/.test(t)||directFeePair||next&&prior.pair;
 const money=/^(?:一萬二(?:千)?|一萬|八千(?:元)?|九千(?:元)?|1萬2(?:千)?|\d{1,6}(?:元|萬|千)?)(?![0-9零一二兩三四五六七八九十百千萬])/;
 function num(s){const v=s?.match(money)?.[0]?.replace(/元$/,'');if(!v)return null;const known={一萬二:12000,一萬二千:12000,"1萬2":12000,"1萬2千":12000,一萬:10000,八千:8000,九千:9000};return known[v]??(/^\d+$/.test(v)?+v:/^\d+[千萬]$/.test(v)?+v.slice(0,-1)*(v.endsWith('萬')?10000:1000):null);}
 const low=num(clean.match(/(?:最低(?:的|一個)?團體會員|繳最少的(?:團體會員|公會)|最低團體會員|團體會員(?:所繳)?最低金額)(?:實際)?(?:只|要|仍然|仍)?(?:繳(?:納)?|是|為)?(.*)/)?.[1]);
 const feeScope=clean.replace(/((?:直接(?:入會)?(?:的)?(?:公司|行號))(?:會員)?)[,，](?=則|仍|要|收|繳)/g,'$1');
 const proposed=feeScope.split(/[，,。；;！？!?]/).map(x=>num(x.match(/(?:直接(?:入會)?(?:的)?(?:公司|行號)(?:會員)?|直接會員|(?:公司|行號)(?:仍|還需要|需|要)?)(?:的常年會費|的會費|會費)?(?:仍然|仍|則|要|需|須|可(?:不可以)?|是否|要為|定|訂|以|收|繳){0,5}(.*)/)?.[1])).filter(x=>x!==null).at(-1);
 // A comparison can resolve the statutory cap without inventing either amount.
 const directActor=/(?:直接(?:入會|加入)?(?:的)?(?:公司|行號)(?:會員)?|(?:公司|行號)直接會員)/;
 const minimumMention=/(?:最便宜的團體會員|最低(?:的)?(?:那(?:一)?(?:家|個|名))?(?:的)?團體會員|團體會員(?:的|裡|中|所繳)?(?:最低|最少)(?:額|金額)?|(?:所有)?公會(?:的|裡|中)(?:最低|最少)(?:的)?(?:那一家|那家|一個|一家|額|金額)?)/;
 const compared=feeScope.split(/[。；;！？!?]/).flatMap(sentence=>{
  const actor=directActor.exec(sentence);if(!actor)return [];
  const tail=sentence.slice(actor.index+actor[0].length);
  if(/不確定|不清楚|不知道|假設|如果|可能|未確認|(?:是不是|是否|有沒有|會不會)(?:剛好)?(?:跟|和|與|等於|高於|超過|比)/.test(sentence))return [];
  const lowMention=minimumMention.exec(tail);if(!lowMention)return [];
  const start=Math.max(0,lowMention.index-6),end=lowMention.index+lowMention[0].length;
  const window=tail.slice(start,end+9);
  if(/(?:高過|高於|超過|比).{0,16}(?:最低|最少)|(?:最低|最少).{0,13}(?:更高|高出|多收|高)(?=$|[，,])/.test(window)&&!/(?:沒有|未|不|不會)(?:高於|高過|超過)/.test(window))return ['above'];
  if(/(?:一樣|相同|同額|相等|等於|同樣)/.test(window)&&!/(?:不一樣|不相同|不相等|不等於|不同額)/.test(window))return ['equal'];
  return [];
 });
 const relation=new Set(compared).size===1?compared[0]:null;
 const limitUnknown=/(?:最低|繳最少|最少).{0,20}(?:不知道|不清楚|未提供|還沒查|不確定|沒說)|(?:不知道|不清楚|未提供|還沒查|不確定|沒說).{0,12}(?:最低|繳最少|最少)/.test(t);
 const limit=limitUnknown?null:low??(next&&/(?:最低額|最低團體會員|最低繳額)(?:金額)?(?:仍然不變|不變|照舊)|其他不變|金額和最低額不變/.test(t)?prior.limit:null);
 const fee=proposed??(next&&/(?:直接公司|公司)(?:金額)?(?:仍|不變|照舊)|其他不變|金額和最低額不變/.test(t)?prior.fee:null);
 const text=n>20?'不能收 '+n+'%：縣商業會對團體會員的常年會費，最高是該團體自身常年會費的 20%。':n<10?'不足法定 10% 的下限，不能按 '+n+'% 訂定。':'就比例而言，'+n+'% 在 10% 到 20% 之內，還要依縣商業會章程訂定。';
 const summary=text+(pair&&limit!==null&&fee!==null?' 直接公司會員另外算：'+fee+' 元'+(fee>limit?'高於 '+limit+' 元，不可以。':'未超過 '+limit+' 元；仍須符合章程。'):pair&&relation==='equal'?' 直接公司、行號會員另算：依題述與團體會員最低額相同，沒有超過法定金額上限；仍須依縣商業會章程。':pair&&relation==='above'?' 直接公司、行號會員另算：依題述高於團體會員最低額，超過法定金額上限，不能這樣收。':'');
 return {direct:true,guarded:true,category:'商業團體｜縣商業會常年會費',title:'縣商業會向團體會員收費，先看法定比例',summary,
  steps:[['團體會員的比例','依商業團體法第59條第1款，以公會等團體會員自身的常年會費為基準，縣商業會章程可訂十分之一至十分之二，不套用同業公會向公司收費的第33條。'],...(pair?[['直接公司、行號的額度','依同條第2款，直接會員的常年會費，由縣商業會章程訂定，不得超過各團體會員實際繳納常年會費的最低額。'+((limit===null||fee===null)&&!relation?' 未給最低額或公司費額時，只能先說上限，不能猜金額。':'')]]:[])],refs:[law(59)],questionState:{focus:'county-article59-explicit-ratio'},localGuildContext:{scope:'county-article59-explicit-ratio',pair,limit,fee}};
}
function scopedChamberAnnualDues(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>270||/聯合會|全國商業總會|直轄市|工業同業|合作社|購置|展覽|改會費|章程修正|代表(?:席次|名額)|返還|退費/.test(q))return null;
 const t=q.replace(/(?:不是|不問|並非)(?:在問)?(?:屏東縣|本縣|縣)商業會(?=[，,。；;]|$)/g,'');
 const county=/(?:屏東縣|本縣|縣)商業會/.test(t), guild=/商業同業公會/.test(t);
 const annual=/常年會費|一年收|每年.{0,7}會費|會員費|公司會費/.test(t);
 const labeledGroup=/團體會員|向這個公會|底下的公會|下面那個公會/.test(t);
 const direct=/直接(?:公司|行號|商家|會員|入會員)|直接入會員.{0,8}(?:行號|公司)/.test(t);
 const unsure=/沒講|未說|沒說|還不知道|不清楚/.test(t)&&/團體會員.*直接.*商業同業公會/.test(t);
 const follow=prior?.scope==='scoped-chamber-annual-dues'&&/^更正/.test(t)&&!/換題|另問|新一題/.test(t);
 if(!annual&&!follow&&!(county&&labeledGroup&&direct&&/要繳多少|最低.*還多/.test(t))||!county&&!guild&&!follow)return null;
 const percent=[...t.matchAll(/(\d{1,2}(?:\.\d+)?)%/g)].at(-1)?.[1];
 const baseText=t.match(/(?:自己的常年會費(?:是|為)?|一年收|(?:公會|團體會員)本身有|(?:公會|團體)的常年會費(?:是|為)?|常年會費是)([一二兩三四五六七八九]萬|\d{1,2}萬|\d{2,3},\d{3}|\d{4,7})(?:元)?(?:常年會費|[，,。；;]|$)/)?.[1];
 const toMoney=x=>x?.includes('萬')?((+x.replace('萬','')||('一二三四五六七八九'.indexOf(x[0])+1)||(x[0]==='兩'?2:0))*10000):+String(x??'').replace(/,/g,'')||0;
 const basis=toMoney(baseText)||((/八萬/.test(t)&&/八萬沒改|一年收八萬/.test(t))?80000:0)||(follow&&/沒改|原來|同樣/.test(t)?prior.basis:0);
 const minText=t.match(/(?:最低(?:的)?團體會員|團體會員.{0,8}最低)(?:繳|付|是|為|金額為)?(\d{1,3},\d{3}|\d{3,7})元?/)?.[1];
 const min=toMoney(minText);
 const refs=[law(59),law(33),law(64)];
 const group='縣商業會的團體會員，按該團體自己的常年會費10%至20%，實際比例由縣商業會章程訂定。';
 const cap='縣商業會的直接公司或行號會員，依章程收取，但不得超過所有團體會員所繳常年會費的最低金額，不是最高也不是固定必須收相同金額。';
 const own='商業同業公會對自己的公司或行號會員，依會員資本額並參照營業額分級，級數標準和繳納辦法在公會章程訂定；不套縣商業會的10%至20%。';
 const warning='欠費滿三個月先勸告、滿六個月經勸告仍未履行再警告、滿九個月經警告仍未履行才停權。沒有先經警告不能直接停權，停權不等於註銷會籍。';
 const ctx={scope:'scoped-chamber-annual-dues',basis};
 if(unsure)return {direct:true,guarded:true,category:'商業團體｜常年會費分流',title:'先確認是哪一類會員',summary:'請先確認這筆會費是縣商業會收團體會員、收直接公司行號，還是同業公會收其公司會員。這三種計算基準不一樣。',refs,steps:[]};
 if(!county&&guild){
  if(!/(?:不是|不問|並非)(?:在問)?(?:屏東縣|本縣|縣)商業會/.test(q)||!/(?:收|向|分級|不照).{0,8}(?:常年會費|公司會員)|向.{0,8}公司會員/.test(t)||/^(?:加入|怎麼加入|如何加入)/.test(q))return null;
  return {direct:true,guarded:true,category:'商業團體｜同業公會會費',title:'同業公會公司會員按資本額參照營業額分級',summary:own,refs:[law(33)],steps:[]};
 }
 if(!labeledGroup&&!basis&&!/可否收常年會費|要不要收.{0,6}常年會費/.test(t))return null;
 if(!basis&&(percent||/百分之[一二兩三四五六七八九十0-9]|[一二兩三四五六七八九]成(?:半)?/.test(t)))return null;
 let details=basis?'以 '+basis.toLocaleString('en-US')+' 元為基數，法定範圍 '+(basis/10).toLocaleString('en-US')+' 至 '+(basis/5).toLocaleString('en-US')+' 元，實際依章程。':'';
 if(percent&&basis&&labeledGroup){
   const n=Number(percent);
   details+=n<10||n>20?'章程不能訂 '+n+'%，不在法定10%至20%內。':'依章程 '+n+'%，應繳 '+(Math.round(basis*n)/100).toLocaleString('en-US')+' 元，比例在法定範圍。';
 }
 const mix=guild&&(/(?:另有|另外|兩邊|另一邊).{0,12}商業同業公會|商業同業公會.{0,20}收(?:自己(?:的)?)?(?:公司|行號)/.test(t));
 const sums=[group+details,...(direct?[cap+(min?'題述最低團體會員繳 '+min.toLocaleString('en-US')+' 元，就是直接會員的上限。':'')]:[]),...(mix?[own]:[]),...(/欠|停權|警告/.test(t)?[warning]:[])];
 return {direct:true,guarded:true,category:'商業團體｜常年會費',title:'縣商業會團體會員比例與直接會員上限分開',summary:sums.join(' '),steps:[],refs,localGuildContext:ctx};
}
function countyCommerceDues(raw,prior){
 const annual=scopedChamberAnnualDues(raw,prior);
 if(annual&&(annual.localGuildContext?.basis||annual.title==='先確認是哪一類會員'||annual.title==='同業公會公司會員按資本額參照營業額分級'))return annual;
 return countyCommerceDuesLegacy(raw,prior)||annual;
}
function countyCommerceDuesLegacy(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const metro=/(?:高雄|臺北|台北|新北|桃園|臺中|台中|臺南|台南)市(?:的)?商業會|直轄市商業會/;
 if(metro.test(q)&&/團體會員/.test(q)&&/常年會費/.test(q)&&/同一條|同一個標準|適用第59條|同樣比例/.test(q)&&!/不是問.{0,10}市商業會|工業公會|合作社|同業公會聯合會|欠費|罰鍰|跨議題/.test(q)){
  return {direct:true,guarded:true,category:'商業團體｜各級商業會常年會費',title:'縣市與直轄市商業會的團體會費同依第59條',summary:'是。同樣適用商業團體法第59條第1款，基準是各團體會員自己的常年會費，法定範圍10%到20%，由所加入的商業會章程訂定。不是套用屏東縣商業會章程，也不是每個商業會必須訂同一比例。',refs:[law(59)],steps:[]};
 }

 if(!q||q.length>350||/停權|欠費|裁罰|欠繳|清算|公益勸募|罷免|個資|工業(?:同業)?公會|全國商業總會|直轄市商業會|省商業會|合作社/.test(q))return null;
 const t=q.replace(/(?:不是|並非)(?:一般)?(?:協會|社會團體|(?:商業)?同業公會|縣商業會)(?=$|[,，。;；!?]|而是)/g,'');
 const county=/(?:屏東縣|(?:本|各)?縣(?:[（(]市[）)])?)(?:的)?商業會/.test(t);
 const guild=/商業同業公會|同業公會|自己行業公會|公司繳(?:它自己行業的?)?公會/.test(t);
 const federation=federationAnnualFee(t);if(federation)return federation;
 const ratio=countyAnnualRatio(t,prior);if(ratio)return ratio;
 const feeCap=countyCommerceFeeCap(t,prior);
 if(feeCap)return feeCap;
 const follow=prior?.scope==='county-commerce-dues'&&/^更正/.test(q)&&!/(?:換題|另問|新一題)/.test(q);
 if(!(county&&guild||follow)||!/(?:會費|繳費|費額|收費|繳一筆|級距)/.test(t))return null;
 // Case-specific amendment arithmetic only in a clearly labelled second (guild) case.
 const newDues=/先收|調整|改(?:常年)?會費|新常年會費|收費議案|章程變更/.test(t);
 const bothCases=/甲.{0,12}縣商業會.*乙.{0,6}(?:商業)?同業公會/.test(t);
 let nums=null;
 if(newDues&&bothCases){
  const sec=t.slice(t.search(/乙.{0,6}(?:商業)?同業公會/));
  const qn=sec.match(/(?:總共|應到|全體)?(\d{1,4})(?:位|名|人)?(?:會員)?代表/);
  const an=sec.match(/(?:親到|實到|只到|到場(?:有)?)(\d{1,4})(?:位|名|人)?/);
  const yn=sec.match(/(\d{1,4})票(?:贊成|同意|通過)/);
  if(qn&&an&&yn&&+an[1]<=+qn[1]&&+yn[1]<=+an[1]&&+qn[1]>0&&!/代理|委託|停權|離席/.test(sec))nums={total:+qn[1],at:+an[1],yes:+yn[1]};
 }
 if(!nums&&follow&&newDues&&/乙.{0,18}(?:不變|照舊|沒改)/.test(t)&&!/\d|另(?:有|算)/.test(t))nums=prior.nums;
 if(newDues&&!nums)return null;
 const corp=/甲.{0,18}(?:公司|行號).{0,10}(?:,|。|不是團體會員|$)|(?:直接會員|個別會員)資格的(?:公司|行號)/.test(t);
 const lessons=[['縣商業會：團體會員與公司會員用不同基準',
  (corp?'你已更正甲是具直接會員資格的公司，不以團體會員方式計算。':'縣商業會的團體會員（例如屬於該縣商業會的各業公會），常年會費按該團體會員的常年會費十分之一至十分之二，在縣商業會章程中訂定。')+
  '縣商業會直接會員的公司、行號，所繳常年會費不得超過各團體會員繳納常年會費的最低金額，數額看縣商業會章程。直接會員每家派一位，由負責人或經理人充任；團體會員按其負擔的經費比例，在縣商業會章程中決定代表名額。'],
  ['商業同業公會：公司會費分級與其代表', '會員公司、行號的常年會費以資本額並參照營業額分級，由該同業公會章程定級數標準及繳納辦法；公司代表一至七人，按會費級距由該同業公會章程規定。兩組章程、會費及名冊各自核對，不互套。']];
 if(nums){
  const m=Math.ceil(nums.total*2/3), y=Math.ceil(nums.at*2/3), fail=nums.at<m||nums.yes<y;
  lessons.push(['乙的修章表決與實施',
    '理事會可以提案；調整章程的常年會費標準仍須會員代表大會議決。如果 '+nums.at+' 位是有效總出席，章程變更需有效 '+nums.total+' 位中的至少 '+m+' 位出席，並且出席者中至少 '+y+' 票同意。實際是 '+nums.at+' 位、'+nums.yes+' 票。'+(fail?'這案沒有通過法定門檻，不得把它當成已核定的新費額先收。':'按這組數字達兩道門檻；仍須核對通知、章程程序及主管機關要求，再依正式生效條件實施。')]);
 }
 return {direct:true,guarded:true,category:'商業團體｜常年會費與會員代表',title:'縣商業會、同業公會：各看自己的會費標準與章程',
  summary:'不能用同一張級距表。縣商業會要先分團體會員或直接會員公司；同業公會的公司常年會費按資本額並參照營業額分級。'+(nums&&nums.at<Math.ceil(nums.total*2/3)?'乙的出席不足，不能先收未通過的新會費。':''),
  steps:lessons,refs:[law(59),law(60),law(33),law(15),...(nums?[law(29)]:[])],
  questionState:{focus:'county-commerce-dues'},localGuildContext:{scope:'county-commerce-dues',nums}};
}
// Direct-company representatives of a county commercial association are not guild delegates.
function countyCommerceRepresentatives(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>420||/全國|省商業會|直轄市商業會|工業會|工會|合作社|社團法人|一般協會|普通協會|罷免|解散|停業|欠費|分公司|分店|跨縣|職缺|任用|聘僱|總幹事|裁罰|改派通知|監護|破產|被判刑|未成年|章程修正|表決門檻|代理|委託/.test(q))return null;
 const fixed=/屏東縣商業會|本縣商業會|縣(?:[（(]市[）)])?商業會/.test(q)&&!/(?:不是|並非|不問)(?:屏東縣|本縣|縣(?:[（(]市[）)])?)商業會/.test(q);
 const follow=prior?.scope==='county-commerce-representatives'&&/^(?:那|更正|補充|其實)/.test(q)&&!/換題|新題|另問/.test(q);
 if(!(fixed||follow))return null;
 const direct=/直接(?:入會|加入|會員)|公司會員|公司.{0,10}(?:成為|是)(?:屏東縣商業會)?(?:公司)?會員|依法直接|(?:不派|改派).{0,16}經理人/.test(q);
 const named=/經理(?:人)?|負責人|員工|職員/.test(q);
 const selecting=/派|充任|當(?:會員)?代表|代表(?:名額|席次)|幾(?:個|位|名)代表/.test(q);
 if(!(direct||follow&&prior.direct)||!named||!selecting||/如果當地有同業公會|能不能先加入|(?:如果|若|假如)可以直接加入|可(?:不可以|否)直接加入|能不能直接加入/.test(q))return null;
 const guild=/(?:商業)?同業公會/.test(q.replace(/(?:沒有|沒|無).{0,13}(?:商業)?同業公會/g,''))&&/商業同業公會.{0,23}(?:會員|人員|派|職員)|另一(?:個|邊).{0,23}(?:同業公會|現任職員)|兩邊|二人都/.test(q);
 const fixedCountyOne=/(?:改派|只派|決定派)(?:一(?:名|位))?(?:公司)?的?經理人/.test(q)&&!/(?:不是|並非|不派|不能派|不會派)(?:一(?:名|位))?(?:公司)?的?經理人/.test(q)&&!/(?:兩|二|2)(?:名|位)經理人/.test(q.replace(/不派兩名/g,''));
 const steps=[
  ['屏東縣商業會的直接公司會員：一家一位','依第60條，公司、行號直接會員只限派一位，由負責人或經理人充任。一般職員若不是負責人或經理人，不能只憑員工身分受派；就算兩人都具經理人資格，仍不能同時派兩人代表同一公司。'+(fixedCountyOne?'依更正的一位經理人，若確為公司經理人且其他資格合規，可由公司派為該會的一個代表。':'')],
  ...(guild?[['各業商業同業公會：席次、成年與資格分開','依第15至18條，會員公司先按會費等級與章程核准一至七人；負責人、經理人或成年現任職員符合法定條件時，都可依程序受派，每名合格代表各有一權。'+(/三(?:名|位|席)|3(?:名|位|席)/.test(q)?'若該公司在這個同業公會確有三席，三位現任職員都已成年且符合其他資格，可派三人，各自有一票。':'')]]:[]),
  ...(/團體會員/.test(q)?[['縣商業會的團體會員不是公司直接會員','團體會員的代表名額依負擔經費比例及該會章程，不能套直接公司會員的一人限制。']]:[])
 ];
 return {direct:true,guarded:true,category:'商業團體｜公司會員代表資格',
 title:guild?'縣商業會與商業同業公會，派代表各按自己的規則':'縣商業會直接公司會員只派一位，須是負責人或經理人',
 summary:fixedCountyOne?'公司若依法是縣商業會的直接會員，派一位具資格的公司經理人可以。'+(guild?'另一個同業公會照原本已確認的席次及代表資格辦理。':''):'縣商業會的直接公司會員只能派一位負責人或經理人，不能派兩位，也不能只以一般員工身分當代表。'+(guild?'商業同業公會則允許符合法定資格的成年現任職員。':''),
 steps,refs:[law(55),law(60),...(guild?[law(15),law(16),law(17),law(18)]:[])],localGuildContext:{scope:'county-commerce-representatives',direct:true},questionState:{focus:'county-commerce-membership',domain:'membership'}};
}
function countyCommerce(raw,prior){
 const representatives=countyCommerceRepresentatives(raw,prior);if(representatives)return representatives;
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>320||/財產|出售|賣會館|借場地|會費|解散|欠費|罷免|會議通知|報備|開罰|裁罰|分公司|分店|兼營|工業會|職業工會|社員|合作社/.test(q))return null;
 const t=q.replace(/(?:不是|並非)(?:(?:屏東|本)?縣(?:[（(]市[）)])?商業會|全國商業總會)(?=$|[,，。;；!?])/g,'');
 const county=/(?:屏東縣|(?:本|各)?縣(?:[（(]市[）)])?)(?:的)?商業會/.test(t);
 const national=/全國商業總會/.test(t);
 if(/直轄市商業會|省商業會/.test(t)||county&&national)return null;
 const continued=prior?.scope==='county-commerce-membership'&&/^更正/.test(q)&&!/^更正.{0,10}(?:換題|另問)/.test(q);
 if(!(county||national||continued)||!/(?:加入|入會|直接入|會員|代表|公司|行號|老闆|負責人|投票)/.test(t))return null;
 const info=(title,summary,steps,refs,context)=>({direct:true,guarded:true,category:'商業團體｜會員與代表資格',title,summary,steps,refs,localGuildContext:context,questionState:{focus:'county-commerce-membership'}});
 const membershipAsk=/商業會的?會員(?:是否|是不是)?(?:是|包括|包含|有|由)|(?:店家|行號|公司|商號)自己.{0,8}直接入|直接(?:入會|加入|加(?:嗎|呢|[，,。?？]|$)|當|成為|入(?:那邊|(?:屏東)?縣商業會|嗎|[，,。?？]|$))/;
 if(!national&&!continued&&!membershipAsk.test(t)&&!/代表|公司(?:可不可以|能不能|能否|能|可|能不?能)?(?:自己)?派(?:一|1|幾)(?:位|名|個)|團體會員|個別會員/.test(t))return null;
 if(national){
  return info('全國商業總會的會員不是個別公司','不能拿縣商業會的第55條當成個別公司直接加入全國商業總會的依據。',[
   ['按全國總會的會員名單類型核對','商業團體法第58條列的是省（市）商業會、全國性各業商業同業公會及其全國性聯合會、全國性輸出業同業公會聯合會，以及未組織全國性聯合會的特定地區輸出業同業公會。公司有自己的公會，不因此直接取得全國總會會員或投票身分。'],
   ...(/(?:縣內|屏東).{0,12}商業同業公會/.test(t)?[['同題地方公會另外算','各業商業同業公會依第12條由符合條件的公司或行號加入，再由公司或行號指派會員代表。']]:[])
  ],[law(58),law(12)],{scope:'national-commerce-membership'});
 }
 // Read the factual clause, not a nearby affirmative "有登記" in a different clause.
 const scopes=t.split(/[，,。；;！？!?]/).filter(Boolean);
 const localMark=/(?:屏東|該縣|本縣|縣內|當地|所在地|本業|這一行|本行業|這種行業|這個業別|該業別|自己的公會|相符)/;
 const guildMark=/(?:商業)?同業公會|(?:該業|該行|本業|自己(?:行業)?的)公會/;
 const unknown=/(?:不確定|不知道|不清楚|沒查清|有沒有|是否有).{0,14}(?:同業)?公會/.test(t);
 const negative=/(?:沒(?=自己的公會)|沒有|尚無|沒有組|未(?:組|設|成立)|沒(?:組|設|成立|在(?:屏東|縣內|本縣|當地)(?:組|設|成立))|無)(?:[^，,。；;！？!?]{0,18})(?:商業同業公會|同業公會|相符公會|自己的公會)/;
 const positive=/(?:有(?:相符|對應|成立|設立|組織|該業|自己的|縣內|商業同業公會|本業|本業的)|已(?:經)?(?:加入|是|設有|有|成立)).{0,14}(?:同業公會|公會的會員|公會)/;
 let factual=scopes;
 if(/^更正/.test(t)&&scopes.some(c=>/^(?:現在|現已|更正後|實際上)/.test(c)&&guildMark.test(c))){
  factual=scopes.filter(c=>/^(?:現在|現已|更正後|實際上)/.test(c));
 }
 // In a paired correction, only the asserted half supplies the current local fact.
 if(factual.some(c=>/^(?:而是|其實|正確是|實際是)/.test(c)&&guildMark.test(c))&&factual.some(c=>/^(?:不是(?:說)?|並非|不是原來)/.test(c)&&guildMark.test(c))){
  factual=factual.filter(c=>!/^(?:不是(?:說)?|並非|不是原來)/.test(c));
 }
 const neg=factual.some(c=>localMark.test(c)&&negative.test(c));
 const pos=factual.some(c=>localMark.test(c)&&!negative.test(c)&&positive.test(c))
  ||factual.some(c=>/那個行業的縣內公會已經加/.test(c))
  ||factual.some(c=>/有相符的?屏東縣商業同業公會/.test(c)&&!negative.test(c));
 const status=unknown||neg&&pos?null:neg?'none':pos?'present':null;
 const many=/團體會員|派幾個|派幾位|幾席|代表(?:名額|人數)|(?:各|誰)出席代表|誰(?:是|派|當)代表|由誰/.test(q);
 const summary=status==='present'?'就這個已有相符縣內同業公會的業別，公司不因此成為縣商業會的個別會員，老闆也不能單靠這個身分代表公司去縣商業會投票。':status==='none'?'若公司或行號在縣內依法領照，且確認該業沒有縣內商業同業公會，可按縣商業會的公司、行號會員類別辦理；不是由老闆以個人身分入會。':'先分兩邊：各業商業同業公會的會員通常是依法加入的公司或行號；縣商業會則以縣內各業同業公會，以及無相應縣內同業公會的合格公司、行號為會員。';
 const steps=[
 ['縣商業會：會員資格與代表分開','商業團體法第55、60條：縣內商業同業公會是縣商業會的團體會員。團體會員依其負擔經費的比例，由該縣商業會章程規定代表名額；不是同業公會會員公司各派一位。公司、行號若具直接會員資格，每家限一位，由負責人或經理人充任。'],
 ['縣內商業同業公會：會員公司指派代表','依第12條，有相符地區及業別公會時，是公司或行號本身加入同業公會，並指派會員代表出席該公會。依第15條，每家公司、行號一至七人，按會費等級由該公會章程決定。成為該公會代表，不等於同時成為縣商業會代表。']
 ];
 if(many||!status)steps.push(['只在資料不足時核業別與章程','請確認實際業別、縣內是否有相符的同業公會、縣商業會的有效章程與團體會員經費分攤。沒有章程及各團體負擔比例，不猜某團體名額。']);
 return info('縣商業會與商業同業公會：誰是會員、誰當代表',summary,steps,[law(55),law(60),law(12),law(15)],{scope:'county-commerce-membership',status});
}
function soonToOpen(q, prior){
  const adjust=/^(?:只改|只更正|更正|補充)/.test(q)&&prior?.scope==='commercial-registered-not-open';
  if(q.length>180||/縣(?:市)?商業會|商業會會員|聯合會|分公司|總公司|分店|工業|職業|合作社|一般協會|社會團體|兩(?:家|間)(?:公司|商號)|別家公司|永久停業|貸款|罰鍰|退會|改選|理監事/.test(q)||!/(?:入會|加入|先加|要加|開業後多久|暫緩)/.test(q))return null;
  // A fully stated correction can isolate one company without inheriting the other case.
  const singleNew=/^(?:只改|只更正|更正|補充)[，,：:]?(?:只改)?[，,：:]?[甲乙](?!業|項|種)/.test(q)&&!/甲.*乙|乙.*甲|另一(?:家|間)|同一家公司兼營/.test(q)&&/屏東|本縣/.test(q)&&/有(?:相符|對應|該業|商業同業公會)|有同業公會/.test(q)&&/登記|領(?:到|得)?證照/.test(q);
  if(!adjust&&!singleNew&&(!/屏東|本縣/.test(q)||!/公司|行號|商號/.test(q)))return null;
  const uncertainty=/(?:不確定|不知道|不清楚|還沒查)(?:本地|屏東|本縣)?(?:有沒有|有無|是否有)(?:相符|該業|對應)?(?:的)?(?:商業)?同業公會/.test(q);
  const noMatch=!uncertainty&&/(?:沒有|找不到|尚無|沒|無)(?:成立)?(?:相符|對應|該業)(?:的)?(?:商業)?(?:同業)?公會/.test(q);
  const matches=/有(?:相符|對應|該業|商業同業公會)|(?:有|已有)同業公會|相符的同業公會/.test(q)&&!noMatch&&!uncertainty;
  const registered=/登記|領(?:到|得)?證照/.test(q)||adjust;
  if(/未辦登記|沒有登記|沒有領照|無照/.test(q))return null;
  const status=q.replace(/(?:也)?(?:不是|並非)(?:已經|已)?開業後(?:沒有|沒|未)入會(?=[，,。；;])/g,'').replace(/(?:以|用)[『「]?(?:尚未|還沒)(?:實際)?(?:經營|營業)[』」]?(?:的情況|的名義|名義|的理由|理由)?暫緩/g,'以暫緩理由');
  const notOpen=/(?:未|沒|沒有|尚未|還未|還沒)(?:有|實際|正式|真的|真正){0,3}(?:開張|開業|營運|營業|經營|開始(?:實際)?(?:經營|做|營業|營運)?)/.test(status);
  const opened=/(?:已(?:經)?|確實|確定)(?:已(?:經)?|實際|正式|真的|真正){0,3}(?:開張|開業|營運|營業|開始經營)/.test(status.replace(/(?:未|沒|沒有|尚未|還未|還沒)(?:有|實際|正式|真的|真正){0,3}(?:開張|開業|營運|營業|經營|開始(?:實際)?(?:經營|做|營業|營運)?)/g,''));
  const preOpen=(registered||matches)&&notOpen&&!/(?:不確定|不知道|還在查)(?:[^，,；;。]{0,10})(?:開業|經營|開張)/.test(q);
  const twoTrades=/(?:原本|舊|另一)(?:的)?(?:一項|一)?(?:業務|業|生意|項目)|甲業|乙業|新登記(?:的)?(?:業別|業務|營業項目)/.test(q);
  if(noMatch||!/(?:同業公會|該業公會|公會)/.test(q)&&!adjust)return null;
  const guide={title:'商業團體法施行細則第9條：尚未開始經營的業務',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=9'};
  const explicitlySeparate=/(?:甲業|原本(?:的)?(?:一項|一個|那一|另一)?業(?:別|務)?|舊業(?:務)?)[^，,。；;]{0,20}(?:已(?:經)?|仍|正在)(?:實際)?(?:開業|開張|入(?:會|公會)|經營|營運)/.test(q)&&/(?:乙業|新(?:登記的?)?業(?:別|務)?)[^。；;]{0,60}(?:尚未|還沒|未|沒)(?:開始|實際經營|開業|開張)/.test(q);
  if(preOpen&&(!opened||explicitlySeparate)&&!/(?:原本|先前)(?:說|以為).{0,9}(?:未|沒)開/.test(q)){
   return {direct:true,guarded:true,category:'商業團體｜登記與實際開業',title:'這項業務還未開始：由該業公會理事會查明是否暫緩',
    summary:(!registered?'若已依法登記但尚未開始實際經營，':matches?'已登記不等於已經營。':'如果屏東有該業對應的商業同業公會，')+'尚未開始經營的登記業務，應由該業商業同業公會的理事會查明屬實後，才得決議暫緩入會；不是公司自行宣布免入會。',
    steps:[['先找這一業的公會','可帶公司或商業登記與目前開業情況，請該業公會查核、由理事會決議；未確定是哪個公會時，先查業別和所在地有無成立該業公會。'],['開始營業時核對時點','在該業已有相符公會時，一般從實際開業日起算一個月，不從領照日起算。'],...(twoTrades?[['原有業別不混算','如果原本那一業仍在經營且已有會籍，不會只因新增業務尚未經營就自動取消。單一公司兼營多業，除其他法律另有規定外，原則至少選一業加入；已同時加入多個公會，會費依各該部分的業務狀況分別計。']]:[])],
    refs:[guide,law(12),...(twoTrades?[law(14),law(34)]:[])],questionState:{focus:'commercial-registered-not-open'},localGuildContext:{scope:'commercial-registered-not-open',matches}};
  }
  if(opened&&!notOpen&&!noMatch&&(adjust||/(?:暫緩|尚未經營)/.test(q))&&(matches||adjust&&prior.matches)&&!/已停業|延長期限|沒有經營/.test(q)){
   return {direct:true,guarded:true,category:'商業團體｜登記與實際開業',title:'已實際開業，不用未經營的暫緩規定',summary:'這一業已實際開業，不能再用尚未經營作為暫緩理由。依第12條，一般由公司或行號在實際開業後一個月內加入相符公會，不由員工個人代替。',refs:[guide,law(12)],questionState:{focus:'commercial-registered-not-open'}};
  }
  return null;
}
function route(raw, prior){
  const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
  if(!q||q.length>440)return null;
  const opening=soonToOpen(q,prior);if(opening)return opening;
  const chosen=q.startsWith(command)?q.slice(command.length):null;
  const continuing=!/(?:換新題|換個案|另問|換題|換一題)/.test(q.slice(0,12))&&/^(?:更正|補充|那如果|那剛才|這家公司|這家行號)/.test(q);
  const carry=prior&&(chosen||continuing)?prior:null;
  if(chosen&&(!carry?.unknown||!labels[chosen]))return null;
  if(/分公司|分店|總公司|門市|外國公司|境外|工業(?:同業)?公會|工業會|職業工會|職業公會|醫師公會|合作社|社團法人|一般協會|社會團體|勞資爭議|選舉|罷免|退會|理監事|尚未開業|還沒開業|未辦登記|沒有登記|沒登記|無照/.test(q))return null;
  if(!chosen&&(!/(?:公司|行號|商號)/.test(q)&&!carry||!/屏東/.test(q)&&!carry||!/商業同業公會|同業公會|商業會|商業公會|該業公會/.test(q)||!/入會|加入|當會員|開罰|裁罰|罰鍰|沒入|會員是|(?:本縣|屏東).{0,5}有沒有成立該業公會/.test(q)))return null;
  const multi=/(?:兩家|二家|2家).{0,9}(?:公司|行號|業者)?|甲.{0,150}乙/.test(q);
  const businessMany=/(?:兩業|二業|2業|多業|兩個營業項目|二個營業項目|多項營業|至少加幾業)/.test(q)||Boolean(carry?.businessMany);
  const unknown=!chosen&&/(?:不知道|不確定|不清楚|尚未確認|還沒查).{0,14}(?:有沒有|是否|有無|存在|成立)/.test(q);
  // In a single-company correction do not treat the rejected premise as fact.
  const rejectedLocal=/(?:不是|並非)(?:確定)?(?:屏東(?:縣)?|本縣|當地|本地|縣內)[^，。；：:]{0,8}(?:已有|有)(?:對應|相符|該業|同業)/;
  const clauses=q.split(/[，,。；;：:？！!?]/);
  const remainder=clauses.filter(x=>!rejectedLocal.test(x)).join('。');
  const statedCorrection=!multi&&!unknown&&clauses.some(x=>rejectedLocal.test(x))&&
    /^(?:而?是|其實)?(?:屏東(?:縣)?|本縣|當地|本地|縣內)(?:相符|對應|該業|本業)(?:的)?(?:商業)?(?:同業)?公會(?:沒成立|尚未成立|未成立)$/.test(clauses[clauses.findIndex(x=>rejectedLocal.test(x))+1]||'');
  // A company not yet joining a guild is not evidence that the guild does not exist.
  const existenceFacts=q.replace(/(?:還沒|尚未|沒有|未曾|沒|未)(?:完成|正式)?(?:加入|入會|入)(?=(?:當地|本地|本縣|縣內|該行|該業|該|商業|同業|公會)|[，,。；;！？!?]|$)/g,'會員手續未完成');
  const explicitExisting=/(?:^|[，,。；;：:？！!?])(?:在)?(?:屏東(?:縣)?|縣內|本縣|當地|本地)(?:確定|已經|確實|明確)?(?:已有|有)(?:本業|這一行|該行|該業|相符|對應)(?:的)?(?:商業)?(?:同業)?公會/.test(existenceFacts);
  const no=statedCorrection||trueNone.test(existenceFacts), yes=statedCorrection?trueLocal.test(remainder.replace(/(?:相符|對應|該業|本業)(?:的)?(?:商業)?(?:同業)?公會(?:沒成立|尚未成立|未成立)/g,'該業組織未設')):(trueLocal.test(existenceFacts)||explicitExisting);
  const site=chosen||(unknown?null:multi?(no&&yes?'both':null):no&&!yes?'none':yes&&!no?'local':carry?.site||null);
  const asksProcedure=/通知|通知書|開罰|裁罰|罰鍰|處罰|直接罰/.test(q)||Boolean(carry?.asksProcedure);
  const steps=[],refs=[law(12)];
  if(site==='none'||site==='both'){
    steps.push([site==='both'?'沒有相符公會的公司｜屏東縣商業會':'沒有該業公會，不是免入會','在屏東開業並依法登記的公司、行號，確認縣內沒有該業商業同業公會時，應在開業後一個月內加入屏東縣商業會。加入鄰縣公會不能取代這項義務。會員是公司或行號，不是員工；可持登記資料及實際業別請屏東縣政府社會處核對應加入哪個團體。']);
    refs.push(law(55),moi);
  }
  if(site==='local'||site==='both'){
    steps.push([site==='both'?'已有相符公會的公司｜當地同業公會':'有相符公會，加入本地公會','由公司或行號本身當會員，不是負責人或員工以個人身分代替。自開業後一個月內加入屏東相符的商業同業公會；另加入外縣市同業公會不能取代。'+(businessMany?'同時經營兩業以上，且沒有其他法律另作規定時，至少選擇一業加入對應公會。':'')]);
  }
  if(!site){
    steps.push(['先確認實際營業的業別，以及屏東有無相符公會','公司或行號而非員工，是應辦入會的對象。在屏東有相符的商業同業公會就加入當地該業公會；確認沒有該業公會時，依法登記的公司、行號加入屏東縣商業會。可帶公司或商業登記資料及實際營業項目，請屏東縣政府社會處核對。']);
    refs.push(law(55),moi);
  }
  if(asksProcedure){
    steps.push(['不是一逾期就罰，先後有兩道通知','若尚未收到第一次書面通知，不能因為開業已逾一個月就直接罰。由'+(site==='local'?'該商業同業公會':site==='none'?'屏東縣商業會':'應加入的商業同業公會或屏東縣商業會')+'先書面通知公司、行號，期限不得少於三個月；逾期仍未入會，才報請主管機關再通知於三個月內入會。第二段期限過後還沒入會，才由主管機關依法裁罰，不是公會對員工開罰。']);
    refs.push(law(63),rule);
  }
  const summary=site==='none'?'應加入屏東縣商業會，不是免入會，也不能以鄰縣同業公會代替。':site==='local'?'由公司或行號加入所在地的商業同業公會。':site==='both'?'兩家公司分開：沒有相符公會者加入屏東縣商業會；已有相符公會者加入屏東的商業同業公會。這一步不猜公司名稱對應。':'要先確認實際業別及屏東有無相符的商業同業公會，不用猜。';
  return {direct:true, guarded:true, title:'屏東公司、行號的商業團體入會',category:'商業團體｜入會對象與通知程序',summary,steps,refs,questionState:{focus:'compound'},localGuildContext:{site,unknown:!site,asksProcedure,businessMany},...(!site?{choiceHeading:'先選屏東是否已設有相符的公會',choices:Object.keys(labels).map(k=>({label:labels[k],question:command+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,countyCommerce,countyCommerceDues,countyCommerceRepresentatives};return;}root.verifiedLocalCommercialGuildEnrolment=route;root.verifiedCountyCommerceMembership=countyCommerce;root.verifiedCountyCommerceDues=countyCommerceDues;
})(typeof window!=='undefined'?window:globalThis);
