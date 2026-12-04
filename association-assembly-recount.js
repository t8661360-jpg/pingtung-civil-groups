(function(root){
'use strict';
const act=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const refs={
 meeting:act('人民團體會務輔導辦法第16條：會議成數與清查','D0020094',16),
 vote:act('人民團體法第27條：大會出席與特別決議','D0050091',27),
 election:act('人民團體選舉罷免辦法第20條：選務清查與散會','D0050093',20),
 succession:act('人民團體選舉罷免辦法第17條：遞補與補選','D0050093',17),
 minutes:act('人民團體會務輔導辦法第12條：大會紀錄備查','D0020094',12)
};
const num='[0-9零〇一二兩三四五六七八九十百千]{1,8}';
const digits={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'').replace(/(?<=\d),(?=\d{3}(?!\d))/g,'');
function number(s){
 if(!s)return null;
 if(/^\d+$/.test(s)){const a=Number(s);return a>=0&&a<=1000000?a:null;}
 if(/[0-9]/.test(s))return null;
 if(/[百千][一二兩三四五六七八九]$/.test(s))return null; // colloquial shortcut: e.g. 一百二 may mean 102 or 120
 if(!/[十百千]/.test(s)){const a=Number([...s].map(ch=>digits[ch]).join(''));return a<=1000000?a:null;}
 let n=0,tail=null;
 for(const ch of s){
  const v=digits[ch]; if(v>=10){n+=(tail??1)*v;tail=null;}else{tail=v;}
 }
 return n+(tail??0);
}
function field(t,patterns){
 for(const p of patterns){const r=t.match(new RegExp(p.replaceAll('<n>','('+num+')')))?.[1];const a=number(r);if(a!==null)return a;}
 return null;
}
function rawCounts(t){
 const total=field(t,['(?:應出席|應到|應出席總人數|核定應到)(?:人數)?(?:是|為|有|共|[:：])?<n>(?:個|位|人|名)?','<n>(?:個|位|人|名)?(?:人)?(?:應出席|應到)']);
 const sign=field(t,['(?:原先|最早|開會時|本來)?簽到(?:人數)?(?:是|有|共|[:：])?<n>(?:個|位|人|名)?','報到(?:人數)?(?:是|有|共|[:：])?<n>(?:個|位|人|名)?','<n>(?:個|位|人|名)?(?:人)?簽到']);
 const now=field(t,['(?:依法)?(?:重新)?(?:清查|清點|重新點)(?:後)?(?:結果)?(?:在場|實到|只剩|剩下|剩|還有|為|是|有|共|[:：]){0,3}<n>(?:個|位|人|名)?','(?:後來|如今|重新)?(?:只剩|在場|實到|剩下)(?:只|僅|有|是|為|[:：])?<n>(?:個|位|人|名)?','<n>(?:個|位|人|名)在場']);
 return {total,sign,now};
}
function counts(t){
 return t.split('補充:').reduce((old,chunk)=>{
  const next=rawCounts(chunk);return {total:next.total??old.total,sign:next.sign??old.sign,now:next.now??old.now};
 },{total:null,sign:null,now:null});
}
const numericText=new RegExp('^(?:(?:補充|法定|現在|開會當時|原簽到|原本|有|是|為|共|正好|只|還|當場|重查|重新|已清查|清查|清點|後|結果|剩下|只剩|在場|簽到|應到|應出席|實到|人數|人|位|名|個|[，,；;、。:：])|'+num.replace("{1,8}","")+')+$');
function isCountReply(q){
 const t=norm(q);
 return t.length>0&&t.length<=63&&new RegExp(num).test(t)&&/應到|應出席|清點|清查|只剩|在場|實到|簽到/.test(t)&&numericText.test(t);
}
const general=['先分清應到名冊、簽到與合法清點','依會務輔導辦法第16條，應到人數按依法確定的名冊及資格，不因會中離席或請假就改少；開會的出席人數通常以簽到或報到計。出席者提出清查出席人數動議後，由主席交付現場表決，通過才清點在場人數；選舉或罷免另按人民團體選罷辦法第20條。'];
const notPassed=['若清查動議沒有通過','未通過清查動議，不能把口頭估計的剩餘在場人數直接當作依法清查結果，也不因有人離席就必然散會。依簽到或報到及合法委託先核開會基準與現場程序、把動議經過寫入紀錄；若成會或表決有爭議，記載異議並查證，不保證後續決議當然有效。下一次清查動議若依法通過，再按結果辦。'];
const short=['清查後不足，主席應立即宣布散會','這場不能再表決除名、修章或做補選，不能等幾位回來後在同一已應散會的會議補票；未完成事項須擇日依法召集。先前已依程序完成表決的議案，不因後來離席就一律自動無效，請分開審核涉及異議的案子。'];
const qualified=['仍成會時，除名和修章各算自己的同意票','依人民團體法第27條，除名和修章分別要依法計算的出席者三分之二以上同意；除名仍要符合事由及章程。不能把兩案合算，也不能把三分之二當作補選的當選門檻。'];
const filling=['補選之前先分遞補和選舉','理事、監事確有出缺，原則先按順序遞補具資格的候補；依選罷辦法第17條，遞補後未達章程所定名額三分之二，才依該條補選足額。實際補選依選務程序和議程，不用修章、除名的同意比例替代。'];
const recording=['紀錄如實寫下清查與未表決事項','記原始應到、簽到、清查動議及結果、主席何時宣布散會、哪些議案已處理或未表決。依會務輔導辦法第12條，大會紀錄閉會後30日內報主管機關備查並自行留存；不是補做簽到或把沒投的案子記成通過。'];
function route(q){
 const raw=String(q??'').trim(),t=norm(raw);
 if(!t||t.length>340||!/協會|社會團體|人民團體/.test(t)||!/會員(?:[（(]?代表[）)]?)?大會|會員代表會議|協會.{0,6}大會/.test(t)||/不是會員大會|不是大會|理事會不是|合作社|信合社|公會|工會|農會|漁會|管委會|校務/.test(t))return null;
 if(!/先離席|離席|離場|清點|清查|重新點人|中途走/.test(t)||!/應到|人數|表決|投票|修章|除名|補選|紀錄|出席|候補|人數/.test(t))return null;
 const suffix=t.match(/清查狀態確認:(已依法通過並清點|尚未依法通過)/)?.[1];
 const denied=suffix==='尚未依法通過'||(!suffix&&/動議.{0,9}(?:沒有通過|沒過|沒通過|未通過|被否決)|尚未.{0,6}(?:通過清查|通過清點|清查表決)|沒(?:有)?通過.{0,7}(?:動議|清查)|沒有.{0,6}(?:清查|清點)動議/.test(t));
 const pass=suffix==='已依法通過並清點'||(!denied&&/依法(?:重新|再次|再|已經?|當場)?(?:清查|清點)(?:後|只剩|結果|剩下|在場)|已依法(?:清查|清點)|(?:清點|清查).{0,7}動議.{0,7}(?:已通過|有通過|通過了|通過後|通過並)|通過.{0,5}(?:清點|清查)動議|動議通過後.{0,5}(?:清點|清查)/.test(t));
 const c=counts(t);const valid=c.total!==null&&c.total>0&&c.now!==null&&c.now<=c.total;
 const min=c.total&&Math.floor(c.total/2)+1;
 const missing=pass&&!valid;
 const qShort=valid&&pass&&c.now<min;
 const amendments=/除名|修章|改章程|修改章程/.test(t), election=/補選|候補|遞補|選舉/.test(t), minutes=/紀錄|記錄|備查|報縣府/.test(t);
 const head=qShort?'依法清點後在場不足，這場大會要散會':valid&&pass?'依法清點後仍過半，才可依各議案規則往下辦':denied?'清查動議沒通過，不等於已重新計算':'先確認清查動議與出席人數，再決定是否繼續';
 const data=pass&&valid?['依你提供的清點結果','應到'+c.total+'人，過半至少'+min+'人；依法清查後有'+c.now+'人在場。'+(qShort?'未達成會人數。':'仍達成會門檻。'+(amendments?'若此次依法以'+c.now+'人計出席，除名及修章各至少需'+Math.ceil(c.now*2/3)+'票同意。':''))]:null;
 const summary=qShort?('清查後只剩'+c.now+'人，少於門檻'+min+'人，主席應宣布散會。這場不能再補票、表決除名或修章，也不能接著補選。'):valid&&pass?('清查後'+c.now+'人達'+min+'人的門檻；不同議案各照自己的表決或選務規則。'):denied?'未依法通過清查動議時，別把離席人數直接從應到名冊或法定成會基準扣掉。':'是否可繼續，要看是否已依法通過清查、清點後仍有多少人在場。';
 const choices=!pass&&!denied&&raw.length<=245?[
  {label:'已依法通過動議並清點',question:raw+'；清查狀態確認：已依法通過並清點。'},
  {label:'未通過清查動議',question:raw+'；清查狀態確認：尚未依法通過。'}
 ]:[];
 const need=missing?[['只補沒給的清查數字','請'+(c.total===null?'補核定應到人數':'保留已知的應到'+c.total+'人')+'，以及'+(c.now===null||(c.total!==null&&c.now>c.total)?'按合法程序清點後的在場人數':'已知清點後'+c.now+'人在場')+'。例如「應到100人，清查後49人」；如已提供其中一個，只補另一個即可。']]:[];
 return {direct:true,category:'協會大會｜離席、成會與各議案',title:head,summary,steps:[general,...(data?[data]:[]),...(qShort?[short]:[]),...(denied?[notPassed]:[]),...(!qShort&&amendments?[qualified]:[]),...(!qShort&&election?[filling]:[]),...(minutes?[recording]:[]),...need],
 refs:[refs.meeting,refs.vote,...(election?[refs.election,refs.succession]:[]),...(minutes?[refs.minutes]:[])],questionState:{focus:'compound'},followQuorumCounts:missing,...(choices.length?{choiceHeading:'清查出席人數的動議，有依法通過嗎？',choices}:{})};
}
// A signed proxy may already be part of the count. Never add it twice.
function routeProxyQuorum(q,prior){
 const t=norm(q), reset=/^(?:那我)?(?:換個問題|換一題|另問|新題|換題|改問別的)/.test(t);
 const association=/一般協會|普通協會|社區(?:發展)?協會|一般社會團體|(?:我們|本)協會/.test(t);
 const old=!reset&&prior?.explicitProxyQuorum?prior:null;
 if(!t||t.length>280||!/(?:代理|委託|請人代|託人)/.test(t)||!/(?:成會|過半|能開|可以開|能不能開|能投|可以投|能表決|表決|普通決議|通過|人數夠)/.test(t))return null;
 if(/合作社|信合社|公會|工會|農會|漁會|管委會|社團法人|理事會|監事會|修章|章程|罷免|選舉|補選|投票權|除名|清查|清點|離席|試收|調費|備查|多久|期限|怎麼填|接觸|個資|簽名電話|會址/.test(t))return null;
 if(!((association&&/大會|開會/.test(t))||(old&&!reset&&/更正|其實|不是|已經|我說|是含|還是/.test(t))))return null;
 const total=field(t,[
  '(?:應到|應出席|具表決權的會員有|(?:一般|普通|我們|本)協會(?:有)?會員(?:共|有)?|會員(?:共|有))<n>(?:個|位|名|人)',
  '<n>(?:個|位|名|人)(?:有表決權|應到|具資格|有效會員|會員)',
  '(?:一般|普通|我們|本)協會(?:有|共)?[，,、]?<n>(?:個|位|名|人)(?=[，,、；;]|$)'
 ])??old?.total;
 const attendance=field(t,[
  '(?:本人|親自|親自到場的)(?:來|到場|出席|到|有|共)?<n>(?:人|名|位|個)',
  '(?:現場|到場|出席|簽到|報到)(?:人數)?(?:有|為|共|算|是)?<n>(?:個|位|人|名)',
  '<n>(?:個|位|人|名)(?:本人來|親自到場|出席|到場|有來|已經包括|本來就含|已經算)'
 ])??old?.actual;
 if(!Number.isInteger(total)||!Number.isInteger(attendance)||total<1||attendance>total)return null;
 const included=/(?:已經|本來|原本)?(?:包括|包含|含(?:在|有)|已含|已算|算進去).{0,10}(?:代理|委託)|(?:代理|委託).{0,10}(?:已算在|包含在|含在|已經算進)|(?:已經包括|本來就含).{0,5}(?:代理|委託)/.test(t.replace(/(?:不|沒)(?:包括|包含|含在|含有)/g,'不計入'));
 const amount=field(t,[
  '(?:另外有|另外還有|另有|再加|外加|還要加)(?:了|上|算)?<n>(?:份|張|筆|個|位|名)(?=.{0,12}(?:委託|代理|寫委託書))',
  '<n>(?:份|張|筆)(?:合法的?|有效的?)?(?:書面的?)?(?:代理|委託)(?:是)?(?:另外算|加在外面|另計)'
 ]);
 const distinct=/(?:不同人|分給不同人|由不同(?:的)?會員|每(?:個)?人(?:只|各)(?:受|代|拿|收)?一份|一人一份|分別委託)/.test(t);
 const verified=/(?:已核對|均有效|合法的?書面|有效的?書面|(?:合法|有效)(?:代理|委託))/.test(t)||(/書面委託|委託書/.test(t)&&distinct);
 const disputed=/同一(?:個)?(?:人|會員).{0,8}(?:兩|二|2|多)份|(?:兩|二|2)份.{0,9}(?:同一人|同一會員)|沒簽|無效|未核|還沒核|不確定|不知道|沒有書面|不是不同人|還沒核驗/.test(t);
 const opposite=/不是另外加|不用再加|不是外加|不能再加/.test(t);
 const separate=!included&&!opposite&&verified&&!disputed&&amount>0&&amount<=attendance&&attendance+amount<=total;
 const known=included&&!disputed||!!separate;
 const effective=separate?attendance+amount:attendance;
 const minimum=Math.floor(total/2)+1;
 const pass=effective>=minimum;
 const refsLocal=[refs.vote,act('人民團體法第42條：書面委託限一人','D0050091',42),refs.meeting];
 const steps=[['先核對有效出席','出席以依法的簽到或報到為準。書面委託限由同團體合資格會員擔任，每一位受託人只可代理一人；同一人的出席資格不重複計。']];
 if(known&&pass&&/普通決議|一般議案|贊成|幾票|過幾票|決算/.test(t))steps.push(['一般議案另算同意票',`如果是一般議案的贊成／反對表決，以${effective}名有效出席計，過半至少需${Math.floor(effective/2)+1}票贊成。成會不等於議案已通過。`]);
 if(/決算/.test(t)){
  steps.push(['年度決算不是到場就自動通過',known&&!pass?'這場未成會，不能表決年度決算，也不能把決算寫成通過。決算仍先送監事會審核，再依法提會員大會表決。':'年度決算先送監事會審核，連同審核結果提會員大會依法表決，不因成會就自動通過。']);
  refsLocal.push(act('人民團體法第34條：年度預算及決算','D0050091',34));
 }
 const summary=!known?`應到${total}人，成會須至少${minimum}人。先確認${attendance}人是含代理的有效出席，還是只有本人；同一人收多份、尚未核驗的委託不要先全算進去。`:
  separate?`${attendance}人親自到場＋${amount}名有效代理＝${effective}人；應到${total}人，成會至少${minimum}人，${pass?'已達成會門檻，可以進行議案。':'未達成會門檻，不能表決。'}`:
  `${attendance}人已含代理，不再加一次。應到${total}人，成會至少${minimum}人，${pass?'已達成會門檻，可以進行議案。':'未達成會門檻，不能表決。'}`;
 return {direct:true,category:'一般協會｜會員大會成會',title:'先把本人出席和有效代理算清楚',summary,steps,refs:refsLocal,initialAssemblyContext:{total,actual:attendance,explicitProxyQuorum:true},questionState:{focus:'cross-initial-assembly-quorum'}};
}
function taggedCounts(ne){
 const paired=ne.match(new RegExp('(?:^|[^0-9零〇一二兩三四五六七八九十百千])('+num+')[名位人個](?:依法)?(?:應出席|應到)[,，、;；。]?(?:其中|實際有|現場有|共有)?('+num+')[名位人個](?:會員)?(?:確實|實際|有效|親自)?(?:出席|到場|到會)'));
 return paired&&!/不是.{0,6}(?:應到|應出席)|更正.{0,12}(?:不是|並非)|大約|將近|大概|約有|不確定/.test(ne)&&number(paired[1])>0&&number(paired[2])!==null&&number(paired[2])<=number(paired[1])?paired:null;
}
function routePairedCharter(q){
 const t=norm(q);
 if(!/一般協會|普通協會|社會團體|社團法人/.test(t)||!/修章|改章程|修改章程|修正章程|變更章程/.test(t)||/合作社|信合社|公會|工會|委託|代理|補選|改選|除名|罷免|清點|清查|理事會|監事會|不確定|還沒確定/.test(t)||!taggedCounts(t))return null;
 return routeInitial(q,null);
}
function routeInitial(q,prior){
 const raw=norm(q),isReset=/^(?:那我)?(?:換個問題|換一題|另問|新題|換題|改問別的)[,。;:!?]?/.test(raw);
 const t=raw.replace(/^(?:那我)?(?:換個問題|換一題|另問|新題|換題|改問別的)[,。;:!?]?/,'');
 if(!t||t.length>380)return null;
 const proxyQuorum=routeProxyQuorum(q,prior);
 if(proxyQuorum)return proxyQuorum;
 if(prior?.explicitProxyQuorum)prior=null;
 const pick=t.match(/^協會出席筆數確認:(included|personal)$/)?.[1];
 const ne=t.replace(/(?:不是|並非)(?:一般)?(?:合作社|公會|理事會|監事會)(?=$|[,。;:!?]|而是)/g,'');
 if(/合作社|社員(?:代表)?大會|理事會.{0,7}(?:應到|出席)|(?:是|問的是|要開)理事會|(?:是|問的是|要開)監事會|工會|公會|農會|漁會|管委會|公寓|公職|召集人|視訊|清查|清點|離席|離場|中途走/.test(ne))return null;
 const org=/協會|學會|社會團體|人民團體|社團法人/.test(ne);
 const assembly=/會員(?:代表)?大會/.test(ne);
 const charter=/修章|改章程|修改章程|章程.{0,5}(?:改|修正|變更)|變更章程/.test(ne);
 const dues=/調費|調會費|改會費|試收|新會費|收新費|常年會費|會費.{0,5}(?:調|變更|提高|下修)/.test(ne);
 const ordinary=/普通(?:案|議案|決議)|一般(?:案|議案|決議)/.test(ne);
 const opening=/能不能開會|可以開會|可不可以開會|大會算有開成|能成會|能否成會|可以做決定|可不可以做決定|能開會表決|能不能表決|可不可以表決|可以表決|算不算成會|要幾票|幾票才會過/.test(ne);
 const special=/除名|解散|處分財產|罷免|改選|補選|重召|重新通知|通訊|視訊|理事會|監事會|改期|日期|個資|章程/.test(ne);
 const plain=(org&&(assembly||/大會/.test(ne))&&opening&&!special);
 const issue=charter||dues||plain;
 const follow=!isReset&&prior&&/^(?:那|所以|如果|補充|更正|已經|是不是)/.test(ne)&&(/試收|代理|委託|又來|核備|記錄|紀錄/.test(ne)||prior.plain&&ordinary&&opening&&!special)&&ne.length<=120;
 if(pick&&(!prior||isReset))return null;
 if(!pick&&!follow&&!((org||assembly)&&issue))return null;
 // Recognize both labelled counts first. In “100名應出席51名確實出席”,
 // the word 應出席 describes 100, not the immediately following 51.
 const checkedPair=taggedCounts(ne);
 const total=(checkedPair?number(checkedPair[1]):null)??field(ne,[
  '(?:應出席|應到|名冊)(?:的)?(?:會員人數|人數)?(?:共|上有|有|是|為|[:：])?<n>(?:個|位|名|人)',
  '<n>(?:個|位|名|人)(?:有效|具資格|有資格|合資格|有權|具表決權|有投票權|合格|應到|應出席)(?:的)?會員',
  ...(plain?['(?:可以投票|有表決權|有投票權)(?:的)?(?:會員)?(?:有|共|是)<n>(?:名|位|人|個)','<n>(?:個|位|名|人)(?:人)?(?:算|是|為)分母']:[]),
  '(?:有權|合資格|合格|具資格|具表決權)(?:的)?會員(?:一共|有|共|是)<n>(?:名|位|人|個)',
  ...((assembly||org)?['<n>(?:個|位|名|人)(?:有表決權|有投票權|有權|具表決權)(?=$|[,;。!?、]|會員)']:[])
 ])??((follow||pick)?prior.total:null);
 const halfText=plain&&total!==null&&total%2===0&&/來了剛好一半|只有一半出席|正好一半出席|出席剛好一半|剛好一半到/.test(ne)&&!/不是剛好一半|不是只有一半/.test(ne)?total/2:null;
 const plainActual=(plain||((follow||pick)&&prior.plain))?field(ne,['(?:只有|才|實到是|只有實到)<n>(?:個|位|名|人)(?:會員)?(?:到|來)','(?:實到|親自到|這場到了)(?:有|是|只|為)?<n>(?:個|位|名|人)','<n>(?:個|位|名|人)(?:會員)?(?:出席|到場|報到|簽到)']):null;
 const actual=(checkedPair?number(checkedPair[2]):null)??plainActual??halfText??((plain&&!charter&&!dues)?null:field(ne,[
  '(?:剛好|只有|有|當天|開場|現場|當日|實到|實際出席|實際|記載|出席|報到|簽到|只到){1,4}<n>(?:個|位|名|人)(?:會員)?(?:出席|到場|報到|簽到|人|$|[,;。!?]|可以|可不可以)',
  '<n>(?:個|位|名|人)(?:會員)?(?:出席|到場|報到|簽到|到(?=[,;。!?和及、]|$))',
  ...(plain?['(?:只有|才|實到是|只有實到)<n>(?:個|位|名|人)(?:會員)?(?:到|來)']:[]),
  '(?:已出席|實到|實際出席|出席|報到|簽到)(?:人數)?(?:是|為|有|共|只有|[:：])?<n>(?:個|位|名|人)'
 ]))??((follow||pick)?prior.actual:null);
 if(total===null||actual===null||total<1||actual>total)return null;
 const limit=Math.floor(total/2)+1;
 const explicitNo=/(?:未(?:經|辦|做|完成)|沒有|還沒|未在法院|沒有法院)(?:向法院|在法院|法院)?(?:辦理|辦)?.{0,2}法人登記|沒有(?:辦理|辦)?法院登記|未辦法院登記|沒去法院登記|只有.{0,5}立案|僅立案|非法人協會/.test(ne);
 const explicitYes=/已.{0,5}(?:登記為社團法人|法人登記)|社團法人|有法院(?:的)?法人登記/.test(ne)&&!explicitNo&&!/不確定|還不知道/.test(ne);
 const legalType=explicitNo?'filed':explicitYes?'registered':((pick||follow)?prior.legalType:'unspecified');
 const withProxy=!/沒有委託|沒有代理|全都本人到|都本人到|未含代理/.test(ne)&&(/代理|委託/.test(ne)||!!((pick||follow)&&prior.withProxy));
 const duplicate=/(?:同一|同個|同一位)(?:個)?(?:會員|人|代表).{0,8}(?:兩|二|2|三|3)份|(?:兩|二|2|三|3)份委託.{0,8}(?:同一|同個)(?:會員|人|代表)|一人.{0,5}(?:收|拿|帶|代理)(?:兩|二|2|三|3)份/.test(ne)||!!((pick||follow)&&prior.duplicate);
 const separate=field(ne,['(?:另有|另外有|另計|另算)<n>(?:張|份|筆)(?:有效|合法)(?:書面)?(?:委託|代理)','<n>(?:張|份|筆)(?:有效|合法)(?:書面)?(?:委託|代理)(?:是)?(?:另外算|另算|另計|不含在)']);
 const basisIncluded=/已含(?:有效)?(?:代理|委託)|包含(?:有效)?(?:代理|委託)|含(?:有效)?(?:代理|委託)人數/.test(ne);
 const basisPersonal=/不含(?:有效)?(?:代理|委託)|只有本人|全是本人|都是親自到/.test(ne);
 const additive=!pick&&!basisIncluded&&!duplicate&&separate!==null&&separate>0&&separate<=actual&&actual+separate<=total&&!/待確認|還沒核對|只是照片|忘了簽|同一.{0,5}(?:代理|受託)|不確定/.test(ne);
 const proxyBasis=pick||(additive?'separate':basisPersonal&&!basisIncluded?'personal':basisIncluded&&!basisPersonal?'included':follow&&prior.proxyBasis!=='separate'?prior.proxyBasis:null);
 const included=proxyBasis==='included',personal=proxyBasis==='personal';
 const effective=additive?actual+separate:actual;
 const scope=org||(!isReset&&(pick||follow)&&prior.org)?'':'若你指的是一般社會團體的會員大會，';
 const needsProxy=withProxy&&!included&&!personal&&!additive&&actual<=limit;
 const decisions=dues||!!((pick||follow)&&prior.dues),isCharter=charter||!!((pick||follow)&&prior.charter);
 const normalOnly=(plain||((follow||pick)&&prior.plain))&&!dues&&!charter&&!prior?.dues&&!prior?.charter;
 let summary=scope+(additive?('依你說的分開計算，'+actual+'人親自到場＋'+separate+'名有效代理＝'+effective+'人，應到'+total+'人，成會至少需'+limit+'人。'+(effective>=limit?'可進入議案，但修章仍要另外算同意票。':'還沒過半，不能表決。')):needsProxy?`應到${total}人，至少${limit}人才能成會。現有${actual}人，先確認是否已含有效代理；沒確認達門檻前，不先表決或補簽到。`:
  personal&&actual<limit?`這${actual}人未含代理，至少需${limit}人。只有當場有效代理依法計入後達門檻才可表決；目前不能先投。`:
  actual<limit?`不能。應到${total}人，至少${limit}人才能成會。現在${actual}人${actual*2===total?'只是剛好一半，不是過半':'不足過半'}，不能先表決、拆案表決或事後補簽到。`:
  `應到${total}人，至少${limit}人才能成會。若${actual}人均依法計入，出席門檻已達；這不等於修章或新會費已經通過。`);
 if(normalOnly)summary=summary.replace('這不等於修章或新會費已經通過。','成會不代表任何議案已通過。');
 const steps=[['成會先於議案，按當時有效出席','依人民團體法第27條，一般會員（代表）大會須過半數出席。核對有權應出席名冊、簽到或報到及有效代理；不足時先不作決議，依適用程序重新通知開會，不在事後補造簽到。']];
 if(normalOnly&&ordinary&&effective>=limit&&!needsProxy)steps.push(['普通案另算同意票','如果本案採出席過半同意，以依法計入的'+effective+'人計，至少要'+(Math.floor(effective/2)+1)+'票同意。人民團體法第27條也有較多數同意的情形，仍須依議案及章程有效的表決方式判斷；這不是修章、除名或選舉的門檻。']);
 if(withProxy)steps.push(['一人最多代理一名，不把兩份直接都計入','一般社會團體依第42條，不能親自出席者可書面委託其他合資格會員（代表），受託人只能代理一人。核對委託書適用的會期、授權及當時受理紀錄；'+(duplicate?'同一人持兩份不能兩份都算。未確認哪份可計前，不自行指定。':'只計本次依法有效的代理。')]);
 if(isCharter)steps.push(['成會後才分別算修章門檻',legalType==='filed'?'一般僅立案的社會團體，修章須出席者至少三分之二同意。若地址本來沒有寫入章程，先區分會址異動是否需要修章。':legalType==='registered'?'已登記社團法人依民法第53條，會議途徑須過半出席且出席者至少四分之三同意；或另走全體至少三分之二的合法書面同意，不混算。':'一般未法院登記修章須出席者至少三分之二同意；若已在法院完成社團法人登記，民法第53條門檻不同。這不改變只到一半未成會的結論。']);
 if(additive&&effective>=limit&&isCharter)steps.push(['修章的票另算',legalType==='filed'?'若依法以'+effective+'人計出席，至少要'+Math.ceil(effective*2/3)+'票同意。':legalType==='registered'?'若採會議途徑且依法以'+effective+'人計出席，至少要'+Math.ceil(effective*3/4)+'票同意。':'若依法以'+effective+'人計出席，僅立案團體至少需'+Math.ceil(effective*2/3)+'票；已登記社團法人採會議途徑至少需'+Math.ceil(effective*3/4)+'票。']);
 if(checkedPair&&!withProxy&&effective>=limit&&isCharter&&legalType!=='unspecified'){
  const votes=field(ne,['<n>票(?:有效)?(?:贊成|同意)','(?:同意|贊成)(?:有|是|共)?<n>票']);
  const threshold=legalType==='registered'?Math.ceil(effective*3/4):Math.ceil(effective*2/3);
  if(votes!==null&&votes<=effective)steps.push(['另算同意票，未確認程序不能直接報通過',`若依法以${effective}人計出席，至少須${threshold}票同意；所述${votes}票${votes>=threshold?'就數字達標':'不夠'}。仍須核對召集、章程、議事程序及計票是否有效。`]);
  if(/臨時動議|(?:議程|通知).{0,10}(?:沒列|未列)|動議要改章程/.test(ne)){
   steps.push(['原議程沒列，不等於可以跳過會議程序','內政部函釋：合法召集的會員大會，可依議事程序提出修章臨時動議。先確認原通知與召集合規，留存提案和票數；若依法通過，章程異動於三十日內報核備（人民團體法第54條）。']);
  }
 }
 if(decisions)steps.push(['新額不要先試收','會費標準及繳法按有效章程，經大會依法通過並報主管機關核備後才依生效日實施；涉及章程修訂時另依法辦理。']);
 if(/紀錄|記錄|備查/.test(ne))steps.push(['紀錄寫真實人數與處理結果','記載應出席、實際出席、有效代理的核驗及未成會或未表決狀況；不能把未表決事項記成通過。再向原主管機關確認該類紀錄送件方式。']);
 return {direct:true,category:normalOnly?'協會大會｜出席與普通議案':'協會大會｜成會、修章及會費',title:effective<limit?'半數不算過半，先核對大會能否成會':'先確認成會，再另算議案表決',summary,steps,
  refs:[refs.vote,refs.meeting,...(checkedPair&&isCharter&&/臨時動議|(?:議程|通知).{0,10}(?:沒列|未列)|動議要改章程/.test(ne)?[
 {title:'內政部：合法大會得提修章臨時動議',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'},
 act('人民團體法第54條：章程報核備','D0050091',54)]:[]),...(withProxy?[act('人民團體法第42條：書面代理','D0050091',42)]:[]),...(isCharter&&legalType!=='filed'?[act('民法第53條：社團法人另計修章','B0000001',53)]:[]),...(decisions?[act('人民團體法第33條：會費標準','D0050091',33),act('社會團體財務處理辦法第14條','D0050097',14)]:[])],
  ...(needsProxy?{choiceHeading:'已報到人數有含有效代理嗎？',choices:[{label:'已包含有效代理',question:'協會出席筆數確認:included'},{label:'都是本人，未含代理',question:'協會出席筆數確認:personal'}]}:{}),
  initialAssemblyContext:{total,actual,org:!scope,legalType,withProxy,duplicate,proxyBasis,dues:decisions,charter:isCharter,plain:normalOnly},questionState:{focus:'cross-initial-assembly-quorum'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,counts,isCountReply,routeInitial,routeProxyQuorum,routePairedCharter};return;}
root.verifiedAssociationAssemblyRecount=route;
root.verifiedInitialAssociationQuorum=routeInitial;
root.verifiedOrdinaryProxyQuorum=routeProxyQuorum;
root.verifiedPairedCharterQuorum=routePairedCharter;
root.isAssemblyRecountReply=isCountReply;
})(typeof window!=='undefined'?window:globalThis);
