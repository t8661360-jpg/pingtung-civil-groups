(function(root){
'use strict';
const source=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const refs=[source('商業團體法第27條：召集程序','D0050100',27),source('商業團體法第28條：通知','D0050100',28),source('商業團體法第62條：商業會準用','D0050100',62)];
const labels={guild:'商業同業公會',chamber:'縣商業會'};
const dec={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
function number(s){if(/^\d+$/.test(s))return Number(s);if(s.includes('十')){const [a,b]=s.split('十');return (a?dec[a]:1)*10+(b?dec[b]:0);}return dec[s];}
const n='([0-9]{1,4}|[零一二兩三四五六七八九十]{1,3})';
function make(title,summary,steps,state,documents=refs){
 return {direct:true,guarded:true,category:'團體會務｜臨時大會請求與召集',title,summary,steps,refs:documents,commercialAssemblyRequestContext:state,questionState:{focus:'commercial-assembly-request'}};
}
function line(k,d){
 const base=Math.ceil(d.total/5);
 if(!Number.isInteger(d.total)||d.total<1||!Number.isInteger(d.request)||d.request<0||d.request>d.total)return [labels[k],'代表人數前後不一致，先核對該團體有效代表名冊與實際請求人數。'];
 const request=d.request>=base?'已達請求門檻':'未達代表請求門檻';
 return [labels[k],'有效代表 '+d.total+' 人，至少 '+base+' 人；'+d.request+' 人'+request+'。'+(d.board===true?'即使代表不足，監事會正式函請另是發動事由。':d.board===false?'一位監事個人來信不是監事會函請，不能因此補足門檻。':'')+'提出請求不等於可以自己召集或發通知。'];
}
const procedure=['正式召集與通知','依各團體理事會決議、由理事長召集；不能依法召集時主管機關得指定理事一人。一般須提前15日通知，緊急臨時會有已送達且能適時到會的例外。提前通知不等於開完期限，不直接套一般協會的收件後30日。'];
function paired(state){
 const steps=Object.entries(state).filter(([k])=>labels[k]).map(([k,d])=>line(k,d));
 return make('兩個團體分開核對請求及召集',steps.map(s=>s.join('：')).join(' '),[...steps,['門檻不跨團體合算','各用自己的有效會員代表名冊。同一人若在兩團各有代表資格，也各按該團請求作業。'],procedure],state);
}
function route(q,last){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>340||/工業|合作社|財團法人|公職|罷免|改選票數|出售會館/.test(t))return null;
 if(/^另起一題|^新題/.test(t)&&/一般協會/.test(t)&&/不是商業同業公會/.test(t)&&/(?:30|三十)天/.test(t)&&/(?:15|十五)天/.test(t)){
  return make('協會的收件與會前通知是兩個期限','要分開。一般協會合法請求送達理事長後30日內開完臨時會員大會；大會原則上是會前15日通知，不是從通知日開始算30日。',[
   ['緊急會議與未依法召集','緊急臨時會議有開會前一日送達例外；收件後逾期未開完，依規定可請主管機關指定一名理事召集。']
  ],null,[source('會務輔導辦法第15條：臨時會員大會','D0020094',15),source('人民團體法第26條：通知','D0050091',26)]);
 }
 if(/一般(?:社會團體)?協會|不是商業同業公會/.test(t))return null;
 if(last?.chamber&&last?.guild&&/^只改縣商業會/.test(t)&&/一位普通監事自己寫/.test(t)&&/沒有理事會認為必要/.test(t)){
  const a=t.match(new RegExp(n+'/'+n+'位有效代表請求'));
  if(a&&(last.chamber.total===null||number(a[2])===last.chamber.total)&&number(a[1])===last.chamber.request)return paired({...last,chamber:{...last.chamber,total:number(a[2]),board:false}});
  return null;
 }
 if(!/同業公會|縣商業會/.test(t)||!/(?:臨時(?:會員)?大會|加開大會)/.test(t))return null;
 const shared=t.match(new RegExp('各'+n+'位有效會員代表[,、]公會'+n+'人[、,]商業會'+n+'人請求'));
 if(shared&&/同業公會/.test(t)&&/縣商業會/.test(t)){
  const [total,guild,chamber]=shared.slice(1).map(number);return paired({guild:{total,request:guild},chamber:{total,request:chamber}});
 }
 const split=t.match(new RegExp('商業同業公會'+n+'位中有'+n+'位代表請求[;、,]縣商業會只有'+n+'位[,、]但監事會正式發函'));
 if(split&&/各要開/.test(t)){
  const [total,guild,chamber]=split.slice(1).map(number);
  // Do not infer the chamber denominator from the guild. The formal letter is enough to answer the known part.
  const g={total,request:guild};
  return make('公會的代表請求和商業會的監事會函請分開',line('guild',g)[1]+' 縣商業會已有監事會正式發函，這是另一個事由，不能把公會的有效代表人數套給商業會。',[line('guild',g),['縣商業會','已有監事會正式發函。若要另外判斷十一人代表請求是否達標，只需確認縣商業會自己的有效代表總數。'],procedure],{guild:g,chamber:{total:null,request:chamber,board:true}});
 }
 if(last?.chamber?.total===null&&last?.guild&&/^只改縣商業會/.test(t))return null;
 if(/縣商業會/.test(t)&&/同業公會/.test(t))return null;
 const s=t.match(new RegExp(n+'(?:位|個)有效(?:會員)?代表[,、](?:其中)?'+n+'(?:位(?:代表)?|個人|人)(?:代表)?(?:要求|請求|說想)'));
 if(!s)return null;
 const k=/縣商業會/.test(t)?'chamber':'guild',d={total:number(s[1]),request:number(s[2])};
 return make('請求開臨時大會，不等於自行召集',line(k,d)[1],[line(k,d),procedure],{[k]:d});
}
function countyOral(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>280||!/縣(?:市)?商業會/.test(t)||!/臨時會員代表大會/.test(t)||/同業公會|合作社|公會聯合會|一般協會.{0,10}(?:那場|這場)|改選|罷免|修章|決算/.test(t))return null;
 const s=t.match(new RegExp(n+'位(?:有效)?代表[,、，](?:正好|剛好|其中|有)?'+n+'位(?:代表)?(?:書面)?請求'));
 if(s&&/不能依法召集|無法依法召集|能請嗎|指定誰/.test(t)){
  const d={total:number(s[1]),request:number(s[2])};
  return make('縣商業會代表請求與召集人分開判斷',line('chamber',d)[1],[line('chamber',d),procedure],{chamber:d});
 }
 const denied=/(?:並無|沒有|不具|並非|不是|不確定)(?:真的|真正|有)?緊急|尚未(?:送達|通知)|不能(?:適時|及時)到會|未(?:經|有)理事會決議/.test(t);
 if(denied||!/緊急事故/.test(t)||!/理事會(?:已經|已|有|確實)(?:作成)?決議/.test(t)||!/(?:已送達|通知送達|通知已送達|送達而且)/.test(t)||!/(?:能|可)適時到會/.test(t)||!/前1日|前一日|同日|當[天日]/.test(t))return null;
 return make('縣商業會緊急臨時大會：不套協會前一日下限','按題述，有緊急事故、理事會已決議，通知已送達且代表能適時到會，符合第28條縮短通知的條件；沒有一律須前1日送達的限制。',[['召集、列席分開','由理事長依法召集，留存緊急事由、通知送達及能按時到會的證明。第28條是得報請主管機關派員列席，不是一律必須；仍須核對章程、其他適用規定及成會條件。'],['一般協會規則不同','一般人民團體法第26條的緊急臨時大會原則前一日送達；縣商業會依商業團體法第62條準用第28條，不套前一日規則。']],null);
}
if(typeof module==='object'&&module.exports)module.exports={route,countyOral};
else {root.verifiedCommercialAssemblyRequest=route;root.verifiedCountyChamberOralAssembly=countyOral;}
})(typeof window!=='undefined'?window:globalThis);
