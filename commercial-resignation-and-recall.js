(function(root){
'use strict';
const N='([0-9]{1,4}|[零一二兩三四五六七八九十百]{1,6})',U='(?:個|名|位|席|人|票){0,2}';
const n=s=>{if(/^\d+$/.test(s))return +s;const d=c=>'零一二三四五六七八九'.indexOf(c==='兩'?'二':c);let total=0,x;for(const c of s){if(c==='百'||c==='十'){total+=(x??1)*(c==='百'?100:10);x=undefined;}else{if(d(c)<0||x!==undefined&&x!==0)return null;x=d(c);}}return total+(x??0);};
function get(t,patterns){for(const x of patterns){let m=t.match(new RegExp(x));if(m){let v=n(m[1]);if(Number.isInteger(v))return v;}}return null;}
const tx='(?<!不)(?:同意|贊成|點頭|說好)',y=(t)=>get(t,[tx+'(?:票數)?(?:有|為|是)?'+N+U,N+U+tx]);
const org=t=>/(?:縣市|縣|市)商業會/.test(t)?'county':/商業(?:同業)?公會|縣(?:級|內)?同業公會/.test(t)?'guild':null;
const orgName={county:'縣（市）商業會',guild:'商業同業公會'};
const ref=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const after=/^(?:更正|再更正|補充更正)/;
function parseBoard(t,k){
 if(!k||!/理事/.test(t)||!/請辭|自請辭職|自己.{0,4}(?:辭|不做)|本人.{0,7}(?:辭|不做)|自願辭職|辭理事/.test(t)||/監事|理事長|總辭|(?:撤免|解任|罷免)|委託|代理|代簽|暫緩|同意.{0,4}(?:先不|不准辭|擱置)|估算|預估|(?:尚未|還沒|沒有).{0,8}(?:表決|投票)/.test(t))return null;
 const o=t.search(/(?:普通(?:案|會務|議案|決議|採購)|一般(?:議案|決議|採購)|會務採購)/);
 const res=o<0?t:t.slice(0,o),ordinary=o<0?'':t.slice(o);
 const count=get(res,['理事(?:會)?(?:總共|總數|共有|有|共|應有|在任|現有)?'+N+U,'(?:總共|共有|現有|應有)?'+N+U+'理事(?=來|到|出席|在任|總數|共有|共|，|、|；|。|$)']);
 const present=get(res,['(?:實際(?:有效)?出席|親自出席|出席|到場|實到|來了?|(?<!不)到)'+N+U,N+U+'(?:人到|親自出席|出席)']);
 const votes=y(res), normal=ordinary?(y(ordinary)??get(ordinary,['(?:普通|一般)(?:會務|議|採購)?案'+N+'票(?:也)?(?:過|夠)'])):null;
 if(count===null||count<1||present===null||present>count||votes===null||votes>present||ordinary&&(normal===null||normal>present))return null;
 return {kind:k,count,present,votes,normal};
}
function parseRecall(t,k){
 if(!k||!/(?:執行職務.{0,10}(?:違法|違反|違背)|營私舞弊)/.test(t)||!/罷免/.test(t)||!/理事(?!長)|監事/.test(t))return null;
 const count=get(t,['(?:會員)?代表(?:總數|共|有|共有)?'+N+U,N+U+'(?:有效)?(?:會員)?代表']);
 const proposal=get(t,[N+U+'(?:代表)?(?:依法)?(?:提(?:出|案|議)?|連署)','(?:提案者|提案人數|提出人數)'+N+U]);
 const present=get(t,['(?:有效出席|實際出席|實到|出席)'+N+U,N+U+'(?:位代表)?出席']);
 const pending=/尚未|還沒|沒有|未(?:就此案)?/.test(t)&&/(?:還沒|尚未|沒有|未(?:就此案)?).{0,12}(?:投票|表決)|(?:預估|估算|預計).{0,12}(?:未|還沒|尚未)/.test(t);
 const votes=pending?null:y(t);
 if(count===null||count<1||proposal===null||proposal>count||present===null||present>count||!pending&&(votes===null||votes>present))return null;
 return {kind:k,count,proposal,present,votes,pending};
}
function describe(b,r){
 const steps=[],sources=new Set();
 if(b){
  const q=Math.floor(b.count/2)+1,v=Math.ceil(b.present*2/3),ordinary=Math.floor(b.present/2)+1,ok=b.present>=q,passed=ok&&b.votes>=v;
  steps.push([orgName[b.kind]+'｜本人請辭（理事會）','理事共 '+b.count+' 名，至少 '+q+' 名出席；實到 '+b.present+' 名'+(ok?'，出席達標。':'，出席不足，不能決議。')+
  '准辭須出席者三分之二以上，這場至少 '+v+' 票；實際 '+b.votes+' 票'+(passed?'達到准辭票數門檻；仍須核對正式程序與生效。':b.votes<v?'不足，不能按已准辭處理。':'不能補足出席不足。')+
  (b.normal===null?'':'同場普通案按有效同意票算，須至少 '+ordinary+' 票，'+b.normal+' 票'+(ok&&b.normal>=ordinary?'達到普通案門檻。':'不能通過普通案。'))]);
  sources.add(25);sources.add(32);if(b.kind==='county')sources.add(62);
 }
 if(r){
  const p=Math.ceil(r.count/10),q=Math.ceil(r.count*2/3),v=Math.ceil(r.present*2/3),enough=r.proposal>=p&&r.present>=q&&!r.pending&&r.votes>=v;
  steps.push([orgName[r.kind]+'｜違法或營私舞弊的罷免（會員大會）','全體 '+r.count+' 名代表，至少 '+p+' 名提案，實際 '+r.proposal+' 名'+(r.proposal>=p?'達標。':'不足。')+
  '至少 '+q+' 名出席，實到 '+r.present+' 名'+(r.present>=q?'達標。':'不足。')+'按實際出席須至少 '+v+' 票同意。'+
  (r.pending?'本案還沒表決，預估票不是有效同意票，不能寫成通過。':'實際 '+r.votes+' 票'+(r.votes>=v?'達同意門檻。':'未達同意門檻。')+(enough?'三項數字達標，仍須核對法定事由與程序，由主管機關依法處理。':'至少一項不足，不能按通過辦理。'))]);
  sources.add(66);
 }
 return {direct:true,category:'商業團體｜請辭與大會罷免',title:b&&r?'兩件事、兩場會議的門檻分開算':'理事本人請辭，不套大會罷免門檻',summary:steps.map(x=>x.join('：')).join('\n\n'),steps,refs:[...sources].map(ref),commercialResignationRecallContext:{board:b,recall:r},questionState:{focus:'cross-commercial-resignation-recall'}};
}
function route(raw,context){
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>515||/一般協會|普通協會|合作社|工業同業公會|聯合會|除名|買賣|會費|章程修正|死傷|刑事|監事會召集人|職業公會/.test(t))return null;
 t=t.replace(/(?:理事長|會長)以外/g,'').replace(/(?:不是|並非)(?:在問|要問)?(?:會員(?:代表)?大會(?:要|的)?|要)?罷免(?:案)?(?=[，,。；;！？!?]|$)/g,'').replace(/(?:不是|並非)(?:同業公會|商業同業公會)的那一場/g,'');
 if(context?.board&&context?.recall&&after.test(t)&&/只改/.test(t)&&!/(?:換新題|另問|另一位|新案)/.test(t)){
  const lead=t.split(/[；;。]/)[0];
  if(org(lead)===context.recall.kind&&/罷免案|預估/.test(t)&&/(?:還沒|並未|尚未|沒有).{0,14}(?:投票|表決)/.test(t))return describe(context.board,{...context.recall,pending:true,votes:null});
 }
 const cross=t.search(/(?:乙(?:是|為|為另|的)|另一團體(?:是|為)|另一位.{0,12}罷免)/);
 const question=/嗎|有成會|夠不夠|通過|過不過|可不可以|應由|怎麼|達門檻/.test(t);
 if(!question)return null;
 let b,r;
 if(cross>=0){
  const first=t.slice(0,cross),second=t.slice(cross),k=org(first);
  b=parseBoard(first,k);r=parseRecall(second,org(second)??k);
  if(!b||!r)return null;
 }else{
  b=parseBoard(t,org(t));
  if(!b)return null;
 }
 return describe(b,r??null);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCommercialResignationAndRecall=route;
})(typeof window!=='undefined'?window:globalThis);
