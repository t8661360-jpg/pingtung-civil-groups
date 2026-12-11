(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const ordinaryOrder=ref('人民團體選舉罷免辦法第15條：候補名次','D0050093',15);
const ordinaryFill=ref('人民團體選舉罷免辦法第17條：遞補與補選','D0050093',17);
const ordinaryReserved=ref('人民團體選舉罷免辦法第19條：名額比例與同類遞補','D0050093',19);
const coopFill=ref('合作社選舉罷免辦法第7條：遞補、補選及代理','D0050022',7);
const coopOrder=ref('合作社選舉罷免辦法第33條：候補名次','D0050022',33);
const coopMeet=ref('合作社法第53、54條：理事會及監事會成會門檻','D0050112',53);
const cfg={direct:true,category:'會務｜理事與監事出缺',questionState:{focus:'cross-board-vacancy-seats'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
const reset=/^(?:換(?:個|一個)?(?:新)?(?:題目|問題)|換一題|另問|新題|另外問)/;
const forbidden=/信用合作社|銀行|工業(?:同業)?公會|商業(?:同業)?公會|職業公會|漁會|農會|工會|基金會|管委會/;
const cnums='0-9零〇一二兩三四五六七八九十百';
const number='(['+cnums+']{1,4})(?:個|人|名|位|席)?';
const num=x=>{
 if(/^\d+$/.test(x))return +x;
 const d=c=>'零一二三四五六七八九'.indexOf(c==='兩'?'二':c==='〇'?'零':c);
 if(x.length===1&&!/[十百]/.test(x))return d(x);
 const m=/^(?:([一二兩三四五六七八九])百)?(?:零)?(?:([一二兩三四五六七八九])?十)?([一二兩三四五六七八九])?$/.exec(x);
 if(!m)return NaN;
 return (m[1]?100*d(m[1]):0)+(x.includes('十')?(m[2]?10*d(m[2]):10):0)+(m[3]?d(m[3]):0);
};
function facts(t,role){
 const other=role==='理事'?'監事':'理事';
 const exclusions=['理事會','監事會','理事長','監事會主席'];
 const chunks=t.split(/[，,；;。？！!?]/).filter(Boolean);
 let tot=[],cur=[];
 for(let i=0;i<chunks.length;i++){
  const a=chunks[i];
  if(!a.includes(role)||a.includes(other)||exclusions.some(x=>a.includes(x)))continue;
  let m=a.match(new RegExp('(?:章程(?:原定|原有|共|規定)?|原定|原有|法定|名額(?:共)?)'+number+role+'(?!長|會)'))||
    a.match(new RegExp('^(?:另外|還有|那)?'+number+role+'(?!長|會)(?:候補)?(?:遞補|補完|剩下?|只剩)'))||
    a.match(new RegExp(role+'(?:的)?(?:章程|法定|名額|原定|原有|共){1,4}'+number))||
    a.match(new RegExp('(?:章程|原定|法定)'+role+'(?:名額)?'+number));
  if(m)tot.push(num(m[1]));
  m=a.match(new RegExp('(?:只剩|剩下?|現任(?:有)?|補完後?(?:還有)?|留下)'+number+'(?!['+cnums+'])'));
  if(!m&&chunks[i+1]&&!/理事|監事|出席|到場|簽到/.test(chunks[i+1]))m=chunks[i+1].match(new RegExp('^(?:目前|現在|補完後?|候補補完)?(?:現任)?(?:只剩|剩下?|現任(?:有)?|還有)'+number));
  if(m)cur.push(num(m[1]));
 }
 const unique=a=>[...new Set(a.filter(x=>Number.isInteger(x)&&x>=0&&x<=150))];
 tot=unique(tot);cur=unique(cur);
 return {tot:tot.length===1&&tot[0]>0?tot[0]:null,cur:cur.length===1?cur[0]:null};
}
const fillOrder=['先看公告的候補名次','理事只由候補理事補，監事只由候補監事補。一般席次照原公告名次；依法令或章程有選出比例限制的保留席，才在合格的同類候補中依次遞補。'];
const optionMap={director:'理事',supervisor:'監事',chair:'理事會主席或監事會主席'};
function directCoopFill(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/(?:不是|並非|不問)(?:一般|普通)?協會(?=[,，。;；]|$)/g,'');
 if(!t||t.length>220||!/合作社/.test(t)||forbidden.test(t)||/協會|社會團體|主席|罷免|改選整屆|流會/.test(t)||
    !/(?:理事|監事)/.test(t)||!/遞補|補完|候補/.test(t)||
    !/(?:未達|不到|不足|不夠|低於|少於|還差).{0,10}(?:一半|半數|二分之一)|(?:只剩|還不到)一半以下/.test(t)||
    !/補(?:選|人|哪)|誰來補|還是(?:理事會|監事會|社員)/.test(t))return null;
 const role=/監事/.test(t)&&!/理事(?!會)/.test(t)?'監事':/監事(?!會)/.test(t)&&/理事(?!會)/.test(t)?'理監事':'理事';
 return {...cfg,category:'普通合作社｜理監事遞補與補選',title:'遞補後沒到半數：由社員（代表）大會補選',
  summary:'由社員大會或社員代表大會補選'+role+'，不是由理事會直接補人。你已說候補遞補後仍不到章程名額的一半，不用先提供精確人數才有這個結論。',
  steps:[['先核候補名次與真正出缺','合作社選舉罷免辦法第7條：理事、監事各用同職候補依序遞補。遞補後該類在任仍未達章程名額半數，召開社員大會或社員代表大會補選。剛好達半數，不因這項門檻就必須補選。補進者承接同一任期。'],['補理事席與補主席不是同一條','只缺理事會主席或監事會主席，才由對應的理事會或監事會依同條另辦。這裡是理監事席次不足，也不是社員大會臨時出席不足。']],refs:[coopFill,coopOrder],boardSeatContext:{org:'coop',topic:'ratio'}};
}
// A correction can change the count or the organization, not both by implication.
function singleSeatCorrection(t,prior){
 if(!t||t.length>245||reset.test(t)||/信用合作社|公會|工會|農會|漁會|基金會|銀行|管委會|主席|理事長|罷免|出席|簽到|召集|會議通知|股金|退社|除名/.test(t))return null;
 const text=t.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:協會|社會團體|合作社)(?=[,，。;；]|$)/g,'');
 const org=/合作社/.test(text)&&!/協會|社會團體/.test(text)?'coop':/協會|社會團體/.test(text)&&!/合作社/.test(text)?'association':null;
 const continued=!!(prior?.seat&&/^(?:更正|補充|我算錯|那如果|那要是|其實|不是.{1,8}[，,]是)/.test(t));
 const nextOrg=org||continued&&prior.org;
 if(!nextOrg||!/(?:補(?:選|人|誰|足)|半數|一半|三分之二)/.test(t))return null;
 const director=/(?:候補)?理事(?!長|會)/.test(text),supervisor=/(?:候補)?監事(?!會)/.test(text);
 if(director&&supervisor)return null;
 const role=director?'理事':supervisor?'監事':continued&&prior.seat.role;
 if(!role||(!/(?:遞補|候補補|補完|都補).{0,16}(?:完|後|只剩|剩|辦完|是)/.test(t)&&!(continued&&/遞補後|補完|候補/.test(t))&&!(org&&/同樣.{0,18}(?:只剩|最後|剩下)/.test(t))))return null;
 const a='(['+cnums+']{1,4})';
 const roleQuota=new RegExp(role+'(?:本來|原本|原定|共|名額|章程(?:定|定為|規定)?){1,3}'+a+'(?:席|位|人|名)');
 const namedQuota=new RegExp('(?:章程(?:規定|原定|上寫)?|本來|原本|原定|同樣|共)'+a+'(?:席|位|人|名)(?!候補)');
 const beforeRole=new RegExp(a+'(?:席|位|人|名)'+role+'(?!會)(?:.{0,20})(?:遞補|候補)');
 const current=new RegExp('(?:只剩|最後(?:只剩)?|剩下|現在(?:有|是)|遞補後(?:是|剩|有)?|補完後(?:是|剩|有)?|現任(?:有|是)?)'+a+'(?:席|位|人|名)');
 const explicitQuota=(text.match(roleQuota)||text.match(namedQuota)||text.match(beforeRole))?.[1], explicitCurrent=text.match(current)?.[1];
 const sameContext=continued&&(!org||org===prior.org)&&role===prior.seat.role;
 const unknownQuota=/不清楚.{0,10}(?:章程|席次|名額)|不知道.{0,10}(?:章程|席次|名額)/.test(t);
 const total=explicitQuota?num(explicitQuota):!unknownQuota&&sameContext?prior.seat.total:null, cur=explicitCurrent?num(explicitCurrent):null;
 const priorOrg=nextOrg==='coop', rule=priorOrg?'一半':'三分之二';
 const basis=priorOrg?coopFill:ordinaryFill;
 const context={org:nextOrg,topic:'ratio',seat:{role,total:total||null}};
 const base={...cfg,guarded:true,boardSeatContext:context,refs:[basis]};
 const threshold='依'+(priorOrg?'合作社選舉罷免辦法第7條':'人民團體選舉罷免辦法第17條')+'，'+role+'各用同職候補依序遞補，再拿遞補後仍在任的人數比章程名額的'+rule+'。出席開會的人數不是這裡的分子。';
 if(!Number.isInteger(total)||!Number.isInteger(cur)||total<1||total>150||cur<0||cur>total){
  if(!unknownQuota&&!explicitQuota&&!explicitCurrent)return null;
  return {...base,title:'先查章程名額與遞補後在任數',summary:unknownQuota?'先不用猜。把章程上原定的'+role+'席數和遞補完仍在任的席數找出來，再決定是否該補選。':'先核對兩個人數：章程名額和遞補後仍在任的人數；如果現任比原定還多，不能用這組數字判斷。',steps:[['用哪個門檻',threshold],['低於才觸發這條補選',priorOrg?'低於一半時，由社員大會或社員代表大會補選，不是理事會自己補。':'低於三分之二時，應依法補選足額，不是直接重選整屆。']]};
 }
 const must=priorOrg?cur*2<total:cur*3<total*2;
 return {...base,title:role+'遞補後 '+cur+'／'+total+' 席：'+(must?'未達門檻，應補選':'已達門檻，不因這條強制補選'),
  summary:'依你提供的數字，'+role+'遞補後有 '+cur+' 席，章程定 '+total+' 席，'+(must?'未達':'已達')+rule+'。'+(must?(priorOrg?'由社員大會或社員代表大會補選，剩下的理事不能直接補人。':'應補選足額，不等於重選整屆。'):'包括剛好達到，這條本身不要求立刻補選。'),
  steps:[['把遞補與會議出席分開',threshold],['接下來核對哪份資料','拿章程、出缺與候補遞補紀錄核實。同一任期內補選不是重啟一屆；如要判斷另一職的缺額，應分職另算。']]};
}
// An undersized election, an actual vacancy after taking office and absence are
// different facts. Do the calculation only for the confirmed vacancy stage.
// Take the charter denominator only for a confirmed in-term replacement count,
// never for a merely undersized meeting or an election with no confirmed vacancies.
function confirmedReplacementSeats(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>480)return null;
 const clean=t.replace(/(?:不是|並非|非)(?:一般|普通)?(?:合作社|協會|公會)(?=$|[,，、.。;；]|而是)/g,'');
 if(forbidden.test(clean)||/合作社|社員|工業團體|商業團體|保留席|當選未就任|選不足額|屆滿改選|換屆改選|未(?:真的|實際)?出缺|沒有人(?:辭|退|出缺)|如果(?:沒有|沒)出缺/.test(clean))return null;
 const named=/一般協會|普通協會|社會團體|本協會|我們(?:是)?協會/.test(clean);
 const follow=!reset.test(clean)&&prior?.directorStage==='verified-replacement'&&/^(?:承上|那|補充|接著|剛才|更正)/.test(clean);
 const role= /章程.{0,12}理事(?!長|會)|理事(?!長|會).{0,7}(?:名額|席)|(?:只|單問)理事(?!長|會)/.test(clean)?'理事':/章程.{0,12}監事(?!會)|監事(?!會).{0,7}(?:名額|席)|(?:只|單問)監事(?!會)/.test(clean)?'監事':follow?prior.seatRole:null;
 if(!(named||follow)||!role||/理事.{0,10}(?:以及|和|與|及)監事.{0,6}(?:都|各|分別)|理監事.{0,5}(?:各|分別)(?:有|共)?[0-9一二兩三四五六七八九]/.test(clean))return null;
 const n='(['+cnums+']{1,4})';
 const m=clean.match(new RegExp('章程(?:規定|原有|原本|定|是|共|有)?(?:'+role+'(?:名額)?)?'+n+'(?:席|位|名|人)(?:'+role+')?'));
 const total=m?num(m[1]):follow?prior.tot:null;
 if(!Number.isInteger(total)||total<1||total>150)return null;
 const already=/(?:候補|備取)(?:依序|照順序|都|已經|已|全|全部|也){0,5}(?:遞補完|補完|全補上|用完)|遞補(?:已經|已)?完|候補用盡/.test(clean);
 if(!already||!/補選|補足|三分之二|2\/3|還要補/.test(clean)||/尚未補完|還沒補完|不知道.{0,8}(?:補完|遞補後|在任)/.test(clean))return null;
 const comparison=clean.match(new RegExp('(?:遞補完|補完)(?:以|之)?後?(?:如果|若|可能)?(?:只)?剩(?:下)?'+n+'(?:席|位|名|人)?(?:和|及|跟|或)(?:如果|若)?(?:只)?剩(?:下)?'+n+'(?:席|位|名|人)?'));
 const current=clean.match(new RegExp('(?:遞補完|補完)(?:以|之)?後?(?:目前|確認|實際|結果|還|現在|在任){0,3}(?:只有|只剩|剩下?|有)'+n+'(?:席|位|名|人)(?:在任|現任|的理事|的監事)?'));
 if(!comparison&&!current)return null;
 const chosen=comparison||current;
 if(/^(?:出席|到場|來開會|來了)/.test(clean.slice(chosen.index+chosen[0].length)))return null;
 const counts=comparison?[num(comparison[1]),num(comparison[2])]:[num(current[1])];
 if(counts.some(c=>!Number.isInteger(c)||c<0||c>total))return null;
 const min=Math.ceil(total*2/3), line=c=>c<min?`遞補後 ${c}／${total} 席，未達三分之二（${min} 席），須補選 ${total-c} 席足額。`:`遞補後 ${c}／${total} 席，已達三分之二（${min} 席），不因這一條強制補選。`;
 const steps=[['用章程名額算，不用這一次出席人數','只有任內實際出缺才適用。理事、監事分職，由同職候補依序遞補，再拿該職遞補後的在任人數和章程名額相比。某次沒來開會不等於已出缺。未取得理事或監事資格的候補不能先用該職投票。'],['補選不重啟整屆','需要補選時，由會員（代表）大會依法補足原本任期的缺額，不由在任理監事或候補自行改票或另起整屆。保留章程、原候補名次、出缺及遞補紀錄。']];
 if(/會員資格(?:確定|已經|已)?(?:失效|喪失|終止)|(?:確已|已經|確定)喪失會員/.test(clean))steps.unshift(['確定失去會員資格，依法即解任','已喪失會員或會員代表資格的理事、監事，依人民團體法第23條即解任；不另等罷免。只說不想來、未辭職且仍具資格的人，不直接當出缺。連續兩次無故缺席另依第31條認定。']);
 return {...cfg,guarded:true,title:role+'遞補後的補選門檻：看章程名額',summary:line(counts[0])+(comparison?' '+line(counts[1]):'')+' 分母是章程名額，不是今天實際來開會的人數。',steps,refs:[ordinaryFill,ordinaryOrder,ref('人民團體法第23條：喪失資格及依次遞補','D0050091',23),ref('人民團體法第31條：理監事親自出席','D0050091',31)],boardSeatContext:{org:'association',directorStage:'verified-replacement',seatRole:role,tot:total,replacementCount:comparison?null:counts[0]}};
}
// There are two independent vacancies: none in the chair's director seat.
function chairAndDirectorSeats(t,prior){
 const old=prior?.mixedChairSeats;
 const direct=/一般協會|普通協會|社會團體|我們(?:是)?協會/.test(t);
 const follow=old&&!reset.test(t)&&/^(?:更正|補充|只改|只確認|理事長所遺任期)/.test(t);
 if(!t||t.length>345||forbidden.test(t)||/合作社|監事|理監事|常務理事.{0,3}(?:也辭|出缺)|理事長.{0,12}(?:也辭理事|連理事|不再是理事)|換屆|改選整屆|全(?:部|體)總辭|保留席|罷免|出席|備查|公文|報備|補助|投票|通知/.test(t)||!(direct||follow))return null;
 const chairOnly=/理事長.{0,12}(?:只辭(?:掉|去)?理事長|只辭(?:掉|去)?職務|辭去理事長)|只辭(?:掉|去)?理事長/;
 const remains=/仍(?:然)?(?:是|當|擔任)理事(?!長|會)|還(?:是|當)理事(?!長|會)|理事(?:的)?(?:身分|身份|資格|職位)(?:還在|仍在|不變|保留)/;
 const askChair=/代理|代行|多久(?:內)?(?:要)?(?:補)?選|幾天(?:內)?(?:要)?(?:補)?選|什麼時候(?:得|要)?(?:補)?選/;
 const basic=follow?old.seats:confirmedReplacementSeats(t,null);
 if(!basic||basic.boardSeatContext.seatRole!=='理事'||!Number.isInteger(basic.boardSeatContext.replacementCount)||!askChair.test(t)||/假如|假設|尚未(?:生效|准辭|准許)|還沒(?:生效|同意|通過)|才(?:提出|送出)辭呈|只是請假|不確定.{0,5}(?:出缺|生效)/.test(t)||(!follow&&!(chairOnly.test(t)&&remains.test(t))))return null;
 if(follow&&!/^(?:更正|補充|只改|只確認|理事長所遺任期)[^？！!?]{0,12}(?:理事長|所遺任期|剩餘任期)|^理事長所遺任期/.test(t))return null;
 if(follow&&/章程|候補|又走|少了|改成.{0,6}(?:位|席)|不再是理事/.test(t))return null;
 const chairText=follow?t:t.slice(t.search(chairOnly)).split(/[？?]/)[0];
 const cleaned=chairText.replace(/(?:不是|並非)(?:剛好|整整)?[0-9一二兩三四五六七八九十]+個?月/g,'');
 const pick=follow&&/^理事長所遺任期(?:不足六個月|至少六個月)[，,](?:再|也)?確認代理和補選席數[。？?]?$/.test(t);
 const range=pick?(t.includes('不足')?'short':'normal'):null;
 const m=cleaned.match(/(?:所遺任期|剩餘任期|任期剩下?|還(?:剩|有)|剩下?)(?:為|是|剛好|整整|只剩|只有)*([0-9一二兩三四五六七八九十]+)個?月(?!半|又|零|另|多|左|以|[0-9一二兩三四五六七八九十])/);
 const amount=m?num(m[1]):NaN;
 const term=range||(Number.isInteger(amount)&&amount>0?(amount<6?'short':'normal'):null);
 const tell=term==='short'?'不足六個月，可在理事長出缺日起一個月內，依章程或由常務理事互推一人代理；沒有常務理事時，由理事互推。':term==='normal'?'所遺任期至少六個月，不能用不足六個月的代理例外；應自理事長出缺日起一個月內補選理事長。':'理事長出缺原則上一個月內補選。只有所遺任期不足六個月才可改用代理。請確認剩餘任期是否不到六個月。';
 const lead=Number.isInteger(amount)?'你提供的剩餘任期是 '+amount+' 個月。':'';
 const choices=term?{}:{choiceHeading:'理事長所遺任期是哪一種？',choices:['不足六個月','至少六個月'].map(label=>({label,question:'理事長所遺任期'+label+'，再確認代理和補選席數。'}))};
 return {...basic,...choices,title:'理事缺額與理事長出缺，分開算',summary:basic.summary+' '+lead+tell,
  steps:[['理事長只辭職務，仍計入在任理事','仍有理事身分，就不因辭理事長多算一個理事缺額。若只是提出辭呈，先確認已依法准辭及何日起出缺，再起算一個月。理事長補選是另一件事，依人民團體法及適用的章程程序辦理；章程另定選任辦法的，確認已經主管機關核准。'],...basic.steps],
  refs:[...basic.refs,ref('人民團體法第41條：選任事項得經核准於章程另定','D0050091',41),ref('人民團體選舉罷免辦法第27條：辭職程序','D0050093',27)],
  boardSeatContext:{...basic.boardSeatContext,mixedChairSeats:{seats:basic}}};
}
// Oral quota and in-office headcount are accepted only after confirmed replacement.
function ordinaryDirectorReplacementOral(raw,prior){
 let t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 t=t.replace(/備的(?:也)?都(?:用完|用掉|補完)/g,'候補全用完').replace(/備取的(?:也)?全用掉了/g,'候補全用完');
 if(!t||t.length>230||forbidden.test(t)||/合作社|社員|監事|理事長|會長|主席|罷免|錢|會費|章程.{0,4}(?:修正|修改)|保留席|補助|改選開票|只選出|當選未就任|選不足額|不確定|不知道|尚未補|未補完|還沒補/.test(t))return null;
 const follow=prior?.ordinaryOralReplacement===true&&/^(?:(?:同一案[,。;])?更正|補充|只改|剛才說錯|不是只來)/.test(t)&&!/另一|別的|改問/.test(t);
 if(!(follow||/(?:一般|普通|本)協會/.test(t))||!/補選|補足|還要補|補幾|(?:再|還)選[0-9一二兩三四五六七八九十幾]|補的人數|補缺額/.test(t))return null;
 const n='(['+cnums+']{1,4})';
 const unit='(?:席|位|名|人|個)';
 const den=t.match(new RegExp('(?:章(?:程(?:所)?|)定(?:為)?(?:理事(?:名額)?)?|章程理事(?:名額)?|(?:本來|原本)理事|理事(?:本來|原本|原有|一共|共))'+n+unit+'(?:理事)?'))||
  t.match(new RegExp('(?:原本|本來|原定|章程(?:原定|是)?|(?:一般|普通|本)協會)'+n+unit+'(?:的)?理事(?:的位子)?'))||
  t.match(new RegExp('理事章程名額'+n+unit))||
  (/(?:找人|別人|他人).{0,4}代開理事會/.test(t)?t.match(new RegExp('協會'+n+'席(?=[,。;])')):null);
 if(!follow&&(!den||!/理事(?!長)/.test(t)||!/(?:候補|備取)[^。;]{0,13}(?:遞補完|遞補完成|遞補結束|遞補後|補完|補過了|都補了|用完|用盡|沒有了|補過|補了)|遞補(?:已經|已)?完/.test(t)))return null;
 const withoutDenied=t.replace(new RegExp('(?:不是|並非)(?:只到|只來|只剩|剩|只有|是)?'+n+unit+'(?:開會|出席|到場|在任)?(?=[,。;]|是|而是|$)','g'),'');
 if(/(?:如果|假設|可能|好像)[^,。;]{0,9}(?:在任|剩|現任)/.test(withoutDenied))return null;
 if(/(?:這次|當天)只來.{0,8}(?:其他|餘下).{0,4}(?:都)?還在任|(?:沒有|沒有人|無人)辭職.{0,6}(?:只是|只有).{0,4}(?:沒到|請假)/.test(withoutDenied))return null;
 const m=withoutDenied.match(new RegExp('(?:現在有|目前有|還有|還剩|只剩|剩下?|在任(?:只有|還有|只剩)?|現任(?:只有|還有)?|在做只|現下只|只有)'+n+unit+'(?![到來去])'))||(follow||/^更正/.test(t)?withoutDenied.match(new RegExp('(?:^|[,。;])(?:而)?是'+n+unit+'(?=在任)')):null);
 if(!m||/^(?:出席|到場|來開會|開會|去開會)/.test(withoutDenied.slice(m.index+m[0].length)))return null;
 const total=den?num(den[1]):prior?.tot, cur=num(m[1]);
 if(!Number.isInteger(total)||total<1||total>150||!Number.isInteger(cur)||cur<0||cur>total)return null;
 const min=Math.ceil(total*2/3), requireFill=cur<min;
 const asksProxy=/代開理事會|(?:委託|代理).{0,10}(?:理事會|到會)|理事會.{0,12}(?:委託|代理)/.test(t);
 const asksResign=/書面辭職.{0,12}(?:由誰|誰准|誰處理)|(?:由誰|誰准|誰處理).{0,12}(?:書面辭職|辭職)/.test(t);
 return {...cfg,guarded:true,title:'按遞補後仍在任的理事，計算是否須補選',
  summary:'章程定 '+total+' 席，三分之二至少 '+min+' 席；遞補後仍在任 '+cur+' 席（'+cur+'／'+total+'），'+(requireFill?'未達三分之二，須補選 '+(total-cur)+' 席足額。':'已達三分之二；單就這條，不強制補選。')+' 補選是補原任期，不是自動重選下一屆。',
  steps:[['出席與在任分開','不是算某次有幾位到會。先核實任內出缺，再依序遞補同一職位的候補。確有補選需要時，由適格召集人循程序召集會員（代表）大會補足。'],...(asksProxy?[['理事會不得代開','理事應親自出席理事會，不得委託他人代理；請假不自動變成出缺，也不讓其他人補算出席。']]:[]),...(asksResign?[['理事的書面辭職另處理','由理事以書面向團體提出，經理事會決議准辭，再向會員（代表）大會報告。不是口頭說了或遞辭呈就視為已出缺。']]:[])],
  refs:[ordinaryFill,...(asksProxy?[ref('人民團體法第31條：理事會不得委託代理','D0050091',31)]:[]),...(asksResign?[ref('人民團體選舉罷免辦法第27條：理事辭職','D0050093',27)]:[])],
  boardSeatContext:{org:'association',directorStage:'verified-replacement',seatRole:'理事',tot:total,replacementCount:cur,ordinaryOralReplacement:true}};
}
// A meeting headcount is not a vacancy count; honor the labeled denominator
// and count only directors who attended in person.
// Bylaw seats govern ordinary board quorum; absence/leave is not a vacancy.
function charterBoardHeadcount(raw,prior){
 const t=raw.replace(/(?:不是|並非|不問)(?:開)?會員(?:[（(]?代表[）)]?)?大會(?=[,，。;；?!？！]|$)/g,'');
 const follow=prior?.directorStage==='charter-board-count'&&!reset.test(t)&&/^(?:更正|補充|只改|只更正|確定|不是[^,。;]{0,12}都在任)/.test(t);
 if(t.length>260||/合作社|社員|公會|工會|基金會|監事|會員(?:代表)?大會|理事長|章程(?:修正|修改|變更)|選理事|改選|罷免|視訊|輪值|晚到|投完|表決後|表決前|離席|先走|改期|通知|送達/.test(t))return null;
 if(!follow&&(!/(?:一般|普通)協會|一般社會團體/.test(t)||!/(?:理事會|理事.{0,10}(?:親到|實到|在任|請假)|章程.{0,12}理事.{0,18}親到|理事.{0,22}(?:分母|親到|請假|出席))/.test(t)))return null;
 if(!follow&&!/期內|在任|請假|病假|事假|出缺|缺席|本來|分母|章程/.test(t))return null;
 if(!follow&&!/成會|表決|決議|投票|代投|紀錄|分母|開會|能開|門檻|能直接過/.test(t))return null;
 const n='(['+cnums+']{1,4})',u='(?:個人|位|名|人|個|席)';
 const a=t.match(new RegExp('章程(?:所定|明訂|明定|核定|規定|訂定|定|有|原定)?(?:理事)?'+n+u+'(?:理事)?'))
  ||t.match(new RegExp('理事會(?:章程)?本來(?:就|有)?'+n+u+'[,，、]?(?:都還有在做|都還在任|全數在任)'));
 if(!follow&&!a)return null;
 if(a&&/(?:不確定|不清楚|不知道|不是|改問)(?:這個|本會)?章程(?:原)?(?:所定|明訂|定|有|是)?(?:理事)?[0-9零〇一二兩三四五六七八九十]/.test(t))return null;
 const count=a?num(a[1]):prior?.chapter;
 if(!Number.isInteger(count)||count<1||count>150)return null;
 const att=t.match(new RegExp('(?:現場(?:只有|只|僅)?|真的來的(?:就|只有|只)?|本人實到|實到|親到|當時只有|到場(?:的)?(?:只有|只)?)(?:了)?'+n+u+'(?:理事)?(?:本人)?(?=[,，、。;；!?？！]|$|出席|能開|可開|開得成|可否|能否)'))
  ||t.match(new RegExp(n+u+'(?:理事)?(?:本人(?:在場|出席|親到|到場|來)|親自(?:出席|到場|到|來)|親到|實到|本人來|人在場|到場)'))
  ||t.match(new RegExp('理事會(?:來了|出席)'+n+u+'(?:理事)?本人'));
 const actual=att?num(att[1]):follow&&!/(?:本人|親到|實到|出席)[^,。;]{0,6}(?:變|改|不明|不確定)/.test(t)?prior?.attended:null;
 if(!Number.isInteger(actual)||actual<0||actual>count)return null;
 const quorum=Math.floor(count/2)+1;
 const votes=t.match(new RegExp(n+'(?:票|位|個|人)(?:都)?(?:贊成|同意|點頭)'))||t.match(new RegExp('(?:贊成|同意)(?:有)?'+n+'票'));
 const yes=votes?num(votes[1]):follow?prior?.yes:null;
 const leave=/請假|病假|事假|公假|有事/.test(t)||follow&&prior?.leave;
 const trueVacancy=/(?:確定|確實|已經|已|依法|正式|因為兩席確定)(?:理事)?(?:出缺|辭職)|出缺(?:已|尚|並|,|，)|席確定出缺|(?:兩|二|2)席缺額/.test(t.replace(/沒有出缺|不是出缺|不算出缺/g,''))||follow&&prior?.trueVacancy;
 const replacement=/補選/.test(t)&&/(?:候補|備的)[^,。;]{0,12}(?:用完|用光|已用盡)/.test(t)
  ?t.match(new RegExp('(?:仍在任|現在任內就|仍有|尚有|仍剩下)'+n+u)):null;
 const afterFill=replacement?num(replacement[1]):null;
 const minutes=/紀錄|記錄/.test(t)||follow&&prior?.minutesAsked;
 const pass=Math.floor(actual/2)+1;
 const summary='章程定 '+count+' 席，至少須有 '+quorum+' 位本人出席；這場確認有 '+actual+' 位本人出席。'+
  (actual<quorum?'依章程名額的基準未達出席門檻，不能以這場作有效決議。':'已達人數門檻。普通議案以出席過半數決定時需 '+pass+' 票。'+(Number.isInteger(yes)&&yes<=actual?'題述 '+yes+' 票'+(yes>=pass?'達到':'未達')+'同意門檻。':''))+
  (leave?'請假不是出缺，不扣分母，也不因此補選。':'')+(Number.isInteger(afterFill)&&afterFill>0&&afterFill<=count?'另算補選：候補後 '+afterFill+' 席，章程的三分之二至少 '+Math.ceil(count*2/3)+' 席；'+(afterFill<Math.ceil(count*2/3)?'未達，依選罷辦法第17條補選足額。':'已達，單就第17條不強制補選。'):'')+(trueVacancy?'如主張法定例外得扣真正出缺的席次，先請主管機關核對，不可只用在任較少的人數逕認定決議通過。':'');
 return {...cfg,guarded:true,category:'一般協會｜理事會出席及表決',title:'按章程席次判定，再看本人出席',summary,
  steps:[['理事會不能用委託補出席','理事應親自出席。委託書不算本人出席，也不能替缺席理事投票。'],...(minutes?[['據實記錄','逐一記載實際到場及已請假者，分開記出缺席和決議；人數沒達門檻不得記成通過。紀錄原則自行留存，依法須報核辦的事項另辦。']]:[])],
  refs:[ref('人民團體法第29條：理事會成會與決議','D0050091',29),ref('人民團體法第31條：親自出席','D0050091',31),{title:'內政部函釋：章程所定名額及因公病請假',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256686&sms=12360'},...(Number.isInteger(afterFill)?[ref('人民團體選舉罷免辦法第17條：補選','D0050093',17)]:[]),...(minutes?[ref('人民團體會務輔導辦法第12條：會議紀錄','D0020094',12)]:[])],
  boardSeatContext:{org:'association',directorStage:'charter-board-count',chapter:count,attended:actual,yes,leave,trueVacancy,minutesAsked:minutes}};
}
function associationBoardAttendance(t,prior){
 t=t.replace(/(?:不是|並非|不問)(?:開)?會員(?:[（(]?代表[）)]?)?大會(?=[，,。;；？！?!]|$)/g,'');
 t=t.replace(/不是(?:在|於)?(?:表決|投票|舉手)前(?:就)?(?:到|來|進門)[，,、；;]?/g,'');
 const same=prior?.directorStage==='counted-board'&&!reset.test(t)&&/^(?:更正|改一下|補充|只改|只更正|那如果|其實|不是[0-9零〇一二兩三四五六七八九十百]{1,4}人都在任)/.test(t);
 const explicit=/一般協會|普通協會|社會團體|我們是(?:一般)?協會|我們協會|協會理事會/.test(t);
 if(!(explicit||same)||t.length>255||/合作社|社員|公會|工會|基金會|監事|大會|理事長|提案修章|投票選舉|無記名|改選|(?:真的|已|依法|正式)(?:出缺|解任|辭職)|列席/.test(t))return null;
 if(!/理事會|理事/.test(t)&&!same)return null;
 if(!/普通案|一般案|普通議案|一般議案|算過|決議案|決議|同意|贊成|表決|幾票|票數|成會|能開|開得成|舉手|投完|通過|到場(?:夠|足)|開會.{0,5}議案/.test(t))return null;
 const digit='(['+cnums+']{1,4})',u='(?:個|人|位|名|席)';
 const scope=t.split(/[，,。;；？！?!]/).filter(x=>! /^(?:不是|並非|不只是)(?:只)?(?:剩|現任|只有|[0-9零〇一二兩三四五六七八九十百]{1,4}(?:人|位|席)都在任)|不知道|不確定/.test(x)).join(',');
 const noDeparture=/(?:沒有|並未|沒)(?:提前|中途|真的)?(?:離開|離席|出去)|(?:一直|全程|從頭到尾)(?:都)?(?:在場|在席|[0-9零〇一二兩三四五六七八九十百])/.test(t);
 const departNow=!noDeparture&&/(?:表決|投票|舉手)(?:之前|前)[^,。;]{0,13}(?:離席|離開|退出|出去|走了?一)|(?:中途|一開始)[^,。;]{0,16}(?:離席|離開|退出|出去)|(?:投票|表決|舉手)(?:時|當下)[^,。;]{0,10}(?:只剩|剩下)|(?:當下|當時)(?:只剩|僅剩)[0-9零〇一二兩三四五六七八九十百]{1,4}(?:位|名|人|個)(?:本人)?在場/.test(scope);
 const departed=departNow||same&&prior.departed===true&&!noDeparture;
 const quota=[...(departed?[new RegExp('(?:^|[,;。]|理事會)'+digit+u+'在任(?:理事)?(?=[,;。!?]|$|[0-9零〇一二兩三四五六七八九十百])')]:[]),...(same?[new RegExp('確定(?:就|是)'+digit+u+'(?=[,。;!?]|$)')]:[]),new RegExp('(?:現任(?:共有|只有|有|是|共)?)'+digit+u+'(?:理事)?(?:在任)?(?=[,。;！？!?]|$)'),
  new RegExp('(?:就|是|只有)'+digit+u+'在任'),
  new RegExp('(?:^|[,;。]|理事會)'+digit+u+'在任(?:理事)?(?=[,;。!?]|$)'),
  ...(departed||noDeparture?[new RegExp('(?:理事會|一般協會)'+digit+u+'(?:理事(?:都在任)?)?(?=[,;。!?]|$)')]:[new RegExp('(?:還|只)?剩'+digit+u+'(?:理事)?(?:在任)?(?=[,。;！？!?]|$)')]),
  new RegExp('(?:這屆|本屆|全體|一共)'+digit+u+'理事(?=[,;。!?]|$)'),
  new RegExp('(?:在任(?:理事)?(?:共|有|是)?|應出席理事(?:共|有)?)'+digit+u),
  new RegExp('(?:共有|一共有|理事會共|應出席|是|有|^|[,;。])'+digit+u+'在任(?:理事)?'),
  new RegExp('(?:共|全體|全數)'+digit+u+'(?:在任理事|席理事|理事|席)?(?=[,;。!?]|$)'),
  new RegExp('理事(?:總數|應到|應出席|在任(?:共|有)?|共|全數)'+digit+u),
  new RegExp('理事'+digit+u+'(?:實際到任'+digit+u+'|都在任|皆在任|都還在任|都還有在做)'),
  new RegExp(digit+u+'(?:理事)?(?:都|皆|均)(?:在任|仍在職|還在任|還有在做)')].map(re=>scope.match(re)).find(Boolean);
 if(quota?.[2]&&num(quota[1])!==num(quota[2]))return null;
 const unknownDenom=/(?:現任|在任|應出席)[^。;]{0,22}(?:不知道|不確定)|(?:不知道|不確定)[^。;]{0,18}(?:現任|在任|應出席)/.test(t);
 const denom=unknownDenom?null:quota?num(quota[1]):same?prior.tot:null;
 const parts=t.split(/[，,。;；？！?!]/),affirm=parts.filter(x=>!(/^(?:不是|並非|沒有|不曾)(?:只有|只|當天|當時|現場|實到|到場|來了|出席)/.test(x)||/不是只有|不是只到|並非只到/.test(x)));
 const proxy=affirm.some(x=>/受託|委託|代理/.test(x)&&!/不含|不計|沒有委託|不用代理/.test(x));
 const personal=new RegExp(digit+u+'(?:理事)?(?:都是本人|都本人|是本人|本人(?:親自)?|親自|親|自己)(?:到場|有來|出席|到|來)?');
 const plain=new RegExp('(?:只來了?|來了|實到|到場|出席|親自到|實際到|(?:只|才|有|僅)到|現場來)'+digit+u);
 const trailing=new RegExp(digit+u+'(?:本人)?(?:到齊|到場|有來|出席|到會)');
 const separatelyStatedProxy=affirm.some(x=>/另(?:外|有|一)|沒來|未到|代帶|拿一張/.test(x)&&/委託|代理|受託/.test(x));
 const counts=affirm.map(x=>(x.match(personal)||((!proxy||separatelyStatedProxy&&!/委託|代理|受託/.test(x))?(x.match(plain)||x.match(trailing)):null))?.[1]).filter(Boolean).map(num);
 const distinct=[...new Set(counts)];
 const explicitlyBefore=/(?:第[0-9零〇一二兩三四五六七八九十百]+(?:個|位|名)(?:理事)?|晚到(?:的)?理事)[^,。;]{0,12}(?:表決|投票|舉手)前(?:就|已)?(?:到|來|進門)/.test(t);
 const late=(same&&prior.lateArrival===true&&!explicitlyBefore)||affirm.some(x=>/(?:表決|投票|舉手)(?:結束|完)?後(?:才|方|始|再)(?:到|來|進)|(?:投|表決|舉手)(?:票)?完(?:才|方|始)(?:到|來|進)|(?:投|表決)完後才(?:到|來|進)/.test(x));
 const atVote=new RegExp('(?:表決(?:的時候|時|當下)?|舉手(?:的時候|時|當下)?|投票(?:的時候|時|當下)?|當時)(?:確實|實際|就|只有|僅有|僅|只有|只剩|剩|只|有)*'+digit+u+'(?:理事)?(?:本人)?(?:在場|出席|親到|到場|留在會場)(?:啦|喔|啊|喔啦|而已)?(?=[,。;!?]|$)');
 const timed=[...new Set(affirm.map(x=>x.match(atVote)?.[1]).filter(Boolean).map(num))];
 const atLeave=new RegExp('(?:離席|離開|退出|出去|走了?一)(?:[^,。;]{0,6})[,、]?(?:現場|當時|最後)?(?:只剩|僅剩|剩下|只剩下|剩|只有|僅有|僅)'+digit+'(?!['+cnums+'])(?:個|人|位|名|席|(?=[,、。;!?]|$))'+'(?:理事)?(?:本人|在場)?');
 const voteLeft=new RegExp('(?:當下|表決時|投票時|舉手時)(?:只剩|僅剩|剩下|只剩下|剩|只有|僅有|僅)'+digit+u+'(?:理事)?(?:本人|在場)?');
 const continuous=new RegExp('(?:從頭到尾|全程|一直)(?:都)?'+digit+u+'(?:理事)?');
 const after=scope.match(atLeave)||scope.match(voteLeft);
 const remained=noDeparture?scope.match(continuous):null;
 const actual=departed?(after?num(after[1]):timed.length===1?timed[0]:null):remained?num(remained[1]):late?(timed.length===1?timed[0]:timed.length===0&&same&&!/(?:到|來|出席|在場)/.test(t)?prior.attended:null):distinct.length===1?distinct[0]:distinct.length===0&&same&&!proxy&&!/(?:來|到|出席).{0,8}[0-9一二兩三四五六七八九十]/.test(t)?prior.attended:null;
 if(departed&&Number.isInteger(denom)&&denom>=1&&denom<=150&&!Number.isInteger(actual))return {...cfg,guarded:true,category:'一般協會｜理事會出席及表決',title:'先核對離席後表決當時的人數',summary:'應出席 '+denom+' 位，至少 '+(Math.floor(denom/2)+1)+' 位本人在場。先不拿開場簽到人數判定。請問表決當時有幾位在任理事本人在場？',steps:[['如實記錄','分開記開場、離席時間及表決當下人數；委託或贊成票不代替出席數。']],refs:[ref('人民團體法第29條：理事會成會與決議','D0050091',29),ref('人民團體會務輔導辦法第16條：出席清查','D0020094',16)],boardSeatContext:{org:'association',directorStage:'counted-board',tot:denom,attended:null,departed:true}};
 if(late&&Number.isInteger(denom)&&denom>=1&&denom<=150&&!Number.isInteger(actual))return {...cfg,guarded:true,category:'一般協會｜理事會出席及表決',title:'先核對表決當時的本人出席',summary:'應出席 '+denom+' 位，至少 '+(Math.floor(denom/2)+1)+' 位本人到場才達門檻。表決後才到的理事不能補算到這案。請問這案表決當下，有幾位在任理事本人在場？',steps:[['如實記錄','記下晚到時間；不要把會末人數、舉手人數或委託票當成前一案的本人出席人數。']],refs:[ref('人民團體法第29條：理事會成會與決議','D0050091',29),ref('人民團體會務輔導辦法第12條：會議紀錄','D0020094',12)],boardSeatContext:{org:'association',directorStage:'counted-board',tot:denom,attended:null,minutesAsked:/紀錄|記錄/.test(t),lateArrival:true}};
 if(unknownDenom&&Number.isInteger(actual)&&actual>=0&&actual<=150)return {...cfg,guarded:true,category:'一般協會｜理事會出席及表決',title:'先核對章程所定的理事席次',summary:'本次 '+actual+' 位本人出席。請先核對章程所定的理事席次，並分清請假和真正出缺；不能只用實際在任的人數，直接認定已達成會門檻。',steps:[['不把代理算進在場','理事應親自出席；如果未成會，不先判議案有效。']],refs:[ref('人民團體法第29、31條：成會及親自出席','D0050091',29)],boardSeatContext:{org:'association',directorStage:'counted-board',tot:null,attended:actual}};
 if(!Number.isInteger(denom)||denom<1||denom>150||!Number.isInteger(actual)||actual<0||actual>denom)return null;
 const min=Math.floor(denom/2)+1,pass=Math.floor(actual/2)+1;
 // Only interpret an explicitly labeled or questioned yes-vote count.
 const vote=affirm.map(x=>x.match(new RegExp('(?:支持|同意|贊成)(?:共|有|是|為)?'+digit+'(?:票|位|名|人|個)(?=[,。;!?]|$)'))||x.match(new RegExp(digit+'(?:票|位|名|人|個)(?:同意|贊成|夠|不夠|能過|有過)'))||x.match(new RegExp(digit+u+'(?:說好|點頭)(?=[^,。;]|[,。;]|$)'))||x.match(new RegExp('(?:同意|贊成)(?:票(?:有|是|為)?|有)?'+digit+'票'))).find(Boolean);
 const yes=vote?num(vote[1]):null;
 const noticeDate=t.match(/([0-9]{1,2})月([0-9]{1,2})日(?:才|已)?(?:發出|送達|發)?通知/);
 const meetingDate=t.match(/([0-9]{1,2})月([0-9]{1,2})日(?:才|要|預定|預計)?開(?:非緊急|一般|普通|例行)?理事會/);
 const noticeGap=noticeDate&&meetingDate&&noticeDate[1]===meetingDate[1]&&+noticeDate[1]>=1&&+noticeDate[1]<=12&&+noticeDate[2]>0&&+meetingDate[2]<=[31,28,31,30,31,30,31,31,30,31,30,31][+meetingDate[1]-1]?+meetingDate[2]-+noticeDate[2]:null;
 const noticeText=/非緊急|不是緊急|不緊急/.test(t)&&noticeGap!==null&&noticeGap>=0&&noticeGap<7?'題述 '+noticeDate[1]+'/'+noticeDate[2]+' 才通知、'+meetingDate[1]+'/'+meetingDate[2]+' 開會，只相隔 '+noticeGap+' 日，不足通常 7 日；票數達門檻也不能補正通知。':'成會人數與會前通知是兩項條件。理事會一般須會前7日通知；因緊急事故召集臨時會議且會前一日送達，才有例外。請另比對實際會期與已有效通知日期。';
 const minutes=/(?:會議)?(?:紀錄|記錄)|(?:報|送)(?:主管機關|縣府)|30天|三十天/.test(t)||(same&&prior.minutesAsked&&/其他|照舊|不變/.test(t));
 const minutesNote='理事會紀錄照實記開會日期、出缺席及決議，'+(late?'晚到時間與這案表決當時的人數分開記，不得把後到的人補列進早先票決；未達門檻不得記成通過。':'')+'原則自行留存供會員（代表）查閱，不套會員大會閉會後30日的通則；只有依法須報核辦的決議另辦。';
 const sentence=actual<min?'未達成會門檻，不能用票數補足出席。'+(departed?'這一案不能以開場簽到人數記成通過；經清點確認不足時，主席應宣布散會。':''):'已達成會門檻；普通案以出席過半數表決時，至少要 '+pass+' 票同意。'+(Number.isInteger(yes)&&yes>=0&&yes<=actual?'你問的 '+yes+' 票'+(yes>=pass?'達到':'未達')+'這項門檻。':'');
 return {...cfg,guarded:true,category:'一般協會｜理事會出席及表決',title:'理事在任數、本人出席與同意票，分開算',summary:'應出席 '+denom+' 位，至少 '+min+' 位才成會；本次 '+actual+' 位本人出席。'+sentence+(late?'晚到理事不能回算這一案。':''),
  steps:[['理事會不算代理出席','理事要親自出席，代帶委託書的人不能算作被委託理事到場。少到的人不是因此空出職位。若議案另有法定或章程特別門檻，應另依該規則。'],...(departed?[['把離席與前後案分開','出席人員可提出清查出席人數動議，按規定表決後清點，不足則宣布散會；勿單憑稍後離席就說此前合法作成的決議一律失效。紀錄區分簽到、離席時間和表決當下人數。']]:[]),...(minutes?[['按結果記錄及報送',minutesNote]]:[]),...(/通知/.test(t)?[['通知另行核對',noticeText]]:[])],
  refs:[ref('人民團體法第29條：理事會成會與決議','D0050091',29),ref('人民團體法第31條：親自出席','D0050091',31),...(departed?[ref('人民團體會務輔導辦法第16條：出席清查','D0020094',16)]:[]),...(minutes?[ref('人民團體會務輔導辦法第12條：會議紀錄','D0020094',12)]:[]),...(/通知/.test(t)?[ref('人民團體會務輔導辦法第11條：理監事開會通知','D0020094',11)]:[])],
  boardSeatContext:{org:'association',directorStage:'counted-board',tot:denom,attended:actual,minutesAsked:minutes,lateArrival:late,departed}};
}
function associationDirectorSeats(q,prior) {
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>425)return null;
 const charter=charterBoardHeadcount(raw,prior);if(charter)return charter;
 const board=associationBoardAttendance(raw,prior);if(board)return board;
 const paired=chairAndDirectorSeats(raw,prior);if(paired)return paired;
 const oral=ordinaryDirectorReplacementOral(raw,prior);if(oral)return oral;
 const precise=confirmedReplacementSeats(q,prior);if(precise)return precise;
 const continuing=!!prior?.directorStage&&!reset.test(raw)&&/^(?:更正|補充|那|剛才|其實)/.test(raw);
 const explicit=/(?:一般|普通)協會|(?:一般|普通)社會團體|我們是(?:一般)?協會/.test(raw);
 if(!(explicit||continuing)||/合作社|公會|工會|基金會|理事長|監事|保留席|罷免|章程.{0,6}(?:修正|修改)|勸募/.test(raw))return null;
 if(!/(?:補選|補(?:人|足|齊|幾)|補到|補回|選幾人|直接填|自己補|缺額|缺的|只剩|任內出缺|三分之二|2\/3)/.test(raw))return null;
 const m=raw.replace(/(?:不是|並非|不屬)(?:在問)?(?:任(?:期)?內|任期中)(?:有人)?(?:辭職|出缺|有人走|有人出缺)|不是上任後有人走|不是任內有人走|不是(?:在問|說要)?(?:換屆|改選)(?:開票不足)?|不是五(?:人|名|位|席|個)?(?=[,。;!?、]|$)/g,'');
 const initial=/(?:屆滿|任期(?:到了|屆滿|到期)|換屆|這次改選|任期到了改選).{0,22}(?:選出|選到|選(?=[0-9一二三四五六七八九十])|開票|開出|當選)|(?:開票|開完票|投完票).{0,13}(?:選出|選到|當選)/.test(m);
 const inOffice=/(?:原先|原本|當初).{0,12}(?:合法|正式|有效|都已)?(?:上任|就任|選足)|任(?:期)?[內中].{0,9}(?:出缺|辭職|離職|解任|有人走)|在任.{0,9}(?:出缺|才有人走)|當到一半|(?:離職|辭職|解任).{0,6}生效|確定.{0,10}(?:辭職|離任)|(?:候補|備取).{0,8}(?:用完|用掉|補完|遞補完|已(?:依序)?遞補)|(?:正式|依法|有效)(?:辭職|解任|離任)/.test(m);
 const countMissingStage=/(?:不知道|不確定|還沒確定|未確認).{0,20}(?:選足|出缺|改選)|(?:選足|出缺|改選).{0,18}還是.{0,14}(?:選足|出缺|改選)/.test(m);
 const attendanceOnly=/(?:只有|單純|只是|只是某次|理事會).{0,24}(?:到場|出席|缺席)/.test(m)&&/(?:沒有人|沒有任何人|無人|並無人)(?:辭職|離職|出缺|卸任)/.test(m);
 const n='(['+cnums+']{1,4})(?:個|人|位|名|席)?';
 const ordinary=ref('人民團體法第17條：理監事由會員大會選出','D0050091',17);
 const minutes=ref('人民團體會務輔導辦法第12條：大會會議紀錄','D0020094',12);
 const faq={title:'內政部常見問答：任內出缺與屆滿改選分開',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&_CSN=0&n=174&page=35&sms=9015'};
 const mk=(title,summary,steps,stage,tot=null,refs=[ordinaryFill,ordinaryOrder,ordinary,faq])=>({...cfg,title,summary,steps,refs,boardSeatContext:{org:'association',directorStage:stage,tot}});
 if(attendanceOnly)return mk('出席不足不是職位出缺','沒有出缺就不補選。某次理事會到場人數不足，應另按理事會成會規則辦理，不把沒到場當成辭職。',[],'attendance',null,[ordinaryFill,ref('人民團體法第29條：理事會成會','D0050091',29)]);
 if(countMissingStage||initial&&inOffice&&!/若是|假如|假設|另外|另有|如果/.test(m)){
  return mk('先分屆滿改選與任期中出缺','若是換屆只選到部分，不能用任內三分之二當已足額；若是有效就任後才出缺，才看同職候補遞補後的在任數。先核對選舉與出缺紀錄。',[],'uncertain');
 }
 const initialKey=['屆滿改選只選到部分','按章程所定員額及有效選舉結果辦理，不套任中缺額的三分之二。核對開票、有效票、名次、是否放棄當選及原章程，向主管機關確認如何補正。不可讓理事會自行指派，不能先把候補或不確定者當成正式當選報送。'];
 if(initial&&!inOffice)return mk('換屆未選足，不用任內遞補門檻','不能用三分之二把這次屆滿改選當成已選足。先核對開票與章程員額。',[initialKey],'initial');
 if(!(inOffice||continuing&&prior.directorStage==='vacancy'&&/遞補|在任/.test(m))||!/(?:理事|候補|備取)/.test(m)&&!continuing)return null;
 const get=re=>{const found=m.match(new RegExp(re))?.[1];return found?num(found):NaN;};
 const total=get('(?:章程(?:原本|本來|是|原定|規定|定為?|有)?|原訂|原定|原本|本來|原先|當初)'+n+'(?:理事|(?=[,。;!?、]|都|已|有效|上任))')||
  get('(?:章程)?理事(?:總|原有|原本|法定|名額|共|應選){1,3}'+n)||
  get(n+'(?:理事)?名額')||get('章程是'+n)||get('(?:當初|原先|原本)(?:有)?選足'+n)||(continuing?prior.tot:null);
 const after=/(?:候補|備取).{0,12}(?:已(?:經)?|全|用完|用掉|補完|遞補後)|遞補(?:完|後)|沒有(?:可遞補的)?候補|無候補|候補耗盡/.test(m);
 const curr=!after?NaN:get('(?:目前|現在|實際|遞補後)?(?:確認)?(?:在任(?:是|共|有)?(?:只剩|剩)?|現任(?:是|共|有)?|只剩|還剩|剩下?|共剩)'+n);
 const askMinutes=/紀錄|記錄|閉會|報主管機關/.test(m);
 const deadline=['另看大會紀錄','記載實際會議日期、出缺席及補選結果，會員（代表）大會紀錄在實際閉會後30日內報主管機關備查。'];
 const both=initial||/假如.{0,5}(?:是)?換屆|屆滿.{0,6}(?:改選|只選)/.test(m);
 const basics=['先核對真正出缺及候補','同職候補按公告名次遞補，依遞補後仍在任的人數計算。某次只來幾位不算職位出缺。'];
 if(!(total>0&&curr>=0&&curr<=total&&curr!==''&&Number.isInteger(curr)))return mk('核對章程與遞補後的人數','只看任內真正出缺及候補依序遞補後的在任數；低於章程所定人數三分之二，才須補選足額。請核對'+(total?'實際遞補後還有幾名理事。':'章程的理事名額與遞補後的在任數。'),[basics,...(both?[initialKey]:[])],'vacancy',total||null);
 const min=Math.ceil(total*2/3),short=curr<min,remaining=total-curr;
 const summary=short?`遞補後 ${curr}/${total} 席，未達 ${min} 席門檻，應補選 ${remaining} 席回到 ${total} 席；不是只補到門檻，也不是整屆重選。由會員（代表）大會依法補選，不是理事會自行任命。`:
 `遞補後 ${curr}/${total} 席，已達三分之二${curr*3===total*2?'（剛好達到門檻）':''}。本條不因此要求再補選；仍請核對章程是否另有規定。`;
 return mk(short?'低於門檻要補選足額':'達門檻不等於必須再補選',summary,[basics,...(both?[initialKey]:[]),...(askMinutes?[deadline]:[])],'vacancy',total,askMinutes?[ordinaryFill,ordinaryOrder,ordinary,faq,minutes]:undefined);
}

const increasedSeats=ref('人民團體選舉罷免辦法第14條：修章增加理監事席次','D0050093',14);
function charterSeatChange(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>340||/合作社|社員|商業會|公會|工會|農會|漁會|保留席|理事長|主席/.test(t))return null;
 const fresh=/(?:^換題|^換一題|^換個問題|^另問|^新題)/.test(t);
 const held=!fresh&&prior?.charterSeatChange&&/^(?:更正|補充|同一件|同一場|我說|那)/.test(t)?prior.charterSeatChange:null;
 if(!held&&!/協會|人民團體|社會團體/.test(t))return null;
 if(!/(?:候補|補選|遞補|還要補)/.test(t))return null;
 const roles=[...new Set([...t.matchAll(/(?:候補)?(理事|監事)(?!會|長)/g)].map(m=>m[1]))];
 if(roles.length>1)return null;
 const role=roles[0]||held?.role;
 if(!role)return null;
 const nums='(['+cnums+']{1,4})';
 const units='(?:席|位|名|個|人)';
 const get=p=>{const m=t.match(new RegExp(p));return m?num(m[1]):null;};
 const alt=get('(?:只有|僅有|還有|現有|有)'+nums+units+'(?:仍|具資格的?|有資格的?|合格的?|可遞補的?){0,3}候補')??
  get('候補(?:理事|監事)?(?:只有|只剩|剩下|有|共)'+nums+units)??(/(?:沒有|無|全無|已無)(?:任何|合格|具資格的?)?候補/.test(t)?0:null);
 const negative=/沒(?:有)?(?:修章增|增加(?:席|理事|監事|員額|名額))|(?:不是|並非)(?:修章)?(?:增額|增加席位|增加名額)/.test(t);
 if(negative&&/(?:辭職|出缺|解任).{0,7}(?:生效|確定)|確實出缺|已(?:辭職|出缺)/.test(t)){
  const total=get('(?:原本|原定|章程(?:所定)?(?:是|有)?)'+nums+units),cur=get('(?:只剩|現任(?:只剩|還有|有)?|剩下)'+nums+units);
  if(total===null||cur===null||alt===null||total<1||cur>=total)return null;
  const count=Math.min(total,cur+alt);
  const must=count*3<total*2;
  return {...cfg,guarded:true,title:'確有原席出缺：先遞補，再看三分之二',summary:'不是修章增額。章程定 '+total+' 席，在任 '+cur+' 席；依序遞補後為 '+count+' 席。'+(must?'未達章程名額三分之二，應補選足額。':'已達章程名額三分之二，第17條不因此強制補選。'),
   steps:[fillOrder,['分清兩種事由','這裡適用第17條原有席次出缺；如章程另有合法規定，仍須核對。第14條的章程增額不同。']],refs:[ordinaryFill,increasedSeats],boardSeatContext:{org:'association',seat:{role,total}}};
 }
 if(negative||/(?:還沒|尚未)(?:生效|通過)|未生效|草案|還在討論|尚在討論/.test(t))return null;
 const pair=t.match(new RegExp('(?:從|由|自)'+nums+units+'(?:增為|增加到|增到|加到|擴成|改為)'+nums+units));
 const from=pair?num(pair[1]):held?.from,to=pair?num(pair[2]):held?.to;
 if(!held&&!/修(?:改)?章|章程.{0,14}(?:增|多|調整)/.test(t))return null;
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<=from||to>150)return null;
 const add=to-from, available=alt??held?.alt;
 const known=Number.isInteger(available)&&available>=0&&available<=150;
 const filled=known?Math.min(available,add):null;
 return {...cfg,guarded:true,title:'章程合法增加席次：先遞補，再補選剩餘名額',
  summary:'若會員（代表）大會已依法修章、且在法定名額內生效，從 '+from+' 席增至 '+to+' 席，新增 '+add+' 席。'+(known?'先由 '+filled+' 名具資格的同職候補依序遞補，'+(filled===add?'新增席全數補足，不須為這些席次再補選。':'剩下 '+(add-filled)+' 席再辦補選。'):'先按同職候補名次遞補，仍有缺額再辦補選；要算精確席數，只需補仍有幾名合格候補。'),
  steps:[fillOrder,['增額不是原有席次出缺','法定名額內因修章新增的席次用第14條，即使遞補後已達三分之二，新增席仍有缺額就補選。若是原席次辭職或出缺，才另按第17條處理。不要越過有資格的候補先補選。']],
  refs:[increasedSeats,ordinaryFill],boardSeatContext:{org:'association',charterSeatChange:{role,from,to,alt:known?available:null}}};
}

function route(q,prior){
 const change=charterSeatChange(q,prior);if(change)return change;
 const director=associationDirectorSeats(q,prior);if(director)return director;
 const direct=directCoopFill(q);if(direct)return direct;
 const s=String(q||'').normalize('NFKC').trim().replace(/\s+/g,'');
 const pick=/[;；]櫃檯缺額職位:(director|supervisor|chair)$/.exec(s);
 const t=pick?s.slice(0,pick.index):s;
 const single=singleSeatCorrection(t,prior);if(single)return single;
 if(!t||t.length>420||forbidden.test(t))return null;
 const u=t.replace(/(?:不是|並非|非)(?:一般(?:的)?)?(?:公會|協會|合作社)/g,'');
 const follow=!!(prior&&!reset.test(t)&&/^(?:那|還有|另外|更正|補一下|補充|剛才|我們那個)/.test(t));
 const namedCoop=/合作社/.test(u),namedAssociation=/協會|社會團體/.test(u);
 const org=namedCoop?'coop':namedAssociation?'association':follow?prior.org:null;
 if(!org)return null;
 const qa={...cfg,boardSeatContext:{org}};
 const role=/理事|監事/.test(t);
 const vacancy=/出缺|缺額|空出|空缺|只剩|剩下|補完|候補|遞補|補選/.test(t);
 const quota=/保留席|保留名額|保障(?:名額|席|有一席|條件)|同類候補|章程.{0,15}留給|法定.{0,8}比例/.test(t);
 if(org==='association'&&(role||follow&&(prior.topic==='quota'||/那席|這席/.test(t)))&&vacancy&&quota){
  const no=/(?:不是|不屬於|沒有|並無|未定|沒有訂)[^，,。；;？！!?]{0,8}(?:保障名額|保障席|選出比例|保留名額|保留席)|只(?:有|是)[^，,。；;？！!?]{0,11}(?:希望|建議|倡議|說)/.test(u)&&!/但.{0,12}(?:法律|法令)有/.test(t);
  return {...qa,boardSeatContext:{org,topic:'quota'},title:no?'只有倡議，不會改變一般候補順序':'有法定或章程保留名額：由同類候補依序遞補',
   summary:no?'如果法令和章程都沒有規定該席的產生比例，口頭希望提高某群體代表性，不會改變候補名次。':'如果這席依法令或章程確實是保留給某一類，應由符合該類條件的候補依名次遞補。非同類的候補票較多，也不能補這一席。',
   steps:[fillOrder,['先核對三份資料','看當時有效的法令、章程的名額條文及當選與候補公告；不要拿本屆口頭倡議或之後才改的規則回頭排。候補不足與是否要補選，另看各該名額和現任人數。']],refs:[ordinaryReserved,ordinaryOrder,ordinaryFill]};
 }
 const ratio=/三分之二|2\/3|二分之一|半數|一半|(?:補完|候補|剩).{0,14}(?:不?補選)|同一個分母/.test(t);
 const standaloneAttendance=/到場|簽到|出席|報到/.test(t)&&!/只剩|剩下|遞補|補完|出缺/.test(t);
 const coopSpecific=org==='coop'&&role&&vacancy&&ratio&&!standaloneAttendance&&!/理事會主席|監事會主席/.test(t);
 const associationSpecific=org==='association'&&/理事/.test(t)&&/監事/.test(t)&&vacancy&&ratio&&!standaloneAttendance&&!/理事長|會長|主席/.test(t);
 if(coopSpecific||associationSpecific){
  const coop=org==='coop', pct=coop?'一半':'三分之二', has=/理事/.test(t)?['理事']:[];if(/監事/.test(t))has.push('監事');
  const info=has.map(r=>[r,facts(t,r)]);
  const results=info.map(([r,{tot,cur}])=>{
   if(tot==null||cur==null){
    const missing=tot==null&&cur!=null?'已知目前有'+cur+'位'+r+'；還缺章程總名額，也要確認這'+cur+'位是不是遞補後的人數。':tot!=null?'章程名額是'+tot+'位，只需再確認遞補後仍在任的人數。':'需要章程規定的'+r+'總名額，以及依序遞補後仍在任的人數。';
    return [r+'：還要確認數字',missing+' 出席人數不等於在任人數。'];
   }
   if(cur>tot)return [r+'：兩個數字對不上','現任人數超過章程名額，請核對職位及數字再算。'];
   const min=Math.ceil(tot*(coop?1/2:2/3));
   return [r+' '+cur+'/'+tot+'：'+(cur<min?'未達，應補選':'已達，不因這個門檻必須補選'),cur<min?(coop?'依規定召開社員大會或社員代表大會補選。':'如候補已用完，應補選足額，不是只補到三分之二。'):'已達章程名額的'+pct+'，包括剛好達到。仍要和是否有候補及能否成會分開。'];
  });
  return {...qa,boardSeatContext:{org,topic:'ratio'},title:coop?'一般合作社的補選門檻是一半，不是三分之二':'理事、監事各自算，不可合併後再比三分之二',
   summary:coop?'一般合作社先由各自的候補依序遞補。遞補後，各自低於章程名額一半，才達到本條的補選條件。':'章程理事名額和監事名額分開比。先遞補，剩下的在任人數各自與章程規定的三分之二相比。',
   steps:[...results,coop?['看原公告的候補名次','依原公告的候補名次各自遞補；不要把兩個職位的候補合在一起。要問能否開會，還要核對該會應出席與實際出席的人數。']:fillOrder],refs:coop?[coopFill,coopOrder,coopMeet]:[ordinaryFill,ordinaryOrder,ordinaryReserved]};
 }
 if(org==='coop'&&((follow&&prior.topic==='ratio'&&/離開|辭職|換誰|誰補/.test(t))||pick)){
  const roleName=optionMap[pick?.[1]];
  const label='一般合作社的出缺要看是哪個職位';
  if(roleName)return {...qa,title:roleName+'出缺：用一般合作社規則',summary:pick[1]==='chair'?'主席出缺通常一個月內分別開理事會或監事會補選；剩餘任期未滿六個月，可以由該職的理事或監事互推一人代理。':'確定該職出缺後，由原公告的候補'+roleName+'依次補。遞補後仍不到章程的'+roleName+'名額一半，就要由社員大會或社員代表大會補選。',refs:[coopFill,coopOrder],steps:[]};
  return {...qa,boardSeatContext:{org,topic:'ratio'},title:label,summary:'上一題是一般合作社。若確有出缺，理事、監事或主席的接手方式不同。請先選職位，不用提供姓名。',choiceHeading:'出缺的是哪一個職位？',choices:Object.entries(optionMap).map(([id,label])=>({label,question:'一般合作社職位出缺；櫃檯缺額職位:'+id})),refs:[coopFill],steps:[]};
 }
 return null;
}
if(typeof module!=='undefined'&&module.exports)module.exports={route,facts,directCoopFill,associationDirectorSeats};else {root.verifiedAssociationBoardAttendance=(q,prior)=>{const t=String(q??"").normalize("NFKC").replace(/\s/g,"");return charterBoardHeadcount(t,prior)||associationBoardAttendance(t,prior);};root.verifiedAssociationDirectorSeats=associationDirectorSeats;root.verifiedBoardVacancySeats=route;root.verifiedDirectCoopFill=directCoopFill;}
})(typeof window!=='undefined'?window:globalThis);
