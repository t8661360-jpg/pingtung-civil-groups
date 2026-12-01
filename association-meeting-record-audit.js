(function(root){
'use strict';
const norm=x=>String(x??'').normalize('NFKC').replace(/\s/g,'');
const labels={unheld:'確定沒有開會',unwritten:'確定有開，但當時沒寫紀錄',missing:'有做過紀錄，現在找不到'};
const reset=/^(?:換一題|換題|新題|換個問題|換一個問題|另案)[,，:：；;]*/;
const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
function route(q,prior){
 const raw=norm(q);
 if(reset.test(raw))prior=null;
 const t=raw.replace(reset,'').replace(/(?:不是|並非|不談)(?:一般)?(?:消費合作社|合作社|工業同業公會|商業同業公會)/g,'');
 if(!t||t.length>350||/合作社|公會|工會|基金會|管委會|財團法人|農會|漁會/.test(t))return null;
 const pick=t.match(/^櫃檯確認會議紀錄缺漏:(unheld|unwritten|missing)$/)?.[1];if(pick&&!prior)return null;
 const follow=!!prior&&/^(?:更正|補充|如果|那|其實|改一下)/.test(t)&&/會議|紀錄|出席|簽到|補正|補寫/.test(t);
 const missing=/沒(?:有)?(?:做|製作|寫|留(?:存)?|開|會議)|未(?:做|製作|記|留|開|保存)|漏(?:打|記|做|寫)|(?:紀錄|紙本).{0,8}(?:遺失|不見|找不到|搞丟|沒有)|無(?:紀錄|開會紀錄)|沒有.{0,10}紀錄|(?:漏|沒|未)(?:寄|送|報|陳報)/;
 const review=/縣府|主管機關|查核|抽查|補正|改善|查帳|缺紀錄|舊日|事後補|補簽|補製|補寫/;
 if(!(pick||follow||/協會|社會團體|社團法人|人民團體/.test(t)&&review.test(t)&&/開會|紀錄|理事會|監事會|會員大會/.test(t)&&missing.test(t)))return null;
 const vague=/(?:不確定|不知道|還沒查).{0,30}(?:開會|有開|沒開|有沒有|紀錄|紙本|遺失)/.test(t);
 const occurred=/(?:確實|真的|其實|當時|當天|那天)?有(?:真的)?開(?:了?會|理事會|監事會|會員大會|了?(?=[，,。；;]|也|並且|而且|$))|開過|有召開|實際已開/.test(t)&&!/(?:根本|確定|確實|其實)?沒有開(?:會|理事會|監事會|會員大會)/.test(t);
 const unheld=/(?:根本|確定|確實|實際|當時|當天|那天|本季|這季)?(?:沒(?:有)?|未曾|沒有實際)開(?:過|會(?!議?紀錄)|理事會|監事會|會員大會)|(?:會議|理事會|監事會|會員大會).{0,7}(?:未召開|沒召開|沒開過)/.test(t);
 const lost=/(?:紙本|原本|紀錄|文件).{0,12}(?:不見|掉了|遺失|找不到|搞丟)|(?:有做|曾做|已做)過.{0,8}紀錄/.test(t);
 const onlyUnfiled=/(?:紀錄|會議紀錄).{0,14}(?:漏報|漏送|忘記寄|忘了送|忘記報|沒報縣府|未陳報)|(?:只是|只|只有)漏(?:報|送)/.test(t)&&!lost&&!unheld;
 const kind=pick||(vague?'unknown':onlyUnfiled?'unfiled':occurred?(lost?'missing':'unwritten'):unheld?'unheld':lost?'missing':follow?prior.kind:'unknown');
 let meeting=/理監事聯席/.test(t)?'理監事聯席會議':/監事會/.test(t)&&!/理事會/.test(t)?'監事會':/理事會/.test(t)&&!/監事會/.test(t)?'理事會':/會員(?:代表)?大會/.test(t)?'會員大會':null;
 if(!meeting&&(pick||follow))meeting=prior.meeting;
 const personal=/個資|名冊|遮蔽|上傳|閱覽/.test(t)||!!((pick||follow)&&prior?.personal);
 const audits=/(?:縣府|主管機關|查核|抽查|補正|來函|改善)/.test(t)||!!((pick||follow)&&prior?.audits);
 const steps=[];
 const lead=kind==='unheld'?'沒有開會，就沒有當天的會議紀錄可交。不補簽、不倒填、不要把現在補開的會議寫成過去。先據實說明，再由有召集權的人依法排會。':
   kind==='unwritten'?'確實有開會、當時漏寫紀錄，可以依原通知、簽到等資料據實整理，標明實際開會日與補製日期。不能替缺席的人補簽或補造當時沒通過的決議。':
   kind==='missing'?'紀錄曾經做過但找不到，先找可信的備份或已送件留存。查有原件可核對時說明副本來源；找不到就據實說明，不用猜資料做成原件。':
   kind==='unfiled'?'如果確實有開會、原紀錄也在，只是漏送，先保留原紀錄，依原主管機關來函補送並據實說明。不要重做一份、改日期或重開原本已合法召開的會議。':
   '先確認是沒有開會、有開但漏寫，還是紀錄做過後遺失；如果原件仍在而只是漏送，依函補送，不改原紀錄。收到抽查或補正函不等於已經被罰，也不能為了交資料而補造。';
 if(kind==='unheld'){
  const whose=meeting==='監事會'?'由監事會召集人（常務監事）依規定與章程召集，不讓理事長直接代開。':meeting==='理事會'?'原則由理事長依規定與章程召集。':'按會議種類和章程確認召集權，不把理事會、監事會及會員大會混在一起。';
  steps.push(['用真實日期安排後續會議',whose+' 理事會、監事會原則各每三個月至少一次；補開也依通知、出席和表決規定，補開日不取代原本未開這個事實。若不能依法召開，再查人民團體法第32條的指定召集程序。']);
 }
 if(kind==='unwritten'||kind==='missing')steps.push(['保留舊底稿，再清楚標註補製','以可核對的議程、原簽到、通知與表決資料為準，分開記實際開會日、這次補製日與發文日。舊檔或副本留存，能核實才寫；有爭議的出席／決議不要補簽或冒名，可依章程及承辦要求處理，必要時再依法提會。']);
 if(audits||kind==='unknown')steps.push(['先看縣府來函的主文和期限','依函說明哪場有沒有開、什麼資料可核對、哪些無法提供，以及後續改善安排。無法按期時，在期限內向來函單位說明原因、詢問是否可延或分批補，不要自行當成已延。人民團體法第58條有警告、撤銷決議、停止部分或全部業務及限期改善等一般機制；是否採取及後續處置，看個案與正式決定，不因缺一份紀錄就一律罰款或解散。']);
 steps.push(['留存、會員查閱、報主管機關要分開','會務輔導辦法第12條要求會議紀錄記明實際開會日期、出缺席與決議，應留存供會員（代表）查閱。會員大會紀錄在閉會後三十日內報備查；理事會、監事會、聯席會的決議如依法須報，另依適用事項及抽查函辦理，不通通套大會期限。']);
 if(personal)steps.push(['不要把完整名冊貼群組','依法需交承辦的資料按指定管道與用途提供；會員依法得查閱的紀錄可安排適當閱覽，無關聯絡資訊視目的和必要性處理，不等於公開或外傳所有會員個資。']);
 return {direct:true,category:'一般協會｜缺會議紀錄與主管機關查核',title:kind==='unheld'?'沒有開會，如實說明，不補造紀錄':kind==='unwritten'?'有開會但漏寫，按原始資料補製':kind==='missing'?'先找原紀錄的可信備份':kind==='unfiled'?'只有漏報，保留原紀錄依函補送':'先分清究竟沒開、沒寫，還是原紀錄遺失',summary:lead,steps,refs:[{title:'內政部台內團字第1090290209號：紀錄保存與核備性質',source:'https://www.moi.gov.tw/News_Content.aspx?Create=1&n=14119&s=256756'},ref('人民團體會務輔導辦法第12條：會議紀錄留存與報備','D0020094',12),ref('人民團體會務輔導辦法第11條：理事、監事會通知與召集','D0020094',11),ref('人民團體會務輔導辦法第19條：主管機關得要求相關資料','D0020094',19),ref('人民團體法第29條：定期會議','D0050091',29),ref('人民團體法第58條：違反法令或章程的處理','D0050091',58),...(personal?[ref('個人資料保護法第5條：目的及必要範圍','I0050021',5)]:[])],meetingAuditContext:{kind,meeting,personal,audits},questionState:{focus:'cross-association-meeting-record-audit'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(kind==='unknown'&&!pick?{choiceHeading:'這場會議和紀錄實際是什麼狀況？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認會議紀錄缺漏:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationMeetingRecordAudit=route;
})(typeof window==='object'?window:globalThis);
