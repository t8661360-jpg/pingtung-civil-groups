(function(root){
'use strict';
const cite=(title,pcode,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+n});
const coop=n=>cite('合作社法第'+n+'條','D0050112',n);
const ass=n=>cite('人民團體法第'+n+'條','D0050091',n);
const noticeDate={title:'內政部兩則除名生效日函釋（臺北市訴願決定所引）',source:'https://laws.gov.taipei/law/LawDecision/ContentExport?id=1624-071'};
const combined={title:'內政部函釋：社務會出席以理監事合計',source:'https://laws.gov.taipei/Law/Interpretation/Content/FE000944'};
const electronic=cite('電子簽章法第5條：可供查驗的電子書面','J0080037',5);
const credit=cite('信用合作社法第12-1條：自請退社與股金','G0380058','12-1');
const clean=q=>String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/(?<=\d),(?=\d{3}(?!\d))/g,'');
const simple={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
const num='[0-9〇零一二兩三四五六七八九十百千]{1,8}';
function read(s){
 if(!s)return null;
 if(/^\d+$/.test(s)){const n=+s;return n<=100000?n:null;}
 if(/[0-9]/.test(s)||/[百千][一二兩三四五六七八九]$/.test(s))return null;
 if(!/[十百千]/.test(s))return +[...s].map(x=>simple[x]).join('');
 let total=0,carry=null,previous=Infinity;
 for(const c of s){
  const d=simple[c];
  if(d>=10){if(d>=previous)return null;total+=(carry??1)*d;carry=null;previous=d;}
  else {if(carry!==null&&carry!==0)return null;carry=d;}
 }
 return total+(carry??0);
}
function find(t,list){
 for(const p of list){const x=t.match(new RegExp(p.replace('#','('+num+')')))?.[1];const n=read(x);if(n!==null)return n;}
 return null;
}
function technicalVotes(t){
 const role='(?:技術員|事務員)';
 const text=t.replace(/(?:另(?:外)?有|額外|再加)(?:是)?(?:一|二|兩|三|四|五|六|七|八|九|十|[0-9]+)票(?:是|由|為)?(?:一名|一位)?(?:技術員|事務員)(?:投的|所投)?/g,'');
 const extra=text!==t;
 const included=find(t,[
  '之中(?:有)?#票(?:是|由|為)?'+role,
  '其中(?:有)?#票(?:是|由|為)?'+role,
  '含(?:有)?#票(?:是|由|為)?'+role,
  '包含(?:有)?#票(?:是|由|為)?'+role]);
 return {text,extra,included};
}
// An observer within the reported room count is not an additional director or supervisor.
function observerAttendance(t,gross){
 if(gross===null||!(/列席|旁聽|不是理監事|不是理事或監事/.test(t)))return gross;
 const qty='(?:位|人|名|個)';
 const role='(?:會務人員|工作人員|事務員|技術員|非理監事|非理事或監事|旁聽者|列席人員|非成員)';
 const tail='(?:只(?:是|來)?|僅(?:是|來)?|是|為|係|屬於|來|的)?(?:'+role+'(?:在場|旁聽|列席)?|列席|旁聽|(?:不(?:是|算)|非)(?:理監事|理事或監事))';
 const incl=new RegExp('(?:其中|當中|裡面|內含|含有|包含)(?:有|包括|計)?('+num+')'+qty+tail,'g');
 const outside=new RegExp('(?:另外|另有|額外|再加)(?:有)?('+num+')'+qty+tail,'g');
 const a=[...t.matchAll(incl)].map(m=>read(m[1]));
 if(a.length===1&&a[0]>0&&a[0]<gross)return gross-a[0];
 if(a.length)return null;
 if(outside.test(t)||/(?:出席|到場)(?:的)?(?:理事(?:與|及|和|、)?監事|理監事)(?:有|共|合計)?[0-9一二兩三四五六七八九十]+(?:位|人|名|個)/.test(t))return gross;
 if(/(?:現場|出席|在場|到場|裡面|其中).{0,35}(?:列席|旁聽)|(?:列席|旁聽).{0,18}(?:出席|在場|到場)/.test(t))return null;
 return gross;
}
function counts(t){
 const plainRoster=t.match(new RegExp('('+num+')(?:位|人|名|個)(?:理事(?:與|和|及|、)?監事|理監事)(?:中|裡|內)?來了?('+num+')(?:位|人|名|個)'));
 const compact=t.match(new RegExp('('+num+')(?:位|人|名)(?:理事(?:與|和|及|、)?監事|理監事)(?:中|裡|內)?(?:(?:有|只)?到|有(?='+num+'(?:位|人|名)(?:出席|到場)))('+num+')(?:位|人|名)'));
 const shorthand=/社務會/.test(t)?t.match(new RegExp('('+num+')(?:個|人|位|名)(?:裡|當中|中)(?:實際|只有|有)?(?:來了?|出席|到場|到了?)('+num+')(?:個|人|位|名)')):null;
 const compactTotal=compact?read(compact[1]):shorthand?read(shorthand[1]):plainRoster?read(plainRoster[1]):null;
 const compactAttendance=compact?read(compact[2]):shorthand?read(shorthand[2]):plainRoster?read(plainRoster[2]):null;
 const statedSum=t.match(new RegExp('(?:當天|現場|這場|本次|社務會)(?:合法|實際|有效)?(?:到了?|出席)(?:'+num+')(?:名|位|人|個)?理事(?:'+num+')(?:名|位|人|個)?監事[，,、]?(?:共|合計)('+num+')(?:位|人|名|個)'));
 const roomAttendance=compactAttendance??(statedSum?read(statedSum[1]):null)??find(t,[
  '#(?:位|人|名|個)(?:理監事)?(?:才|才是|是|係)(?:有效|實際)?出席(?=[，,、；;。!?？！]|$)',
  '社務會(?:本次|當天|現場)?(?:有效|合法|實際)?出席(?:的)?(?:理監事|理事(?:與|和|及|、)?監事)(?:一共|合計|共有|共|總共|有)?#(?:位|人|名|個)(?=[，,、；;。!?？！]|$)',
  '(?:社務會(?:只(?:有)?|實際|合法)?|(?:合法|有效|實際))(?:到|到場|出席)#(?:位|人|名|個)',

  '(?:合格|合法|有效|實際)(?:出席)?(?:的)?#(?:位|人|名|個)(?:理監事)?(?:真正(?:有權)?的)?(?:出席|到場|到會|到)(?=[，,、；;。!?？！]|$)',
  '#(?:位|人|名|席|個)(?:真正(?:有權)?的|合格|具資格|合法|有效|實際)(?:理監事)?(?:出席|到場|到會|到)',
  '(?:共|合計|全場)(?:合法|實際|有效)?#(?:位|人|名|席|個)(?:有效|合法|實際)?(?:出席|到場|到會|到)',
  '(?:出席|實到|到場|來了|有到)(?:有|共|只有)?#(?:位|人|名|席|個)',
  '#(?:位|人|名|席|個)(?:有)?(?:到場|到會|出席|實到|到)(?=[，,、；;。!?？！]|$)',
  '(?:到場|實到|實際出席)(?:人數)?(?:只有|僅有|只有|為|是|有|共)?#(?=[，,、；;。!?？！]|$)',
  '(?<!應)(?:實際出席|實出席|實際|實到|出席|到場)(?:人數)?(?:是|有|共|為|:)?#(?:位|人|名|席)(?:理事|監事|理監事|社員|會員)?',
  '#(?:位|人|名|席)(?:理事(?:與|和|及|、)?監事|理監事|理事|監事|社員|會員)?(?:有)?(?:實際)?(?:實到|出席|到場|到會|在場)(?!人數)',
  '(?:來了|到場了|報到了|實到有|到場只有|只有到)#(?:位|人|名)(?:理監事|理事、?監事)?',
  '#(?:位|人|名)(?:理監事|理事、?監事)到(?![任0-9〇零一二兩三四五六七八九十百千])']);
 const attendance=/合作社|社務會/.test(t)?observerAttendance(t,roomAttendance):roomAttendance;
 const other=technicalVotes(t);
 // If "出席12人同意8票" is contiguous, "12人" is attendance, not yes.
 // Remove a separately negated old value, then prefer an explicit vote unit.
 const votesText=other.text.replace(new RegExp('(?:不是|並非|不再是|從)'+num+'票(?:贊成|同意)?(?=[，,、；;。!?？！]|改|$)','g'),'');
 const gross=find(votesText,[
  '(?:贊成票數|同意票數|贊成票|同意票)(?:更正|修正)?(?:改為|改成|為|是)#(?:票)?(?=[，,、；;。!?？！]|$)',
  '#(?:位|人|名|個)點頭(?:說)?(?:要)?把.{0,12}(?:除名|踢出)',
  '(?:贊成|同意)(?:票數)?(?:的是|是|為|共|:)?#票(?:同意|贊成|通過)?',
  '#(?:位|人|名|席|個)(?:說|投|表決)(?:把.{0,10}除名|贊成|同意)',
  '(?:同意|贊成)(?:是|為|共)?#(?:位|人|名|個)(?=[，,、；;。!?？！]|$)',
  '#(?:位|人|名|席|個)(?:投)?(?:同意|贊成)(?=除名)',
  '#(?:位|人|名|席|個)(?:投)?(?:同意|贊成|點頭)(?=要把|要|支持|[，,、；;。!?？！]|$)',
  '#票(?:同意|贊成|決定|表決|通過|要|想|支持|除名)',
  '#(?:位|人|名)(?:理監事|理事監事)?(?:同意|贊成|投贊成票|說要除名|支持除名)',
  '(?:有|只有|僅|只|贊成|同意|票數|表決)(?:票數)?(?:的是|是|為|共|:)?#票(?:同意|贊成|通過)?']);
 const ayes=gross===null?(attendance!==null&&/(?:全(?:數|部)贊成|全(?:數|部)同意|全票(?:同意|贊成))/.test(t)&&!/(?:未|沒|非|並非|不是)全(?:數|部|票)|(?:未|沒|不)贊成/.test(t)?attendance:null):other.included===null?gross:gross>=other.included?gross-other.included:null;
 const total=find(t,[
  '社務會(?:有|共有|全體|共計)?#(?:位|人|名|個)(?:理監事|理事(?:及|、|與)?監事)(?=[，,、；;。!?？！]|$)',
  '社務會(?:有|共有|全體|共計)?#席(?=[，,、；;。!?？！]|$)',
  '(?:普通合作社(?:同案)?|一般合作社(?:同案)?|全體)(?:有)?#(?:位|人|名|個)理監事(?!出席|在場|到場|實到)',
  '(?:^|[，,、；;。]|全體|在任|現任)理監事(?:有|共)?#(?:位|人|名|個)(?=[，,、；;。!?？！]|$)',
  '(?:理事(?:跟|與|和|及|、)?監事|理監事)(?:頭尾)?(?:加起來|加總)(?:有|共|是)?#(?:位|人|名|席|個)',
  '(?:一共|共有|總共|全體)(?:有)?#(?:位|人|名|席|個)(?:理事(?:跟|與|和|及|、)?監事|理監事)',
  '(?:全體|全部|總共|總計|總數)(?:理事(?:與|和|及|、)?監事|理監事)(?:合計|總數|人數|有|共|是|為|:){0,3}#(?:位|人|名|席)?',
  '(?:理事(?:與|和|及|、)?監事|理監事)(?:合計|總計|總共|總數|共有)(?:有|是|為|:)?#(?:位|人|名|席)?',
  '(?:全體(?:有|共)?|總共|總計|共有|應出席(?:有|共)?)(?:理監事)?#(?:位|人|名|席)?(?:理監事|理事|成員)?'])
  ??compactTotal;
 const split=t.match(new RegExp('(?:共有|總共|全體有|全體|組成共|(?:一般|普通)?合作社(?:有)?|社務會有|(?:現任|在任|全體)理監事(?:有|共))('+num+')(?:名|位|席|人)?理事[、,和及與]?('+num+')(?:名|位|席|人)?監事'))||
 t.match(new RegExp('(?:共有|總共|全體有|全體|組成共|(?:一般|普通)?合作社有)('+num+')(?:名|位|席|人)?監事[、,和及與]?('+num+')(?:名|位|席|人)?理事'));
 const reverse=t.match(new RegExp('理事(?:有|共)?('+num+')(?:名|位|席|人|個)[、,，和及與]?監事(?:有|共)?('+num+')(?:名|位|席|人|個)(?=[，,、；;。]|一起|合計|$)'));
 const alternative=t.match(new RegExp('(?:全體|普通合作社|一般合作社|社務會)[，,、:：]?('+num+')(?:名|位|席|人|個)?理事[、,，和及與]?('+num+')(?:名|位|席|人|個)?監事'));
 const explicitSocietyRoster=t.match(new RegExp('有('+num+')(?:名|位|人|個)?理事[、,，和及與]?('+num+')(?:名|位|人|個)?監事的社務會'));
 const roster=split||reverse||alternative||explicitSocietyRoster;
 const nth=roster&&read(roster[1]), n2=roster&&read(roster[2]);
 return {attendance,ayes,total:total??(nth>0&&n2>0?nth+n2:null)};
}
const common=['除名事由、表決、書面通知各是一步',
 '一般合作社除名事由須依章程。依合作社法第28條，先由社務會的實際出席理事、監事四分之三以上議決，再以書面通知被除名的社員，並向社員大會報告。只在群組用語音口頭說明或電話轉述，不能代替書面通知。投票達標不等於除名已生效；應核對正式書面通知和實際通知日期。'];
const returnTo=['合法出社後，能重新申請，但不會自動回復社員資格',
 '合作社法第26條將合法除名列為出社事由，第29條仍可按第14條申請再入社。由兩名以上社員介紹，或提出書面請求；有限責任或保證責任合作社須經理事會同意、報告社員大會；無限責任合作社由社務會提請社員大會出席社員四分之三以上通過。新加入者許可後一個月內報主管機關備查。'];
const shares=['退股金另外算：通常不是除名那天，也不保證全退',
 '已依法出社的社員，可依合作社法第30條和章程請求退還部分或全部股金。原則按合作社營業年度終了時的財產計算，章程另有規定則按章程；不是一律按實繳金額全退、按除名日結算或當日付款。先確認合法出社日期、章程及年度財務資料，再向合作社核對金額與付款安排。'];
const creditContrast=['信用合作社自請退社另有特別規則',
 '信用合作社社員自請退社適用信用合作社法第12-1條：按年度終了經社員代表大會決議通過的決算淨值除以股數，每股不超過面額；依法應在社員代表大會決議通過後三個月內退還。這是信用合作社的自請退社規則，不是一般合作社被除名時的統一付款期限。'];
const ordinaryContrast=t=>/除名.{0,28}(?:如果|假如|若|改成).{0,12}(?:普通|一般|正常)(?:議案|提案)/.test(t)&&
 !/(?:另一場|另一次|另團體|另外一家|會員大會.{0,13}普通議案|理事會.{0,13}普通議案)/.test(t);
function answer(q,override){
 const t=clean(q);if(!t||t.length>385||!/除名|開除社員|把.{0,6}踢出|被踢出|把社員(?:退掉|開除)/.test(t)||/工會|公會|農會|漁會|基金會|管委會|保險合作社/.test(t))return null;
 const general=/(?:一般|普通|消費|勞動|生產|運銷|供給|利用|運輸|公用)合作社/.test(t);
 const creditMention=/信用合作社|信合社/.test(t);
 const coopWord=/合作社/.test(t.replace(/信用合作社/g,''));
 const assoc=/協會|社會團體|人民團體/.test(t);
 const crossCredit=creditMention&&general&&/自請退社|自己申請退社|自行退社|三個月|3個月/.test(t);
 const crossAssoc=assoc&&coopWord&&/會員(?:代表)?大會|社務會/.test(t)&&/一樣|相同|怎麼比|差別|四分之三/.test(t);
 const parts={...counts(t),...override};
 if(crossAssoc&&!creditMention&&/協會.{0,10}會員(?:代表)?大會/.test(t)&&!general){
   const n=parts.attendance,yes=parts.ayes,min=n&&Math.ceil(n*2/3);
   const numeric=n&&min?'若這次協會大會已依法成會且以'+n+'位出席者為分母，需至少'+min+'票。'+(yes!==null&&yes<=n?'您說'+yes+'票'+(yes<min?'不足。':'達同意票門檻，但仍須符合其他程序。'):''):'';
   return {direct:true,category:'除名｜協會及合作社分開',title:'協會會員大會和合作社社務會，除名票數不能套同一公式',
    summary:'協會會員除名由會員（代表）大會依法律及章程處理。人民團體法第27條要求應出席者過半數出席，並經出席者三分之二以上同意。'+numeric,
    steps:[['一般合作社是另一個程序','合作社法第28條以社務會中出席理事、監事為分母，需四分之三以上同意，再書面通知社員及報告社員大會。題目提供的是協會大會數字，不能拿來推算合作社出席人數。']],
    refs:[ass(14),ass(27),coop(28)],questionState:{focus:'compound'}};
 }
 if(!coopWord||creditMention&&!crossCredit||assoc&&!crossAssoc||/不是(?:一般|普通|消費|勞動)?合作社|非屬(?:一般)?合作社/.test(t))return null;
 const askedRe=/再(?:請|進|加|入|申請|加入)|重新(?:加入|申請|入社|審)|回(?:到|去|原)|恢復|再當社員/.test(t);
 const askedShares=/股金|股款|社股|出資|全(?:數|部|額)退/.test(t);
 const voteOrNotice=/社務會|理監事.{0,22}(?:加起來|加總)|票|四分之三|通知|語音|口頭|電話|書面|報告|還要報|向誰|社(?:員|務)大會|先除名|考慮|還沒開|未開|除名的流程/.test(t);
 if(!askedRe&&!askedShares&&!voteOrNotice)return null;
 const pending=/考慮|還沒(?:開|做|表決)|尚未(?:開|表決)|還沒有(?:開|表決)|只是.{0,6}(?:提議|想)|擬除名/.test(t);
 const {attendance,ayes,total}=parts;
 const noMeeting=attendance>0&&total>0&&attendance<=total&&attendance<Math.ceil(total*2/3);
 const badTotal=total!==null&&(!total||attendance>total);
 const needTotal=attendance>0&&ayes!==null&&ayes<=attendance&&ayes>=Math.ceil(attendance*3/4)&&total===null;
 const voice=/語音|口頭|電話/.test(t);
 const askElectronic=/電子書面|電子文件|PDF|附件|電子郵件|電子簽|傳文字|群組.{0,5}文字|通訊軟體|訊息送達/i.test(t);
 const backdate=/溯及|追溯|補發|回溯|補寄|補送|警告|生效|有效日期|回填/.test(t);
 const valid=attendance>0&&ayes!==null&&ayes<=attendance;
 const min=attendance?Math.ceil(attendance*3/4):null;
 const suff=valid&&ayes>=min;
 const steps=[];
 const numbers=attendance!==null && ayes!==null && total!==null;
 const detailed=/(?:紀錄|覆核|找誰|怎麼確認|被拒|拒我投票|還能投票|大會.{0,8}(?:補|追認))/.test(t);
 const offset=askedShares&&/抵銷|抵償|抵扣|可以抵|能不能抵/.test(t);
 if(voteOrNotice)steps.push(common);
 const staff=technicalVotes(t);
 if(staff.extra||staff.included!==null)steps.push(['事務員、技術員列席，不計入表決','依合作社法第52條，事務員及技術員得列席陳述意見，不以該身分計入應出席者或同意票。'+(staff.included!==null?'已從所述同意票扣除'+staff.included+'張。':'另加的列席人員票不算。')]);
 if(voteOrNotice){
  const floor=total>0?Math.ceil(total*2/3):null;
  const quorum='合作社法第52條的成會門檻是全體理事及監事合計的三分之二；第28條另算實際出席者四分之三的除名同意票。';
  if(badTotal)steps.push(['先核對全體及出席人數',quorum+'題目的全體人數有誤或小於出席人數，不能算成會。']);
  else if(total>0&&attendance>0)steps.push(['先確認社務會是否合法成會',quorum+'全體'+total+'位，至少要'+floor+'位出席；'+attendance+'位出席'+(noMeeting?'未達成會門檻，不能以這場表決認定已除名。':'已達成會門檻，接著才看同意票與程序。')]);
  else if(needTotal)steps.push(['還需全體理監事合計人數',quorum+'您已提供出席和同意票；若要確認是否成會，只要補例如「全體理監事12位」，不必提供姓名。']);
  else steps.push(['成會和同意票另算',quorum]);
 }
 if(valid){
  steps.push(['依題目的出席與票數','社務會有'+attendance+'位理監事出席，四分之三門檻要至少'+min+'票同意。'+ayes+'票'+(suff?(noMeeting?'雖達出席者四分之三，但未合法成會，不能據此除名。':'已達同意票門檻，但不等於除名已生效；仍要核成會、章程事由、書面通知及報告社員大會。'):'不夠；不能據此決議當作已依法除名，先核對社務會的出席及表決紀錄。')]);
 }else if(attendance>0){
  steps.push(['先核對實際的同意票','社務會如確有'+attendance+'位理事、監事出席，至少要'+min+'票。'+(ayes!==null?'所填同意票比出席人數多，請核對兩個數字；目前不能判定。':'還不知道同意票，不猜實際結果。')]);
 }else if(ayes!==null){
  steps.push(['只提供同意票，還不能判定','已有'+ayes+'票同意；仍需社務會實際出席理監事人數才能算門檻，不用提供名單或個資。']);
 }
 if(backdate||voice)steps.push(['除名不得倒填生效日','依內政部函釋，在合法決議後以正式書面通知之日期判斷生效；只有口頭或群組語音，不能據此認定已生效。先前只說「將來可能除名」的警告不是正式除名通知，事後補寄也不能追溯為先前就已生效。請保存通知內容與可查證的送達紀錄。']);
 if(askElectronic)steps.push(['可否電子通知要核對內容、採用方式及收受','電子文件不是一律無效。書面內容須能完整呈現並可日後取出查驗；已同意電子形式，或事先有合理期間與方式可反對且告知不反對的效果，才按電子簽章法第5條檢查，並核對是否依法送達。不要把任一群組附件自動當正式通知。']);
 if(pending)steps.push(['只有提議或尚未表決時，不能先當作已除名','不能只因正在考慮除名，就說該社員當然喪失社員資格或大會權利。若另有依法適用的權利限制，須按章程、議事程序及實際情況核對，不以傳話代替決議。']);
 if(detailed)steps.push(['請查章程、社務會紀錄及正式通知','可向合作社請求說明章程適用、是否依章程先催告或通知改正、實到及表決人數、正式書面通知及送達、報告社員大會的紀錄。社員大會接到報告，不能取代依法應有的社務會決議。僅有擬除名或程序仍不明，不要只憑傳話刪名或拒絕投票；是否另有合法限制需個案核對。對程序有疑問可向原主管機關反映，權利爭議另請法律專業確認，不能保證自動恢復社員資格。']);
 if(offset)steps.push(['股金和債務不能任意相抵','合作社法第18條規範認繳未繳社股不得拿對合作社或其他社員的債權抵銷，也不可拿已繳社股金額抵對合作社或其他社員的債務。第19條就已可請領的社股利息及結餘有抵付未繳股金規定，應另核對，不把所有退股款直接扣掉。']);
 if(askedRe)steps.push(returnTo);
 if(askedShares||crossCredit)steps.push(shares);
 if(crossCredit)steps.push(creditContrast);
 if(ordinaryContrast(t)&&valid&&total>0&&!badTotal){
  const needNormal=Math.floor(attendance/2)+1;
  steps.push(['相同人數若改成社務會普通議案',noMeeting?'出席不足不因議案類型而消失，普通議案也不能通過。':'合法成會後普通議案按實際出席過半，'+attendance+'位出席至少要'+needNormal+'票，'+ayes+'票'+(ayes>=needNormal?'達門檻。':'仍不足。')+'這和除名的四分之三是兩種標準。']);
 }
 const summary=badTotal?'全體理監事人數與實際出席人數不一致，請先核對，現在不能判斷是否成會或通過。':noMeeting?'全體'+total+'位理監事至少須'+Math.ceil(total*2/3)+'位出席；只有'+attendance+'位，社務會未達成會門檻，不能據此除名。':valid?'以'+attendance+'位實際出席理監事計，至少要'+min+'票；'+ayes+'票'+(suff?(noMeeting?'達同意票門檻，但社務會出席未達成會門檻，不能據此除名。':needTotal?'達同意票門檻；還要確認全體理監事合計人數、社務會成會及正式書面通知。':'達同意票門檻，但仍須確認合法成會及正式書面通知等程序。'):'不足，不能當作已依法除名。'):
   pending?'還沒依法議決，不能因目前只在考慮除名，就先把社員當成已出社。':
   crossCredit?'一般合作社被除名的退股金，不能直接套信用合作社自請退社的三個月規則。':
   !voteOrNotice?'若已依法出社，重新入社與退股金是兩件事，不能把除名當成永久不能再申請或必然全額退款。':
   '一般合作社除名須依章程事由，由社務會依法表決，並書面通知本人、向社員大會報告。';
 return {direct:true,category:'一般合作社｜除名、再入社與股金',title:crossCredit?'一般合作社與信用合作社的退股金，要先分情形':pending?'只有提議除名，不能先當作社員已出社':'一般合作社：除名、重新申請入社與退股金分開看',
  summary,steps,needsCoopTotal:needTotal,canCorrectCoopCounts:numbers,coopExpulsionNumbers:numbers?parts:null,refs:[coop(26),coop(28),...(voteOrNotice?[coop(52),combined]:[]),...(backdate||voice?[noticeDate]:[]),...(askElectronic?[electronic]:[]),...(askedRe?[coop(29),coop(14)]:[]),...(askedShares||crossCredit?[coop(30)]:[]),...(crossCredit?[credit]:[]),...(offset?[coop(18),coop(19)]:[])],questionState:{focus:numbers?'cross-coop-expulsion-count':'compound',...(numbers?{domain:'cooperative-expulsion-count'}:{})}};
}
// Resolve procedural questions before generic routes that see 書面 or 社員大會.
function proceduralPriority(q,previous){
 const raw=clean(q);
 const pick=/[;；]櫃檯除名程序確認:(oral|written|vote)$/.exec(raw);
 const latest=pick?raw.slice(0,pick.index):raw;
 const t=latest;
 const follow=typeof previous==='object'&&previous?.procedure&&/^(?:補充|更正|剛才|那如果|那我)/.test(t)&&!/協會|公會|信合社|信用合作社|新題/.test(t);
 const explicit=/(?:一般|普通|消費|勞動|生產|運銷|供給|利用|運輸|公用|有限責任)?合作社/.test(t);
 if(!(explicit||follow)||!/除名|被開除|被踢出/.test(t)||/信用合作社|信合社|聯合社|協會|人民團體|公會|工會|(?:不是|非屬)(?:一般|普通)?合作社/.test(t)||
  !/電話|口頭|語音|沒.{0,6}(?:社務會|表決|書面)|未.{0,5}(?:社務會|表決|書面)/.test(t)||
  !/社員|股金|社務會/.test(t))return null;
 if(t.length>385)return null;
 const refund=/退(?:還)?股金|股金.{0,6}(?:全退|怎麼退|退款|退還)|抵銷|抵扣|再入社|重新加入/.test(t);
 const seed=explicit?t:'一般合作社'+t;
 const foundational=answer(seed);
 if(!foundational)return null;
 const oral=/口頭|語音|電話/.test(t);
 const vote=/(?:表決|投票|選舉|刪名)/.test(t)||pick?.[1]==='vote';
 const branches={
  oral:['只有電話或口頭通知','先請合作社提供章程依據、社務會決議及正式書面通知；別把電話當成除名已生效。沒有這些仍應個別核對，不要把社員個資貼到櫃檯。'],
  written:['已收到書面通知','請核對這是否為正式除名通知、送達日期、章程事由與社務會開會及表決紀錄。收到一張書面通知不等於此前程序自動合法。'],
  vote:['確認表決資格','不能只憑理事長的電話就取消社員表決資格。可請合作社說明名冊是否改列、依據及日期；另有依法適用的資格限制時要分開核對。']
 };
 let extras=foundational.steps.filter(([label])=>refund||!/退股金另外算/.test(label));
 const headline=oral?'不能只憑理事長的電話或口頭通知，就把社員當成已依法除名。':'不能只憑欠繳股金或傳話，就把社員當成已依法除名。';
 if(vote&&pick?.[1]!=='vote') extras=[branches.vote,...extras];
 if(pick)extras=[branches[pick[1]],...extras];
 return {...foundational,category:'一般合作社｜社員除名程序',title:'社員除名：先查決議和正式通知',summary:(pick?branches[pick[1]][1]+' ':'')+headline,
 steps:extras,refs:[...foundational.refs,...(vote?[coop(49)]:[])],procedure:true,
 ...(!pick?{choiceHeading:'目前想先查哪一項？',choices:Object.entries(branches).map(([key,[label]])=>({label,question:seed+'；櫃檯除名程序確認:'+key}))}:{})};
}
function totalReply(q){
 const t=clean(q).replace(/[。!?？！]$/,'');
 return new RegExp('^(?:補充[:：]?)?(?:全體(?:有|共)?|全體理監事(?:共|有|合計|總數|是|為|:)?|理監事(?:總計|合計|總數)(?:共|有|是|為|:)?)'+num+'(?:位|人|名|席)?(?:理監事)?$').test(t)&&counts(t).total!==null;
}
function associationExpulsionCount(q){
 const t=clean(q).replace(/(?:不是|並非)(?:普通|一般)?合作社(?=[，,；;。]|而是|是)/g,'');
 if(t.length>145||!/一般協會/.test(t)||!/會員(?:代表)?大會/.test(t)||!/除名/.test(t)||
 /合作社|信合社|公會|工會|法人|轉成|登記|理事會|監事會|委託|代理|性別|地址|個資|群組|公布|選舉|也要|另外|還想/.test(t))return null;
 const pair=t.match(new RegExp('會員(?:共|一共|有)?('+num+')人[，,、]?(?:有|實到|出席|到)('+num+')人'));
 const {total,attendance,ayes}=counts(t),n=pair?read(pair[1]):total,m=pair?read(pair[2]):attendance;
 if(!(n>0&&m>0&&m<=n&&ayes!==null&&ayes<=m))return null;
 const floor=Math.floor(n/2)+1,need=Math.ceil(m*2/3);
 const summary='應出席'+n+'人，至少'+floor+'人出席；實到'+m+'人，'+(m<floor?'未達成會門檻，不能決議除名。':'已達成會門檻。除名至少'+need+'票；'+ayes+'票'+(ayes<need?'不足，不能通過。':'達同意票門檻，還要核對法定事由及程序。'));
 return {direct:true,category:'一般協會｜會員大會除名',title:'一般協會會員大會：出席和同意票分開算',summary,
  steps:[['查章程及除名理由','由會員（代表）大會審議。票數達標不等於一定可以除名，仍要核對人民團體法第14條、章程及議事程序。']],
  refs:[ass(14),ass(27)],questionState:{focus:'compound'}};
}
const normalizeCoopAlias=t=>t.replace(/(?:不是|並非|不是在問)(?:一般)?協會(?=[，,；;。]|而是|是)/g,'');
function numericPriority(q){
 const t=clean(q);
 const neutral=normalizeCoopAlias(t);
 const context=/合作社/.test(neutral)&&/(?:社務會|理監事(?:頭尾)?(?:加起來|加總))/.test(neutral);
 if(!(/(?:一般|普通)合作社/.test(neutral)||context)||/信用合作社|信合社|協會|公會|不是(?:一般|普通)?合作社/.test(neutral)||/(?:不是|不問|並非)除名/.test(neutral)&&!ordinaryContrast(neutral))return null;
 const a=answer(neutral);
 const x=counts(neutral);
 // When the count is explicit, settle the vote threshold first without inventing quorum.
 const fixedVoteFacts=/社務會(?:本次|當天|現場)?(?:有效|合法|實際)?出席(?:的)?(?:理監事|理事(?:與|和|及|、)?監事)(?:一共|合計|共有|共|總共|有)?[0-9〇零一二兩三四五六七八九十百千]+(?:位|人|名|個)/.test(neutral)&&
  !/(?:假設|假如|如果|若是|尚未|還沒)(?:合法|有效|實際|依法)?(?:有|出席|表決|投票|投完|到|開會|議決)|(?:票數|同意票)(?:未確認|不確定|還不知道)/.test(neutral);
 const knownVotes=fixedVoteFacts&&x.attendance>0&&x.total===null&&x.ayes!==null&&x.ayes>=0&&x.ayes<=x.attendance;
 const missingAttendance=Boolean(a)&&x.attendance===null&&x.ayes!==null&&/社務會/.test(neutral)&&(/列席|旁聽/.test(neutral)||/(?:不確定|不知道|未確認|還沒確認)(?:實際|有效)?(?:出席|到場)(?:的)?(?:理監事)?(?:人數|有幾位)/.test(neutral));
 if(missingAttendance)return {...a,summary:'還不能判定。已知'+x.ayes+'票同意；請只補社務會實際出席、有表決權的理監事合計幾人，才能算四分之三。'};
 return a&&(a.canCorrectCoopCounts||knownVotes||x.attendance>0&&x.total>0&&x.attendance<Math.ceil(x.total*2/3))?a:null;
}
function correctedCount(previous,q){
 if(!previous)return null;
 const t=clean(q);
 if(!/^(?:補充|更正|其實|現在確認|改一下|改成|同一個普通合作社的除名案[，,]改)/.test(t)||t.length>155||/換一題|新題|協會|公會|信用合作社|信合社|理監事(?:任期|選舉|改選)|不是除名|改成普通議案|改成一般議案/.test(t))return null;
 const original=typeof previous==='object'&&previous?previous.original:previous;
 const normalized=normalizeCoopAlias(clean(original));
 const prior=answer(normalized,previous?.data);if(!prior?.canCorrectCoopCounts)return null;
 const n=counts('社務會，'+t);
 const uncertainHeadcount=n.attendance===null&&/(?:出席|到場|在場)/.test(t)&&/列席|旁聽/.test(t);
 if(uncertainHeadcount)return {...prior,summary:'還不能判定。請只補實際出席、有表決權的理監事人數，不含列席者。',steps:[common],canCorrectCoopCounts:false,coopExpulsionNumbers:null};
 if(n.attendance===null&&n.ayes===null&&n.total===null)return null;
 return answer(normalized,{...prior.coopExpulsionNumbers,...Object.fromEntries(Object.entries(n).filter(([,v])=>v!==null))});
}
if(typeof module!=='undefined'&&module.exports){module.exports={answer,counts,totalReply,numericPriority,correctedCount,proceduralPriority,associationExpulsionCount};return;}
root.verifiedCooperativeExpulsionSequence=answer;
root.verifiedProceduralCoopExpulsion=proceduralPriority;
root.verifiedNumericCooperativeExpulsion=numericPriority;
root.verifiedAssociationExpulsionTally=associationExpulsionCount;
root.correctCoopExpulsionCount=correctedCount;
root.isCooperativeExpulsionTotalReply=totalReply;
})(typeof window!=='undefined'?window:globalThis);
