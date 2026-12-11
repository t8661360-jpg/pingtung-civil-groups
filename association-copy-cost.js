(function(root){
'use strict';
const ref=(n,t)=>({title:'個人資料保護法第'+n+'條：'+t,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno='+n});
const own=/(?:自己|本人|我的|我在|我以前|我個人|當事人|只給我|我退出)/;
const org=/(?:協會|社團法人|社會團體)/;
const paper=/(?:影本|複本|副本|複製本|閱覽|查閱|查詢|拿自己的|拿自己|拿我(?:的|自己))/;
const correction=/(?:更正|改正|訂正|改(?:錯的)?電話|修正聯絡資料)/;
const cost=/(?:收費|費用|必要成本|影印錢|影印成本|第14條|第十四條|繳(?:會費|欠款)|錢要我出)/;
const denyPaper=/(?:不(?:再|用)?申請|不要|不需要|已取消|取消|不辦|沒有要)(?:再)?(?:查詢|查閱|閱覽|複製本|複本|副本|影本)/;
function route(raw){
 let t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>420||!org.test(t)||!own.test(t)||!cost.test(t))return null;
 // A user may explicitly distinguish their own data from government-held information or a full roster.
 t=t.replace(/不是向(?:縣府|政府)調公文/g,'').replace(/不是要別人的名冊/g,'');
 if(/縣府|政府資訊|政府持有|合作社|同業公會|工會|監事查帳|全員名冊|整份名冊|刪除|停止蒐集|停止處理|停止利用|已外洩|資料外洩|報警/.test(t))return null;
 const corr=correction.test(t);
 const excluded=t.replace(/(?:影印成本|影印錢)/g,'');
 const copy=paper.test(excluded)&&!(corr&&denyPaper.test(excluded)&&/只剩|只要|只辦|已取消|更正剛才/.test(excluded));
 if(!copy&&!corr)return null;
 const steps=[];
 if(copy){
  steps.push(['本人查閱或複本','可酌收處理這項請求的必要成本，例如合理的複印成本；不是任意加收服務費。可要求說明收費項目與成本依據。協會不得把不相干的會費欠款當作准予本人查閱或取複本的條件。受理後 15 日內准駁；必要時最多再延 15 日，須書面告知原因。']);
 }
 if(corr){
  steps.push(['更正本人的錯誤資料','第 14 條的必要成本規定是針對查詢、閱覽或製給複本，不是只更正就能引用它收影印或複本費。更正受理後 30 日內准駁；必要時最多再延 30 日，須書面告知原因。']);
 }
 steps.push(['辦理方式','向保有資料的協會提出，請用正式、安全的方式核對身分與收件日。不要在公開聊天室或群組貼身分證、電話或全員名冊；這裡談的是自己的資料，不是取他人資料。']);
 return {direct:true,guarded:true,title:'本人資料的查閱費和更正期限要分開',category:'協會個資｜本人申請費用與期限',summary:steps.slice(0,-1).map(x=>x[1]).join(' '),steps,refs:[...(copy?[ref(10,'查詢、閱覽或複本')]:[]),...(corr?[ref(11,'更正、補充與刪除')]:[]),ref(13,'准駁與必要延長'),ref(14,'查詢、閱覽或提供複本的必要成本')],questionState:{focus:'association-own-copy-cost'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedAssociationOwnCopyCost=route;
})(typeof window==='undefined'?globalThis:window);
