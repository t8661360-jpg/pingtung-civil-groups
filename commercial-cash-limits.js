(function(root){
'use strict';
const law={title:'工商團體財務處理辦法第25條：收入存放、週轉金及付款',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno=25'};
const scope={title:'工商團體財務處理辦法第2、37條：適用及準用範圍',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050106'};
const exact={一萬元:10000,一萬:10000,一萬塊:10000,一萬整:10000,一萬零一:10001,一萬零一塊:10001,一萬零一元:10001,九千九百九十九:9999,九千九百九十九元:9999};
function amount(s){return /^\d+$/.test(s)?Number(s):exact[s];}
function answer(title,summary,steps,state){
 return {direct:true,guarded:true,category:'工商團體財務｜週轉金與日常付款',title,summary,steps,refs:[law,scope],commercialCashState:state,questionState:{focus:'commercial-cash-limits'}};
}
const cap=['週轉金的額度與保管','最高新臺幣10萬元，須經理事會通過，再交財務人員保管；11萬元超過上限。'];
const custody=['團體收入不能放個人帳戶','除依法留作週轉金外，應隨收隨存於銀行或中華郵政股份有限公司所屬郵局，不得存放於個人或其他公私企業。'];
const fullNum='(?:[0-9][0-9,]*(?:\\.[0-9]+)?(?:萬(?:元|塊)?(?:零[一二兩三四五六七八九0-9]+(?:元|塊)?)?|元|塊)?|[零〇一二兩三四五六七八九十百千萬]+(?:元|塊|整)?)';
function wholeMoney(raw){
 const t=raw.replace(/[,，]|(?:元|塊|整)$/g,'');
 if(/^\d+(?:\.\d+)?(?:萬(?:零[0-9一二兩三四五六七八九]+)?)?$/.test(t)&&!t.includes('零')){
  const n=Number(t.replace(/萬$/,''))*(t.endsWith('萬')?10000:1);return Number.isSafeInteger(n)&&n<=1e9?n:null;
 }
 const mixed=t.match(/^(\d+)萬零(\d+|[一二兩三四五六七八九])$/);
 if(mixed){const remainder=/^\d+$/.test(mixed[2])?Number(mixed[2]):mixed[2]==='兩'?2:'零一二三四五六七八九'.indexOf(mixed[2]);const n=Number(mixed[1])*10000+remainder;return n<=1e9&&remainder<10000?n:null;}
 const symbols='零一二三四五六七八九', scales={十:10,百:100,千:1000};
 let n=0, block=0, digit=0;
 for(const c of t){
  if(c==='萬'){n+=(block+digit)*10000;block=digit=0;}
  else if(scales[c]){block+=(digit||1)*scales[c];digit=0;}
  else {digit=c==='兩'?2:c==='〇'?0:/[0-9]/.test(c)?Number(c):symbols.indexOf(c);if(digit<0)return null;}
 }
 return n+block+digit;
}
function workedCash(t,last){
 if(/協會|不是.{0,5}(?:商業|公會|工商)|不要套|稅務/.test(t))return null;
 const groups=[...( /縣(?:\(市\))?商業會|商業會/.test(t)?['縣（市）商業會']:[]),...(/同業公會|商業公會/.test(t)?['商業同業公會']:[])];
 const correction=last?.worked&&/^(?:更正|補充|只改)/.test(t);
 if(!groups.length&&!correction)return null;
 if(!/週轉金|周轉金|零用款|零用金|留.{0,7}萬元/.test(t)&&!correction)return null;
 const capture=(s,p)=>{const a=s.match(new RegExp(p+'(?:新臺幣|新台幣|NT\\$)?('+fullNum+')'));return a?wholeMoney(a[1]):null;};
 const cashStart='(?:日常開支|平常一筆|(?:同一|這一|單|每|一)筆(?:日常)?(?:付款|開支|支出))(?:從'+fullNum+'改為|金額|是|剛好|超過|為|:|：){0,3}';
 const upper=/(?:日常開支|一般支出|平常一筆|一筆(?:日常)?(?:開支|支出))超(?:過)?/.test(t);
 const expense=upper?null:capture(t,cashStart);
 const specific=(name)=>{const found=[...t.matchAll(new RegExp(name+'(?:想|要|只|可|就|打算|保留|改|核|留|設|用|申請|放|為|:|：){0,8}('+fullNum+')(?=週轉金|周轉金|[、，,。；？]|$)','g'))].map(a=>wholeMoney(a[1]));return found.length===1?found[0]:null;};
 const generic=capture(t,'(?:週轉金|周轉金|零用款|零用金)(?:理事會|想|要|只|可|就|打算|保留|改|核|留|設|用|申請|放|為|:|：){0,12}');
 const caps=groups.length===2?[[groups[0],specific('(?:屏東)?縣(?:\\(市\\))?商業會')],[groups[1],specific('(?:商業)?(?:同業)?公會')]]:[[groups[0]??(correction&&/只問公會|公會只留/.test(t)?'商業同業公會':last?.groups?.[0])??'工商團體',generic??capture(t,'(?:想留|想保留|核|只留|想設|改為|改成|設)')]];
 if(expense==null&&!upper&&!caps.some(k=>k[1]!=null))return null;
 const fmt=n=>n.toLocaleString('en-US')+'元', lines=[];
 for(const [org,n] of caps)if(n!=null)lines.push(org+'的週轉金 '+fmt(n)+(n<=100000?'未超過10萬元上限，仍須理事會通過並交財務人員保管。':'超過10萬元上限，不能照這個金額留。'));
 if(expense!=null)lines.push(expense<=10000?'單筆日常開支 '+fmt(expense)+'在一萬元以下（含一萬元），可由週轉金付現。':'單筆日常開支 '+fmt(expense)+'超過一萬元，不可付現；應以劃線抬頭支票逕付受款人。');
 else if(upper)lines.push('單筆日常開支超過一萬元，不可付現；應以劃線抬頭支票逕付受款人。');
 if(/會長|理事長/.test(t))lines.push('不能用會長個人同意代理事會決議。');
 const next=[['週轉金額度與保管','最高10萬元，由理事會通過、交財務人員保管；日常單筆開支1萬元以下（含）可由週轉金付現。'],custody];
 if(/提款|提用存款|共同蓋章|用印/.test(t))next.push(['提款要三方共同蓋章','團體負責人、秘書長或總幹事及財務人員須於領款憑證共同蓋章。']);
 const a=answer('工商團體週轉金與單筆付款分開算',lines.join('\n\n'),next,{commercial:true,worked:true,groups});
 if(next.length>2)a.refs.push({title:'工商團體財務處理辦法第26條：提用存款',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno=26'});
 return a;
}
function route(q,last){
 const t=String(q||'').normalize('NFKC').replace(/[\s,，]/g,'');
 if(!t||t.length>320||/關帳|活動核銷|捐款收據|行政罰|工會|合作社|財團法人|薪資|補助/.test(t))return null;
 const worked=workedCash(String(q||"").normalize("NFKC").replace(/\s|(?<=\d),(?=\d)/g,""),last);if(worked)return worked;
 const intent=/(?:週轉金|周轉金|零用周轉金|現金|付現|支票|個人帳戶)/.test(t);
 if(!intent||!/付|支|開銷|開支|設.*萬|收入/.test(t))return null;
 const negatedOrg=/不是商業(?:同業)?公會|不是工商團體/.test(t);
 const explicit=!negatedOrg&&/商業(?:同業)?公會|工業同業公會|縣(?:\(市\))?商業會|工商團體/.test(t);
 const follow=last?.commercial===true&&/^(?:接剛剛|接上面|只更正|更正)/.test(t)&&!/不是工商|不是商業|改成一般協會|改成專技/.test(t);
 const confirmed=!/沒說|不確定|哪一種/.test(t)&&(explicit||follow);
 if(!confirmed){
  if(/一般(?:社會團體)?協會|普通協會/.test(t)&&!/沒說|不確定/.test(t))return null;
  if(!/公會|工商團體|商業會/.test(t))return null;
  return answer('先確認公會類別，不能一概套用','若是工商團體，日常開支單筆一萬元以下可由週轉金付現；超過一萬元依第25條不能付現。請補充公會立案類別，再確認可否適用或準用。',[],null);
 }
 const source=/更正.*?是(?!不是)/.test(t)&&t.includes('是')?t.slice(t.lastIndexOf('是')+1):t;
 const m=source.match(/一萬零一(?:塊|元)?|一萬(?:元|塊|整)?|九千九百九十九(?:元)?|(?<!\d)(9999|10000|10001|\d{4,7})(?!\d)/);
 const n=m?amount(m[0]):null;
 const text=Number.isFinite(n)?(n<=10000?'這筆日常開支是 '+n.toLocaleString('en-US')+' 元，未超過一萬元，可以在週轉金項下用現金支付。':'這筆日常開支是 '+n.toLocaleString('en-US')+' 元，超過一萬元，不能付現；依法以劃線抬頭支票逕付受款人。'):'日常開支每筆一萬元以下（含一萬元）可由週轉金付現；超過一萬元，依法以劃線抬頭支票逕付受款人，不得使用現金。';
 return answer('工商團體：日常開支一萬元是含本數',text,[cap,custody],{commercial:true});
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedCommercialCashLimits=route;
})(typeof window!=='undefined'?window:null);
