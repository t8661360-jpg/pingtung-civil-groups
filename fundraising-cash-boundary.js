(function(root){
'use strict';
const source={title:'公益勸募條例第18條：期滿徵信、備查及開支方式',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050138&flno=18'};
const pattern='(?:10,?000|9,?999|10,?001|[0-9][0-9,]{0,9}|一萬零一|一萬整|一萬|九千九百九十九)(?:元|塊)?';
function value(v){
 const s=v.replace(/[,，元塊]/g,'');
 if(/^[0-9]+$/.test(s)){const n=Number(s);return n>0&&n<=100000000?n:null;}
 return {一萬:10000,一萬整:10000,一萬零一:10001,九千九百九十九:9999}[s]??null;
}
function route(q,prior){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>320||/強迫|擅自|替.{0,8}借|借用|借支|借給|投資|私用|未(?:獲|經)許可|尚未許可|沒(?:有)?許可|許可撤銷|別的用途|變更計畫/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不問|不談)(?:在問|在講)?(?:一般協會|工商團體週轉金|商業團體週轉金|公益勸募款|公益勸募所得|公益勸募|週轉金)(?=[，,。.;；、?？]|而是|$)/g,'');
 const regime=/公益(?:勸募|募款)|勸募(?:活動所得|活動|款)|募到的錢/;
 const cash=/付現|現金|現鈔|匯款|支票/;
 const payment=/支出|開支|付款|付(?:款|現|一|[0-9])|匯給|開支票/;
 const corrected=!!prior&&/^(?:更正|補充|只改|那如果)/.test(raw)&&!/(?:不是|並非)(?:公益勸募|勸募款)|縣商業會|同業公會/.test(raw);
 if(/週轉金|縣商業會|同業公會/.test(t)||!cash.test(t)||!payment.test(t)||(!regime.test(t)&&!corrected))return null;
 const m=t.match(new RegExp('(?:支出|開支|付款金額|付款|付(?:一筆)?|正好|剛好)(?:正好|剛好|為|是|新台幣|新臺幣|NT\\$|:|：){0,4}('+pattern+')(?![0-9萬千百十])'));
 const n=m?value(m[1]):null;
 if(n==null&&!/一萬元以上|至少一萬|一萬元的門檻/.test(t))return null;
 let summary;
 if(n!=null&&n<10000)summary='單就這條付款規則，'+n.toLocaleString('en-US')+' 元未達 1 萬元，不因這一項而禁止付現。仍須照核准用途、相關規定及支出憑證辦理。';
 else summary=(n==null?'勸募所得的單筆開支達 1 萬元（含）':(n===10000?'剛好 1 萬元也算在內':n.toLocaleString('en-US')+' 元已達 1 萬元'))+'，不可以付現。應用支票，或經由郵局、金融機構匯款。';
 const steps=[];
 if(/到期|期滿|申報|備查|起算|徵信/.test(t))steps.push(['期滿後的備查不從付款日改算','自勸募活動期滿翌日起30日內，公告並公開徵信捐贈資料、勸募所得和收支報告，並報主管機關備查。晚幾天付款不改這個起算點。使用計畫執行完成後的另一項備查，另依第20條辦理。']);
 return {direct:true,guarded:true,category:'公益勸募｜支出方式與期滿備查',title:'勸募款的付款門檻含正好一萬元',summary,steps,refs:[source],fundraisingCashBoundaryContext:true,questionState:{focus:'cross-fundraising-cash-boundary'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
if(root)root.verifiedFundraisingCashBoundary=route;
})(typeof window==='undefined'?null:window);
