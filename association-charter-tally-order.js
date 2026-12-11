(function(root){
'use strict';
const noGroup=/合作社|信合社|公會|工會|商業會|工業會|財團法人|基金會|農會|漁會|管委會|股東|副主任|解散|罷免|除名|會費|會員費|入會費|繳費|宗旨|財產處分|補助|修章順序|退會|監事出席/;
const editable=/修章|改章程|變更章程|章程.{0,7}(?:改得|修改|變更|修正)|修(?:改|正|訂)章程/;
const filed=/(?:只有|只(?:在|向)?|僅(?:在|向)?)(?:在|向)?(?:屏東)?(?:縣府|主管機關|內政部)?立案|(?:還沒|未曾|並未|沒有|沒做|未|不是|並非)(?:已(?:經)?)?(?:辦(?:理|過)?|完成|向|在){0,3}(?:法院(?:的)?(?:法人)?登記|法院登記(?:的)?社團法人|社團法人登記)|(?:不是|並非)(?:法院(?:已登記的?)?)?(?:社團)?法人/;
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
function resetAssociation(q){
 if(!/^(?:換(?:一)?題|另問)[,;、。!?]/.test(q)||!/(?:一般|普通)協會/.test(q))return q;
 return q.replace(/(?:並非|不是)(?:公司或公會|商業同業公會|縣商業會|商業會|商業公會|公會)(?=[,;、。!?])/g,'')
  .replace(/還沒到法院登記(?=[,;、。!?]|$)/g,'尚未法院法人登記');
}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
 if(!raw||raw.length>355)return null;
 const suffix=raw.match(/[;]已確認這一場修章身分:(filed|member|rep)$/);
 const rawQuestion=suffix?raw.slice(0,suffix.index):raw;
 const t=resetAssociation(rawQuestion);
 const clean=t.replace(/(?:全體|會員全部)([0-9零〇一二兩三四五六七八九十百千]+)(?:人|位|名)?到([0-9零〇一二兩三四五六七八九十百千]+)(?:人|位|名)?(?=[,;、。!?]|$)/g,'全體$1人,實到$2人').replace(/會員全部(?=[0-9零〇一二兩三四五六七八九十百千])/g,'全體').replace(/([0-9零〇一二兩三四五六七八九十百千]+)(?:個|位|名|人)點頭(?=修章|改章程|變更章程|[,;、。!?]|$)/g,'同意$1票').replace(/^(?:我說錯了|我講錯了|更正一下)[,、;。]/,'更正,').replace(/(?:不是|並非|不問)(?:要問)?(?:合作社|一般未登記的協會|會員代表(?:會議|大會|制))(?=[,;、。!?]|而是|$)/g,'');
 const colloquialRegistered=/(?:^|[,;。]|我們是|我們)(?:法院|地院)(?:那邊)?(?:有|已(?:經)?)(?:辦妥|完成)?(?:法人)?登記(?:的)?那種(?:啦|喔|啊)?(?=[,;。!?]|$)/.test(clean);
 const explicitCourtContrast=/(?:不是|並非)(?:只有|僅有)(?:在|向)?(?:屏東)?(?:縣府|縣政府|主管機關)立案[,;、。](?:而)?是(?:確實)?(?:有|已(?:經)?)(?:完成|辦妥)?(?:法院|地院)(?:法人)?登記(?=[,;、。!?]|$)/.test(clean);
 const follow=!/^(?:換(?:新|個|一個)?題|另問|新案|別案)/.test(clean)&&!/(?:是|為|改問)(?:另一場|另一個協會|別場|別案|別的協會)|(?:並非|不是)(?:同一場|同一協會|同一個協會|同一案)/.test(clean)&&prior?.kind==='association-charter-tally-order'&&/^(?:再更正|更正|只更正|其實|補充|還是|同一|同樣)/.test(clean);
 const mentionMix=/混算|補票|補簽|(?:事後|會後).{0,8}(?:補|簽)/.test(clean);
 if(noGroup.test(clean)||/視訊|線上大會|同一人.{0,6}代理|移開分母|清點|離場|離席|重開|作廢/.test(clean)||/書面.{0,7}同意/.test(clean.replace(/(?:沒有|並未|未)(?:改採|採用|採|走)(?:全體(?:社員|會員)?的?)?書面同意/g,''))||mentionMix&&!follow)return null;
 const carriedProxyVoteOnly=follow&&prior.proxied===true&&/不是[0-9零〇一二兩三四五六七八九十百千]+票[,、;]?(?:而)?是[0-9零〇一二兩三四五六七八九十百千]+票/.test(clean)&&!/(?:出席|委託|代理)(?:改成|改為|變成|從)|有人沒來|有人離開/.test(clean);
 const carry=follow&&(carriedProxyVoteOnly||/其餘|其他|照舊|不變|不改(?:法人身分|出席|總人數)|相同|同一|同樣|同一組數字|還差幾票/.test(clean));
 const explicitShortAmend=/改章(?!程)/.test(clean)&&/(?:普通|一般)協會|會員大會/.test(clean)&&/(?:委託|代理)/.test(clean)&&/票|贊成|同意/.test(clean);
 if(!((editable.test(clean)||explicitShortAmend)&&(/協會|社會團體|社團法人|縣府立案|縣政府立案|僅主管機關立案/.test(clean)||explicitCourtContrast||colloquialRegistered||/(?:我們|本會)是完成法院(?:法人)?登記/.test(clean))||follow&&/法院|法人登記|立案|票|出席/.test(clean))||/不是(?:要)?(?:修章|改章程)|不想修章/.test(clean))return null;
 let proof=clean.replace(/(?:不是|並非|沒有|尚未|還沒|未)(?:是|已(?:經)?|已向|曾經)?(?:向|在)?(?:辦妥|辦(?:理)?|完成)?(?:法院(?:法人)?登記|社團法人登記|法人登記)(?:的社團法人)?/g,'');
 proof=proof.replace(/(?:不確定|沒有說|沒說|未說|不知道|不清楚)(?:是否|有無|是否有|有沒有)?(?:辦理?|已(?:經)?|向|有){0,4}(?:法院(?:的)?(?:法人)?登記|法人登記|登記法人)/g,'').replace(/(?:不是|並非|沒有|並未|尚未|還沒)(?:已(?:經)?|有|辦理|完成|向){0,4}法院(?:已(?:經)?)?(?:法人)?登記(?:的)?(?:社團)?法人/g,'');
 const represent=/會員代表(?:大會|制|會議)|採代表制/.test(clean);
 // Do not promote filing a court application to a completed registration. Explicitly
 // completed relative clauses, including after a rejected 'only filed' premise, are evidence.
 const pendingCourt=/(?:法院|地院)(?:目前|現在|這邊|那邊)?(?:只|僅)(?:收件|受理)|還在審|(?:還沒|還未|尚未)完成(?:法院|法人)登記/.test(clean);
 const completedCourt=/社團法人(?:已經?|確已)(?:向|在)(?:法院|地院)登記(?=[,:;、。!?]|$)|(?:法院|地院)的?(?:社團)?法人登記(?:早就|已經|已|確實已)完成|(?:已|已經)(?:到|去|向|在)(?:法院|地院)(?:辦妥|完成)?登記(?:成|為)(?:社團)?法人|(?:已|已經|早就|同樣|確實)完成(?:法院|地院)登記(?:的協會|[,:;、。!?]|$)/.test(proof);
 const spokenRegistered=/(?:有|已(?:經)?|早就|確實有)(?:到|去|向|在)(?:法院|地院)(?:那邊)?登記(?:過|了)?(?=[,;、。!?]|$|的(?:那種)?(?:社團)?法人(?:協會|社團))|(?:法院|地院)(?:那邊)?登記過的(?:協會|社團)/.test(proof.replace(/(?:沒有|沒|尚未|還沒|未曾|不是|並非)(?:去|到|向|在)?(?:法院|地院)(?:那邊)?登記(?:過|了)?/g,''));
 const statedCourt=explicitCourtContrast||colloquialRegistered||/(?:^|[,(;、。]|(?:我們|本會)是)(?:已|已經|確實|有|完成)(?:去|到|向|在)?法院(?:完成)?(?:法人)?登記(?=[),;、。!?]|$)/.test(proof)||corp.test(proof)||completedCourt||spokenRegistered||/(?:有|已經?|確實有)做(?:法院|地院)(?:社團)?法人登記/.test(proof.replace(/(?:沒有|沒|尚未|還沒|未曾|並未|不是|並非)(?:有|已(?:經)?)?做(?:法院|地院)(?:社團)?法人登記/g,''));
 const knownFiled=/(?:只有|只(?:在|向)?|僅(?:在|向)?)(?:屏東縣政府|屏東縣府|縣府|主管機關)(?:核准)?立案|(?:縣府|主管機關)(?:早已|已經|已)(?:核准)?立案/.test(clean.replace(/(?:不是|並非)(?:只有|只(?:在|向)?|僅(?:在|向)?)(?:屏東縣政府|屏東縣府|縣府|主管機關)(?:核准)?立案/g,''));
 const courtPositive=!pendingCourt&&statedCourt;
 const oralNoCourt=/(?:沒有|還沒|沒|未曾)(?:去|到|向)(?:法院|地院)(?:辦過?|完成)?(?:法人)?登記/.test(clean);
 const state=suffix?.[1]||(unknown.test(clean)?'unknown':courtPositive?(represent?'rep':'member'):pendingCourt&&knownFiled?'filed':pendingCourt?'unknown':(filed.test(clean)||oralNoCourt)?'filed':carry?prior.state:'unknown');
 const voteSource=carriedProxyVoteOnly?clean.replace(new RegExp('不是'+ni+'票[,;、]?(?:而)?是'+ni+'票'),(_,old,v)=>'贊成'+v+'票'):clean;
 const votesText=voteSource.replace(new RegExp('(?:贊成|同意)(?:票)?從'+ni+'票(?:更正為|改為|改成)'+ni+'票','g'),(_,old,v)=>'贊成'+v+'票');
 if(represent&&state==='member'&&!suffix)return null;
 // Compact spoken form: 100 members, 60 came. Treat the roster and
 // attendance as role-bound values, never let '100人到60人' count 100 arrivals.
 const pairTotal='(?:全體(?:正式會員|合格會員|有表決權的?會員|有權(?:出席)?(?:會員)?|會員|社員)?|(?:在籍|合格|正式)會員|會員(?:總數|共有|有)?|社員(?:總數|共有|有)?|應到|總共)';
 const pairJoin='[,、;]?(?:(?:其中|實際|只有|只|當天|現場|本人|實到|親自){0,3})(?:到場(?:有)?|出席(?:有)?|實到|到了?|來了?|親到|有)';
 const suffixMark='(?=[,;、。!?]|$|另有|另外|其中|親自|到場|到(?:了)?|出席|來(?:了)?|同意|贊成)';
 const pairMatch=clean.match(new RegExp(pairTotal+'[:是為共]?'+ni+hu+'?'+pairJoin+ni+hu+'?'+suffixMark));
 const spokenRosterPair=clean.match(new RegExp(ni+hu+'(?:中|裡|當中)(?:只)?(?:有)?來(?:了)?'+ni+hu+'(?=[,;、。!?]|$)'));
 const rosterPair=pairMatch||spokenRosterPair;
 const compactTotal=rosterPair?counts(rosterPair[1],[ni]):null;
 const compactPersonal=rosterPair?counts(rosterPair[2],[ni]):null;
 const total=compactTotal??counts(clean,[
 '(?:會員(?:代表)?大會|全體(?:會員|社員)?)(?:的)?(?:具|有)(?:出席|表決)?資格(?:總數|共|有|為)?'+ni+hu+'(?=[,;、。!?]|$)',
 '(?:總(?:共|數)|全數|全部)(?:有|是|為)?'+ni+hu+'?(?=[,;、。!?]|$)',
 '(?:^|[:,;、。!?]|協會)(?:在籍(?:會員)?|全體有權(?:會員|出席會員)?|會員(?:只有|共有|總共))'+ni+hu+'(?=[,;、。!?]|$)',
 '(?:^|[:,;、。!?])(?:人有|人數有|總人數有)'+ni+hu+'(?=[,;、。!?]|$)',
 '(?:全體(?:有表決權)?(?:會員|社員)?|會員(?:總數|總共|共有|共|有|一共)?|社員(?:總數|總共|共有|共|有|一共)?|總共|一共|共計)[:是為有]?'+ni+hu+'(?=[,;、。!?]|$|過半|有|只有|只來|只到|其中|出席|到場|來|到)',
 '(?:^|[:,;、。!?]|協會|社團法人|同樣)(?:都|一共有|共有|總共)?'+ni+hu+'(?=(?:過半(?:出席|到)|有'+ni.replace('(','(?:')+'(?:位|人|名|個)?(?:出席|到|來)))',
 '(?:^|[:,;、。!?]|協會|社團法人|同樣)'+ni+hu+'(?=[,;、。!?]'+ni.replace('(','(?:')+'(?:位|人|名|個)?(?:出席|到|來))',
 '(?:全體(?:有資格|合資格|有表決權)?(?:會員|社員)?|全數|總數|應出席(?:會員|社員)?(?:總數|共)?|會員(?:總數|共|有|一共)?|社員(?:總數|共|有|一共)?|共有|共計|共)[:是為有]?'+ni+hu+'?(?=[,;、。!?]|$|會員|社員|合資格|合格|合法|應到|應出席|有資格)',
 ni+hu+'(?:有資格|合資格|合格|有表決權)?(?:會員|社員)(?=[,;、。!?中裡內]|$|只|有|出席)',ni+hu+'(?:應到|應出席|合資格(?=[,;、。!?]|$)|有表決權(?=[,;、。!?]|$))','(?:[。:,;])'+ni+hu+'(?=[,;、。!?]'+ni.replace('(','(?:')+'(?:人|名|位)?(?:出席|來|到))', '(?:應到|合格(?:會員)?)(?:有|共)?'+ni+hu+'?(?=[,;、。!?]|$)', ni+hu+'(?:有資格|可(?:以)?出席)(?=[,;、。!?]|$)', '點名'+ni+hu+'(?:可以|有資格)出席', '(?:有資格的|正式會員共|並有(?:全體)?|全體有資格的)'+ni+hu+'(?:正式)?(?:會員)?(?=[,;、。!?]|$)'])??(carry?prior.total:null);
 // Spoken compact form has two distinct roles: total immediately before the
 // verb and people actually present after it. Do not treat the first as present.
 const compactRoster='(?:全體(?:有表決權)?(?:會員|社員)?|會員(?:總數|共有|有)|社員(?:總數|共有|有)|總共|一共|共計)';
 const compactFrame=compactRoster+'[:是為有]?'+ni.replace('(','(?:')+hu+'[,、;]?(?:實際|實到|只有|只|真正|到場的){0,3}(?:來了?|到(?:了)?|實到|出席(?:有)?|到場(?:有)?)';
 const compactAttendance=counts(clean,[compactFrame+ni+hu+'(?=[,;、。!?]|$|其中|同意|贊成)']);
 const spokenPersonal=counts(clean,['(?:本人|現場|實到|真正有到|來了?|親到)(?:有|共|是)?'+ni+hu+'?(?=另(?:有|外)|[,;、。!?])',ni+hu+'(?:親到|親自(?:出席|到場)|本人到場|到場)(?=另(?:有|外)|[,;、。!?])']);
 const referencedProxy=follow&&prior.proxyMentioned===true&&new RegExp('(?:這|該)'+ni+'(?:份|張)').test(clean);
 const personal=compactPersonal??spokenPersonal??compactAttendance??counts(clean,[
 '(?:只來|只到|出席(?:現在)?(?:為|改為|改成)|實到(?:目前)?|出席|到場|來了|參與的有)'+ni+hu+'?(?=[,;、。!?]|$|當中|其中|有|同意)',
 ni+hu+'?(?:合法|有效|親自|在場|確實){0,4}(?:出席|到場|實到|到(?:了)?|來了?|在場)(?=[,;、。!?0-9零〇一二兩三四五六七八九十]|$|參加)',
 '(?:合法出席|出席|到場|實到|在場|到了?|來了?|現場|進來)(?:有|共|是|為)?'+ni+hu+'?(?=[,;、。!?]|$|合法|出席|在場|同意|贊成)'])??(carry?(referencedProxy?(prior.personal??prior.attended):prior.attended):null);
 const confirmedReferenced=referencedProxy&&new RegExp('(?:這|該)'+ni+'(?:份|張)(?:都|全都|全數|皆|均)有效').test(clean)&&/(?:不同會員各|每人各|各人各)(?:一|1)份/.test(clean)&&/(?:本人|親自出席)[^,;。!?]{0,12}不變/.test(clean);
 const proxyAsked=(/(?:書面)?委託|代理/.test(clean)||referencedProxy)&&!/(?:沒有|並無|沒有任何|未有|不計|不算)(?:任何|有效|書面)?(?:委託|代理)(?=[,;、。!?]|$)/.test(clean);
 const proxyCount=counts(clean,[...(confirmedReferenced?['(?:這|該)'+ni+'(?:份|張)(?:都|全都|全數|皆|均)有效']:[]),ni+'(?:份|張)(?:已(?:經)?核實|已審查|已審核|已確認)(?:是|皆|均|合格|有效){1,3}(?:書面)?(?:委託|代理)',ni+'(?:份|張)有效(?:的)?(?:書面)?(?:委託|代理)',ni+'(?:份|張)(?:書面)(?:有效)?(?:的)?(?:委託|代理)(?=都有效|已確認有效)',ni+'(?:筆|份|張)(?:經確認|俱|都)有效(?:書面)?(?:委託|代理)']);
 const oneRecipient=confirmedReferenced||/(?:分給|分由)[0-9零〇一二兩三四五六七八九十百千]+(?:名|位|個)不同|(?:各|分別|都)(?:自)?(?:給|交|分給|由|委託)(?:[0-9零〇一二兩三四五六七八九十百千]+(?:名|位|個))?(?:不同|各不同)|(?:不同[^,;。]{0,12})(?:各(?:受託|拿)|一人)(?:都)?(?:一份|1份)|(?:一人|每人)(?:各)?(?:只|僅)?(?:受託|拿)(?:一份|1份)/.test(clean);
 const proxyDispute=/未核|還沒核|沒核|無效|不確定[^,;、。!?]{0,12}(?:有效|代理)|不知道[^,;、。!?]{0,12}(?:有效|代理)|超額|口頭|空白|重複|代理人.{0,8}(?:不是|不具)|委託人.{0,9}(?:親自|本人)(?:也)?(?:到|來)/.test(clean.replace(/(?:沒有|並無|未有|確定不)(?:任何)?重複/g,''));
 const includedOnly=clean.replace(/(?:不|未|沒|沒有)(?:已經)?(?:包)?含.{0,12}(?:代理|委託)/g,'');
 const includesProxy=/已(?:經)?包含.{0,8}(?:代理|委託)|(?:代理|委託).{0,6}已(?:計|算)(?:在|入)|(?:已|已經|本來)?含.{0,16}(?:代理|委託)/.test(includedOnly);
 const statedSeparateProxy=new RegExp('(?:親到|本人到場|親自(?:出席|到場)|實到)'+ni+hu+'?[,、;。](?:已確認|已確定|確定)'+ni+'(?:份|張)有效(?:書面)?(?:委託|代理)').test(clean);
 const additionalProxy=proxyAsked&&!proxyDispute&&!includesProxy&&proxyCount!==null&&oneRecipient&&(/(?:另外|另有|再加|還有|加上|另外還有|有效(?:書面)?委託(?:分給|各給|都給))/.test(clean)||statedSeparateProxy||confirmedReferenced);
 const alreadyValidTotal=includesProxy&&/(?:有效出席|合法出席|合計出席|總出席|出席[0-9零〇一二兩三四五六七八九十百千]+(?:人|位|名)[(（])/.test(clean)&&!proxyDispute;
 const attended=personal===null?null:additionalProxy?personal+proxyCount:personal;
 const yes=counts(votesText,[
 ni+hu+'(?:都|各)?(?:投)?(?:贊成|同意)(?=[,;、。!?]|$)', ni+'(?:張|票)(?:贊成|同意)票',
 ...(follow?['(?:贊成票|同意票)(?:數)?(?:更正|改成|改為|改|是|為)'+ni+'(?:張|票)?(?=[,;、。!?]|$)']:[]),
 '(?:改章程|修章|變更章程)(?:有|是)'+ni+hu+'(?:點頭|說好)(?=[,;、。!?]|$)',
 ni+hu+'點頭(?:想|要)?(?:改章程|修章|變更章程)',
 ni+'(?:位|名|人)(?:都|全數|全部)(?:同意|贊成)',
 '(?:同意|贊成)'+ni+'票',
 '(?:拿到|拿|有投|投贊成的剛好|投贊成的|贊成(?:票|的)?(?:剛好|有|是)?|同意(?:票|的)?(?:剛好|有|是)?)'+ni+'(?:張|票|位|名|人)?(?=[,;、。!?]|$|票|贊成|同意|章程|修章)',
 ni+'(?:票|張|位|名|人)?(?:有效|投|表決)?(?:贊成|同意)',
 ni+'票(?=[,;、。!?]|$|要不要|還差|修章)'])??(/(?:到的|出席的|到場的|這些人|來的人|到的人)(?:全數|全部|都|通通)(?:同意|投好|贊成|投贊成)/.test(clean)?attended:carry?prior.yes:null);
 if(attended===null||yes===null)return null;
 const bad=attended<0||yes<0||yes>attended||total!==null&&(total<1||attended>total);
 const context={kind:'association-charter-tally-order',state,total,attended,yes,proxyMentioned:proxyAsked,proxied:additionalProxy||carriedProxyVoteOnly,personal:additionalProxy?personal:carriedProxyVoteOnly?prior.personal:null,proxyCount:additionalProxy?proxyCount:carriedProxyVoteOnly?prior.proxyCount:null};
 const make=(summary,steps,refs,extras={})=>({direct:true,guarded:true,questionState:{focus:'cross-association-charter-tally-order'},category:'協會｜修章出席及同意票',title:'出席和同意票要分開算',summary,steps,refs,associationCharterTallyContext:context,...extras});
 const confirmedRecess=/(?:先|宣布|宣告)(?:暫時)?休會|暫停同一場.{0,8}(?:再開|接著|繼續)|同場.{0,8}(?:再開|接著|繼續)|同一場.{0,8}(?:接著|繼續|再開)/.test(clean)&&!/(?:實際|已經|正式|確實)(?:已|經)?(?:閉會|散會)/.test(clean);
 const confirmedClosed=/(?:昨天|昨晚|今天|當天|已經|確實|正式|實際).{0,8}(?:閉會|散會)/.test(clean)&&!/(?:還沒|尚未|沒有|不是|並未|沒)(?:已經|真的|正式|實際|宣布)?(?:閉會|散會)|(?:宣告|宣布|只是|先)休會|同一場.{0,8}(?:接著|繼續)/.test(clean);
 if(proxyAsked&&!additionalProxy&&!alreadyValidTotal&&personal!==null&&(follow||/協會|社團法人|主管機關立案/.test(clean))){
  return make('目前只能先確認 '+personal+' 人親自出席，這不是含有效委託的出席總數。'+(total!==null&&personal>total/2?'單看本人出席已過全體 '+total+' 人的半數；但還不能確定修章所需票數。':'還不能確定最後的成會或修章門檻。')+' 請先確認有幾份已審核合格、且由不同合格在場會員各代理一人的書面委託。'+(confirmedClosed?' 大會紀錄依你提供的實際閉會日起算，30日內送主管機關，未確定通過的章程不得當成已修正送。':confirmedRecess?' 同一場若只是休會，尚未實際閉會，大會紀錄的30日還沒起算。':''),[['先分開登記本人和代理','依人民團體法第42條，一人最多代理一人；不把沒核對的張數、重複出席或口頭委託加入。確認有效總數後，再依法判斷修章門檻。']],[l('人民團體法第42條：代理出席','D0050091',42),pl,...(confirmedClosed||confirmedRecess?[mi]:[])]);
 }
 if(bad||additionalProxy&&proxyCount>personal)return make('這組數字不相容：同意票不能多於出席，出席不能多於全體有表決權的人數。請核對原始紀錄再判。',[],[pl,ci]);
 if(state==='rep')return make('社團法人採會員代表制，不能拿全體社員的數字直接換算成代表票；先向原主管機關及原登記法院核對適用門檻。',[],[ci,reps]);
 const quorum=total===null?null:Math.floor(total/2)+1;
 const good=quorum===null?null:attended>=quorum;
 const fNeed=Math.ceil(attended*2/3),cNeed=Math.ceil(attended*3/4),otherNeeds=state==='member'?cNeed:fNeed;
 let summary=good===null?'尚缺全體有權會員或社員人數，不能確認成會。':'全體 '+total+' 人，至少 '+quorum+' 人出席；'+(context.proxied?context.personal+' 人親自出席＋'+context.proxyCount+' 份有效代理，共 '+attended+' 人，':'實到 '+attended+' 人，')+(good?'出席已達門檻。':'未達成會門檻，不能決議。');
 if(good===false&&!represent)return make(summary+' 即使到場的人全數同意，也不能算修章通過；先按規定另行召集，會議與出席情況照實留存。',[],[state==='member'?ci:pl,mi]);
 const figs='以 '+attended+' 人合法出席試算，僅立案至少 '+fNeed+' 票；法院登記且採全體社員大會至少 '+cNeed+' 票。本案有 '+yes+' 票。';
 if(state==='unknown'){
  const choices=[['只有主管機關立案','filed'],['已登記，採全體會員大會','member'],['已登記，採會員代表大會','rep']].map(([label,key])=>({label,question:t+';已確認這一場修章身分:'+key}));
  return make(summary+' '+figs+(confirmedClosed?' 已正式閉會，大會紀錄應自實際閉會後30日內報主管機關；在確認章程實際有效通過前，不把章程當成已修正送件。':''),[['先核對是哪種組織','達到出席門檻不等於修章通過。只要確認法院登記身分及是否採代表制；若全體人數不明，再補全體有表決權人數，不用傳名冊。']],[pl,ci,filing,...(confirmedClosed?[mi]:[])],{choiceHeading:'法院法人登記及開會方式是哪一種？',choices});
 }
 const confirmed=yes>=otherNeeds;
 summary+=' '+(state==='member'?'法院法人採全體社員大會':'僅主管機關立案')+'：'+attended+' 人出席至少 '+otherNeeds+' 票同意；'+yes+' 票'+(confirmed?'達同意票門檻。':'未達本次修章門檻。')+(yes<otherNeeds?'還差 '+(otherNeeds-yes)+' 票。':'')+(mentionMix?' 不可把會後簽名加回本次會議票數。':'');
 return make(summary,[
 ['核對兩道門檻與有效票',state==='member'?'民法第53條：全體過半出席、出席者四分之三以上同意；全體三分之二有效書面同意是另一路，不加進會中票數。':'人民團體法第27條：全體過半出席、出席者三分之二以上同意。這裡只按你提供的有效出席和票數試算，還要確認合法召集、資格及實際紀錄。'],
 ['大會紀錄與章程異動送件分開','實際閉會後30日內報大會紀錄，未成會或未通過照實記；'+(confirmed?'合法修章後另於30日內向原立案主管機關核備。':'本次未達同意票門檻，不要把章程當成已修正送核備。')+(state==='member'?'受設立許可者另依民法第53條核對主管機關許可，之後再向原登記法院辦變更；未通過不得當成已通過辦登記。':'只有主管機關立案，無法院法人登記，不需向法院辦法人章程變更登記。')]
 ],[state==='member'?ci:pl,filing,mi]);
}
function twoAgendaProxy(t){
 if(!/(?:普通|一般)協會/.test(t)||!filed.test(t)||unknown.test(t)||/合作社|公會|商業會|會員代表(?:制|大會)|分開出席|(?:事後|會後).{0,8}(?:補|簽)|不相同|改變出席|重新點名|除名|解散|罷免|出售|財產處分/.test(t))return null;
 if(/(?:不是|並非|沒說|不問|沒有|未|尚未)(?:在|要|算|提|正式){0,2}(?:修章|章程修正|日常活動案|普通議案|一般議案)|(?:普通議案|修章案).{0,6}(?:第一次|第二次|另一場)/.test(t))return null;
 const q=t.replace(/(?:法院|法人)登記/g,'登記');
 if(!/(?:另(?:有|加)?|另外|加上|再加)[^,;、。!?]{0,12}(?:書面)?(?:委託|代理)/.test(q))return null;
 const roster=counts(q,['(?:全體(?:有權(?:會員)?|正式會員|會員)?|會員(?:總數|共有|有)|正式會員)[:是為共]?'+ni+hu, ni+hu+'(?:正式|有權(?:出席)?)會員']);
 const personal=counts(q,['(?:親自(?:出席|到場)|本人(?:出席|到場)?|到會(?:有)?|實到)'+ni+hu,ni+hu+'(?:親自(?:到場|出席)|本人到場)']);
 const proxy=counts(q,['(?:另(?:有|加)?|另外|加上|再加)'+ni+'(?:份|張)(?:經核實|已核實|已確認)?(?:有效)?(?:書面)?(?:委託|代理)']);
 const each=/各給不同(?:合格)?(?:在場)?會員|不同(?:合格)?(?:在場)?會員各(?:拿|受託)(?:一|1)份/.test(q);
 const verified=each&&/(?:有效書面|書面.+已(?:核實|確認)有效|已核實有效)/.test(q)&&!/(?:尚未|還沒|未經)(?:核實|核對|確認)|重複|無效|不確定/.test(q);
 const normal=counts(q,['(?:日常活動案|一般活動(?:議)?案|普通(?:議|提)案|一般(?:議|提)案)(?:只有|共有|有|是|獲|得到)?'+ni+'票']);
 const special=counts(q,['(?:修章(?:案)?|章程修正案|改章程(?:案)?)(?:只有|共有|有|是|獲|得到)?'+ni+'票']);
 if(![roster,personal,proxy,normal,special].every(Number.isInteger)||personal<1||proxy<1||proxy>personal||personal+proxy>roster||Math.max(normal,special)>personal+proxy)return null;
 const min=Math.floor(roster/2)+1,valid=personal+proxy;
 const decide=(n,v)=>n>=min&&v?'達票數門檻':'未達可通過的門檻';
 const line=n=>{const ord=Math.floor(n/2)+1,am=Math.ceil(n*2/3);
  return n+' 人出席（成會需 '+min+' 人）：一般議案以出席過半計需 '+ord+' 票，'+normal+' 票'+decide(n,normal>=ord)+'；修章需 '+am+' 票，'+special+' 票'+decide(n,special>=am)+'。';};
 const closed=/(?:實際|正式|已經?|昨天|昨晚).{0,8}(?:閉會|散會|實閉)/.test(q)&&!/(?:未|沒|尚未|不是)(?:正式|實際)?閉會|休會/.test(q);
 const note='大會紀錄自實際閉會後30日內報原主管機關；按實際結果記兩案，不用其中一案的票補另一案。只有依法通過的章程異動才另於30日內報核備。';
 const plausible=Math.max(normal,special)<=personal;
 return {direct:true,guarded:true,category:'一般協會｜同場普通議案及修章',title:'兩案共用有效出席，分開算同意票',
  summary:verified?'已核有效代理：本人 '+personal+' 人，加 '+proxy+' 份有效委託。'+line(valid):'先確認這 '+proxy+' 份委託是否都由不同合格、在場的會員各代理一人，並且未重複計入本人出席。若全數有效，'+line(valid)+(plausible?'若全部不能計入，'+line(personal):'在未核定有效出席前，不能直接判通過。'),
  steps:[['出席以兩案各自表決時的有效人數為準','上述按同一出席分母試算。如出席有變動，分別以實際有效出席重算。普通議案按過半數時的算法；若依法以較多數決並有不同選項，仍看實際表決規則。'],['閉會紀錄與章程核備分開', (closed?'這次已實際閉會，':'')+note]],
  refs:[pl,l('人民團體法第42條：書面委託與每人代理上限','D0050091',42),filing,mi],questionState:{focus:'compound'}};
}
function ordinaryAgenda(input,prior){
 const t=String(input??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
 const selection=t.match(/^櫃檯確認普通或修章:(ordinary|charter)$/)?.[1];
 if(!t||t.length>390||(selection&&prior?.kind!=='ordinary-vs-charter'))return null;
 const mixed=twoAgendaProxy(t);if(mixed)return mixed;
 const amt='([0-9零〇一二兩三四五六七八九十百千]{1,7})';
 const np='(?:位|名|個(?:人)?|人)';
 const ordinary=/(?:普通|一般|例行|常規)(?:提|議|表決)?案|(?:普通|一般|例行)活動(?:議案|提案|案|有過|能過|是否通過)|例行活動.{0,8}(?:時間|幾點|時段)|(?:普通|一般)(?:的)?(?:大會)?提案/;
 const chart=/(?:正式|實質)?(?:修章|改章程|變更章程|章程變更|章程修改|修改章程|章程修正|修正章程)/;
 const shared=/(?:兩案|兩項|兩個案|分別|各|都|同樣|同票)(?:各|都|是|有|只有|皆|同意|贊成){0,5}([0-9零〇一二兩三四五六七八九十百千]{1,7})(?:票|人同意)/;
 const questionUnclear=!selection&&/(?:不確定|不知道|還不清楚|還沒告訴|沒分清|還沒分).{0,18}(?:普通|一般|修章|章程)|普通(?:議|提)?案(?:還是|或)章程變更/.test(t);
 const explicitlyReset=resetAssociation(t)!==t;
 const redact=resetAssociation(t).replace(/(?:不是|並非|不問|不涉及|不把)(?:要|在|真的|做)?(?:改章程|章程修正|修正章程|章程門檻)(?=[,;、。!?]|而|只|$)/g,'').replace(/(?:不是|並非|不問|不涉及)(?:要|正式)?(?:解散|修章|處分會產)(?:或|及|跟|和)(?:解散|修章|處分會產)(?=[,;、。!?]|$)/g,'').replace(/(?:不是|並非|不問|不涉及|不要算成)(?:要|在|真的|正式)?(?:修章|修改章程|章程變更|處分(?:會產|財產)|會產處分|財產處分|賣會館|解散|罷免|除名)(?=[,;、。!?]|也|而|或|$)/g,'')
   .replace(/(?:不是|並非|不問)(?:法院法人|法院社團法人|合作社|職業公會|商業會|公會)(?=[,;、。!?]|而|$)/g,'');
 const knownFiled=selection?prior.filed:(filed.test(redact)||/(?:就|只由|只辦|只有)縣府立案/.test(redact))&&!unknown.test(redact)&&!/已向法院登記|法院已登記/.test(redact);
 const simultaneous=!selection&&!questionUnclear&&ordinary.test(redact)&&chart.test(redact)&&/(?:同一場|同一次|同一天|另外一案|另一案|另案|兩案|兩件|兩項)/.test(redact)&&!/(?:不是|並非)(?:真的)?普通(?:提|議)?案/.test(redact);
 const follow=!selection&&prior?.kind==='ordinary-vs-charter'&&/^(?:更正|更新|只改)[,;、。]?/.test(redact)&&/普通(?:活動)?(?:議|提)?案/.test(redact)&&!/換題|新題|合作社|公會|理事會|監事會|解散|除名|法院/.test(redact);
 const confirmedOrdinary=selection==='ordinary'||follow||!selection&&ordinary.test(redact)&&!chart.test(redact);
 if(!selection){
  if(!confirmedOrdinary&&!simultaneous&&!questionUnclear)return null;
  if(!follow&&(!/(?:一般協會|普通協會|一般社會團體)/.test(redact)&&!knownFiled||!/會員大會|大會|應(?:出席|到)/.test(redact)&&!explicitlyReset))return null;
  if(/合作社|信合社|公會|工會|商業會|財團法人|農會|漁會|管委會|代理|委託|理事會|監事會|助款|清算|變更會址|會費|處分會產|賣會館|罷免|除名|解散|聲請撤銷/.test(redact))return null;
 }
 let total,att,yes,otherYes;
 if(selection){({total,att,yes}=prior);}
 else if(follow){
  ({total,att}=prior);yes=counts(redact,['(?:改成|改為|變成|同意只剩)'+amt+np+'(?:同意|贊成)','(?:改成|改為|變成|同意只剩)'+amt+'票','(?:同意|贊成)'+amt+'票']);
  if(/出席(?:是|改為|改成)?[0-9零〇一二兩三四五六七八九十百千]+(?:人|位|個)/.test(redact)){const v=counts(redact,['出席(?:是|仍是|還是|改為|改成)'+amt+np]);if(v!==null)att=v;}
 }
 else{
  const q=redact;
  total=counts(q,['(?:全體|應(?:出席|到)|總共有|總數(?:為|是)?|全部)'+amt+np,amt+np+'(?:應(?:出席|到)|要來|有資格的會員|合法應出席會員|正式會員)', '(?:會員大會有)'+amt+np+'(?:應出席|有表決權)',amt+np+'(?:中|會員(?=[,;、。!?]|有|$))','(?:會員總額|會員共有|會員數|會員總數)'+amt+np,...(explicitlyReset?['(?:[,;、。!?]|^)會員'+amt+'(?=[,;、。!?])']:[])]);
  att=counts(q,['(?:有效出席|實際出席|實際到場|實到|到場|出席有|真正到場|到)'+amt+np,amt+np+'(?:有效出席|有效到場|有效到|正式到場|親自出席|到場|有到|來了?|實到|出席(?=[,;、。!?]|$))',...(explicitlyReset?['(?:[,;、。!?]|^)出席'+amt+'(?=[,;、。!?])']:[])]);
  const ordinaryPart=simultaneous?(q.split(/同一場另外一案|另外一案|另案|另一案/)[0]):q;
  const voted=s=>counts(s,[amt+'票(?:是)?(?:同意|贊成|贊同|支持)',amt+np+'(?:同意|贊成|點頭|說好)', '(?:同意|贊成|點頭)(?:有|共|是)?'+amt+'票',...(explicitlyReset?['(?:[,;、。!?]|^)贊成'+amt+'(?=[,;、。!?])']:[])]);
  yes=voted(ordinaryPart);
  if(simultaneous&&shared.test(q)){yes=counts(q,[shared.source]);otherYes=yes;}
  else if(simultaneous){const v=q.match(/(?:同一場另外一案|另外一案|另一案)(.*)$/);otherYes=v&&(voted(v[1])??counts(v[1],['(?:另案|此案|該案)(?:也)?(?:只有|是|有)'+amt+'票(?=[,;、。!?]|$)']));}
 }
 if(!Number.isInteger(total)||!Number.isInteger(att)||!Number.isInteger(yes)||total<1||att<=0||att>total||yes<0||yes>att)return null;
 if(simultaneous&&(!Number.isInteger(otherYes)||otherYes<0||otherYes>att))return null;
 const need=Math.floor(total/2)+1, ordinaryNeed=Math.floor(att/2)+1, charterNeed=Math.ceil(att*2/3), corpNeed=Math.ceil(att*3/4);
 const status=att>=need?'達成會門檻。':'沒有成會，不能作成本案決議。';
 const qLine='應出席 '+total+' 人，至少 '+need+' 人才成會；有效出席 '+att+' 人，'+status;
 const ordin='普通議案若以出席過半數計，至少 '+ordinaryNeed+' 票；'+yes+' 票'+(yes>=ordinaryNeed?'達標。':'不夠。');
 const charterLine=(num)=>'僅主管機關立案的修章案至少 '+charterNeed+' 票；'+num+' 票'+(num>=charterNeed?'達標。':'未通過，還差 '+(charterNeed-num)+' 票。');
 const choice=questionUnclear&&att>=need;
 let summary=qLine;
 if(att>=need){
  if(choice)summary+=' 目前有 '+yes+' 票；普通議案與正式修章的門檻不同，先確認這是哪一種案。';
  else if(simultaneous)summary+=' '+ordin+(knownFiled?' '+charterLine(otherYes):' 另案修章為 '+otherYes+' 票。僅立案需 '+charterNeed+' 票；法院登記若採全體社員大會需 '+corpNeed+' 票。這是兩種試算；若要判定修章結果，請確認法院登記及是否採會員代表大會。');
  else if(selection==='charter')summary+=knownFiled?' '+charterLine(yes):' '+yes+' 票。僅立案的協會需要 '+charterNeed+' 票；已在法院登記並用其全體社員大會修章的，需要 '+corpNeed+' 票。若要判定結果，還須確認法人登記和是否採代表大會。';
  else summary+=' '+ordin;
 }
 const steps=[['先算出席，再分別核對議案票數','這是依題述的有效人數計算。若採較多數的其他合法表決方式，或另有適用法規、有效章程規定，須按實際程序核對。' + (simultaneous?' 普通案與修章各記自己的結果，不用其中一案的票補另一案。':'')],
 ['會議紀錄照實寫','記清各案實際決議。沒有成會、沒表決或票數不足，都不能寫成已通過；大會會議紀錄依規定自閉會後三十日內報主管機關備查。']];
 return {direct:true,guarded:true,category:'一般協會｜會員大會普通案與修章',title:'分開計算成會與各議案的票數',summary,steps,refs:[l('人民團體法第27條：出席與普通、重大決議','D0050091',27),...((selection==='charter'||simultaneous)&&!knownFiled?[ci]:[]),mi],ordinaryAgendaContext:{kind:'ordinary-vs-charter',total,att,yes,filed:knownFiled},
  ...(choice?{choiceHeading:'這次表決的是哪種議案？',choices:[{label:'普通議案',question:'櫃檯確認普通或修章:ordinary'},{label:'正式修章',question:'櫃檯確認普通或修章:charter'}]}:{}),questionState:{focus:'compound'}};
}

if(typeof module!=='undefined'&&module.exports){module.exports=route;module.exports.ordinaryAgenda=ordinaryAgenda;return;}
root.verifiedAssociationOrdinaryAgenda=ordinaryAgenda;
root.verifiedAssociationCharterTallyOrder=route;
})(typeof window!=='undefined'?window:globalThis);
