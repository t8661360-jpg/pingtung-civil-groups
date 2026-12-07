(function(root){
'use strict';
const norm=x=>String(x??'').normalize('NFKC').replace(/\s/g,'');
const labels={unheld:'確定沒有開會',unwritten:'確定有開，但當時沒寫紀錄',missing:'有做過紀錄，現在找不到',unfiled:'原紀錄還在，只是還沒送'};
const reset=/^(?:換一題|換題|新題|換個問題|換一個問題|另案)[,，:：；;]*/;
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
function route(q,prior){
 const raw=norm(q);
 if(reset.test(raw))prior=null;
 const t=raw.replace(reset,'').replace(/(?:不是|並非|不談)(?:一般)?(?:消費合作社|合作社|工業同業公會|商業同業公會)/g,'');
 if(!t||t.length>350||/合作社|公會|工會|基金會|管委會|財團法人|農會|漁會/.test(t))return null;
 if(/(?:預算|決算)/.test(t)&&!/(?:會議)?(?:紀錄|記錄)/.test(t))return null;
 if(!/紀錄|記錄|簽到|草案|草稿/.test(t)&&/撤銷|廢止|解散|註銷|吊銷|取消立案|會不會被|會怎樣|處罰|處分/.test(t))return null;/* 理解把關第56輪：只問「好幾年沒開會會不會被撤銷」、沒提會議紀錄，交給規則層（人民團體法第58條：先警告、限期改善） *//* 待確認處理 V-42：問預算、決算沒開大會就送縣府，交給規則層（財務處理辦法第11條） */
 const pick=t.match(/^櫃檯確認會議紀錄缺漏:(unheld|unwritten|missing|unfiled)$/)?.[1];if(pick&&!prior)return null;
 const follow=!!prior&&/^(?:(?:再)?更正|補充|如果|那|其實|改一下)/.test(t)&&/會議|紀錄|正式版|大會|出席|簽到|補正|補寫/.test(t);
 const missing=/沒(?:有)?(?:做|製作|寫|留(?:存)?|開|會議)|未(?:做|製作|記|留|開|保存)|漏(?:打|記|做|寫)|(?:紀錄|紙本).{0,8}(?:遺失|不見|找不到|搞丟|沒有)|無(?:紀錄|開會紀錄)|沒有.{0,10}紀錄|(?:漏|沒|未)(?:寄|送|報|陳報)/;
 const review=/縣府|主管機關|查核|抽查|補正|改善|查帳|缺紀錄|舊日|事後補|補簽|補製|補寫/;
 const assembly=/(?:會員[（(]代表[）)]大會|會員(?:代表)?大會)/;
 const stateText=t.replace(/(?:不是|並非|並不是)(?:沒有?|未曾)(?:開(?:會|過|理事會|監事會|會員大會)?|召開|舉行)/g,'確實有開會');
 const unheld=/(?:沒(?:有)?|未曾|從未)(?:開(?:過|會(?!議?紀錄)|理事會|監事會|會員(?:代表)?大會)|召開|舉行)|(?:大會|會議|理事會|監事會)[^，,。；;]{0,15}(?:從未開|未開|沒開(?!會議紀錄)|未召開|沒召開|未舉行|沒舉行)/.test(stateText);
 const draft=/(?:只有|只剩|僅有).{0,9}(?:草案|草稿|空白議程)/.test(t);
 const vague=/(?:不確定|不知道|還沒查).{0,22}(?:開會|有開|沒開|有沒有|紀錄|紙本|遺失)/.test(t);
 const occurred=/(?<!沒)有(?:真的)?開(?:了?會(?!議?紀錄)|理事會|監事會|會員大會|了?(?=[，,。；;]|也|並且|而且|確定|$))|開過|有召開|實際已開/.test(t);
 const lost=/(?:紙本|原本|紀錄|文件).{0,12}(?:不見|掉了|遺失|找不到|搞丟)|(?:有做|曾做|已做)過.{0,8}紀錄/.test(t);
 const filing=/(?:送|寄|報|交).{0,7}(?:縣府|主管機關)|報備(?:查)?/.test(t);
 const deadline=assembly.test(t)&&/紀錄|記錄/.test(t)&&filing&&/多久|幾[天日]|何時|期限|超過|逾|晚(?:交|送|報|寄)/.test(t)&&!/簽到(?:表|簿|單)/.test(t);/* 理解把關第41輪：同句也問要不要附簽到表，交給兩半都答的規則 */
 const late=filing&&/(?:超過|逾).{0,6}(?:三十|30)[日天]|逾期|晚(?:交|送|報|寄)/.test(t);
 const onlyUnfiled=/(?:紀錄|會議紀錄).{0,18}(?:漏報|漏送|忘記寄|忘了寄|忘了送|忘了報|沒報|沒寄|沒送|未陳報)|(?:只是|只有).{0,8}(?:漏(?:報|送)|沒(?:報|寄|送)|忘了報)/.test(t);
 if(!(pick||follow||deadline||/協會|社會團體|社團法人|人民團體/.test(t)&&review.test(t)&&/開會|紀錄|理事會|監事會|會員大會|正式版/.test(t)&&(unheld||draft||lost||onlyUnfiled||missing.test(t))))return null;
 const kind=pick||(unheld&&!vague?'unheld':draft?'draft':vague?'unknown':lost?'missing':onlyUnfiled||late&&occurred?'unfiled':deadline?'filing':occurred?'unwritten':follow?prior.kind:'unknown');
 let meeting=/理監事聯席/.test(t)?'理監事聯席會議':/監事會/.test(t)&&!/理事會/.test(t)?'監事會':/理事會/.test(t)&&!/監事會/.test(t)?'理事會':assembly.test(t)?'會員大會':null;
 if(!meeting&&(pick||follow))meeting=prior.meeting;
 const personal=/個資|名冊|遮蔽|上傳|閱覽/.test(t)||!!((pick||follow)&&prior?.personal);
 const audits=/(?:縣府|主管機關|查核|抽查|補正|來函|改善)/.test(t)||!!((pick||follow)&&prior?.audits);
 const steps=[];
 const lead=kind==='unheld'?'沒有開會，就沒有當天的會議紀錄可交。不補簽、不倒填、不要把現在補開的會議寫成過去。先據實說明，再由有召集權的人依法排會。':
   kind==='unwritten'?'確實有開會、當時漏寫紀錄，可以依原通知、簽到等資料據實整理，標明實際開會日與補製日期。不能替缺席的人補簽或補造當時沒通過的決議。':
   kind==='missing'?'紀錄曾經做過但找不到，先找可信的備份或已送件留存。查有原件可核對時說明副本來源；找不到就據實說明，不用猜資料做成原件。':
   kind==='draft'?'會前草案、空白議程或簽到都不能當成正式紀錄，也不能證明實際通過哪些議案。先找原紀錄或已送件副本；查不到就據實說明，不補造決議。':
   kind==='filing'?'會員（代表）大會紀錄應在閉會後30日內報主管機關備查，從會議結束算，不是從紀錄寫好或發文那天算。若已逾期，儘速補送原紀錄並說明原因；第12條沒有規定逾期就自動罰款、決議失效或一定要重開。':
   kind==='unfiled'?'如果確實有開會、原紀錄也在，只是漏送，儘速補送原紀錄並據實說明；已收到補件函就依函辦理。保留原紀錄的開會日期，補報用實際發文或送件日。不要改原紀錄日期，也不必只因遲報重開原本已合法召開的會議。若是會員（代表）大會，從閉會算30日；第12條沒有規定逾期就自動罰款或決議失效。':
   '先確認是沒有開會、有開但漏寫，還是紀錄做過後遺失；如果原件仍在而只是漏送，依函補送，不改原紀錄。收到抽查或補正函不等於已經被罰，也不能為了交資料而補造。';
 if(kind==='unheld'){
  const whose=meeting==='會員大會'?'一般由理事長召集，依第10條於開會十五日前通知應出席者會議種類、時間、地點及議程；不能因為是補開就省略通知。':meeting==='監事會'?'由監事會召集人（常務監事）依規定與章程召集，不讓理事長直接代開。':meeting==='理事會'?'原則由理事長依規定與章程召集。':'按會議種類和章程確認召集權，不把理事會、監事會及會員大會混在一起。';
  steps.push(['用真實日期安排後續會議',whose+' 補開也依適用的通知、出席和表決規定，補開日不取代原本未開這個事實。若不能依法召開，再查人民團體法第32條的指定召集程序。']);
 }
 if(kind==='unwritten'||kind==='missing')steps.push(['保留舊底稿，再清楚標註補製','以可核對的議程、原簽到、通知與表決資料為準，分開記實際開會日、這次補製日與發文日。舊檔或副本留存，能核實才寫；有爭議的出席／決議不要補簽或冒名，可依章程及承辦要求處理，必要時再依法提會。']);
 if(audits||kind==='unknown'||kind==='filing')steps.push(['先看縣府來函的主文和期限','依函說明哪場有沒有開、什麼資料可核對、哪些無法提供，以及後續改善安排。無法按期時，在期限內向來函單位說明原因、詢問是否可延或分批補，不要自行當成已延。人民團體法第58條有警告、撤銷決議、停止部分或全部業務及限期改善等一般機制；是否採取及後續處置，看個案與正式決定，不因缺一份紀錄就一律罰款或解散。']);
 steps.push(['留存、會員查閱、報主管機關要分開','會務輔導辦法第12條要求會議紀錄記明實際開會日期、出缺席與決議，應留存供會員（代表）查閱。會員大會紀錄在閉會後三十日內報備查；理事會、監事會、聯席會的決議如依法須報，另依適用事項及抽查函辦理，不通通套大會期限。']);
 if(personal)steps.push(['不要把完整名冊貼群組','依法需交承辦的資料按指定管道與用途提供；會員依法得查閱的紀錄可安排適當閱覽，無關聯絡資訊視目的和必要性處理，不等於公開或外傳所有會員個資。']);
 return {direct:true,category:'一般協會｜缺會議紀錄與主管機關查核',title:kind==='unheld'?'沒有開會，如實說明，不補造紀錄':kind==='unwritten'?'有開會但漏寫，按原始資料補製':kind==='missing'?'先找原紀錄的可信備份':kind==='unfiled'?'已有紀錄，漏報或遲報就儘速補送':kind==='filing'?'閉會後30日內報備，逾期儘速補送':kind==='draft'?'草案和簽到不能當成已通過的決議':'先分清究竟沒開、沒寫，還是原紀錄遺失',summary:lead,steps,refs:[{title:'內政部台內團字第1090290209號：紀錄保存與核備性質',source:'https://www.moi.gov.tw/News_Content.aspx?Create=1&n=14119&s=256756'},ref('人民團體會務輔導辦法第12條：會議紀錄留存與報備','D0020094',12),ref('人民團體會務輔導辦法第10條：會員（代表）大會召集與通知','D0020094',10),ref('人民團體會務輔導辦法第11條：理事、監事會通知與召集','D0020094',11),ref('人民團體會務輔導辦法第19條：主管機關得要求相關資料','D0020094',19),ref('人民團體法第29條：定期會議','D0050091',29),ref('人民團體法第58條：違反法令或章程的處理','D0050091',58),...(personal?[ref('個人資料保護法第5條：目的及必要範圍','I0050021',5)]:[])],meetingAuditContext:{kind,meeting,personal,audits},questionState:{focus:'cross-association-meeting-record-audit'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(kind==='unknown'&&!pick?{choiceHeading:'這場會議和紀錄實際是什麼狀況？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認會議紀錄缺漏:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationMeetingRecordAudit=route;
})(typeof window==='object'?window:globalThis);
