(function(root){
 "use strict";
 const org=/協會|社會團體|社團法人|人民團體/;
 const other=/合作社|信合社|工業會|公會|工會|農會|漁會|基金會|管理委員會|社區發展協會/;
 const excluded=/(?:並非|不是|不問)(?:一般|普通)?(?:合作社|信合社|商業(?:同業)?公會|公會|工會|工業會|農會|漁會|基金會|管理委員會|社區發展協會)/g;
 const exit=/已.{0,6}(?:退會|退出|除名)|退會(?:以後|之後|後|了)|退出(?:協會|會)後|前會員|原會員|已離會|已經不是會員|當時在籍|以前在籍/;
 const current=/(?:還沒|沒有|未|並未|並沒有)(?:辦理|辦|已)?退會|並非前會員|不是前會員|仍在籍|還在籍|還在會籍|在會籍名冊上|目前仍是會員/;
 const disputed=/有人說.{0,10}不是會員|是否已.{0,5}退會|不確定.{0,9}(?:會籍|退會|會員資格)/;
 const inspect=/查閱|查帳|查會費|查.{0,10}(?:資料|會議決議|會議紀錄|決議|紀錄|繳費|帳)|閱覽|查看|看.{0,12}(?:帳|收據|決算|憑證|資料|紀錄|决議|決議)|調閱|拿(?:自己|本人)|想要|申請|索取|給我|影本|複製本|照片|資料不正確|資料明細/;
 const records=/帳[冊目簿]|帳|決算|財報|會計|會議紀錄|決議|收據|繳費|會費|繳納紀錄|名冊|憑證|會員資料|本人資料|證明|個資|醫療|複製本/;
 const personal=/(?:本人|自己|個人|我當年|我當初|我以前|我已繳).{0,15}(?:繳費|會費|資料|收據|紀錄|會員|證明)|(?:繳費|會費|會員資料).{0,7}(?:自己的|本人的)|(?:本人資料|個人會費|本人繳費)/;
 const body=/帳簿|帳冊|全部.{0,7}會費|全套.{0,5}帳|帳務|會計憑證|查帳|所有帳|財報|原始憑證|他人|第三人|醫療/;
 const file=/會議紀錄|(?:原|既有|那次|當時|會議|理事會|大會|正式|先前|一般)決議|決議影本/;
 const ref=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
 const refs=[
  ref('個人資料保護法第3條：當事人的個資權利','I0050021',3),
  ref('個人資料保護法第10條：查詢、閱覽、複製本及例外','I0050021',10),
  ref('人民團體會務輔導辦法第12條：會員查閱會議紀錄','D0020094',12),
  ref('社會團體財務處理辦法第22條：監事會財務查核','D0050097',22)
 ];
 function route(question,prior){
  const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
  const fresh=/^(?:新題|換題|換一題|換個問題|另外一題)[，。,:：、;；]*/;
  if(fresh.test(raw))prior=null;
  const q=raw.replace(fresh,'');
  if(!q||q.length>440||other.test(q.replace(excluded,'')))return null;
  if(/(?:以|從|在)(?:法院|機關|縣府).{0,12}(?:申請|調閱|索取)/.test(q)&&!org.test(q)&&!prior)return null;
  if(/寄.{0,4}(?:繳費|催繳|帳單|通知)|(?:繳費|催繳)(?:單|通知)|(?:還|又|一直|仍).{0,4}(?:跟我|向我|找我|叫我|要我)?(?:收|繳|催)/.test(q)&&!/查閱|閱覽|查帳|調閱|查看|影本|複製本|本人資料|繳費證明/.test(q))return null; /* 巡檢312：退會後還收到繳費單，是會費還要不要繳，不是查本人資料 */
  if(/退費|退還|退款/.test(q)&&!/查閱|閱覽|查帳|調閱|查看|查會費|影本|複製本|本人資料|繳費證明|看.{0,12}(?:帳|收據|決議)/.test(q))return null;
  // A rejected departure is not an affirmative former-member signal.
  const scope=q.replace(/(?:不是|並非|並不是|還沒有|還沒|尚未|並未|沒有)(?:真的|已經|已|早就|正式)?(?:退會|退出協會|被除名|不再是會員|前會員)/g,'');
  const retained=/(?:目前|現在|到現在|我)(?:都)?(?:還是|仍是|仍然是|還算是|依然是)(?:本會|這個協會的|協會的|正式)?會員|尚未退會|還沒退會/.test(q);
  const disputedSpeech=/(?:不確定|不知道|有人說|協會說).{0,12}(?:會員資格|會籍|退會|還是會員|被除名)|(?:不是|難道).{0,7}退會(?:了)?嗎/.test(q);
  const status=(disputedSpeech||disputed.test(q))?'unclear':exit.test(scope)?'former':(retained||current.test(q)||scope!==q)?'member':null;
  const qualifies=(org.test(q)||/退會|退出|前會員|原會員/.test(q))&&!!status&&inspect.test(q)&&records.test(q);
  const follow=!!prior&&/^(?:更正|補充|如果|那|其實|我只|不是|已經)/.test(q)&&inspect.test(q)&&records.test(q);
  if(!qualifies&&!follow)return null;
  const state=status||prior?.status||'unclear';
  const self=personal.test(q), full=body.test(q), minutes=file.test(q);
  const summary=state==='member'?'如果現在仍有一般協會會員資格，會議紀錄依法要提供會員查閱。查閱會議紀錄不是取得整套帳冊、他人個資或把原件帶走；如果只需要某次決議，可先向協會指定日期或議案。':
   state==='unclear'?'先請協會核對你目前是否在籍、何時及依據什麼原因出會。即使有會籍爭議，也可另外請求查詢或閱覽協會所持有的本人個資；這不等於有權取得整套帳冊。':
   '已退會也可以向協會請求查詢、閱覽或取得其持有的本人個人資料，但不會因此取得在籍會員的會議紀錄查閱地位，或當然有權查閱整套帳冊。先分清你要的是自己的繳費資料，還是團體的決議與財務原件。';
  const steps=[
   ['本人資料與繳費紀錄','可指定期間、要查的資料及所需形式，請持有資料的協會提供你本人的入退會資料、個人繳費紀錄等；用協會正式管道核驗身分，不在公開網頁貼姓名、證號或原始文件。個資法第10條有例外，例如可能妨害第三人重大利益；可以先向協會詢問能否提供本人部分或另開證明，不保證有義務重開新收據。'],
   ['會議紀錄與財務資料分開',state==='member'?'在籍會員可依會務輔導辦法第12條查閱會議紀錄。對照的是查閱，不是當然交付影本或第三人的附件；依特定決議和用途向協會確認方式。':'第12條的查閱對象是會員（代表）；退會前曾是會員，不等於退會後當然能取得全部舊決議、財報或帳冊。可先申請特定決議摘要、查章程或是否有其他法律依據；先確認資格與持有單位，不一律說前會員什麼都不能看。']
  ];
  if(full||!self&&!minutes)steps.push(['不要把本人資料請求當成全面查帳','協會財務查核依法由監事會辦理。本人資料如果和他人醫療、聯絡、表決或財務明細混在一起，請協會先按適用依據及必要範圍處理。若涉及權利爭議、機關持有文件或法院證據，依相應的正式程序另辦，不逕在網路取得或轉傳原件。']);
  return {direct:true,questionState:{focus:'cross-association-former-member-records'},category:'協會會籍與資料｜本人資料、會員查閱與查帳',title:state==='member'?'仍在籍：可以查閱會議紀錄，不等於查整套帳':state==='unclear'?'先核對會員資格，本人資料可另行請求':'退會後可請求本人資料，不等於取得協會整套帳冊',summary,steps,refs,formerAssociationRecordContext:{status:state},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedFormerAssociationRecords=route;
})(typeof window==='object'?window:globalThis);
