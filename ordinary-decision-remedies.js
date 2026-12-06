'use strict';
(function(root){
const coopRef={title:'合作社法第49條之1：社員大會程序爭議',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=49-1'};
const corpRef={title:'民法第56條：社團法人總會決議',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=56'};
const electRef={title:'合作社選舉罷免辦法第37條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050022&flno=37'};
const coop=/一般合作社|普通合作社|(?:我們|這個|那家|該)合作社/;
const corporate=/法院(?:已)?登記(?:的)?(?:社團)?法人|法院(?:已)?登記(?:的)?社團法人|(?:已|有)(?:在|向)?法院(?:完成)?登記(?:為)?社團法人/;
const invalid=/不符章程|違反(?:法令|章程)|違章|弄錯|不合(?:法令|章程|規定)/;
const proceedings=/程序|召集|決議方法|開會方式|表決方法|開會.{0,8}方式/;
const textRule=t=>{
 const noLive=/(?:沒有|沒|未)(?:能|有)?(?:在)?(?:當場|現場)(?:就|對程序|表示|提出|有|說|做){0,6}(?:異議|反對)|(?:當場|現場)(?:並|都|卻)?(?:沒有|沒|未)(?:對程序|表示|提出|說){0,6}(?:異議|反對)|(?:會後|散會後|回家後)才.{0,8}(?:反對|異議)/.test(t);
 const noThere=/(?:確實)?(?:沒有|沒|未)(?:在)?(?:到場|出席)|缺席|(?:那天|當天)?沒去|沒到(?!時間)/.test(t)&&!/(?:不確定|不知道|不清楚).{0,12}(?:到場|出席|沒去)/.test(t);
 const yesThere=/有出席|出席了|出席(?:而|且|時|未|但|。|，|,|;)|已出席|親自到|(?:真的|確實|當天|我)有到|有到會|有到(?!期)|(?:其實|當天)出席|我去.{0,12}(?:開|大會)/.test(t);
 const yesLive=/(?:當場|在場|現場).{0,7}(?:異議|反對|說不對|表示.{0,4}(?:不對|違章))/.test(t)&&!/(?:不確定|不知道|不清楚).{0,16}(?:異議|反對)/.test(t);
 const uncertainAttendance=/(?:不確定|不知道|不清楚|尚待確認).{0,12}(?:到場|出席|有沒有去)/.test(t);
 const status=uncertainAttendance?null:noThere?'absent':noLive&&yesThere?'present-no':yesLive?'present-yes':yesThere?'present-unknown':null;
 const counted=t.match(/(?:決議(?:後|之後)?(?:過了?)?|開完大會後|過)(?:第)?(\d{1,2}|二十)(?:天|日)/)?.[1];
 const elapsed=counted==='二十'?20:counted?Number(counted):null;
 return {status,elapsed};
};
function direct(raw,prev){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const prior=prev?.scope==='ordinary-decision-remedies'?prev:null;
 const follow=prior&&/^(?:只更正|只改|更正|補充)/.test(t)&&!/(?:換新題|另問|改問)/.test(t);
 if(!t||t.length>440||/信用合作社|信合社|漁會|農會|工會|商業會|公會|股東|臨時理事會|監事會|修章|解散|收支|除名|罷免|有兩場合作社|(?:未曾|沒有|尚未|還沒|不是|並非)(?:去|辦|向)?法院(?:法人)?登記/.test(t))return null;
 const neutral=s=>s.replace(/(?:不是|不問|並非|不是要申訴)(?:要|想|在|問|申訴|反映|處理){0,5}(?:合作社)?(?:現場)?(?:選舉(?:的)?(?:結果)?|選人)(?:那題)?/g,'');
 const q=neutral(t);
 const compare=/不一樣|一樣嗎|跟.{0,18}(?:選舉|選監事).{0,12}(?:一樣|不同)|差在哪/.test(q)&&/選舉/.test(q);
 if(/選舉結果|改選結果|當選人/.test(q)&&!compare)return null;
 const parts=q.split(/(?:[。；;，,]|(?:另(?:一題|一家|有|外)|也是另一個))(?=.{0,6}(?:一般合作社|普通合作社|法院登記|法院已登記))/g);
 const separate=q.split(/[。；;，,](?=(?:甲|乙|A|B)(?:是|為|法院|一般|普通))/);
 const orderAware=coop.test(q)&&corporate.test(q)&&separate.length>=3;
 const a=(orderAware?separate.slice(1).find(x=>/合作社/.test(x)):null)??parts.find(x=>coop.test(x)),b=(orderAware?separate.slice(1).find(x=>/社團法人/.test(x)):null)??parts.find(x=>corporate.test(x));
 if(!follow&&(!a||!/(?:社員)?大會|社員會|大會|決議後|一般議案/.test(a)||!(proceedings.test(a)&&invalid.test(a)||orderAware&&proceedings.test(q)&&invalid.test(q)||/一般(?:議案|決議).{0,16}(?:撤銷|程序)/.test(a))))return null;
 if(!follow&&b===a)return null;
 if(!follow&&!/撤銷|請撤|異議|反映|向誰|寫給|找誰|誰可以|是否無效|各向|先分開|哪邊|分開說/.test(q))return null;
 if(follow&&!/出席|到場|當場|異議|沒有去|沒去|缺席/.test(q))return null;
 const coal=textRule(follow?q:a);
 const old=follow?prior.coal:null;
 const state={status:coal.status??old?.status??null,elapsed:coal.elapsed??old?.elapsed??null};
 const corp=follow?prior.corp:(b?{...textRule(b),content:/內容.{0,8}(?:違法|違反|違章)/.test(b),procedure:proceedings.test(b)&&invalid.test(b)||orderAware&&proceedings.test(q)&&invalid.test(q)}:null);
 let result,steps=[],refs=[coopRef];
 const w=state.elapsed!==null&&state.elapsed<28?'題示決議後第'+state.elapsed+'天，通常仍在1個月內，請以實際決議日核對。':'期限是從決議日起算1個月，不換成固定30天。';
 if(state.status==='present-no')result='合作社：已出席但未當場對召集程序或決議方法表示異議，不能循合作社法第49條之1請求撤銷。';
 else if(state.status==='absent'||state.status==='present-yes')result='合作社：就社員大會召集程序或決議方法確實違反法令、章程的情形，社員可於決議後1個月內書面向主管機關請求撤銷。'+w;
 else result='合作社：一般決議的程序撤銷，是社員於決議後1個月內書面向主管機關提出。'+(state.status==='present-unknown'?'你已出席，只需再確認是否當場對程序表示異議。':'只需再確認是否出席；若有出席，當場是否對程序表示異議。');
 if(corp){
  let s='總會召集程序或決議方法違反法令或章程，社員可於決議後3個月內向法院請求撤銷，不是向主管機關。';
  if(corp.status==='present-no')s='已出席卻未在場對程序異議，不能依民法第56條第1項請求法院撤銷；不能套合作社的1個月。';
  if(corp.content)s+=(corp.procedure?' ':'')+'若是決議內容本身違反法令或章程，依法屬無效，與程序撤銷的當場異議及3個月是兩回事。';
  if(!corp.procedure&&corp.content)s='決議內容若確實違反法令或章程，依民法第56條第2項屬無效，不套程序撤銷的當場異議或3個月。';
  steps.push(['法院登記社團法人：與合作社分開',s]);refs.push(corpRef);
 }
 if(compare){
  steps.push(['不是現場選舉結果','合作社現場選舉的結果異議走不同程序；出席者當場向主席提，未出席而合資格者會後3日內向主管機關書面提出，郵寄看郵戳，不能套在一般決議。']);refs.push(electRef);
 }
 steps.push(['保留可核對的原始證明','保留通知、出席與當場異議紀錄及決議日期。主管機關或法院仍須核對程序事實；不能虛構當場異議，不要公開含個資的完整原件。']);
 const choices=state.status===null||state.status==='present-unknown'?[
  ...(state.status===null?[{label:'當天未出席',question:'補充：合作社社員當天沒有出席。'}]:[]),
  {label:'有出席且當場對程序異議',question:'補充：合作社社員當天有出席，並當場對程序表示異議。'},
  {label:'有出席但未當場異議',question:'補充：合作社社員當天有出席，但沒有當場表示異議。'}
 ]:null;
 return {direct:true,guarded:true,category:'大會爭議｜合作社與社團法人',title:'一般決議的程序救濟，不套選舉期限',summary:result,steps,refs,questionState:{focus:'cross-ordinary-decision-remedies'},ordinaryDecisionRemedyContext:{scope:'ordinary-decision-remedies',coal:state,corp},...(choices?{choiceHeading:'合作社社員當天有出席、當場對程序異議嗎？',choices}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=direct;
else root.verifiedOrdinaryDecisionRemedies=direct;
})(typeof window==='object'?window:globalThis);
