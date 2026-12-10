(function(root){
'use strict';
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
const law=(title,code)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+code});
const soc=law('社會團體財務處理辦法第11、12、15條','D0050097');
const bus=law('工商團體財務處理辦法第2、5、21、22條','D0050106');
const county={title:'屏東縣補助經費作業要點第8點之一（見公告附件）',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const labels={social:'一般協會',business:'商業或工業同業公會',other:'其他或不確定'};
const grant=/補助(?:款|金|經費)?|核定(?:款|經費)/;
const noGrant=/(?:不是|不談|不問|沒有|不涉及)(?:在講|講|那筆|政府|縣府|計畫|這筆|上面){0,4}補助/;
const reserve=/準備基金|預備基金|備用基金|會務發展基金|自己.{0,9}(?:每年|逐年).{0,12}(?:備用|提列)|每年.{0,12}(?:備用|提列.{0,6}基金)/;
const detail=/提列|提撥|(?:想提|想留|要提)[0-9零一二兩三四五六七八九十百千]|提多少|最多|比例|額度|短絀|虧損|動用|動支|利息|孳息|專戶|帳戶|轉(?:帳|嗎|錢)|簽|同意|剩餘|結餘|年終|決算|列帳|核准|備查|併成/;
const digits='零一二三四五六七八九';
function whole(raw){
 const s=raw.replace(/^(\d{1,3}(?:,\d{3})+)$/,(v)=>v.replaceAll(',','')).replace(/兩/g,'二').replace(/^零(?=[1-9一二三四五六七八九])/,'');
 if(/^\d{1,12}$/.test(s))return Number(s);
 if(!/^[零一二三四五六七八九十百千]{1,8}$/.test(s))return null;
 let count=0, d=null,last=10000;
 for(const c of s){const u={千:1000,百:100,十:10}[c];if(u){if(u>=last)return null;count+=(d??1)*u;d=null;last=u;}else{if(d!==null&&d!==0)return null;d=digits.indexOf(c);}}
 return count+(d??0);
}
const token='((?:[0-9]{1,3}(?:,[0-9]{3})+萬?|[0-9零一二兩三四五六七八九十百千萬]+))(?:元|塊)?(?![,，][0-9])(?=$|[，、。；！？,;!?：:]|可以|還在|夠|當|為|做|能|要|理|且)';
function money(s){
 if(!s)return null;
 const parts=s.split('萬');if(parts.length===1)return whole(s);
 if(parts.length!==2||parts[1]&&!/^[零0]|[千百十]|^[0-9]{2,4}$/.test(parts[1]))return null;
 const major=whole(parts[0]),minor=parts[1]?whole(parts[1]):0;
 if(major===null||minor===null||minor>=10000)return null;
 const complete=major*10000+minor;return Number.isSafeInteger(complete)?complete:null;
}
function reserveAmounts(t,prev,usePrior){
 const incomes=[...t.matchAll(new RegExp('(?:年度|年|這年|今年|這一年)?(?:收入總額|總收入|年收入)(?:是|為|有|合計|共)?(?:新臺幣|新台幣)?'+token,'g'))];
 const after=t.replace(/(?:不是|並非)(?:準備基金)?(?:正好|剛好)?[0-9零一二兩三四五六七八九十百千萬]+(?:元|塊)?[、，,]/g,'');
 const want=[...after.matchAll(new RegExp('(?:想提列|想提|想留|要提列|要提|只知道想提|提準備基金|準備基金(?:改成|是|要提|想提))'+token,'g'))];
 let income=incomes.length===1?money(incomes[0][1]):null;
 let put=want.length===1?money(want[0][1]):null;
 if(usePrior&&incomes.length===0&&!/不知|不確定|改收|收入從|收入改/.test(t))income=prev?.income??null;
 if(usePrior&&want.length===0&&!/改提|提列額改/.test(t))put=prev?.put??null;
 return {income,put};
}
const fmt=n=>new Intl.NumberFormat('zh-TW',{maximumFractionDigits:1}).format(n);
function socialLimit({income,put}){
 if(put===null)return '';
 if(income===null)return '想提新臺幣'+fmt(put)+'元，要先核年度收入總額是否至少'+fmt(put*5)+'元。請補年度收入總額，不是結餘。';
 const cap=Math.floor(income/5);
 return '以年度收入總額新臺幣'+fmt(income)+'元計，整元提列上限是'+fmt(cap)+'元。所問'+fmt(put)+'元'+(put>cap?'超出上限'+fmt(put-cap)+'元，不能按此金額提列。':put===cap?'剛好達上限，這個金額未超額。':'未超額。')+'仍須另核該款項是否有專案用途等限制。';
}
const explicitBusiness=/商業(?:同業)?公會|商業會|工業(?:同業)?公會|工商團體|工業會/;
const businessMoney='([0-9一二兩三四五六七八九十百千萬零]+)(?:元|塊)?';
function businessAmounts(t){
 t=t.replace(/\b\d{1,3}(?:,\d{3})+\b/g,x=>x.replaceAll(',',''));
 const get=(start,source=t)=>{
  const values=[...source.matchAll(new RegExp(start+businessMoney+'(?![0-9一二兩三四五六七八九十百千萬零]|[.,][0-9]|元|塊)','g'))].map(m=>money(m[1])).filter(x=>x!==null);
  return new Set(values).size===1?values[0]:null;
 };
 const income=get('預算(?:的)?(?:收入(?:總額)?|進來|收入合計)(?:仍(?:然)?|是|為|共|有)?');
 const positive=t.replace(new RegExp('(?:不是|並非)(?:提列|提撥|提)?'+businessMoney+'[、，,]','g'),'');
 const put=get('(?:只提|想提|要提|提列|提撥|基金提|[甲乙](?:今年)?(?:可以|能否|能)?(?:只)?提|(?:^|[，,。])(?:更正)?(?:改)?提|是提|只放|想放|放)(?:剛好|正好)?',positive);
 const uncertain=/(?:不確定|不清楚|尚未確認|不知道|尚不知|有沒有|是不是|是否)[^。；;！？!?]{0,10}(?:短絀|虧損|虧)/.test(t)||/(?:如果|假設)[^。；;！？!?]{0,12}(?:短絀|虧損)/.test(t);
 const notShort=!uncertain&&(/(?:決算|年終)[^。；;！？!?]{0,8}(?:沒有|未|沒|無|不)(?:發生)?(?:短絀|虧損|虧)|沒有短絀/.test(t));
 const short=!uncertain&&!notShort&&/決算[^。；;！？!?]{0,9}(?:發生|確定|已經|有|呈現)?(?:短絀|虧損)|決算[^。；;！？!?]{0,6}(?:是虧|虧了)/.test(t);
 return {income,put,short,notShort,uncertain};
}
function businessLimit({income,put,short,notShort,uncertain}){
 const prefix=short?'決算已短絀，可不提列；已存基金動支仍須依法核准。':'';
 if(income===null)return prefix||(put===null?'':'請確認年度預算收入總額及決算是否短絀，不用決算結餘直接代算。');
 const min=Math.ceil(income/25),max=Math.floor(income/10);
 const calc='預算收入'+fmt(income)+'元，按整元計，通常提列範圍為'+fmt(min)+'至'+fmt(max)+'元。';
 if(short)return prefix+(put!==null&&put!==0?' 如仍選擇提列，須按規定範圍。':'')+' '+calc;
 if(put===null)return calc+(!notShort?' 若決算確定短絀，可以不提。':'');
 const result=put>max?'超出上限'+fmt(put-max)+'元，不可按此金額提列。':put<min?'低於一般提列下限'+fmt(min-put)+'元。'+(!notShort?'如確定決算短絀才可不提。':''):(put===max?'剛好到上限，未超額。':'在範圍內。');
 return calc+' 題述'+fmt(put)+'元'+result+(uncertain?' 請確認決算是否短絀。':'');
}
function businessCases(t){
 if(!/(?:[甲乙]商業|[甲乙](?:縣|市)商業會|隔壁商業同業公會)/.test(t))return [];
 const p=t.match(/甲(?=商業(?:同業)?公會|(?:縣|市)商業會)/);
 const q=t.match(/乙(?=商業(?:同業)?公會|(?:縣|市)商業會)/);
 if(p&&q&&p.index<q.index){
  const appendFor=who=>t.split(/[，,。；;？！!?]/).filter(k=>new RegExp('^'+who+'(?:今年)?(?:可以|能否|能|可不可以)').test(k)).join('，');
  const cut=t.indexOf('。',q.index);
  return [['甲團體',businessLimit(businessAmounts(t.slice(p.index,q.index)+'，'+appendFor('甲')))],['乙團體',businessLimit(businessAmounts(t.slice(q.index,cut<0?t.length:cut)+'，'+appendFor('乙')))]].filter(x=>x[1]);
 }
 const at=t.indexOf('隔壁商業同業公會');
 if(at>0){
  const main=businessLimit(businessAmounts(t.slice(0,at)));
  const second=t.slice(at);
  return [[t.slice(0,at).match(/(?:屏東)?縣商業會|商業同業公會/)?.[0]||'第一個團體',main],['商業同業公會',/如果.{0,5}決算短絀/.test(second)?'如果決算確定短絀，可以不提列；但不能因此跳過已存基金、利息的動支核准。':businessLimit(businessAmounts(second))]].filter(x=>x[1]);
 }
 return [];
}
function route(q,prev){
 const raw=norm(q);
 if(!raw||raw.length>530||/^(?:換一題|新題|改問別的|另外一題)/.test(raw))return null;
 const t=raw.replace(/(?:不是|不問|不談|並非)(?:在)?問(?:信用)?合作社(?:的)?公積金(?=[，。；！？,;!?]|$)/g,'').replace(/(?:不是|不問|不談|並非)(?:一般|普通|工商|商業|工業)?(?:協會|公會|社會團體)/g,'');
 if(/信用合作社|合作社|農會|漁會|工會|管委會|公寓大廈|基金會|退撫準備|勸募賸餘|解散|清算|出資|買股票|股票|個人賠|自己賠|自掏腰包|個人墊補/.test(t))return null;
 const pick=Object.keys(labels).find(k=>raw==='確認準備基金類型:'+labels[k]);
 if(pick&&!prev)return null;
 const cleanType=t.replace(/(?:不是|不問|不談|並非)(?:一般|普通)?(?:商業(?:同業)?公會|商業會|工商團體|社會團體|協會)(?=[，。；！？,;!?]|$)/g,'');
 const a=/協會|社會團體/.test(cleanType), b=explicitBusiness.test(cleanType)||/同業公會/.test(cleanType)&&/會務發展/.test(cleanType)&&!/職業|醫師|律師/.test(cleanType);
 const businessTopic=b&&(/(?:會務發展(?:準備)?(?:基金|那一包)|準備基金)/.test(cleanType)||/預算收入/.test(cleanType)&&/決算|沒有短絀/.test(cleanType)&&/(?:可以只提|要不要提|可以不提|是提剛好|不是提)/.test(cleanType)&&((/甲商業同業公會.*乙(?:縣|市)商業會/.test(cleanType))||prev?.org==='business'&&/^更正/.test(raw)));
 const follow=!!prev&&(pick||/^(?:補充|更正|那|這樣|所以|只說|只問|不是)/.test(raw)&&/基金|動支|提列|利息|孳息|理事長同意|先轉/.test(t));
 if(!follow&&!(reserve.test(t)&&detail.test(t))&&!(businessTopic&&/預算|短絀|虧|動支/.test(t)))return null;
 const both=a&&b;
 const bizCalculation=businessTopic?businessLimit(businessAmounts(cleanType)):'';
 const namedCases=businessTopic?businessCases(cleanType):[];
 const org=pick||(both?'both':a?'social':b?'business':follow?prev.org:undefined);
 const mixed=!noGrant.test(raw)&&(grant.test(t)&&/剩|結餘|併|混|轉入/.test(t)||!!(follow&&prev.mixed));
 if(!follow&&!a&&!b&&!/團體|本會|公會|社團/.test(t))return null;
 const amounts=org==='social'&&!mixed?reserveAmounts(t,prev?.amounts,follow&&prev.org==='social'):null;
 const limit=amounts?socialLimit(amounts):'';
 const refs=[],steps=[];
 const card=(title,summary,choices=false)=>({direct:true,category:'團體財務｜準備基金與補助結餘',title,summary,steps,refs,
  questionState:{domain:'organization-reserve-fund',focus:choices?'cross-reserve-fund-org':'cross-reserve-fund'},reserveFundContext:{org,mixed,amounts},
  actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(choices?{choiceHeading:'立案文件上是哪一種團體？',choices:Object.values(labels).map(label=>({label,question:'確認準備基金類型:'+label}))}:{})});
 if(mixed){
  refs.push(county);
  steps.push(['補助結餘另行結算，不轉進準備基金','若這案適用屏東縣通案補助要點，補助經費剩餘應繳回；如另有專案規定，依原核定函找補助機關核對。補助的收支、結餘、繳回憑證和準備基金分列，不用同一筆款支付兩邊。']);
 }
 if(org==='social'||org==='both'){
  refs.push(soc);
  if(limit)steps.push(['依已知年度總收入與提列額核算',limit]);
  steps.push(['一般協會的準備基金：可提列，最多收入總額 20%','依社會團體財務處理辦法第15條，可逐年提列，每年最多為收入總額的20%，不是只對年度結餘算20%。基金本身和利息都要放專戶，理事會沒正式通過就不能動支。不是一般帳戶留下一筆款，就等於已正式提列準備基金。']);
  steps.push(['決算另外列基金，不憑理事長一人先轉','把基金收支、利息、提列和動支決議、支付及繳回憑證保存，年度會計報告有基金收支表。單有理事長口頭同意不能先轉。第15條沒有工商團體須報主管機關核准的同一規定；有其他法令、用途或補助限制時仍要另核對。']);
 }
 if(org==='business'||org==='both'){
  refs.push(bus);
  if(namedCases.length)steps.push(...namedCases);
  steps.push(['工商團體的會務發展準備基金：預算收入 4% 至 10%','依工商團體財務處理辦法第21條，按預算收入總額的4%至10%逐年提列；決算發生短絀時得不提列。這不是一般協會的20%，也不同於退撫準備基金。']);
  steps.push(['工商團體的動支有兩道程序','基金與利息按用途專戶存儲。依第22條，須先經理事會通過，再報請主管機關核准，才可動支。不能只憑理事長同意先轉，也不要把短絀例外當成動支許可。']);
 }
 if(org==='social')return card(mixed?'一般協會的準備基金與補助結餘不能混在一起':'一般協會準備基金：不超過收入總額 20%，理事會通過才動支',
   mixed?'不能把縣府補助餘款併入協會準備基金。補助結餘按原核定結算；準備基金本息另放專戶，須經理事會通過才可動支。':limit+'若這筆已正式提列為準備基金，利息跟基金一起專戶存儲；只有理事長同意不能提款或轉帳，須理事會通過。');
 if(org==='business')return card('工商團體準備基金：短絀可不提列，動支要報主管機關核准',
    (namedCases.length?'分開核算各團體，不把一家的短絀用到另一家。':bizCalculation||'會務發展準備基金一般按預算收入總額4%至10%逐年提列；決算短絀時可不提。')+' 基金與利息按用途專戶存放；已有基金要動支，仍須理事會通過並報主管機關核准。');
 if(org==='both')return card('一般協會與工商團體，準備基金要分別核對','兩種團體的提列基準不同；只有工商團體這項基金動支明定另須報主管機關核准，各案其他特殊規定另查。');
 steps.push(['先分帳，不先動用','分清是正式提列的準備基金、一般存款，還是必須依核定處理的補助款。團體種類還不清楚，不能套一個比例或核准流程。']);
 refs.push(soc,bus);
 return card('先確認團體種類，再判斷準備基金怎麼提、怎麼用','一般協會和商業或工業同業公會的額度、核准程序不同，先看立案資料。',pick!=='other');
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedOrganizationReserveFund=route;
})(typeof window==='object'?window:globalThis);
