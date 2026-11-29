(function(root){
'use strict';
const bank={title:'金管會銀行局：匯款或轉帳涉詐的聯防程序（第28條）',source:'https://law.banking.gov.tw/Chi/FLAW/FLAWDOC01.aspx?lno=28&lsid=FL104315'};
const police={title:'警察機關：報案、165 諮詢與應備事證',source:'https://md-fraud.police.gov.taipei/cp.aspx?n=CD9002B9355919D1'};
const verify={title:'新竹地檢署：向原有可信聯絡方式回撥查證廠商帳戶',source:'https://www.scc.moj.gov.tw/media/419470/1141125%E6%96%B0%E7%AB%B9%E5%9C%B0%E6%96%B9%E6%AA%A2%E5%AF%9F%E7%BD%B2%E6%96%B0%E7%AB%B9%E8%A9%90%E6%AC%BA%E9%A0%90%E8%AD%A6%E4%B8%AD%E5%BF%83%E6%9C%89%E6%95%88%E6%94%94%E9%98%BB%E8%B7%A8%E5%A2%83%E8%A9%90%E9%A8%99-%E5%91%BC%E7%B1%B2%E4%BC%81%E6%A5%AD%E5%8B%99%E5%BF%85%E6%8F%90%E9%AB%98%E8%AD%A6%E8%A6%BA-%E5%BC%B7%E5%8C%96.pdf?mediaDL=true'};
const add={title:'行政院：不依假退款、保證金或手續費通知再轉帳',source:'https://www.ey.gov.tw/Page/88F151FFCE5C741E/5d3af6c2-f2f7-4d25-afe6-195bcf5c2d3d'};
const grant={title:'屏東縣政府：民間團體補助作業要點與核銷文件',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'};
const config={direct:true,category:'團體付款｜廠商帳戶查證與通報',questionState:{focus:'cross-vendor-payment-safety'}};
const call=['立即聯絡自己的匯出銀行，並儘速報警','用銀行官網、銀行 App 或原先保存的官方客服號碼，不用可疑訊息內的聯絡方式。說明疑似匯到假廠商，提供交易時間、金額及序號，請查狀態、嘗試攔阻或依程序啟動聯防；同時儘速向警方報案，亦可撥打 165 反詐騙專線。不是每筆都能撤回，也不能保證追回。'];
const pause=['待匯或預約的款項先別再送出','用官方網銀或匯出銀行確認預約是否還沒執行、能否取消並保留結果。如果已執行，就當成已匯款請銀行處理。不要照對方指示付追回費、追加保證金，也不要提供密碼或一次性驗證碼。'];
const lookup=['用舊管道回撥真正廠商','從原契約、先前已核實的電話或廠商官網找窗口獨立確認，不回撥新信或新訊息裡的電話。由內部有權人覆核戶名、帳戶及合約，再決定付款；不要立即補匯同一筆，也不要自行認定原債務已清償。'];
const keep=['保留事證，勿公開帳號','保存匯款單或轉帳明細、原始來信、對話截圖、合約及收款資料、各方聯絡時間和銀行／警方的處理紀錄，交銀行與警方。不把完整帳號、個資或對話原文貼上社群或這個櫃檯。'];
const accounts=['帳務照發生的事記，內部先通報','請有權處理的人通知團體負責人、經手人與會計，保留交易和追回狀態，依內部程序核對或更正；不要把疑似誤匯直接記成已付真廠商。遇到詐款先找銀行、警方，不必等理事會開完才自保。'];
const grants=['縣府補助核銷先分開','疑似誤匯不能直接當成已依計畫支付的場地費。保留正確與錯誤交易的證明，向原核定的補助單位（如核定函上的社會處承辦）說明，確認能否更正、補交資料及期限，不要自行判定可核銷或藉補造單據平帳。'];
function answer(q){
 const raw=String(q??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>820)return null;
 const pick=s.match(/;櫃檯廠商款項確認:(unpaid|paid|scheduled)$/)?.[1];
 const words=s.replace(/(?:不是|並非|沒有|沒發生)(?:被)?(?:盜刷(?:信用卡)?|刷卡|收捐款|募款|詐騙|發生詐騙)/g,'');
 const scheduled=/(?:自動|預約|排程|約定時間).{0,8}(?:匯|轉帳|付款|扣款)|(?:明天|明日|下週).{0,10}(?:會|要)(?:再)?(?:自動)?(?:匯|轉帳)|自動匯/.test(words);
 const transfer=/匯款|轉帳|轉錯|剛匯|已匯|還沒匯|還沒轉|已轉|(?:轉|匯)了.{0,6}(?:一筆|尾款|費用)|匯.{0,4}(?:帳戶|帳號|尾款)|付款/.test(words);
 const vendor=/廠商|業者|店家|供應商|房東|包商|交易通知|合約|場地尾款|場地款|活動尾款/.test(words);
 const changed=/(?:改|換|變更|更新|不是他).{0,9}(?:帳戶|帳號)|(?:帳戶|帳號).{0,7}(?:換了|有問題|被改|變更)|原店家.{0,12}沒改/.test(words);
 const suspicious=/可疑|冒充|假冒|收到假|詐騙|騙走|騙去|轉錯|誤匯|要我.{0,6}追回|再.{0,4}(?:付|繳|匯).{0,6}(?:追回|拿回)|催追加保證金/.test(words);
 const unknown=/還沒確認匯款成功|不確定.{0,8}(?:有沒有|成功|執行|完成|哪一種)|究竟.{0,10}(?:匯|轉)|先分|可以先給選項/.test(words);
 const paid=/(?:已(?:經)?|剛(?:剛)?|今天|拿.{0,8}帳戶)(?:匯|轉)(?!了嗎|嗎)|(?:匯|轉)了.{0,7}(?:一筆|尾款|款項)|匯款(?:成功|已完成)|匯到|匯出後|匯完|轉錯到|拿.{0,12}帳戶匯款/.test(words.replace(/(?:是否|還沒確認|不確定)匯款(?:已)?成功/g,''));
 const unpaid=/還沒(?:匯|轉|付)|未(?:匯|轉|付)|沒(?:匯|轉)出去|(?:匯款|付款)前/.test(words)&&!/還沒確認匯款成功/.test(words);
 const explicitScheduleOnly=scheduled&&/能|可|怎麼|如何/.test(words)&&/取消|先停|停掉|撤銷/.test(words)&&/協會|合作社|團體/.test(words);
 const materiallyRelated=transfer&&(vendor&&(changed||suspicious)||suspicious&&/協會|合作社|團體/.test(words)&&/匯錯|轉錯|追回|假交易/.test(words)||changed&&unknown);
 if(!pick&&/(?:已|已經)(?:用|向).{0,22}(?:核實|核對|確認)|已(?:經)?(?:確認|核實)(?:過)?(?:沒有|並非|不是)?詐騙/.test(s)&&/沒有詐騙|不是詐騙|只是.{0,8}(?:帳務|付款紀錄)|只問.{0,8}(?:帳務|會計)/.test(s)&&!suspicious)return null;
 if(!pick&&!materiallyRelated&&!explicitScheduleOnly)return null;
 if(!pick&&!materiallyRelated&&explicitScheduleOnly)return {...config,title:'先向銀行確認預約轉帳是否仍能取消',summary:'先從官方網銀查預約明細，或直接聯絡匯出銀行。預約尚未執行能否取消及截止時間，依銀行、交易類型與狀態；沒有收到取消確認前，不要當成已停。已經匯出的一筆另由銀行確認，不能把撤銷預約等同撤回已匯款。',steps:[],refs:[bank]};
 if(pick==='paid'||!pick&&paid&&!unknown){
   return {...config,title:'已匯到疑似假廠商：先聯絡匯出銀行與警方',summary:'現在先做三件事：用原本的官方管道聯絡匯出銀行求助、暫停其他付款、儘速報警。不要再付追回費或保證金；已匯的錢不保證能撤回。',steps:[call,...(scheduled?[pause]:[['不要再加付','不要為了退款、追回或解除帳戶而多匯款，銀行和警方會向您說明後續。']]),keep,lookup,accounts,...(/補助|核銷|社會處/.test(s)?[grants]:[])],refs:[bank,police,verify,add,...(/補助|核銷|社會處/.test(s)?[grant]:[])]};
 }
 if(pick==='scheduled'||!pick&&scheduled&&!unknown&&!unpaid){
   return {...config,title:'預約付款未執行：先用官方管道確認能否取消',summary:'透過匯出銀行的官方 App 或客服查是否仍是預約；若還能取消就依銀行程序辦理，確認顯示取消成功。有一筆已實際匯出的話，要另向銀行、警方說明。',steps:[pause,lookup,keep],refs:[bank,verify,police]};
 }
 if(pick==='unpaid'||!pick&&unpaid&&!unknown){
   return {...config,title:'還沒匯：先暫停這筆，回撥真正廠商查證',summary:'先不要匯款或修改收款帳戶。用之前核實的電話聯絡真正的廠商，不要直接照新信指示或用信中提供的電話。',steps:[lookup,...(scheduled?[pause]:[]),keep],refs:[verify,police]};
 }
 const clean=raw.replace(/[;；]櫃檯廠商款項確認:[a-z]+$/i,'');
 return {...config,title:'先確認是還沒匯、已匯，還是預約中',summary:'先不要追加付款，從官方銀行管道查交易。若銀行顯示已匯而懷疑受騙，先找匯出銀行並儘速報警，不必等選完才處理。',steps:[keep],refs:[bank,police],choiceHeading:'銀行畫面顯示哪一種狀態？',choices:[['unpaid','還沒送出'],['paid','銀行顯示已匯'],['scheduled','預約尚未執行']].map(([key,label])=>({label,question:clean+'；櫃檯廠商款項確認:'+key}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedVendorTransferFraudSafety=answer;
})(typeof window!=='undefined'?window:globalThis);
