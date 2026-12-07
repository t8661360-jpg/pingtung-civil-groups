(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const ca=n=>ref('合作社法','D0050112',n),ce=n=>ref('合作社選舉罷免辦法','D0050022',n),pa=n=>ref('人民團體法','D0050091',n),pe=n=>ref('人民團體選舉罷免辦法','D0050093',n),pm=n=>ref('人民團體會務輔導辦法','D0020094',n);
const label={ar:'協會的一般大會決議',ae:'協會的選舉或罷免',cr:'普通合作社的一般大會決議',ce:'普通合作社的現場選舉'};
const valid=k=>Object.hasOwn(label,k);

function corporateRemedy(input,previous){
 const current=String(input??'').normalize('NFKC').replace(/\s/g,'');
 // A late note is not the same as an on-site procedural objection.
 const noLive=/(?:當場|現場|當下|當天).{0,5}(?:沒有|沒|未)(?:有)?(?:開口(?:說)?|出聲|吭聲|在場|提出|表示|說有|說不行|說)?(?:對程序)?(?:異議|反對|出聲|吭聲|(?=[，,。；;!?！？]|$))|(?:散會|會後|回家|隔天|第二天|翌日)(?:以)?後?才(?:寄信|傳(?:訊息|LINE)|寫(?:信|電子郵件)|說|講|反對|提出)|(?:只|僅)(?:在)?(?:散會|會後|回家|隔天)(?:後)?(?:才)?(?:寄信|寫(?:信|電子郵件)|抗議|反對)|(?:沒|未)(?:有)?(?:在)?(?:當場|現場|當下|那時)(?:對(?:召集)?程序)?(?:提出|表示|開口說)?(?:程序)?(?:異議|反對|出聲|吭聲)/;
 const yesLive=/(?:當場|現場|會場|會議時).{0,12}(?:反對|異議|程序不對|不同意|抗議)/;
 const yesProcedure=/(?:當場|現場).{0,10}(?:對|針對).{0,14}(?:程序|通知|召集|決議方法).{0,10}(?:反對|異議|抗議)|(?:當場|現場).{0,9}(?:反對|抗議).{0,10}(?:程序|通知|召集|決議方法)/;
 const affirmAttendance=/(?:我|本人)(?:人)?(?:其實|當天|那天|當時|也|確實)?(?:有|已)(?:親自)?(?:到場|出席|在場|去(?:會場|會員大會|開會)?|到(?=沒有|但|[，,。；;]))|我(?:人)?(?:其實|確實|也)?(?:是)?到(?:了|那裡)|我(?:就)?當場|我在現場|我坐在會場/;
 const absentRe=/(?:我|本人)(?:當天|那天)?(?:人)?(?:沒(?:有)?|未|不曾)(?:去|出席|到場|參加|到)(?:會議|現場|那場)?/;
 const cleanEvidence=t=>t.replace(/(?:不是|並非)(?:只有|只|有|在)?(?:回家|會後|散會後|隔天)(?:後)?才(?:寄信|寫(?:信|電子郵件)|說|講|反對|提出)/g,'').replace(/(?:不是|並非)(?:有|曾)?(?:當場|現場)(?:有|曾)?(?:反對|異議|抗議)/g,'');
 const follow=previous?.corporate===true&&/^(?:更正|補充|其實|我剛說錯)/.test(current)&&!(/合作社|公會|理事會|改問|另(?:外|問)|選舉|改選/.test(current))&&(noLive.test(cleanEvidence(current))||yesLive.test(cleanEvidence(current))||absentRe.test(current));
 const q=follow?previous.q:current;
 if(!q||q.length>460)return null;
 const t=q.replace(/(?:不是|並非|不打算)(?:在)?(?:想|要|問|談)?(?:理監事|理事、監事|理事|監事)?(?:改選|選舉|罷免)(?:啦|喔|哦|啊|耶|欸)?(?=$|[，,。；;、:?!]|而是)/g,'').replace(/(?:不是|並非)理事會(?=[，,。；;]|而是|是)/g,'').replace(/(?:不是|並非|不問|不談|不涉及|也不是|不是在問)(?:一般|普通)?(?:租約|租借|改選|選舉|罷免|合作社|公會)(?=$|[，,。；;、:?!]|也|而是)/g,'');
 if(/合作社|公會|工會|財團法人|公司|股東|管委會|社區公寓|租約|選舉|改選|罷免|只要知道個資|只問個資/.test(t))return null;
 if(/(?:不是|尚未|未曾|未|沒(?:有)?|還沒|不確定|不知道)(?:說|在|辦(?:理)?|完成|去|向){0,4}(?:法院)?(?:社團)?(?:法人)?登記|(?:不確定|不知道|還要查).{0,12}(?:法院|法人登記)/.test(t))return null;
 if(!/(?:已(?:經)?)(?:在|到|向|於|做過|辦(?:理)?|完成){0,3}法院(?:辦(?:理)?|完成)?(?:社團)?(?:法人)?登記|(?:在|向|到)?法院(?:那邊|那裡|這邊)?(?:有|已經?|已辦理)登記(?:為|成)(?:法人|社團法人)|法院(?:那邊|那裡|這邊)(?:有|已經?)(?:辦(?:理)?)?法人登記|法院(?:已|已經)?登記(?:的)?(?:一般|普通)?(?:協會|社會團體|社團法人)|(?:有|已|曾|協會是)(?:到|去|在|向|經)?法院(?:辦(?:理)?|完成)?(?:法人)?登記|法院(?:的)?(?:社團)?法人(?:登記|證書)|(?:已是|本會是|我們是)社團法人/.test(t)||!/協會|社會團體|社團法人/.test(t))return null;
 if(!/總會|會員(?:代表)?(?:大會|會議)|(?:一般)?決議|會費(?:案|提案|議案|新決議)|通知.{0,9}(?:議案|漏(?:列|掉|了).{0,4}(?:這|該|那)?(?:個)?案|沒(?:有)?(?:提|列|說|寫|講)|未列|沒有這項|沒有這案)/.test(t)
   ||!/撤銷|撤(?:掉)?(?:這|那|該)(?:一)?(?:個|項)?(?:案|決議)|法院.{0,5}撤(?=$|[，,。；;?!])|(?:推翻|翻案).{0,14}(?:表決|決議|找|誰|法院|多久)|大會決議.{0,8}無效|決議有沒有效|(?:不服|反對|提出異議|有異議).{0,22}(?:法院|向誰|期限|多久)|(?:法院|縣府).{0,8}(?:多久|期限|救濟|能否替代)/.test(t)
   ||!/通知|程序|手續|召集|決議方法|議程|臨時(?:新增|加|提)|違章|違(?:反)?章程|票數/.test(t))return null;
 const c=ref('民法','B0000001',56), pd=ref('個人資料保護法','I0050021',5);
 const at=/我.{0,8}(?:出席|到場|在場)|本人.{0,7}(?:出席|到場)|有出席|有到場/.test(t)&&!/(?:我|本人).{0,6}(?:沒|未)(?:出席|到場)/.test(t);
 const evidence=cleanEvidence(follow?current:t);
 const statedNo=noLive.test(evidence)&&!/(?:不是|並非)(?:沒|未)(?:有)?(?:在)?當場/.test(evidence);
 const absent=absentRe.test(evidence);
 const wasThere=!absent&&(at||affirmAttendance.test(evidence)||/我.{0,5}(?:親自)?在(?:場|會議|現場)/.test(evidence)||Boolean(follow&&previous.attended));
 const withoutObjection=statedNo&&wasThere;
 const withProcedure=!absent&&!statedNo&&yesProcedure.test(evidence)&&(wasThere||/我|本人/.test(evidence));
 const observed=withoutObjection?'您已出席卻未當場對召集程序或決議方法提出異議，不能循這一項請求法院撤銷；散會後才反對不取代當場異議。':absent?'您未出席，不受在場異議的限制，仍須說明程序如何違反法令或章程。':yesLive.test(evidence)?'若當場反對的是通知未列案等召集或表決程序，請保留當場針對召集程序或決議方法提出異議的證明。單純投反對票或反對收費高低，不當然等於提出程序異議。':'若有出席，卻沒對召集程序或決議方法當場提出異議，不能用這個撤銷程序；請先核對出席和當時怎麼反映。';
 const fee=/會費|費率|催繳|收費/.test(t);
 const data=/查閱|會議紀錄|簽到|電話|簽名|公開|貼網|群組|報表/.test(t);
 const steps=[
  ['程序問題：由決議日起算三個月','若召集程序或決議方法違反法令或章程，可在決議後三個月內向法院請求撤銷，不是等拿到會議紀錄才起算。'+observed],
  ['內容本身違法或違章程：與程序撤銷分開','民法第56條第2項規定，決議內容違反法令或章程者無效；這不是把程序撤銷的三個月改套在內容無效。哪一類要看原通知、章程原文與實際決議，不先斷定個案結果。'],
  ['保留原始文件；縣府監督不代替法院','留下原通知及收受證明、適用的章程、議程、原始會議紀錄、出席及表決與當場異議紀錄。主管機關依人民團體法第58條有監督處置權；向縣府反映不等於向法院請求，也不要以為等待縣府回覆會停止法院期限。']
 ];
 if(data)steps.push(['查閱與公開是兩回事','會員先向協會指定日期及議案，請求查閱依法留存的會議紀錄。不要刪除原始證據，也不要公開整份簽到表、電話或簽名；閱覽或依法提出證據時按必要範圍處理個資。']);
 if(fee)steps.push(['有爭議的新費率，先查生效依據','先核現行有效章程、原決議與本案是否已依法完成必要程序，將疑義書面反映。不要只因群組公告或已向縣府反映，就認定新費率已生效或所有收費都自動暫停。']);
 const member=t.match(/(?:全體|總共|仍是|共有|全會)(?:會員|社員)?(?:人數)?(?:是|為)?(\d+)人/),attendance=t.match(/(\d+)(?:人|個)?(?:有效)?出席|(?:有效)?出席(?:是|有)?(\d+)(?:人|個)/),votes=t.match(/(?:投|贊成|同意)(\d+)票|(\d+)票(?:同意|贊成)/);
 const total=+(member?.[1]||0),present=+(attendance?.[1]||attendance?.[2]||0),agree=+(votes?.[1]||votes?.[2]||0);
 const charter=/改章程|章程修改|修章/.test(t)&&total>=present&&present>=agree&&present>0&&votes&&!/暫估|假設(?:不是|不算)|書面.{0,10}(?:票|同意)/.test(t);
 if(charter){
  const min=Math.ceil(present*3/4),quorum=Math.floor(total/2)+1;
  steps.unshift(['修章表決另外算',`若這是會員大會當場表決而非全體書面同意，依民法第53條須至少${quorum}人出席，${present}名出席至少要${min}票同意。您提供的是${agree}票，${present>=quorum&&agree>=min?'達法定數字門檻，但尚須核對通知等程序':'未達出席或票數門檻，不能被記成已通過或直接以這個決議辦理章程變更'}。`]);
 }
 return {direct:true,category:'已登記協會｜大會決議爭議',title:'區分程序瑕疵與決議內容違法',summary:withoutObjection?'您有出席卻未當場對程序提出異議，不能依民法第56條第1項請求撤銷。決議內容本身是否違法無效，仍須另看。':withProcedure?'如果召集程序或決議方法確實違反法令或章程，且您有在現場針對程序表示異議，可在決議日起三個月內向法院請求撤銷。不從縣府收件、備查或取得紀錄時起算；是否撤銷由法院審認。向縣府反映不能代替向法院請求。':'若是召集或表決程序有瑕疵，法院撤銷的期限原則上從決議日起三個月，不從取得會議紀錄起算；若是決議內容違反法令或章程，屬不同的無效問題。向縣府反映不能代替向法院請求。',steps,refs:[c,pa(58),...(charter?[ref('民法','B0000001',53)]:[]),...(data?[pm(12),pd]:[])],meetingObjectionContext:{q,corporate:true,attended:wasThere||withProcedure},questionState:{focus:'cross-verified-corporate-resolution-remedy',domain:'assembly-procedure-remedy'}};
}

function ordinaryCoopPostalCase(raw,prev){
 const clean=raw.replace(/(?:不是|並非)(?:在問)?(?:一般)?(?:協會|社會團體)(?=[，,。；;]|是|而是)/g,'');
 if(/信用合作社|信合社|農會|漁會|工會|同業公會|商業會|另(?:一家|一個|一間).{0,5}(?:合作社|協會)|非(?:會議|集會)|通訊(?:選舉|投票)|電子(?:投票|選舉)|協會.{0,12}(?:改選|選舉|異議)|一般決議|寫(?:改|修)章程/.test(clean))return null;
 const fresh=/^(?:換(?:個|新)?題|另問|新題|另外問)/.test(clean);
 const follow=!fresh&&prev?.kind==='ce'&&/^(?:更正|補充|不是|其實)/.test(clean)&&/郵戳|寄|掛號|出席/.test(clean);
 if(!/合作社/.test(clean)&&!follow)return null;
 const knowsElection=/選舉|改選|選(?:理監事|理事|監事)/.test(clean)||follow&&/選舉|改選|選(?:理監事|理事|監事)/.test(prev.q||'');
 if(!knowsElection||!(/異議|郵戳|書面.{0,10}(?:郵|寄)|寄.{0,10}(?:縣府|主管機關)/.test(clean)||follow))return null;
 const absent=/(?:我|本人).{0,13}(?:未出席|不曾出席|沒(?:有)?(?:親自)?(?:出席|參加|到場|去|到會場))/.test(clean);
 const present=!absent&&/(?:我|本人).{0,10}(?:全程出席|(?:有|確實|親自)(?:出席|到場|在場))/.test(clean);
 const noOnsite=/(?:沒(?:有)?|未)(?:能|曾|在)?(?:當場|現場)(?:向主席)?(?:提出|反映|表示)/.test(clean);
 const withoutNegated=clean.replace(/(?:不是|並非)(?:第)?([0-9一二三四五六七八九十]+)(?:天|日)(?:才)?(?:到郵局|郵戳|蓋戳|寄|掛號)(?:的)?/g,'');
 const postal=withoutNegated.match(/第?([0-9一二三四五六七八九十]+)(?:天|日)(?:才|已|的)?(?:郵戳|蓋戳|照郵局郵戳寄|把(?:書面)?異議(?:掛號)?寄|到郵局(?:掛號)?|掛號(?:寄)?|寄(?:書面|出|件)?)/);
 const m={"一":1,"二":2,"三":3,"四":4,"五":5,"六":6,"七":7,"八":8,"九":9,"十":10};
 const day=Number(postal?.[1])||m[postal?.[1]]||0;
 const knownAbsent=absent||follow&&!present&&prev?.coopPostalAbsent===true;
 if((!present&&!knownAbsent)||(!day&&!(present&&noOnsite)))return null;
 const byLaw='合作社的現場選舉，未出席的選舉人或被選舉人應在會議後3日內，以書面向主管機關提出。郵寄以郵戳為準，不以寫好或收到的日期為準。';
 const head=present?(noOnsite?'您有出席、卻未當場向主席提出，不能改用未出席者的會後3日途徑。':'現場出席的選舉人或被選舉人，對宣布結果有異議，應當場向主席提出。'):
 (day===0?byLaw:'依你給的條件，郵戳是第'+day+'日，'+(day<=3?'通常仍在3日內，主管機關較晚收到不會因此逾期。':'通常已超過3日，不能用寫好日期取代郵戳。')+' '+byLaw);
 return {direct:true,category:'普通合作社｜現場選舉異議',title:'分清是否出席，再看郵戳',summary:head,steps:[['保留原來的證明','請留下原通知、宣布結果的時間、可證明本人資格及出席狀況的資料，以及書面影本、信封郵戳與掛號收據。若期限末日或選舉形式有疑義，帶實際日期與資料向主管機關確認；不在這裡上傳整份名冊。']],refs:[ce(37)],meetingObjectionContext:{q:follow?(prev.q+'；'+clean).slice(0,480):raw,kind:'ce',coopPostalAbsent:knownAbsent,choices:[]},questionState:{focus:'cross-meeting-objection-path'}};
}
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>560)return null;
 const postal=ordinaryCoopPostalCase(raw,prev);if(postal)return postal;
 const intent=raw.replace(/(?:並非|不是|不)(?:要)?(?:問|談|討論|處理|提起|申請|請求)?(?:撤銷(?:大會)?決議|撤銷)(?:這件事)?(?=$|[，,。；;、:：]|而是)/g,'');
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(raw,{}):null;if(vr&&vr.questionState&&vr.questionState.focus==='cross-1202r47')return null;if(vr&&vr.direct&&(vr.questionState&&vr.questionState.focus==='patrol-313-charter-objection'||/^大會沒通過章程修改案/.test(vr.title||'')))return null;}catch(e){} /* 交叉巡檢第47輪：決議違反章程撤銷、決算未經監事會審核直接送大會，讓給已核對的直接答案；巡檢313：會員不同意修改章程、大會沒通過章程修改案，也讓給規則層直接答案 */
 // A proposed expulsion before the assembly is not an objection to a completed decision.
 if(/除名/.test(raw)&&root.verifiedDisciplinaryMembership?.(raw)?.preAssemblyExpulsion)return null;
 const pick=raw.match(/^櫃檯確認異議類型:(ar|ae|cr|ce)$/)?.[1];
 if(pick&&(!prev?.q||!prev.choices?.includes(pick)))return null;
 const relevant=pick?prev.q:intent;
 // An explicit negation of an election is not an affirmative election token.
 const negatedElection=/(?:不是|並非|不要)(?:在)?(?:問|談|要問|要談)?(?:現場)?(?:投票選(?:理監事|理事、監事|理事|監事|社員代表)|選(?:理監事|理事、監事|理事|監事|社員代表)|(?:選舉|改選)(?:結果|異議)?)(?=[，,。；;、:：！!？?]|而是|是|$)/g;
 const unnegated=relevant.replace(negatedElection,'');
 const scopedCoopDecision=unnegated!==relevant&&/合作社|社員(?:代表)?大會/.test(unnegated)&&/社員(?:代表)?大會.{0,11}(?:決議|議案)/.test(unnegated);
 const t=(scopedCoopDecision?unnegated:relevant).replace(/(?:不是|並非|不問)(?:一般|普通)?(?:協會|社會團體|合作社|信用合作社|章程案?|修章|選理事(?:長)?|選社員代表|選舉|罷免)(?=[，。！？、；:!?,]|$|是|而是)/g,'');
 if(!t||/信用合作社|信合社|漁會|農會|商業公會|同業公會|工會|管委會|股東會|法院判決上訴/.test(t))return null;
 if(/(?:縣府|縣政府|主管機關|社會處).{0,4}(?:不同意|不核備|不准|退件|駁回|不核准)/.test(t)&&!/異議|撤銷|不服.{0,4}決議|選舉|罷免/.test(t))return null; // r305：縣府不同意章程修改，是核備問題，不是會員對決議提異議
 const newQ=/^(?:換題|另問|新題|另外)/.test(t);
 const follow=!pick&&!newQ&&!!prev?.kind&&/^(?:補充|更正|那|如果|其實|原來|所以)/.test(t)&&/異議|決議|表決|程序|結果|撤銷|補正|書面|選舉|漏發票/.test(t);
 const co=/合作社|社員(?:代表)?大會|選社員代表/.test(t),as=/協會|社會團體|人民團體|會員(?:代表)?大會/.test(t);
 if(co&&as)return null;
 const org=pick?pick[0]:co?'c':as?'a':follow?prev.kind[0]:null;
 const worry=/異議|抗議|不服|不同意|撤銷|程序違|未記載|沒被記|不讓.{0,5}表示|漏發.{0,3}票|棄權算|棄權.{0,7}同意|少.{0,3}票|變造/.test(t);
 const election=/罷免|選舉(?:結果|程序|理事)?|(?:選|改選)(?:社員代表|理事|監事)|(?:漏|沒)發選票/.test(t);
 const coopRecall=/罷免/.test(t)&&!/(?:選|改選)(?:社員代表|理事|監事)|選舉(?:結果|程序)/.test(t);
 if(org==='c'&&coopRecall)return null;
 const regular=scopedCoopDecision||/一般決議|修章|章程|表決|採購|買器材|預算|決算|買設備/.test(t);
 const negative=scopedCoopDecision&&!election||!election&&/不是(?:要)?(?:選舉|改選|選理事)|不是罷免|不涉及選舉/.test(pick?prev.q:raw);
 const both=election&&regular&&!negative&&/(?:還有|同時|分別|兩案|以及|或).{0,14}(?:選舉|修章|罷免|決議)|(?:選舉|罷免).{0,16}(?:又|以及).{0,10}(?:修章|決議)/.test(t);
 if(!worry||(!election&&!regular&&!follow&&!pick)||/怎麼投票|投幾票|可否臨時動議/.test(t)&&!/異議|撤銷|結果/.test(t))return null;
 const distinctAbsentCoopIssues=org==='c'&&!pick&&election&&regular&&!negative&&/現場選舉/.test(t)&&!/通訊投票|非集會|非會議方式|線上投票|電子投票/.test(t)&&/選舉結果.{0,8}異議/.test(t)&&/一般決議.{0,8}撤銷/.test(t)&&/各自|分別|各從|各要|各找/.test(t)&&/我.{0,6}(?:沒|未)(?:有)?(?:出席|參加|到場)/.test(t)&&/(?:一般決議|一般議案).{0,10}(?:我|本人)(?:也|都)?(?:沒|未)(?:有)?(?:到|出席|參加)/.test(t);
 const kind=distinctAbsentCoopIssues?'cb':pick||(org&&!both?(election&&!negative?org+'e':regular||negative?org+'r':follow?prev.kind:null):null);
 const attendance=kind==='ce'?t.replace(/(?:不是|並非)(?:沒(?:有)?|未曾?|不曾)(?:親自)?(?:出席|到場|在場|參加|去(?:會場)?)(?=$|[，,。；;、]|而是)/g,''):t;
 const noAttendance=/(?:我(?:本人)?|本人)(?:(?:當天|那天|當日|當場|昨天|今日|根本|實際上|其實|並|是)){0,4}(?:沒(?:有)?|未(?:曾|能)?|不能|不曾|不在)(?:親自)?(?:出席|到場|在場|參加|去(?:會場|(?=$|[，,。；;、]|參加))|場)/;
 const absent=/(?:我|本人)(?:根本|當天)?(?:沒|未|不能)出席|未親自出席|我不在場/.test(attendance)||(kind==='ce'&&noAttendance.test(attendance));
 const present=!absent&&/我.{0,8}(?:出席|當場|到場|現場)|本人.{0,6}(?:出席|當場|到場)|已當場/.test(attendance);
 const coopRemote=/通訊投票|非集會|非會議方式|線上投票|電子投票/.test(t);
 const knownAssocCorp=!/未辦|沒辦|未登記|還沒登記/.test(t)&&/已(?:經)?(?:依法)?(?:(?:辦(?:好|妥)?|完成)?(?:法院)?)?(?:登記(?:為)?社團法人|辦理法人登記|完成法人登記)|本會是社團法人/.test(t);
 const refs=[],steps=[];const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 let summary;
 if(!kind){
  summary='先分清您要爭議的是一般會議決議，還是投票選舉／罷免的程序或結果。協會與普通合作社的受理對象、期限不一樣；不能先挑一個天數套用。';
 }else if(kind==='ae'){
  summary='如果您有出席一般協會的選舉或罷免，程序有問題，可當場向主席或主持人提出；也可在結果宣布起 15 日內，以書面向協會提出，不是把這個 15 日當成向縣府申請的期限。';
  add('資料和下一步','已在場提出的，留當時提出異議的資料；若再書面提出，也留下傳送或收件證明。團體收到書面異議後 15 日內要查明並書面回覆；仍有爭議可向法院起訴。請求查閱依法留存的會議紀錄及與異議有關的資料，別把秘密投票或個資整批公開。',pe(25),pm(12));
  if(/罷免/.test(t))add('先核是不是法定罷免案','出席是否過半與出席者是否有三分之二以上同意分開檢查；當場投反對票不等同已對程序提出異議。原始資料要留，不倒填票數。',pe(34));
 }else if(kind==='ce'){
  summary=coopRemote?'若本案不是現場集會選舉，不先套「當場或三日」。請先核選舉方式、章程和正式選務辦法，再判斷異議程序。':'普通合作社的現場選舉，對主席宣布的結果有異議：'+(present?'您已出席，要在當場向主席提出，不套大會決議的一個月。':absent?'您說當天未出席；若具選舉人或被選舉人身分，要在會議後 3 日內書面向主管機關提出；郵寄以郵戳為準。':'出席者要當場向主席提出；未出席者在會議後 3 日內書面向主管機關提出，郵寄以郵戳為準。');
  add('把反映程序和對結果異議分開','漏發票要留簽到或報到、名冊資格及當場反映資料；主席還沒宣布結果時反映程序，不等於已對宣布的結果提出。現場選舉出席者若對宣布結果有異議，仍應當場向主席提出。已離場或感到被阻礙，請保留可證明的資料交承辦核對，不另猜延長期限。',ce(3),ce(21),ce(23),ce(37));
 }else if(kind==='cb'){
  summary='同一場會議也要分兩案：選舉結果異議從會議後 3 日內提出；一般決議的程序撤銷從決議後 1 個月內提出。兩項各有資格與理由，不能互相替代。';
  add('現場選舉結果：會後 3 日','未出席的選舉人或被選舉人，對主席宣布的選舉結果有異議，應在會議後 3 日內書面向主管機關提出；郵寄以郵戳為準。',ce(37));
  add('一般大會決議：決議後 1 個月','社員若主張召集程序或決議方法違反法令或章程，可在決議後 1 個月內書面向主管機關請求撤銷；未出席不受當場異議要件限制，但仍須說明程序或方法違法或違章程。',ca('49-1'));
 }else if(kind==='cr'){
  const noOnsiteObjection=present&&/(?:但(?:是)?|卻|沒有|沒|未).{0,4}(?:沒有|沒|未)?(?:在)?當場(?:向主席)?(?:表示|提出|說有)?(?:程序)?異議/.test(t)&&/(?:沒有|沒|未)(?:在)?當場(?:向主席)?(?:表示|提出|說有)?(?:程序)?異議/.test(t);
  summary=noOnsiteObjection?'既然您有出席，卻沒有當場對召集程序或決議方法提出異議，不能依合作社法第 49 條之 1 請求撤銷，不是再等一個月。若其實有提出但沒被記下，請保留證據向主管機關說明。':'這是普通合作社社員大會的一般決議，不套選舉 3 日。若召集程序或決議方法違反法令或章程，社員可在決議後 1 個月內，書面向該管主管機關請求撤銷。';
  add('補足當場異議與證明','出席但沒有當場提出程序異議，原則上不適用這個撤銷程序。若曾要求發言而被阻止，或已提出卻被漏記，保留通知、簽到、議事紀錄和可證明當場曾提出或受阻的資料，交主管機關判斷，不預判一定受理。送出請求不等於支出已自動停止。',ca('49-1'));
  add('釐清漏載還是原決議本來有瑕疵','若只是抄寫錯誤，保存原件及更正依據；若表決程序或門檻真的不符，不能用事後補記把原決議改成通過。必要時先向主管機關說明，並依法另行召集處理。',ca(46),ca(48),ca('49-1'));
 }else{
  summary=/修章|章程/.test(t)?'棄權不能算成同意。先核實際有效出席和同意票，差一票沒達門檻，不能只改會議紀錄成已通過。':'先保留原始出席、表決及異議紀錄，再分清要更正的是紀錄誤寫，還是決議本身有瑕疵。';
  if(/修章|章程/.test(t))add('修章先算適用門檻',knownAssocCorp?'既然已登記社團法人，民法第 53 條的開會途徑是全體社員過半出席、出席者四分之三以上同意；另有全體社員三分之二以上書面同意的途徑。不能只採一般團體出席者三分之二。':'一般立案協會大會，會員或代表過半出席、修章要出席人數三分之二以上同意；已有法院法人登記者，另依民法第 53 條核較高門檻與書面方式。章程如有特別規定也要對照。',pa(27),ref('民法','B0000001',53));
  add('已送主管機關，也不要倒填或改票','核對通知、簽到、票數及可證明當場異議的資料。若只是紀錄有可查證誤植，按程序更正並留痕；實際未通過時須依法重行議決，不讓補送紀錄取代新決議。已送件就如實向原受理機關釐清如何補正或重新報送；選舉的 15 日、合作社的一個月不套用。',pm(12),pm(16),pa(54));
 }
 const choices=kind?[]:Object.keys(label).filter(k=>(!org||k[0]===org)&&!(coopRecall&&k==='ce'));
 return {direct:true,category:'會議異議｜一般決議與選務',title:'一般決議和選舉異議，找的單位及期限不同',summary,steps,refs,meetingObjectionContext:{q:pick?prev.q:raw,kind:kind==='cb'?null:kind,choices},questionState:{focus:'cross-meeting-objection-path'},...(!kind?{choiceHeading:'您要提出的是哪一種異議？',choices:choices.map(k=>({label:label[k],question:'櫃檯確認異議類型:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,corporateRemedy};return;}
root.verifiedMeetingObjection=route;root.verifiedCorporateDecisionRemedy=corporateRemedy;
})(typeof window!=='undefined'?window:globalThis);
