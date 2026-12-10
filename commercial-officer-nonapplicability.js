(function(root){
'use strict';
const source=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const law=(title,n)=>source(title,'D0050091',n);
const elect=(title,n)=>source(title,'D0050093',n);
const commercial=(title,n)=>source(title,'D0050101',n);
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>210||/工業|合作社|財團法人|同時問|另外問|賣會館/.test(t))return null;
 const make=(title,summary,steps,refs)=>({direct:true,guarded:true,category:'團體會務｜職務與程序分流',title,summary,steps,refs,questionState:{focus:'commercial-officer-nonapplicability'}});
 const association=/(?:是|我們|回到|一般)(?:一般)?(?:社會團體)?協會/.test(t)&&!/(?:不是|非)(?:一般)?(?:社會團體)?協會/.test(t);
 if(association&&/商業團體法第(?:66|六十六)條/.test(t)&&/撤換理事|罷免理事|理事(?:的)?罷免/.test(t)&&/套|用|依/.test(t)){
  return make('一般協會罷免理事不套商業團體法','不能直接套用商業團體法第66條。一般協會依人民團體法及人民團體選舉罷免辦法辦理；提案與表決是兩道關卡。',[
   ['提案','就任未滿六個月不得提出罷免。符合法定事由時，書面載明理由，由選舉人總數三分之一以上簽署，向團體提出並副知主管機關。'],
   ['表決','原選任的會員（代表）大會，要有應出席人數過半出席，並取得出席人數三分之二以上同意。不能直接照搬商業團體的提案或出席數字。']
  ],[law('人民團體法第22條：罷免事由',22),law('人民團體法第27條：大會門檻',27),elect('人民團體選舉罷免辦法第30條：書面簽署',30),elect('人民團體選舉罷免辦法第34條：召集與表決',34)]);
 }
 if(association&&/商業團體法施行細則第(?:28|二十八)條/.test(t)&&/理事長/.test(t)&&/不開理事會|未召集理事會|沒開理事會/.test(t)){
  return make('一般協會不套商業團體細則第28條','一般協會依人民團體法第30條；理事長無正當理由不召開理事會超過兩個會次時，應由主管機關解除理事長職務並另行改選。',[
   ['先查是否確實沒召集','區分無正當理由未召集與已依法召集但流會；解除理事長不表示一般理事席次同時出缺。']
  ],[law('人民團體法第30條：無正當理由未召集',30)]);
 }
 const nonCall=/商業(?:同業)?公會/.test(t)&&!/一般協會|(?:不是|非)商業(?:同業)?公會/.test(t)&&/理事長/.test(t)&&/理事會/.test(t)&&/已依法召集/.test(t)&&/出席不足(?:而)?流會/.test(t)&&/不是(?:沒有|沒|未)召集/.test(t)&&/第(?:28|二十八)條/.test(t);
 if(nonCall){
  return make('依法召集後流會，不是無故未召集','不能僅憑這幾次流會按施行細則第28條解除理事長職務。題述已依法召集，因出席不足流會，和無故未召集不同。',[['各會次留證','保留通知、簽到與流會紀錄；若另有無故未依法召集的會次，再分開核對是否超過兩個會次。']],[commercial('商業團體法施行細則第28條',28)]);
 }
 return null;
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCommercialOfficerNonapplicability=route;
})(typeof window!=='undefined'?window:globalThis);
