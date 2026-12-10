(function(root){
'use strict';
const ref=(title,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0020026&flno='+n});
const refs=[ref('政府資訊公開法第11條：補正',11),ref('政府資訊公開法第12條：准駁與第三人陳述',12),ref('政府資訊公開法第18條：部分限制與分離',18)];
const time=['機關決定的期限','由持有紀錄的機關正式受理申請之日起，15日內作出准駁決定；必要時最多再延15日。這不是要求一定於15日內交付全部原件。'];
const fix=['補正期限另算','申請方式或要件不備、可以補正時，機關通知申請人於7日內補正；不能補正或屆期未補正得駁回。這7日不等於機關的15日准駁期間，也不是一律加7日。'];
const third=['涉及第三人權益','應先書面通知該人、法人或團體在10日內表示意見；已表示同意公開或提供者免就此等10日。未陳述也不是當然拒絕，機關得依法作出准駁。'];
const red=['只限制依法不得公開的部分','有隱私等限制時應依法審查；可分離時提供其餘不受限制的內容。可指明希望遮蔽私人聯絡資料或簽名；不要在此上傳紀錄或個資。'];
function route(q,last){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');if(!t||t.length>420)return null;
 const startsNew=/^(?:新(?:的)?一題|新問題|另起一題|換題|重新問)/.test(t);
 const follow=!startsNew&&last?.governmentMinutes&&/^(?:接(?:著|上題|前題|剛剛)|只改|更正|那如果|所以)/.test(t)&&/利害人|第三人|准駁|表(?:示)?意見|補正|補件/.test(t);
 const current=t.replace(/(?:不是|並非|不是要|而不是)(?:要|在|想)?(?:向|跟|找)?(?:持有紀錄的)?(?:屏東縣政府|屏東縣府|縣政府|縣府|政府機關|一般協會|協會|本人|自己)[^，,；;。？?]{0,18}(?=[，,；;。？?]|$)/g,'');
 if(/(?:只|另外|也還|同時)要?.{0,3}(?:向協會|向合作社).{0,12}(?:查帳|本人資料|原始帳冊)/.test(current))return null;
 const agency=/縣府|縣政府|政府機關|主管機關/.test(current);
 const record=/開會(?:紀錄|記錄)|會議(?:紀錄|記錄)|大會(?:紀錄|記錄)/.test(current);
 const req=/申請|索取|調閱|要一份|給不給|可不可以給/.test(current);
 const has=/持有|手頭|手上|已(?:經)?有|收到|收存|取得|留存|作成|政府資訊公開法/.test(current);
 const procedure=/准駁|幾天|受理|(?:7|七)日|補正|補件|隱私|陳述|表(?:示)?意見|遮|延長|最多再拖/.test(t);
 if(!follow&&/(?:未持有|沒有持有|沒有這份|沒有這個紀錄|不確定誰|尚不知誰|沒說誰|政府沒這份)/.test(current))return null;
 if(!follow&&(!agency||!record||!req||!has||!procedure))return null;
 const agreed=/(?:已|已經|早就|明確)(?:先)?(?:明確)?同意(?:公開|提供)/.test(t)&&!/尚未同意|沒有同意|不同意|沒先同意/.test(t);
 const steps=[time,...(/補件|補正|(?:7|七)[天日]/.test(t)?[fix]:[]),...(/隱私|利害人|第三人|表(?:示)?意見|同意公開|沉默/.test(t)?[third,red]:[])];
 return {direct:true,guarded:true,category:'政府資訊｜縣府持有的會議紀錄',title:'向持有機關申請政府資訊，不是向協會索取本人個資',summary:agreed?'已表示同意公開的第三人，不用再先書面通知等十日；機關從受理起15日內准駁、必要時最多延15日，仍須依法審查。':'找實際持有紀錄的政府機關申請，不必先加入協會。正式受理後15日內准駁，必要時最多再延15日。',steps,refs,governmentMinutesState:{governmentMinutes:true},questionState:{focus:'government-minutes-request'}};
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedGovernmentMinutesRequest=route;
})(typeof window!=='undefined'?window:null);
