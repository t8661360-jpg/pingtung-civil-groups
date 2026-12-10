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
function route(q,last){
 const t=String(q||'').normalize('NFKC').replace(/[\s,，]/g,'');
 if(!t||t.length>320||/關帳|活動核銷|捐款收據|行政罰|工會|合作社|財團法人|薪資|補助/.test(t))return null;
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
