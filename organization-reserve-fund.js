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
const detail=/提列|提撥|提多少|(?:想|可|打算)提|年度收入|總共收|收入總額|總收入|最多|比例|額度|短絀|虧損|動用|動支|利息|孳息|專戶|帳戶|轉(?:帳|嗎|錢)|簽|同意|剩餘|結餘|年終|決算|列帳|核准|備查|併成/;
const amountText='([0-9,]+(?:\\.[0-9]+)?|[零〇一二兩三四五六七八九十百千]+)(萬元|萬|元)?';
function yuan(count,unit){
 const digits='零一二三四五六七八九', units={十:10,百:100,千:1000};
 let n=0,d=0;
 if(/^[0-9]/.test(count))n=Number(count.replace(/,/g,''));
 else {for(const c of count){if(c in units){n+=(d||1)*units[c];d=0;}else d=c==='兩'?2:c==='〇'?0:digits.indexOf(c);}n+=d;}
 n*=unit?.startsWith('萬')?10000:1;
 return n>=0&&n<=1e10&&Number.isSafeInteger(n)?n:null;
}
function workedSocialReserve(t,prev){
 if(/去年|上年度|明年|下年度|年度不同|美金|美元|外幣|餘萬|多萬|餘元|多元|預算收入|各年度/.test(t))return null;
 const follow=/^(?:更正|補充|只改|其他條件一樣)/.test(t);
 const bases=[...t.matchAll(new RegExp('(?:一般收入總額|收入總額|總收入|總共收(?:了)?|一共收(?:了)?|全年收入|當年收入|今年收入)(?:大約|合計|約|為|是|有|新臺幣|新台幣|NT\\$|:|：){0,4}'+amountText,'g'))];
 const proposed=[...t.matchAll(new RegExp('(?:改為|改成|打算提(?:列)?|想先挪|要拿|可提(?:列)?|想提(?:列)?|提列|提撥|提|先拿|先留|先挪|留)(?:新臺幣|新台幣|NT\\$|:|：){0,2}'+amountText,'g'))];
 const unique=xs=>[...new Set(xs.map(m=>yuan(m[1],m[2])).filter(x=>x!==null))];
 const b=unique(bases),p=unique(proposed);
 if(b.length>1||p.length>1)return null;
 const base=b[0]??(follow?prev?.calc?.base:null), requested=p[0]??(follow?prev?.calc?.requested:null);
 if(base==null&&requested==null)return null;
 const fmt=x=>x.toLocaleString('en-US')+'元';
 if(base==null)return {base,requested,summary:'上限以該年度收入總額的20%計算，不是用結餘。要判斷提列的'+fmt(requested)+'是否超額，請問該年度收入總額是多少？'};
 const max=Math.floor(base/5);
 if(requested==null)return {base,requested,summary:'依您提供的收入總額 '+fmt(base)+'，該年度提列上限是 '+fmt(max)+'（20%）。'};
 const status=requested>max?'不可以。':'就這項提列上限來看，可以。';
 return {base,requested,summary:status+' 按收入總額 '+fmt(base)+' 的20%計算，上限 '+fmt(max)+'；提列 '+fmt(requested)+(requested>max?'會超過上限 '+fmt(requested-max):'未超過上限')+'。不是用年度結餘計算。'};
}
function route(q,prev){
 const raw=norm(q);
 if(!raw||raw.length>530||/^(?:換一題|換題|新題|改問別的|另外一題)/.test(raw))return null;
 const t=raw.replace(/(?:不是|不問|不談|並非)(?:一般|普通|工商|商業|工業)?(?:協會|公會|社會團體)/g,'');
 if(/信用合作社|合作社|農會|漁會|工會|管委會|公寓大廈|基金會|退撫準備|勸募賸餘|解散|清算|出資|買股票|股票|個人賠|自己賠|自掏腰包|個人墊補/.test(t))return null;
 const pick=Object.keys(labels).find(k=>raw==='確認準備基金類型:'+labels[k]);
 if(pick&&!prev)return null;
 const a=/協會|社會團體/.test(t), b=/商業(?:同業)?公會|工業(?:同業)?公會|工商團體|工業會/.test(t);
 const follow=!!prev&&(pick||/^(?:補充|更正|那|這樣|所以|只說|只問|不是)/.test(raw)&&/基金|動支|提列|利息|孳息|理事長同意|先轉/.test(t));
 if(!follow&&!(reserve.test(t)&&detail.test(t)))return null;
 const both=a&&b;
 const org=pick||(both?'both':a?'social':b?'business':follow?prev.org:undefined);
 const mixed=!noGrant.test(raw)&&(grant.test(t)&&/剩|結餘|併|混|轉入/.test(t)||!!(follow&&prev.mixed));
 if(!follow&&!a&&!b&&!/團體|本會|公會|社團/.test(t))return null;
 const calc=org==='social'&&!mixed?workedSocialReserve(t,prev):null;
 const refs=[],steps=[];
 const card=(title,summary,choices=false)=>({direct:true,category:'團體財務｜準備基金與補助結餘',title,summary,steps,refs,
  questionState:{domain:'organization-reserve-fund',focus:choices?'cross-reserve-fund-org':calc?'cross-reserve-worked-amount':'cross-reserve-fund'},reserveFundContext:{org,mixed,...(calc?{calc}:{})},
  actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(choices?{choiceHeading:'立案文件上是哪一種團體？',choices:Object.values(labels).map(label=>({label,question:'確認準備基金類型:'+label}))}:{})});
 if(mixed){
  refs.push(county);
  steps.push(['補助結餘另行結算，不轉進準備基金','若這案適用屏東縣通案補助要點，補助經費剩餘應繳回；如另有專案規定，依原核定函找補助機關核對。補助的收支、結餘、繳回憑證和準備基金分列，不用同一筆款支付兩邊。']);
 }
 if(org==='social'||org==='both'){
  refs.push(soc);
  steps.push(['一般協會的準備基金：可提列，最多收入總額 20%','依社會團體財務處理辦法第15條，可逐年提列，每年最多為收入總額的20%，不是只對年度結餘算20%。基金本身和利息都要放專戶，理事會沒正式通過就不能動支。不是一般帳戶留下一筆款，就等於已正式提列準備基金。']);
  steps.push(['決算另外列基金，不憑理事長一人先轉','把基金收支、利息、提列和動支決議、支付及繳回憑證保存，年度會計報告有基金收支表。單有理事長口頭同意不能先轉。第15條沒有工商團體須報主管機關核准的同一規定；有其他法令、用途或補助限制時仍要另核對。']);
 }
 if(org==='business'||org==='both'){
  refs.push(bus);
  steps.push(['工商團體的會務發展準備基金：預算收入 4% 至 10%','依工商團體財務處理辦法第21條，按預算收入總額的4%至10%逐年提列；決算發生短絀時得不提列。這不是一般協會的20%，也不同於退撫準備基金。']);
  steps.push(['工商團體的動支有兩道程序','基金與利息按用途專戶存儲。依第22條，須先經理事會通過，再報請主管機關核准，才可動支。不能只憑理事長同意先轉，也不要把短絀例外當成動支許可。']);
 }
 if(org==='social')return card(mixed?'一般協會的準備基金與補助結餘不能混在一起':'一般協會準備基金：不超過收入總額 20%，理事會通過才動支',
   mixed?'不能把縣府補助餘款併入協會準備基金。補助結餘按原核定結算；準備基金本息另放專戶，須經理事會通過才可動支。':(calc?calc.summary+'\n\n':'')+'若這筆已正式提列為準備基金，利息跟基金一起專戶存儲；只有理事長同意不能提款或轉帳，須理事會通過。');
 if(org==='business')return card('工商團體準備基金：短絀可不提列，動支要報主管機關核准','會務發展準備基金一般按預算收入總額4%至10%逐年提列；決算短絀時可不提。已有基金要動支，仍須理事會通過並報主管機關核准。');
 if(org==='both')return card('一般協會與工商團體，準備基金要分別核對','兩種團體的提列基準不同；只有工商團體這項基金動支明定另須報主管機關核准，各案其他特殊規定另查。');
 steps.push(['先分帳，不先動用','分清是正式提列的準備基金、一般存款，還是必須依核定處理的補助款。團體種類還不清楚，不能套一個比例或核准流程。']);
 refs.push(soc,bus);
 return card('先確認團體種類，再判斷準備基金怎麼提、怎麼用','一般協會和商業或工業同業公會的額度、核准程序不同，先看立案資料。',pick!=='other');
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedOrganizationReserveFund=route;
})(typeof window==='object'?window:globalThis);
