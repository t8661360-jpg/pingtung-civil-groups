(function(root){
'use strict';
const noGroup=/合作社|信合社|公會|工會|商業會|工業會|財團法人|基金會|農會|漁會|管委會|股東|副主任|解散|罷免|除名|會費|會員費|入會費|繳費|宗旨|財產處分|補助|修章順序|退會|監事出席/;
const editable=/修章|改章程|變更章程|章程.{0,7}(?:改得|修改|變更|修正)|修(?:改|正|訂)章程/;
const filed=/(?:只有|只(?:在|向)?|僅(?:在|向)?)(?:在|向)?(?:屏東)?(?:縣府|主管機關|內政部)?立案|(?:還沒|未曾|並未|沒有|未|不是|並非)(?:已(?:經)?)?(?:辦(?:理|過)?|完成|向|在){0,3}(?:法院(?:的)?(?:法人)?登記|法院登記(?:的)?社團法人|社團法人登記)|(?:不是|並非)(?:法院(?:已登記的?)?)?(?:社團)?法人/;
const corp=/(?:已經?|辦妥|完成|有)(?:向|在|辦(?:理|過)?|完成){0,4}(?:法院)?(?:社團)?法人登記|(?:已經?|已向|已在|向|在)(?:法院)(?:辦(?:理|了)?|完成)?(?:社團)?法人登記|(?:^|[,;、。])(?:是)?法院登記(?:的|為)?社團法人|法院(?:已(?:經)?|已完成|曾辦妥)登記(?:的|為)?(?:社團)?法人|法院(?:已(?:經)?)?登記(?:的|為)?(?:社團)?法人|(?:已|有|已經)完成法院(?:的)?法人登記|法院已登記(?=[,;、。!?]|$)|法院法人(?:協會|社團)/;
const unknown=/(?:不確定|不敢確定|不知道|不清楚|尚不知|沒說|沒有說|未說).{0,9}(?:法院|法人登記|登記法人)|(?:是否|有沒有).{0,6}(?:法院|法人登記)|(?:法院登記|法人登記)(?:的)?(?:身分|狀態)?(?:尚未確認|待確認|不明|未知)/;
const ni='([0-9零〇一二兩三四五六七八九十百千]{1,8})',hu='(?:位|名|人|個(?:人)?)';
const counts=(t,patterns)=>{for(const p of patterns){const m=t.match(new RegExp(p));if(!m)continue;const s=m[1];if(/^\d+$/.test(s))return Number(s);const ds={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};let a=0,b=0;for(const x of s){const d=ds[x];if(d===undefined)return null;if(d>=10){a+=(b||1)*d;b=0;}else b=d;}return a+b;}return null;};
const l=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const pl=l('人民團體法第27條：一般協會修章門檻','D0050091',27);
const ci=l('民法第53條：社團法人變更章程','B0000001',53);
const filing=l('人民團體法第54條：章程異動核備','D0050091',54);
const mi=l('人民團體會務輔導辦法第12條：大會紀錄','D0020094',12);
const reps={title:'法務部法律字第11103502450號：會員代表制修章',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?etype=etype1&id=FE357325&type=E'};
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
 if(!raw||raw.length>355)return null;
 const suffix=raw.match(/[;]已確認這一場修章身分:(filed|member|rep)$/);
 const t=suffix?raw.slice(0,suffix.index):raw;
 const clean=t.replace(/(?:不是|並非|不問)(?:要問)?(?:合作社|一般未登記的協會|會員代表(?:會議|大會|制))(?=[,;、。!?]|而是|$)/g,'');
 const follow=!/^(?:換(?:新|個|一個)?題|另問|新案|別案)/.test(clean)&&prior?.kind==='association-charter-tally-order'&&/^(?:再更正|更正|只更正|其實|補充|還是|同一|同樣)/.test(clean);
 const mentionMix=/混算|補票|補簽|(?:事後|會後).{0,8}(?:補|簽)/.test(clean);
 if(noGroup.test(clean)||/視訊|線上大會|同一人.{0,6}代理|移開分母|書面.{0,7}同意|清點|離場|離席|重開|作廢/.test(clean)||mentionMix&&!follow)return null;
 const carry=follow&&/其餘|其他|照舊|不變|相同|同一|同樣|同一組數字|還差幾票/.test(clean);
 if(!(editable.test(clean)&&/協會|社會團體|社團法人|縣府立案|僅主管機關立案/.test(clean)||follow&&/法院|法人登記|立案|票|出席/.test(clean))||/不是(?:要)?(?:修章|改章程)|不想修章/.test(clean))return null;
 let proof=clean.replace(/(?:不是|並非|沒有|尚未|還沒|未)(?:是|已(?:經)?|已向|曾經)?(?:向|在)?(?:辦妥|辦(?:理)?|完成)?(?:法院(?:法人)?登記|社團法人登記|法人登記)(?:的社團法人)?/g,'');
 proof=proof.replace(/(?:不確定|沒有說|沒說|未說|不知道|不清楚)(?:是否|有無|是否有|有沒有)?(?:辦理?|已(?:經)?|向|有){0,4}(?:法院(?:的)?(?:法人)?登記|法人登記|登記法人)/g,'').replace(/(?:不是|並非|沒有|並未|尚未|還沒)(?:已(?:經)?|有|辦理|完成|向){0,4}法院(?:已(?:經)?)?(?:法人)?登記(?:的)?(?:社團)?法人/g,'');
 const represent=/會員代表(?:大會|制|會議)|採代表制/.test(clean);
 const state=suffix?.[1]||(unknown.test(clean)?'unknown':corp.test(proof)?(represent?'rep':'member'):filed.test(clean)?'filed':carry?prior.state:'unknown');
 if(represent&&state==='member'&&!suffix)return null;
 const total=counts(clean,[
 '(?:全體(?:有表決權)?(?:會員|社員)?|會員(?:總數|總共|共有|共|有|一共)?|社員(?:總數|總共|共有|共|有|一共)?|總共|一共|共計)[:是為有]?'+ni+hu+'(?=[,;、。!?]|$|過半|有|只有|只來|只到|其中|出席|到場|來|到)',
 '(?:^|[:,;、。!?]|協會|社團法人|同樣)(?:都|一共有|共有|總共)?'+ni+hu+'(?=(?:過半(?:出席|到)|有'+ni.replace('(','(?:')+'(?:位|人|名|個)?(?:出席|到|來)))',
 '(?:^|[:,;、。!?]|協會|社團法人|同樣)'+ni+hu+'(?=[,;、。!?]'+ni.replace('(','(?:')+'(?:位|人|名|個)?(?:出席|到|來))',
 '(?:全體(?:有資格|合資格|有表決權)?(?:會員|社員)?|應出席(?:會員|社員)?(?:總數|共)?|會員(?:總數|共|有|一共)?|社員(?:總數|共|有|一共)?|共有|共計|共)[:是為有]?'+ni+hu+'?(?=[,;、。!?]|$|會員|社員|合資格|合格|合法|應到|應出席|有資格)',
 ni+hu+'(?:有資格|合資格|合格|有表決權)?(?:會員|社員)(?=[,;、。!?中裡內]|$|只|有|出席)',ni+hu+'(?:應到|應出席|合資格(?=[,;、。!?]|$)|有表決權(?=[,;、。!?]|$))','(?:[。:,;])'+ni+hu+'(?=[,;、。!?]'+ni.replace('(','(?:')+'(?:人|名|位)?(?:出席|來|到))'])??(carry?prior.total:null);
 const attended=counts(clean,[
 '(?:只來|只到|出席(?:現在)?(?:為|改為|改成)|實到(?:目前)?|出席|到場|來了|參與的有)'+ni+hu+'?(?=[,;、。!?]|$|當中|其中|有|同意)',
 ni+hu+'?(?:合法|有效|親自|在場|確實){0,4}(?:出席|到場|實到|到(?:了)?|來了?|在場)(?=[,;、。!?0-9零〇一二兩三四五六七八九十]|$|參加)',
 '(?:合法出席|出席|到場|實到|在場|到了?|來了?|現場)(?:有|共|是|為)?'+ni+hu+'?(?=[,;、。!?]|$|合法|出席|在場|同意|贊成)'])??(carry?prior.attended:null);
 const yes=counts(clean,[
 ni+'(?:位|名|人)(?:都|全數|全部)(?:同意|贊成)',
 '(?:同意|贊成)'+ni+'票',
 '(?:拿到|拿|有投|投贊成的剛好|投贊成的|贊成(?:票|的)?(?:剛好|有|是)?|同意(?:票|的)?(?:剛好|有|是)?)'+ni+'(?:張|票|位|名|人)?(?=[,;、。!?]|$|票|贊成|同意|章程)',
 ni+'(?:票|張|位|名|人)?(?:有效|投|表決)?(?:贊成|同意)',
 ni+'票(?=[,;、。!?]|$|要不要|還差|修章)'])??(/(?:到的|出席的|到場的|這些人|來的人|到的人)(?:全數|全部|都|通通)(?:同意|投好|贊成|投贊成)/.test(clean)?attended:carry?prior.yes:null);
 if(attended===null||yes===null)return null;
 const bad=attended<0||yes<0||yes>attended||total!==null&&(total<1||attended>total);
 const context={kind:'association-charter-tally-order',state,total,attended,yes};
 const make=(summary,steps,refs,extras={})=>({direct:true,guarded:true,questionState:{focus:'cross-association-charter-tally-order'},category:'協會｜修章出席及同意票',title:'出席和同意票要分開算',summary,steps,refs,associationCharterTallyContext:context,...extras});
 if(bad)return make('這組數字不相容：同意票不能多於出席，出席不能多於全體有表決權的人數。請核對原始紀錄再判。',[],[pl,ci]);
 if(state==='rep')return make('社團法人採會員代表制，不能拿全體社員的數字直接換算成代表票；先向原主管機關及原登記法院核對適用門檻。',[],[ci,reps]);
 const quorum=total===null?null:Math.floor(total/2)+1;
 const good=quorum===null?null:attended>=quorum;
 const fNeed=Math.ceil(attended*2/3),cNeed=Math.ceil(attended*3/4),otherNeeds=state==='member'?cNeed:fNeed;
 let summary=good===null?'尚缺全體有權會員或社員人數，不能確認成會。':'全體 '+total+' 人，至少 '+quorum+' 人出席；實到 '+attended+' 人，'+(good?'出席已達門檻。':'未達成會門檻，不能決議。');
 if(good===false&&!represent)return make(summary+' 即使到場的人全數同意，也不能算修章通過；先按規定另行召集，會議與出席情況照實留存。',[],[state==='member'?ci:pl,mi]);
 const figs='以 '+attended+' 人合法出席試算，僅立案至少 '+fNeed+' 票；法院登記且採全體社員大會至少 '+cNeed+' 票。本案有 '+yes+' 票。';
 if(state==='unknown'){
  const choices=[['只有主管機關立案','filed'],['已登記，採全體會員大會','member'],['已登記，採會員代表大會','rep']].map(([label,key])=>({label,question:t+';已確認這一場修章身分:'+key}));
  return make(summary+' '+figs,[['先核對是哪種組織','達到出席門檻不等於修章通過。只要確認法院登記身分及是否採代表制；若全體人數不明，再補全體有表決權人數，不用傳名冊。']],[pl,ci,filing],{choiceHeading:'法院法人登記及開會方式是哪一種？',choices});
 }
 const confirmed=yes>=otherNeeds;
 summary+=' '+(state==='member'?'法院法人採全體社員大會':'僅主管機關立案')+'：'+attended+' 人出席至少 '+otherNeeds+' 票同意；'+yes+' 票'+(confirmed?'達同意票門檻。':'未達本次修章門檻。')+(yes<otherNeeds?'還差 '+(otherNeeds-yes)+' 票。':'')+(mentionMix?' 不可把會後簽名加回本次會議票數。':'');
 return make(summary,[
 ['核對兩道門檻與有效票',state==='member'?'民法第53條：全體過半出席、出席者四分之三以上同意；全體三分之二有效書面同意是另一路，不加進會中票數。':'人民團體法第27條：全體過半出席、出席者三分之二以上同意。這裡只按你提供的有效出席和票數試算，還要確認合法召集、資格及實際紀錄。'],
 ['大會紀錄與章程異動送件分開','實際閉會後30日內報大會紀錄，未成會或未通過照實記；合法修章後另於30日內向原立案主管機關核備。'+(state==='member'?'受設立許可者另依民法第53條核對主管機關許可，之後再向原登記法院辦變更；未通過不得當成已通過辦登記。':'只有主管機關立案，無法院法人登記，不需向法院辦法人章程變更登記。')]
 ],[state==='member'?ci:pl,filing,mi]);
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;return;}
root.verifiedAssociationCharterTallyOrder=route;
})(typeof window!=='undefined'?window:globalThis);
