(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const nRefs=[ref('人民團體法第3條：縣級主管機關','D0050091',3),ref('人民團體法第5條：組織區域','D0050091',5),ref('人民團體法第6條：跨區會址須核准','D0050091',6),ref('人民團體法第7條：同類團體與名稱','D0050091',7),ref('會務輔導辦法第8條：會址異動','D0020094',8)];
const gRefs=[ref('商業團體法第8條：同業籌組','D0050100',8),ref('商業團體法第9條：同一區域同類一會','D0050100',9),ref('商業團體法第10條：發起與成立','D0050100',10)];
const same=['普通協會可有同級同類第二個','沒有其他法律特別限制時，同一組織區域可有兩個以上同級同類協會，不因宗旨同類就禁止。'];
const name=['名稱即使不同也有禁用情形','不得與已許可團體同名，不得使人誤認與政府機關、政府捐助財團法人或營利團體有關，也不得使用歧視或仇恨字詞。'];
const office=['會址與組織區域分開','一般縣級協會原則上在主管機關所在地區設會址，想設於外縣市須先報原主管機關核准，不只是理事會通過後備查；搬址本身不會自動變更章程的組織區域或主管機關。異動另按原主管機關流程，涉及章程或法院登記事項再依各程序。'];
const authority=['縣級申請向縣（市）政府','題示縣級一般協會，籌組許可向所在地縣（市）政府；如屬屏東縣級就向屏東縣政府，並非直接向內政部申請。'];
function make(title,summary,steps,refs){
 return {direct:true,guarded:true,category:'團體籌組｜名稱、區域與會址',title,summary,steps,refs,questionState:{focus:'association-and-guild-name-scope'}};
}
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>350||/工業同業|信用合作社|財團法人要成立|成立分支|成立分會|分級組織|移轉法人登記|解散|合併/.test(t))return null;
 const guild=/商業同業公會/.test(t),sameZone=/同縣(?:市)?|同一縣(?:[（(]市[）)])?|同一區域|同一組織區域/.test(t);
 const sameTrade=/同一業別|同業別|同行業|同類|同業的|同一業/.test(t),second=/兩家|二家|兩個|二個|第二(?:個|家|會)|成立兩|再成立一家|再組一家/.test(t);
 if(guild&&sameZone&&sameTrade&&second){
  return make('同一區域的同類商業同業公會，以一會為限','不能照一般協會再成立第二家：同一區域內同類商業同業公會以一會為限；行政區域調整前已成立的，另有法定例外。',[['先核對區域與行業','不是名稱不同就能另設。查縣（市）區域、實際業別和既有公會；如涉及行政區域調整前的舊公會，請原主管機關核對成立時間與適用條件。']],gRefs);
 }
 if(!/一般(?:的)?(?:縣級)?(?:民間)?協會|普通(?:文化)?協會|縣級一般文化協會/.test(t)||guild)return null;
 const names=/名字|名稱|名稱.*相同|名號|重名/.test(t);
 const outside=/外縣|高雄|其他縣|跨縣/.test(t)&&/會址|地址/.test(t);
 const suggesting=/縣政府下屬|政府機關|營利企業關係|營利團體|誤認|名號/.test(t);
 if(names&&outside&&second)return make('協會同類可另設；名稱和會址另受限制','可再成立同級同類普通協會，但不能同名或讓人以為和營利團體有關。外縣會址須先核准，不等於改了組織區域。',[same,name,office,authority],nRefs);
 if(names&&suggesting&&/籌組|會址/.test(t))return make('不是只查重名；縣級協會由縣府主管','即使不重名，也不能用讓人以為與縣政府有關的名稱。縣級籌組向縣政府申請。',[name,authority,office],nRefs);
 if(names&&second&&!outside)return make('可有同類協會，不可和已許可團體同名','普通協會可另組同級同類團體，但名稱不能和已許可的團體相同。',[same,name],nRefs);
 return null;
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedAssociationAndGuildNameScope=route;
})(typeof window!=='undefined'?window:null);
