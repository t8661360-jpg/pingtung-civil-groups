'use strict';
(function(root){
const groupPattern='縣(?:市)?商業會|(?:屏東縣)商業會|商業同業公會|同業商業公會|同業公會|(?:縣|市)商業會|一般(?:立案)?(?:社會團體|協會)|(?:普通|一般)合作社';
const bodyPattern='理事(?:會)?[與和及跟、/]監事會|理監事會|(?:兩邊|兩會)(?=.{0,10}各開)|理事會|監事會|理事那邊|監事那邊|理事(?=才|已|隔了|差|逾|剛)|監事(?=才|已|隔了|差|逾|剛)';
const elapsedPattern='(?:[0-9]{1,2}|十[一二三四五六七八九]?|[一二兩倆三四五六七八九])個?月(?![0-9日號])';
const elapsed=new RegExp(elapsedPattern);
const paired=/理事(?:會)?[與和及跟、/]監事會|理監事會|兩邊|兩會/;
const timeIntent=/沒開|未開|沒召開|上一次|多久(?:沒|未|要|至少|才開)|頻率|幾個月|開一次|各開|各開一次|有過嗎|符合|定期|逾期|逾(?:[0-9一二三四五六七八九十兩]+)個?月|超過|過期|期限|補日期|還差|尚差|合(?:併|成)|算兩個/;
const excluded=/工業(?:會|團體|公會)|工會|職業(?:工會|團體|公會)|虛擬資產|全國商業|直轄市商業|商業總會|會員(?:代表)?大會|社員(?:代表)?大會|國際性|特殊章程|章程(?:要求|明定|每|訂|規定)|流會|書面連署|函請|罷免|改選|任期|停權|財務|財報|收支|欠費|委託|代理|出席|表決|選理事長|開業|章程修正/;
const data={
 guild:{label:'商業同業公會',max:3,law:31},
 chamber:{label:'縣（市）商業會',max:3,law:62},
 social:{label:'一般社會團體',max:6,law:43},
 coop:{label:'普通合作社',max:3,law:45}
};
const key=s=>/合作社/.test(s)?'coop':/同業/.test(s)?'guild':/商業會/.test(s)?'chamber':'social';
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const month=q=>{const m=q.match(elapsed)?.[0]?.replace(/個?月$/,'');if(!m)return null;if(/^\d+$/.test(m)){const n=Number(m);return n>0?n:null;}const nums='一二三四五六七八九';if(m==='兩'||m==='倆')return 2;if(m==='十')return 10;return m.startsWith('十')?11+nums.indexOf(m[1]):1+nums.indexOf(m);};
const unknownMonth=/不(?:知道|清楚|確定|明).{0,15}(?:上次|多久|何時|日期|哪天|何日)|(?:上次|哪天|何時|日期).{0,12}不(?:知道|清楚|確定|明)|日期未確認|記不清|尚未查到/;
const relation=(before,after)=>{
 if(/差(?:[0-9一二三四五六七八九十兩]+)天剛滿$/.test(before))return 'unknown';
 const lower=/(?:還差|尚差|只差|差)(?:[0-9一二三四五六七八九十兩]+)(?:個)?(?:天|日)(?:才|未|就)?(?:滿)?$|(?:不足|不到|未滿|不滿|少於|未達|小於|差一點|快滿|快到|還沒滿|尚未滿|倆月不到|還不到)(?:滿)?$/.test(before)||/^(?:尚未滿|不到|未滿|還不滿)/.test(after);
 const higher=/(?:大於|逾|超過|超出|已過|多於|逾越)(?:了)?$/.test(before)||/^(?:又(?:多)?|加(?:上)?|再多|多(?:了)?|零)(?:[0-9一二三四五六七八九十兩]+)(?:個)?(?:天|日)|^(?:多|有餘)(?=[，,；;。？！?、還未沒]|$)/.test(after);
 return lower&&higher?'unknown':lower?'less':higher?'more':/(?:至少|不低於)$/.test(before)||/^以上/.test(after)?'atLeast':'exact';
};
function scan(t){
 const re=new RegExp('('+groupPattern+')|('+bodyPattern+')','g');
 let group=null;const found=[], tokens=Array.from(t.matchAll(re));
 for(let i=0;i<tokens.length;i++){
  const v=tokens[i];
  if(v[1]){group=key(v[1]);continue;}
  if(!group)continue;
  const roles=paired.test(v[2])?['理事會','監事會']:[/^理/.test(v[2])?'理事會':'監事會'];
  const span=t.slice(v.index+v[0].length,tokens[i+1]?.index??t.length).split(/[；;。？！?]/)[0];
  // A negated old duration must not beat the corrected positive statement.
  const cleaned=span.replace(new RegExp('(?:不是|並非)'+elapsedPattern+'(?:一次)?[，,、]?(?:實際|其實|改成|更正為)?','g'),'')
     .replace(/每季(?=開|一次|[，,、；;]|$)/g,'每三個月').replace(/半年度?(?=才開|開|一次|[，,、；;]|$)/g,'六個月');
  const primary=cleaned.replace(/^[，,、：:]+/,'').split(/[，,、]/)[0];
  const match=primary.match(elapsed);
  const n=match?month(match[0]):null;
  if(n===null&&!unknownMonth.test(primary)&&!/(?:多久|頻率|幾個月|多常)/.test(span))continue;
  const mode=n===null?(unknownMonth.test(primary)?'unknown':'rule'):relation(primary.slice(0,match.index),primary.slice(match.index+match[0].length));
  for(const role of roles)found.push({group,role,n,mode});
 }
 return found.filter((x,i)=>x.mode!=='rule'||!found.some((y,j)=>x.group===y.group&&x.role===y.role&&(y.mode!=='rule'||j<i)));
}
function answer(raw,prior){
 const s=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const prompt=s.replace(/(?:不是問|不問)(?:會員(?:代表)?大會|社員(?:代表)?大會)(?=[，,；;。？！?]|$)/g,'');
 if(!s||s.length>420||/^(?:換(?:新)?(?:一)?題|另問|改問)/.test(s)||excluded.test(prompt)||/不同.{0,5}(?:縣市|同業公會)|兩(?:個|家)同業公會|(?:甲|乙)公會.{0,25}(?:另有|另一個)(?:甲|乙)?公會/.test(s))return null;
 // Do not interpret explicit negations of a type as a second organization.
 const t=prompt.replace(/(?:不是|不是問|並非|不問)(?:一般(?:立案)?(?:社會團體|協會)|商業同業公會|縣商業會|普通合作社)(?=[，,；;。或也])/g,'');
 const follow=prior?.scope==='commercial-meeting-frequency'&&/^(?:只更正|更正|(?:只)?(?:再)?補充|只改)/.test(t);
 const collective=t.match(/(?:兩邊|兩家|兩個團體|兩會)(?:都)(?:是|想|要|打算|規劃)?(?=(?:理事會|監事會|理監事會))/);
 let items=scan(t);
 // 合開不是兩場；只接單一明示商業團體、只問開會頻率的問法。
 const explicitGroups=[...new Set([...t.matchAll(new RegExp(groupPattern,'g'))].map(m=>key(m[0])))];
 const onlyJoint=/(?:只(?:有|開|搞|辦)|能否|可否|可以).{0,24}(?:聯席|合開|同一桌)|(?:聯席|合開|同一桌).{0,28}(?:算|就好|取代)/.test(t);
 let jointHandled=false;
 const bothRoles=/(?:理事會|理事).{0,10}(?:監事會|監事)|理監事會/.test(t);
 if(!follow&&!items.length&&explicitGroups.length===1&&['guild','chamber'].includes(explicitGroups[0])&&onlyJoint&&bothRoles&&
    /一季|每季|整季|三個月|定期/.test(t)&&!/紀錄|通知|寄|送|報備|權限|票數|法定人數|辭職/.test(t)){
  items=['理事會','監事會'].map(role=>({group:explicitGroups[0],role,n:null,mode:'rule'}));
  jointHandled=true;
 }
 // 只在兩種商業團體共用一個明確的計畫頻率時複製到四場。
 const common=t.match(/兩邊都(?:是|想|要|打算|規劃)?每?(半年|六個月|三個月)(?:才)?各開一次理事(?:會)?[與和及跟、/]監事會/);
 if(!follow&&!items.length&&common&&explicitGroups.length===2&&explicitGroups.includes('guild')&&explicitGroups.includes('chamber')&&!/紀錄|通知|報備|權限|票數|辭職/.test(t)){
  items=explicitGroups.flatMap(group=>['理事會','監事會'].map(role=>({group,role,n:common[1]==='三個月'?3:6,mode:'plan'})));
 }
 if(!follow&&collective){
  const groupHits=[...new Set([...t.slice(0,collective.index).matchAll(new RegExp(groupPattern,'g'))].map(m=>key(m[0])))];
  if(groupHits.length===2&&groupHits.includes('guild')&&groupHits.includes('chamber')){
   const stated=scan('縣商業會'+t.slice(collective.index+collective[0].length));
   if(stated.length&&stated.every(m=>m.group==='chamber'))items=groupHits.flatMap(group=>stated.map(m=>({...m,group})));
  }
 }
 if(follow){
  const correction=scan(t.split(/[，,；;](?=(?:其餘|其他|理事會仍|監事會仍))/)[0]);
  const candidates=items.length===1?items:correction;
  if(candidates.length!==1||candidates[0].mode==='rule')return null;
  const v=candidates[0],idx=prior.items.findIndex(x=>x.group===v.group&&x.role===v.role);if(idx<0)return null;
  items=prior.items.map((x,i)=>i===idx?v:x);
 }else if((!timeIntent.test(t)&&!jointHandled)||!/(?:商業同業公會|同業商業公會|縣(?:市)?商業會|市商業會)/.test(t)||!items.some(x=>x.group==='guild'||x.group==='chamber'))return null;
 if(items.length>8||new Set(items.map(x=>x.group+x.role)).size!==items.length)return null;
 const groups=new Set(items.map(x=>x.group));
 const purpose=t.match(/合(?:併|成)|同一(?:場|個)|一次就算兩個|開同一場/);
 const steps=items.map(({group,role,n,mode})=>{
  const {label,max}=data[group];const header=label+'｜'+role;
  const cadence='法定至少每 '+max+' 個月開一次。';
  if(mode==='rule')return [header,cadence];
  if(mode==='plan')return [header,cadence+(n>max?'若照規劃每 '+n+' 個月才開一次，會超過法定頻率。':'每 '+n+' 個月開會符合頻率，但仍應按實際日期分別排會。')];
  if(mode==='unknown'||n===null)return [header,cadence+'這場資料不足，只需補這場上一次實際召開日期；其他場次可先按已知資料判斷。'];
  const span=(mode==='less'?'少於 ':mode==='more'?'超過 ':mode==='atLeast'?'至少 ':'')+n+' 個月';
  let judgement;
  if(mode==='more')judgement=n>=max?'依你提供的間隔，已超過法定頻率，請儘速依法安排召開。':'只知道超過 '+n+' 個月，仍不足以判定有無逾期；請補上次實際開會日。';
  else if(mode==='less')judgement=n<=max?'依你提供的間隔，未超過這項法定頻率。':'只知道少於 '+n+' 個月，仍不足以判定有無逾期；請補上次實際開會日。';
  else if(mode==='atLeast')judgement=n>max?'依你提供的間隔，已超過法定頻率，請儘速依法安排召開。':'僅知道間隔至少這麼久，請補上次實際召開日再判斷。';
  else judgement=n>max?'依你提供的間隔，已超過法定頻率，請儘速依法安排召開。':n<max?'依你提供的間隔，未超過這項法定頻率。':'已在 '+max+' 個月期限邊界，請用實際開會日核對；只給整月數，不能判定已逾期幾天。';
  return [header,'距上次 '+span+'，'+cadence+judgement];
 });
 if(purpose||groups.has('guild')||groups.has('chamber'))steps.push(['商業團體的理事會與監事會應分別舉行','同業公會依商業團體法第31條、縣（市）商業會依第62條準用。候補理事、候補監事得列席，不因列席即成為在任理事或監事。即使排在同一天，也要分別召開、分別確認出席和紀錄，不能只開一場當成兩場。']);
 const refs=[ref('商業團體法第31條：理事會與監事會','D0050100',31),...(groups.has('chamber')?[ref('商業團體法第62條：商業會準用','D0050100',62)]:[]),...(groups.has('social')?[ref('人民團體法第43條：社會團體會議','D0050091',43)]:[]),...(groups.has('coop')?[ref('合作社法第45條：會議召開','D0050112',45)]:[])];
 return {direct:true,guarded:true,category:'團體會務｜理事會、監事會定期開會',title:'各團體、各場會議分開計算',summary:follow?'只更正指定會議的間隔，其餘保留。':'以各場上一次實際召開日期計算，不用理事會的日期代算監事會。',steps,refs,questionState:{focus:'cross-commercial-meeting-frequency'},commercialMeetingFrequencyContext:{scope:'commercial-meeting-frequency',items}};
}
if(typeof module==='object'&&module.exports)module.exports=answer;
else root.verifiedCommercialMeetingFrequency=answer;
})(typeof window==='object'?window:globalThis);
