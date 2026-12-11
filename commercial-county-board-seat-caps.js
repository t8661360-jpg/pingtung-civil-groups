(function(root){
'use strict';
const DIGITS='[0-9零一二兩三四五六七八九十百]{1,5}',N='('+DIGITS+')',U='(?:人|位|個|名|席|張)?';
function n(s){
 if(/^\d+$/.test(s))return Number(s);
 const chars='零一二三四五六七八九',d=x=>chars.indexOf(x==='兩'?'二':x);
 let last=null, sum=0, unit=1000;
 for(const c of s){
  if(c==='十'||c==='百'){let u=c==='百'?100:10;if(u>=unit)return null;sum+=(last??1)*u;unit=u;last=null;}
  else{if(d(c)<0||last!==null&&last!==0)return null;last=d(c);}
 }
 return sum+(last??0);
}
function number(text,patterns){
 for(const s of patterns){const m=text.match(new RegExp(s));if(m){const x=n(m[1]);if(Number.isSafeInteger(x)&&x>=0&&x<=9999)return x;}}
 return null;
}
const refs={
 guild:{title:'商業團體法第20條：商業同業公會理監事名額',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=20'},
 chamber:{title:'商業團體法第61條：商業會理監事名額',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=61'},
 companies:{title:'商業團體法第60條：公司行號直接會員產生的理監事名額',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno=60'}
};
const G='(?:屏東縣|縣內|縣(?:市)?級?|某業的縣)(?:的|這個)?商業同業公會|屏東[^。；！？]{0,10}商業公會|縣內(?:那個)?(?:單一)?行業公會';
const C='(?:屏東縣|本縣|縣(?:市)?)(?:商業會|商會)';
const cardName={guild:'縣（市）商業同業公會',chamber:'縣（市）商業會'};
// An explicit number of representatives is different from the expression 「代表一半」.
const repRe=['(?:全體|全數|全部|有效|共有|計有|共)?(?:會員)?代表(?:總數|數)?(?:人數)?(?:都|也是|也為|共有|共|為|有|是|變成?|改為|改成|降為|變到|只有|僅有)?'+N+'(?:人|位|個|名)',N+'(?:人|位|個|名)(?:有效)?(?:會員)?代表','(?:全體|有效|有|至少有)'+N+'(?:會員)?代表(?=[，。；！？]|$)'];
const peopleTag='直接(?:入會|會員|公司會員)|公司行號直接會員|(?:直接會員)?產生的';
function parse(s){
 const clean=s.replace(new RegExp('(?:不是|並非|並不是)'+N+U,'g'),'');
 const tag=clean.match(new RegExp(peopleTag));
 let ordinary=tag?clean.slice(0,tag.index):clean, company=tag?clean.slice(tag.index):'';
 if(tag){const t=company.match(/(?:該商業會|商業會原本|商業會應有|總席次|原本法定).{0,10}理事/);if(t){ordinary+='，'+company.slice(t.index);company=company.slice(0,t.index);}}
 const read=(v,job)=>number(v,[job+'(?:想設|計畫設|原來是|規劃|名額(?:是|為)?|總數(?:為|是)?|想選|要|有|改為|改成|是|的有|可以設到其中|可設到|設到|設|變為|變成|改|寫|想排|還能設)?'+N+U,'(?:章程(?:可|想)定|原訂|擬|想占|想訂|想定|想設|計畫設|想選|能設|可設|想排|設|選|排|定|與|及|跟)'+N+'(?:席|位|名|個|人|張)?'+job]);
 const companyRead=(job)=>read(company,job)??number(company,[N+U+job]);
 const head=ordinary.split(/[。？！]/,1)[0];
 const compact=head.match(new RegExp('章程(?:擬定|想訂|規劃|設|定)?'+N+U+'理事'+N+U+'監事'));
 const office=(job)=>(compact?n(compact[job==='理事'?1:2]):null)??read(head,job)??number(head,[N+U+job])??read(ordinary,job);
 return {rep:number(clean,repRe),director:office('理事'),monitor:office('監事'),cd:company?companyRead('理事'):null,cm:company?companyRead('監事'):null};
}
// Company delegates, seats won by that class, and the chamber's total seats are distinct.
function companyChamberFacts(text){
 const clause=text.split(/[，。；！？]/).filter(Boolean);
 const company=(c)=>/公司(?:、?行號)?(?:會員)?(?:這類|這一類|直接會員|合計)?(?:想派|只派|改派|派|只能派|限派|想選到|想選|選上|產生)/.test(c);
 const scoped=clause.find(c=>company(c)&&/(?:派|代表)/.test(c));
 const sending=scoped?number(scoped,['(?:想派|只派|改派|派|只能派|限派)'+N+'(?:位|名|人|個)(?:負責人|經理人?|職員|員工|出席代表|會員代表|代表)']):null;
 const totals=clause.filter(c=>/(?:本會|該會|商業會)(?:法定|合法|應設|應有|核定|總額)/.test(c)).join('，');
 const companySeats=clause.filter(c=>/公司(?:、?行號)?會員(?:這類|這一類|直接會員|合計)?(?:想選到|想選|選上|產生)/.test(c)).join('，');
 if(sending===null&&!companySeats)return null;
 const director=number(totals,['理事(?:總額|席次|名額)?(?:有|為|是)?'+N+U]);
 const monitor=number(totals,['監事(?:總額|席次|名額)?(?:有|為|是)?'+N+U]);
 const cd=number(companySeats,[N+'(?:人|位|名|席)理事','理事'+N+U]);
 const cm=number(companySeats,[N+'(?:人|位|名|席)監事','監事'+N+U]);
 const role=scoped?.match(/(?:想派|只派|改派|派|只能派|限派)[0-9零一二兩三四五六七八九十百]+(?:位|名|人|個)(負責人|經理人?|職員|員工)/)?.[1]??null;
 return {sending,director,monitor,cd,cm,role};
}
function companyChamberAnswer(f,old){
 if(!f)return null;
 const d={...old};for(const [k,v] of Object.entries(f))if(v!==null)d[k]=v;
 if(d.sending===undefined||d.cd===undefined&&d.cm===undefined)return null;
 const steps=[['先區分兩種會員代表','團體會員依負擔經費比例並依商業會章程產生代表；公司、行號直接會員每家限一人，由負責人或經理人充任。公司派幾人不是整會的代表總數。']];
 const result=[d.sending>1?'一家公司不能派'+d.sending+'位代表。':d.sending===1&&/負責人|經理/.test(d.role||'')?'若已是縣商業會合法的直接會員，派一位'+d.role+'符合代表名額和職務條件。':d.sending===1?'每家公司最多一位；還要確認是否由負責人或經理人充任。':'沒派代表就不計該公司的到會代表。'];
 for(const [k,total,label] of [['cd','director','理事'],['cm','monitor','監事']]){
  if(d[k]===undefined)continue;
  if(!d[total])result.push('還需確認商業會合法應有'+label+'總席次，不能用一家公司派的人數當分母。');
  else{const cap=Math.floor(d[total]/3);result.push('若'+label+d[total]+'席是合法應有總數，公司、行號直接會員合計最多產生'+cap+'席'+label+'；所問'+d[k]+'席'+(d[k]>cap?'超過':'未超過')+'。');}
 }
 steps.unshift(['按您提供的數字分開算',result.join('')]);
 steps.push(['商業同業公會是另一套','同業公會的公司、行號會員依會費等級及章程派一至七人，須為成年負責人、經理人或現職員，並符合其他法定資格。不要把這個範圍套到縣商業會的直接會員。']);
 return {direct:true,category:'商業團體｜代表與席次',title:'公司派一位代表，不等於全會只有一個代表',summary:result.join(''),steps,refs:[refs.companies,refs.chamber,{title:'商業團體法第15、16條：同業公會代表',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'}],commercialCountyBoardCapsContext:{companyChamber:d},questionState:{focus:'cross-commercial-county-board-seat-caps'}};
}
function route(input,prev){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'').replace(/[,.!?;:]/g,c=>({',':'，','.':'。','!':'！','?':'？',';':'；',':':'：'})[c]);
 const t=raw.replace(new RegExp('(?:不是|並非|不屬於|不問)(?:'+G+'|'+C+')(?=[，。；！？：]|$)','g'),'');
 if(!t||t.length>520||/工業同業公會|普通合作社|一般協會|職業公會|工會|聯合會|全國|省商業會|直轄市|高雄市|臺北市|台北市|罷免|辭職|解任|當選無效|候補|常務|監事會召集人|會費|勸募|股金|年資|國籍|表決|怎麼(?:修章|修改章程)|幾天(?:前)?通知|出席門檻|出席(?:夠|不足)|買賣|財產|決算|預算/.test(t))return null;
 const follow=prev&&/^(?:再更正|更正|補充|其實|只改|只更正)/.test(t)&&!/另問|換題|換新題|新題/.test(t);
 if((new RegExp(C).test(t)||follow&&prev?.companyChamber)&&!/另有.{0,18}商業同業公會.{0,14}(?:理事|監事)/.test(t)){
  const mixed=companyChamberAnswer(companyChamberFacts(t),follow?prev?.companyChamber:undefined);
  if(mixed)return mixed;
 }

 if(!/理事|監事/.test(t)||!/上限|席|名額|理事(?:想設|要)|監事要|超標|可行|超過|當上|代表變|代表是|理事椅|想定|名理事|位理事|可定.{0,10}理事|擬.{0,9}理事|會員代表從.{0,7}改/.test(t))return null;
 const parts=[...t.matchAll(new RegExp('(?<guild>'+G+')|(?<chamber>'+C+')','g'))];
 if(!parts.length)return null;
 const prefix=t.slice(0,parts[0].index);
 const shared=number(prefix,['(?:兩邊|兩個團體|兩種團體).{0,14}(?:代表|會員代表)(?:都|均|皆|是|為|有)?'+N+U,'(?:同樣)?(?:各有|各是|都有|一樣|兩邊都是|兩邊均為)'+N+'(?:人|位|個|名)(?:會員)?代表'])??(parts.length===1?number(prefix,repRe)??(follow?number(prefix,['全體(?:會員)?代表(?:人數|數)(?:為|是|改為|改成)'+N+'(?=[，。；！？]|$)']):null):null);
 const sharedDirector=parts.length>1?number(t,['(?:兩邊|兩個團體|兩種團體)(?:都|均|皆)(?:想設|想搞|要設|擬設|設)'+N+U+'理事','(?:可各選|各自可選|各選|均可選)'+N+'(?:位|席|名|人)理事']):null;
 const sharedMonitor=parts.length>1?number(t,['(?:兩邊|兩個團體|兩種團體)(?:都|均|皆)(?:想設|想搞|要設|擬設|設)'+DIGITS+U+'理事'+N+U+'監事']):null;
 const ctx=follow?Object.fromEntries(Object.entries(prev).map(([k,v])=>[k,{...v}])):{};
 let touched=false;
 for(let i=0;i<parts.length;i++){
  const m=parts[i],k=m.groups.guild?'guild':'chamber',s=t.slice(m.index+m[0].length,parts[i+1]?.index??t.length);
  const found=parse(s);
  if(follow){const update=number(s,['(?:會員)?代表(?:人數)?從(?:[0-9零一二兩三四五六七八九十百]{1,5})(?:位|人|名)?改(?:到|為|成)'+N+'(?:位|人|名|(?=[，。；！？]|$))']);if(update!==null)found.rep=update;}
  // A reference to the other organization with no new numerical facts leaves it alone.
  if(Object.values(found).every(v=>v===null)&&shared===null)continue;
  const next={...(ctx[k]??{})};
  for(const [f,x] of Object.entries(found))if(x!==null)next[f]=x;
  if(found.rep===null&&shared!==null)next.rep=shared;
  if(sharedDirector!==null){next.director=sharedDirector;if(sharedMonitor!==null)next.monitor=sharedMonitor;}
  if(next.rep!==undefined&&next.rep<1)continue;
  if(!next.director&&!next.cd&&next.cm===undefined&&next.rep===undefined)continue;
  if(next.cd!==undefined&&k!=='chamber')continue;
  ctx[k]=next;touched=true;
 }
 if(!touched)return null;
 if(!Object.values(ctx).some(v=>v.director>0||v.cd!==undefined||v.cm!==undefined)&&!/(?:理事|監事|理監事).{0,10}(?:席次|最多|上限|名額)/.test(t))return null;
 const partsOut=[],links=[];
 const credible=Object.entries(ctx).filter(([,d])=>d.director>0||d.cd!==undefined||d.cm!==undefined||d.rep>0);
 if(!credible.length)return null;
 for(const [k,d] of credible){
  const hard=k==='guild'?21:27, r=d.rep, upper=r?Math.min(hard,Math.floor(r/2)):hard;
  const result=[r?'有效會員代表'+r+'人：半數上限'+Math.floor(r/2)+'席、縣（市）級上限'+hard+'席，兩者取低，理事最多'+upper+'席。':'縣（市）級的理事上限是'+hard+'席，還不能超過全體會員代表的一半；未提供代表總數，不能只用'+hard+'席斷定足額。'];
  const validDir=d.director>0&&d.director<=upper;
  if(d.director>0)result.push('擬設理事'+d.director+'席，'+(validDir?(r?'未超過上述名額上限。':'未超過縣（市）級上限，但仍需核對全體代表人數。'):'超過上限，不可以。'));
  if(!r&&validDir)result.push('請補這個團體的全體有效會員代表總人數，不是出席人數。');
  if(d.monitor!==undefined&&validDir){const mcap=Math.floor(d.director/3);result.push('以'+d.director+'個合法理事席為前提，監事最多'+mcap+'席；所問'+d.monitor+'席'+(d.monitor<=mcap?'未超過這項比例。':'超過這項比例。'));}
  if(d.monitor!==undefined&&d.director>upper&&d.monitor>Math.floor(upper/3))result.push('即使合法理事席設到上限，監事最多也只有'+Math.floor(upper/3)+'席；所問'+d.monitor+'席仍超過上限。');
  if(k==='chamber'&&/(?:直接入會|直接會員)[^。！？；]{0,15}(?:公司|行號)[^。！？；]{0,10}(?:各派|派)[2-9二兩三四五六七八九](?:人|位|名|個)/.test(t)){
    result.push('已合法直接加入縣商業會的公司、行號，每家只能派一位代表，由負責人或經理人充任，不能各派兩位。');if(!links.includes(refs.companies))links.push(refs.companies);
  }
  if(k==='chamber'&&d.director!==undefined&&validDir){
    if(d.cd!==undefined){const cap=Math.floor(d.director/3);result.push('公司、行號直接會員合計產生的理事，以'+d.director+'個合法應有理事席計最多'+cap+'席；所問'+d.cd+'席'+(d.cd>cap?'超過上限。':'未超過上限。'));links.push(refs.companies);}
    if(d.cm!==undefined&&d.monitor!==undefined&&d.monitor>0&&d.monitor<=Math.floor(d.director/3)){const cap=Math.floor(d.monitor/3);result.push('公司、行號直接會員合計產生的監事，以'+d.monitor+'個合法應有監事席計最多'+cap+'席；所問'+d.cm+'席'+(d.cm>cap?'超過上限。':'未超過上限。'));if(!links.includes(refs.companies))links.push(refs.companies);}
  }
  if((!validDir&&d.director>0||d.director>0&&d.monitor>Math.floor(d.director/3))&&(d.monitor!==undefined||d.cd!==undefined||d.cm!==undefined))result.push('理事總額本身不符時，先依法調整，再依合法總額重算監事及直接會員的席次。');
  if(k==='chamber'&&(d.cd!==undefined&&d.director===undefined||d.cm!==undefined&&d.monitor===undefined))result.push('要算直接會員可產生幾席，還要知道該類職位合法的應有總席數，不能用會員代表人數當分母。');
  partsOut.push([cardName[k],result.join('')]);links.push(refs[k]);
 }
 return {direct:true,category:'商業團體｜縣級理監事名額',title:'各團體理監事席位及直接會員上限分開算',summary:partsOut.map(([k,v])=>k+'：'+v).join('\n\n'),steps:partsOut,refs:links,commercialCountyBoardCapsContext:ctx,questionState:{focus:'cross-commercial-county-board-seat-caps'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCommercialCountyBoardSeatCaps=route;
})(typeof window!=='undefined'?window:globalThis);
