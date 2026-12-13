(function(root){
'use strict';
const link=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const c=n=>link('合作社法','D0050112',n), a=n=>link('人民團體會務輔導辦法','D0020094',n);
const menu={cb:'普通合作社理事會／監事會',cs:'普通合作社社務會',aj:'一般協會理監事聯席'};
function n(x){if(/^\d+$/.test(x??''))return Number(x);return x==='兩'?2:x==='十'?10:'零一二三四五六七八九'.indexOf(x);}
// A seat, an office-holder, and a physically present person are separate facts.
function statedAssociationSeats(raw){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>190||!/協會|社會團體/.test(t)||!/理事/.test(t)||
 /合作社|公會|工會|農會|漁會|基金會|理事長|監事|會員(?:代表)?大會|聯席|選舉|選理事|改選|罷免|代理|委託|先走|離席|表決|投票|票數|補選|章程(?:修正|修改|變更)|另問|不確定|可能|不是|並非/.test(t)||
 !/開會|開理事會|成會|能開|可以開|幾人出席/.test(t)||!/只剩|剩下|出缺|請假/.test(t))return null;
 const d='([0-9]{1,3}|[零〇一二兩三四五六七八九十]{1,3})',u='(?:人|位|名|席)';
 const val=x=>x==null?null:/^\d+$/.test(x)?+x:x==='〇'?0:x.includes('十')?(x.split('十')[0]?n(x.split('十')[0]):1)*10+(x.split('十')[1]?n(x.split('十')[1]):0):n(x);
 const one=patterns=>{
  const values=new Set(patterns.flatMap(p=>[...t.matchAll(new RegExp(p,'g'))].map(m=>val(m[1]))));
  return values.size===1?[...values][0]:null;
 };
 const charter=one(['章程(?:原本|原先|規定|定|訂|載明|所定|有|為|理事|名額|席次){0,6}'+d+u+'(?:理事)?']);
 const current=one(['(?:只剩|剩下|只剩下|剩|現任|仍在任)'+d+u]);
 const actual=one(['(?:出席|實到|到場|親到|來了|只來)(?:了|有)?'+d+u,'(?:^|[,，。;；]|而|只有)'+d+u+'(?:理事)?(?:親自)?(?:出席|到場|親到|實到)']);
 if(!(charter>=1)&&!(current>=1&&actual!==null))return null;
 if(!Number.isInteger(charter)&&/章程/.test(t))return null;
 const minimum=charter>=1?Math.floor(charter/2)+1:null;
 const invalid=(charter!==null&&current!==null&&current>charter)||(current!==null&&actual!==null&&actual>current)||(charter!==null&&actual!==null&&actual>charter);
 const refs=[link('人民團體法','D0050091',29),link('人民團體法','D0050091',31),{title:'內政部：理監事會過半數以章程所定名額為準',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256686&sms=12360'},link('人民團體選舉罷免辦法','D0050093',17),a(9)];
 const numText=[current===null?'':'在任 '+current+' 人',actual===null?'':'實到 '+actual+' 人'].filter(Boolean).join('、');
 const invalidCharter=charter!==null&&(charter<9||charter%2!==1);
 const summary=invalidCharter?'題述章程席次需先核對。一般協會的理事定額應是至少九人的奇數，不能直接依這組數字判定成會。':invalid?'這幾個數字互相矛盾，先核對章程席次、在任與到場，還不能判定成會。':
  minimum===null?'已知'+numText+'。還要查章程所定理事名額，不能直接用在任 '+current+' 人當分母。':
   '依內政部函釋，以章程 '+charter+' 席試算，至少 '+minimum+' 位理事本人出席。'+(numText?'題述'+numText+'。':'')+(actual===null?'尚未提供本人實到數，不能判定本次成會。':actual<minimum?'實到未達章程席次的過半數，不能逕做決議。':'人數達到此基準，仍須確認其他召集、出席和決議程序。');
 return {direct:true,guarded:true,category:'一般協會｜理事會出席',title:'章程席次、在任理事與實到分開',summary,
 steps:[['先查章程，再按合格本人出席','因公或因病請假不從章程分母扣除。理事會不能用委託補足人數。若認為有真正出缺的特別例外，先拿書面出缺與遞補紀錄請主管機關核對，不要直接扣掉。'],
 ['缺額不是缺席','正式出缺先由同職候補依序遞補；遞補後未達章程名額三分之二才依第17條補選足額。不是拿當日實到數來判定要不要補選。']],refs,questionState:{focus:'association-exact-vacant-board-quorum'}};
}
function statedCoopBoard(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!q||q.length>340||/信用合作社|信合社|保險合作社|協會|公會|工會|社務會|聯席|社員大會|選舉|除名|解散|合併|補選|改選|辭職|罷免|採購|出席費|借款|處分|財產|預算|決算|條文|章程|解職|利益迴避|代理|委託|(?:旁聽|列席)(?:者|人員)?(?:也|有|另|竟)(?:投了?|算作|計入)(?:贊成|表決)?票/.test(q))return null;
 const plain=q.match(/^(?:(?:(?:一般|普通))?合作社)(?:的)?(理事|監事)([0-9零〇一二兩三四五六七八九十]{1,3})(?:人|位|名|席)(?:[,，、])?(?:實到|出席|到場|只來|來了?)[0-9零〇一二兩三四五六七八九十]{1,3}(?:人|位|名)/);
 const body=/理事會/.test(q)&&!/監事會/.test(q)?'理事':/監事會/.test(q)&&!/理事會/.test(q)?'監事':plain?.[1]??null;
 const fresh=/合作社/.test(q)&&!!body;
 const amend=!fresh&&(!body||body===prior?.boardRole)&&prior?.boardRole&&/^(?:更正|改一下|補充)[，,：:]?/.test(q)&&/實際|親自|本人/.test(q)&&!/另問|換題|換個問題/.test(q);
 const role=fresh?body:amend?prior.boardRole:null;
 if(!role||!/成會|開會|開得成|可以開|門檻|夠不夠|有達|可以算/.test(q))return null;
 const digit='[0-9零〇一二兩三四五六七八九十]{1,3}', unit='(?:位|名|個|人|席)';
 const value=s=>s==null?null:/^\d+$/.test(s)?+s:s.includes('十')?(s.split('十')[0]?n(s.split('十')[0]):1)*10+(s.split('十')[1]?n(s.split('十')[1]):0):s==='〇'?0:n(s);
 const clean=q.replace(/(?:不是|原本|不是原先)(?:[0-9零〇一二兩三四五六七八九十]{1,3})(?:位|名|人|個)(?:都)?(?:親自)?(?:到場|出席|到|來)/g,'');
 const unique=ps=>{const values=new Set(ps.flatMap(p=>[...clean.matchAll(new RegExp(p,'g'))].map(m=>value(m[1]))));return values.size===1?[...values][0]:null;};
 const total=fresh&&plain?value(plain[2]):fresh?unique([role+'(?:總共|共有|共|總數|有|一共)('+digit+')'+unit,'(?:總共|全體|應到|在任)('+digit+')'+unit+role,'('+digit+')'+unit+role+'(?:只|僅|[，,、](?:實際|只|僅))',role+'會('+digit+')'+unit+'(?:只|僅|(?=[，,、。；;]))']):prior.boardTotal;
 const explicit=unique(['(?:來了?|出席(?:了|有)?|到場(?:的有)?|到了?|(?<!共)實際有)('+digit+')'+unit+role+'(?!會|長)','('+digit+')'+unit+'(?:都|全)(?:是|為)'+role]);
 const gross=unique(['(?:實際出席|實際到場|實到|只有來|只來|只到|出席|現場(?:有|來了?)?|房間有|來了|來|到了)(?:了|有)?('+digit+')'+unit,'(?:實際有|親自到場(?:有)?)('+digit+')'+unit+'(?:'+role+')?(?:本人|親自)?(?:到場|出席|來|到)?','(?:只有|僅有)('+digit+')'+unit+'(?:'+role+')?(?:本人|親自)?(?:到場|出席|來|到)']);
 if(!Number.isInteger(total)||total<1||total>200)return null;
 const observer='(?:列席|旁聽|會務人員|非本會成員|非'+role+'|不是'+role+')';
 const tail='(?:只(?:是)?(?:來)?|僅(?:是)?(?:來)?|是|為|來|的)?(?:會務)?'+observer;
 const inc=unique(['(?:其中|當中|裡面|內含|包含|含有)(?:有|包括)?('+digit+')'+unit+tail]);
 const extra=unique(['(?:另外|另有|額外|再加)(?:有)?('+digit+')'+unit+tail,'[，,；;。](?:但|另外|此外)(?:還)?有('+digit+')'+unit+'(?:理事|監事|會務人員)?(?:列席|旁聽)']);
 const unclear=/(?:不確定|不知道|不清楚|未確認).{0,12}(?:含|包括|算|列席|旁聽)/.test(clean);
 const exclusion=inc!==null&&inc>0&&gross!==null&&inc<=gross?gross-inc:null;
 const present=unclear?null:inc!==null?exclusion:explicit!==null?explicit:extra!==null||!/列席|旁聽/.test(clean)?gross:null;
 const min=Math.floor(total/2)+1;
 const refs=role==='理事'?[c(53)]:[c(53),c(54)];
 const statedYes=unique(['('+digit+')票(?:贊成|同意)','(?:贊成|同意)(?:的有|票是|有)?('+digit+')票']);
 const yes=statedYes??(amend?prior.boardYes:null);
 const context={q,group:'cb',boardRole:role,boardTotal:total,boardYes:yes};
 if(present===null&&(gross!==null||unclear))return {direct:true,guarded:true,category:'普通合作社｜'+role+'會成會與表決',title:'只算有資格的出席人數',summary:role+'共 '+total+' 人，至少 '+min+' 位有出席資格的'+role+'須出席。請只補實到的'+role+'有幾位，不含列席或旁聽，才能判斷是否成會。',steps:[],refs,meetingSeparateQuorumContext:context,questionState:{focus:'cross-meeting-separate-quorum'}};
 if(!Number.isInteger(present)||present>total||present<0)return null;
 const vote=Math.floor(present/2)+1, enough=present>=min;
 const summary=role+'共 '+total+' 人，至少 '+min+' 人出席；實際 '+present+' 人，'+(enough?'以題目人數已達出席門檻。普通案至少 '+vote+' 票同意。'+(yes!==null&&yes<=present?' '+yes+' 票'+(yes>=vote?'達同意門檻，仍須依法召集並核對資格。':'不足。'):''):'不能成會，也不能寫成已作成決議。');
 const steps=[['不要把旁聽算進出席','只算本會有出席資格的'+role+'；其他人旁聽、列席不能補足。'+(enough?'照實記載出席及表決；未提供有效票數不能認定決議通過。':'先照實記下到場情形，再依法重召，不可事後補列或先作成決議。')]];
 return {direct:true,guarded:true,category:'普通合作社｜'+role+'會成會與表決',title:'先算本人出席，再算普通決議同意票',summary,steps,refs,meetingSeparateQuorumContext:context,questionState:{focus:'cross-meeting-separate-quorum'}};
}
function route(q,prior){
 const board=statedCoopBoard(q,prior);
 if(board)return board;
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>440)return null;
 const pick=raw.match(/^櫃檯確認成會類型:(cb|cs|aj)$/)?.[1];
 const base=pick?prior?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不要|不應|不能|別)把(?:一般)?協會(?:的)?(?:制度|規則|算法|門檻)(?:套(?:來|過來|用))?/g,'').replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:合作社|協會|社會團體|社務會|理事會|監事會|社員大會)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信用合作社|信合社|農會|漁會|同業公會|商業公會|工會|股東會|管委會|書面連署|聯署|書面請求|期限送備查|誰可以召集臨時大會/.test(t))return null;
 const co=/合作社/.test(t),as=/協會|社會團體/.test(t);
 if(co&&as)return null;
 const sep=/理事會|監事會/.test(t),soc=/社務會/.test(t),joint=/理監事聯席|理事監事聯席|聯席會/.test(t);
 const trigger=/出席|成會|過半|只來|只到|只[一二三四五六七八九0-9]+個(?:到|來)|人數|三分之二|借席|候補.*(?:能|可|也|坐|算)|人(?:(?!選|產生|推).){0,6}(?:到|來)/.test(t)&&!/召集人.{0,8}(?:選|產生|推)/.test(t);/* 理解把關第41輪：「召集人是怎樣選出來的」不是出席人數 */
 const follow=!pick&&!!prior?.q&&!co&&!as&&/^(?:那|更正|如果|所以|補充)/.test(t)&&!/換題|新題|另問|辭職|收件/.test(t)&&trigger;
 if(!trigger||(!sep&&!soc&&!joint&&!follow&&!pick)||as&&!joint&&!pick)return null;
 const first=/(?:合作社|原通知是|原本是)理事會開會|本來通知.{0,4}理事會/.test(t);
 const mixed=co&&soc&&sep&&!first&&/同一天|不同時段|分場|各過半/.test(t);
 const group=pick||(co?mixed?'cm':soc&&!first?'cs':sep?'cb':null:as&&joint?'aj':follow?soc&&/^(?:cb|cm|cs)$/.test(prior.group??'')?'cs':prior.group:null);
 /* 理解把關第41輪：只講理事會／監事會、沒提合作社也沒提社務會或聯席，是一般協會的會議，不出「合作社三種會議」選單（原本把監事會召集人怎麼選、理事會出席票數等一般題全部搶走） */
 if(!group&&!pick&&!soc)return null;
 /* 選舉得票過半、出席費，不是成會門檻 */
 if(!pick&&(/選舉|得票|當選|改選|補選|出席費|車馬費/.test(t)))return null;
 const DN=n(t.match(/([0-9一二兩三四五六七八九十]+)[名個位]理事/)?.[1]??t.match(/理事(?:有|共)?([0-9一二兩三四五六七八九十]+)人/)?.[1]);
 const SN=n(t.match(/([0-9一二兩三四五六七八九十]+)[名個位]監事/)?.[1]??t.match(/監事(?:有|共)?([0-9一二兩三四五六七八九十]+)人/)?.[1]);
 const jointly=n(t.match(/(?:合計|總共|一共|全場|實到|共)(?:只有|只|有|到)?([0-9一二兩三四五六七八九十]+)[名個位]?人?/)?.[1]??t.match(/(?:有|到)([0-9一二兩三四五六七八九十]+)[名個位]正式成員到/)?.[1]);
 const maybeTotal=n(t.match(/[名個位]監事到([0-9一二兩三四五六七八九十]+)人/)?.[1]);
 const GOT=jointly>=0?jointly:SN>0&&maybeTotal>SN?maybeTotal:-1;
 const Y=n(t.match(/(?:只有|僅|有)([0-9一二兩三四五六七八九十]+)[個名位人](?:投票)?(?:同意|贊成)/)?.[1]);
 const SA=n(t.match(/監事(?:只|只有)([0-9一二兩三四五六七八九十]+)個(?:到|來)/)?.[1]);
 const refs=[], steps=[];let summary='';
 const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 if(!group){
  summary='先確認會議類型。普通合作社各自的理事會、監事會、社務會，以及一般協會的理監事聯席，不能使用同一套出席算法。';
 }else if(group==='aj'){
  summary='一般協會聯席會議的理事與監事要各自過半出席；任何一方不足，就不能靠另一方湊人。'+(SN>0&&SA>=0&&SA<=SN/2?'監事 '+SN+' 名只到 '+SA+' 名，不符合門檻。':'');
  add('分開核對兩組定額和實際出席','召集須經理事長、監事會召集人同意。一般兩組各過半；決議也按各自出席組別的過半數或較多數辦。'+(DN>0&&DN<9?'題述理事少於一般協會通常至少九名的規範，核章程定額、實際缺額及特別規定，不能直接拿現場幾人當分母。':'')+'未依法遞補的候補、旁聽或其他場出席均不算；不能靠代理簽名湊數。',a(9),a(11),link('人民團體法','D0050091',29));
  if(/預算|決算|用印|備查|紀錄/.test(t))add('沒有有效決議，不能用印補掉成會程序','照實保存欠缺或流會紀錄，依法重召。年度報告依原有理事會編製、監事審核及大會程序處理；不能把未通過的版本送作已通過。',a(12),link('社會團體財務處理辦法','D0050097',11));
 }else{
  summary=group==='cb'?'普通合作社理事會只算理事，監事會只算監事。剛好一半不叫過半，不能借監事或改稱社務會來補足。':group==='cm'?'同一天辦也要各場分開核對召集、出席、投票和紀錄，不能互借出席。':'普通合作社社務會以全體理事、監事合計三分之二出席，不套理事會或監事會的規則。';
  if(group==='cs'&&DN>0&&SN>0&&GOT>=0){const need=Math.ceil((DN+SN)*2/3);summary='若理事 '+DN+' 人加監事 '+SN+' 人，社務會至少要 '+need+' 名有權者出席。'+(GOT<need?'實際只到 '+GOT+' 人不能成會，未依法遞補的候補不算。':'如果這 '+GOT+' 人都是有權出席者，就達成會門檻。'+(Y>=0&&Y<=GOT?'普通案至少要 '+(Math.floor(GOT/2)+1)+' 票同意；'+Y+' 票'+(Y>GOT/2?'達到一般同意門檻。':'不通過。'):'同意票另算。'));}
  add('每種會議各自算出席與票','理事會算理事過半出席，監事會算監事過半出席，普通決議各須該會出席成員過半同意。社務會是全體理事、監事合計三分之二出席，再以出席理監事合計過半同意；如除名有特別規定時另核。',c(52),c(53),c(54),...(/除名/.test(t)?[c(28)]:[]));
  add('候補與列席不能拿來補足','未合法遞補的候補不能代出席投票。社務會的事務員、技術員能列席陳述，不能代投；社員同時是監事也不會因此變成理事或多一票。',c(52),link('合作社選舉罷免辦法','D0050022',7));
  if(/採購|主席|紀錄|同一天|時段|議程|關係人/.test(t))add('召集、互推主席、採購與紀錄分開','社務會由理事會召集，主席由理事和監事互選；理事會或監事會主席臨時缺席依法各自互推。採購和利益關係按法規、章程、通知議程及經費條件核有權會議，不把流會後改名或用印當成合法；各場照實保存出席、表決與決議。',link('合作社法施行細則','D0050113',13),c(39));
 }
 return {direct:true,category:'會務｜理監事出席與成會',title:'各類會議分開算出席、再算同意票',summary,steps,refs,meetingSeparateQuorumContext:{q:base,group},questionState:{focus:'cross-meeting-separate-quorum'},...(!group?{choiceHeading:'通知寫的是哪一種會議？',choices:Object.entries(menu).map(([k,label])=>({label,question:'櫃檯確認成會類型:'+k}))}:{})};
}
// Recognize two actual role counts instead of treating all numbers as one
// denominator. Apply only to clearly scoped association board meetings.
function knownAssemblySplit(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?合作社(?:[，,。；;]|$)/g,'');
 const amend=prior?.pairedAssociation===true&&/^(?:更正|補充|其實)/.test(t);
 if(!t||t.length>420||!/協會|社會團體/.test(t)&&!amend||/合作社|同業公會|專業公會|工業會|工會|股東會|管委會|選舉|候選|改選|簽到表個資/.test(t))return null;
 // Remove only the expressly rejected mode, not the rest of the user's correction.
 const modes=t.replace(/(?:不是|並非|沒有)(?:要)?(?:兩場分開|分(?:開)?兩場(?:開)?|各自開|分開辦|兩個不同會議)/g,'')
  .replace(/(?:不是|並非|不成立|不開)(?:兩邊)?(?:理監事)?聯席(?:會議|會)?/g,'~SEP~');
 const separate=/~SEP~|各自開|分開辦|兩場分開|分(?:開)?兩場|兩個不同會議|各開一場/.test(modes);
 const joint=/理監事聯席|理事(?:和|與)?監事聯席|聯席會議|兩邊(?:同時|一起)開|同一場(?:合法)?聯席|同意聯席/.test(modes);
 if(separate&&joint)return null;
 const mode=separate?'separate':joint?'joint':amend?prior.mode:null;
 if(!mode||!/開嗎|能不能開|能否開|開會|成會|表決|過半|合計|合算|一起算|可以投嗎|哪(?:個|場|邊)(?:會)?(?:能|可以)開|(?:能不能|可不可以|能否|可否|可以)合併(?:兩份)?(?:會議)?[紀記]錄/.test(t))return null;
 // Genuine group mergers are not combined minutes of two ordinary meetings.
 if(/(?:把|讓)(?:這|那)?兩(?:個|家|間)(?:協會|團體)合併|(?:協會|團體)(?:的)?合併案|(?:合併|合成)成?(?:一個|一家)(?:協會|團體)/.test(t))return null;
 const dig='[0-9零〇一二兩三四五六七八九十]{1,3}';
 function numerals(x){return /^\d+$/.test(x)?+x:x.includes('十')?(x.split('十')[0]?n(x.split('十')[0]):1)*10+(x.split('十')[1]?n(x.split('十')[1]):0):x==='〇'?0:n(x);}
 function counts(role){
  const regexes=[
   new RegExp(role+'(?:總共|本來|共有|有|共|才|僅|只有)?(?:變成|改成)?(?:本人)?('+dig+')(?:名|位|人|個)?(?:\\/|比)('+dig+')(?:人|名|位|個)?(?:本人)?(?:到場|到|出席)?'),
   new RegExp(role+'(?:總共|本來|共有|有|共|才|僅|只有)?('+dig+')(?:名|位|人|個|席)?(?:[，,])?(?:實際|本人|有|只|僅|到場){0,4}(?:來|到|出席)(?:了)?('+dig+')'),
   new RegExp(role+'(?:總共|本來|共有|有|共|才|僅|只有)?('+dig+')(?:名|位|人|個|席)?(?:實際|本人|有|只|僅){0,4}('+dig+')(?:名|位|人|個)?(?:本人)?(?:到|來|出席)')
  ];
  for(let i=0;i<regexes.length;i++){
   const z=regexes[i].exec(t);if(!z)continue;
   const a=numerals(z[1]),b=numerals(z[2]);const total=i===0?b:a,here=i===0?a:b;
   if(total>=3&&total<=75&&here>=0&&here<=total)return {total,here};
  }
  const after=new RegExp('('+dig+')(?:名|位|人|個)'+role+'(?:實際|本人|有|只|僅){0,4}(?:來|到|出席)(?:了)?('+dig+')').exec(t);
  if(after){const x=numerals(after[1]),y=numerals(after[2]);if(x>=3&&y>=0&&y<=x)return{total:x,here:y};}
  return null;
 }
 let D=counts('理事'),S=counts('監事');
 if((!D||!S)&&amend&&/人數一樣|人數不變|還是這個數|出席不變/.test(t)){D??=prior.D;S??=prior.S;}
 if(!D||!S){
  // Explicitly stated charter/roster totals followed by separate attendance labels.
  const total=new RegExp('(?:章程定|章程列|名額是|名額為)理事('+dig+')(?:名|人|位)?[、，,]監事('+dig+')(?:名|人|位)?[，,；;。]').exec(t);
  if(total)for(const [i,role] of [[1,'理事'],[2,'監事']]){
   const present=new RegExp(role+'(?:本人)?出席('+dig+')(?:名|人|位)?(?:[、，,；;。]|$)').exec(t);
   if(!present)continue;
   const T=numerals(total[i]),H=numerals(present[1]);
   if(T>=3&&T<=75&&H>=0&&H<=T){if(i===1)D??={total:T,here:H};else S??={total:T,here:H};}
  }
 }
 if(!D||!S)return null;
 const dn=Math.floor(D.total/2)+1,sn=Math.floor(S.total/2)+1,d=D.here>=dn,s=S.here>=sn;
 const numbers='理事 '+D.total+' 名到 '+D.here+' 名，至少要 '+dn+' 名；監事 '+S.total+' 名到 '+S.here+' 名，至少要 '+sn+' 名。';
 const conclusion=mode==='joint'?(d&&s?'兩邊都已過半。若已依法由理事長與監事會召集人同意召集，這組出席數可以成會。':'這場聯席不能成會，不能把兩邊相加。'):'不能把兩場人數加總。單看出席：理事會'+(d?'已達':'未達')+'門檻，監事會'+(s?'已達':'未達')+'門檻；各自另確認是否合法召集。';
 const steps=[
  ['先看是聯席或各自召集',mode==='joint'?'由理事長、監事會召集人分別同意後召集；除章程另定或會議另有決議外，兩人共同主持。':'不是聯席就分別由理事長和監事會召集人召集，不合併議程、出席、表決或紀錄。'],
  ['通知、親自出席與決議分開','一般須於開會7日前通知；緊急事故召集臨時會議，以前一日送達才屬例外。理監事都要本人出席，不能委託。'+(mode==='joint'?'正常成會後，聯席的同意票也按理事和監事各組計算，不能合併。':'兩場會議各依實際出席與表決結果記載；未成會的那場不要記成已表決通過。')]
 ];
 if(/公開|上網|網路|群組/.test(t))steps.push(['只公開必要資料','不用為了證明成會而公開具名簽到或聯絡資料；對外可說明人數及結果，需依法送主管機關的資料另以正式管道處理。']);
 return {direct:true,category:'一般協會｜聯席或分開成會',title:'分開算理事和監事，不合併出席',summary:numbers+conclusion,steps,refs:[a(11),link('人民團體法','D0050091',29),link('人民團體法','D0050091',31)],meetingSeparateQuorumContext:{pairedAssociation:true,mode,D,S},questionState:{focus:'cross-association-paired-quorum'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={statedAssociationSeats,route,knownAssemblySplit,statedCoopBoard};return;}
root.verifiedStatedAssociationSeats=statedAssociationSeats;root.verifiedStatedCoopBoard=statedCoopBoard;root.verifiedSeparateQuorum=route;root.verifiedAssociationPairedQuorum=knownAssemblySplit;
})(typeof window!=='undefined'?window:globalThis);
