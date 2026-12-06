(function(root){
'use strict';
const law='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050124';
const repeal='https://gazette.nat.gov.tw/egFront/eguploadpubWrapper?file=%2FEG_FileManager%2Feguploadpub%2Feg032190%2Fch02%2Ftype2%2Fgov10%2Fnum1%2FEg.htm&metaid=168889';
const proposal='https://www.moi.gov.tw/News_Content.aspx?n=141&s=342653&sms=9082';
function route(raw){
 const t=String(raw||'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>540||!/(?:合作社|合作社法)/.test(t)||!/考核|考評/.test(t))return null;
 if(/信用合作社|信合社|儲蓄互助社|工會|公會|人民團體|一般協會|學校考核|職員考核|考核職員|個人考核|選舉異議|退社|股金|申請政府資訊/.test(t))return null;
 const form=/評定表|附表|附件|舊表|考核表|(?:哪|什麼|甚麼).{0,5}(?:份|張)?表|11502868382/.test(t);
 const draft=/草案|公開諮詢|預告|11502868381|勞動.{0,10}(?:違規|違反|甲等)|性別友善|SDGs|政策加分|前一會計年度/i.test(t);
 const year=/滿(?:1|一)年|未滿(?:1|一)年|登記|紙本|書面|實地|年度考核|是否還要|不用考核|取消考核|不辦考核/.test(t);
 const scores=[...new Set([...t.matchAll(/(?:^|[^\d.\-])((?:100|[1-9]?\d)(?:\.\d+)?)(?:分)(?![\d之鐘])/g)].map(x=>Number(x[1])).filter(n=>n<=100))];
 const digit='零一二三四五六七八九';
 for(const [,word] of t.matchAll(/(?<![零一二三四五六七八九十百])((?:一百|[一二三四五六七八九]?十[一二三四五六七八九]?|[零一二三四五六七八九]))分(?![之鐘])/g)){
  const [a,b]=word.split('十');
  const n=word==='一百'?100:b!==undefined?(a?digit.indexOf(a):1)*10+(b?digit.indexOf(b):0):digit.indexOf(word);
  if(!scores.includes(n))scores.push(n);
 }
 const scale=/幾等|哪個等級|哪一等|什麼等|怎麼分級|怎麼評等|甲等|乙等|丙等|丁等|優等|成績.{0,4}等級|評分/.test(t);
 if(!(form||draft||year||scores.length||scale))return null;
 const steps=[],refs=[{title:'現行合作社稽查考核及獎勵辦法第8、9條與附表',source:law}],summary=[];
 if(year||form){
  summary.push(form?'廢止的是舊的獨立評定表，不是取消合作社年度考核。':'現行規定仍有年度考核；以年度終了時是否核准成立登記滿一年為準。');
  steps.push(['什麼時候、怎麼考核','現行第8條：主管機關在每年度終了時，對核准成立登記已滿一年的合作社，依所報書類做書面考核，或派員實地考核，兩種方式擇一。到年度終了仍未滿一年的，不在該條所定年度考核對象內；不表示免除其他稽查。']);
 }
 if(form){
  steps.push(['使用哪一份表','全國法規資料庫的現行第9條有法規附表，主管機關依附表評分。2026 年 10 月 14 日內政部台內團字第 11502868382 號令即日廢止的是同名的獨立行政規則，不是現行第9條附表。若手邊文件沒有文號或版本，光看名稱無法判斷，先對照條文頁的附表及主管機關通知。']);
  refs.push({title:'行政院公報：2026年10月14日獨立評定表廢止令',source:repeal});
 }
 if(scale||scores.length){
  const grade=n=>n>=90?'優等':n>=80?'甲等':n>=70?'乙等':n>=60?'丙等':'丁等';
  const shown=scores.map(n=>n+' 分是'+grade(n)).join('、');
  if(shown)summary.push('依現行第9條，'+shown+'。');
  steps.push(['現行分數對照','90 分起為優等；80 至未滿 90 分為甲等；70 至未滿 80 分為乙等；60 至未滿 70 分為丙等；低於 60 分為丁等。實際成績以主管機關核定結果為準。']);
 }
 if(draft){
  summary.push('草案不是現行規定，不能只憑草案降等或加分。');
  steps.push(['草案與現行分開','內政部 2026 年 10 月 14 日另行預告第8、9條修正草案。前一會計年度的考核期間、重大勞動違規不得列甲等以上、性別友善及 SDGs 等加分，均是該預告提出的變更，不能當成已生效的評分規定；其他勞動法定義務仍須遵守。請以法規資料庫收錄的正式發布及生效資訊為準。']);
  refs.push({title:'內政部：第8、9條修正草案預告（不是正式修正）',source:proposal});
 }
 return {direct:true,guarded:true,category:'一般合作社｜年度考核',title:'合作社年度考核：分清現行辦法、廢止舊表與草案',summary:summary.join(' ')||'考核成績依現行第9條及其附表評定。',steps,refs,questionState:{focus:'compound'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCooperativeAssessmentCurrent=route;
})(typeof window!=='undefined'?window:globalThis);
