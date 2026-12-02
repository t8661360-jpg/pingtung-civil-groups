(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const p=ref('人民團體法第17、27、29、54條：成會、表決與章程核備','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091');
const g=ref('人民團體會務輔導辦法第11、12、16、17條：聯席、紀錄、清查、監察','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094');
const money=ref('社會團體財務處理辦法第22條：監事會財務查核','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050097');
const coop=ref('合作社法第9、48、49條：社員大會成會、表決與修章登記','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112');
const chair=ref('內政部：人民團體法第29條優先於會議規範','https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256686&sms=12360');
const nums='[0-9零〇一二兩三四五六七八九十百千]{1,8}';
const chinese='零一二三四五六七八九';
const choices={assembly:'一般協會的會員（代表）大會',board:'一般協會的理事會',monitor:'一般協會的監事會',cooperative:'一般合作社的社員大會'};
function num(x){
 if(!x)return null;
 if(/^\d+$/.test(x)){const n=Number(x);return Number.isSafeInteger(n)&&n<=100000?n:null;}
 if(/[0-9]/.test(x))return null;
 x=x.replaceAll('兩','二').replaceAll('〇','零');
 if(!/[十百千]/.test(x)){const s=Array.from(x).map(c=>chinese.indexOf(c));return s.includes(-1)?null:Number(s.join(''));}
 let n=0,cur=0,last=10000;
 for(const c of x){if(c in {十:1,百:1,千:1}){const size={十:10,百:100,千:1000}[c];if(size>=last)return null;n+=(cur||1)*size;cur=0;last=size;}else{const v=chinese.indexOf(c);if(v<0)return null;cur=v;}}
 return n+cur;
}
function first(t,patterns){for(const x of patterns){const n=num(t.match(new RegExp(x.replaceAll('@','('+nums+')')))?.[1]);if(n!==null)return n;}return null;}
const log=['把票數與程序寫進紀錄','分列應出席、簽到／依法清查後在場人數、同意、反對、空白或棄權，必要時記離席和回席、清查或異議處理。未成會或未通過不能寫成已決議通過。若票數、人數對不上，先核對原始紀錄，不替個案宣告有效。'];
const rec=['人確實離席，和只不投票，要分開','先確認是否為表決前實際離席、是否有正式清查及其結果。人民團體會務輔導辦法第16條規定，先按簽到或報到；清查動議通過後才重點在場人數，不足即宣布散會。若為利害關係，先揭露與記明迴避、離席和回席，核對章程及該案規定；不要只因沒有投票就自行減分母。'];
function commercialBoardTie(s){
 const t=s.replace(/(?:不是|並非|不問)(?:要|在)?(?:一般協會|社會團體|買不動產|購置不動產|處分財產|選理事長|選理監事|選舉)(?=[，,。；;：:！？]|$)/g,'');
 if(!/商業(?:同業)?公會/.test(t)||/(?:不是|並非)商業(?:同業)?公會|工業同業公會|職業工會|醫師公會|聯合會|改選|補選|罷免|選理事|選舉|抽籤|購置不動產|買不動產|財產處分|辭職|理監事聯席/.test(t)||!/理事會|理事.{0,12}(?:到場|在場|出席)/.test(t)||!/主席|理事長/.test(t)||!/再投|加投|多投|補投|第二票|兩次|兩票|算雙|算兩|決定票/.test(t))return null;
 const count=first(t,['(?:在場(?:有)?|出席(?:有)?|只剩|剩下|實到)@(?:個|位|名|人)','@(?:個|位|名|人)(?:理事)?(?:在場|出席|到場)']);
 const all=first(t,['(?:全體|總共|共有|應到)@(?:個|位|名|人)(?:理事)?','理事(?:總共|一共|共有|共|有)@(?:個|位|名|人)']);
 const pair=t.match(new RegExp('('+nums+')(?:票)?(?:同意|贊成)[，,、]?('+nums+')(?:票)?(?:反對|不同意)'))||t.match(new RegExp('('+nums+')(?:票)?(?:比|對|:)('+nums+')(?:票)?'));
 const y=num(pair?.[1]),n=num(pair?.[2]);
 if(y!==null&&n!==null&&y!==n)return null;
 if(!(y>0&&y===n)&&!/同票|平手|可否同數|贊成.{0,10}(?:一樣|一半)/.test(t))return null;
 const already=/(?:已|已經|本來|原先|原本|先|自己).{0,5}(?:投過|有投票|投過票|投了|投同意|投贊成|投反對|投一票|投票)|那票算(?:兩|二)次/.test(t);
 const lease=/租(?:場地|教室|用|空間)|承租|場地.{0,6}租/.test(t);
 const tally=count!==null&&count>0&&y!==null&&n!==null&&y+n>count?'票數和在場人數對不上，先核原始表決紀錄。':count!==null&&count>0?count+' 位理事為合法出席時，至少要 '+(Math.floor(count/2)+1)+' 票同意；'+(y!==null?y+' 票贊成、'+n+' 票反對，並未過半。':'平手不算過半。'):'贊成與反對平手，不算出席理事過半數同意。';
 const summary=(already?'主席已經投過，不能再把同一人的票算一次。':'不能以主席身分自動加一張票。')+tally;
 const steps=[['先過出席門檻，再算同意票','依商業團體法第32條，理事會須有全體理事過半數出席，一般議案須出席理事過半數同意。'+(all&&count!==null&&count<=Math.floor(all/2)?'依您提供的全體 '+all+' 人及到場 '+count+' 人，連成會也未過半。':'仍請核在任與有效出席人數；若表決前有人離開，先核有效出席及紀錄，不把簽到人或列席者當成當場有效選票。')],
 ['主席不是兩個投票人','按會議規則核其在第一次是否投票。若尚未投票，先查有效章程及議事規則，仍須達法律門檻；不能以主席身分投第二次。'+(lease?'這裡是租用，不是購置不動產；先按章程和預算授權核可承租與簽約的人，未經有效決議或授權，不以本次平票當作可簽約。':'')],log];
 return {direct:true,category:'商業同業公會｜理事會表決',title:'理事會平票不算通過，主席不能算兩票',summary,steps,refs:[ref('商業團體法第21、32條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'),ref('商業團體法施行細則第29條','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=29')],questionState:{focus:'cross-commerce-board-tie'}};
}
function route(query){
 const raw=String(query??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>900)return null;
 const commercial=commercialBoardTie(s);if(commercial)return commercial;
 if(/工會|公會|銀行|信合社|信用合作社|基金會|農會|漁會|管委會|股東會|政黨|選舉|改選|補選|罷免|互選|抽籤|不動產|提款|重點核銷/.test(s))return null;
 const picked=s.match(/;櫃檯議案票數確認:(assembly|board|monitor|cooperative)$/)?.[1];
 const t=s.replace(/(?:不是|並非)(?:一般(?:協會|合作社)的?)?(?:會員代表大會|會員大會|社員大會|理監事聯席會|理事會|監事會|修章|要修章|改章程)/g,'');
 const amend=/修章|修改章程|改章程|訂定章程|章程(?:修改|變更|案)?(?:要|能|有沒有|可以)(?:通)?過/.test(t);
 const halfPresent=/(?:僅|只有|剛好|正好|恰好)?半數出席|出席(?:的人)?(?:剛好|正好|只有)一半/.test(t.replace(/(?:過|不是|並非)半數出席/g,''));
 const halfYes=/出席者半數|半數同意|同意(?:票|的人)?(?:剛好|正好|只有)一半/.test(t.replace(/(?:過|不是|並非)半數同意/g,''));
 const half=halfPresent||halfYes;
 const total=first(t,['(?:全體|總共|共有|應出席)@(?:個人|位|名|人)(?:的)?(?:會員|理事|監事|社員)?','(?:理事會|監事會)@(?:個人|位|名|人)(?=到|實到|出席)','(?:理事|監事|會員|社員)(?:共有|一共|共|總共|只有|總數|有)@(?:人|位|名)','有@(?:個|位|名)應到(?:社員|會員)']);
 let present=first(t,['(?:出席(?:有|了)?|到場(?:有|了)?|實到|簽到(?:有|了)?|到)@(?:個人|個|位|名|人)','@(?:人|位|名)(?:實際)?(?:出席|到場|簽到)']);
 const left=first(t,['(?:只剩|剩下|剩)@(?:個人|個|位|名|人)']);
 const yes=first(t,['@票(?:同意|贊成|贊同)','(?:同意|贊成|贊同)(?:有|票)?@']);
 const no=first(t,['@票(?:反對|不同意)','(?:反對|不同意)(?:有|票)?@']);
 const ties=new RegExp('各'+nums+'票|平手|同票|可否同數').test(t)||yes!==null&&no!==null&&yes===no;
 const by=/理事會/.test(t), mo=/監事會/.test(t), jointly=/理監事聯席|理事監事聯席|理事會.{0,4}監事會/.test(t);
 const ca=/社員大會|合作社/.test(t)&&!/協會的?.{0,8}社員大會/.test(t);
 const aa=/會員(?:代表)?大會|協會大會/.test(t);
 if(jointly||!picked&&[ca,aa,by,mo].filter(Boolean).length>1)return null;
 const k=picked||(ca?'cooperative':aa?'assembly':mo?'monitor':by?'board':null);
 const counted=amend&&(present!==null&&yes!==null||half)||((mo||by||picked)&&(total!==null&&(present!==null||left!==null)&&(ties||left!==null||yes!==null)));
 if(!counted)return null;
 if(!k){
  if(!/哪種|哪一種|不清楚|不確定|選項|先選|可否給/.test(t))return null;
  return {direct:true,category:'會議｜先辨會議與議案',title:'同樣的票數，先分是哪一種會議',summary:'修章必須由有權的會員或社員大會決定。票數一樣，協會與合作社適用的規則不同；請先選這一場。',steps:[],refs:[p,coop],choiceHeading:'是哪一種會議？',choices:Object.entries(choices).map(([id,label])=>({label,question:raw+'；櫃檯議案票數確認:'+id}))};
 }
 const chairExtra=/主席|理事長/.test(t)&&/再投|多投|補投|破平手|各.{0,4}票|平手/.test(t);
 const recount=left!==null&&/清查.{0,8}(?:通過|完成)|清點結果|當時實到/.test(t);
 if(recount)present=left;
 const inconsistent=present!==null&&(yes!==null&&yes>present||yes!==null&&no!==null&&yes+no>present||total!==null&&present>total);
 const short=total!==null&&present!==null&&present<=Math.floor(total/2);
 if(k==='cooperative'){
  const summary=inconsistent?'表決或出席人數對不上，先查原始紀錄。':halfPresent||short?'正好半數或更少出席未達過半數，不能成會；主席不能以額外一票補出席不足。':halfYes?'正好半數同意未達過半數，不能當作通過；另核對是否已達成會人數。':present!==null&&present>0&&yes!==null?'如果'+present+'人是依法確認的出席者，至少需'+(Math.floor(present/2)+1)+'票同意；'+yes+'票'+(yes>Math.floor(present/2)?'已達同意門檻，另核對成會。':'未達同意門檻。'):'一般合作社先看全體社員是否過半數出席，再看出席社員是否過半數同意。';
  return {direct:true,category:'一般合作社｜社員大會門檻',title:'一般合作社：正好半數不是過半數',summary,steps:[['修章與變更登記不同','原則由社員大會決議；有效決議後一個月內以書面檢具會議紀錄向主管機關辦變更登記，不套一般協會的三分之二與閉會後30日規則。'],log],refs:[coop]};
 }
 if(k==='assembly'&&amend){
  const need=present&&Math.ceil(present*2/3);
  const tally=inconsistent?'您提供的票數或出席人數對不上，先核對紀錄。':short?'所述出席未過應出席會員半數，不能成會。':need&&yes!==null?'若'+present+'人是當時依法確認的出席人數，修章至少要'+need+'票同意；'+yes+'票'+(yes>=need?'已達同意票門檻。':'未達門檻，不能寫成通過。'):'修章要出席人數三分之二以上同意；先核對當時的有效出席和同意票。';
  return {direct:true,category:'協會大會｜修章票數及報備',title:'協會修章有兩個門檻：成會與三分之二同意',summary:tally,steps:[['空白或棄權不是同意票','章程變更先有應出席會員過半數出席，再以出席人數計三分之二。空白或棄權不算同意，也不因只有有效選票而自行從出席人數扣掉。'+(total===null?'尚未提供應出席總數，不能確認是否已成會。':'')],['大會紀錄與章程異動分開報','實際召開的大會，紀錄應在閉會後30日內報主管機關備查。有效修章才另依人民團體法第54條於異動後30日內報核備。未通過就照實記載，不以通過的新章程送件。'],log],refs:[p,g]};
 }
 if(k==='assembly')return null;
 const text=amend?'理事會或監事會不能代替會員大會通過修章；這場的票數即使足夠，也不等於改好章程。':inconsistent?'票數或出席人數對不上，先核對正式紀錄，不當作已通過。':short?'依所述實際出席未過半，不能成會。':left!==null?'如果表決前已依法清查、只剩'+left+'人在場，先核對是否過半；不足不能作成決議。不把單純不投票當作離席。':ties?'同意與反對平手，不等於通過。'+(chairExtra?'主席已投過不能再投第二票。':''):'先確認依法成會，再按議案的同意票門檻判斷。';
 const info=total!==null&&present!==null?['對照您提供的人數','全體'+total+'人，成會至少需'+(Math.floor(total/2)+1)+'人。'+(left!==null?'表決前若經清查只剩'+left+'人，'+(left>Math.floor(total/2)?'仍須再查同意門檻。':'人數不足，應散會。'):'按一般二選一且適用過半規則時，'+present+'人出席至少需'+(Math.floor(present/2)+1)+'票同意。')]:null;
 return {direct:true,category:'理事會與監事會｜表決、離席與紀錄',title:k==='monitor'?'監事會：查帳和作會議決議分開':'理事會：票數平手或人員離席，不能直接通過',summary:text,steps:[...(info?[info]:[]),...(k==='monitor'?[['監事會可依法查核財務','依社會團體財務處理辦法第22條，由監事會依職權查核，必要時開臨時監事會。單一監事索取資料得按章程及職權辦理，不能用個人要求代替監事會決議。']]:[]),rec,...(chairExtra?[['主席沒有法定第二票','若章程或已採用的議事規則容許，尚未投票且有資格者可依適用程序投一次。最後仍須達法定出席與同意門檻；不能把一般議案平手與選舉同票混為一談。']]:[]),log,['這場紀錄原則自行留存','理事會、監事會紀錄供會員或會員代表查閱，不是每次都套大會30日。決議依法另需核辦才檢附資料送相應主管機關。']],refs:[p,g,...(k==='monitor'?[money]:[]),...(chairExtra?[chair]:[])]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedCountedMeetingVotes=route;
})(typeof window==='object'?window:globalThis);
