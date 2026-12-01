(function(root){
'use strict';
const law=(p,n,t)=>({title:t+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const assoc=n=>law('D0050091',n,'人民團體法');
const choices={confirmed:'已表決通過清點',pending:'有人提議，還沒表決',notPassed:'動議沒通過或沒提出'};
const key=/^櫃檯確認清點狀態:(confirmed|pending|notPassed)$/;
const N='[0-9零〇一二兩三四五六七八九十百]{1,5}',U='(?:人|個(?:人)?|名|位|席)';
function value(x){if(!x)return null;if(/^\d+$/.test(x))return +x;
 const m={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},k={十:10,百:100};
 let base=0,d=0;for(const c of x){if(c in m)d=m[c];else if(c in k){base+=(d||1)*k[c];d=0;}else return null;}return base+d;
}
function parse(t,k,d=''){const a=t.match(new RegExp(k+'('+N+')'+U+d));return value(a?.[1]);}
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!raw||raw.length>350)return null;
 const sel=raw.match(key)?.[1];
 const clarify=prev?.q&&/^(?:那|補充[:,：]?)?(?:已經|已|剛剛)?(?:清查|清點)(?:動議)?(?:有)?(?:表決)?通過(?:了)?[。！？?]?$/.test(raw);
 const change=sel||(clarify?'confirmed':null);
 const old=change?prev?.q:raw;
 if(!old)return null;
 const t=old.replace(/(?:不是|不問|並非)(?:普通|一般|職業|商業(?:同業)?|勞工)?(?:理事會|監事會|會員(?:代表)?大會|合作社|工會|公會|同業公會)(?:開會)?/g,'');
 if(/合作社|公會|工會|農會|全國大會|基金會|管委會|股東|提款|銀行|用印|視訊|遠距|罷免|選理監事/.test(t)||!/協會|社會團體/.test(t))return null;
 const board=/監事會/.test(t)?'監事會':/理事會/.test(t)?'理事會':'';
 const assembly=/會員(?:代表)?大會|^.{0,12}協會.{0,24}大會|改章|修章|修改章程/.test(t);
 const leave=/離席|退場|走了|離開|中途走|有人走|人跑掉|剩下|只剩|剩.{0,4}位/.test(t);
 const check=/清查|清點|點名|查現在|查人數|剩幾人|重算|主席.{0,10}簽到/.test(t);
 if((!assembly&&!board)||(board&&assembly)||!leave||(!check&&!(board&&/委託|代投|表決/.test(t))))return null;
 const inactive=/沒(?:有)?(?:提|做|過)?(?:清查|清點)|清查動議.{0,4}(?:未通過|沒通過|否決)|沒有提出動議/.test(t);
 const confirmed=!inactive&&/(?:通過|表決同意).{0,9}(?:清查|清點)|(?:清查|清點)(?:出席人數)?(?:動議)?.{0,5}(?:表決通過|已通過|通過了)|據實點到|清查結果|清點結果/.test(t);
 const status=change||(confirmed?'confirmed':inactive?'notPassed':/(?:提議|提案|要求|想|提動議).{0,8}(?:清點|清查|查現在|查人數)|會員要求清點/.test(t)?'pending':null);
 const total=parse(t,'(?:應到|應出席|總計|全體|章程(?:訂|定|列))')??value(t.match(new RegExp('('+N+')'+U+'應到'))?.[1])??(board?value(t.match(new RegExp('('+N+')'+U+'(?:理事|監事)(?!會)'))?.[1]):null);
 const attendance=parse(t,'(?:有效簽到|已簽到|已報到|到場)')??value(t.match(new RegExp('('+N+')'+U+'(?:有效簽到|有簽到|簽到|報到)'))?.[1]);
 const direct=parse(t,'(?:親到|親自到場|本人到場|親自出席)');
 const authorization=value(t.match(new RegExp('(?:另有|再有|加上|有)('+N+')(?:份|張)(?:合格|有效|合法)代理'))?.[1]);
 const left=value(t.match(new RegExp('('+N+')'+U+'(?:人)?(?:先)?(?:走了|離開|離席|退場)'))?.[1]);
 const checked=parse(t,'(?:清查結果(?:只剩|剩|為|有)?|清點結果(?:只剩|剩|為|有)?|點名(?:只剩|剩|剩下|出)?|清點後(?:只剩|剩|剩下|有)?|清查後(?:只剩|剩|剩下|有)?)');
 const remaining=board?parse(t,'(?:只剩|剩)'):null;
 const late=/(?:已通過|表決(?:完|後)|決議(?:後|完)).{0,13}(?:才走|才離|才退場|才離席)/.test(t);
 const group=board||'會員大會';
 const need=total>0?Math.floor(total/2)+1:null;
 const assumption=attendance!==null&&left!==null&&attendance>=left?attendance-left:null;
 const calc=direct!==null&&authorization===1&&/(?:代理人|受託人).{0,8}(?:離開|離席|走了)/.test(t)?direct-1:assumption;
 const seen=(checked!==null?checked:remaining!==null?remaining:null);
 const threshold=seen!==null&&need!==null&&seen>=need;
 const stop=need!==null&&seen!==null&&seen<need&&(status==='confirmed'||!!board)&&!late;
 const special=!board&&/修章|改章|章程變更|修改章程/.test(t);
 const corporate=/已(?:經)?.{0,4}法人登記|是社團法人/.test(t)&&!/沒有法院法人|未辦法人/.test(t);
 const refs=[law('D0020094',16,'人民團體會務輔導辦法'),assoc(board?29:27),...(board?[assoc(31),assoc(43)]:[assoc(42)])];
 const steps=[['現場清查不是事後改寫簽到表','出席原依簽到或報到計。有人提出清查出席的動議，主席應交現場表決；以表決人數較多數同意後清點在場人數。不足法定成會門檻時，主席應立即宣布散會，不能只靠原先簽到繼續表決。']];
 if(board)steps.push(['理事、監事會只能本人出席','理事或監事不能請朋友或其他理事、監事代投，代理不列入成會或票數。按實際具資格的親自出席人數確認，不能用會員大會的委託規則。']);
 else steps.push(['大會的有效書面代理要核對','合格會員（代表）每人只代理一人。合法代理人離席時，清查不能把他的本人席次及所代表的那一份仍列為在場，也不能有同一資格重複計。']);
 if(need!==null){
  let explanation='應到'+total+'人，至少需要'+need+'人有效出席。';
  if(seen!==null)explanation+='這次'+(board?'目前親自出席':'清查記載')+seen+'人，'+(threshold?'達成會門檻。':'不足成會門檻。');
  else if(calc!==null)explanation+=(authorization===1&&direct!==null?' 若唯一代理人確實也算在原先'+direct+'位親到中，且沒有其他有效出席增加，':' 若離席者皆原列出席、沒有代理同時受影響，且沒有其他有效出席增加，')+'清查會剩'+calc+'人'+(calc<need?'，不足成會門檻。':'，仍需以依法清點為準。');
  if(stop)explanation+='不能再表決新案。';
  steps.push(['先算成會，不足就不算同意票',explanation]);
 }
 if(special)steps.push(['仍具法定人數，才算改章的同意票',corporate?'如果已在法院登記為社團法人，還要核適用的民法第53條及特別規定，不直接套一般說法。':'依人民團體法第27條，一般規則為出席人數三分之二以上同意，不是以應到總數或原先簽到直接算。'+(threshold?'若'+seen+'人是有效出席，至少須'+Math.ceil(seen*2/3)+'票同意。':'')]);
 if(board&&threshold)steps.push(['成會後再算決議','這'+seen+'人如均具資格且親自出席，達成會門檻。以過半數同意的議案，至少須'+(Math.floor(seen/2)+1)+'人同意；不同表決規則依規定，不計他人代理。']);
 if(late)steps.push(['已合法表決的議案與後續分開','若該案在離席前已依程序完成，不因事後離席就自動失效。後續議案以後續實際出席及依法清查結果辦理。']);
 else if(status!=='confirmed'&&!board)steps.push(['清點尚未依法完成','不能用事後自行估算宣布既有決議無效。請紀錄離席時間、動議及是否通過；通過後依實際清點判定是否散會。']);
 return {direct:true,title:group+'離席、清點與表決門檻，要分開算',category:'一般協會｜有效出席與清查',summary:stop?'清查或核對目前親自出席後，人數不足即不再表決。':board?'先算現場具資格的監事或理事本人，不能把朋友代投列入；再依表決時的出席人數算門檻。':'不能只看開會時的簽到。有人提出清查動議，先交現場表決；依法清點後若人數不足，應立即散會。',steps,refs,associationQuorumRecount:{q:old},questionState:{focus:'cross-association-quorum-recount'},...(!board&&!change&&!confirmed&&!inactive&&!late?{choiceHeading:'現場的清查動議走到哪一步？',choices:Object.entries(choices).map(([k,label])=>({label,question:'櫃檯確認清點狀態:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationLiveQuorumRecount=route;
})(typeof window==='object'?window:globalThis);
