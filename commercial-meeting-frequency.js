'use strict';
(function(root){
const groupPattern='縣(?:市)?商業會|(?:屏東縣)商業會|商業同業公會|同業商業公會|同業公會|(?:縣|市)商業會|一般(?:立案)?(?:社會團體|協會)|(?:普通|一般)合作社';
const bodyPattern='理事(?:會)?[與和及跟、/]監事會|理監事會|理事會|監事會|理事那邊|監事那邊|理事(?=才|已|隔了)|監事(?=才|已|隔了)';
const elapsedPattern='(?:[0-9]{1,2}|十[一二三四五六七八九]?|[一二兩三四五六七八九])個?月(?![0-9日號])';
const elapsed=new RegExp(elapsedPattern);
const paired=/理事(?:會)?[與和及跟、/]監事會|理監事會/;
const timeIntent=/沒開|未開|沒召開|上一次|多久(?:沒|未|要|至少|才開)|頻率|幾個月|開一次|定期|逾期|超過|過期|合(?:併|成)|算兩個/;
const excluded=/工業(?:會|團體|公會)|工會|職業(?:工會|團體|公會)|虛擬資產|全國商業|直轄市商業|商業總會|會員(?:代表)?大會|社員(?:代表)?大會|國際性|特殊章程|章程(?:要求|明定|每|訂|規定)|流會|書面連署|函請|罷免|改選|任期|停權|財務|財報|收支|欠費|委託|代理|出席|表決|選理事長|開業|章程修正/;
const data={
 guild:{label:'商業同業公會',max:3,law:31},
 chamber:{label:'縣（市）商業會',max:3,law:62},
 social:{label:'一般社會團體',max:6,law:43},
 coop:{label:'普通合作社',max:3,law:45}
};
const key=s=>/合作社/.test(s)?'coop':/同業/.test(s)?'guild':/商業會/.test(s)?'chamber':'social';
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const month=q=>{const m=q.match(elapsed)?.[0]?.replace(/個?月$/,'');if(!m)return null;if(/^\d+$/.test(m)){const n=Number(m);return n>0?n:null;}const nums='一二三四五六七八九';if(m==='兩')return 2;if(m==='十')return 10;return m.startsWith('十')?11+nums.indexOf(m[1]):1+nums.indexOf(m);};
function scan(t){
 const re=new RegExp('('+groupPattern+')|('+bodyPattern+')|('+elapsedPattern+')','g');
 let group=null,roles=[],active=false;const found=[];
 for(const v of t.matchAll(re)){
  if(v[1]){group=key(v[1]);roles=[];active=false;continue;}
  if(v[2]){roles=paired.test(v[2])?['理事會','監事會']: [/^理/.test(v[2])?'理事會':'監事會'];active=Boolean(group);continue;}
  if(v[3]&&active){
   const n=month(v[3]);if(n!==null)for(const role of roles)found.push({group,role,n});roles=[];active=false;
  }
 }
 return found;
}
function answer(raw,prior){
 const s=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>420||/^(?:換(?:新)?(?:一)?題|另問|改問)/.test(s)||excluded.test(s)||/不同.{0,5}(?:縣市|同業公會)|兩(?:個|家)同業公會|(?:甲|乙)公會.{0,25}(?:另有|另一個)(?:甲|乙)?公會/.test(s))return null;
 // Do not interpret explicit negations of a type as a second organization.
 const t=s.replace(/(?:不是|不是問|並非|不問)(?:一般(?:立案)?(?:社會團體|協會)|商業同業公會|縣商業會|普通合作社)(?=[，,；;。或也])/g,'');
 const follow=prior?.scope==='commercial-meeting-frequency'&&/^(?:只更正|更正|補充|只改)/.test(t);
 let items=scan(t);
 if(follow){
  if(items.length!==1)return null;
  const v=items[0],idx=prior.items.findIndex(x=>x.group===v.group&&x.role===v.role);if(idx<0)return null;
  items=prior.items.map((x,i)=>i===idx?v:x);
 }else if(!timeIntent.test(t)||!/(?:商業同業公會|同業商業公會|縣(?:市)?商業會|市商業會)/.test(t)||!items.some(x=>x.group==='guild'||x.group==='chamber'))return null;
 if(items.length>7||new Set(items.map(x=>x.group+x.role)).size!==items.length)return null;
 const groups=new Set(items.map(x=>x.group));
 const purpose=t.match(/合(?:併|成)|同一(?:場|個)|一次就算兩個|開同一場/);
 const steps=items.map(({group,role,n})=>{
  const {label,max}=data[group];
  return [label+'｜'+role,'距上次 '+n+' 個月，法定至少每 '+max+' 個月開一次。'+(n>max?'依你提供的間隔，已超過法定頻率，請儘速依法安排召開。':n<max?'依你提供的間隔，未超過這項法定頻率。':'已在 '+max+' 個月期限邊界，請用實際開會日核對；只給整月數，不能判定已逾期幾天。')];
 });
 if(purpose||groups.has('guild')||groups.has('chamber'))steps.push(['商業團體的理事會與監事會應分別舉行','同業公會依商業團體法第31條、縣（市）商業會依第62條準用。即使排在同一天，也要分別召開、分別確認出席和紀錄，不能只開一場當成兩場。']);
 const refs=[ref('商業團體法第31條：理事會與監事會','D0050100',31),...(groups.has('chamber')?[ref('商業團體法第62條：商業會準用','D0050100',62)]:[]),...(groups.has('social')?[ref('人民團體法第43條：社會團體會議','D0050091',43)]:[]),...(groups.has('coop')?[ref('合作社法第45條：會議召開','D0050112',45)]:[])];
 return {direct:true,guarded:true,category:'團體會務｜理事會、監事會定期開會',title:'各團體、各場會議分開計算',summary:follow?'只更正指定會議的間隔，其餘保留。':'以各場上一次實際召開日期計算，不用理事會的日期代算監事會。',steps,refs,questionState:{focus:'cross-commercial-meeting-frequency'},commercialMeetingFrequencyContext:{scope:'commercial-meeting-frequency',items}};
}
if(typeof module==='object'&&module.exports)module.exports=answer;
else root.verifiedCommercialMeetingFrequency=answer;
})(typeof window==='object'?window:globalThis);
