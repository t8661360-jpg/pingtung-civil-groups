(function(root){
'use strict';
const cn='零一二三四五六七八九';
const N='([0-9零一二兩三四五六七八九十百]{1,5})';
const number=s=>{
 if(/^\d+$/.test(s))return Number(s);
 const d=x=>cn.indexOf(x==='兩'?'二':x);
 let total=0,carry=null;
 for(const x of s){
  if(x==='百'||x==='十'){total+=(carry??1)*(x==='百'?100:10);carry=null;}
  else{if(d(x)<0||carry!==null)return null;carry=d(x);}
 }
 return total+(carry??0);
};
const match=(t,res)=>{
 for(const re of res){const m=t.match(re);if(m){const val=number(m[1]);if(Number.isSafeInteger(val))return val;}}
 return null;
};
const yesCount=new RegExp(N+'(?:個人|人|位|票|個)[^0-9零一二兩三四五六七八九十百，。；！？]{0,11}(?<!不)(?:同意|贊成)');
const directCount=new RegExp('(?<!不)(?:同意|贊成)(?:票數)?(?:的為|是|為|有|共|了)?'+N+'(?:個人|人|位|票|個)?(?:$|[，。；、！？])');
const refs=[{title:'人民團體選舉罷免辦法第4條：單記、連記、限制連記',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=4'}];
const choiceA='櫃檯確認限制連記:pending',choiceB='櫃檯確認限制連記:held';
function route(raw,prev){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>420||/合作社|商業會|公會|工會|農會|漁會|區權會|管委會|股東|社區發展協會|罷免|廢票|選票無效|公告|異議|預算|決算|修章|理事長互選|線上|視訊|(?:選票|票上|這張).{0,12}(?:有效|無效)|實際圈了|圈超過.{0,7}有效|(?:不是|並非)(?:一般|普通)協會/.test(t))return null;
 const pick=t===choiceA?'pending':t===choiceB?'held':'';
 const association=/一般協會|普通協會|社會團體/.test(t);
 const ctx=prev&&!association&& !/另問|改問|新題|換題|換新題/.test(t)&&(pick||/^(?:那|所以|如果|更正|補充|其實|實際|同意|贊成|[0-9一二兩三四五六七八九十])/.test(t))&&/同意|贊成|限制連記|圈.{0,4}(?:個|位)|幾個|幾人|表決|剛好/.test(t)?prev:pick&&prev?prev:null;
 if(!ctx&&(!association||!/(?:實體|現場|到場).{0,10}(?:會員大會|選)|會員大會.{0,8}(?:實體|現場)/.test(t)
  ||!/理事|監事/.test(t)||!/限制連記|不要圈滿.{0,8}投法/.test(t)
  ||/不是(?:一般|普通)協會|並非(?:一般|普通)協會|(?:已經|已經有|實際)圈了|圈超過.{0,7}有效/.test(t)))return null;
 const text=t.replace(/[,.!?;:]/g,c=>({',':'，','.':'。','!':'！','?':'？',';':'；',':':'：'})[c]);
 const clauses=text.split(/[，。；！？]/).filter(x=>!/(?:不是|並非)(?:只有|僅|只)?[^，。；！？]{0,22}(?:提議|同意|贊成|表決)/.test(x));
 const stated=clauses.join('，');
 const seats=match(stated,[new RegExp('(?:改?選|應選|挑|補選)'+N+'(?:個|位|名|席)(?:理事|監事)'),new RegExp('(?:理事|監事)(?:要選|應選|名額為)'+N+'(?:席|人|名)')])??ctx?.seats;
 const attendance=match(stated,[new RegExp(N+'(?:個人|人|位|個)(?:有效|實際)?(?:出席|到場)'),new RegExp('(?:有效出席|實際出席|來了|到場有?)'+N+'(?:個人|人|位|個)')])??ctx?.attendance;
 if(!Number.isInteger(seats)||!Number.isInteger(attendance)||seats<2||attendance<1)return null;
 const noVote=pick==='pending'||/(?:還沒|尚未|沒有|未)(?:交(?:會議)?)?(?:實際)?(?:表決|投票)|(?:只有|僅|只是|只是有).{0,12}提議|(?:人|位|個).{0,5}(?:只是|僅|只)提議/.test(stated);
 const voteCounts=clauses.map(c=>match(c,[yesCount,directCount])).filter(n=>n!==null);
 const count=voteCounts.at(-1)??null;
 if(count!==null&&count>attendance)return null;
 const correction=/^更正|^補充/.test(t);
 const votes=noVote?null:count??((pick||correction)?null:ctx?.votes??null);
 const pending=noVote||(count===null&&!pick&&!correction&&ctx?.pending===true);
 const min=Math.ceil(attendance/3),cap=Math.floor(seats/2);
 const scope={seats,attendance,votes,pending};
 const base={direct:true,category:'一般協會｜實體改選',refs,limitedMarkAdoptionContext:scope,questionState:{focus:'association-limited-mark-adoption'}};
 const detail=['若依法採限制連記，每票最多圈'+cap+'位','這組應選'+seats+'席，連記名額不得超過應選名額的一半；採限制連記後，不得再提出把限制名額降低，例如再改成只能圈一個。'];
 const normal=['還沒依法改用限制連記','這組應選'+seats+'席，未取得法定同意前，原則仍採無記名連記法，不要先照提案印發或使用限制連記選票。'];
 if(pending)return {...base,title:'有人提議，不等於同意改採限制連記',summary:'目前不能直接改。實際出席'+attendance+'人，至少要有'+min+'人同意；提議人數不算表決同意票。',steps:[normal,detail]};
 if(votes===null){
  const result={...base,title:'還要確認是否表決及同意人數',summary:'已知有效出席'+attendance+'人，至少'+min+'人同意才可採限制連記。'+(pick==='held'?'請只補實際同意人數，例如「實際有16位同意」。':'光知道出席與應選席次，還不能說已通過。'),steps:[detail]};
  return pick==='held'?result:{...result,choiceHeading:'這一案有實際表決嗎？',choices:[{label:'還沒表決，只是提議',question:choiceA},{label:'有表決，補充同意人數',question:choiceB}]};
 }
 return votes>=min?{...base,title:'同意人數達到限制連記門檻',summary:'可以。有效出席'+attendance+'人，至少要'+min+'人同意；實際'+votes+'人同意，已達本項門檻。這不代表選舉的其他程序一併通過。',steps:[detail]}:
 {...base,title:'同意人數不足，不能改採限制連記',summary:'不能。有效出席'+attendance+'人，至少要'+min+'人同意；只有'+votes+'人同意，未達門檻。',steps:[normal,detail]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationLimitedMarkAdoption=route;
})(typeof window!=='undefined'?window:globalThis);
