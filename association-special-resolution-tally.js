(function(root){
 "use strict";
 const total=/應(?:出席|到)(?:人數|總數)?(?:是|達|為|有|共|[:：])?(\d{1,6})(?:個|位|人|名)?|(?<!\d)(\d{1,6})(?:個|位|人|名)(?:會員|代表)?(?:應到|應出席)/g;
 const attend=/(?<!\d)(\d{1,6})(?:個人|個(?:會員|代表)?|位(?:會員|代表)?|人|名(?:會員|代表)?)(?:都已正確|都有|都)?(?:實際|有效|合法|正式)?(?:到場|出席|簽到|實到|到(?!任))|(?:實到|實際到場|有效出席|到場|出席人數|簽到人數|出席)(?:(?:人數)?(?:由|從|原有|原為)\d{1,6}(?:個人|個|位|人|名)?(?:更正|修正|調整|改)(?:到|成|為)|(?:只有|只剩|是|為|有|共|[:：]))?(\d{1,6})(?:個|位|人|名)?/g;
 const approve=/(?<!\d)(\d{1,6})(?:票|人|名|位)(?:都)?(?:贊成|同意)|(?:贊成票|同意票|贊成|同意)(?:是|為|有|共|[:：])?(\d{1,6})(?:票|人)/g;
 const ordinary=/普通協會|一般協會|社會團體|社團法人|協會|人民團體|會員(?:代表)?大會/;
 const different=/合作社|信合社|社區發展協會|商業公會|商業同業公會|工業會|職業公會|公會|工會|農會|漁會|基金會/;
 const noContext=/^(?:換成新題|換個問題|新題|換題|新問題|換一題|另外一題|改問)[，。！？,:：;；]*/;
 const expel=/會員.{0,6}除名|除名.{0,6}會員|開除會員|把會員開除|除名案/;
 const revise=/修章|修改章程|變更章程|章程修正/;
 const cite=(title,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n});
 function extract(t,r){
  let val=null;
  for(const m of t.matchAll(r)){
   const before=t.slice(Math.max(0,m.index-8),m.index);
   if(/(?:不是|並非|不是原本的|而非|錯寫成|原先寫成)$/.test(before))continue;
   val=Number(m[1]??m[2]);
  }
  return val;
 }
 // Use explicit verified numbers and distinguish the ordinary agenda item from
 // expulsion. A spoken "除籍", a corrected vote, and a negative mention of
 // revocation or charter change do not change the agenda.
 function clearExpulsionTally(question,prior){
  const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  if(!raw||raw.length>420)return null;
  const continuing=!!prior?.directExpel&&/^(?:我|再|只)?(?:更正|補充|其實|那|正式|重新確認)/.test(raw)&&!/另(?:問|一題)|換(?:題|個問題)|新題/.test(raw);
  const t=raw.replace(/(?:不是|並非)(?:當事人|他|本人|會員)?(?:自己|自願)(?:要求|提出)?退會(?=[,。;!?、]|$)/g,'').replace(/不是(?:他|當事人|本人)自己退(?=[,。;!?、]|$)/g,'').replace(/不讓一個人繼續當會員/g,'除名會員').replace(/(?:把|將)會員踢掉|[劃划]掉會籍/g,'把會員除名').replace(/不是那個人自己退會(?=[,。;!?、]|$)/g,'').replace(/(?:把|將)(?:一個|某位|那位|這位)?會員(?:的)?名字(?:從名冊)?[劃划]掉|從會員名(?:單|冊)[劃划]掉/g,'把會員除名').replace(/(?:不是|並非)(?:要)?(?:罷掉|罷免)理事(?:職務)?(?=[,。;!?、]|$)/g,'').replace(/(?:不是|並非|不問|不談)(?:要|在問)?(?:會員大會的)?(?:修章|改章|罷免|合作社|理事會|監事會)(?:、(?:修章|改章|罷免|合作社))*(?:或(?:罷免|合作社))?(?=[,。;!?、]|$)/g,'').replace(/(?:不是|並非|而非)(?:先前的?)?[0-9零〇一二兩三四五六七八九十百]+(?:票|位|人|名)(?=[,。;!?、]|$)/g,'');
  const onlyRegistered=/(?:僅|只有|只是)(?:縣府|主管機關)?立案|(?:未|沒)(?:有)?辦(?:理)?(?:法院)?法人登記|沒(?:有)?去法院登記|沒(?:有)?登記法人|(?:未|沒)(?:有)?辦(?:理)?法院登記/.test(t);
  if(!continuing&&!/(?:一般|普通)協會|一般社會團體|我們(?:是)?協會/.test(t)&&!(onlyRegistered&&/協會|會員(?:代表)?大會/.test(t)))return null;
  const lateDues=/(?:只因)?一次(?:會費遲繳|會費晚繳)|會費(?:遲繳|晚繳)一次/.test(t);
  const positiveScope=t.replace(/(?:未|沒)(?:有)?辦(?:理)?(?:法院)?法人登記|沒(?:有)?去法院登記|沒(?:有)?登記法人|(?:未|沒)(?:有)?辦(?:理)?法院登記/g,'').replace(/(?:只因)?一次(?:會費遲繳|會費晚繳)|會費(?:遲繳|晚繳)一次/g,'');
  if(/合作社|信合社|社員|公會|工會|社區發展|法人登記|社團法人|修章|改章|修改章程|罷免|選舉|撤銷|理事會|監事會|委託|代理|清點|清查|離席|流會|重新召集|財產處分|退會|會費/.test(positiveScope))return null;
  const subject=/除名|除籍|開除會員|開除會籍|會員開除/;
  const verifyVote=/(?:尚未核對|未核實|尚未核實|還沒核對|還沒數完|不是票已經確認)/.test(t)&&/能說|能否|可不可以|可以先|可以直接說|最低要|至少要|能不能/.test(t)&&/贊成票|同意票|票數|點頭|票已經/.test(t);
  if(!continuing&&(!subject.test(t)||!/會員(?:代表)?大會|開大會|協會.{0,14}大會|會員除名|把會員除名|除名理由|同一場除名案|這場除名案/.test(t)&&!verifyVote))return null;
  if(/(?:不問|不談|並非|不是)(?:這次)?(?:的)?(?:會員)?(?:除名|除籍)(?=[,。;!?、]|$)/.test(t))return null;
  const n='([0-9零〇一二兩三四五六七八九十百千]{1,7})';
  const cv={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
  function integer(s){if(!s)return null;if(/^\d+$/.test(s))return Number(s);let a=0,b=0;for(const c of s){const x=cv[c];if(x===undefined)return null;if(x<10)b=x;else{a+=(b||1)*x;b=0;}}return a+b;}
  const take=(s,re)=>integer(s.match(new RegExp(re))?.[1]);
  const trusted=t.split(/[,.。;!?、]/).filter(c=>!/^(?:如果|假如|假設|若|萬一|改成假設)/.test(c)).join('，');
  const units='(?:個(?:人)?|位|名|人)';
  const T=take(trusted,'(?:應(?:到|出席)|全體|在籍|名冊|有效會員|會員總數|全部會員|名單上|章程分母)(?:會員)?(?:人數)?(?:是|為|有|共|:)?'+n)??take(trusted,n+units+'(?:有權|有效|合資格)?(?:會員|應到|應出席|有票的(?=[，。;!?、]|$))')??take(trusted,'(?:協會共有|全體|會員(?:共有|一共|總共|有)?)'+n+units+'?(?=[，。;!?、]|有'+n+units+'(?:人)?到|$)')??(continuing?prior.total:null);
  let A=take(trusted,'(?:實際到場|實際到|實到|來了|到了)(?:是|為|有|共|:)?'+n+units)??take(trusted,n+units+'(?:有資格且)?(?:實際)?(?:依法|合法)?(?:實到|到場|出席|到)(?=[，。;!?、]|$)')??take(trusted,'(?:有效出席|正式出席|實際到場|到會|有來|實到|有效到會|有效到|(?<!應)到)(?:是|為|有|共|:)?'+n+units)??take(trusted,'(?:有效出席|到會|有來|實到|(?<!應)到)(?:是|為|有|共|:)?'+n+'(?=[，。;!?、]|$)')??take(trusted,n+units+'(?:會員)?(?:依法|合法)?(?:有效出席|出席|到場|到會)')??(verifyVote?take(trusted,'(?:^|[，])'+n+'(?:依法)?出席(?=[，。;!?、]|$)'):null)??(continuing?prior.attend:null);
  const real=trusted.split('，').filter(c=>!/^(?:不是|並非|而非)|(?:主席|理事長).{0,15}(?:加|補|多)(?:一|1)?票/.test(c)||subject.test(c));
  const ordinary=/(?:普通案|普通議案|一般案|一般議案|普通決議)/;
  const replacementVote=continuing?take(trusted,'(?:贊成|同意)(?:票數)?(?:由|從)'+n.replace('(','(?:')+'票?(?:更正成|改成|改為|更正為)'+n+'票'):null;
  const vote=cl=>/(?:不確定|不清楚|不知道|尚未核|可能|猜測|大概).{0,19}(?:贊成|同意|票|有沒有過)|(?:贊成|同意|票).{0,9}(?:不確定|尚未核對|只是估計)/.test(cl)?null:take(cl,'(?:贊成|同意)(?:票數|票|是|為|有|共|:|只有|僅有)?'+n+'(?:票|'+units+'|(?=[，。;!?、]|$))')??take(cl,n+'(?:票|'+units+')(?:都)?(?:贊成|同意|點頭(?=要把|把|[，。;!?、]|$))')??take(cl,'(?:除名|除籍)(?:案)?(?:同意|贊成|實際是|實得|有|只有|共|已)?'+n+'票')??take(cl,'(?:實際|實際是|只有|票是|更正(?:為|成)|現在(?:是)?|實得)'+n+'票');
  const same=real.filter(c=>subject.test(c)&&!ordinary.test(c));
  const routine=real.filter(c=>ordinary.test(c)&&!subject.test(c));
  const ordinaryNum=routine.map(c=>take(c,'(?:普通案|普通議案|一般案|一般議案)(?:有|同意|贊成)?'+n+'票')??vote(c)).filter(x=>x!==null).at(-1);
  let Y=replacementVote??same.map(vote).filter(x=>x!==null).at(-1)??(continuing?take(trusted,'(?:更正|是|改成|改為)'+n+'票(?:贊成|同意)'):null)??real.filter(c=>!ordinary.test(c)&&!/會議紀錄|記錄|額外票/.test(c)).map(vote).filter(x=>x!==null).at(-1)??null;
  if(verifyVote)Y=null;
  else if(continuing&&Y===null)Y=prior.approve??null;
  if(!(Number.isInteger(T)&&T>0&&Number.isInteger(A)&&A>=0&&(Y===null?verifyVote:Number.isInteger(Y)&&Y>=0)))return null;
  const min=Math.floor(T/2)+1,needed=Math.ceil(A*2/3);
  if(A>T||Y>A||ordinaryNum!=null&&ordinaryNum>A)return null;
  const minutes=/紀錄|記錄|寫(?:成|通過)|多久送|多久報|閉會|如何記|怎麼記/.test(t);
  const pair=ordinaryNum!=null&&A>=min?[['普通議案另外計票',`若該普通案按過半數同意表決，以出席 ${A} 人計至少要 ${Math.floor(A/2)+1} 票。${ordinaryNum} 票${ordinaryNum>=Math.floor(A/2)+1?'已達':'未達'}這項門檻，不能拿其他案的票補。`]]:[];
  return {direct:true,guarded:true,category:'一般協會大會｜會員除名票數',title:'會員除名：成會、同意票與法定事由分開',
  summary:A<min?`應到 ${T} 人至少要 ${min} 人，這次有效出席只有 ${A} 人，不能用票數讓除名案通過。`:Y===null?`應到 ${T} 人，有效出席 ${A} 人，達到成會門檻。除名至少要 ${needed} 票同意；正式同意票尚未核實，不能說已通過或把會員先刪掉，請先核對原表決紀錄。`:`應到 ${T} 人，有效出席 ${A} 人，達到成會門檻。除名至少要 ${needed} 票同意；${Y} 票${Y<needed?'不足，除名案沒有通過。':'達到票數門檻，仍須查法定事由及合法程序。'}`,
  steps:[...pair,...(/刪名|刪掉|刪.{0,5}會員資料|實施|除籍|拿掉會員/.test(t)?[['未合法除名不要刪名',Y===null?'正式票數沒核對，不先刪去會籍。':A<min||Y<needed?'這次沒有有效通過除名；除非另有經查證的出會事由，不能把仍具資格的會員先從名冊刪掉，也不能當成自願退出。':'票數達標不是已完成除名。先查法定重大事由、章程及合法程序，不能先從名冊刪名。']]:[]),['主席不多一票','主席如果本來具有會員表決權，只能投自己原有的一票。不能事後補投或以主席身分再加一票；若原始記載錯誤，核對合法開票紀錄並留存更正依據。'],['除名理由另查','依人民團體法第14條，仍須有法定事由且危害團體情節重大，依法由會員（代表）大會決議，不能因算術達標就省略。'+(lateDues?'僅有一次會費遲繳，不能直接認定已達法定情節重大；先核章程、實際情節與是否造成重大危害。':'')],...(minutes?[['原大會紀錄','據實記載出缺席、各案表決數與結果，不把未通過寫成通過。大會紀錄從實際閉會後30日內報主管機關備查。']]:[])],
  refs:[cite('人民團體法第14條：除名事由',14),cite('人民團體法第16條：每名會員一權',16),cite('人民團體法第27條：成會及特別決議',27),...(minutes?[{title:'人民團體會務輔導辦法第12條：大會紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}]:[])],
  associationSpecialTallyContext:{directExpel:true,topic:'expel',total:T,attend:A,approve:Y},questionState:{focus:'cross-association-special-resolution-tally'}};
 }

 function route(question,prior){
  const rawQuestion=String(question??'').normalize('NFKC').replace(/\s+/g,'').replace(/(?<=\d),(?=\d{3}(?!\d))/g,'');
  if(noContext.test(rawQuestion))prior=null;
  const q=rawQuestion.replace(noContext,'');
  if(!q||q.length>330||different.test(q.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:合作社|信合社|公會|工會)/g,'')))return null;
  if(/理事會(?:罷免|選舉)|會員代表選舉|重新清點|重新清查|因.{0,6}離席|重新召集|流會後/.test(q))return null;
  const e=expel.test(q),h=revise.test(q);
  if(h&&/除名|開除會員/.test(q.replace(/(?:不是|並非|不談)除名/g,"")))return null;
  const raw={total:extract(q,total),attend:extract(q,attend),approve:extract(q,approve)};
  const incoming=Object.values(raw).filter(x=>x!==null).length;
  const scoped=(e||h)&&(ordinary.test(q)||/^(?:大會要處理重大違反章程的會員除名|大會要處理會員除名)/.test(q))&&(incoming>=2||incoming===1&&raw.attend!==null&&/至少|幾票|多少票|重算|門檻/.test(q));
  const follow=!!prior&&!scoped&&q.length<=92&&/^(?:更正|補充|不是|其實|正式|重新確認|正確|贊成|出席|應到|應出席|同意)/.test(q)&&incoming>0&&
    !/合作社|社區|罷免|選舉|補選|改期|開會通知|報備|預算|清算|預支|另有|另外|其餘|我想換/.test(q);
  if(!scoped&&!follow)return null;
  const topic=e?'expel':h?'revise':prior.topic;
  const state={topic,...Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,v??(follow&&topic===prior.topic?prior[k]:null)]))};
  const title=topic==='expel'?'會員除名票數：先看成會，再算出席者三分之二':'章程變更票數：先看成會，再算出席者三分之二';
  const refs=[cite('人民團體法第27條：大會出席與特別決議',27),...(topic==='expel'?[cite('人民團體法第14條：除名事由與大會決議',14)]:[]),cite('人民團體法第16條：每一會員（代表）為一權',16)];
  const steps=[
    ['先查出席是否合法','應到採依法審定的資格名冊；實際出席要按本次會議依法計算，不能用事後補簽湊人數、重複計算委託，也不能把另一次會議的票拿來用。'],
    [topic==='expel'?'除名仍需法定事由與大會決議':'修章仍須依法列案與通知','票數過關只代表帳面門檻達到。'+(topic==='expel'?'仍須符合人民團體法第14條的事由、情節及合法大會程序。理事會先通過或理事長同意都不能替代大會。':'仍要依合法議程、章程及應辦報備程序，不能以臨時補簽替代。')],
    ['主席沒有一張額外補票','主席若有會員表決權，只能依法行使自己原有的票權，不能多投、事後補票或更改已正式開出的票。正式紀錄有誤，應依合法程序核對並留存更正依據。']
  ];
  const T=state.total,A=state.attend,Y=state.approve;
  let summary;
  if(T===0||A!==null&&T!==null&&A>T||Y!==null&&A!==null&&Y>A){
    summary='你提供的人數或票數對不上：有效出席不能高於應到，贊成票也不能多於有效出席。請核對有資格的名冊、出席及正式開票紀錄，再算門檻。';
  }else{
    const min=T===null?null:Math.floor(T/2)+1,quota=A===null?null:Math.ceil(2*A/3);
    const known=[T!==null?'應到'+T+'人':null,A!==null?'有效出席'+A+'人':null,Y!==null?'贊成'+Y+'票':null].filter(Boolean).join('、');
    const issue=[T===null?'應到人數':null,A===null?'合法有效出席人數':null,Y===null?'正式贊成票數':null].filter(Boolean);
    if(min!==null&&A!==null&&A<min)summary=known+'。成會至少要'+min+'人，這次未達門檻，不能用贊成票比例或補簽讓議案通過。';
    else if(issue.length)summary=known+'。'+(min!==null?'依法成會至少'+min+'人。':'')+(quota!==null?'以這次出席算，依法至少'+quota+'票同意。':'')+'要判定結果，請只補'+issue.join('、')+'。';
    else summary=known+'。成會至少'+min+'人，已達出席門檻；同意至少要'+quota+'票。'+(Y>=quota?'依你提供且有效的票數，達到表決門檻。':'贊成票不足，這案沒有通過。');
  }
  return {direct:true,questionState:{focus:'cross-association-special-resolution-tally'},category:'一般協會大會｜除名與修章票數',title,summary,steps,refs,associationSpecialTallyContext:state,actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 // Only the ordinary-association expulsion calculation. A registered legal person's
 // charter, conflicts rules, other organization types, and separate amendment votes stay in their own routes.
 function proxyExpulsion(q,prior){
  const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
  if(!raw||raw.length>320||/合作社|信合社|社團法人|法院登記|公會|工會|農會|漁會|基金會|社區發展|修章|改章|修改章程|變更章程|章程變更|罷免/.test(raw))return null;
  if(/(?:不是|不問|不談|並非)(?:要|在問|要問|問)?除名/.test(raw)&&!/之後.{0,6}再除名|另有.{0,4}除名/.test(raw))return null;
  const follow=!!prior?.expulsionProxy&&/^(?:更正|補充|其實|不是|那如果)/.test(raw)&&/除名|委託|親到|票/.test(raw);
  if(!follow)prior=null;
  if(!follow&&!(/一般協會|普通協會|社會團體|(?:本|我們是)?協會/.test(raw)&&/除名|開除會籍|開除會員/.test(raw)))return null;
  const cn={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
  const n=s=>{if(s==null)return null;if(/^[0-9]+$/.test(s))return Number(s);let v=0,p=0;for(const c of s){const d=cn[c];if(d==null)return null;if(d<10)p=d;else{v+=(p||1)*d;p=0;}}return v+p;};
  const t=raw.replace(/(?:不是|並非|更正不是)[零一二兩三四五六七八九十百千0-9]+(?:張|份|人|名|票)(?=[,，、。；;]|而是|是)/g,'');
  const num='([0-9零一二兩三四五六七八九十百千]{1,7})';
  const find=(pattern,s=t)=>{const m=s.match(new RegExp(pattern));return m?n(m[1]):null;};
  const total=find(num+'(?:個|位|名|人)?(?:有表決權的?|有效|合資格|具表決資格的?)?會員')??find(num+'(?:個|位|名)?(?:有表決權|具表決資格)的人')??find('(?:會員總數|應出席(?:人數)?|應到)(?:是|為|共|有|:)?'+num);
  const own=find(num+'(?:人|位|名|個)?(?:親到|親自(?:到場|出席)|本人到場)')??find('(?:親到|親自(?:到場|出席)|現場(?:實到|到場))(?:(?:還)?是|仍|有|共|為|:)?'+num);
  const all=find('(?:只到|只有|到了|實到|有效出席|實際到場)(?:是|為|有|共|:)?'+num+'(?:人|位|名|個)?(?:到場|出席)?')??find(num+'(?:人|位|名|個)(?:到場|出席|簽到|實到)');
  const stated=find(num+'(?:份|張)(?:有效|合格|合法|書面|不同人|不同受託人|不同出席會員){0,3}(?:的)?委託(?:書|票)?');
  const approved=find(num+'(?:票|人)(?:都)?(?:同意|贊成)')??find('(?:除名(?:票|同意)?|同意|贊成)'+num+'票')??find(num+'票(?:過嗎|能過嗎|夠嗎|可以嗎)');
  const explicitProxy=(!/委託.{0,12}(?:不確定|可能無效|未核對)|(?:還沒核對|不確定).{0,10}委託|同(?:一|個)人.{0,10}(?:代|收|拿|持)(?:了)?(?:兩|二|三|四|五|[2-9])張|(?:兩|二|三|四|五|[2-9])張.{0,6}同(?:一|個)人/.test(t))&&/(?:有效|合格|合法)(?:的|書面){0,2}委託|(?:不同|各由一位).{0,12}(?:委託|受託|收)|委託.{0,13}(?:不同|均有效|都有效)/.test(t);
  if(!follow&&(total===null||own===null&&all===null&&stated===null)||own===null&&all===null&&stated===null&&approved===null)return null;
  const T=total??prior?.total??null;
  const A=own??(all===null?prior?.own:null)??null;
  const P=stated!==null?(explicitProxy?stated:null):(follow?prior.proxies:null);
  const unresolvedProxy=(stated!==null&&!explicitProxy)||(/委託|代理/.test(t)&&P===null&&A!==null);
  const attendanceUncertain=unresolvedProxy&&A!==null;
  const inclusive=all!==null&&/出席.{0,16}(?:含|包括|已計入)(?:[0-9一二三四五六七八九十]+張)?(?:有效)?(?:委託|代理)/.test(t);
  const count=inclusive?all:attendanceUncertain?null:(A!==null?A+(P??0):all??prior?.all??null);
  const yes=approved;
  const minimum=T!==null&&T>0?Math.floor(T/2)+1:null, voteMin=count===null?null:Math.ceil(count*2/3);
  let summary;
  if(T===null||T<=0||attendanceUncertain||count===null)summary='目前還不能確認成會。先確認依法審定的應出席人數、親自出席數，以及書面委託中真正有效且沒有重複的份數。';
  else if(count>T||yes!==null&&yes>count)summary='人數和票數對不上：有效出席不能比應到多，贊成票也不能比有效出席多。請先核對名冊、出席和開票紀錄。';
  else{
   const n=(A!==null&&P!==null&&!inclusive?'親自出席'+A+'人＋有效委託'+P+'人＝':'')+'有效出席'+count+'人；應到'+T+'人，至少'+minimum+'人才能成會。';
   summary=count<minimum?n+'這次沒有成會，沒有有效的除名決議。即使全數同意，也不能補成通過。':
   n+'已達出席門檻；除名須至少'+voteMin+'票同意。'+(yes===null?'尚未提供同意票數，不能判定是否達到表決門檻。':yes>=voteMin?'你提供的'+yes+'票在數字上達標，仍須查法定事由及完整程序。':'你提供的'+yes+'票不足，除名案不能通過。');
  }
  const info=[
   ['不能用理事會代替大會','依人民團體法第14、27條，除名須有法定事由並由依法成會的大會議決。事由、出缺席及實際結果據實記錄；不能補造理由、把流會寫成通過，或用理事會先審當作除名。主席也不能多投或事後補投一票。'],
   ['委託先查是否有效','依人民團體法第42條，限書面委託同團體其他會員，每人最多代理一人。已報的出席總數若包含代理，不能再加一次。'],
   ['會後紀錄與重新開會不同','會員（代表）大會紀錄應在閉會後30日內報主管機關備查。若本次未成會，如實保存當天資料，再依規定召集，不把前一次表決當成有效。']
  ];
  return {direct:true,category:'一般協會｜除名出席與票數',title:'會員除名：先算成會，再算同意票',summary,steps:info,refs:[cite('人民團體法第14條：會員除名',14),cite('人民團體法第27條：出席與除名門檻',27),cite('人民團體法第42條：書面委託',42),{title:'人民團體會務輔導辦法第12條：會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}],questionState:{focus:'cross-association-expulsion-proxy-tally'},associationSpecialTallyContext:{expulsionProxy:true,total:T,own:A,proxies:P,all:count}};
 }

 // Simple assembly tally and narrow paraphrases. Keep mixed sector-specific / ownership issues in their own routes.
 function plainSpecialProxy(q,prior){
  const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
  if(!raw||raw.length>260)return null;
  const t=raw.replace(/(?:不是|並非)(?:要問|在問)?(?:商業(?:同業)?公會|工業(?:同業)?公會|公會|工會|合作社)/g,'');
  if(/合作社|信合社|社區發展|公會|工會|工業會|農會|漁會|基金會|公司|社團法人|法院登記|成立大會|罷免|除名|借用|抵押|借款|選舉|遷址|補助|決算|群組|個資/.test(t))return null;
  const carry=!noContext.test(t)&&!!prior?.plainSpecialProxy&&/^(?:更正|不是|補充|那|所以|如果)/.test(t);
  if(!carry&&!/(?:一般|普通)協會|(?:一般)?社會團體/.test(t))return null;
  const clean=t.replace(/(?:而|也)?(?:不是|並非|不問|不是要|不打算|非)(?:賣地|賣房地|出售房地|售地|賣會所|賣會館|修章|改章|修改章程|變更章程)/g,'');
  let sale=/賣(?:掉)?(?:會所|會館|房地|土地|地|房)|出售(?:會所|會館|不動產|房地|土地)|售地|財產處分/.test(clean);
  let charter=/修章|改章|修改章程|章程修改|章程變更|變更章程/.test(clean);
  const sameCase=carry&&!sale&&!charter&&!!prior.lastTopic&&
   !/另外|改問|改成|另有|不是.{0,4}(?:賣|售|修章|改章)|(?:換|另)(?:一|個)?(?:案|題)/.test(t)&&
   /委託|代理|(?:那|這)(?:一|1)?(?:張|份)|(?:贊成|同意|票數|票是)/.test(t)&&
   /人數|出席|成會|過半|幾票|補(?:票|投)|同意|贊成|票數|票是/.test(t);
  if(sameCase){sale=prior.lastTopic==='sale';charter=prior.lastTopic==='charter';}
  if(!sale&&!charter)return null;
  const map={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
  const num='([0-9零〇一二兩三四五六七八九十百千]{1,7})';
  const toNum=s=>{if(!s)return null;if(/^\d+$/.test(s))return +s;let sum=0,v=0;for(const c of s){const k=map[c];if(k===undefined)return null;if(k>=10){sum+=(v||1)*k;v=0;}else v=k;}return sum+v;};
  const f=re=>toNum(clean.match(new RegExp(re))?.[1]);
  const T0=f('(?:有效應到|應到|應出席|會員總數|共)(?:人數)?(?:是|有|為|共|:)?'+num)||f(num+'(?:名|位|人|個)(?:有表決權的?)?會員(?:[，,、。；]|今天|中|$)')||f(num+'(?:名|位|人|個)(?:會員)?應到');
  const A0=f(num+'(?:個人|位|人|名|個)?(?:親到|親自(?:到|出席|簽到)|本人(?:到|出席))')??f('(?:親到|親自(?:到|出席)|本人實到)(?:有|共|只有|:)?'+num)??(/(?:還有|另有|另外).{0,8}(?:委託|代理)/.test(clean)?f(num+'(?:位|人|名|個)(?:實際)?(?:到場|到|出席)(?=[，,、。；])'):null);
  const T=T0??(carry?prior.total:null),A=A0??(carry?prior.own:null);
  if(!T||A===null)return null;
  const considered=/委託|代理/.test(clean);
  const declared=f(num+'(?:張|份)(?:有效|合格|合法|書面|不同人){0,3}(?:的)?委託');
  const explicitOne=/(?:只(?:確定|核對|有|剩)(?:有|過)?|確認只有)(?:一|1)(?:張|份)有效|(?:一|1)(?:張|份)(?:有效|合格)(?:書面)?委託|(?:一|1)(?:張|份)(?:書面)?委託(?:書)?(?:是)?(?:真的|有效|合法)/.test(clean);
  const unresolved=/不確定|還沒核對|未核對|可能無效|有效性有爭議/.test(clean);
  const otherGood=/(?:各由|不同).{0,13}(?:代理|受託|拿|收)|(?:全部|都|均)有效/.test(clean)&&!/同一位|同一人|同一會員/.test(clean);
  const linkedOne=sameCase&&prior.declared===1&&/(?:那|這)(?:一|1)?(?:張|份)(?:是|已|確實)?(?:有效|合格|合法)/.test(clean)&&!/無效|不成立|不合法|重複/.test(clean);
  const valid=!unresolved&&(explicitOne||linkedOne)?1:!unresolved&&otherGood?declared:!considered&&!unresolved&&carry?prior.valid:null;
  if(!considered&&!carry)return null;
  const Y=f(num+'(?:票|人)(?:贊成|同意|能過|可以|夠嗎|過嗎)')??f('(?:贊成|同意|一共|有|合計)'+num+'票')??f('(?:票是|票數(?:是|為))'+num);
  const min=Math.floor(T/2)+1, count=valid==null?null:A+valid,need=count==null?null:Math.ceil(count*2/3);
  let summary;
  if(A>T||count!==null&&(count>T||Y!==null&&Y>count))summary='出席或贊成票數對不上，請先核對名冊、有效委託和正式表決結果，不先判定。';
  else if(count===null)summary='應到'+T+'人，至少'+min+'人才能成會。本人到'+A+'人；先核實有幾份有效書面委託、是否由同團體不同合資格會員受託，不把未確認或重複的委託算進去。';
  else if(count<min)summary='本人到'+A+'人，加有效委託'+valid+'人，共'+count+'人。應到'+T+'人，至少'+min+'人才成會；這次未達，不可用舊票或補簽當通過。';
  else summary='本人到'+A+'人，加有效委託'+valid+'人，共'+count+'人。應到'+T+'人，至少'+min+'人，數字上可以成會。'+(sale?'不動產出售屬財產處分，至少'+need+'票同意。':'僅立案一般協會的修章案至少'+need+'票同意。')+(Y===null?'還要核對這個議案的贊成票。':Y<need?Y+'票不足，還差'+(need-Y)+'票，不能當成通過。':Y+'票達這項數字門檻，仍須核對章程、通知和議事程序。');
  const steps=[['出席資格先核，再算每一個議案','同一受託人最多代理一人；只加有效且未重複計入的書面委託。舊票不能事後補投、移作另一場會議或把未通過寫成通過。若人數異動，查實際表決當時的有效在席數。']];
  if(charter)steps.push(['修章不得沿用出售案的票', (sale?'如是僅立案的一般協會，修章同樣看每個議案實際表決時在席'+(need!==null?'；按目前'+count+'人最少'+need+'票':'')+'，但出售案的票不可拿來認定修章通過。':'依各案實際票數核算，不把先前別案的票當成本案。')+' 已作社團法人登記者，民法第53條對修章另有門檻，不能直接套用。']);
  return {direct:true,guarded:true,category:'一般協會｜大會出席及特別決議',title:'先算有效出席，再算'+(sale?'財產處分':'修章')+'票數',summary,steps,refs:[cite('人民團體法第27條：大會出席與特別決議',27),cite('人民團體法第42條：代理出席',42),...(charter?[{title:'民法第53條：社團法人章程變更',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=53'}]:[])],associationSpecialTallyContext:{plainSpecialProxy:true,total:T,own:A,valid,declared:declared??(sameCase?prior.declared:null),lastTopic:sale&&!charter?'sale':charter&&!sale?'charter':null},questionState:{focus:'verified-plain-special-proxy'}};
 }
 function explicitEffectiveAssembly(input,prior){
  const raw=String(input??'').normalize('NFKC').replace(/\s+/g,'');
  if(!raw||raw.length>240)return null;
  const t=raw.replace(/(?:不是|並非|不問)(?:理事會|監事會)(?=[，,。；;、!?？！]|$)/g,'');
  if(/合作社|公會|工會|農會|漁會|法人|基金會|社區發展|理監事聯席|理事會|監事會|除名|罷免|修章|修改章程|改選|選舉|出售|處分|解散|遷址|開會通知|委託書是否/.test(t))return null;
  const yesGroup=/(?:一般|普通)(?:協會|社會團體)/.test(t);
  const follow=!!prior?.effectiveAssembly&&!noContext.test(t)&&/^(?:更正|補充|其實)/.test(t)&&/同一場|原本|剛才/.test(t);
  if(!(yesGroup&&/會員(?:\(代表\)|代表)?大會/.test(t)||follow)||!/投票|補投|議案|開會|成會|門檻|可不可以開|能不能開|照開/.test(t))return null;
  const cn={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
  const num='([0-9零〇一二兩三四五六七八九十百千]{1,6})';
  const get=(p)=>{const s=t.match(new RegExp(p))?.[1];if(!s)return null;if(/^\d+$/.test(s))return +s;let a=0,b=0;for(const c of s){const k=cn[c];if(k===undefined)return null;if(k>=10){a+=(b||1)*k;b=0;}else b=k;}return a+b;};
  const total=get('(?:總數|總人數|總會員數|全體人數)(?:仍是|還是|仍為|還有|不變是|是|為|:)?'+num+'(?:個|位|名|人)')??get('(?:有表決權|有投票權|有權出席|應到|總人數)(?:的)?(?:人數)?(?:一共|總共|共|有|是|為|還是|:)?'+num+'(?:個|位|人|名)')??
   get('(?<!第)(?<![0-9零〇一二兩三四五六七八九十百千])'+num+'(?:個|位|人|名)(?:會員)?(?:有表決權|有投票權|具表決權|有權出席)')??(follow?prior.total:null);
  const verified=get('(?:有效出席|核實出席)(?:只有|是|有|為|共|:)?'+num+'(?:個|位|名|人)')??
   get(num+'(?:個|位|名|人)(?:才)?(?:有效出席|核實出席)');
  const noProxy=/(?:沒有(?:人)?委託|沒有人代|沒有代理|無委託|無代理|並無委託|並無代理)/.test(t);
  if(noProxy&&/(?:有|另加|另計|另外有).{0,8}(?:張|份)有效(?:委託|代理)/.test(t))return null;
  const arrived=get('第'+num+'(?:位|名|個|人)(?:有表決權的)?會員本人(?:在開會前)?(?:已到|親到|到場|到齊)')??
   get('(?:實到|實際到場|當(?:日|天)在場(?:確定)?|(?:只|才)來|(?:只|才)到|親自出席)(?:只有|是|有|為|共|:)?'+num+'(?:個|位|名|人)')??
   get(num+'(?:人|位|名|個)(?:會員)?(?:親自到場|實到|親自出席)');
  const effective=verified??(noProxy?arrived:null);
  if(!total||effective==null||effective>total||/代表委託未核|有效出席(?:還沒|尚未|仍未)核對|出席人數不確定/.test(t))return null;
  const min=Math.floor(total/2)+1,met=effective>=min;
  const steps=[['按實際出席及表決留紀錄',met?'出席門檻達成不代表議案已通過；由合法會議按議案的適用門檻實際表決，記下出席與結果。不能用會後補投代替。':'把實到與未成會、未能表決的情形記清楚。不要把未表決寫成通過，也不能由會後群組補票補成，依規定另行召集。']];
  return {direct:true,guarded:true,category:'一般協會｜會員大會有效出席',title:met?'有效出席已達過半門檻':'有效出席不足，這次不能成會',summary:'全體有權出席'+total+'人，至少要'+min+'人。這次有效出席'+effective+'人，'+(met?'已達出席門檻，但不代表議案已通過。':'未達門檻，不能開成會員大會作成決議。'),steps,
   refs:[cite('人民團體法第27條：會員大會成會及決議',27),cite('人民團體法第42條：有效書面委託',42),{title:'人民團體會務輔導辦法第12、16條：紀錄與出席',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'}],
   associationSpecialTallyContext:{effectiveAssembly:true,total},questionState:{focus:'explicit-effective-assembly'}};
 }
 function spokenProxyAssembly(raw,prior){
  const t=raw.replace(/(?:不是|並非|不問)(?:理事會|監事會|合作社|商業公會)(?=[,，。；;]|$)/g,'');
  const follow=!!prior?.spokenProxyAssembly&&!noContext.test(t)&&/^(?:同一場更正|更正|補充|上面同一個|剛才那一場)/.test(t)&&!/換(?:題|成|個問題)|新題|另一(?:個|場)|不是同一場/.test(t);
  if(!follow&&!/(?:一般|普通)協會|(?:一般)?社會團體/.test(t))return null;
  if(t.length>230||/公會|工會|農會|漁會|合作社|信合社|基金會|社區發展|法人|法院登記|理事會|監事會|除名|罷免|修章|章程|選舉|決算|公文|財產|預算|改期/.test(t))return null;
  if(!/委託|代理|代出席|代到場|受託/.test(t)||!/成會|過半|開(?:會|得成)|出席|通過|夠|到\d{1,6}人/.test(t))return null;
  if(/假設|假如|如果|分別比較|後來|起初|一開始/.test(t))return null;
  const clean=t.replace(/(?:不是|並非)(?:同一(?:個|位|名)?(?:受託人|代理人|會員|人))(?=[,，。；;]|而是)/g,'');
  const get=(p)=>{let m=clean.match(new RegExp(p));return m?Number(m[1]):null;};
  const T=get('(\\d{1,6})(?:個|位|人|名)(?:會員|本人)?(?:有表決權|有投票權|有權出席)')??
   get('(?:應到|有權會員|全體(?:有權)?會員|總人數|總)(?:為|是|共|有|:)?(\\d{1,6})')??(follow?prior.total:null);
  const A=get('(\\d{1,6})(?:個|位|人|名)(?:同團體會員|會員|本人)?(?:真的到|親到|親自出席|親自到場|本人到場)')??
   get('(?:親到|本人|實際到場)(?:為|是|共|有|:)?(\\d{1,6})')??(follow?prior.own:null);
  if(!T||A===null||A>T||/已(?:計入|含有|包含)(?:兩|二|2)?(?:份|張)?(?:委託|代理)/.test(clean))return null;
  const noProxy=/(?:沒有(?:任何)?(?:人)?(?:代理|委託)|無(?:代理|委託))/.test(clean);
  if(!noProxy&&!/(?:2|兩|二)(?:張|份)/.test(clean)&&!(follow&&prior.proxies===2))return null;
  if(noProxy&&(/(?:2|兩|二)(?:張|份)/.test(clean)||follow))return null;
  const checkPending=/(?:還沒查|不知道|不確定|尚未確認|還沒確認|仍未確認|未核對|有爭議|可能|未確定|未查)/.test(clean);
  const duplicate=!checkPending&&(
   /(?:都|全|各自都)(?:交|給|交給|請|找|委託)同一(?:個|位|名)?(?:已到場|有到場|有到|到場|到會|在場)?(?:會員|受託人|人)/.test(clean)||
   /同一(?:個|位|名)?(?:已到場|有到場|有到|到場|到會|在場)?(?:會員|受託人|人).{0,8}(?:收|拿|受託|持)(?:了)?(?:2|兩|二)(?:張|份)/.test(clean)||
   /(?:已經|本來)(?:在|算在)(?:那)?\d{1,6}(?:個|位|人)?(?:人)?裡(?:面)?[,，。；;]?(?:他|她)?(?:手上)?(?:拿|持|抓)(?:了|著)?(?:2|兩|二)(?:張|份)[^,，。；;]{0,18}(?:代出席|代到場)/.test(clean));
  const validPair=!checkPending&&!duplicate&&(/(?:都|均|各|皆|確認)有效|(?:都|均|各|皆)合法/.test(clean)&&
   /不同(?:且)?(?:都有到場|都在場|在場|出席|到場)|(?:分別|各自)由.{0,8}(?:兩|二|2)(?:個|位|名)(?:已到場|到場|在場|出席)/.test(clean)||
   follow&&prior.validPair&&T===prior.total&&A===prior.own&&/^上面同一個/.test(t)&&/不同代理人.{0,8}各自一份/.test(clean)&&!/無效|無資格|不在場|不合法/.test(clean));
  if(!duplicate&&!validPair&&!checkPending&&!noProxy)return null;
  const minimum=Math.floor(T/2)+1, upper=A+(noProxy?0:duplicate?1:2);
  if(upper>T)return null;
  const summary='有權出席共 '+T+' 人，至少 '+minimum+' 人才成會。本人到場 '+A+' 人。'+
   (noProxy?'沒有代理出席，有效出席 '+A+' 人。':duplicate?'同一名到場會員最多代理一人。就算其中一份委託有效，最多也只算 '+upper+' 人，不能把兩份都加進去。':validPair?'兩份有效書面委託由不同到場會員各代理一人，合計有效出席 '+upper+' 人。':'兩份都合法、且由不同到場會員各代理一人時，才最多可到 '+upper+' 人。');
  const conclusion=upper<minimum?'這場不足以成會，不能作成議案決議。':(validPair||noProxy)?'人數已達成會門檻，是否通過仍要看每案的表決。':'目前不能判定成會，只要核對兩份書面委託是否有效，並由不同的合資格到場會員各代理一人。';
  const steps=[['散會後的支持不算本次出席或表決','依當時實際出席、有效代理和開票結果留存紀錄；不能用散會後的補簽或訊息追認成本次出席或投票。']];
  const yes=get('(?:普通|一般)(?:議)?案(?:有|獲)?(\\d{1,6})票(?:同意|贊成)')??get('(?:普通|一般)(?:議)?案(?:獲得|有)?(?:同意|贊成)(\\d{1,6})票');
  if((validPair||noProxy)&&upper>=minimum&&yes!==null){
   const threshold=Math.floor(upper/2)+1;
   steps.unshift(['普通議案的同意票','如果這一案採同意／不同意的過半數表決，以 '+upper+' 人出席計，至少 '+threshold+' 票同意。'+(yes>upper?'票數超過出席人數，請核對正式紀錄。':yes+' 票'+(yes>=threshold?'達數字門檻，仍須核對程序。':'不足。'))]);
  }
  return {direct:true,guarded:true,proxyPriority:true,category:'一般協會｜大會有效出席',title:noProxy?'有效出席要超過半數':'兩份委託先核對是不是同一名會員代理',summary:summary+conclusion,steps,refs:[cite('人民團體法第27條：大會成會與決議',27),cite('人民團體法第42條：同一會員最多代理一人',42)],associationSpecialTallyContext:{spokenProxyAssembly:true,total:T,own:A,proxies:noProxy?0:2,validPair},questionState:{focus:'plain-association-assembly-quorum'}};
 }
 function plainAssemblyQuorum(input,prior){
  const raw=String(input??'').normalize('NFKC').replace(/\s+/g,'');
  const base=plainAssemblyQuorumCore(raw,prior);
  const spoken=spokenProxyAssembly(raw,prior);
  // Preserve an established, precise result unless the new route has better
  // evidence, or explicitly detects uncertainty the earlier parser missed.
  if(base?.proxyPriority&&!prior?.spokenProxyAssembly&&spoken&&
    !/(?:還沒查|不知道|不確定|未確認|未核對|有爭議|可能)/.test(raw))return base;
  return spoken??base;
 }
 function plainAssemblyQuorumCore(raw,prior){
  const t=raw.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:合作社|信合社|工業(?:同業)?公會|商業(?:同業)?公會|工會)(?=$|[，,。；;、:：?!？！]|而是|是)/g,'');
  if(!t||t.length>185||/合作社|信合社|公會|工會|農會|漁會|基金會|社區發展|法人|社團登記|理事會|監事會|罷免|除名|監票|重開|改期|補選|職災|預算|選舉|選票|房舍/.test(t))return null;
  const explicitlyCharter=/修章|改章|修改章程|變更章程/.test(t);
  const followCharter=explicitlyCharter&&!!prior?.plainQuorum&&/^(?:更正|補充|不是|其實)/.test(t)&&/親到|親自到|親自出席/.test(t)&&!/委託|代理|另外|另問/.test(t)&&/補議程|臨時(?:提)?(?:要|想)?(?:修章|改章)/.test(t);
  if(/章程|改章|修章/.test(t)&&!followCharter)return null;
  const fresh=noContext.test(t),task=/大會|會議|開得成|正式開|過半|足夠開始|成會|夠不夠開|決算(?:能|可|提案)|年末(?:決算|報表)/;
  const follow=!fresh&&!!prior?.plainQuorum&&/^(?:更正|補充|如果|那|剛剛|剛才|其實|並不是|不是)/.test(t)&&(task.test(t)||followCharter);
  const clean=t.replace(/(?:並非|不是|並不是|不算)(?:[0-9一二兩三四五六七八九十]{1,6})(?:人|位|個|張|份)(?=[，,。；;]|而是|是)/g,'').replace(/另外一張|另一張|另外一份/g,'1張');
  if(!follow&&!(ordinary.test(t)&&task.test(t)&&/會員|應出席|應到/.test(t)))return null;
  const chinese={'零':0,'〇':0,'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'百':100,'千':1000};
  const num='([0-9零〇一二兩三四五六七八九十百千]{1,6})';
  const n=s=>{if(!s)return null;if(/^\d+$/.test(s))return +s;let x=0,y=0;for(const char of s){const v=chinese[char];if(v==null)return null;if(v>=10){x+=(y||1)*v;y=0;}else y=v;}return x+y;};
  const get=re=>{let m=clean.match(new RegExp(re));return n(m?.[1]);};
  const T=get('(?:應到|總共|共有)(?:人數)?(?:有|為|是|:)?'+num+'(?:人|位|個)(?:有權|有投票權|應到|會員)')??get('(?:全體|總會員數|總數)(?:仍是|仍為|還是|有|是|為|共|:)?'+num+'(?:個|名|位|人)(?:[，,。；;、]|$)')??get('(?<!第)(?<![0-9零〇一二兩三四五六七八九十百千])'+num+'(?:個人|個|名|位|人)(?:有表決權|有投票權|具表決權)')??get('應到(?:有|為|是|:)?'+num+'(?:人|位|個|名)(?=[，,、；;]|$)')??get(num+'(?:個|位|名|人)?(?:有權|有投票權|具有投票權|有表決權|有效|合資格|依法應出席)?(?:的)?會員')??(follow?prior.total:null);
  const A=get(num+'(?:個|位|名|人)?(?:親(?:自)?(?:到(?:會|場)?|出席|簽到)|本人(?:有來|已來|到|出席|簽到))')??get('(?:親自(?:到|出席)|親到|本人到)(?:有|為|共|只有|:)?'+num)??get(num+'(?:人|位|個)(?:本人|實際)?(?:到場|到|實到)(?=[，,、；;])')??get(num+'(?:人|位|個|名)本人(?=[，,、；;]|$)')??(follow?prior.own:null);
  if(!T||A===null||A>T)return null;
  const writtenCount=get(num+'(?:張|份|個|位)(?:(?:真正|依法)?(?:已核對|有效|合法|合格|書面)){0,3}(?:的)?(?:委託|代理)');
  const pendingWithoutPaper=/(?:委託書?|代理書?)(?:都)?(?:還沒|尚未|還未|未)(?:拿到|收到|送到|交到|到手|送來)/.test(clean)&&!/有.{0,7}(?:張|份)有效|有其他委託/.test(clean);
 const explicitNone=pendingWithoutPaper||/無代理|無委託|沒有委託|沒有代理|不含委託(?:且沒有|也沒有)/.test(clean);
  const dup=/(?:都|全)同一人|都(?:是)?同一(?:個|位)?人|都是同一(?:個|位)?(?:受託人|會員|出席會員)|同一人(?:收|拿|持|代理)(?:兩|二|三|[2-9])|(?:兩|二|三|[2-9])(?:張|份).{0,12}同一/.test(clean);
  const spokenDup=/(?:都|全)(?:請|找|委託|交給)同一(?:個|位)?(?:會員|人|受託人).{0,6}(?:代|到場)|都(?:給|交給)同一(?:個|位)?(?:到場)?(?:會員|人|受託人)/.test(clean);
  const oralCount=spokenDup?get(num+'(?:個|位|名|人)(?:不克|不能|沒辦法|無法)(?:出席|到場|來)'):null;
  const pm=writtenCount??oralCount;
  const good=/(?:有效|合格|合法)(?:的|書面){0,2}(?:委託|代理)|(?:不同|分開).{0,10}(?:收|代理|受託|拿)|各由.{0,10}(?:收|代理|受託|拿)|(?:分由|改由|由)不同(?:且有資格的)?(?:出席|到場)?會員各(?:代理|代)|(?:委託|代理).{0,7}(?:有效|都合格|都合法)/.test(clean)&&!/不確定|不知.{0,7}有效|未核對|還沒核對|還沒確認|有效性有爭議/.test(clean);
  const one=/(?:只有|只剩|另外有)?(?:一|1)張仍(?:然)?(?:合格|有效)|(?:那|該)(?:一|1)張仍(?:然)?(?:合格|有效)/.test(clean);
  if(pm===null&&!one&&!explicitNone&&!follow&&!/委託|代理/.test(clean))return null;
  const p=explicitNone||followCharter&&!/委託|代理/.test(clean)?0:one?1:pm??(follow?prior.proxies:null);
  const duplicate=dup||spokenDup||(follow&&pm===null&&!one&&!explicitNone&&!!prior.duplicate);
  const verified=explicitNone||one||good||followCharter&&!/委託|代理/.test(clean)||follow&&pm===null&&prior.verified;
  const upper=p===null?null:A+(duplicate?Math.min(p,1):p);
  const count=upper!==null&&verified?(duplicate&&p>1?null:upper):null;
  const min=Math.floor(T/2)+1, V=get(num+'票(?:贊成|同意|可以|會不會過)')??get('(?:贊成|同意)'+num+'票');
  const charterVotes=followCharter?get(num+'票(?=[，,。；;]|$)'):null;
  let summary;
  const hypothetical=/(?:假如|萬一|可能|假設|若|如果)[^，,。；;]{0,16}(?:同一人|同一位|同一個人|同一名)/.test(clean);
  if(followCharter&&A>=min&&p===0){
   const needed=Math.ceil(A*2/3);
   summary='如果這場仍是原來應到'+T+'人的大會，'+A+'位核實親到已達'+min+'人門檻。按目前'+A+'人算，修章需至少'+needed+'票；'+(charterVotes===null||charterVotes>A?'請先核對本案有效贊成票。':charterVotes+'票'+(charterVotes<needed?'還差'+(needed-charterVotes)+'票。':'達票數門檻。'))+'不能事後補議程或補票，把沒過寫成通過。開會時能否依章程及議事規則用臨時動議提修章，與散會後補寫不同。';
  }else if(hypothetical&&duplicate&&p!==null&&p>1&&A+p>=min&&A+1<min){
   summary='應到'+T+'人，至少要'+min+'人。若兩份都由同一位合資格出席者拿，最多只計一份，最多出席'+(A+1)+'人，不能成會；若是分由不同會員依法代理，仍必須先查兩份真正有效，才可按有效出席數判定。';
  }else if(upper!==null&&upper>T)summary='你提供的最多有效出席超過應到人數，請核對名冊和委託份數有沒有重複計算。';
  else if(upper!==null&&upper<min||count!==null&&count<min){
   const observed=count??upper;
   summary='這場沒有過半，不能成會。應到'+T+'人，至少要'+min+'人。'+(duplicate?'同一人最多代理一人，即使其中一份有效，':'依目前提供資料，')+(count===null?'最多':'有效')+'出席'+observed+'人，不能把本次決算或其他議案記成通過。';
  }else if(count!==null){
   const threshold=Math.floor(count/2)+1;
   summary='應到'+T+'人，至少要'+min+'人。依你提供的有效數字，出席'+count+'人，已達出席門檻。'+(V===null?'是否通過還要看實際表決及適用門檻。':V>count?'同意票大於出席人數，先核對紀錄。':'若這項適用出席過半數，一般要'+threshold+'票；'+V+'票'+(V>=threshold?'達數字門檻，仍要核對適用程序。':'不足。'));
  }else summary='應到'+T+'人，至少要'+min+'人。本人已到'+A+'人'+(upper===null?'':'，按提供的代理資料最多可到'+upper+'人')+'。請只確認本次有幾份合法書面委託、是否由不同的合資格會員各收一份。';
  const refs=[cite('人民團體法第27條：會員大會成會、決議',27),cite('人民團體法第42條：每人限代理一人',42),{title:'人民團體會務輔導辦法第12、16條：紀錄與出席',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'}];
  if(followCharter)refs.push({title:'內政部：章程修正的臨時動議',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'});
  const steps=[['先算出席，再算票','依當次依法審定的有權名冊及本人／有效代理出席記載；同一受託人最多代理一人，不能事後補投或重複計入出席。紀錄應分別核對本人出席和有效代理，未成會就如實留存當天資料，依法另行召集。']];
  if(/年末|年終|年度|決算|收支報表/.test(t))steps.push(['年度決算不能寫成已通過','先完成監事查核並由合法會員大會議決，不能用理事試算或補簽替代。會議紀錄的30日報備從實際閉會起算，年度決算備查另依通過情形辦理。']);
  const proxyPriority=!followCharter&&(/會員(?:\(代表\)|代表)?大會|普通協會.*大會/.test(t)||follow&&/同場|同一場/.test(t))&&pm!==null&&pm>0&&(duplicate&&upper!==null&&upper<min||count!==null&&good&&/(?:書面委託|書面代理)/.test(t));
  return {direct:true,guarded:pendingWithoutPaper||followCharter||proxyPriority,proxyPriority,category:'一般協會｜大會有效出席',title:'有效出席要超過半數，不能只看簽到張數',summary,steps,refs,associationSpecialTallyContext:{plainQuorum:true,total:T,own:A,proxies:p,duplicate,verified},questionState:{focus:'plain-association-assembly-quorum'}};
 }
 if(typeof module==='object'&&module.exports){module.exports=route;module.exports.proxyExpulsion=proxyExpulsion;module.exports.plainAssemblyQuorum=plainAssemblyQuorum;module.exports.explicitEffectiveAssembly=explicitEffectiveAssembly;module.exports.plainSpecialProxy=plainSpecialProxy;module.exports.clearExpulsionTally=clearExpulsionTally;}else {root.verifiedClearExpulsionTally=clearExpulsionTally;root.verifiedAssociationSpecialTally=route;root.verifiedAssociationExpulsionTally=proxyExpulsion;root.verifiedPlainAssemblyQuorum=plainAssemblyQuorum;root.verifiedExplicitEffectiveAssembly=explicitEffectiveAssembly;root.verifiedPlainSpecialProxy=plainSpecialProxy;}
})(typeof window==='object'?window:globalThis);
