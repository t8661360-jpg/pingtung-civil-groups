(function(root){
'use strict';
const coop={title:'合作社法第9、9-1、11、14、21、26至30、35、46、48、50條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'};
const rule={title:'合作社法施行細則第11條：減少每股金額或保證金額的登記資料',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050113&flno=11'};
const credit={title:'信用合作社法第2、5、8、11、15條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380058'};
const norm=q=>String(q??'').normalize('NFKC').replace(/\s/g,'');
function memberAdmission(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(q.length>500||!/合作社/.test(q)||/信用合作社|信合社|保險合作社|聯合社|籌組|七名發起人|尚未成立|成立前|撤銷(?:決議|入社)|假冒社員|跨國/.test(q)||!/入社|再加入|加入|准入|退.{0,8}想回來|出社後回來|新人.{0,9}書面|成為社員|書面申請.{0,38}(?:報告|備查)/.test(q))return null;
 if(!/介紹|書面|同意|表決|准入|批准|核准|報告|備查|幾票|票夠|再申請|回來|可不可以|能不能|行不行|是不是可以/.test(q))return null;
 const t=q.replace(/(?:不是|並非)(?:普通協會|一般協會|縣商業會|有限|保證|無限)(?:責任合作社|的)?(?=[,;。!?]|而是|是)/g,'');
 if(/協會|商業會|公會|工會|政黨/.test(t))return null;
 const un=/無限責任/.test(t),ordinary=/(?:保證|有限)責任/.test(t);
 const mixed=!un&&!ordinary||un&&ordinary||/三種責任|沒告訴你.{0,12}合作社|不確定.{0,8}責任|不知道.{0,8}責任/.test(t);
 const ds='零一二三四五六七八九';const num=x=>/^\d+$/.test(x??'')?Number(x):x&&/^[一二兩三四五六七八九]?十[一二三四五六七八九]?$/.test(x)?((x[0]==='十'?1:ds.indexOf(x[0].replace('兩','二')))*10)+(x.endsWith('十')?0:ds.indexOf(x.slice(-1))):null;
 const a='([0-9]{1,4}|[一二兩三四五六七八九]?十[一二三四五六七八九]?)';
 const p=(...rs)=>{for(const r of rs){const n=num(t.match(new RegExp(r))?.[1]);if(n!==null)return n;}return null;};
 const attending=p('(?:出席|實到)(?:有|為|:)?'+a+'(?:位|名|人|個)(?!同意|贊成|點頭)',a+'(?:位|名|人|個)(?:社員)?(?:有效)?(?:出席|實到)');
 const voting=p(a+'(?:位|名|人|個|票)(?:社員)?(?:同意|贊成|點頭)','(?:同意|贊成|點頭)(?:有|為|:)?'+a+'(?:人|票|位|名)');
 const expected=p('(?:全體社員|應到|應出席)(?:有|為|:)?'+a+'(?:位|名|人|個)');
 const needed=attending>0?Math.ceil(attending*3/4):null, numbersOk=!(expected!==null&&attending!==null&&attending>expected)&&!(voting!==null&&attending!==null&&voting>attending);
 const tally=needed!==null&&numbersOk?'按題述 '+attending+' 人出席，至少 '+needed+' 票。'+(voting===null?'':('已有 '+voting+' 票，'+(voting<needed?'票數不足。':'票數達門檻，仍須核對召集、成會及投票程序。'))):'如有出席及同意數字矛盾，請先確認實際的兩個人數再計算。';
 const late=/退了|已退出|已退社|已出社|出社後回來|除名.*(?:再|回)|(?:再|重新|再次)(?:申請|加入|入社)|又想回來|想回來/.test(t);
 const intro=late?'已出社仍可依第29條重新申請，不代表自動恢復資格。':'書面申請可代替兩位社員介紹，不必兩者都有。';
 const regular='有限責任或保證責任合作社，由理事會同意，再向社員大會報告。';
 const higher='無限責任合作社，由社務會提社員大會，需出席社員至少四分之三同意。';
 const hold=attending!==null&&expected===null?'只知道出席數，沒得到全體社員數，不能就此認定成會。':expected!==null&&attending!==null?'第48條的成會要件為全體社員過半出席；按題述 '+expected+' 位至少需 '+(Math.floor(expected/2)+1)+' 人。':'成會要件和同意票門檻分開判斷，不能用普通議案的過半數取代入社特別門檻。';
 const s=un&&!mixed?higher+' '+(attending!==null?tally+' '+hold:'')+' '+intro:ordinary&&!mixed?intro+' '+regular:intro+' '+regular+' '+higher+(attending!==null?' 如果是無限責任：'+tally+hold:'');
 const lines=[['先選一個申請途徑','合作社成立後自願入社，可由至少兩位社員介紹，或由申請人書面提出。已出社、包括原依法遭除名者，得按第29條再請入社；仍須審查法定資格及章程，不等同撤回尚未生效的退社。'],
 ['兩個程序分開',regular+' '+higher],
 ['准予入社後才起算','新入社社員或準社員，合作社於准其加入後一個月內報主管機關備查，不以大會報告日或首次繳股金另起算。']];
 if(/法人|營利公司/.test(t))lines.push(['法人是否有資格','第12條的法人社員限非營利法人，只能加入有限責任或保證責任合作社。先核對法人性質與章程，不把法人當成人直接算票。']);
 if(/認股|幾股|首繳|第一次.{0,3}(?:付|繳)|股金總額/.test(t))lines.push(['認股另外算','第17條至少認購一股，每人不得超過股金總額百分之二十；第一次所繳至少是自己認股款的四分之一。']);
 if(/原有.{0,6}債|舊債|社債|入社前.{0,7}(?:債|欠)|早就有.{0,5}債|以前.{0,5}債|過去.{0,5}債/.test(t))lines.push(['入社以前的社債','第15條規定，新社員對入社前社債與舊社員負同一責任，範圍依該社責任類型，不等於任何人都負無限責任。']);
 if(/退.{0,8}股|股金.{0,8}(?:還|退)|原額還/.test(t))lines.push(['已出社的股金另算','依第30條照章程請求退還，通常按營業年度終了時財產狀況計算，不是立刻照原額退。']);
 if(/乙|另一位/.test(t)&&/營業年度|年度結束/.test(t)&&/退社|想退/.test(t))lines.push(['另一位尚未出社','自然人自請退社一般於年度終了，須提前三個月書面請求，章程可延至六個月。如果題述章程明定六個月而只提前四個月，不足；核對年度終了、送達日和原章程。']);
 if(/改.{0,5}章程|修改章程|換了章程/.test(t))lines.push(['章程又改了要另登記','第9條第4項：社員大會決議修章後一個月內，書面附會議紀錄向主管機關辦變更登記。']);
 return {direct:true,guarded:true,category:'一般合作社｜入社與復入',title:'先分責任類型，再辦准入和備查',summary:s,steps:lines,refs:[{title:'合作社法第9、12、14、15、17、27、29、30、48條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'}],questionState:{focus:'cross-coop-member-admission'}};
}

function reduction(raw,prior){
 const t=norm(raw);
 if(!t||t.length>300||/信用合作社|信合社|農會|漁會|公會|工會|基金會|公司減資|股東|換題/.test(t))return null;
 const action=/(?:調低|調降|降低|減少|下調|降下來|往下調|減|降)/;
 const target=/(?:保證(?:金額|額)|每(?:一)?股(?:的)?金額|社股金額)/;
 const explicit=/合作社/.test(t)&&action.test(t)&&target.test(t);
 const follow=!explicit&&prior?.type==='capital-reduction'&&/^(?:只更正|更正|補充|同一(?:間|案))/.test(t)&&/債權人|債主|擔保|異議/.test(t)&&!/(?:另外|另問|另一(?:間|個)|新問題)/.test(t);
 if(!explicit&&!follow||!/社員大會|債權人|債主|異議|反對|通知|公告|擔保/.test(t))return null;
 if(/無限責任/.test(t))return null;
 const x=t.replace(/(?:不是|並非)(?:只)?(?:給|有)?(?:[1-2]?\d|二十|廿)[天日]/g,'');
 const short=/(?:只(?:給|剩)?|只讓(?:債權人|債主)?|給|訂|期限(?:是|為)?)(?:債權人|債主)?(?:[1-9]|1\d|2[0-7]|廿|十[一二三四五六七八九]?|二十[一二三四五六七]?)[天日]/.test(x);
 const edge=/(?:28|29|30|31|二十八|二十九|三十|三十一)[天日]/.test(x);
 const month=/整整一個月|一個月整|剛好一個月|給足一個月/.test(x)&&!/不到一個月|未滿一個月|不是.{0,5}一個月/.test(x);
 const rejected=/(?:社員大會|大會).{0,8}(?:沒有通過|沒通過|未通過|被否決)|只有(?:理事會|社務會).{0,8}(?:通過|決議)/.test(t);
 const objection=/(?:債權人|債主)(?:已(?:經)?)?.{0,12}(?:期限內|期間內).{0,8}(?:提出異議|反對)|(?:已提出異議|已表明反對)/.test(t)&&!/無異議|沒有異議|沒人.{0,6}(?:異議|反對)/.test(t);
 const guarantee=/(?:已(?:經)?|現在已)(?:提供|給了|有)(?:相當)?擔保/.test(t)&&!/不確定|不清楚|還沒|並沒有|尚未|沒提供|如果/.test(t);
 const parts=[];
 if(rejected)parts.push('社員大會尚未通過，不可先減額，不能用理事會或社務會代替。');
 if(short)parts.push('給的期限不夠，通知或公告債權人時，應給至少一個月提出異議。');
 else if(month)parts.push('如果已給足一個月，這項期限符合最低異議期限，不表示其他程序都完成。');
 else if(edge)parts.push('法律用一個月，不固定換算為30天；請核對通知或公告生效日與異議截止日，不能只看天數。');
 if(objection)parts.push(guarantee?'若已提供相當擔保，不必再同時清償以處理這項異議；其他程序仍要核對。':'期限內有異議，請先確認是否已清償或提供相當擔保；兩者均未完成，不得先減額。');
 if(!parts.length)parts.push('須先經社員大會決議，再通知或公告債權人，給至少一個月提出異議。');
 return {direct:true,guarded:true,category:'普通合作社｜集體減額與債權人異議',title:'社員大會先決議；債權人異議期至少一個月',summary:parts.join(''),steps:[
  ['先確認責任類型與減額項目','有限責任合作社減少每股金額，以及保證責任合作社減少每股金額或保證金額，適用合作社法第21條。期內債權人提出異議時，應清償或提供相當擔保，兩者擇一。不是會員不服會議決議的救濟期限。'],
  ['變更登記與個人退股分開','依施行細則第11條，辦理變更登記時檢附社員大會決議紀錄、通知或公告結果、財產目錄及資產負債表。個別社員退社時退還股金另按合作社法第30條及章程，不等於集體減額。']],
  refs:[{title:'合作社法第21條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=21'},rule],questionState:{focus:'cross-explicit-answer-gate'},capitalReductionContext:{type:'capital-reduction'}};
}
function route(q){
 const t=norm(q);if(!t||t.length>410||/^(?:新題|另問)|公會|工會|農會|漁會|基金會|保險合作社|管委會|股東|法院出庭/.test(t))return null;
 const forced=t.match(/;確認合作社種類:(ordinary|credit)$/)?.[1];
 const b=t.replace(/;確認合作社種類:[a-z]+$/,'').replace(/(?:不是|並非|不是問|不是要問|不談|不是指)(?:一家|一般|普通)?(?:信用合作社|合作社|社區發展協會|一般協會)/g,'');
 if(!forced&&!/(?:合作社|信合社)/.test(b)&&/協會|社團法人|社會團體/.test(b))return null;
 const isCredit=forced?forced==='credit':/信用合作社|信合社/.test(b);
 const ordinary=/合作社|社員/.test(b);
 const out=(title,summary,steps,refs)=>({direct:true,category:isCredit?'信用合作社｜修章與變更登記':'一般合作社｜修章、社籍與變更登記',title,summary,steps,refs});
 const clarify=!forced&&/不確定|不知道|不清楚|分不出/.test(b)&&/普通.{0,12}信用|信用.{0,12}一般|信用.{0,12}普通/.test(b);
 if(!ordinary&&!isCredit&&!clarify)return null;
 const exactChange=/(?:修正|修改|變更|更改|修訂|更新|更換|改)(?:合作社)?章程|修章|修社章/.test(b);
 const name=/改名|改.{0,4}社名|名稱.{0,4}(?:改|變更)|變更.{0,4}名稱/.test(b);
 const address=/社址.{0,5}(?:搬|變|改|遷)|(?:搬|改|遷|變更).{0,5}社址/.test(b);
 const business=/改業務|(?:改|變更|增加).{0,6}業務|業務項目.{0,4}(?:改|變更)/.test(b);
 const eligibility=/社員.{0,5}(?:資格|入社條件|入社資格)|(?:入社|社籍).{0,4}資格|社籍|名冊/.test(b)&&/(?:改|變|搬|外地|本鄉|重新|退股|原)/.test(b);
 const reducing=/(?:降低|調降|減少|改低|降).{0,8}(?:每股|社股金額|保證金額)|(?:每股|社股金額|保證金額).{0,8}(?:下調|減少|降低)/.test(b);
 const returnTo0=/退社.{0,12}(?:回來|重新入社|再入社|再加入|撤回|反悔)|出社.{0,8}(?:再入社|再加入|回來)/.test(b);
 /* 理解把關1201-30：「退社股金拿得回來嗎」問的是退股金，不是退社後再回來 */
 const returnTo=returnTo0&&!(/(股金|社股|股款|股本|錢|退股)[^，,。？?]{0,8}回來/.test(b)&&!/(重新入社|再入社|再加入|撤回|反悔|回來當社員|回來入社)/.test(b));
 const onlyReturn=returnTo&&/(?:不是|並非|不談|不是要|不用|不想)修章|(?:不是|不辦|不改|不用改)章程/.test(b);
 const timing=/登記|備查|核定|社員大會|要重新|外地|退股|透過理事會|改章|股權/.test(b);
 if(!forced&&!clarify&&!exactChange&&!onlyReturn&&!returnTo&&!((name||address||business||eligibility||reducing)&&timing))return null;
 if(/解散|合併|併社|改成銀行|轉(?:成|為)銀行|改組為商業銀行/.test(b)&&!/(?:不|不是要)(?:解散|合併)/.test(b))return null;
 if(clarify)return {...out('先確認是一般合作社還是信用合作社','兩者都要先走適用的修章程序，但信用合作社另有核定程序，不能只套一般合作社的變更登記。請依登記證上的團體種類選擇。',[],[coop,credit]),
  choiceHeading:'您要辦哪一種合作社的修章？',choices:[['一般合作社','一般'],['信用合作社','信用']].map(([label,key])=>({label,question:String(q??'')+'；確認合作社種類:'+(key==='一般'?'ordinary':'credit')}))};
 if(isCredit&&returnTo&&!exactChange)return null;
 if(isCredit)return out('信用合作社修章：社內決議、主管機關核定與變更登記要分開','依信用合作社法第8條，修章不能只做一般合作社的變更登記，也不是有社員大會紀錄就能直接生效。',[
  ['先查這一項要如何提案及決議','核對現行核定章程和修正事項。信用合作社依法設有社員大會；有合法社員代表大會時，查第15條、相關法令、章程與本案的決議要求，不能把一般合作社的表決門檻直接搬來。'],
  ['縣（市）先轉請中央核定','在屏東，應依第8條向縣主管機關送件，由其轉請中央主管機關核定；直轄市走直轄市主管機關。第5條所列中央主管機關為金融監督管理委員會。'],
  ['另辦一個月內的變更登記','第8條也規定章程變更應於一個月內登記，未登記不能對抗善意第三人。請核對核定文件的生效／起算日期及應附資料，不拿一般合作社的社員大會決議日直接套算。']
 ],[credit]);
 if(returnTo&&(!exactChange||onlyReturn))return out('只是提出退社，和已經退社後再入社不同','先查退社是否已生效。只是提出申請但尚未出社，先向合作社書面釐清是否可撤回，不能當成已經重新入社；確已出社，才走再次入社。',[
  ['核對書面請求、生效日及章程','一般依合作社法第27條於年度終了時退社，原則提前三個月書面提出，章程得延長；依原申請、回覆和現行章程核對該次生效狀態與名冊。'],
  ['已出社才按第29條及第14條再申請','得由兩名以上社員介紹或提出書面請求。有限／保證責任由理事會同意並報告社員大會；無限責任由社務會提大會、出席社員四分之三以上通過。已退出的股金退還依第30條與章程處理，再入社不代表舊股金自動恢復。']
 ],[coop]);
 const steps=[
  ['先列清楚要改哪些章程條文', (name||address||business?'名稱、社址及經營業務均為章程事項及主要登記事項，不能只改招牌、聯絡地址或帳戶資料。如果只是通信地址而正式社址沒變，先核對原登記與章程。':'核對本次要變更的是社員資格、社址、股額或其他章程條款，區分只是填報聯絡資料和真的改章。')],
  ['由社員大會依法決議，再辦變更登記','如屬普通社員大會，理事會七日前以書面載明召集事由和提議事項通知社員。全體社員過半數出席且出席者過半數同意，正好一半不足；有其他法令或章程程序也要核對。確有合法社員代表大會者，先查代表資格及職權。修章決議後一個月內，依第9條第4項以書面檢具會議紀錄向主管機關辦變更登記。']
 ];
 if(/原社員|舊社員|重新|資格|退股|股金|名冊|居住|要住/.test(b))steps.push(['原社員不因修章自動重新入社或退股','先核對原名冊、舊章程與修正條款的生效和過渡安排：只限制將來入社，或也影響現有社員？不能只因住外地就自動刪名、強制退股、再收一筆或不發合法通知。出社、除名、再入與股金依第26至30條和適用章程辦；遇到資格改動的爭議先請主管機關確認。']);
 if(/委託|代投|代理|外地/.test(b))steps.push(['普通社員大會的書面委託','不能出席者可書面委託另一位社員，一人最多代理一人；要核對資格與委託書。這是普通社員大會，不直接套給理事會或另有選務限制的會議。']);
 if(reducing)steps.push(['減少每股金額另有債權人程序','有限責任減每股金額、保證責任減每股或保證金額，社員大會決議後須通知或公告債權人，給至少一個月異議。有人依法提出異議，先清償或提供相當擔保，不能先減。申請變更登記時敘明通知或公告結果，附決議紀錄、財產目錄及資產負債表。一般修章的一個月與債權人異議期不是同一件事；同次辦理時先向主管機關確認送件安排。']);
 /* 巡檢第310輪：只問修章流程（沒提原社員、重新入社、資格）時，標題直接回答流程；原標題保留給社籍問法 */
 if(!/原社員|舊社員|重新|資格|退股|股金|名冊|居住|要住|入社|社籍/.test(b))return out('一般合作社修章：社員大會決議後，一個月內向主管機關辦變更登記','合作社修改章程，要經社員大會決議（全體社員過半數出席、出席社員過半數同意），並在決議後一個月內，以書面檢具會議紀錄向主管機關辦理變更登記（合作社法第9條第4項、第48條）。',steps,[coop,...(reducing?[rule]:[])]);
 return out('一般合作社修章：原社員不必為了修章重新入社','修章是同一合作社變更章程，不是成立新社。原則由社員大會決議、依法辦理變更登記；不能因為要送登記，就叫原社員全部重入。',steps,[coop,...(reducing?[rule]:[])]);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,memberAdmission,reduction};return;}
root.verifiedCooperativeCharterMembership=route;
root.verifiedCooperativeCapitalReduction=reduction;
root.verifiedCoopMemberAdmission=memberAdmission;
})(typeof window!=='undefined'?window:globalThis);
