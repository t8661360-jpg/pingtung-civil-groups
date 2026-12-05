(function(root){
'use strict';
const act=(name,n)=>({title:name,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const city='(?:[一-龥]{0,3}(?:縣|市)商業會|縣市商業會)';
const guild='商業同業公會';
function route(q,tally,mortgage,prior,correctedOrganization){
 const t=correctedOrganization?.(q)??String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>280||!t.includes(guild)||typeof tally!=='function'||typeof mortgage!=='function')return null;
 if(/(?:^|[,，。；;!?])(?:不是|並非|不問)(?:[^，,。；;!?]{0,7})(?:縣商業會|市商業會|商業同業公會)|合作社|一般協會|職業公會|工業|聯合會|商業總會|代理|委託|改選|修章|章程|監事會|理事會|兩個普通案|另兩案|會員資格|法定通知/.test(t))return null;
 let source=t;
 const correction=t.match(/^(?:更正|我更正)[:：](?:只是|只有)公會的(?:普通案|一般案)(?:同意票|贊成票)由(\d{1,5})改成(\d{1,5})(?:票)?[,，]另外那一件商業會設定抵押不變[。；;](?:商業同業公會)(\d{1,5})個有效代表[,，、](\d{1,5})個到[,，]兩件各怎樣[?？]?$/);
 if(correction){
  const [,prev,v,total,present]=correction.map((x,i)=>i===0?x:Number(x));
  if(!prior||prev!==prior.yes||total!==prior.total||present!==prior.present||v>present)return null;
  source='商業同業公會有'+total+'位有效代表，'+present+'位出席，普通案'+v+'票同意，是否通過；'+prior.property;
 }
 const pieces=source.split(/[；;。！？?]+/).filter(Boolean);
 // In a corrected question, a standalone meeting label can precede the numbers.
 if(correctedOrganization?.(q)&&pieces.length===3&&/^商業同業公會會員(?:代表)?大會$/.test(pieces[0])&&/^\d/.test(pieces[1])){
  pieces.splice(0,2,pieces[0]+','+pieces[1]);
 }
 if(pieces.length!==2)return null;
 const group=pieces.filter(s=>s.includes(guild)&&!new RegExp(city,'u').test(s));
 const property=pieces.filter(s=>new RegExp(city,'u').test(s)&&!s.includes(guild)&&/抵押|設定他項權利|[押壓]給銀行|銀行作保/.test(s)&&!/購置|出售|轉讓|租借|追問|先借|受贈/.test(s));
 if(group.length!==1||property.length!==1||!/(?:普通|一般)(?:議案|提案|案)/.test(group[0])||!/\d/.test(group[0]))return null;
 const x=tally(group[0].replace(/(\d+(?:位|名|人|個)到)(?=、)/g,'$1,')),y=mortgage(property[0]);
 if(x?.commercialAssemblyVotesContext?.mode!=='ordinary'||!y?.steps?.some(s=>s[0].startsWith('設定抵押')))return null;
 const bx=['商業同業公會｜一般議案',x.summary],by=['縣（市）商業會｜設定抵押',y.summary];
 const ordered=pieces[0]===group[0]?[bx,by]:[by,bx];
 return {direct:true,category:'商業團體｜兩個團體分開判斷',title:'公會表決與縣市商業會抵押，分開處理',
 summary:ordered.map(z=>z[0]+'：'+z[1]).join('\n'),splitMortgageVoteContext:{...x.commercialAssemblyVotesContext,property:property[0]},steps:[...ordered,...(x.steps??[]),...y.steps.filter(s=>s[0].startsWith('設定抵押'))],refs:[...x.refs,...y.refs,act('商業團體法第 62 條：商業會準用規則',62)],questionState:{focus:'commercial-property-and-assembly-votes',domain:'guild'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCommercialMortgageVoteSplit=(q,prior)=>route(q,root.verifiedCommercialAssemblyVotes,root.verifiedCommercialPropertyMortgage,prior,root.verifiedCorrectedCommercialOrganization);
})(typeof window!=='undefined'?window:globalThis);
