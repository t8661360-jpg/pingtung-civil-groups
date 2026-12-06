(function(root){
'use strict';
const law=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const people=law('人民團體法第34條：監事會審核與大會通過','D0050091',34);
const finance=law('社會團體財務處理辦法第11條：編造及大會延期','D0050097',11);
const minutes=law('人民團體會務輔導辦法第12條：會員大會紀錄','D0020094',12);
const regular=/(?:普通|一般|地方|僅立案的)(?:協會|社會團體|社團)|(?:咱|我們的?|本)協會|協會只有(?:在)?縣府立案/;
const scopeOut=/公會|商業會|工業會|合作社|信用合作社|信合社|工會|農會|漁會|財團法人|公司|兩(?:個|家)團體|甲.{0,60}乙|另(?:一家|一個)團體|公益勸募|抵押|改選|罷免|修章|查帳|不當支出|糾正意見|退會|補助|電話|地址|證號|個資|明細可以公開|能閱覽|可以先給看什麼|憑證保管/;
const year=/(?:年度|今年度|去年度|去年|舊年|上一年|上年度|前一年度|年終|全年|當年度)/;
const closing=/決算|(?:收支|財務)(?:報表|報告|總帳|帳)|年(?:度|終)(?:會計|財務)報告|收的花的/;
const elapsed=/(?:期限|幾天|幾月|何時|什麼時候|開始|起算|送|報).{0,28}(?:會議紀錄|會議記錄)|(?:會議紀錄|會議記錄).{0,26}(?:30|三十|期限|幾天|幾月|何時|什麼時候|開始|起算|送|報)|(?:紀錄|記錄).{0,7}(?:三十|30)日/;
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>320)return null;
 const t=raw.replace(/(?:不是|並非|不問)(?:要問)?(?:一般)?(?:社員大會|普通合作社|信用合作社|合作社|信合社|商業同業公會|同業公會|公會|商業會|今天要改章程)(?=[,;、。!?]|而是|$)/g,'');
 if(scopeOut.test(t))return null;
 const fresh=/^(?:換(?:個|新|一個)?題|另外問|重來)/.test(t);
 const carry=!fresh&&prior?.kind==='association-annual-review-order'&&/^(?:同一|還是|更正|補充|只更正|那)/.test(t)&&/其他|同樣|一樣|照舊|不變|同一/.test(t);
 const financeScope=closing.test(t)&&(/決算/.test(t)||year.test(t));
 const decision=/先.{0,15}(?:送|提|表決|過|決定|審|看)|跳過|補審|補看|(?:監事(?:會)?|決算).{0,16}(?:已?審|通過|表決)|報成|以後再|先開|下一步/.test(t);
 if(!(regular.test(t)||carry)||!(financeScope||carry)||!(/監事/.test(t)&&decision||carry&&decision))return null;
 const hasInterim=/(?:期中|這個月|這一季).{0,6}(?:收支|報表)|(?:半年報|季度帳)/.test(t);
 if(hasInterim)return null;
 const pending=/(?:未經|沒有經過|還沒有送|沒先經|尚未送|還沒交|還沒有交|沒給|沒送|還沒給|還沒送|沒先送|沒交).{0,13}監事|監事(?:會)?.{0,7}(?:還沒|尚未|沒有|沒|未)(?:依法|先|正式)?(?:審|看|查|過)|跳過監事/.test(t);
 const reviewed=/監事會(?:已(?:經)?|確實|正式).{0,4}(?:依法)?(?:審核|通過)|(?:已|已經)(?:送|經)監事會.{0,10}(?:審核|通過)/.test(t)&&!pending;
 const notMet=/(?:會員(?:代表)?大會|大會).{0,10}(?:尚未開|還沒開|沒開|未開|延期|延後|改期)|(?:尚未|還沒|沒有|沒)(?:開始|召開|舉行|開)(?:會員(?:代表)?大會|大會)/.test(t);
 const met=/(?:會員(?:代表)?大會|大會).{0,7}(?:已通過|已開完|已閉會|已開過)/.test(t)&&!notMet;
 const audit=pending?'pending':reviewed?'reviewed':carry?prior.audit:null;
 const delayed=notMet||(!met&&carry&&prior.delayed);
 const records=elapsed.test(t)||!!(carry&&prior.records);
 let summary=audit==='reviewed'&&delayed?'監事會已審核，但會員大會還沒開，不能報成會員大會已通過。':audit==='reviewed'?'既然監事會已審核，可把決算與審核結果一起提會員大會；仍要等大會依法通過。':'不能把監事會審核留到大會表決之後。決算先給監事會審，再把決算和審核結果一起提會員大會。';
 if(!/決算/.test(t)&&!carry)summary='若你說的是上一年度的收支決算：'+summary;
 if(records&&delayed)summary+=' 會員大會尚未召開，會議紀錄的30日還沒起算。';
 const steps=[
 ['三個月是理事會的編造期限','理事會應在會計年度終了後三個月內編造上年度工作報告及會計報告。大會延期不會把這個編造期限改從開會日算；三個月不是一般協會的所有送件期限。'],
 ['年度決算不以補審代替','依人民團體法第34條，決算在大會前送監事會審核，審核結果連同決算提大會通過，再報主管機關備查。不要在大會先表決，再以補做的監事會審核當作原程序已完成。'],
 ...(delayed?[['因故不能如期開大會，可先做什麼','可先由理事會及監事會分別依法通過，或由依法成會的理監事聯席會議通過；之後仍須提會員大會追認，再報主管機關備查。監事會看過或通過，不等於會員已通過。']]:[]),
 ...(records?[['會議紀錄另從實際閉會起算',(delayed?'這場還沒開，不從原訂日算。':'不從決算編好、監事審完或通知發出當天算。')+'會員（代表）大會紀錄在實際閉會後30日內報主管機關備查，跟年度報告編製及決算報備分開。']]:[])
 ];
 return {direct:true,guarded:true,questionState:{focus:'cross-association-annual-review-order'},category:'一般協會｜年度決算和會議紀錄',title:'先由監事會審，再交會員大會',summary,steps,refs:[people,finance,...(records?[minutes]:[])],associationAnnualReviewContext:{kind:'association-annual-review-order',audit,delayed,records}};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;return;}
root.verifiedAssociationAnnualReviewOrder=route;
})(typeof window!=='undefined'?window:globalThis);
