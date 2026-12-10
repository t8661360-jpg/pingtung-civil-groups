(function(root){
'use strict';
const law=(title,code)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+code});
const ind=law('工業團體法第13、59、60條','D0050103'),com=law('商業團體法第12、62、63條','D0050100');
const industry=/工業同業公會|工業公會|工業會/;
const factory=/工廠|工業同業公會/;
const late=/逾期|延遲|超過.{0,8}(?:期限|入會)|過.{0,12}(?:期限|才.{0,4}入會)|晚.{0,6}(?:才)?入會|遲.{0,6}入會|後來.{0,8}(?:才)?加入|才去辦會員|還(?:沒有|沒)入會|還(?:沒有|沒)加入|仍未加入|未入會/;
const levy=/會費|補收|補算|追收|回算|回頭算|次月|隔月|頭一個月/;
const action=/逾.{0,4}六個月|逾.{0,4}6個月|逾.{0,4}一年|超過一年|限期|通知|停業|處分/;
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');if(!t||t.length>480||/合作社|工會|一般協會|出口公會|輸出業同業公會/.test(t))return null;
 const c=/商業同業公會/.test(t)&&/商號|行號|公司/.test(t)&&/沒有工廠登記|不是工廠/.test(t);
 const card=(title,summary,steps,refs)=>({direct:true,category:'團體入會｜逾期與欠費分流',title,summary,steps,refs,questionState:{focus:'cross-industrial-late-membership',domain:'industrial-late-membership'}});
 if(c&&/不加入|未依規加入|未入會|沒入會/.test(t)&&/工業.{0,8}停業|停業流程/.test(t))return card('商號逾期加入商業公會，不套工業停業','不能直接套工業團體法的停業程序。若符合商業公會法定入會條件，逾期未加入應按商業團體法第63條的書面通知、主管機關再通知三個月內入會及逾期罰鍰程序辦理，公會不能自己處分停業。',[],[com]);
 if(!industry.test(t)||!factory.test(t)||/商業同業公會|無相符公會|沒有相符公會|沒有工業同業公會|團體會員|哪個公會/.test(t))return null;
 const knownExisting=/(?:早已|已經|已)是.{0,12}會員|已入會|早就加入|已經加入/.test(t.replace(/不是.{0,5}已入會/g,''));
 if(knownExisting&&/欠.{0,12}會費/.test(t)&&/六個月|6個月/.test(t)&&/已有勸告|已勸告|勸告.{0,8}(?:未|沒|仍不)/.test(t))
  return card('已入會欠費六個月，現階段要警告','不能直接停權。這已是有效會員，欠章程會費滿六個月，且勸告後仍未繳，應先警告。滿九個月、經警告仍不履行，才是停權；不要套遲入會的追收或停業。',[],[ind]);
 if(knownExisting||!late.test(t))return null;
 const bills=levy.test(t),enforce=action.test(t)&&/停業|通知|處分/.test(t);if(!bills&&!enforce)return null;
 const steps=[];
 if(bills)steps.push(['逾期加入時，依章程才可補算','工業團體法第59條：依法應入會而遲加入，章程有規定時，可於加入時從開業的下一個月起補算應繳會費，與入會費一併繳納。開業當月不算；章程是否規定尚不清楚，就先核章程。這不是已入會後欠費。']);
 if(enforce)steps.push(['公會不直接命停業','工廠不依法加入、逾六個月，應先由工業團體報請團體主管機關通知限期加入。經通知逾一年仍未加入，工業同業公會或工業會理事會得決議，報請主管機關轉請目的事業主管機關處以停業；原因消滅依法撤銷。沒有主管機關先前通知，不能直接跳到停業。']);
 return card('工廠遲入會和會員欠費，是兩個程序',steps.map(x=>x[1]).join('\n'),steps,[ind]);
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedIndustrialLateMembership=route;
})(typeof window==='object'?window:globalThis);
