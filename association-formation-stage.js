(function(root){
'use strict';
const refs=[
 {title:'人民團體法第9至11條、第55條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091'},
 {title:'內政部｜社會團體籌組程序及表單',source:'https://www.moi.gov.tw/group-dl.htm'},
 {title:'司法院｜如何辦理社團法人登記',source:'https://www.judicial.gov.tw/tw/cp-1358-2734-9a89f-1.html'},
 {title:'中華郵政｜非營利團體開戶',source:'https://www.post.gov.tw/post/internet/Templates/faq_templates.jsp?PreRowDatas=10&faq_kind_sn=7&lang=CHINESE&topage=1'},
 {title:'財政部南區國稅局｜非營利事業扣繳單位統一編號編配',source:'https://www.ntbsa.gov.tw/multiplehtml/96f3ebafa58345d994d504e83789210b'}
];
const labels={prep:'只有准予籌組，還沒開成立大會',held:'已開成立大會，等縣府立案',filed:'已有縣府立案證書，還沒辦法人登記'};
const summaries={
 prep:'准予籌組不是核准立案。一般社會團體先在許可後6個月內完成籌組並召開成立大會；來不及須報經主管機關核准，最多延長3個月，提出申請不等於展延已獲准。',
 held:'成立大會開完、選出理監事，不等於已立案。依人民團體法第10條，成立大會後30日內把法定資料送主管機關申請立案，不是要在籌組的6個月期限內一併送件。',
 filed:'已有縣府立案證書，就已立案。法院社團法人登記是另一步，通常不是強制；如果要辦，應由聲請人全體理事簽名或蓋章，不是只由理事長一人簽。沒有單因要辦法人登記就必須重開成立大會的規定。',
 unknown:'准予籌組、開完成立大會、縣府核准立案、法院完成法人登記，是不同階段。先看手上的文件，不用貼公文或任何個資。'
};
function route(q,prior){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,。:;!?、])/;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,。:;!?、])[,。:;!?、]*/,'');
 if(reset.test(raw))prior=null;
 if(!t||t.length>475||/合作社|公會|工會|社區發展協會|正式駁回|訴願|撤銷立案/.test(t))return null;
 if(/(?:理事長|會長).{0,6}(?:什麼時候|何時|多久|幾天內)(?:要)?(?:選|產生)|(?:什麼時候|何時|多久|幾天內).{0,4}選(?:出)?(?:理事長|會長)/.test(t)&&!/法人|法院|統編|開戶|籌組/.test(t))return null; /* 待處理佇列1201 #201：問理事長何時選，交給 round-fixes queue228（含成立大會後30日內立案） */
 if(/(?:第一次|首次|第1次)理監?事(?:會|聯席會)/.test(t)&&/多久|幾天|幾日|什麼時候|何時|期限|多快/.test(t)&&!/立案|法人|法院|統編|開戶|籌組/.test(t))return null; /* 理解把關1130-20：問成立大會後第一次理事會的期限，不是問立案階段 */
 const chosen=t.match(/^櫃檯立案階段:([a-z]+)$/)?.[1];
 if(chosen&&(!prior||!labels[chosen]))return null;
 const prep=/准予籌組|許可籌組|籌組許可|許可後|籌組.{0,7}(?:半年|六個月|6個月|展延)|(?:未|還沒|尚未)開成立大會/.test(t);
 const held=/成立大會.{0,10}(?:已|完|開了|後|結束)|(?:開完|已開|已召開|開了)成立大會|理監事.{0,3}(?:都選|選好)|(?:還沒|尚未|未)核發立案/.test(t);
 /* 2026-12-14：「申請到拿到立案證書要多久」「多久可以領到立案證書」是在問還要等多久，不是已經拿到（原本被當成已有立案證書） */
 const awaiting=/(?:到|才能|才會|才可以|才|多久(?:能|可以|會|才)?|什麼時候(?:能|可以|會|才)?|何時(?:能|可以|會)?|幾天(?:能|可以|會)?|等)(?:拿到|領到|收到)(?:縣府)?(?:核准)?(?:的)?立案證書|(?:拿到|領到|收到)(?:縣府)?(?:核准)?(?:的)?立案證書(?:大概|大約|還)?(?:要|需要|得)(?:等)?(?:多久|幾天|幾個月|多少時間)|立案證書.{0,5}(?:多久|什麼時候|何時|幾天)(?:會|能|可以|才)?.{0,3}(?:下來|核發|發下來|拿到|領到|可以領|收到)/.test(t);
 const filed=!awaiting&&/(?:已有|已拿到|已收到|找到|拿到|領到|已領|有)(?:縣府)?(?:核准)?立案證書|(?:已經|已)(?:縣府)?(?:核准)?立案|縣府(?:已|已經)立案/.test(t);
 const noFiled=/(?:尚未|未|還沒|沒有|沒)(?:收到|拿到|領到|核發|取得|發下來)?(?:縣府)?(?:核准)?立案(?:證(?:書)?)?/.test(t)&&!/(?:不是|並非)(?:還沒|尚未|沒有)立案/.test(t);
 const unknown=/不確定|不知道|分不清|哪個階段/.test(t)&&!/(?:不確定|不知道).{0,8}(?:延長|展延|簽|申請|准不准)/.test(t);
 const follow=prior&&/^(?:我?更正|我?補充|所以|那|其實)/.test(t)&&/立案|成立大會|籌組|法人登記|法院|統編|開戶/.test(t);
 const topics=/多久|期限|幾天|30日|半年|六個月|6個月|展延|延長|法人登記|法院|立案嗎|算立案|統編|統一編號|開戶|帳戶|私人戶頭|會址租約|簽租約/.test(t);
 const stageSignal=/准予籌組|許可籌組|籌組許可|成立大會|立案證(?:書)?|尚未立案|還沒立案|已(?:縣府)?立案|籌組.{0,6}立案/.test(t);
 if(!chosen&&!follow&&!(stageSignal&&topics&&(prep||held||filed||unknown)))return null;
 // Whether approval counts as registration is a question, not evidence of an issued certificate.
 const permitOnly=/(?:准予|許可)籌組|准籌(?:函|公文)/.test(t)&&/(?:尚未|還沒|沒有|未曾|未)(?:開|開過|辦|辦過|召開)(?:過)?成立大會|成立大會(?:仍|也)?(?:尚未|還沒|沒有|未曾|未)(?:開|辦|召開)/.test(t)&&
  !/(?:縣府已核准立案|已領到縣府立案證書|已拿到縣府立案證書|已有縣府立案證書)/.test(t);
 const stage=chosen||(permitOnly?'prep':unknown&&!filed&&!held?'unknown':filed&&!noFiled?'filed':held&&(!prep||noFiled)?'held':prep?'prep':follow?prior.stage:'unknown');
 const funds=/統編|統一編號|開戶|帳戶|戶頭|收錢|籌備款/.test(t)||((follow||chosen)&&prior.funds);
 const extra=/租約|簽約|補助|捐款|募款|電話|個資|聘|雇/.test(t)||((follow||chosen)&&prior.extra);
 const steps=[];
 if(/審查多久|審查時間|審查期限/.test(t)&&stage==='prep')steps.push(['籌組申請審查與籌組期限不同','屏東縣籌組申請資料的審查期限依縣府申請須知為2個月；取得許可後，才進入籌組期限。若收到補正或展延公文，請另核對該公文的期限。']);
 if(stage==='unknown'||stage==='prep')steps.push(['先核對許可函上的日期及展延','若改期可能跨過期限，先查縣府有沒有核准延長，不要用自行加的「一個月」來算。成立大會原則上應於15日前通知會員，並依屏東縣籌組流程通知縣府。']);
 if(permitOnly)steps.push(['先開發起人會議，再辦成立大會','准籌後應先召開發起人會議，推選籌備委員、組織籌備會。籌備完成後才開成立大會；籌備會會議與成立大會應通知主管機關。']);
 if(stage!=='filed')steps.push(['立案送件另外計算','成立大會後30日內，向主管機關送章程、會員名冊及選任職員簡歷冊等；屏東案件再依縣府清單附大會與首次理監事會議紀錄及其他資料。先開會與後送件，是兩個期限。']);
 steps.push(['法院法人登記是立案後的另一項手續','以主事務所所在地地方法院辦理。司法院指引要求聲請書由聲請人全體理事簽名或蓋章，並加蓋法人印信。完成登記後30日內，將法院登記證書影本送主管機關備查。']);
 if(funds||stage==='unknown')steps.push(['統編與團體帳戶不要拿私戶代替',stage==='filed'?'備立案證明，依國稅局清單辦統一編號。中華郵政可辦非法人非營利團體戶，負責人姓名與團體名稱同列戶名；這不是理事長自己的私人戶頭。其他銀行依各自清單審核。':'准予籌組函或會議紀錄不等於立案證書，不能保證可以拿來開戶或編配統編。先向國稅局或往來金融機構核對有無受理籌備戶及應備文件，不要把團體款混進個人帳戶。']);
 if(extra)steps.push(['租約、補助或對外收款，不由這張證書一併決定','未立案就要先簽約時，先釐清契約當事人、誰有授權、誰負責及是否約定立案後承接，不要假稱已立案。補助依各計畫資格及截止日；不確定時不要先承諾、以公益名義對不特定人收款，或公開會員電話。']);
 return {direct:true,category:'社會團體｜籌組、立案及法人登記',title:{prep:'准予籌組後，成立大會與立案送件分開算',held:'成立大會開完，還要向縣府申請立案',filed:'已有立案證書：法院登記是下一個選項',unknown:'先確認社會團體現在在哪個階段'}[stage],summary:summaries[stage],steps,refs:funds||stage==='unknown'?refs:refs.slice(0,3),questionState:{focus:'cross-formation-stage'},formationStageContext:{stage,funds,extra},...(stage==='unknown'?{choiceHeading:'請選手上已有的文件或已完成的事項',choices:Object.entries(labels).map(([key,label])=>({label,question:'櫃檯立案階段:'+key}))}:{})};
}
function courtPrerequisite(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(/(?:清算人|章程.{0,10}清算|已(?:依法)?解散|解散後).{0,155}(?:由誰|選任|直接選|分錢|債務|清算)|清算人完全產生不了/.test(t))return null;
 if(!t||t.length>420||/合作社|公會|工會|財團法人|基金會|駁回|訴願|撤銷|法院判決|稅籍|報稅|統編|開戶|負責人更換/.test(t))return null;
 if(!/法院|社團法人|法人(?:身分|登記)/.test(t)||!/協會|社會團體|成立大會|籌備|籌組|縣府/.test(t))return null;
 // Only resolve explicit completion or pending court registration, never infer it from a question.
 const validLocal=/(?:縣府|主管機關)(?:已|已經)核准立案|(?:縣府|主管機關)立案(?:已(?:經)?完成|已(?:經)?核准)|已有(?:縣府)?立案證書/.test(t);
 const aboutCopy=/(?:證書|證明)(?:影本|副本)|(?:30|三十)(?:日|天).{0,5}影本/.test(t)&&/送|報|交|期限|起算|開始/.test(t);
 const courtPending=/法院.{0,12}(?:仍在|還在|尚在|正在|還沒|尚未)(?:補件|補正|審理|完成(?:法人)?登記)|法院.{0,15}不是已(?:經)?完成|(?:沒有|尚未|還沒|不曾|未曾|並未|不是|並非)(?:已(?:經)?)?(?:完成|辦妥)法院(?:的)?(?:社團)?法人登記/.test(t);
 const positiveCourt=/(?:(?:已(?:經)?|後來才)完成法院(?:的)?(?:社團)?法人登記|法院(?:的)?(?:社團)?法人登記已(?:經)?完成|法院(?:也)?已(?:經)?(?:完成|辦妥)(?:社團)?法人登記)/.test(t)&&!courtPending;
 if(validLocal&&aboutCopy&&(courtPending||positiveCourt)&&!/撤回登記|否准|撤回聲請|不確定法院是否/.test(t)){
  const steps=[['認清兩張證書','縣府的立案證書證明主管機關核准立案；法院完成登記後的法人登記證書是另一份。這不是成立大會後申請立案的30日。']];
  if(courtPending)steps.push(['向管轄地方法院辦理或依通知補件','由主事務所所在地的管轄地方法院辦理。若有補件通知，按缺項補核准或備查的章程及能證明決議的會議資料；若須另作決議，要核對章程及法院缺項。沒有單為法院登記一律重開成立大會的規定。']);
  else steps.push(['查法院登記日，不看收件或領證日','從法院登記完成起算；若證書還沒有到手，及早洽法院和原立案機關核對影本取得及送法，不自行當成期限延後。不是單為寄影本就要重開成立大會。']);
  return {direct:true,guarded:true,category:'一般協會｜法院登記狀態與證書影本',title:courtPending?'法院登記尚未完成，送影本期限未開始':'法院完成登記後30日內送證書影本',
   summary:courtPending?'現在只有縣府立案；法院尚未完成登記，補件不等於已是社團法人。從法院完成登記後才起算30日，屆時把法院登記證書影本送原立案主管機關備查。':'已完成法院社團法人登記，應自登記完成後30日內把法院登記證書影本送原立案主管機關備查，不從簽收證書算。',
   steps,refs:[refs[0],refs[2]],questionState:{focus:'compound',domain:'association-court-prerequisite'}};
 }
 const clean=t.replace(/(?:不是|並非|沒有說)(?:指|說)?(?:已(?:經)?完成)?(?:法院)?(?:已(?:經)?)?(?:法人)?登記/g,'');
 const arrived=/法院.{0,6}(?:也)?已(?:完成|辦妥|登記)|法院(?:也)?(?:完成|核准)(?:法人)?登記|已完成(?:法院)?法人登記/.test(clean),actualApproval=/(?:縣府|主管機關)(?:已|已經)?核准立案|已有(?:縣府)?立案證書|(?:已|已經)縣府立案/.test(clean.replace(/(?:還沒|尚未|未|沒|沒有|不曾).{0,6}(?:收到|取得|核准)?(?:縣府)?(?:核准)?立案(?:證書)?/g,''));
 if(arrived||actualApproval)return null;
 const unsure=/不知道|不確定|分不清/.test(t)&&/立案證書|准籌函|登記證書/.test(t);
 if(unsure)return null;
 const onlyPrep=/(?:只有|只給|只拿到?).{0,12}(?:允許|准|可以)?(?:籌組|籌備)|(?:只|還)在籌備|還在揪人|(?:還沒|沒有|尚未|未)(?:開|辦)(?:過)?成立大會/.test(t);
 const approvalMissing=/(?:還沒|沒有|沒|未|尚未)(?:縣府|主管機關)?(?:核准)?立案(?!證)|縣府立案.{0,9}(?:沒有|還沒|尚未)|(?:成立大會).{0,22}(?:尚未|未|還沒)(?:縣府|主管機關)核准|(?:還沒|尚未|未)縣府核准/.test(t);
 const missingPaper=/(?:還沒|尚未|未|沒有)(?:收到|拿到|領到|領|取得)(?:縣府)?立案證書/.test(t);
 const nextStep=/可不可以|能不能|能否|可否|是否|可以|先|才可|才可以|接下來|怎麼辦|什麼時候/.test(t);
 if(!nextStep||!(onlyPrep||approvalMissing||missingPaper))return null;
 const explicit=onlyPrep||approvalMissing;
 return {direct:true,category:'一般協會｜法院法人登記前提',title:explicit?'先取得縣府立案，再向法院申請':'先確認縣府是否已核准立案',
 summary:explicit?'不行。只有准予籌組或開完成立大會、但尚未核准立案，不能先向法院申請社團法人登記。':'還沒拿到立案證書，不一定等於縣府還沒核准。先查縣府是否正式核准立案及可用的證明；若還沒核准，就不能先辦法院法人登記。',
 steps:[
 ['第一步是成立大會和向縣府報立案','縣府准籌不等於已立案。如果還沒開成立大會，先按許可及適用規定完成籌備並依法開會。已開完的，從成立大會後30日內向原主管機關檢附章程、會員名冊及選任職員簡歷冊申請立案；地方性屏東縣團體向屏東縣政府辦理，另依官方表單清單補附會議資料。'],
 ['法院登記和登記證書備查是後面的步驟','拿到縣府正式核准立案的證明後，依需要向主事務所所在地的地方法院申請法人登記；法院完成登記後30日內，再把法院登記證書影本送原立案主管機關備查。這和成立大會後申請立案的30天不同。'],
 ['先看發文機關、文件名稱與主旨','縣府准予籌組公文、縣府核發的立案證書、法院法人的登記證書是不同文件。只要核對文件名稱與有無核准字樣，不必在公開聊天貼證書、完整文號或個資。']
 ],refs:[refs[0],refs[2]],questionState:{focus:'compound',domain:'association-court-prerequisite'}};
}
if(typeof module==='object'&&module.exports)module.exports={route,courtPrerequisite};
else {root.verifiedAssociationFormationStage=route;root.verifiedAssociationCourtPrerequisite=courtPrerequisite;}
})(typeof window==='object'?window:globalThis);
