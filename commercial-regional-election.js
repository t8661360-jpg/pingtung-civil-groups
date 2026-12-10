(function(root){
'use strict';
const law={title:'商業團體法第30、55、60條：地域預備會議和商業會代表',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0050100'};
const org=/商業(?:同業)?公會|同業公會/;
const chamber=/(?:屏東縣|縣(?:市)?)(?:商業會|商會)/;
const parts=/分區|地區|地域|預備會/;
const verb=/代表|選派|選出|平均|比例/;
const n='([0-9]{1,4}|[零一二兩三四五六七八九十百千]{1,6})';
function num(s){if(/^[0-9]+$/.test(s))return +s;let b=0,z=0,last=0;for(const x of s){const j={'十':10,'百':100,'千':1000}[x];if(j){z+=(last||1)*j;last=0;}else{b='零一二三四五六七八九'.indexOf(x==='兩'?'二':x);if(b<0)return null;last=b;}}return z+last;}
function pick(s,rs){for(const re of rs){const v=s.match(new RegExp(re))?.[1];if(v){const x=num(v);if(x>0)return x;}}return null;}
const card=(title,summary,steps=[],ctx)=>({direct:true,category:'商業團體｜地域分區與出席代表',title,summary,steps,refs:[law],questionState:{focus:'cross-commercial-regional-election',domain:'commercial-regional-election'},commercialRegionalElectionContext:ctx});
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|不問|並非)(?:普通|縣內)?(?:商業同業公會|同業公會|縣商業會|一般協會|合作社)/g,'');
 const a=org.test(t),b=chamber.test(t);
 const explicit=/商業團體法第(?:30|三十)條/.test(raw);
 if(!raw||raw.length>520||/工業同業公會|工業會|輸出業|全國商業總會|職業工會|信用合作社|合作社/.test(t))return null;
 if(explicit&&!a&&!b&&/一般協會|普通協會/.test(t))return card('一般協會不直接適用商業團體法第30條','不直接適用。第30條是商業同業公會的地域分區預備會議規則；一般協會請另看人民團體法及章程。');
 const follow=!!prev&&/^(?:更正|只更正|補充)/.test(raw)&&/第(?:30|三十)條|分區|甲|乙/.test(t);
 if(!(a&&parts.test(t)&&verb.test(t))&&!follow)return null;
 if(/一般協會|社區發展協會/.test(t)&&!follow)return null;
 const clean=t.replace(new RegExp('(?:不是|並非)'+n+'(?:位|人|名|個)?','g'),'');
 const first=b?clean.split(/另一邊|；乙|；另一|乙是|另一家/)[0]:clean;
 const head=first.split(/兩區原代表|各區原代表/)[0];
 const total=pick(head,['(?:有效)?會員代表(?:人數)?(?:共|有|總數為|改成|只有)?'+n+'(?:位|人|名|個)?',n+'(?:位|人|名|個)(?:有效)?(?:會員)?代表'])??(follow?prev.total:null);
 const hasCompany=b&&/(?:公司|行號).{0,16}(?:派|兩|二|2|幾個|幾位)|直接會員公司/.test(t)||follow&&!!prev.company;
 const hasOrganization=b&&/團體會員/.test(t)||follow&&!!prev.organization;
 const steps=[];
 let say;
 if(total===null)say='先確認全體有效會員代表總數，不是會員公司家數。超過三百位時，才依第30條辦理地域分區預備會議。';
 else if(total===300)say='只有剛好三百位時，不先把這個邊界當作已符合。請用有效代表名冊向主管機關核對第30條的適用，再決定分區。';
 else if(total<300)say='有效會員代表'+total+'位未達第30條所述門檻，不能直接用第30條辦分區代表大會。';
 else say='全體有效會員代表有'+total+'位，符合第30條的數量條件；可按地域先各開預備會，依原會員代表人數比例選出代表，再合開代表大會行使會員大會職權。不是各區一樣多，也不是各區自行取代大會。';
 steps.push(['商業同業公會',say]);
 if(total>300){
  const m=t.match(new RegExp('兩區原代表'+n+'(?:位|人|名)?(?:和|跟|與|、)'+n+'(?:位|人|名)?'));
  const seats=pick(t,['共選'+n+'(?:位|人|名|席)']);
  if(m&&seats){const u=num(m[1]),v=num(m[2]);if(u&&v&&u+v===total&&seats<=total){const s=seats*u/total;steps.push(['用兩區原代表比例計算',Number.isInteger(s)?'兩區各選 '+s+' 名和 '+(seats-s)+' 名；這是您提供的比例和總名額算出的結果。':'這組數字不能整除，先依適用的名額分配與取整規則確認，不自行選一邊進位。']);}}
 }
 if(hasCompany||hasOrganization)steps.push(['縣商業會另按會員種類',[(hasCompany?'直接入會公司、行號每家最多派一名負責人或經理人，不能派兩位。':''),(hasOrganization?'團體會員按其負擔經費比例，依商業會章程產生代表，不按地區平均。':'')].join('')]);
 return card('分區代表按原有效代表比例，不把三種代表混算',steps.map(x=>x[1]).join('\n'),steps,{total,company:hasCompany,organization:hasOrganization});
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialRegionalElection=route;
})(typeof window==='object'?window:globalThis);
