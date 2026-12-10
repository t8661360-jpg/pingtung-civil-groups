(function(root){
'use strict';
const ref=(n,label)=>({title:'人民團體選舉罷免辦法第'+n+'條：'+label,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno='+n});
const month='([0-9零一二兩三四五六七八九十]{1,4})';
const num=s=>{
 if(/^\d+$/.test(s))return Number(s);
 const d=c=>'零一二三四五六七八九'.indexOf(c==='兩'?'二':c);
 const v=/^(?:([一二兩三四五六七八九])?十)?([一二兩三四五六七八九])?$/.exec(s);
 if(!v||!s)return null;
 return (s.includes('十')?(v[1]?10*d(v[1]):10):0)+(v[2]?d(v[2]):0);
};
const find=(s,re)=>{
 const x=[...s.matchAll(new RegExp(re,'g'))].map(m=>num(m[1])).filter(n=>Number.isInteger(n)&&n>0&&n<366);
 return new Set(x).size===1?x[0]:null;
};
const mail=/(?:通訊|郵寄)(?:.{0,10})?(?:選|改選|投票)|通訊(?:選舉|改選)|紙本.{0,4}(?:選票|票).{0,13}寄|寄(?:送|出)?紙本(?:選票|票)/;
const cleared=/^(?:換(?:一|個)?題|另問|另外問|新題|新問題|重新問)/;
const other=/合作社|信合社|公會|商業會|工會|管委會|基金會|農會|漁會|罷免|補助|存款|資產負債/;
function route(q,old){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const next=!!(old&&!cleared.test(t)&&/^(?:那|補充|更正|只改|我補)/.test(t));
 if(!t||t.length>300||other.test(t.replace(/(?:人民團體)?選舉罷免辦法/g,''))||(!next&&!/協會|社會團體/.test(t)))return null;
 if(!next&&!mail.test(t))return null;
 if(!/(?:[0-9一二三四五六七八九十]+[天日]前|前[0-9一二三四五六七八九十]+[天日]|章程.{0,12}(?:沒|未|有寫|已寫|允許)|LINE|線上投票|紙本替代)/i.test(t))return null;
 if(!/(?:理事|監事|理監事|改選|紙票|紙本選票|開票)/.test(t)&&!next)return null;
 if(/只問.*(?:修章表決|一般議案)|分區選(?:出)?代表|是否已收到|未收到選票|冒領|代投|投票人代填|已經寄錯|雙掛號|郵局信箱|最遲哪一天|算.*月.*日|公開.*名冊|拍照|轉傳/.test(t))return null;
 const charter= /章程(?:裡|內)?(?:沒有|沒|尚未|未|沒明文)(?:寫|訂|規定|授權|允許)/.test(t)?false:
 /章程(?:裡|內)?(?:明定|有寫|已寫|已訂|有訂|有明文|允許|規定)|章程.{0,7}可以通訊/.test(t)?true:next?old.charter:null;
 const parts=t.split(/[，,、；;。!?？！]/);
 const dates={roster:null,ballot:null};
 for(const k of Object.keys(dates)){
  const p=parts.filter(v=>k==='roster'?/審定|審名冊|名冊|資格|誰能投/.test(v):/紙(?:本)?(?:選)?票|寄(?:出|送|票)|郵寄選票/.test(v));
  // A bound before/after the numeral is accepted only in a clause naming the matching step.
  const actual=p.filter(x=>!/大會(?:日)?前|投票日(?:前|起)|寄出日起|開票後/.test(x)).map(x=>find(x,'(?:開票(?:日)?前|提前|前)'+month+'[天日]')??find(x,month+'[天日]前')).filter(x=>x!=null);
  dates[k]=actual.length&&new Set(actual).size===1?actual[0]:next&&actual.length===0?old[k]:null;
 }
 const reminder=/line.{0,10}(?:只提醒|提醒|提醒用|不做投票|不投票)/i.test(t)&&!/line.{0,8}(?:取代|代替|直接投|投票收)/i.test(t);
 const affirmative=t.split(/[，,、；;。!?？！]/).filter(v=>!/(?:不用|不拿|不以|不會用|不做|不收)(?:line)?(?:.{0,6})?(?:投票|電子票|取代)|(?:line).{0,8}(?:只提醒|不做投票|不收票)/i.test(v)).join('，');
 const replace=/line.{0,6}(?:取代|代替|直接投|投票收|作(?:為)?投票|用來投票)|改用line.{0,8}投票|線上投票.{0,9}(?:取代|代替)/i.test(affirmative);
 const approved=/辦法.{0,10}(?:理事會通過|理事會已|通過了)|經理事會通過/.test(t);
 const filed=/(?:已|後)(?:向.{0,7})?報備|通過後報備/.test(t);
 const steps=[];
 const known=[];
 if(charter===false)known.push('現在不能採通訊選理監事：章程未訂，理事會通過辦法和時間符合也不能取代章程。');
 else if(charter===true)known.push('章程明定可採通訊選舉，才可依下列期限辦理。');
 else known.push('理監事通訊選舉須先有章程規定；若尚未確認，只需先核對章程。');
 if(dates.roster!=null)known.push('開票前 '+dates.roster+' 日審定資格，'+(dates.roster>=45?'符合 45 日的時間要求。':'不足 45 日。'));
 if(dates.ballot!=null)known.push('開票前 '+dates.ballot+' 日寄紙票，'+(dates.ballot>=30?'符合 30 日的時間要求。':'不足 30 日，不可按這個時程寄票。'));
 if(replace)known.push('LINE 或線上回覆不能取代這項法定紙本通訊選票。');
 if(dates.ballot==null&&/會員大會(?:日)?前|投票日(?:前|起)|開票日沒說/.test(t))known.push('只知道相對於大會或投票的日期，還不能判定寄票期限；只需確認實際開票日。');
 if(/草案|網路(?:說|傳)|新版.{0,10}(?:不知|未生效)/.test(t))known.push('未確認生效的新說法或草案不能替代所列現行條文。');
 if(reminder)known.push('LINE 只作額外提醒、並未取代正式通知或依期寄送的紙本選票，不等於用 LINE 投票。');
 steps.push(['兩道期限都由開票日往前算','理事會應在開票日 45 日前開會審定會員（會員代表）資格並造冊供會員閱覽；同次開票日 30 日前依名冊印製、寄送紙本通訊選票。核對的是理事會何時開會及紙票何時寄出，不是一般現場選舉的 15 日。']);
 steps.push(['選務辦法另報備查',approved&&!filed?'即使理事會已通過選務辦法，仍要報主管機關備查。':'選務辦法須提理事會通過後實施，另報主管機關備查；含通知、選務人員、投票規則與認定、開票、爭議及當選通知公告。']);
 if(charter===false)steps.push(['現在怎麼走','依適用的集會方式辦理，或先依法完成修章、再安排通訊選舉，不能補一份理事會紀錄就代替修章。']);
 return {direct:true,guarded:true,category:'協會｜理監事通訊選舉',title:'通訊改選從開票日回推兩個期限',summary:known.join(' '),steps,refs:[ref(23,'通訊選舉及紙本票'),ref(3,'通常採集會方式'),ref(5,'名冊內容')],questionState:{focus:'association-mail-election-calendar'},associationMailCalendarContext:{charter,roster:dates.roster,ballot:dates.ballot}};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route};else root.verifiedAssociationMailElectionCalendar=route;
})(typeof window!=='undefined'?window:globalThis);
