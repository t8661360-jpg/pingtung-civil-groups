(function(root){
'use strict';
const law=(title,code,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const people=n=>law('人民團體法第'+n+'條','D0050091',n), trade=n=>law('商業團體法第'+n+'條','D0050100',n);
const rule=n=>law('商業團體法施行細則第'+n+'條','D0050101',n);
const election=law('人民團體選舉罷免辦法第7條','D0050093',7);
const labels={association:'一般社會團體／協會',commerce:'商業同業公會',profession:'職業團體（非勞工工會）'};
const aliases={
 commerce:/商業(?:同業)?公會|做生意的同業公會|商業行號的公會/,
 profession:/職業團體|自由職業(?:者的)?公會|職業公會/,
 association:/一般(?:社區)?協會|社區(?:發展)?協會|社會團體|普通協會|我們協會|自家協會|跟協會|和協會|與協會|協會(?:大會|會員|那邊|理事會)|協會和|協會跟|協會與/
};
const errors=/工業(?:同業)?公會|職業工會|勞工工會|(?<!職)工會|信用合作社|合作社|農會|漁會|教師會|教育會|國際公會|律師公會|醫師公會|社團法人|宮廟/;
const normalize=t=>String(t??'').normalize('NFKC').replace(/\s/g,'');
function quant(s){
 const value=x=>{if(/^\d+$/.test(x))return +x;const d={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};const k=x.indexOf('十');return k<0?d[x]:(k?d[x[0]]:1)*10+(x.slice(k+1)?d[x[k+1]]:0);};
 const rx='(\\d{1,5}|[一二兩三四五六七八九]?(?:十[一二兩三四五六七八九]?)|[零一二兩三四五六七八九])';
 const scan=(pre,post)=>{const m=s.match(new RegExp(pre+rx+post));return m?value(m[1]):null;};
 const total=scan('(?:應出席(?:人數(?:各為)?|各有)?|應到(?:有|各為)?|應該到|各有|原本應到|預計應到|總共|全體(?:會員代表|會員)(?:各有|有)?)','(?:個|位|名|人)?(?:應到|應出席)?')
   ??scan('','(?:個|位|名|人)(?:應到|應出席)');
 const oralGuild=aliases.commerce.test(s)&&!/法人的協會|一般協會|職業公會|工業同業公會/.test(s);
 const explicitBefore=oralGuild?scan('','(?:個人?|位|名|人)?(?:會員代表|會員)?(?:親自(?:到場|出席|來|到)|親到|本人(?:出席|到場|到|有來))'):null;
 // A compact column pair such as「60人親到30」gives the personal count after its label.
 // Do not read an unrelated count before「親到」as the people physically present.
 const compactPresent=oralGuild?scan('(?:全體(?:代表|會員)?|應出席|應到|總共|當場|大會|[,、;:]|^)(?:[0-9]{1,5}|[一二兩三四五六七八九十]{1,3})(?:人|位|名|個)?(?:會員代表|代表|會員)?(?:親到|親自出席|親自到場)(?:有)?','(?:人|位|名|個)?(?=$|[,、;:.]|且|而|及|和|另|再|有|代理|委託|合計)'):null;
 const present=compactPresent??explicitBefore??scan('(?:親到(?:有)?|親自到場(?:有)?|親自出席(?:人數)?(?:有)?|現場實到(?:有)?|本人到(?:有)?)','(?:個|位|名|人)?')
   ??scan('','(?:個人?|位|名|人)?(?:會員代表|會員)?(?:親自(?:到|來|出席)|親到|本人(?:出席|到場|到|有來)|自己(?:來|到)|真的(?:到場|到了))')
   ??(oralGuild?scan('','(?:個|位|名|人)本人(?:有)?(?:來|到)(?=[,，。;；、]|場|會|$)'):null)
   ??(oralGuild?scan('(?:現場|當天實到)(?:只有|有)?','(?:個|位|名|人)(?:正式|有效|會員)?(?:會員)?代表(?=[,，。;；、]|在場|出席|有到|$)'):null);
 const papers=(/各(?:拿|帶|受託)(?:一|1)(?:張|份)/.test(s)?present:null)??scan('(?:委託(?:書|代理)?(?:有|共)?|手上有|拿到|帶來|送來|再加(?:上)?)','(?:份|張)(?:[，。！？、；,!?;:.]|$|(?:書面)?委託|代理)')
   ??scan('','(?:張|份)(?:有效|書面)?(?:委託書?|代理(?:書|單|票))')
   ??(oralGuild?scan('','(?:張|份)(?:合法|有效)(?:的)?(?:書面)(?:委託|代理)(?:書)?')??scan('','(?:張|份)(?:不同|各別)代表的委託書')??scan('(?:請人來代的(?:有|共)?|委託請人來的(?:有|共)?)','(?:份|張)')??scan('','(?:人|位|個)(?:請別人代到|請人來代|請別人代出席)(?=[,，。;；、]|$)'):null)
   ??(oralGuild?scan('(?:^|[,、;:]|且|而|及|和|另(?:有)?|再(?:加)?)(?:代理|委託書)(?:有|共|計)?','(?:份|張)?(?=$|[,、;:.!?]|皆|都|均|全|能|可|要|能否)'):null)
   ??((/各(?:拿|帶|受託)(?:一|1)(?:張|份)/.test(s))?present:null);
 return {total,present,papers};
}
function commercialSeat(raw,previous){
 const prefix=/^(?:更正|補充|那|如果|所以)/;
 const t=raw.replace(/(?:不是|並非)(?:職業工會|勞工工會|工會|工業(?:同業)?公會|一般協會)(?=而是|[,，。；;]|$)/g,'');
 if(!t||t.length>350||/(?:不是|並非)商業(?:同業)?公會|工業(?:同業)?公會|工會|職業公會|一般協會|合作社|股東會|分區預備|理事會|監事會|欠費|停權|修章|解職/.test(t))return null;
 const continued=previous?.case==='commercial-seat'&&prefix.test(t)&&!/另問|換題|下一個|另一場|不是同一/.test(t);
 const selected=t==='確認這一席已正式派定新代表'||t==='確認這一席尚未正式派定新代表';
 const orig=selected&&previous?.case==='commercial-seat';
 if(selected&&!orig)return null;
 if(!(orig||continued||aliases.commerce.test(t)))return null;
 const role=/原(?:會員)?代表|舊(?:會員)?代表|改派|派換|派定|換(?:會員)?代表|更換.{0,4}代表/.test(t);
 const ballot=/領(?:了|到)?(?:一張|那張)?(?:選)?票|拿(?:了|到)?(?:一張|那張)?(?:選)?票|選票|投票|投下|投入(?:票匭|票箱)|誰.{0,6}(?:能|可(?:以)?|有資格)投|哪.{0,4}能投|簽到.{0,5}算誰|哪(?:一|位)人投|只算誰|(?:還沒|並未|沒有)投/.test(t);
 const proxy=/委託書|書面委託|代理/.test(t);
 if(!orig&&!((role||continued)&&(ballot||proxy)))return null;
 const pending=/還沒(?:有)?(?:正式)?(?:完成|派定|改派|辦好|辦完)|尚未(?:正式)?(?:派定|改派)|沒有(?:正式)?派定|只(?:是|決定|說|想).{0,6}(?:要換|改派|想換)|辦理中/.test(t);
 const unsure=/不知(?:道)?|不確定|尚無法確認|文件.{0,8}沒看到/.test(t)&&!pending;
 const confirmed=/(?:已(?:經)?|確定)(?:被)?(?:正式)?(?:派定|改派|派換|更換)|正式(?:完成|辦完).{0,4}(?:派定|改派)|正式改派(?:了|完成)|改派已生效/.test(t);
 const state=pending?'pending':unsure?'unknown':confirmed?'confirmed':continued||orig?previous?.state||'unknown':'unknown';
 const withoutNo=t.replace(/(?:還沒|沒有|並未|未|沒)(?:有)?(?:把.{0,4})?(?:正式)?(?:投下去|投了|投票|投出|投入(?:票匭|票箱)?|投)/g,'');
 const cast=/已(?:經)?[^,;。]{0,9}(?:投下|投入票|投了|投進|投完)|已投(?:票)?(?:了|進|$)|票.{0,5}已(?:經)?投/.test(withoutNo);
 const issued=/(?:領|拿|發)(?:了|到|過)?(?:一張|那張|一份)?(?:選)?票|(?:領|拿)(?:了|到)?一張.{0,4}(?:沒|未)投/.test(t);
 const uncast=/(?:還沒|沒有|未|沒)(?:有)?(?:投|投入)|只領(?:票|了票)|只發(?:票|了票)/.test(t);
 const stage=cast?'cast':issued&&uncast?'unvoted':issued?'issued':(continued||orig)?previous.stage:undefined;
 // Keep broad count / proxy rules for questions that don't mention this seat's old or new holder or issued ballot.
 if(!(orig||continued)&&!issued&&!/選票/.test(t)&&/[0-9]+(?:人|位|張|份|席)/.test(t))return null;
 if(!(orig||continued)&&!/原(?:會員)?代表|舊(?:會員)?代表|新(?:會員)?代表/.test(t)&&!issued)return null;
 const steps=[
  ['先核一個席位的派定時間和名冊','帶公司派定文件、送交公會的紀錄及有效代表名冊給會務或選務人員核對。商業團體法第 16 條以新代表正式派定為準；同一席位不因新舊代表都到場而重複算出席或給票。'],
  ...(stage==='cast'?[['已投不記名票，不自行抽票或重投','立即向主席或選務人員說明並記錄異議，保留派定、簽到、領票及計票紀錄，查清投票當時的資格。不要從票匭猜是哪一張、要求重投或逕認全部選舉無效。']]:stage==='unvoted'||stage==='issued'?[['已領票，先查是否已投入','立刻請選務人員核對領票及簽到。若還沒投且是誤發，不使用或自行轉交該票，由選務人員依規收回、登記和核對是否可發給有權人，避免同席拿兩張。']]:[]),
  ...(proxy?[['書面代理和正式改派不同','仍有資格的原代表不能親到時，可以書面委託同一公會其他有資格的代表。每人至多代理一人，全場代理不得超過親到人數的一半。原代表已喪失資格時，不以他新出的委託書取代正式派定。']]:[])
 ];
 const summary=state==='confirmed'?'新代表已正式派定後，原代表不再有這一席的表決或選舉權；後續簽到、領票和投票以新代表的有效資格核對，不把兩人算兩席。':state==='pending'?'只有打算換人、沒有正式派定，原代表如仍具資格，這席仍由原代表行使；新的人先不能以換任為由簽到或領票。':'先確認公司有沒有正式派定、何時生效；此刻不要把新舊兩人都算進同一席，也先別多發一張票。';
 return {direct:true,category:'商業同業公會｜改派代表及發票',title:state==='confirmed'?'新代表已派定，同一席不能重複領票':state==='pending'?'尚未正式派定，原代表資格不會因打算改派就消失':'先核對是否正式派定，再決定同席誰可領票',summary,steps,refs:[trade(16),trade(18),...(proxy?[trade(19)]:[]),trade(29),law('人民團體選舉罷免辦法第25條','D0050093',25),law('人民團體選舉罷免辦法第26條','D0050093',26)],meetingProxyByOrgContext:{case:'commercial-seat',state,stage},questionState:{focus:'cross-commercial-guild-seat'},...(state==='unknown'&&!selected?{choiceHeading:'先確認這一席哪一位已正式派定',choices:[{label:'已正式派定新代表',question:'確認這一席已正式派定新代表'},{label:'尚未正式派定新代表',question:'確認這一席尚未正式派定新代表'}]}:{})};
}
function commercialGuest(raw,previous){
 if(!raw||raw.length>360||/[。；;](?:另問|換題|下一個問題|順便問)/.test(raw))return null;
 const fresh=/^(?:另問|換題|換一題|換個新問題|新題|新的一題|另外問)/.test(raw);
 raw=raw.replace(/^(?:另問|換題|換一題|換個新問題|新題|新的一題|另外問)[,、:：]?/,'');
 const t=raw.replace(/(?:不是|並非|不問|與.{0,4}無關)(?:職業工會|勞工工會|工會|工業(?:同業)?公會|職業公會|一般協會|(?:普通|一般|信用)?合作社(?:的)?(?:社員|代表)?)(?=[,，。；;]|$)/g,'');
 if(/工會|工業(?:同業)?公會|職業公會|合作社|農會|漁會|股東會|跨(?:公會|團體)|監事會(?:開會|列席)|理事會(?:開會|列席)/.test(t))return null;
 const explicit=aliases.commerce.test(t)&&(/(?:會員(?:代表)?大會|代表大會|公會.{0,4}(?:大會|開會)|(?:其他人|別人).{0,20}會員代表)/.test(t)||/會前|會場/.test(t)&&/投票/.test(t)&&/秘書處|安排座位/.test(t)&&!/理事會|監事會/.test(t));
 const employee=/(?:公司派我|員工|現任職員|公司職員|公司同事|內勤|同事|同仁|職員)/.test(t);
 const notRep=/(?:非|不是|不算|還不是|並非|未(?:正式)?(?:指派|派定|選派|指定)(?:成|為)?|沒(?:有)?(?:被)?(?:正式)?(?:指派|派定|選派|指定)(?:成|為)?)(?:該(?:會|公會)的?)?(?:會員)?代表|(?:沒|沒有|未)(?:被)?(?:正式)?(?:指派|派定|選派|指定)成?代表|未被(?:正式)?(?:派定|派任)(?=[,。；、]|$)|(?:別人|其他人)(?:當|做|為).{0,8}會員代表/.test(t);
 const guest=/列席|旁聽|一旁聽|進去聽|說幾句|講幾句|坐.{0,3}聽|發言|開口說明|解釋提案|上台說明|能進場|讓進|進得去|說明(?:一下|提案|議案)|情況說明/.test(t);
 const follow=!fresh&&previous?.case==='commercial-guest'&&/^(?:那|所以|更正|補充|如果|還是)/.test(t)&&!/(?:改問|另一個|另一場|資料|報稅|補助|簽到表)/.test(t)&&!(/已(?:正式)?(?:指派|派定|改派)|已經.{0,5}正式代表/.test(t))&&/列席|旁聽|發言|代投|改派|委託|說明|講一下|入場/.test(t);
 if(!(explicit&&employee&&notRep&&guest)&&!follow)return null;
 const steps=[
  ['列席和發言先分開問公會秘書處','先確認章程、議事規則與這場會議的安排：能不能以來賓身分列席、可在哪些議程發言、是否需事前申請或經主席同意。商業團體法沒有明定未派任員工能列席或發言；能進場也不等於可以發言。若未開放，可請正式代表轉述，或先問是否接受書面意見。'],
  ['沒有代表資格，不能代投或算進代表出席','即使被准許列席，仍不是會員代表，不算出席門檻，不能表決或領票代投。正式代表不能到，才由該代表以書面委託同一公會的其他會員代表，不是請同公司非代表的同事代投。'],
  ['需要代表權，才走公司正式改派','公司可依商業團體法第 16 條另行派定符合資格的人；新代表派定後，原代表喪失原資格。會前向公會確認應交文件、代表名冊及選務作業，不把口頭交代或來賓登記當成改派。']
 ];
 return {direct:true,category:'商業同業公會｜列席、發言及代理',title:'員工未被派為會員代表：先問能否列席或發言，不代投',summary:'先問公會秘書處兩件事：您能不能旁聽，以及能不能在指定議題上說明。這兩件事按章程、議事規則和本次安排確認，不是當然權利；未被派為會員代表，就算能列席也不能代投或算進代表出席。',steps,refs:[trade(11),trade(16),trade(18),trade(19),trade(29)],meetingProxyByOrgContext:{case:'commercial-guest'},questionState:{focus:'cross-commercial-guild-guest'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}

function commercialBoardDeparture(q,prior){
 const raw=normalize(q);
 if(!raw||raw.length>290||/^(?:換題|另問|改問|新題)|工業(?:同業)?公會|職業公會|工會|合作社|一般協會|社會團體|聯席|罷免|解職|解任|改選|選舉|辭職|出售|處分/.test(raw))return null;
 const explicit=aliases.commerce.test(raw)&&!/(?:不問|不是|並非)(?:這次的)?商業(?:同業)?公會/.test(raw);
 const follow=prior?.case==='commercial-board-departure'&&/^(?:更正|補充|只改|同一場)/.test(raw)&&!/另一家|另一場理事會|另一場監事會/.test(raw);
 if(!explicit&&!follow)return null;
 const t=raw.replace(/(?:不是|並非|不問)(?:開)?會員(?:[（(]?代表[）)]?)?大會(?=[,.。;:!?、]|而是|$)/g,'');
 if(/會員(?:[（(]?代表[）)]?)?大會|代表大會/.test(t))return null; // a different meeting needs its own tally
 const label=t.includes('理事會')?'理事會':t.includes('監事會')?'監事會':follow?prior.label:null;
 if(!label||t.includes('理事會')&&t.includes('監事會'))return null;
 const sections=t.split(/(?:另(?:一場|場|問)(?:縣|本縣|屏東縣|縣市)?商業會|[,;。](?:縣|本縣|屏東縣|縣市)?商業會(?:是)?另(?:一場|有))/);
 const s=sections[0];
 const number='([0-9]{1,3}|[零一二兩三四五六七八九十]{1,3})',u='(?:席|位|個|人|名)';
 const z={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 function get(re){const a=s.match(new RegExp(re))?.[1];if(!a)return null;if(/^\d+$/.test(a))return +a;if(!/^[一二兩三四五六七八九]?十[一二兩三四五六七八九]?$|^[零一二兩三四五六七八九]$/.test(a))return null;const j=a.indexOf('十');return j<0?z[a]:(j===0?10:z[a[0]]*10)+(z[a[j+1]]||0);}
 const total=get('(?:理事會|監事會)(?:在任|應到|共|總數|共計|有)?'+number+u+'(?:理事|監事)?(?=$|[,、;。]|(?:都)?在任|開始|只有|先|有|起初|一開始|來|到)')
   ??get('(?:應到|應出席|全體|在任)(?:理事|監事)?(?:有|共)?'+number+'(?![0-9零一二兩三四五六七八九十])(?:'+u+'|(?=$|[,、;。!?]))')
   ??(follow&&/不變|照舊|人數一樣/.test(s)?prior.total:null);
 if(!Number.isInteger(total)||total<1||total>150)return null;
 const unchanged=/沒有(?:中途)?離席|沒有離開|始終|從頭到尾|全程/.test(s);
 const departed=!unchanged&&/(?:表決|投票|舉手)(?:前|當時|時|當下).{0,18}(?:離席|走|剩|出去)|離席.{0,8}(?:剩|只剩|僅剩)|(?:投票|表決)時(?:只|僅)?剩/.test(s);
 const v=departed?get('(?:離席|離開|出去|走了?)(?:[^;。]{0,8})(?:剩下|只剩|僅剩|剩|只有|僅)'+number+'(?:'+u+'|(?=[,。;、!?]|$))')??get('(?:投票|表決|舉手)(?:時|當下)(?:只剩|僅剩|剩下|剩|只有)'+number+u):null;
 const now=get('(?:始終|從頭到尾|全程)(?:都)?'+number+u+'(?:本人|在場|親到)')??get(number+u+'(?:理事|監事)?(?:本人(?:始終|全程)?在場|本人到|親到|有效在場|到(?=[,、;。]))')??get('(?:有|實到|親到|有效出席)'+number+u+'(?:本人|親到|在場)?');
 const present=departed?v:now;
 const yes=get(number+'(?:票|位|個|人|名)(?:都)?(?:同意|贊成|說好|點頭)')??get('(?:同意|贊成)(?:有|共)?'+number+'(?:票|人)');
 if(!departed&&!Number.isInteger(present))return null;
 if(Number.isInteger(present)&&(present>total||present<0)||Number.isInteger(yes)&&Number.isInteger(present)&&yes>present)return null;
 const min=Math.floor(total/2)+1,need=Number.isInteger(present)?Math.floor(present/2)+1:null;
 const summary='應到 '+total+' 人，至少 '+min+' 人本人出席。'+(present===null?'不能用開場簽到或代理推算；請只補表決當時實際在場人數。':'表決時 '+present+' 位本人在場。'+(present<min?'未達出席門檻，不能以代理補足，也不能記成通過。':'出席足額，普通案至少 '+need+' 票同意。'+(yes===null?'請補有效同意票數。':yes>=need?'已知 '+yes+' 票，票數達門檻，仍須其他程序合法。':'已知 '+yes+' 票，票數不足。')));
 const minutes=/紀錄|記錄|幾天送|何時報/.test(t);
 const steps=[['本人出席，不收代理','即使是公司員工或另一名會員代表也不能代出席、代簽或代投。紀錄分列開場簽到、離席時間與表決當時的實際人數。']];const refs=[trade(32),rule(29)];
 if(minutes){const chamber=/縣(?:市)?商業會/.test(t);steps.push(['兩場紀錄各自計算','依商業團體法施行細則第25條，公會會議後15日內分送各會員，並報團體主管機關及目的事業主管機關備查。'+(chamber?'縣商業會若均為適用會議，依第41條準用，各自按該場實際會議日期、會員及主管機關辦理。':'')]);refs.push(rule(25));if(chamber)refs.push(rule(41));}
 if(/電話|個資|地址|名冊/.test(t))steps.push(['不要公開可辨識個資','正式備查與公開是兩回事；不將完整簽名、電話或住址公開。']);
 return {direct:true,guarded:true,category:'商業同業公會｜理監事會表決',title:'按表決當時的本人出席重算',summary,steps,refs,meetingProxyByOrgContext:{case:'commercial-board-departure',label,total},questionState:{focus:'cross-commercial-board-attendance'}};
}
function commercialDirectorMeeting(q,prior){
 const raw=normalize(q);
 if(!raw||raw.length>390)return null;
 const org=aliases.commerce.test(raw)&&!/(?:不是|並非|不是問)(?:商業(?:同業)?公會)/.test(raw);
 const fresh=/^(?:換(?:個|一個)?(?:問題|題目)|換題|另問|改問|新題)/.test(raw);
 const follow=prior?.case==='commercial-director-meeting'&&!fresh&&/^(?:更正|補充|所以|那|同一(?:場|公會))/.test(raw)&&!/另外一個|不是這個公會|換個/.test(raw);
 const t=raw.replace(/(?:不是|並非|不問)(?:一般協會的?)?(?:會員(?:代表)?大會|代表大會|會員代表|一般協會)(?=[,、:。;!?]|而是|$)/g,'');
 if(!(org||follow)||/工業(?:同業)?公會|職業公會|職業團體|合作社|工會|農會|協會的(?:理事會|監事會)|商業會計|理監事聯席/.test(t))return null;
 const both=/會員(?:代表)?大會|代表大會/.test(t);
 const notBoard=/(?:不是|並非|不問)(?:這次的)?(?:理事會|監事會)(?=[,、:。;!?]|而是|$)/.test(t);
 if(notBoard&&both)return null; // A correction to the assembly never inherits the director meeting.
 const board=/理事會|監事會|理事本人|監事本人|理監事(?:開會|會議)/.test(t)&&!notBoard;
 const absentOffice=!both&&!notBoard&&/(?:理事|監事).{0,9}(?:無法到|不能到|不克出席|走不開|請假|不到|來不了|不能出席|沒辦法來|有事不能來)/.test(t);
 const agency=/委託|代理|代出席|代投|代表決|代表代(?:出席|表決)|代替|替他開會|代(?:他|她)?到會|幫(?:他|她)?簽到|找.{0,8}(?:替|代).{0,8}(?:出席|去|開會)|補(?:票|簽)/.test(t);
 const hasMinutes=/紀錄|記錄|會後.{0,6}(?:送|要報)|幾天送|幾日送|幾天內報|要寄/.test(t);
 if(!(board||follow||absentOffice)||!agency||!/(?:能|可|怎|算|誰|為什麼|幾天|不行|嗎)/.test(t))return null;
 if(/(?:辭職|解職|罷免|選舉|改選|修章|監事配偶).{0,12}(?:表決|票|門檻|代理)/.test(t)&&!/會議紀錄|親自出席|代出席/.test(t))return null;
 const refs=[rule(29),trade(32),rule(25)];
 const steps=[['開理事會或監事會要由本人出席','理事、監事請假或不能出席，即使同公司員工或會員代表拿了委託書，也不能代填簽到、代投或算入出席。']];
 if(both||absentOffice&&!board){
  const assemblyPart=both?t.slice(t.search(/會員(?:代表)?大會|代表大會/)):'';
  const a=quant('商業同業公會'+assemblyPart), cap=Number.isSafeInteger(a.present)&&a.present>0?Math.floor(a.present/2):null;
  steps.push(['會員大會是不同的會議','符合資格的會員代表不能親到會員大會時，得書面委託同公會另一位合格會員代表，一人最多代理一人，總代理不逾親到的一半。'+(cap===null?'':'會員大會'+a.present+'人親到，最多'+cap+'份代理。'+(Number.isSafeInteger(a.papers)&&a.papers>cap?'不能把'+a.papers+'份都算進出席。':''))+'不能把大會代理拿去理事會使用。']);
  refs.push(trade(19));
 }
 const n=/(理事會|監事會)/.test(t)?(t.match(/(?:理事會|監事會)(?:有|共|共計)?([0-9]{1,4}|[一二兩三四五六七八九十]{1,3})(?:個|位|席|名)?(?:理事|監事)|(?:理事|監事)(?:應到|總數|有|共)?([0-9]{1,4}|[一二兩三四五六七八九十]{1,3})(?:個|位|席|名)(?=來|到|[,、;。])/)):null;
 const d={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 const num=x=>!x?null:/^[0-9]+$/.test(x)?+x:x.includes('十')?(x[0]==='十'?10:(d[x[0]]||0)*10)+(x.at(-1)==='十'?0:d[x.at(-1)]||0):d[x]??null;
 const total=!both&&n?num(n[1]??n[2]):null;
 const direct=!both?num(t.match(/(?:親到|親自出席|親自到場|實到|本人到會)([0-9]{1,4}|[一二兩三四五六七八九十]{1,3})(?:個|人|位|名)?|([0-9]{1,4}|[一二兩三四五六七八九十]{1,3})(?:個|人|位|名)(?:親到|親自到場|親自出席|親自來|本人到)|(?:理事|監事)[0-9一二兩三四五六七八九十]{1,4}(?:個|人|位|名)(?:來|到)([0-9]{1,4}|[一二兩三四五六七八九十]{1,3})(?:個|人|位|名)/)?.slice(1).find(Boolean)):null;
 if(total&&direct!==null){
  const min=Math.floor(total/2)+1;
  steps.push(['這場出席怎麼算',direct>total?'你提供的出席人數超過席次，請核對在任者及出席。':'在任 '+total+' 人，至少 '+min+' 人親自出席；你說 '+direct+' 人親到。'+(direct<min?'少於過半，不能以代理補足或把這場表決算成有效通過。':'達到出席門檻。普通決議另須出席者過半同意；本場若有 '+direct+' 人有效出席，至少 '+(Math.floor(direct/2)+1)+' 票，特殊議案另核。')]);
 }else steps.push(['實到和票數不能混算','理事會、監事會各自以在任者過半出席、出席者過半同意為一般決議原則；理事、監事辭職等特殊事項另有門檻。不能事後找人補作會中出席或表決。']);
 const sale=!/(?:沒有|不是要?|並非|不問|不會)(?:要)?(?:賣|出售|處分)/.test(t)&&/(?:賣|出售|處分).{0,15}(?:倉庫|會所|設備|不動產|土地|公會財產|公會持有)|財產(?:要|想|擬)?(?:賣|出售)/.test(t);
 if(sale){
  steps.push(['出售公會財產，不單憑理事會票數簽約','公會財產處分應由會員大會依商業團體法第29條，至少三分之二會員代表出席、且出席者至少三分之二同意。事前確認通知及議案、章程、資產及公款限制；決議未完成先不要以已通過名義簽約。抵押與出租另按契約、章程與權限核對，不憑本次代理補票。']);refs.push(trade(29));
 }
 if(/(?:(?:同一天|同日|日期(?:沒|不)變|時間(?:沒|不)變).{0,18}(?:隔壁|換.{0,4}(?:場|教室|會議室))|(?:改成隔壁|換.{0,4}(?:場|教室|會議室)).{0,14}(?:同一天|同日|時間(?:沒|不)變))/.test(t)){
  steps.push(['同日僅換場地，先更正地點','通知各應出席者新的會議地點、保留送達及公告紀錄，核對章程、議事規則與適用的召集程序；不能一律說不用重開或必須重開。理事、監事本人出席的規則不因換場地改變。']);
 }
 if(hasMinutes||sale)steps.push(['會後十五日內正式分送和備查','會議紀錄分送各會員，並報公會主管機關及目的事業主管機關備查，不只寄到場的人。就實際親到、代理不採計及有無通過據實記載；如未成會，不填成有效決議。']);
 if(/手機|電話|名冊|個資/.test(t)){steps.push(['名冊和會議紀錄分開','不把含手機或其他個資的完整名冊貼群組。依法確有必要提供附件時，走正式安全管道，且只提供所需範圍。']);refs.push(law('個人資料保護法第20條','I0050021',20));}
 return {direct:true,category:'商業同業公會｜理事會、監事會出席與紀錄',title:'理監事要親自出席；會議紀錄另按規定辦理',summary:(absentOffice&&!board?'如果是以理事或監事身分開理事會、監事會，須本人出席，不能找人代簽或代投；未到不能計入出席。若問的是以會員代表身分出席會員大會，才另按下方書面代理規則。':'不能找同公司的人、其他會員代表或同事代開理事會、監事會。本人未到不能增加出席或票數。')+(hasMinutes?'紀錄於會後15日內分送各會員，另報團體主管機關和目的事業主管機關備查。':''),steps,refs,meetingProxyByOrgContext:{case:'commercial-director-meeting'},questionState:{focus:'cross-commercial-director-board'}};
}

function proxyRoute(q,previous){
 const raw=normalize(q);
 if(/過世|去世|身故|死亡|往生|逝世/.test(raw)){const death=root.verifiedMemberDeathElectionContinuity?.(q);if(death?.memberDeathCount)return death;}
 if(/除名/.test(raw)&&root.verifiedDisciplinaryMembership?.(raw)?.preAssemblyExpulsion)return null;
 if(!raw||raw.length>400)return null;
 const director=commercialDirectorMeeting(raw,previous);if(director)return director;
 const seat=commercialSeat(raw,previous);if(seat)return seat;
 const guest=commercialGuest(raw,previous);if(guest)return guest;
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(raw,{}):null;if(vr&&vr.questionState&&vr.questionState.focus==='cross-1202r51')return null;}catch(e){} /* 交叉巡檢第51輪：理事長出缺副理事長代理、監事配偶當會計、大會臨時動議改選理事長，讓給已核對的直接答案 */
 const selected=raw.match(/^櫃檯確認大會代理:(association|commerce|profession)$/)?.[1];
 const base=selected?previous?.q:raw;
 if(!base)return null;
 const narrow=base.replace(/(?:不是|並非|不問|不用談|不涉及|不要扯到)(?:在問|會員|那個|一般|普通)?(?:商業同業公會|商業公會|職業團體|職業公會|公會|合作社|信合社|勞工工會|工會|協會|會員大會|大會)(?=[，。！？、；,!?;:.]|$)/g,'');
 if(errors.test(narrow)||/分區預備會議|郵寄選票|通訊選舉|工業團體|無法開會.*流會|成立大會|罷免理事|回來.*投過|借個會場/.test(narrow))return null;
 const belong=Object.keys(aliases).filter(k=>aliases[k].test(narrow));
 const usage=/委託|代(?:理|替|出席|去|開會|投票|表決|按)|幫.{0,4}(?:投票|表決|去開會)|替.{0,5}(?:開會|出席|投票)|同事.{0,7}(?:去|到)|代.{0,10}(?:按|表決|投)|委任/.test(narrow)||belong.includes('commerce')&&/請人來代|請別人代到|請別人代出席/.test(narrow);
 const board=/(?:理事|監事)會(?!員)/.test(narrow)&&/* 每日巡檢 2026-12-29：去空白後「選理事 會員代表」黏成「理事會員代表」 */!/會員(?:代表)?大會|大會|社員/.test(narrow);
 const isAsk=/誰|能|可|怎|算|最多|上限|幾份|幾張|規則|門檻|辦|嗎|行不行|如何/.test(narrow)||belong.includes('commerce')&&/多久(?:報|送|寄)|何時(?:報|送|寄)|幾天(?:報|送|寄)/.test(narrow);
 const explicitNew=/^(?:重開|另問|換題|換一題|新題|另外問)/.test(narrow);
 const inferred=/^(?:那|如果|所以|補充|再問|更正)/.test(narrow)&&previous?.kinds?.length&&!explicitNew&&!belong.length&&/代理|委託書|委託|受託|代表|代.*票|親到/.test(narrow)&&!/預算|欠費|除名|財務|會址|通知|財產/.test(narrow);
 const focusOrg=selected?[selected]:belong.length?belong:inferred?previous.kinds:[];
 const needCompare=belong.length>1||/跟協會.{0,2}(?:一樣|相同)|兩(?:家|個|種|場)|各.{0,5}(?:適用|最多)/.test(narrow);
 const specialSituation=/代.{0,8}(?:同事|朋友|第2|兩份)|拿(?:兩張|2張|二張)|書面|單子|公會|親(?:自|到)|最多|上限|改章|能否成會|代表|不是會員|沒到.{0,8}(?:投|表決)|代.{0,8}(?:按|替)/.test(narrow);
 if(!usage||!isAsk||(!selected&&!inferred&&!specialSituation&&!needCompare)||(!focusOrg.length&&!/公會|哪種團體/.test(narrow)))return null;
 if(!needCompare&&!board&&!/公會|親到|親自|代表|更正|最多|上限|幾份|誰可以|改章|成會|幾個代理|出席/.test(narrow)&&!inferred&&!selected)return null;
 if(!selected&&!inferred&&/當場|臨時|遲到|趕到/.test(narrow)&&/已(?:經)?(?:投|出席|領票)|本人.{0,5}(?:來了|到場|趕到)/.test(narrow)&&!needCompare)return null;
 const kinds=needCompare&&focusOrg.includes('commerce')&&focusOrg.length===1?['commerce','association']:focusOrg;
 const refs=[];
 const steps=[];
 const mention=k=>kinds.includes(k);
 if(board&&mention('association')&&!mention('commerce')&&!mention('profession')){
  refs.push(people(29),people(31));
  return make('協會理事會／監事會：須本人出席','理事或監事不能在各自會議裡請別人代理；到場的人也不能代沒到的人表決。',[['出席和表決分開核對','按第29條核對在任人數、各該理事或監事過半出席及合法決議方式；會員大會的委託書不適用於理事會或監事會。']],refs,{q:base,kinds:['association']});
 }
 if(board)return null;
 if(!kinds.length)return make('公會分種類，再確認委託規則','能不能委託及可委託幾人，會因團體種類不同。先確認名稱，不把商業同業公會的上限套給一般協會。',[],[trade(19),people(38),people(42)],{q:base,kinds:[]},'這次開會的是哪一種團體？');
 const multipleInputs=kinds.length>1 && (narrow.match(/親自(?:出席|到場|到)|親到|本人出席/g)||[]).length>1;
 const originalNumber=multipleInputs?{total:null,present:null,papers:null}:quant(narrow);
 const dim=inferred?{...(previous.dim||{}),...Object.fromEntries(Object.entries(originalNumber).filter(x=>x[1]!==null))}:originalNumber;
 const included=kinds.length===1&&kinds[0]==='commerce'&&narrow.match(/(?:全部簽到(?:共|有|是)?|登記出席(?:有|共)?|總簽到(?:共|有|是)?|(?:更正|補充)[,，。；;]?)([0-9]{1,5})(?:個|位|名|人)?(?:是全部簽到|都算在內|裡面|其中|當中)?[,，、]?(?:已)?(?:內)?含(?:有|了)?([0-9]{1,5})(?:份|張|位|人)?(?:書面)?(?:委託|代理)/);
 if(included){const all=Number(included[1]),represented=Number(included[2]);
  if(all>=represented){dim.present=all-represented;dim.papers=represented;}else{dim.present=null;dim.papers=null;}
 }
 const {total,present,papers}=dim;
 const valid=Number.isSafeInteger(present)&&(!total||total>=present);
 const needCharter=/改章|修章|修正章程|變更章程|章程.{0,5}(?:修訂|修改)/.test(narrow)||inferred&&previous?.charter;
 const what=(name,cap,condition,sources)=>{
  refs.push(...sources);
  const tooMany=/重複|兩張|2張|二張|兩份|2份|二份|紙本也|一人.{0,3}兩/.test(narrow);
  const anyPapers=papers!==null&&papers>=0;
  const max=valid?cap===null?anyPapers?Math.min(papers,present):present:Math.floor(present/cap):null;
  let text=condition;
  if(valid){
   const admitted=Math.min(max,anyPapers?papers:max,total?total-present:Infinity);
   text+='以 '+present+' 人親自出席計，'+(cap===null?'不能套一半或三分之一；一人最多代一人。':'本場代理上限為 '+max+' 人。');
   if(anyPapers)text+='這 '+papers+' 份最多計 '+admitted+' 份，前提是書面有效、受託人合資格且不重複。';
   if(total&&needCharter&&anyPapers){
    const expected=name==='商業同業公會'?Math.ceil(total*2/3):Math.floor(total/2)+1;
    const attendance=present+admitted;
    text+='改章至少要 '+expected+' 人有效出席。'+(attendance<expected?'就算計入最多合格代理，這組也只有 '+attendance+' 人，不足法定門檻。':'若實際有效出席 '+attendance+' 人，按出席三分之二以上，至少 '+Math.ceil(attendance*2/3)+' 票同意。若代理重複或失效，請用核實後出席人數重算。');
   }
  }
  if(tooMany)text+='同一人拿兩份不能都算；先核對其中有效的一份及代理資格，再重算有效出席和所需票數。';
  steps.push([name,text]);
 };
 if(mention('commerce'))what('商業同業公會',2,'會員代表不能到時，以書面委託同一公會的另一位會員代表；每人只代理一人，總代理不超過親自出席一半。超過上限依受託人簽到順序，後到的代理無效。公司同事若還不是該公會依法派定的會員代表，拿委託書也不能代投；公司正式改派代表是另一件事，原代表在新代表派定後喪失原代表資格。',[trade(16),trade(19),rule(16),...(needCharter?[trade(29),rule(27)]:[])]);
 if(mention('association'))what('一般社會團體／協會',null,'不能親自到會的會員或會員代表，可書面委託同一團體的其他會員或會員代表；每一受託人最多代理一人。第42條沒有商業同業公會的整場一半上限，也不套職業團體三分之一。',[people(42),...(needCharter?[people(27)]:[])]);
 if(mention('profession'))what('職業團體（非工會）',3,'適用人民團體法第38條且無特別法律時，書面委託同團體有資格的其他會員或會員代表，一人只代一人，總代理不超過親到三分之一。先查該團體是否有另外適用的法律。',[people(38),...(needCharter?[people(27)]:[])]);
 if(kinds.length===1&&mention('commerce')&&/會議紀錄|會議記錄|目的事業主管機關|記[錄載]簽到.{0,12}會議.{0,6}(?:報|送|寄)/.test(narrow)){
   steps.push(['會議紀錄另於會後15日內處理','商業團體應將會議紀錄在會議後15日內分送各會員，並報主管機關及目的事業主管機關備查；不是只寄出席的代表。親自出席和有效代理應如實分開記錄。']);refs.push(rule(25));
 }
 if(/改選|選舉|罷免|投選票/.test(narrow)){steps.push(['選舉和罷免另核對選票程序','若是在選舉或罷免，另按選罷辦法第7條及特別法律確認資格、同類別限制及本人後到的書面終止，不把選務細節照搬到一般議案。']);refs.push(election);}
 if(needCharter&&!valid)steps.push(['修章票數要以有效出席重算','請提供該團體有權出席的總數、本人出席人數，及有資格且不重複的代理人數。多個團體的分母要各算；表決須另核對適用章程及特別法律。']);
 let summ=kinds.length>1?'這幾種團體都可依各自規定書面委託，但全場代理上限不同。'+(mention('commerce')?'商業同業公會不逾親到一半。':'')+(mention('profession')?'適用一般職業團體規定時不逾親到三分之一。':'')+(mention('association')?'一般協會不能照套上述總額比例。':''):mention('commerce')?'可以書面委託同一公會的其他會員代表，不能找任意同事替代；每人只代一人，全場代理至多為親到的一半。':mention('profession')?'適用一般職業團體規定時，書面代理一人只代一人，且總數不逾親到三分之一。':'一般協會可書面委託同一團體會員，一人只代一人；不能把公會的總額上限套過來。';
 if(kinds.length===1&&mention('commerce')&&valid){
  const limit=Math.floor(present/2);
  if(Number.isSafeInteger(papers)&&papers>limit) summ='不能把 '+papers+' 份全算進去。'+present+' 人親自出席，整場書面代理上限 '+limit+' 人，且每人最多代一人；資格、書面效力和有效簽到還要逐份核對。';
 }
 if(included){
  if(valid)summ='依你更正的簽到：'+included[1]+' 人是含代理的合計，扣除 '+included[2]+' 份代理，親自出席 '+present+' 人。'+summ;
  else summ='你更正的代理數大於總簽到人數，數字對不起來。請先核對親自出席與有效代理，不沿用前一輪的數字。';
 }

 return make('先分團體，再算大會委託和出席',summ,steps,[...new Map(refs.map(r=>[r.source,r])).values()],{q:base,kinds,dim,charter:needCharter});
}
function make(title,summary,steps,refs,context,ask){
 return {direct:true,category:'會務｜委託出席與改章',title,summary,steps,refs,meetingProxyByOrgContext:context,questionState:{focus:'cross-meeting-proxy-by-org'},...(ask?{choiceHeading:ask,choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認大會代理:'+k}))}:{})};
}
function coopIndividualProxyLimit(question,last){
 const t=normalize(question);
 if(!t||t.length>350||/信用合作社|信合社|協會|公會|工會|農會|漁會|社員代表|理事會|監事會|社務會|準社員|死亡|過世|身故|選舉|改選|罷免|除名|解散|修章|成會|門檻|傳票/.test(t))return null;
 const direct=/合作社/.test(t)&&/社員大會/.test(t);
 const follow=!direct&&last?.case==='coop-individual-proxy-limit'&&/^(?:更正|補充|反過來|同一場|那如果)/.test(t);
 if(!direct&&/換一個問題|新題|新問題/.test(t)||!direct&&!follow||!/代理|委託|幫.{0,5}(?:去開|投|出席|兩個人)|拿.{0,8}委託/.test(t))return null;
 const beyond=/(?:同時|一次)?(?:代理|代替|代|幫)(?:了)?(?:[23456789]|二|兩|三|四|五|六|七|八|九|十|多)(?:位|個|人|名)|(?:拿|收|接|帶|持有|有了|給我)(?:著|了)?(?:第[二2]|[2-9]|兩|二|三|四|多)(?:張|份)(?:書面(?:的)?)?(?:委託(?:書)?|嗎|呢|[，,；;。？?]|$)|(?:還|再)(?:拿|收|接)(?:一|1)(?:張|份).{0,5}委託/.test(t);
 const justOne=/(?:只有|只拿|只收|就|僅)(?:一|1)(?:位|名|人|張|份).{0,8}(?:書面|委託)|(?:書面委託|代理)(?:那|這)?(?:一|1)(?:位|人|個)/.test(t);
 const secondDenied=/(?:不是|沒有|並非)(?:[2二兩])(?:個人|人|位|份|張)|另一位.{0,7}(?:撤回|取消)/.test(t);
 const nonMember=/(?:不是|並非|非)(?:社員|社內社員)|未入社|沒有社員資格|未具社員資格/.test(t)&&!/不是社員代表大會/.test(t);
 const oral=/只有口頭|只是口頭|沒有書面|沒寫委託|沒寫書面|不用書面/.test(t);
 const limit=/一人.{0,9}(?:代理|委託|代).{0,4}(?:幾個|幾位|幾人|幾名)|代理上限/.test(t);
 const asksSecond=/(?:已(?:經)?(?:有|接|拿|收|受託|接受).{0,9}(?:一|1)(?:份|張|位)|手上.{0,8}(?:一|1)張|已經幫(?:一|1)個社員).{0,38}(?:(?:再|多|另外|還)(?:接受|接|拿|收|代理|代|要|能).{0,8}(?:第(?:二|2)|(?:一|1)(?:份|張|位)|我的|另一)|(?:同時|一起|替)(?:代|幫)?(?:兩|二|2)(?:個|位|人))/.test(t);
 const revoked=/(?:第一份|第一張|原本那份|原本那一份|對方那份).{0,8}(?:已(?:正式)?撤回|不成立|並未受託成功|已取消).{0,22}(?:只剩|只接|只有|僅).{0,5}(?:一|1|我)/.test(t);
 const explicitOral=direct&&oral&&/(?:代|代理|出席)/.test(t)&&!/書面.{0,12}後|一併|同時還要|另問/.test(t);
 if(!(beyond||asksSecond||explicitOral||follow&&(justOne||revoked)))return null;
 const over=(beyond||asksSecond)&&!(justOne&&secondDenied)&&!(follow&&revoked);
 let summary=over?'不能同時代理兩位以上。即使有兩份書面委託，同一位受託社員最多代一人。':nonMember?'不是該合作社的社員，不能在社員大會代理。':oral?'不能僅憑口頭委託代理，必須有書面。':(follow&&revoked)?'可以，但須原先委託已合法撤回或未成立、現在只有一份有效書面委託，且受託人是同一合作社的合格社員。原委託不再計入出席。':justOne?'可以，但只限一份有效書面委託，且受託人須是同一合作社的合格社員。':'同一位受託社員最多代理一人，且要有書面委託。';
 if(over&&nonMember)summary+=' 另一位不是社員的配偶不能代理任何一位，即使有書面也不行。';
 const steps=[['書面委託與受託人資格分開核對','不能出席的社員，可以書面委託同一合作社的其他社員。資格要核對，不能把一人持有的兩份書面都算入出席或表決。']];
 if(over)steps.push(['第二位另找合格社員','請第二位委託人另找可以出席、尚未受託的社員，按規定出具書面；現場如有重複委託，由會務人員核對，本站不指定哪一份優先。']);
 return {direct:true,category:'普通合作社｜社員大會書面代理',title:'同一位社員最多只能代理一人',summary,steps,refs:[law('合作社法第50條','D0050112',50)],meetingProxyByOrgContext:{case:'coop-individual-proxy-limit'},questionState:{focus:'cross-meeting-proxy-by-org'}};
}
function coopOrdinaryAssemblyProxy(question,last){
 const raw=normalize(question);
 if(!raw||raw.length>440)return null;
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?協會(?=[,，。；;]|$)/g,'');
 if(/信用合作社|信合社|協會|公會|會員大會|社員代表|監事會|社務會|改選|罷免|除名|解散|合併|修章|變更章程|兩張都|多張|不確定委託|委託.{0,5}效力不明/.test(t))return null;
 const explicit=/普通合作社|一般合作社/.test(t)&&/社員大會/.test(t);
 const follow=!explicit&&last?.case==='coop-ordinary-proxy'&&/^(?:補充|更正|同一場|那剛剛)/.test(t)&&!/換題|另問|另一場|下一場|改成(?:普通|一般)|下一個/.test(t)&&/(?:並|也|其實|根本)?(?:沒有|沒|無)(?:正式)?書面(?:委託|授權)?|不是書面|只是口頭|沒有委託書/.test(t)&&!/(?:實到|出席).{0,4}(?:變成|改成)|(?:從|原本)\d+.{0,7}(?:改|成)\d+/.test(t);
 if(!explicit&&!follow)return coopIndividualProxyLimit(question,last);
 const n=(re)=>{const q=t.match(re)?.[1];return q==null?null:q==='一'?1:Number(q);};
 const total=follow?last.total:n(/(?:全體|共有|共|有)?(\d{1,5})(?:位|名|個)社員(?=(?:[,。;、]|[、,。]|[0-9]|中|裡))/);
 const onsite=n(/(\d{1,5})(?:人|位|名)(?:在場|現場簽到|到場簽到|親自出席|實際到場)/)??n(/(?:實到|現場(?:有)?|親到|到場)(?:還是|仍是|共)?(\d{1,5})(?:位|人|名)/)??(follow?last.onsite:null);
 const confirmedProxy=n(/(?:另(?:有|加|外)?|再加|加上?)([一1])(?:人|張|份)(?:由在場社員持有的)?(?:合法|有效)(?:書面)?委託(?:書)?/);
 const noPaper=/(?:並|也|其實|根本)?(?:沒有|沒|無)(?:正式)?書面(?:委託|授權)?|不是書面|只是口頭|沒有委託書/.test(t);
 if(!Number.isInteger(total)||!Number.isInteger(onsite)||total<1||onsite<0||onsite>total||!noPaper&&confirmedProxy!==1||noPaper&&confirmedProxy===1)return coopIndividualProxyLimit(question,last);
 if(!follow&&!/成會|可(?:不可以|以)?開|能(?:不|否)?開|過半|表決|決議/.test(t))return null;
 const proxy=noPaper?0:confirmedProxy;
 if(onsite+proxy>total||proxy>onsite)return null;
 const votes=n(/(?:同意(?:數|票)?(?:有)?|贊成(?:票)?(?:有)?)(\d{1,5})(?:張|票|人)?/)??n(/(\d{1,5})(?:張|票|人|位)(?:同意|贊成)/);
 const implicitVotes=votes===null?n(/(?:[、,]|^)(\d{1,5})票(?:能否通過|過嗎|夠不夠|能過嗎)/):null;
 const affirmative=votes??implicitVotes;
 const attended=onsite+proxy, quorum=Math.floor(total/2)+1, enough=attended>=quorum, threshold=Math.floor(attended/2)+1;
 if(affirmative!==null&&affirmative>attended&&enough)return null;
 let summary='依你提供的數字，'+total+' 位社員至少要 '+quorum+' 位有效出席。這場 '+onsite+' 人親到'+(proxy?'，加上 1 份合格且未重複計算的代理，合計 '+attended+' 人':'，沒有可計入的書面代理')+'，'+(enough?'可以成會。':'不足，不能成會，也不能把沒有成立的表決當成決議。');
 if(enough&&affirmative!==null)summary+='一般議案至少 '+threshold+' 票同意；'+(implicitVotes===null?'':'若你說的是同意票，')+affirmative+' 票'+(affirmative>=threshold?'達門檻。':'未過半。');
 const steps=[['委託要書面，一人最多代一人','不能出席的社員可書面委託另一位社員。同一位受託人最多代理一人；不要把本人與代理重複計算。'+(noPaper?'這場只有口頭委託，不能拿來補成會人數，也不能用事後補交倒算出席。':'')]];
 if(/通信|流會/.test(t))steps.push(['改用通信表決需符合條件','一次流會不能直接改通信表決。社員大會流會二次以上時，理事會才得依規定把議案用書面通知全體社員，表決期間至少十日。']);
 if(/通知|下(?:週|星期)|再開|重開/.test(t))steps.push(['理事會另召社員大會','依法於會前七日，以書面載明召集事由和提議事項通知社員。']);
 return {direct:true,category:'普通合作社｜社員大會出席與委託',title:enough?'先算成會，再算普通議案同意票':'沒有書面代理，不能補足這場出席',summary,steps,refs:[46,48,50,51].map(x=>law('合作社法第'+x+'條','D0050112',x)),meetingProxyByOrgContext:{case:'coop-ordinary-proxy',total,onsite},questionState:{focus:'cross-meeting-proxy-by-org'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={proxyRoute,quant,commercialBoardDeparture,commercialDirectorMeeting,coopOrdinaryAssemblyProxy,coopIndividualProxyLimit};return;}
root.verifiedCoopIndividualProxyLimit=coopIndividualProxyLimit;root.verifiedCoopOrdinaryAssemblyProxy=coopOrdinaryAssemblyProxy;root.verifiedMeetingProxyByOrg=proxyRoute;root.verifiedCommercialDirectorMeeting=commercialDirectorMeeting;root.verifiedCommercialBoardDeparture=commercialBoardDeparture;
})(typeof window!=='undefined'?window:globalThis);
