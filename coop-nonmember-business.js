(function(root){
'use strict';
const ref=(title,code,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+flno});
const refs=[ref('合作社法第3條之1','D0050112','3-1'),ref('合作社法施行細則第5條','D0050113',5),...([4,5,6,7].map(n=>ref('合作社業務提供非社員使用辦法第'+n+'條','D0050200',n)))];
const digit={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
function chinese(s){if(s==='十')return 10;if(s.includes('十')){const [a,b]=s.split('十');return (a?digit[a]:1)*10+(b?digit[b]:0);}return digit[s];}
function ratio(t){
 const clauses=t.split(/[。；;，,！？!?]/).filter(x=>!/^(?:不是|並非|不確定|不知道)|假設|如果超過|能不能用/.test(x));
 let n;
 for(const x of clauses){
  if(!/營業額|占|比例|降到|升到/.test(x))continue;
  for(const m of x.matchAll(/([0-9]+(?:\.[0-9]+)?)\s*(?:%|趴)|百分之([零一二兩三四五六七八九十]{1,3})|([一二兩三四五六七八九])成/g)){
   const v=m[1]?Number(m[1]):m[2]?chinese(m[2]):digit[m[3]]*10;if(Number.isFinite(v)&&v>=0&&v<=100)n=v;
  }
 }
 return n;
}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>450)return null;
 const chosen=raw.match(/^櫃檯確認非社員業務:(develop|commission)$/)?.[1];
 if(chosen&&!prior)return null;
 const t=raw.replace(/(?:不是|並非|不屬於)(?:信用合作社|信用社|信合社|保險合作社)(?=[，。；,;]|$)/g,'');
 if(/信用合作社|信用社|信合社|保險合作社|工業公會|商業公會|解散|清算|理事會代理/.test(t))return null;
 const intent=/(?:非社員|非會員|外面的人|外人|不是社員)/.test(t)&&/銷售|經營|營業額|業務|生意|買|提供|淨收益/.test(t);
 const correction=!chosen&&!!prior&&/^(?:更正|改一個條件|改成|補充|那)/.test(t)&&!/新題|換題|另外問/.test(t)&&/營業額|同樣|原本|不是委託|發展|比例/.test(t);
 if(!chosen&&!correction&&(!/合作社/.test(t)||!intent))return null;
 const clauses=t.split(/[。；;，,！？!?]/);
 const unneg=clauses.filter(x=>!/(?:不是|並非|沒有|非)(?:政府|公益團體|受託|受委託|受政府|委託)/.test(x)).join('；');
 const explicitCommission=/(?:政府|公益團體|公立學校).{0,12}(?:委託|代辦)/.test(unneg);
 const explicitDevelop=/(?:自己|本社|合作社|為了|為).{0,9}(?:發展|拓展)|發展需要/.test(t);
 const both=explicitCommission&&explicitDevelop;
 const scope=chosen||(both?'unknown':explicitCommission?'commission':explicitDevelop?'develop':correction?prior.scope:'unknown');
 const percent=chosen?prior.percent:ratio(t)??(correction?prior.percent:undefined);
 const cap=scope==='develop'?30:scope==='commission'?50:undefined;
 const plain=scope==='develop'?'為合作社自身發展：按當年度營業額不得超過30%。須經社員大會（或社員代表大會）決議通過，報主管機關備查。':scope==='commission'?'政府或公益團體委託代辦：先經主管機關許可，非社員業務不得超過當年度營業額50%。':'為自身發展是30%；政府或公益團體委託代辦是50%且須許可。不能只因通知上出現「委託」二字就用五成。';
 const summary=cap!==undefined&&percent!==undefined?(percent>cap?'按你提供的 '+percent+'%，超過 '+cap+'% 上限；大會通過也不能放寬。':'按你提供的 '+percent+'%，未超過 '+cap+'% 上限；只代表比例符合，仍須完成該類程序。')+' 非社員淨收益不得分給社員。':plain+' 非社員淨收益不得分給社員。';
 const context={scope,percent};
 return {direct:true,category:'普通合作社｜非社員業務',title:'非社員業務：比例、程序、分帳和收益分開看',summary,steps:[
 ['先分兩個例外，再看章程',plain+' 業務還須屬法定範圍並列入章程，不因有比例就能經營章程外事項。'],
 ['和社員業務分開記帳','非社員業務與社員業務應明確區分，會計應獨立。收入扣成本和按比例分攤的管銷費，才是這裡的業務收益。'],
 ['決算後的淨收益不能分紅','全數提公積金、公益金；公積金最多為這項業務收益10%，其餘提公益金，依規定用途使用。']
 ],refs,coopNonmemberBusinessContext:context,questionState:{focus:'coop-nonmember-business'},...(scope==='unknown'?{choiceHeading:'這一筆業務是為合作社發展，還是政府／公益團體委託？',choices:[{label:'為合作社發展',question:'櫃檯確認非社員業務:develop'},{label:'政府／公益團體委託',question:'櫃檯確認非社員業務:commission'}]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCoopNonmemberBusiness=route;
})(typeof window!=='undefined'?window:globalThis);
