(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const process=ref('行政程序法第68、92、96、98、110、174條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030055');
const appeal=ref('訴願法第4、14、56至59、77條','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030020');
const labels={missing:'只有提醒或通知補件',decision:'收到不予核備、駁回或其他正式准駁',delivery:'已收到函，想先核對送達及期限'};
const overview={missing:'單純提醒或通知補件，通常不是最後的駁回，不用只因收到這封就立刻訴願。先保住補件期限、請原承辦說明要補哪些資料；若內容已作成最後決定，則另看救濟。',decision:'若公文已對外作成駁回或不予核備的決定，先看救濟方式與合法送達日。補資料、請承辦再看或一般陳情，不會自動停止或延長訴願期限。',delivery:'先查哪一次是合法送達，不是看誰較晚拆信。依法規完成的電子送達也可能有效；資料不全時不要等到最晚的日期才處理。',unknown:'先分是叫您補資料，還是機關已作成最後決定。若正式處分可能已送達，現在就核對公文的救濟欄與送達證明，不要等補件或電話回覆才處理期限。'};
const norm=s=>String(s||'').normalize('NFKC').replace(/\s/g,'');
const newLabels={missing:'只是限期補件',order:'收到罰鍰或命令繳回',notice:'只有寄存通知，還沒領件'};
const serviceRefs=[process,appeal,ref('行政程序法第69、72至74條：向團體送達、代收與寄存','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030055'),ref('釋字第797號：依法寄存送達即生效','https://cons.judicial.gov.tw/docdata.aspx?fid=100&id=310978&rn=6488'),ref('訴願法第93條：另行申請停止執行','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=A0030020&flno=93')];
const addDocs=['一封一案保全期限與收件記錄','照通知把已交及本次補件分列，註明原收文號與原送件日期，列附件及仍欠項目，用正式管道保存收件證明。期限來不及可書面申請展延，未獲准仍按原期限處理。單純催補通常不是最終處分，若同時有另外的處分，另走該案救濟。'];
const verify=['先看公文實際效果，不只看抬頭','若已撤銷補助、命限期繳回或裁罰，可能已對外作成行政處分；立即核對是否有救濟教示、發文名義及特別程序。只有通知補資料則依通知補，不把電話詢問、一般陳情或補文件當成訴願。看不清時可請原機關的法制或承辦確認，先保住可能的較早期限。'];
const deliver=['舊會址、卸任理事長、櫃檯代收或寄存，先調送達證明','向發文機關核對送達對象、文書地址、正當收受人及簽收日期。於正確送達處所由符合規定的接收郵件人員代收，可能已完成，不一定等理事長拆信。依行政程序法第74條合法寄存完成時即生效，不等實際領件；舊址或舊代表是否有效仍須查正式變更資料、機關原登記及實際送達經過，不能只憑通知就下結論，宜立即領件及查證。'];
const file=['訴願通常是合法送達次日起30日內','訴願法第14條自處分達到或公告期滿的次日起算，先看有無特別法。通常以原處分機關或受理機關收受日為準，經原處分機關向管轄機關提出。誤向其他機關正式提起時，以該機關收受日視為提起日，依法移送，不要故意寄錯。期限內向原處分機關或管轄機關明確表示不服，依第57條仍應於30日內補送訴願書。不能以普通陳情或補件當然取代。'];
const stay=['提起訴願，不會自動暫停繳款或執行','依訴願法第93條，除另有規定，原處分不因訴願停止。原處分合法性顯有疑義，或執行可能造成難以回復損害、有急迫情形且非維護重大公共利益所必要時，可另向原處分機關或受理訴願機關申請停止執行；未准前不得自行當作不用繳。期限迫近或已有執行通知，儘早請法制窗口或法律專業協助。'];
const records=['留原件，確認誰能代表團體','保留兩封文書各自文號、信封、寄存通知及送達證書、改選或代表／會址變更與送交證明、原核定函、憑證及之後收文紀錄。由現有合法代表人或有授權代理人提出，必要時附代表證明；不把含個資的公文或證件放到公開網站。'];
function orderRoute(t,prior){
 const pick=t.match(/^櫃檯行政函確認:(missing|order|notice)$/)?.[1];
 if(pick&&prior?.track!=='order')return null;
 if(/^(?:換個問題|換一題|換題|新題|另問)|法院(?:民事)?支付命令|民事判決|刑事判決|刑事告訴|勞資調解/.test(t))return null;
 const neg=/不是(?:命令|要求|要|正式)?(?:把補助)?(?:繳回|追回|裁罰)|沒有(?:命令|要求)?(?:繳回|追回|罰鍰)/.test(t);
 const gov=/縣府|縣政府|社會處|行政機關|主管機關|公所|教育處/.test(t);
 const order=!neg&&/罰鍰|裁罰|撤銷補助|廢止補助|追回補助|追繳補助|補助.{0,12}(?:繳回|追回|追繳)|命.{0,9}(?:繳回|追繳)/.test(t);
 const more=/公文|送達|訴願|停止執行|救濟|寄存|補件|簽收|限期/.test(t);
 const only=/只通知|只是|只有/.test(t)&&/補送|補件|補正/.test(t)&&!order;
 const clarify=/補件|補正|催補|補(?:送|交).{0,8}(?:憑證|資料)/.test(t);
 const postal=/寄存通知|舊會址|舊地址|卸任理事長|法定送達|櫃檯人員|尚未領/.test(t);
 const unknown=/不確定|不知道|分不清|先選/.test(t)&&clarify&&(order||postal);
 const follow=prior?.track==='order'&&/^(?:先更正|更正|剛看|補充|那|其實)/.test(t)&&more;
 if(!pick&&!unknown&&!(gov&&more&&(order||postal&&/寄存通知/.test(t)))&&!(follow&&(order||only||postal)))return null;
 const kind=pick||(unknown?'unknown':order&&clarify&&!only&&/兩封|兩份|一封|另一張|另一封|一張催/.test(t)?'both':order?'order':only?'missing':'notice');
 const v={unknown:['先分限期補件、正式處分或寄存','三種不能套同一個期限。如果可能已作正式處分，現在就查全文和送達紀錄，先保住救濟時限。'],both:['兩封公文分開：補件與補助處分，各有期限','補件照原案期限回；撤銷補助或命繳回另讀救濟教示。先領寄存文件並查送達，不要以補件或等理事長看到當成停算。'],missing:['只有限期補件：先補送及留收件證明','只有要求補憑證、尚未作成處分時，先按通知作業與保存收件；可提書面展延，但不以尚在等回覆為延期。'],order:['收到補助繳回命令或罰鍰：先保救濟期限','先確認是不是正式行政處分、查救濟教示與合法送達日，別用後來的拆信日或補件拖過期限。訴願不會自動停繳。'],notice:['收到寄存通知：先領件並核對送達','合法寄存並不等您領信才生效。先領全文，向發文機關要送達紀錄，核對地址、收受人及正式變更資料。']}[kind];
 const steps=kind==='missing'?[addDocs,verify,records]:kind==='both'?[addDocs,verify,deliver,file,stay,records]:kind==='notice'?[deliver,verify,file,stay,records]:kind==='order'?[verify,deliver,file,stay,records]:[verify,deliver,addDocs];
 return {direct:true,category:'團體會務｜補件、處分與救濟',title:v[0],summary:v[1],steps,refs:serviceRefs,questionState:{focus:'cross-administrative-relief'},administrativeReliefContext:{kind,track:'order',dated:postal||!!prior?.dated},...(kind==='unknown'?{choiceHeading:'手上主要是哪種文件？',choices:Object.entries(newLabels).map(([k,label])=>({label,question:'櫃檯行政函確認:'+k}))}:{})};
}
const coopDecision=ref('合作社法第49條之1：社員大會的程序或表決爭議','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno=49-1');
const civilDecision=ref('民法第56條：社團法人總會的決議爭議','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=B0000001&flno=56');
const power=ref('人民團體法第58條：主管機關得依法撤銷決議','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=58');
const hearing=ref('行政程序法第102至106、174條：陳述意見及程序處置','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030055');
const timely=['先按陳述意見函的期限答覆','公文若只是請限期陳述、補說明或勸改善，尚未對外直接作成處分，先照函載期限提出。附案號、簡述事實、主張及通知、議程、章程、出席票數、會議紀錄等佐證，留送件證明。陳述意見不是提起訴願；日後另收正式處分，另依送達日期核救濟時限。'];
const legalEffect=['看來函效果，不只看叫通知還是公文','行政程序法第92條看是否對外直接發生法律效果；還在聽意見通常不是最後處分。第174條規定程序處置原則隨實體決定一併聲明不服，依法得強制執行或法律另定另查。若是正式處分但未告知或錯告救濟期間，只有符合第98條要件（包含因此遲誤）才可能適用補救，別自行當成一律有一年。'];
const coopStep=['合作社大會程序：一個月內書面向主管機關','合作社法第49條之1：社員大會召集程序或決議方法違反法令或章程，社員得於決議後一個月內，以書面請求該管主管機關撤銷。本人出席且未當場表示異議者，不得依此請求；本人未出席不受這條的在場異議限制，但仍須說明違法或違章程事實。不是等縣府來函起算，也不能套社團法人的民事三個月。'];
const civilStep=['社團法人會員向法院：決議後三個月','民法第56條第1項限於召集程序或決議方法違法令或章程，社員自決議後三個月內請求法院撤銷，出席而未當場表示異議者不得依這一項請求。第2項是決議內容違反法令或章程而無效，不直接套第1項的三個月門檻。已有縣府正式處分、已簽約或涉及第三人時，各自核對效力與可聲請的保全，不說兩種救濟一定都適用。'];
const halted=['被撤銷的決議，不當成還能照常執行','如果縣府的處分確實撤銷決議且已生效，不因詢問或提起訴願而恢復被撤銷的決議。未受處分影響的合法會務另看處分範圍。若是合作社內部決議尚未有機關處分，不能把提出撤銷請求當成機關已准或已停止。'];
const preserve=['留兩份時間和文件，各自算期限','留團體會議通知與送達、議程、簽到、票數、當場異議、紀錄、章程及已簽契約；另留縣府函文、發文日、合法送達日和信封、往返收件證明。不在對話上傳含個資的整份公文。'];
function assemblyRelief(t,prior){
 const tag=/;櫃檯決議救濟:(hearing|final|internal)$/.exec(t);
 const raw=tag?t.slice(0,tag.index):t;
 if(!raw||raw.length>570||/信用合作社|信合社|農會|漁會|管理委員會|法院支付命令|刑事起訴/.test(raw))return null;
 const follow=prior?.track==='assembly'&&!/^(?:新題|另問|換(?:個|一個)?(?:新)?(?:題目|問題)|換一題)/.test(raw)&&/^(?:那|所以|我更正|更正|剛才|補充|其實)/.test(raw)&&/處分|陳述|訴願|異議|抗議|撤銷|(?:[三一]個月|30日|三十日)|沒去開會/.test(raw);
 const coop=/合作社|社員大會/.test(raw)&&!/(?:不是|並非)(?:一般)?合作社/.test(raw)||!!(follow&&prior.coop&&!/我們是協會|不是(?:一般)?合作社/.test(raw));
 const org=/協會|社團法人|社會團體|人民團體/.test(raw)&&!/^(?:無關協會|非人民團體)/.test(raw);
 const office=/縣府|縣政府|主管機關|行政機關|公所|原機關/.test(raw)||follow;
 const judicial=/法院.{0,8}(?:三個月|撤銷)|告(?:協會|縣府)|已.{0,6}(?:法院|法人)登記|有法院登記|已法院登記|有法院法人登記/.test(raw);
 const docs=/陳述意見|正式(?:公文|函|行政處分)|撤銷.{0,8}(?:大會|決議)|收到.{0,10}處分|勸.{0,6}改善|訴願|停止執行/.test(raw);
 const hearingOnly=/陳述意見|(?:只是|只看到|只有|正在).{0,10}(?:勸|限期改善|通知)|還沒.{0,6}(?:處分|撤銷)/.test(raw)&&!/不是陳述意見|並非只.{0,7}陳述/.test(raw);
 const denyAdmin=/尚未.{0,7}(?:處分|撤銷)|(?:還)?沒(?:有|作|做|發|收到)?(?:任何|正式|作成|書面){0,2}(?:行政)?處分|縣府.{0,7}(?:沒作|沒做)任何處分/.test(raw);
 const explicitFinal=office&&!denyAdmin&&/(?:已|正式).{0,13}撤銷.{0,10}(?:大會|決議)|(?:縣府|機關)(?:已|正式)(?:發函|發文|公告)?撤銷.{0,9}決議/.test(raw);
 const board=/大會|社方決議|社員.{0,5}決議|大會.{0,4}決議/.test(raw);
 const procedural=/召集|沒(?:有)?通知|程序|決議方法|當場|異議|抗議|一個月|第三個月|撤銷/.test(raw);
 const coopIssue=coop&&board&&procedural&&/撤銷|反對|質疑|抗議|異議|一個月|第三個月|救濟/.test(raw);
 const civilOnly=!coop&&org&&board&&procedural&&/(?:民法第?56條|決議後三個月)/.test(raw)&&/(?:縣府|政府).{0,12}(?:沒有|沒|未)(?:作成|發函)?撤銷|不問縣府|只想問民法/.test(raw)&&/(?:有法院(?:法人)?登記|已(?:辦|經|完成)?(?:法院)?(?:法人)?登記|已登記的社團法人)/.test(raw);
 const dual=!coop&&board&&judicial&&(/告.{0,6}縣府|縣府.{0,8}(?:三十日|30日)|訴願|停止執行/.test(raw))&&(office||follow);
 if(tag&&!coopIssue)return null;
 if(!tag&&!coopIssue&&!dual&&!civilOnly&&!(office&&(org||follow)&&(hearingOnly&&docs||explicitFinal&&board)))return null;
 // Distinguish the body conducting the procedure from the authority asked to review it.
 const admittedNoObjection=coopIssue&&!tag&&!docs&&!explicitFinal
  &&/(?:召集|通知|決議方法)/.test(raw)&&/撤銷/.test(raw)
  &&!/(?:沒(?:有)?|未|不曾|沒有親自|未親自)(?:去|親自|實際)?(?:出席|到場)|缺席|被代理|未到場|代為出席/.test(raw)
  &&/(?:我|本人)(?:當天|當日|確實|有|親自){0,3}(?:出席|到場)(?:時|了|當天)?(?:,)?(?:但|可是|並)?(?:我|本人)?(?:沒(?:有)?|未|不曾)(?:能|敢)?(?:在場|當場)(?:表示|提出)?(?:異議|反對|抗議)/.test(raw)
  &&!/選舉結果/.test(raw.replace(/(?:不是|並非)選舉結果(?:的異議)?/g,''));
 if(admittedNoObjection)return {direct:true,category:'合作社｜社員大會決議的程序爭議',title:'有出席卻未當場異議，不能依第49條之1請求撤銷',
  summary:'不能依這一條請求撤銷。你已出席卻沒當場對召集程序或決議方法表示異議，即使還在決議後一個月內，也不符合第49條之1。',
  steps:[coopStep,['保留通知和當時發生的事情','保存當次通知、章程、簽到、會議紀錄和在場有無表達異議的證明；如有其他爭點，向原主管機關或法律專業個別確認，不把選舉異議或縣府處分救濟的時限拿來套。']],
  refs:[coopDecision],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-assembly-relief',domain:'assembly-procedure-remedy',reliefPriority:true},
  administrativeReliefContext:{track:'assembly',coop:true,kind:'internal'}};
 const select=tag?.[1];
 const kind=select==='hearing'?'notice':select==='final'?'final':select==='internal'?'internal':civilOnly?'internal':coopIssue&&(!office||denyAdmin)?'internal':coopIssue?'coop-mixed':dual?'dual':explicitFinal?'final':'notice';
 const steps=kind==='notice'?[...(coopIssue?[coopStep]:[]),timely,legalEffect,preserve]:kind==='final'?[...(coopIssue?[coopStep]:[]),file,stay,halted,legalEffect,preserve]:kind==='dual'?[civilStep,file,['確認誰能對處分提起訴願','協會收到處分與個別會員可能是利害關係人，資格與起算不一定相同；訴願法第14條另列利害關係人知悉時計算等條件，不從會員身分直接判定。'],stay,halted,preserve]:kind==='internal'?[...(coop?[coopStep]:[civilStep]),halted,preserve]:[coopStep,timely,legalEffect,file,stay,halted,preserve];
 const heading={notice:'只是通知陳述意見：先依通知答覆，不先套訴願',final:explicitFinal?'縣府已撤銷決議：訴願期限與停止執行要分開':'已收正式處分：訴願期限與停止執行要分開',dual:'同一場大會：法院救濟與行政訴願不是同一件事',internal:coop?'合作社社員大會的程序爭議：不是協會的三個月':'團體大會本身的決議，不是機關處分','coop-mixed':'合作社大會和縣府來函，要用兩套程序核對'}[kind];
 const summary=kind==='notice'?'若函文只是請陳述或勸改善、還沒作成處分，先照函載期限回應，不是收到函就有30日訴願。':kind==='final'?'如屬已完成合法送達的正式處分，通常送達次日起30日內提訴願；只問承辦不會延長，若處分撤銷了某一決議，也不能繼續照做那項決議。':kind==='dual'?'先確認是在爭協會自己作的大會決議，還是縣府另作的正式行政處分。起算、對象、是否停止及已簽約效力都要分開。':kind==='internal'?(coop?'不用等到第三個月。合作社大會的召集或表決程序爭議，要先保住作成決議後一個月。':'若只爭已登記社團法人的大會程序，適用民法第56條；出席卻未當場表示異議，不因還在三個月內就能依第1項撤銷。'):'已知道有合作社大會程序爭議，可先按一個月準備。縣府函是否正式處分要另核，不拿同一時限套過去。';
 const choices=kind==='coop-mixed'&&!select?[['只有陳述或改善通知','hearing'],['已收到正式行政處分','final'],['目前只有合作社大會決議','internal']].map(([label,k])=>({label,question:raw+'；櫃檯決議救濟:'+k})):undefined;
 return {direct:true,category:'團體會務｜會議決議與救濟',title:heading,summary,steps,
 refs:[process,hearing,appeal,...(coop?[coopDecision]:[power,...((kind==='dual'||civilOnly)?[civilDecision]:[])])],questionState:{focus:'cross-assembly-relief',domain:'assembly-procedure-remedy',reliefPriority:true},administrativeReliefContext:{track:'assembly',coop,kind},...(choices?{choiceHeading:'縣府另外有沒有已送達的正式處分？',choices}:null)};
}
function route(q,prior){
 const raw=norm(q);const assembly=assemblyRelief(raw,prior);if(assembly)return assembly;if(raw.length<=850){const order=orderRoute(raw,prior);if(order)return order;}const newQ=/^(?:換題|新題|另問)(?=$|[,:。，;!?])/;
 if(newQ.test(raw))prior=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?])[,.:。，;!?]*/,'');
 if(!t||t.length>430)return null;
 const selected=t.match(/^櫃檯行政函確認:([a-z]+)$/)?.[1];
 if(selected&&(!prior||!labels[selected]))return null;
 if(!selected&&/法院(?:民事)?支付命令|民事判決|刑事判決|刑事告訴|法院.{0,5}傳票|勞資調解|合作社社員大會/.test(t))return null;
 const org=/協會|社會團體|人民團體|縣府|社會處|主管機關|承辦|縣政府/.test(t);
 const subject=/核備|立案|申請案|補件|正式函|行政處分|行政救濟|准駁|駁回/.test(t);
 const timing=/缺資料|補(?:件|正|送|資料|文件)|期限|延長|駁回|不予|訴願|救濟|送達|收件/.test(t);
 const follow=prior&&/^(?:我?更正|我?補充|其實|那|所以|如果|我剛)/.test(t)&&/公文|核備|承辦|訴願|救濟|紙本|電子|補件|期限|變成.*駁回/.test(t);
 const signal=/補件|補正|缺資料|缺件|駁回|不予(?:核備|立案|受理|許可)|訴願|救濟|行政處分|准駁|處分.{0,10}送達/.test(t);
 if(!selected&&!((org||/正式(?:公文|函).{0,10}(?:不予|駁回)|不予(?:核備|立案).{0,14}(?:正式公文|正式函)/.test(t))&&subject&&timing&&signal)&&!follow)return null;
 const keep=follow||selected?prior||{}:{};
 const noDecision=/沒有(?:正式|准駁|駁回|不予)|(?:尚未|未|沒有)(?:正式)?(?:作成)?(?:駁回|准駁|不予核備)|尚未(?:正式|准駁)|只有.{0,20}(?:提醒|請求補|要求補)|只是(?:請|要)?補件/.test(t)&&!/(?:不(?:只是|是)|並非)(?:請|要求)?補件|已收到.{0,10}(?:不予|駁回)/.test(t);
 const final=/不予核備|不予立案|不予受理|不予許可|駁回|准駁公文|行政處分/.test(t)&&!noDecision;
 const dated=/電子.{0,16}紙本|紙本.{0,16}電子|送達時間|送達日期|幾天起算|不同日|未.{0,5}寫.{0,3}救濟|(?:沒|未).{0,4}(?:寫|載明|告知).{0,6}救濟/.test(t);
 const missing=/補件|補正|缺資料|缺件/.test(t);
 const ambiguous=/不知道|不確定|分不清|不曉得/.test(t)&&/補件|補正/.test(t)&&/駁回|准駁|處分|不予/.test(t);
 const kind=selected||(ambiguous?'unknown':noDecision?'missing':final?'decision':dated?'delivery':missing?'missing':keep.kind||'unknown');
 const steps=[];
 if(kind==='missing'||kind==='unknown')steps.push(['先用正式管道補資料、留收件證明','通知只寫缺件時，可以依通知管道在期限內先送目前已有的資料，一併請承辦書面列清單及截止日。來不及時先提書面展延請求，保存發送與收件。未獲准不要當成期限已延長，也不能保證補送就一定核備。']);
 if(kind!=='missing')steps.push(['正式處分通常是合法送達次日起30日','依訴願法第14條，行政處分達到或公告期滿的次日起一般30日內提出，通常以原處分機關或受理訴願機關收受為準，不憑郵戳或晚找到信的日期。應先核對是否有特別救濟程序。']);
 if(kind!=='missing'||dated||keep.dated)steps.push(['電子與紙本不一致，先保留兩套紀錄','留掛號信封、簽收或送達證書、系統是否標明依法送達及時間。行政程序法第68條允許依法規以電子文件送達，看到影本、簡訊提醒或LINE訊息不等於已完成法定送達。確認先前是否已合法送達，不能直接挑較晚一天。']);
 if(kind!=='missing')steps.push(['依發文名義確認受理機關，並行保期限','一般具訴願書由團體代表或有授權的代理人依法簽章，附原函及必要證據，經原行政處分機關向訴願管轄機關提出。先核發文機關名義及救濟教示，不必等機關答補件才提出。單純補送或電話詢問不是當然的訴願或不服表示。訴願法第57條另有期限內向原處分機關或訴願管轄機關明確表示不服、再於三十日內補送訴願書的規定，但若不確定來函性質或方式，宜儘早請法制或律師核對。'],['沒有寫救濟期限，不是自動多一年','行政程序法第98條針對未告知或錯告且因此遲誤者有補救；不先假設適用，也別以此等待。近期限時帶公文與送達資料請政府法制窗口或律師確認。']);
 steps.push(['程序提醒和最後處分，看內容不只看標題','行政程序法第92、174條：重點是機關有無對外直接作成法律效果；承辦LINE提醒缺件一般不是獨立的正式駁回。程序處置原則隨對實體決定聲明不服，法律另定或得強制執行者例外。不要把含身分資料或完整公文上傳到小屏。']);
 const choices=!selected&&kind==='unknown'?Object.entries(labels).map(([k,label])=>({label,question:'櫃檯行政函確認:'+k})):null;
 return {direct:true,category:'團體會務｜補件、處分與救濟',title:kind==='missing'?'補件提醒和正式駁回不同':kind==='decision'?'正式不予核備或駁回：補件與訴願期限分開':kind==='delivery'?'先核對送達與行政救濟期限':'先分補件通知、正式准駁或送達',summary:overview[kind],steps,refs:[process,appeal],questionState:{focus:'cross-administrative-relief'},administrativeReliefContext:{kind,dated:dated||!!keep.dated},...(choices?{choiceHeading:'請選目前收到的文件或想確認的事項',choices}:null)};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedAdministrativeRelief=route;
})(typeof window==='object'?window:globalThis);
