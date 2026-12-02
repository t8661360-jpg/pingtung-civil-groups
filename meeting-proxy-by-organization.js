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
 const present=scan('(?:親到(?:有)?|親自到場(?:有)?|親自出席(?:人數)?(?:有)?|現場實到(?:有)?|本人到(?:有)?)','(?:個|位|名|人)?')
   ??scan('','(?:個人?|位|名|人)?(?:會員代表|會員)?(?:親自(?:到|來|出席)|親到|本人出席|自己(?:來|到)|真的(?:到場|到了))');
 const papers=(/各(?:拿|帶|受託)(?:一|1)(?:張|份)/.test(s)?present:null)??scan('(?:委託(?:書|代理)?(?:有|共)?|手上有|拿到|帶來|送來|再加(?:上)?)','(?:份|張)(?:[，。！？、；,!?;:.]|$|(?:書面)?委託|代理)')
   ??scan('','(?:張|份)(?:有效|書面)?(?:委託書?|代理(?:書|單|票))')
   ??((/各(?:拿|帶|受託)(?:一|1)(?:張|份)/.test(s))?present:null);
 return {total,present,papers};
}
function commercialGuest(raw,previous){
 if(!raw||raw.length>360||/^(?:另問|換題|換一題|新題|另外問)|[。；;](?:另問|換題|下一個問題|順便問)/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不問|與.{0,4}無關)(?:職業工會|勞工工會|工會|工業(?:同業)?公會|職業公會|一般協會|合作社)(?=[,，。；;]|$)/g,'');
 if(/工會|工業(?:同業)?公會|職業公會|合作社|農會|漁會|股東會|跨(?:公會|團體)|監事會(?:開會|列席)|理事會(?:開會|列席)/.test(t))return null;
 const explicit=aliases.commerce.test(t)&&(/(?:會員(?:代表)?大會|公會.{0,4}(?:大會|開會)|(?:其他人|別人).{0,20}會員代表)/.test(t)||/會前|會場/.test(t)&&/投票/.test(t)&&/秘書處|安排座位/.test(t)&&!/理事會|監事會/.test(t));
 const employee=/(?:公司派我|員工|現任職員|公司職員|公司同事|內勤|同事|職員)/.test(t);
 const notRep=/(?:非|不是|不算|還不是|並非|未(?:正式)?(?:指派|派定|選派|指定)(?:成|為)?|沒(?:有)?(?:被)?(?:正式)?(?:指派|派定|選派|指定)(?:成|為)?)(?:該(?:會|公會)的?)?(?:會員)?代表|(?:沒|沒有|未)(?:被)?(?:正式)?(?:指派|派定|選派|指定)成?代表|(?:別人|其他人)(?:當|做|為).{0,8}會員代表/.test(t);
 const guest=/列席|旁聽|一旁聽|坐.{0,3}聽|發言|開口說明|解釋提案|上台說明|能進場|讓進|進得去|說明(?:一下|提案|議案)|情況說明/.test(t);
 const follow=previous?.case==='commercial-guest'&&/^(?:那|所以|更正|補充|如果|還是)/.test(t)&&!/(?:改問|另一個|另一場|資料|報稅|補助|簽到表)/.test(t)&&!(/已(?:正式)?(?:指派|派定|改派)|已經.{0,5}正式代表/.test(t))&&/列席|旁聽|發言|代投|改派|委託|說明|講一下|入場/.test(t);
 if(!(explicit&&employee&&notRep&&guest)&&!follow)return null;
 const steps=[
  ['列席和發言先分開問公會秘書處','先確認章程、議事規則與這場會議的安排：能不能以來賓身分列席、可在哪些議程發言、是否需事前申請或經主席同意。商業團體法沒有明定未派任員工能列席或發言；能進場也不等於可以發言。若未開放，可請正式代表轉述，或先問是否接受書面意見。'],
  ['沒有代表資格，不能代投或算進代表出席','即使被准許列席，仍不是會員代表，不算出席門檻，不能表決或領票代投。正式代表不能到，才由該代表以書面委託同一公會的其他會員代表，不是請同公司非代表的同事代投。'],
  ['需要代表權，才走公司正式改派','公司可依商業團體法第 16 條另行派定符合資格的人；新代表派定後，原代表喪失原資格。會前向公會確認應交文件、代表名冊及選務作業，不把口頭交代或來賓登記當成改派。']
 ];
 return {direct:true,category:'商業同業公會｜列席、發言及代理',title:'員工未被派為會員代表：先問能否列席或發言，不代投',summary:'先問公會秘書處兩件事：您能不能旁聽，以及能不能在指定議題上說明。這兩件事按章程、議事規則和本次安排確認，不是當然權利；未被派為會員代表，就算能列席也不能代投或算進代表出席。',steps,refs:[trade(11),trade(16),trade(18),trade(19),trade(29)],meetingProxyByOrgContext:{case:'commercial-guest'},questionState:{focus:'cross-commercial-guild-guest'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
function proxyRoute(q,previous){
 const raw=normalize(q);
 if(!raw||raw.length>400)return null;
 const guest= commercialGuest(raw,previous);if(guest)return guest;
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(raw,{}):null;if(vr&&vr.questionState&&vr.questionState.focus==='cross-1202r51')return null;}catch(e){} /* 交叉巡檢第51輪：理事長出缺副理事長代理、監事配偶當會計、大會臨時動議改選理事長，讓給已核對的直接答案 */
 const selected=raw.match(/^櫃檯確認大會代理:(association|commerce|profession)$/)?.[1];
 const base=selected?previous?.q:raw;
 if(!base)return null;
 const narrow=base.replace(/(?:不是|並非|不問|不用談|不涉及|不要扯到)(?:在問|會員|那個|一般|普通)?(?:商業同業公會|商業公會|職業團體|職業公會|公會|合作社|信合社|勞工工會|工會|協會|會員大會|大會)(?=[，。！？、；,!?;:.]|$)/g,'');
 if(errors.test(narrow)||/分區預備會議|郵寄選票|通訊選舉|工業團體|無法開會.*流會|成立大會|罷免理事|回來.*投過|借個會場/.test(narrow))return null;
 const belong=Object.keys(aliases).filter(k=>aliases[k].test(narrow));
 const usage=/委託|代(?:理|替|出席|去|開會|投票|表決|按)|幫.{0,4}(?:投票|表決|去開會)|替.{0,5}(?:開會|出席|投票)|同事.{0,7}(?:去|到)|代.{0,10}(?:按|表決|投)|委任/.test(narrow);
 const board=/理事會|監事會/.test(narrow)&&!/會員(?:代表)?大會|大會|社員/.test(narrow);
 const isAsk=/誰|能|可|怎|算|最多|上限|幾份|幾張|規則|門檻|辦|嗎|行不行|如何/.test(narrow);
 const explicitNew=/^(?:重開|另問|換題|換一題|新題|另外問)/.test(narrow);
 const inferred=/^(?:那|如果|所以|補充|再問)/.test(narrow)&&previous?.kinds?.length&&!explicitNew&&!belong.length&&/代理|委託書|委託|受託|代表|代.*票|親到/.test(narrow)&&!/預算|欠費|除名|財務|會址|通知|財產/.test(narrow);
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
 if(/改選|選舉|罷免|投選票/.test(narrow)){steps.push(['選舉和罷免另核對選票程序','若是在選舉或罷免，另按選罷辦法第7條及特別法律確認資格、同類別限制及本人後到的書面終止，不把選務細節照搬到一般議案。']);refs.push(election);}
 if(needCharter&&!valid)steps.push(['修章票數要以有效出席重算','請提供該團體有權出席的總數、本人出席人數，及有資格且不重複的代理人數。多個團體的分母要各算；表決須另核對適用章程及特別法律。']);
 const summ=kinds.length>1?'這幾種團體都可依各自規定書面委託，但全場代理上限不同。'+(mention('commerce')?'商業同業公會不逾親到一半。':'')+(mention('profession')?'適用一般職業團體規定時不逾親到三分之一。':'')+(mention('association')?'一般協會不能照套上述總額比例。':''):mention('commerce')?'可以書面委託同一公會的其他會員代表，不能找任意同事替代；每人只代一人，全場代理至多為親到的一半。':mention('profession')?'適用一般職業團體規定時，書面代理一人只代一人，且總數不逾親到三分之一。':'一般協會可書面委託同一團體會員，一人只代一人；不能把公會的總額上限套過來。';
 return make('先分團體，再算大會委託和出席',summ,steps,[...new Map(refs.map(r=>[r.source,r])).values()],{q:base,kinds,dim,charter:needCharter});
}
function make(title,summary,steps,refs,context,ask){
 return {direct:true,category:'會務｜委託出席與改章',title,summary,steps,refs,meetingProxyByOrgContext:context,questionState:{focus:'cross-meeting-proxy-by-org'},...(ask?{choiceHeading:ask,choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認大會代理:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={proxyRoute,quant};return;}
root.verifiedMeetingProxyByOrg=proxyRoute;
})(typeof window!=='undefined'?window:globalThis);
