(function(root){
 "use strict";
 const org=/協會|社會團體|社團法人|人民團體|^社團(?:已|被|清算)/;
 const other=/合作社|信合社|公會|工會|工業會|農會|漁會|基金會|社區發展協會/;
 const deny=/(?:不是|並非|不談)(?:一般|普通)?(?:合作社|信合社|商業(?:同業)?公會|公會|工會|工業會|農會|漁會|基金會|社區發展協會)/g;
 const end=/廢止(?:立案|許可)|撤銷(?:立案|(?:設立)?許可)|被解散|已.{0,4}解散|解散(?:後|之後|以後|了|已|已經|完)[^，。？?,]{0,4}清算|已(?:經|正式)?(?:完成|終結)清算|清算(?:已|已經)?(?:完成|終結|完結|結束)/;
 const actions=/理監事|理事|監事|理事長|原負責人|清算|圖記|印章|印鑑|財產|銀行|存款|帳(?:冊|務|簿)|交接|債務|捐款|補助|責任|怎麼辦|稅|繳回/;
 const completed=/(?:清算|法院清算)(?:已經|已|確定)?(?:完成|終結|完結|結束)|已(?:正式|經法院|經)?(?:完成|終結)清算/;
 const ongoing=/(?:還在|仍在|正在|尚在|目前在).{0,3}(?:辦理)?清算|清算(?:仍|還)?(?:進行中|中)|尚(?:未|在).{0,6}清算/;
 const notFinished=/(?:尚未|仍未|還沒|沒有|並未|未曾|不是|並非).{0,8}(?:完成|終結|完結|結束)|清算(?:尚未|未|沒|還沒)(?:完成|終結|完結|結束)/;
 const deniedEnd=/(?:不是|並非|沒有|尚未)(?:被|已)?(?:廢止|撤銷|解散)|可能(?:會)?被廢止|會(?:不會)?被解散|被解散嗎|會不會被廢止|如何避免被廢止/;
 const reset=/^(?:換一題|換個問題|新題|換題|新問題|另外一題)[，。:：,;；]*/;
 const refs=[
  {title:'人民團體法第58條：不同主管機關處分',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=58'},
  {title:'人民團體法第59條：廢止許可後應予解散',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=59'},
  {title:'法務部民法第37至44條：法人清算、法院監督與剩餘財產',source:'https://mojlaw.moj.gov.tw/LawContent.aspx?LSID=FL001351&TypeSort=2&lawNumber=6'}
 ];
 const options=[['已在法院登記為社團法人','legal'],['只有縣府立案、未登記法人','registered'],['還不確定是否登記法人','unknown']];
 function route(question,previous){
  const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  if(reset.test(raw))previous=null;
  const q=raw.replace(reset,'');
  if(!q||q.length>360||other.test(q.replace(deny,'')))return null;
  /* 交叉巡檢第64輪：欠稅會不會撤銷立案是稅務＋人民團體法第58條的問題，交給 round-fixes */
  if(/欠稅|欠繳稅|漏稅|逃稅|稅(?:金)?(?:沒|未)繳|沒(?:有)?繳稅/.test(q)&&!previous)return null;
  /* 交叉巡檢第40輪：尚未解散、只問「清算人誰當＋剩餘財產可否分給會員」交給 round-fixes 的清算人＋剩餘財產答案 */
  if(!previous&&/清算人/.test(q)&&/(?:剩下|剩餘|賸餘)/.test(q)&&/(?:誰|分給|分配|歸屬)/.test(q)&&!/廢止|撤銷|被解散|已.{0,4}解散|清算(?:已|已經)?(?:完成|終結)|還在清算|清算中/.test(q))return null;
  /* 交叉巡檢第43輪：尚未被廢止、只問「清算人是誰＋理事長不想當」交給 round-fixes 的清算人產生順序答案 */
  if(!previous&&/清算人/.test(q)&&/(?:不想當|不願|不肯|拒絕|不要當|推辭)/.test(q)&&!/廢止|撤銷|被解散|已.{0,4}解散|清算(?:已|已經)?(?:完成|終結)|還在清算|清算中/.test(q))return null;
  const pick=q.match(/^櫃檯確認協會解散登記:(legal|registered|unknown)$/)?.[1];
  if(pick&&!previous)return null;
  const stillOpen=ongoing.test(q)||notFinished.test(q);
  const futureFinish=/(?:等到|預計|若|如果|要等|假如).{0,10}(?:清算.{0,5}(?:完成|終結|完結|結束)|(?:完成|終結)清算)/.test(q);
  const explicitFinished=completed.test(q)&&!stillOpen&&!futureFinish;
  const own=org.test(q)&&actions.test(q)&&(explicitFinished||end.test(q)&&!deniedEnd.test(q));
  const reply=!!previous&&!own&&/^(?:更正|補充|其實|那|如果|只有|我們|已經)/.test(q)&&/立案|法院|清算|圖記|帳冊|已經結案/.test(q)&&!/(?:改章程|成立大會|招募|換理事|預算|借錢)/.test(q);
  if(!own&&!reply&&!pick)return null;
  const uncertain=/(?:不知道|不確定|不清楚|不曉得|待查|無法確認).{0,14}(?:法院|法人登記)|有沒有.{0,8}(?:法人登記|法院)|是否.{0,7}(?:法院登記|法人登記)/.test(q);
  const only=/(?:只有|僅有|只是|只向|只辦)(?:向)?(?:縣府|主管機關).{0,7}立案|(?:尚未|還沒|沒有|未曾|未).{0,7}(?:法院.{0,3}登記|法人登記)|沒有向法院(?:辦理)?(?:法人)?登記/.test(q);
  const legal=/(?:已|曾|確定|原先|原本|有).{0,8}(?:法院(?:登記|辦理法人登記)|登記為社團法人|完成法人登記)|法人登記證書/.test(q);
  const kind=pick||(uncertain?'unknown':only?'registered':legal?'legal':own?'unknown':previous?.kind||'unknown');
  const finished=explicitFinished||!stillOpen&&!futureFinish&&!!(!own&&previous?.finished);
  const summary=finished?'若清算確已終結，原理監事不能再以舊職務或舊圖記自行簽署、轉款。若又發現未處理的債務、稅款或財產，先備妥處分／清算文件，向原主管機關查證；已登記法人並向原受理法院核對後續。':
    '先保留帳冊、圖記和資產，不要以原理監事身分自行用舊印、領款或分配財產。先核對主管機關的處分與是否已向法院辦法人登記；前任是否能辦清算，要看是否依法負責清算或有其他有效授權。';
  const steps=[
   ['先核對是哪個處分、有沒有生效','查原處分書主旨、生效日及交辦事項。人民團體經主管機關廢止許可，人民團體法第59條列為應解散事由；不能把撤銷一項內部決議、限期整理或停業直接當成廢止許可。'],
   ['法人登記不同，處理不同',kind==='legal'?'已向法院登記者，民法第37條以董事清算為原則，章程有特別規定或總會另有決議時除外；清算屬法院監督。先確認有權清算者，不能僅憑舊理事長／監事頭銜逕處分。':kind==='registered'?'只有行政立案不等同已向法院登記法人。先持處分及章程向原主管機關確認財產、結案、圖記是否繳回及要交的文件，不能直接照搬社團法人向法院的登記程序。':'先看是否有法院法人登記。已登記者依民法及法院清算程序；只有主管機關立案者，依處分書、章程及原主管機關核對。不要因有統編就當成法院登記法人。'],
   ['盤點、留存及交給有權處理的人','先列出帳冊、憑證、圖記、存摺、捐款補助、債權債務和契約保管清單，再交給經確認有權的人，保留移交紀錄。不要銷毀帳冊或擅用原圖記；需否繳回圖記、往來銀行如何處理，依處分及個案指示核對。'],
   ['先確認債務和限制款，不私分','法人在清算必要範圍才視為存續。先了結現務、收取債權和清償債務，再依法律、章程或總會合法決議移交餘產；公益法人餘產不得歸自然人或營利團體。補助、指定捐贈等依其限制分開處理，不得轉到個人再說。']
  ];
  const title=finished?'清算已終結：有漏件先核對後續，不用舊印自行處理':ongoing.test(q)?'清算仍在進行：先確認有權清算的人，不用舊印自行處理':/廢止|撤銷/.test(q)||!own&&previous?.revoked?'協會被廢止許可後：先核對處分、清算人與移交':'協會解散後：先確認清算人，再移交資料和財產';
  return {direct:true,questionState:{focus:'cross-association-revocation-winddown'},category:'協會解散與清算｜原職員及財產',title,summary,steps,refs,associationRevocationContext:{kind,finished,revoked:/廢止|撤銷/.test(q)||!own&&!!previous?.revoked},
    ...(!pick&&kind==='unknown'?{choiceHeading:'縣府立案之外，有向法院辦理法人登記嗎？',choices:options.map(([label,val])=>({label,question:'櫃檯確認協會解散登記:'+val}))}:{}),actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationRevocationWinddown=route;
})(typeof window==='object'?window:globalThis);
