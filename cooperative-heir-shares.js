(function(root){
'use strict';
const law=(n,code='D0050112',name='合作社法')=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const civil=n=>law(n,'B0000001','民法'),assocLaw=n=>law(n,'D0050091','人民團體法');
const death=/過世|去世|死亡|身故|往生|逝世|死了/;
const assocCorp=/團體會員|公司會員|法人會員|公司(?:派|改派)|理事長|監事會主席/;
const officials={title:'人民團體選舉罷免辦法第17條：候補及補選',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=17'};
const credit={title:'金管會：信用合作社法第12條之1',source:'https://law.fsc.gov.tw/LawContent.aspx?id=FL006436'};
const privacy={title:'個人資料保護法第5、19、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'};
const answer=(kind,title,summary,steps,refs,priority=true)=>({direct:true,category:kind==='assoc'?'一般協會｜會員身故及會費':kind==='credit'?'信用合作社｜社股繼承':'一般合作社｜社員身故與社股',title,summary,steps,refs,questionState:{focus:'cross-member-death-shares'},heirSharesContext:{kind},heirSharesPriority:priority,actions:[{label:'聯絡承辦',view:'contact',sub:''}]});
function route(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>500||/農會|漁會|工會|公會|保險合作社|祭祀公業|股票|遺產稅|遺囑爭議|洪災|身故保險|社員代表喪失/.test(t))return null;
 const b=t.replace(/(?:不是|也不是|並非)(?:在問|要問)?(?:一般)?(?:信用合作社|信合社|協會|合作社)(?=[,、;。是而也])/g,'');
 const spokenVote=/(?:代|替|幫)(?:他|她|父親|亡者)(?:來|去|當場)?(?:舉手|投(?:這|那|一)?(?:次|票)?|表決)|(?:委託|授權|白紙黑字).{0,26}(?:代他投|代她投|還能沿用|可不可以沿用)/.test(b);
 const proxyVote=spokenVote||/(?:委託|代理|代投|代替).{0,26}(?:投票|出席|表決|算票|投嗎|這張|用嗎)|(?:投票|出席|表決|代投).{0,26}(?:委託|代理|委託單)|(?:舊|生前).{0,12}(?:委託書|委託單)|幫.{0,8}投嗎|(?:舊|生前).{0,6}委託(?:書|單)?.{0,10}(?:想投|能投|可以投)|(?:舊|生前).{0,6}委託(?:書|單)?.{0,30}(?:應到|算出席|投不投|代投)/.test(b)||/(?:簽好|簽過|有寫).{0,18}(?:大會的票|投那一票|投這一票|替他投)|(?:委託書|代理書|委託單).{0,42}(?:代(?:為|往)?投|替.{0,5}投|投[^，。！？；?!]{0,18}(?:大會的票|那一票|這一票|這票|該票))|(?:以|替|代)(?:亡者|過世社員|死者)(?:的)?身分.{0,15}(?:出席|投|表決)/.test(b);
 const continuation=prior?.kind&&/^(?:那|我補充|補充|更正|我更正)/.test(b)&&!/另問|換一題|換個題|新題/.test(b)&&/(?:繼承人|遺產|家屬|監護人|法定代理人|那位).{0,50}(?:領|資格|社員|會員|股金|理事|投票|代投|會費|公告)|(?:未成年人|七歲).{0,24}(?:自己|社員)/.test(b);
 const deniesDeath=/(?:並未|並沒有|並沒|沒有|還沒|沒|不是|尚未|並非|未曾|未)(?:要問|在問)?(?:社員|會員)?(?:死亡|過世|去世|身故|往生|逝世|死了)/.test(b);
 const spokenDeath=/(?:爸|媽|父親|母親|家人|長輩).{0,20}(?:人)?已經走了|(?:我爸|我媽|父親|母親|家人|長輩)(?:人)?已(?:經)?走了/.test(b)&&!/離開會場|出門|走出|先走|還沒走/.test(b);
 const explicitDeath=(death.test(b)||spokenDeath)&&!deniesDeath;
 const ordinaryScope=/合作社/.test(b)&&!/信用合作社|信合社|協會|社會團體|公會|跨團體|另外(?:一|一間)個?團體/.test(b);
 const factualMeeting=b.replace(/(?:如果|若|假如|倘若)(?:是|為)(?:理事會|監事會|社員大會)/g,'');
 const exceptBoard=factualMeeting.replace(/(?:不是|而非|並非)(?:普通合作社的?)?(?:理事會|監事會)/g,'');
 const realBoard=/(?:是|開的是|要開的是|要開|現在開|本次開|這次開|召開|通知寫的是|通知寫|明確寫)(?:普通合作社的?)?(?:理事會|監事會)|普通合作社(?:的)?(?:理事會|監事會)/.test(exceptBoard);
 const realAssembly=/(?:是|開的是|要開的是|要開|改成|這次開|召開)社員大會/.test(factualMeeting.replace(/(?:不是|而非|並非)社員大會/g,''));
 const twoMeetings=/同一天|同日|兩場|另一場|一場.{0,30}(?:又|另)開/.test(b)&&!/^更正只問(?:第二場|後面那場)/.test(b);
 if(ordinaryScope&&!realBoard&&!realAssembly&&!twoMeetings&&!explicitDeath&&/監事開的會|監事(?:召集|主持)|是監事主持/.test(b)&&/社員大會/.test(b)&&/委託|代投|代理|幫(?:別人|他)投/.test(b)){
  return {...answer('coop','先確認監事開的是哪一種會議','如果是監事會，不能用社員大會委託書代投；如果是監事召集的社員大會，仍可按同社社員書面委託規則辦理。請看通知寫的是監事會，還是社員大會？',[],[law(39),law(50),law(53),law(54)]),heirSharesSafety:true};
 }
 if(ordinaryScope&&realBoard&&!realAssembly&&!twoMeetings&&/社員大會/.test(b)&&/委託|代投|代理|幫(?:別人|他)投|那一張.{0,8}投/.test(b)&&!/董事|法人|股金|繼承|借款/.test(b)&&(!explicitDeath||deniesDeath)){
  const board=/監事會|監事開的會/.test(exceptBoard)?'監事會':'理事會';
  return {...answer('coop',board+'不能拿大會委託書代投','不能。社員大會的書面委託不能用在'+board+'代投，也不能計入出席人數。',[['按本場實際出席與決議記錄','在這一場分別留存實際出席人員、簽到與表決結果，不把社員大會的委託書搬過來。']],[law(50),law(53),law(54)]),heirSharesSafety:true};
 }
 if(ordinaryScope&&realAssembly&&!realBoard&&!twoMeetings&&!explicitDeath&&/(?:健在|資格有效|仍具社員|仍為社員)/.test(b)&&!/(?:不|非)健在/.test(b)&&/書面(?:委託|指定)|委託書/.test(b)&&/(?:同一社|同社|同一(?:家|個)?合作社)(?:的)?(?:另一(?:名|位))?(?:有資格的)?社員/.test(b)&&/可否|能不能|可以|最多|上限/.test(b)){
  return {...answer('coop','社員大會：有效社員可書面委託同社社員','可以。具有效社員資格的人不能出席社員大會時，可書面委託另一位同社社員。一名受託社員最多代理一人，不能拿大會書面委託用在理事會或監事會。',[],[law(49),law(50)]),heirSharesSafety:true};
 }

 // A retraction of death only affirms proxy when the new member facts are explicit.
 const aliveProxy=deniesDeath&&/^(?:更正|我更正)/.test(b)&&/資格有效|仍(?:是|為)社員|健在社員|本人健在/.test(b)&&/(?:書面|委託書)/.test(b)&&/(?:同社|同一(?:家|個)?合作社)(?:的)?(?:另一(?:位|名))?社員/.test(b)&&/社員大會/.test(b)&&/(?:代投|代理)(?:這次|社員大會|投票|嗎|[？?]|$)/.test(b)&&!/(?:理事會|監事會|社員代表大會|信用合作社|信合社|非社員|不確定|還沒簽|沒簽|未簽|另問|另有)/.test(b)&&(b.includes('合作社')||prior?.kind==='coop');
 const correctedSecondProxy=prior?.kind==='coop'&&(prior.memberAssembly===true||realAssembly)&&/^(?:更正|我更正)/.test(b)&&/(?:社員|本人)(?:還在|仍在|健在|沒有過世|沒過世)/.test(b)&&/不能出席|無法出席/.test(b)&&/書面.{0,8}(?:委託|找|請)/.test(b)&&/另一(?:名|位)社員/.test(b)&&/已(?:經)?(?:代|代理)了?(?:一|1)(?:位|名|人)/.test(b)&&/理事會|監事會|社員代表大會|信用合作社|信合社|換題|新題|另問/.test(b)===false;
 if(correctedSecondProxy)return {...answer('coop','社員大會同一人不能代理兩位社員','這次是健在的社員缺席，不是死亡出社。可以書面另找一位有資格、還沒有代理別人的同社社員；原受託人已代理一位，不能再代第二位，也不能把這一份計入有效出席。',[['先由合作社核對兩份委託狀態','避免重複計入；親屬不因親屬身分可代，須是合格社員且有效受託。']],[law(49),law(50)]),heirSharesSafety:true};
 if(aliveProxy)return {...answer('coop','更正為健在社員：按社員大會的書面委託辦理','如果本人仍具社員資格，而且已書面委託同社另一位社員，可依法代投本次社員大會。同一名代理人最多代理一位社員。',[['委託前核對資格與原件','由合作社依社員名冊、章程及大會程序核對；不適用於理事會或監事會。']],[law(49),law(50)]),heirSharesSafety:true};

 const priorProxy=continuation&&prior.kind==='coop'&&proxyVote&&!deniesDeath&&!/協會|社會團體|信用合作社|信合社|另一|另有|其他人/.test(b);
 if(deniesDeath&&!explicitDeath)return null;
 if(!explicitDeath&&!continuation)return null;
 const share=/股金|社股|股份|退股|轉股|股權轉讓|繼承人|繼任|家屬.{0,9}(?:社員|股份)/.test(b);
 const coop=/合作社|社員/.test(b)&&!/協會|社會團體/.test(b)||continuation&&prior.kind==='coop'&&!/協會|社會團體/.test(b);
 const minor=/未成年|[七7]歲|[六6]歲|小孩|兒童|監護人|法定代理人/.test(b);
 const creditKind=/信用合作社|信合社/.test(b)||continuation&&prior.kind==='credit'&&!/一般合作社|普通合作社/.test(b);
 if(creditKind){
  if(!share||!/退|領|結算|期限|年度|拿回/.test(b))return null;
  return answer('credit','信合社退股有專門規則，不直接套一般合作社','先由信合社驗證社員身故及繼承關係。年度終了只是計算基礎之一，不能直接用一般合作社規則或以死亡日當給付期限。',[
   ['請信合社依第12條之1核對股金與期限','出社股金依章程請求，按營業年度終了經社員代表大會決議通過的決算淨值除以股數，每股上限為面額；依信用合作社法第12條之1，該股金應於社員代表大會決議通過後三個月內退還。不把自請退社的三個月預告套到死亡。'],
   ['股金、存款與遺產分開','先要信合社列所需繼承與死亡證明、代表領取權限和實際決算時點。存款、借貸、股金不可視為同一筆；多人或未成年人由有權人依文件辦理。不要在小屏貼證件。']
  ],[credit,civil(1148)]);
 }
 const namedCoop=/合作社|(?:社員|社員大會)(?:[^，。！？；]{0,12})(?:過世|去世|死亡|身故|往生|逝世|死了)/.test(b);
 const narrowVote=coop&&proxyVote&&(explicitDeath&&(namedCoop||continuation)||priorProxy)&&!/解散|清算|合併/.test(b);
 const shareQuestion=share||narrowVote&&/出資|股份|退回原額|按面額/.test(b);
 const oldRoster=narrowVote&&ordinaryScope&&!realBoard&&!/社員代表大會|候補|準社員|剔除|已扣|不含|不包括|另有.{0,8}(?:死亡|退社|資格)/.test(b)&&/名冊|分母|人數|門檻/.test(b)
  ? b.match(/(?:名冊|原本|原有|原先|本來).{0,5}([1-9]\d{0,4})(?:名社員|名|人)?(?:[，,、且也]|而且)*(?:包括|含|算進|有算)(?:著|進)?(?:他|她|本人|父親|死者|亡者|爸爸|爸(?:爸)?|該社員)/)
  : null;
 const rosterStep=oldRoster&&Number(oldRoster[1])>1?[['先更正名冊再計算', '若其他資格均不變，原名冊 '+oldRoster[1]+' 人含一位已故社員，社員基數應從 '+oldRoster[1]+' 人改為 '+(Number(oldRoster[1])-1)+' 人。不得用死者舊委託補出席；家屬若另有有效社員資格才用本人的權利。']]:[];
 const specificDeathAssembly=explicitDeath&&/(?:普通|一般)?合作社(?:的)?社員大會|(?:是|下次|本次|這次|之後的|往後的|的)社員大會/.test(factualMeeting)&&!/不是社員大會|並非社員大會|社員代表大會|理事會|監事會/.test(b);
 const earlyDeathProxy=narrowVote&&ordinaryScope&&explicitDeath&&!realBoard&&!twoMeetings&&!/社員代表大會|理事會議|監事會議|其他團體|年度決算|跨社/.test(factualMeeting);
 if(narrowVote&&!shareQuestion){
  return {...answer('coop','社員過世後，不能用生前的委託書代投','不能。死亡即出社，往後的社員大會不能把過世者列入出席或表決，也不能用生前的委託書補人數或票。',[
   ['已是社員的家屬只能用自己的票','合作社法第49、50條的表決及書面代理限具社員資格者；家屬若原本有資格，仍可自己出席投自己的票。'],
   ...rosterStep,
   ['股金另向合作社確認','家屬可能有股金繼承或依法退還的權利，但不承接社員身分。請合作社核對會籍、章程及繼承證明；不用把證件貼到櫃檯。']
  ],[law(20),law(26),law(49),law(50)]),heirSharesSafety:true,earlyDeathProxy,heirSharesContext:{kind:'coop',memberAssembly:specificDeathAssembly}};
 }
 if(coop&&shareQuestion){
  const transfer=/生前.{0,14}(?:轉讓|轉股)|股權轉讓|沒有轉讓契約/.test(b)&&!/不再主張|沒有轉讓契約|沒有簽轉讓/.test(b);
  const debt=/欠款|債務|結欠|抵銷|短絀/.test(b);
  const inspect=/查帳|股金帳|要看.{0,5}股金|查閱/.test(b);
  const proxy=/委託|代投|代理|代表他|代替.{0,8}投票/.test(b)||narrowVote;
  const priority=/有限責任|普通合作社|一般合作社|不想入社|先.{0,8}(?:當|成為)社員|非社員|會員還是|未成年|查帳|投票|結清|先拿回|同意|社員大會/.test(b)||!!continuation||narrowVote;
  const status=['死亡出社不是自行退社','合作社法第26條列死亡為出社事由，不用等第27條自請退社的年度終了及預告程序。原社員身分不由家屬接手。'];
  const inherited=['先查繼承和會籍，非社員不用為領股金先入社','第20條規定繼承人承繼社股的相關權利義務。已是正式社員者仍按自己的資格，持股增加不等於多一票。繼承人若不是社員，想入社才另依第11、14條和章程辦；沒有依法加入，依規定退還其股金，不能要求為領股金必須先入社。共同繼承時先核證明及領款權限。'];
  const steps=[
   ...(transfer?[['生前有簽字，仍要先查合作社是否同意','第20條原則需合作社同意才可讓與或以社股擔保（法定執行或清算等例外另查）。只有生前的轉讓文件、沒有合作社同意，不能當成社股已轉給對方；先查社股簿、合約和同意紀錄，再辦繼承及結算。']]:[]),
   status,inherited,...rosterStep,
   ...(minor?[['未成年人可領遺產權利，不等於具投票資格','若涉及未成年人的領款簽收，先由法定代理人確認需由誰依法代辦或同意，不能單憑年齡判可自行辦。依第11條與章程，有限責任合作社有準社員的條件；六歲以上未達七歲的無行為能力人由法定代理人申請，限制行為能力人需法定代理人書面同意。準社員無表決、選舉、被選舉及罷免權。依法領股金不以先申請準社員為條件。']]:[]),
   ...((proxy||/投票|社員大會/.test(b))?[['社員大會的投票與繼承分開','在有效會籍下，一名社員用自己的權利；第50條是不能出席的社員書面委託其他社員、一人最多代理一位。死亡已出社，不能延用死亡前的委託在之後的大會代投，也不能把票交給家屬。']]:[]),
   ...(inspect?[['先分自己的結算資料，與法定書類查閱','先請合作社書面提供該筆股金、繳付和結算明細；第37條的法定書類查閱權屬社員或合作社的債權人。如果以已具債權的身分申請，請提出身分及權利依據，合作社按第35、36條與必要範圍審查；非社員不等於當然沒有此途徑，也不等於可取所有社員資料。']]:[]),
   ['退多少和何時拿到，不能用面額或死亡日直接判定','依第30條與章程核對應退範圍，以營業年度終了時財產為一般計算基礎，章程另有規定依其規定。死亡出社不必等年底，股金結算和給付是另一件事，不保證死亡當日領到。先問章程、決算期間、受領權及付款安排；不要在小屏貼身分或完整戶籍資料。'],
   ...(debt?[['債務及股金不要自行相抵','先核每筆欠款的契約、金額、到期和爭議。合作社法第18條限制社員用已繳股金抵其債務；不能因此推定合作社一定可扣除所有爭議款。財產權利義務依民法第1148條處理，繼承人清償以所得遺產為限；無限／保證責任合作社另查第31條。']]:[])
  ];
  return {...answer('coop','社員身故即出社；繼承股金不用先入社',(narrowVote?'不能用過世社員生前的委託書，在其死亡後的社員大會代投或計入出席。':'')+'家屬不會因繼承就自動成為社員。非社員可以依規定辦理應退股金，不必先加入；先核繼承文件及章程，再分股金、資格和投票。'+(/年底|年度結束|年度終了|年度中/.test(b)?' 死亡出社不用等到年度結束；股金計算日期另看章程與第30條。':''),steps,[law(11),law(14),law(20),law(26),law(30),...(proxy||/投票|社員大會/.test(b)?[law(50)]:[]),...(inspect?[law(35),law(36),law(37)]:[]),...(debt?[law(18),law(31),civil(1148)]:[]),...(minor?[civil(13),civil(76),civil(77)]:[])],priority),heirSharesSafety:narrowVote,earlyDeathProxy,heirSharesContext:{kind:'coop',memberAssembly:specificDeathAssembly}};
 }
 const assoc=/協會|社會團體|社團法人/.test(b)||continuation&&prior.kind==='assoc';
 const fee=/會費/.test(b)&&/溢繳|多繳|重複繳|繳.{0,7}兩次|退回|已繳/.test(b);
 const board=/個人會員兼理事|普通理事|當理事/.test(b)&&/合併|代投|理事缺額|家屬資料|遞補/.test(b);
 if(!coop&&assoc&&!assocCorp.test(b)&&(fee||board)){
  const steps=[
   ['會籍、表決權不能轉給家屬','依人民團體法第15、16條，個人會員死亡即出會；家屬不能接其會籍或再投一票。家屬原有合法會籍時，可用本人的一個權利，不合併加票。'],
   ...(board?[['理事會不能代理，理事缺額另外補','第31條理事須本人出席，家屬不能替已死亡的理事投票。依第23條與選罷辦法第17條，候補依次遞補，仍低於章程名額三分之二才補選足額。只缺理事不是缺理事長。'],['家屬資料不必貼公告','更正內部名冊並保留必要證明；若依法或依章程需通知人事變動，只揭露必要資訊，不張貼可識別的家屬資料或完整證件。']]:[]),
   ...(fee?[['已繳會費與真正溢繳要分開','死亡不會讓已繳會費自動退還。先查有效章程、繳費期間、會費決議、收據或轉帳、是否同一筆重複，以及是否已有退款。若確有溢繳並有返還請求權，再以遺產的一部分核對受領權。並非所有款必退或不退。'],['請家屬由正式窗口出示必要證明','可先準備原繳費單據、死亡和合法繼承或授權證明；共同繼承時，核對誰有權申請與領取。保存查核紀錄，不在小屏輸入證件。']]:[])
  ];
  return answer('assoc',fee?'協會會員身故：已繳會費、溢繳和會籍分開':'協會理事過世：家屬不能代票，依法處理理事缺額',fee?'先查是不是真的重複繳或溢繳；已繳的正常會費不因死亡自動退，也不能用原會籍換票。':'家屬若原本有會員資格，可照自己的資格行使；不會承接或合併過世者的票或理事職務。',steps,[assocLaw(12),assocLaw(15),assocLaw(16),...(board?[assocLaw(23),assocLaw(31),officials,privacy]:[]),...(fee?[civil(1148),civil(179)]:[])]);
 }
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCooperativeHeirShares=route;
})(typeof window!=='undefined'?window:globalThis);
