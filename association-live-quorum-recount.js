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
// Match affirmative procedural evidence as a unit. Neither a private count
// nor a motion alone establishes an official result. Ignore negated estimates
// only when a separate clause supplies affirmative completion.
const lawfulFinish=/(?:已(?:經)?|剛(?:剛)?)?(?:依法|照程序|按程序|照法定程序)(?:已(?:經)?|完成|正式|當場|重新|現場|又|辦妥){0,5}(?:清查|清點|點名|點完|重新點|數清|數過|數完)|(?:清查|清點|點名)(?:已|也)?(?:依法|照程序)(?:辦完|做完|完成)|(?:確定|依法)(?:清點|清查)(?:的結果|結果|後)/;
const procedural=/(?:有投票准了清點|表決同意清查又依法清查完|動議有通過|動議表決有過|提案有投過|表決(?:同意|通過)|投票准了|投票通過清查|投票通過清點|(?:有|已)投過(?:清點|清查)(?:那案|動議|提案)).{0,40}(?:清查|清點|數完|在場|點完|清完)|(?:清查|清點)(?:動議|提案|那案)?.{0,12}(?:已|有|正式)(?:表決|投票)?(?:通過|過了)|(?:清點|清查)(?:那案|這案|動議|提案).{0,10}(?:有投過|投過|投票過|投過了|有過|正式過了)(?:.{0,15}(?:重新數過|清點|在場|只剩)|)/;
const notYet=/(?:尚未|還沒|未|沒有).{0,8}(?:交付表決|依法清查|依法清點|完成清查|完成清點|清點|清查)|動議.{0,4}(?:未過|沒過|沒通過|尚未通過)|只有?提出.{0,5}(?:動議|清查|清點)|不確定.{0,9}(?:通過|清點)/;
const futureRecount=/(?:提出要|提請要|想|打算|要不要|能不能|可不可以|是不是要|是否要).{0,7}(?:依法|照程序)(?:清點|清查)/;
const informal=/(?:私下|私底下|自行|自己|偷偷)(?:目測|估算|估計|估|看|數|點)|(?:個人|私下)清點/;
const unpaidMotion=/(?:清查|清點)(?:的)?(?:動議|提案|那案)?.{0,11}(?:尚未|還沒|還未|沒有|未)(?:正式|交付|付|進行){0,3}表決/;
const agendaOnly=c=>/(?:議案|預算案|表決票|選票|委任|通知|少數意見)/.test(c)&&!/(?:在場|有效出席|清點|清查)/.test(c);
const laterLegalCount=/(?:確實|正式|當場)(?:已)?(?:表決)?通過(?:正式)?(?:清查|清點)|(?:清查|清點)(?:動議|那案|提案).{0,12}(?:通過|投過)|(?:有|已)投過(?:清點|清查)(?:那案|動議|提案)/;
const safeContext=s=>/(?:一般|普通)協會|一般社會團體/.test(s);
const actualFinish=/(?:(?:清查|清點|點名)(?:也|已|已經)?(?:辦完|做完|完成|的結果|後)|(?:點完|數完|清完|重新數過|重新點過|重新數|正式數過|清點完|清點後|清查後|還在場|有\d+人在場))/;
const explicitCountPair=s=>/(?:清查|清點)(?:動議|那案|提案).{0,9}(?:正式投票過(?:了)?|投過|表決通過|有通過)|(?:當場|主席)(?:已)?正式投過|(?:清查|清點)動議(?:已(?:經)?|現場|當場|正式|有)?(?:表決|投票)?通過|動議通過.{0,4}(?:清查|清點)(?:已|也)?(?:做完|辦完|完成)/.test(s)
 &&/(?:現場也?(?:做完|點過|清點完成|數過)|正式數這時現場|當場點過|(?:清點|清查)(?:結果|做完|辦完|完成))/.test(s);
const completeEvidence=(s)=>!unpaidMotion.test(s)&&!notYet.test(s)&&!informal.test(s)&&!futureRecount.test(s)&&(lawfulFinish.test(s)||explicitCountPair(s)||(procedural.test(s)||laterLegalCount.test(s))&&actualFinish.test(s));
// Count the current floor only after a properly approved motion. Do not treat
// signed attendance or the caller's private recount as the official result.
function exactAssemblyCount(text,prior){
 const s=String(text??'').normalize('NFKC').replace(/\s+/g,'');
 if(!s||s.length>430)return null;
 if (/(?:私下|我自己|自行)(?:又|有|再|剛剛|剛|重新){0,4}(?:點名|重點|數人|數過|數到|重數)|(?:還沒有|還沒|尚未|未曾)(?:依法|正式|當場)?(?:重數|重新點名|正式點完)/.test(s))return null;
 const keep=!!(prior?.liveAssembly&&/^(?:更正|補充|那|剛才|不是|剛剛算錯|這回只改|這次只改|這次只更正|只改一件事|剛剛那個數字)/.test(s)&&!/(?:另問|另外問|新的一題|換個問題|換一題|另起一題)/.test(s));
 const t=s.replace(/(?:也)?(?:不是|不問|並非)(?:在問)?(?:(?:一般|普通|信用)?合作社|(?:商業|工業)?(?:同業)?公會|理事會|監事會)(?=[,.。;!?、]|$)/g,'')
  .replace(/(?:不是|並非|不算)(?:說)?(?:有人|大家|我(?:們)?)?(?:私下|私底下|自行)(?:目測|估算|估計|估出來(?:的)?|估(?=[,.。;!?、]|$)|看一看|清點|數|點)(?:而已)?/g,'');
 if(!keep&&!safeContext(t))return null;
 if(keep&&/(?:已(?:經)?|正式)宣布散會|已(?:經)?閉會/.test(t))return null;
 if(/職業團體|合作社|社員|工會|公會|農會|漁會|理事會|監事會|視訊|法人登記|修章|改章|章程變更|罷免|改選|解散|撤銷|委託|代理/.test(t))return null;
 if(!keep&&!/(?:會員(?:代表)?大會|開大會|大會|有資格的會員|會員.{0,8}都有資格|人都有資格|主席.{0,10}宣布散會)/.test(t))return null;
 // Ignore hypothetical alternatives and numerals explicitly superseded.
 const stated=t.replace(/(清查動議(?:已|確實)(?:表決)?通過)[，,](?:正式)?點名(?:只剩|只|有|是)(?=[0-9零〇一二兩三四五六七八九十百])/g,'$1，清查後在場')
  .replace(/重新點名(?:是|為|確定)([0-9零〇一二兩三四五六七八九十百]{1,5})(人|個人|位|名)(?:仍|還)?在場/g,'重新清點後在場$1$2')
  .replace(/(?:普通的同意不同意二選一|普通的同意或不同意二選一)表決/g,'普通議案')
  .replace(/依法點完(?:的結果)?/g,'依法正式清點後')
  .replace(/(?:現場)?(?:重新數過|重新數完|數完在場的人)/g,'現場重新清點完')
  .replace(/(?:法定|正式)(?:現場)?清查(?:完|後)(?:的結果)?/g,'依法正式清點後')
  .replace(/(?:正式|當場|現場)(?:已)?通過((?:清查|清點)(?:動議)?)(?=[，,。;!?、]|$)/g,'表決通過$1')
  .replace(/(?:清查|清點)(?:的)?動議(?:確有|確已|確實)(?:表決)?通過/g,'清查動議已表決通過')
  .replace(/(?:實點|點完|清查結果|清查完|清點結果)(?:確定|剛好|只剩|只|還|剩|是|為|有){0,6}(?=[0-9零〇一二兩三四五六七八九十百])/g,'清查後在場')
  .replace(/(?:應到|應出席)(?:合計|總共|共|總計)(?=[0-9零〇一二兩三四五六七八九十百])/g,'應到');
 const cs=stated.split(/[,.。;!?、]/).filter(Boolean).filter(c=>!/^(?:那|另)?(?:假如|如果|若|假設|萬一)/.test(c));
 const p=cs.filter(c=>!/(?:不是|並非)原簽到|不是事後補簽/.test(c)||/清查|清點|實點/.test(c)).join('，');
 if(/私下(?:清點|估算|數|點)|自行估計|(?:清查|清點)(?:的)?(?:動議)?(?:尚未|還沒|沒有|未|沒)(?:交付)?(?:通過|完成|表決)|(?:尚未|還沒|未)依法清點|不確定.{0,9}(?:通過|清點)|只提[^，。]{0,8}(?:清點|清查)(?:而已)?$/.test(p))return null;
 const motion=/(?:依法|法定)(?:清查|清點)後(?:實際)?(?:有效)?(?:出席|在場)|表決通過(?:清查|清點)(?:動議)?(?=，(?:清查後在場|清點|點完))|(?:清查|清點|重點|重數).{0,18}(?:表決)?(?:依法)?(?:有(?:表決)?|已(?:表決)?)?通過|(?:確有|已經?|並|再|正式|都有)?表決(?:同意|通過).{0,13}(?:清查|清點|實點|點完)/;
 const after=/(?:正式|依法)(?:重新)?(?:數過|點過|數完|點完)|(?:依法|正式|實際|實點(?:確定)?).{0,8}(?:清查|清點|實點|點完|在場)|清查.{0,10}通過.{0,8}(?:後|點到|剩|實點)|點完|正式點到|依法點完|清點(?:結果|後)|清查結果|清查後在場|實點確定/;
 const certain=completeEvidence(p);
 if(unpaidMotion.test(p)||notYet.test(p)||futureRecount.test(p)||informal.test(p)||!(motion.test(p)||certain||keep&&prior.state==='confirmed'&&after.test(p)))return null;
 const total=parse(p,'(?:依法應到|應到|應出席|全體應到|在籍|全體|名冊仍|原定)(?:有|共|為|合計)?')??value(p.match(new RegExp('會員(?:代表)?大會('+N+')(?:應到|應出席)(?=[，,。;!?]|$)'))?.[1])??value(p.match(new RegExp('(?:應到|應出席|在籍|全體)(?:共|有|合計)?('+N+')(?=[，,。;!?]|與|仍|不變|維持|$)'))?.[1])??value(p.match(new RegExp('(?:(?:原本?|全體)('+N+')'+U+'?(?:依法)?(?:應到|應出席)|('+N+')'+U+'(?:依法|本來|原來)?(?:應到|應出席|要出席|要到|要來|應該來))'))?.slice(1).find(Boolean))??
  parse(p,'(?:本來|原本)(?:有|要)')??value(p.match(new RegExp('(?:協會|社會團體)('+N+')'+U+'(?=會員|在籍|都有資格|有資格|，)'))?.[1])??
  value(p.match(new RegExp('('+N+')'+U+'(?:會員|有資格(?:的會員)?|都有資格)(?!在場|出席)'))?.[1])??(keep?prior.total:null);
 const explicitResult=new RegExp('清查後在場('+N+')'+U+'(?=[，,。;!?、]|$)');
 const actualCs=cs.filter(c=>!agendaOnly(c)&&!/^(?:不是|並非|不算)|(?:原先|最初|起初|一開始|原本).{0,8}(?:簽到|到場|在場)/.test(c));
 const remaining='(?:正式|實際|依法|清點|清查|點完|實點|點到|確認|數完|核對)(?:重新|清點|清查|點完|點到|通過|結果|在場|後|確定|有效|出席|只|共|有|為|到|仍|還|剩){0,11}';
 const between=new RegExp('(?:正式清查後|依法正式清點後|正式清點後)(?:現在|還|有效|在場|到場|是|有|實際|只剩){0,8}('+N+')'+U);
 const reversed=new RegExp('('+N+')'+U+'(?:是)?(?:正式|實際|依法)?(?:清查|清點).{0,26}(?:在場|查過|數)');
 let current=null;
 for(const c of actualCs){
  const found=value(c.match(explicitResult)?.[1])??value(c.match(between)?.[1])??parse(c,remaining)??value(c.match(new RegExp(remaining+'('+N+')$'))?.[1])??value(c.match(reversed)?.[1]);
  if(found!==null)current=found;
 }
 if(current===null&&after.test(p))current=parse(p,'(?:點完|清查(?:後|完)|清點(?:後|完)|實點|確認)(?:確定|實際|有效|仍|才|就|只|還|剩|有|在場|後|剛好){0,9}');
 if((certain||keep&&prior.state==='confirmed'&&after.test(p))&&current===null){
  const fall='(?:還在場|有效在場|有效出席(?:就是|有|只剩|為)?|正式數這時現場|重新數過(?:只剩|剩|是)?|真正(?:還)?剩|目前(?:只有|只剩|有)|現在(?:有效在場|還在場|有|只剩)?|正式清點後(?:到場|在場)?|只剩|數完(?:剩)?|點過(?:還)?剩|清完(?:是)?|(?:現場|依法)清點(?:的結果|後|是)?|剩下|剩|在場)(?:的(?:有效)?會員|只剩|只有|有效|還|有|是|就)?';
  for(const c of actualCs){
   const x=parse(c,fall)??value(c.match(new RegExp(fall+'('+N+')$'))?.[1])??value(c.match(new RegExp('('+N+')'+U+'(?:還|仍)?在場'))?.[1])??value(c.match(new RegExp('(?:正式(?:清查|清點)?|依法(?:清查|清點)?|清點的有效在場|(?:清點|清查)後(?:有效)?(?:到場|在場)|剩|只剩)(?:有效)?(?:只剩|為|是)?('+N+')(?=$)'))?.[1]);
   if(x!==null)current=x;
  }
 }
 if(current===null&&keep&&prior.state==='confirmed'&&/(?:正式清查|正式清點|依法清查|依法清點)(?:的事)?(?:不變|維持)|(?:應到|正式清查).{0,13}(?:不變|維持)/.test(p)&&Number.isInteger(prior.current))current=prior.current;
 if(!Number.isInteger(total)||total<=0||!Number.isInteger(current)||current<0||current>total)return null;
 const min=Math.floor(total/2)+1,stop=current<min;
 const minutes=/紀錄|記錄|報備|備查|寫怎麼|怎麼寫|怎麼記/.test(p);
 const expulsion=/除名/.test(p);
 const normal=/一般工作(?:計畫|案)|工作計畫案|一般議案|普通議案|普通案|一般案|一般預算|普通預算/.test(p);
 const earlierApproved=/(?:出席不足前|清查之前|清查前|人數不足前).{0,12}(?:已|曾)?(?:依法|合法)表決|(?:第一(?:個)?(?:一般議)?案|前案|上一案).{0,4}(?:依法|合法)投完|(?:前案|第一(?:個)?(?:一般議)?案|上一案|前一案).{0,35}(?:已(?:經)?|有).{0,13}(?:依法|合法|正式)(?:(?:表決|投票)?通過|投完|完成表決)/.test(p)&&!/(?:前案|第一(?:個)?案|上一案|第一個).{0,12}(?:也還沒投|還沒投|未表決|沒有表決|仍未決議)|不是已經通過/.test(p);

 const steps=[['成會看有效清點而非舊簽到',`應到 ${total} 人，須過半，至少 ${min} 人；這次依法清點有效在場 ${current} 人。不能靠原簽到或事後補簽改結果。`]];
 if(earlierApproved)steps.push(['先前已合法表決的案與後面的案分開','前案如在符合法定出席與同意門檻時已合法完成，不因後來依法清查不足就自動失效；尚未表決的後案則依這次清查結果處理。']);
 if(stop)steps.push(['未表決的案如實記載','請記錄清查動議結果、實際到場人數、散會時間及未表決的議案。不把沒有表決寫成否決或通過，不等人回來沿用舊簽到或會後補投；未完成事項另依法召集。']);
 if(!stop&&/(?:尚未|沒有|沒|未)(?:實際|正式|依法)?(?:投(?:票|過)?|表決)|一票都未投/.test(p))steps.push(['尚未表決，就不能寫成已通過','即使人數足了，也要就決算、除名或其他議案按各自規則依法議決；未表決的項目先據實記錄。']);
 if(!stop&&normal){
  const need=Math.floor(current/2)+1;
  const np='(?:一般工作(?:計畫|案)|工作計畫案|一般議案|普通議案|普通案|一般案|一般預算|普通預算)';
  const n=value(p.match(new RegExp('(?:一般工作(?:計畫|案)|工作計畫案)(?:有|共|只有)?('+N+')票(?:算|有|會|夠|嗎)'))?.[1])??value(p.match(new RegExp(np+'(?:案|那案|[，,]|的話|票數|表決結果|目前|實際|只有|只|僅|有|共|為|是){0,6}('+N+')(?:票|人)?(?:同意|贊成|已同意)'))?.[1])??value(p.match(new RegExp(np+'(?:案|那案|[，,]|的話|目前|實際|只有|只|僅|有|共|為|是){0,6}(?:同意|贊成)('+N+')(?:票)?'))?.[1]);

  steps.push(['一般議案按多數門檻',`若採一般過半數同意的表決，以 ${current} 人計至少 ${need} 票。`+(n!==null?`${n} 票${n>=need?'達到':'未達'}這個票數門檻。`:'')]);
 }
 if(!stop&&expulsion){
  const need=Math.ceil(current*2/3);
  const n=value(p.match(new RegExp('除名(?:案|那案|，|票數|表決結果|表決|實際|只有|只|僅|有|共|為|是){0,6}('+N+')票(?:同意|贊成|算|能|夠|有|嗎|[，。]|$)'))?.[1]);
  steps.push(['除名還要看同意票及法定事由',`除名案以有效出席 ${current} 人計，至少要 ${need} 票同意。`+(n!==null?`${n} 票${n>=need?'達到':'未達'}這個票數門檻。`:'')+'票數達標只是一項條件，仍須有人民團體法第14條的法定事由和合法程序。']);
 }
 if(!stop&&normal&&expulsion)steps.push(['兩案票數不合併','一般議案和除名應分開表決、按該案票數判斷，不把其他議案的同意票移過來。']);
 if(minutes)steps.push(['大會紀錄期限另算','原會員（代表）大會紀錄應在實際閉會後30日內報主管機關備查。機關收件也不等於補成會議決議。']);
 const faq=law('D0020094',16,'人民團體會務輔導辦法');
 return {direct:true,guarded:true,category:'一般協會｜大會會中清查',title:stop?'依法清點不足，應散會':'依法清點達標，可依規續會',
 summary:stop?`依法清點後只有 ${current} 人，未達 ${min} 人；主席應立即宣布散會，不能再表決。`:`依法清點後有 ${current} 人，已達 ${min} 人的成會門檻，不必因人數而散會。接下來各議案的同意票另外算。`,
 steps,refs:[faq,assoc(27),...(minutes?[law('D0020094',12,'人民團體會務輔導辦法')]:[]),...(expulsion?[assoc(14)]:[])],
 associationQuorumRecount:{q:s,liveAssembly:true,state:'confirmed',total,current},questionState:{focus:'cross-association-quorum-recount'}};
}

// A specific, confirmed in-meeting recount supersedes initial attendance for
// this charter ballot. Do not infer a count from departures or a private tally.
function recountedCharter(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const reset=/^(?:那我)?(?:換題|換一題|換個問題|另外問|另問|新題|改問)/.test(t);
 const follow=!reset&&prior?.charterRecount===true&&/^(?:更正|補充|只改|這次只改)/.test(t);
 if(!t||t.length>420||/合作社|社員|公會|工會|理事會|監事會|補選|改選|罷免|除名|代理|委託|解散|視訊|通知期限|會前通知|理事長|補送章程|選舉|決算|會費|沒通過動議|未清點|沒有清點|還沒清點/.test(t))return null;
 if(!follow&&!(/(?:一般|普通)協會|一般社會團體/.test(t)&&/會員(?:代表)?大會/.test(t)&&/修章|改章|修改章程|修正章程/.test(t)))return null;
 if(/代表大會|法人登記已完成|已(?:經)?(?:辦理|完成|是|在法院)?法人登記|已在法院登記|已是社團法人/.test(t))return null;
 const clear=/(?:還沒|尚未|沒有|不確定|是否|如果|假設|假如|只提|私下|自行|目測)[^,。;、!?]{0,14}(?:清點|清查|動議|點人)|(?:清點|清查)動議.{0,6}(?:沒有|沒|未)(?:表決|通過)/.test(t);
 // Only use the count immediately tied to a completed lawful recount.
 const recap='(?:(?:依法|照程序)(?:正式|重新)?(?:清查|清點)(?:完|後|結果)|(?:依法)?通過(?:清查|清點)動議(?:並|後)(?:清點|清查))';
 const actual=!clear?parse(t,recap+'(?:為|剩|剩下|只剩|清點|清查|在場|有|核定|確定|是|實際){0,7}')??(follow&&!/(?:清查|清點)/.test(t)?prior.current:null):null;
 if(actual===null)return null;
 const filed=/(?:只|僅)(?:在縣府|在主管機關)?立案|(?:還沒|沒有|尚未|未)(?:做|辦理?|完成|經)?(?:法院)?(?:法人)?登記/.test(t)||(follow&&prior.filed);
 if(!filed)return null;
 const total=parse(t,'(?:應到|應出席|全體|會員共|一共|合計)(?:為|共|有)?')??value(t.match(new RegExp('('+N+')'+U+'(?:會員)?(?:依法)?(?:應出席|應到|要出席)'))?.[1])??(follow?prior.total:null);
 const yes= value(t.match(new RegExp('(?:有|仍是|還是)?('+N+')(?:票|人|名|位)(?:贊成|同意|說好|點頭)'))?.[1])
   ??value(t.match(new RegExp('(?:贊成|同意)(?:票數|票|的)?(?:還是|仍是|為|有|共|是)?('+N+')(?:票|人|名|位)'))?.[1])??(follow?prior.yes:null);
 if(!Number.isInteger(total)||total<1||actual>total||yes>actual)return null;
 const min=Math.floor(total/2)+1,need=Math.ceil(actual*2/3);
 const minutes=/會議紀錄|大會紀錄|紀錄多久|記錄多久/.test(t)||(follow&&prior.minutes);
 const steps=[['清點結果與簽到分開','按已依法確認的實際出席人數計算這一案；初始簽到、私下估計及會後補簽不取代正式清點。']];
 if(minutes)steps.push(['會議紀錄另計期限','大會紀錄於實際閉會後30日內報主管機關備查。與修章是否通過分開，表決結果據實記載。']);
 const summary=actual<min?`應到 ${total} 人，成會至少 ${min} 人。依法清點只剩 ${actual} 人，不足，主席應宣布散會，不能繼續表決修章。`:
  `依法清點 ${actual} 人，達成會門檻 ${min} 人。只在主管機關立案的協會，修章至少要 ${need} 票同意。`+
  (yes===null?'只要再確認這一案有幾票有效同意。':yes>=need?` ${yes} 票達到同意門檻；仍須符合合法召集、議程及表決程序。`:` ${yes} 票未達門檻，還差 ${need-yes} 票。`);
 return {direct:true,guarded:true,category:'一般協會｜清點後修章',title:'修章同意票按依法清點的出席數算',summary,steps,refs:[law('D0020094',16,'人民團體會務輔導辦法'),assoc(27),...(minutes?[law('D0020094',12,'人民團體會務輔導辦法')]:[])],associationQuorumRecount:{q:t,liveAssembly:true,state:'confirmed',charterRecount:true,total,current:actual,filed,yes,minutes},questionState:{focus:'cross-association-quorum-recount'}};
}

function spokenMidAssemblyRecount(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>300||/合作社|公會|工會|整理小組|監事會|理事會|視訊|修章|改章|除名|解散|改選|罷免|委託|代理|撤銷|補選|設立/.test(t))return null;
 const sel=t.match(key)?.[1],pendingContext=!!prior?.spokenMidRecount;
 const own=/(?:一般|普通|我們|本)協會|一般社會團體/.test(t)&&/大會/.test(t);
 const follow=pendingContext&&!/換題|另問|改問|新題/.test(t)&&/^(?:現在|更正|補充|那|只改)/.test(t);
 if(!own&&!follow&&!(sel&&pendingContext))return null;
 if(/私下|目測|自己數|未經表決|沒表決|不是依法表決|未依法表決|動議沒通過|不確定|正式宣布散會|已(?:經)?閉會/.test(t)&&sel!=='notPassed')return null;
 const total=parse(t,'(?:原應到|應到|應出席)(?:為|共)?')??value(t.match(new RegExp('(?:本來|應到|應出席)('+N+')'+'(?=[，,。、]|名應出席|人)'))?.[1])??value(t.match(new RegExp('('+N+')'+U+'應出席'))?.[1])??((follow||sel)?prior.total:null);
 if(!Number.isInteger(total)||total<=0)return null;
 const approved=/表決清查動議(?:已過|已(?:經)?通過)|(?:表決|投票)通過清查|依法表決後重點名|會中正式清點|已(?:經)?依法重數/.test(t);
 const waiting=/還沒(?:有)?(?:正式)?(?:清點|清查)|清查動議還沒過|尚未(?:實點|清點)/.test(t);
 const approvedResult=!waiting&&!/(?:如果|假設|假如|萬一)(?:已|依法|會中)?(?:表決|重點名|正式清點)/.test(t)&&(approved||follow&&prior.state==='confirmed'&&/清點(?:後|結果)?(?:只)?剩|清查後實到/.test(t));
 const selected=t.match(key)?.[1];
 const suggested=/提議清查在場|有到場的人喊要點名|出席者提議在場重點名/.test(t);
 if(!approvedResult&&!suggested&&!selected)return null;
 const clean=t.replace(new RegExp('不是'+N+'(?:人|個)?而是','g'),'是');
 const actual=approvedResult?(parse(clean,'(?:正式清點|重新點完|重新點名|重點名|清點|清查後實到)(?:的結果|是|只|只有|只剩|剩|有效|剛好|還|有){0,5}')??null):null;
 if(actual!==null&&(actual<0||actual>total))return null;
 const example=!approvedResult&&!selected?parse(t,'(?:清查只剩|清出來剛好|清查若只剩)'):null;
 const min=Math.floor(total/2)+1,hasCount=actual!==null;
 const state=selected??(approvedResult?'confirmed':'pending');
 const summary=hasCount?(actual<min?`依法清點只剩 ${actual} 人，未達 ${min} 人，主席應立即宣布散會，不能繼續表決新案。`:`依法清點現有 ${actual} 人，已達至少 ${min} 人的出席門檻。其他程序合法即可繼續；議案是否通過仍要另看各案票數。`):state==='confirmed'?`如果已依法通過動議並清點完成，請只補正式清點人數；應到 ${total} 人不用重說。`:state==='notPassed'?'沒通過清查動議，就不能把自行點名當成正式清查。':'由出席者提出清查動議，主席應交付現場表決；以表決人數較多數同意後，才清點在場。';
 const steps=[['正式清點不同於原簽到',`應出席 ${total} 人，成會需要過半數，也就是至少 ${min} 人；正式清點結果不能用原簽到補足。`]];
 if(Number.isInteger(example)&&example>=0&&example<=total)steps.push(['按你給的情境先說結論',`若正式清點是 ${example} 人，${example<min?'出席不足，要宣布散會。':'人數達標，仍須確認其他程序。'}`]);
 const minutes=/紀錄|記錄|備查/.test(t);
 if(minutes)steps.push(['據實記錄已開及未處理事項','記載原始簽到、離席情形、清查動議及表決、依法清查結果、散會與未處理議案。於實際閉會後30日內報主管機關備查。']);
 return {direct:true,guarded:true,category:'一般協會｜大會會中清查',title:hasCount?(actual<min?'依法清點不足，應散會':'依法清點達標，可依規續會'):'會中清點：先表決，再看實到',summary,steps,refs:[law('D0020094',16,'人民團體會務輔導辦法'),...(minutes?[law('D0020094',12,'人民團體會務輔導辦法')]:[])],associationQuorumRecount:{q:t,liveAssembly:true,spokenMidRecount:true,state,total,current:actual},questionState:{focus:'cross-association-quorum-recount'},...(!selected&&state==='pending'?{choiceHeading:'現場動議到了哪一步？',choices:Object.entries(choices).map(([k,label])=>({label,question:'櫃檯確認清點狀態:'+k}))}:{})};
}
function liveAssemblyMotion(q,prior){
 const charter=recountedCharter(q,prior);if(charter)return charter;
 const up=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 // Narrow follow-up: the caller explicitly confirms a completed, approved recount.
 if(prior?.liveAssembly&&/^(?:更正|補充)[，,：:]?經(?:表決)?同意(?:後)?(?:正式)?清點後/.test(up)&&up.length<=250&&Number.isInteger(prior.total)&&prior.total>0
   &&!/不確定|聽說|私下|目測|未依法|還沒清點|沒通過|改問|新題|另問|合作社|社員|公會|工會|理事會|監事會|撤銷|代理|解散|修章|改章|罷免|補選|改選|已(?:經)?(?:宣布散會|閉會)|(?:應到|應出席|名冊|分母)(?:人數)?(?:改成|改為|有變|更正為)|分母.{0,3}改為/.test(up)){
  const clean=up.replace(new RegExp('不是'+N+U+'[，,、]'),'');
  const current=parse(clean,'(?:同意(?:後)?(?:正式)?清點後[，,：:]?|[，,])(?:是|有效|剩|只剩|有|共)?','(?:還|仍)?在場');
  const statedTotal=value(clean.match(new RegExp('('+N+')'+U+'(?:依法)?(?:應出席|應到)'))?.[1])??parse(clean,'(?:應出席|應到)(?:是|有|總計|共|改為|改成)?');
  if((statedTotal===null||statedTotal===prior.total)&&Number.isInteger(current)&&current>=0&&current<=prior.total){
   const total=prior.total,min=Math.floor(total/2)+1,stop=current<min;
   return {direct:true,guarded:true,category:'一般協會｜大會會中清查',title:stop?'依法清點不足，應散會':'依法清點達標，可依規續會',
     summary:stop?'依法清點後 '+current+' 人，未達 '+min+' 人；主席應立即宣布散會。':'依法清點後 '+current+' 人，已達 '+min+' 人的出席門檻，其他程序符合即可繼續。',
     steps:[['保留原已知分母','應到 '+total+' 人，須超過一半。原簽到不取代經表決後依法完成的現場清點。']],
     refs:[law('D0020094',16,'人民團體會務輔導辦法'),assoc(27)],
     associationQuorumRecount:{q:up,liveAssembly:true,state:'confirmed',total,current},questionState:{focus:'cross-association-quorum-recount'}};
  }
 }
 const facts=exactAssemblyCount(q,prior);if(facts)return facts;
 const spoken=spokenMidAssemblyRecount(q,prior);if(spoken)return spoken;
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const selected=raw.match(key)?.[1];
 const scoped=prior?.liveAssembly===true;
 const follow=scoped&&/^(?:那|補充|更正|只改一件事|這回只改|這次只改)/.test(raw)&&!/(?:另外問|換題|另問|另起一題)/.test(raw)&&/清查|清點|重數|實到|在場|散會/.test(raw);
 if(selected&&!scoped)return null;
 const old=selected?prior.q:raw;
 if(!old||old.length>320||/合作社|社員|公會|工會|社團法人|法院登記|理事會|監事會|農會|漁會|選舉|改選|補選|罷免|修章|除名|追認|已通過的決議|撤銷|解散|法院|用印|提款|銀行|視訊/.test(old))return null;
 const ordinary=/(?:一般|普通|我們|本)協會|一般社會團體/.test(old);
 if(!follow&&!selected&&!(ordinary&&/(?:會員(?:代表)?大會|大會|協會.{0,45}(?:會員|有人|主席|現場|理事長))/.test(old)))return null;
 if(/事後.{0,6}(?:閱覽|調閱|查閱|要簽到|看簽到)/.test(old.replace(/(?:不是|不問)事後.{0,6}(?:閱覽|調閱|查閱|看簽到)/g,'')))return null;
 const motion=/(?:清點|清查|重新點|重新數|點人|查人數|私下數)/;
 if(!motion.test(old)||!/離開|離席|離場|走了|走一|離去|剩|在場|清查|動議|表決/.test(old))return null;
 const ask=/還能|繼續|怎麼|可不可以|能不能|可以|要不要|該|嗎|會不會|如何|散會|結果/;
 if(!ask.test(old)&&!(selected||follow))return null;
 const denied=unpaidMotion.test(old)||informal.test(old.replace(/(?:不是|並非|不算)(?:說)?(?:有人|大家|我(?:們)?)?(?:私下|私底下|自行)(?:目測|估算|估計|估出來(?:的)?|估(?=[,.。;!?、]|$)|看一看|清點|數|點)(?:而已)?/g,''))||/(?:沒(?:有)?|未)(?:正式|先|提請(?:大會)?|經|交付|現場){0,3}(?:表決|提動議|提出清查)|動議(?:表決)?(?:沒(?:有)?|未)通過|(?:私下|自己|偷偷)(?:先)?(?:數|點)|不是依法清點/.test(old);
 const positive=completeEvidence(old)||/(?:表決(?:已)?同意|表決通過|投票同意|表決.{0,6}點頭).{0,8}(?:清點|清查|重新數)|(?:清點|清查|重新數)(?:的)?動議.{0,7}(?:表決通過|表決同意|已通過)|主席.{0,7}交付表決.{0,17}(?:同意|點頭).{0,7}(?:重新數|清點|清查)|依法(?:完成|重新)?(?:清點|清查)後/.test(old);
 const passedMotion=/(?:動議有通過|(?:清查|清點)動議通過|動議(?:已(?:經)?|有)?(?:表決|投票)通過)|(?:清查|清點)(?:的)?(?:動議|提案|那案).{0,4}(?:有|已|正式)(?:表決|投票)?(?:通過|過了)|(?:清查|清點)動議.{0,5}(?:表決|投票)通過|(?:已(?:經)?|當場|現場)?(?:表決|投票)?通過(?:清查|清點)動議/.test(old);
 const waiting=!selected&&passedMotion&&!unpaidMotion.test(old)&&/(?:(?:還沒|尚未|未完成|沒有)(?:把實到的|把在場的|把實際在場的|有效出席人數|人數|依法|正式|完成){0,4}(?:清點|清查|(?:正式)?數)|(?:清點|清查)(?:也|還)?(?:沒|未)(?:做完|完成|辦妥))/.test(old);
 const request=/(?:有人|會員|出席人員)(?:已經|已|剛才|剛剛)?(?:提出|提了?|要求|提議).{0,9}(?:清點|清查|點人)|(?:清點|清查)動議/.test(old);
 const clearDone=positive&&!denied&&!/(?:假設|如果|萬一|要是).{0,12}(?:表決通過|表決同意|依法清點)/.test(old);
 const state=selected??(waiting?'awaitCount':denied?'notPassed':clearDone?'confirmed':request?'pending':follow?prior.state:null);
 const total=parse(old,'(?:有|共|合計|總共|全部|全體|原有|應到)(?:在籍|有效|全部)?','(?:在籍|有效)?會員')
  ??value(old.match(new RegExp('(?:協會|全體會員)(?:有|共)?('+N+')'+U+'(?=,|[。;、]|會員)'))?.[1])
  ??parse(old,'(?:全體|應到|依法應出席)(?:會員(?:人數)?)?(?:有|共|為)?','(?=[,。;、]|最初|最早|本來|原本|簽到|有效|$)')
  ??value(old.match(new RegExp('('+N+')'+U+'(?:依法)?(?:應到|應出席)(?=[，,。;!?、]|$)'))?.[1])
  ??value(old.match(new RegExp('(?:有)?('+N+')'+U+'應出席(?=[，,。;!?、]|$)'))?.[1])
  ??value(old.match(new RegExp('(?:大會[，,、])?(?:名單|名冊)(?:有|共)?('+N+')'+U+'(?=[，,。;!?、]|$)'))?.[1])
  ??((follow||selected)?prior.total:null);
 const counted=parse(old.split(/[,.。;!?、]/).filter(c=>!agendaOnly(c)).join('，'),'(?:確認(?:目前|在場)?(?:只)?剩|清點後(?:在場|只剩|剩)?|清查後(?:在場|只剩|剩)?|數完(?:後)?(?:只)?剩|只剩|剩下|在場)(?:只有|有|為)?')??null;
 const safeTotal=Number.isInteger(total)&&total>0?total:null;
 const actual=state==='confirmed'&&Number.isInteger(counted)&&counted>=0&&(!safeTotal||counted<=safeTotal)?counted:null;
 const min=safeTotal?Math.floor(safeTotal/2)+1:null;
 const stop=actual!==null&&min!==null&&actual<min;
 const next=actual!==null&&min!==null&&actual>=min;
 const summaries={
  awaitCount:'清查動議已通過，但還沒正式清點。請完成現場清點；不把私下估計當成正式清查結果，現在不要單憑估算就宣布散會。',
  pending:'先請主席把清查動議交付現場表決。還沒通過並清點前，不把原簽到或私下估計當成新的法定出席結果。',
  notPassed:'只有私下估算、沒有依法表決清查，不當成正式清查結果。不直接宣布剛才的決議無效；出席者可提出清查動議。',
  confirmed:stop?'依法清點後人數不足，主席應立即宣布散會，不能繼續表決。':next?'依法清點後達出席門檻，後續仍要按各議案的法定同意票數表決。':
  '清查動議已通過，按實際清點人數判斷；不足法定門檻就散會，不能用原簽到補人。'
 };
 const steps=[['現場清查的正確順序','由出席人員提出清查動議，主席現場交付表決；以表決人數較多數同意後清點在場。細節以實際簽到、有效書面代理和清查結果為準，發言與私下估算不取代正式清查。']];
 const estimate=parse(old,'(?:聽說|有人說)(?:現在|只|還)?剩')??parse(old,'(?:[，,。;!?、]|^)(?:若|如果)(?:依法)?(?:清完|點完|清點後)(?:只)?剩');
 if(min!==null&&state!=='confirmed'&&Number.isInteger(estimate)&&estimate>=0&&estimate<=safeTotal){
  steps.push(['傳聞只是條件，不是正式結果',`如經同意並依法清點，確定有效在場為 ${estimate} 人，${estimate<min?'不足，主席應宣布散會。':'出席門檻已達；其他程序符合才能繼續。'}`]);
 }
 if(min!==null)steps.push(['先算已知的門檻','應到'+safeTotal+'人，過半至少'+min+'人有效出席。'+(actual!==null?'本次依法清點'+actual+'人。':'')]);
 if(state==='confirmed'&&(actual===null||min===null))steps.push(['只確認沒有的數字',actual===null&&min!==null?'請補依法清點後的在場人數，不必重報已知的應到'+safeTotal+'人。':actual!==null?'已知清點'+actual+'人，只補應到人數。':'請補依法核定應到及實際清點人數，不要貼簽到或個資。']);
 if(/紀錄|記錄|怎麼記/.test(old))steps.push(['據實記錄','記原簽到、離席、動議表決、依法清點到的人數與未表決的議案。會員大會紀錄另於實際閉會後30日內報原主管機關，不靠事後補簽。']);
 return {direct:true,guarded:true,category:'一般協會｜大會會中清查',title:stop?'依法清點不足，應散會':next?'依法清點仍達出席門檻':'先分清動議是否通過與實際在場',summary:summaries[state]??'先確認是否已有出席者提出清查動議、是否表決通過及實際清點結果，不直接用原簽到決定。',steps,refs:[law('D0020094',16,'人民團體會務輔導辦法'),assoc(27),...(/紀錄|記錄|怎麼記/.test(old)?[law('D0020094',12,'人民團體會務輔導辦法')]:[])],associationQuorumRecount:{q:old,liveAssembly:true,state,total:safeTotal},questionState:{focus:'cross-association-quorum-recount'},...(!selected&&!clearDone&&!denied&&!waiting?{choiceHeading:'現場的清查動議走到哪一步？',choices:Object.entries(choices).map(([k,label])=>({label,question:'櫃檯確認清點狀態:'+k}))}:{})};
}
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
if(typeof module==='object'&&module.exports){module.exports=route;module.exports.liveAssemblyMotion=liveAssemblyMotion;}
else {root.verifiedAssociationLiveQuorumRecount=route;root.verifiedLiveAssemblyMotion=liveAssemblyMotion;}
})(typeof window==='object'?window:globalThis);
