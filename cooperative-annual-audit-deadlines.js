(function(root){
'use strict';
const audit='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050121';
const act='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112';
function route(raw){
 const q=String(raw||'').normalize('NFKC').replace(/\s+/g,'');
 if(!q||q.length>520||!/合作社/.test(q)||/信用合作社|信合社|儲蓄互助社|公會|工會|一般協會|選舉異議|退社|股金|我(?:想|要)查閱|債權人.{0,5}查|請求查閱|可以查閱|想閱覽|董事監察人/.test(q))return null;
 const strip=(s,p)=>s.replace(p,'');
 const withoutDeniedAudit=strip(q,/(?:不是|不是要|不問|並非|不想|不要|非)(?:要)?(?:在)?(?:問|辦|報|送)?(?:合作社的)?(?:定期|年度|上年度|那份|的){0,3}(?:查帳|查賬)(?:報告書?|資料)?[^,，。;；]{0,14}?(?=[,，。;；]|我只|而是|只要|$)/g);
 const hasReport=/(?:定期|年度|上年度|去年).{0,7}(?:查帳|查賬)|(?:查帳|查賬)(?:的)?報告|合作社帳目審查辦法/.test(withoutDeniedAudit);
 const action=/什麼時候|哪時|何時|期限|最晚|最慢|多久|幾天|一個月|1個月|三個月|[^位]誰|報(?:送|哪|給|縣|主管)|送(?:哪|給|縣|主管)|看(?:誰|哪)|陳報|抽查|起算|要準備什麼/.test(q);
 if(!action)return null;
 const lawPart=withoutDeniedAudit.replace(/(?:不是|不問|並非|不想問|不要問)(?:要問|問)?[^,，。;；]{0,30}(?:書類|報表)[^,，。;；]{0,5}(?=[,，。;；]|而是|$)/g,'');
 const reports=q.split(/[,，。;；!?！？]/).filter(x=>!/^(?:若|如果|假如|倘若|假設|可以|能不能|能否|可否|是否|是不是)/.test(x));
 const factual=reports.filter(x=>!/(?:如果|假如|倘若|假設|若)[^,:：]{0,18}(?:獲得|承認|通過)/.test(x)).map(x=>x.replace(/(?:承認|通過)(?:之|以)?後.*$/,'')).join('，');
 const definiteUnapproved=/(?:年度(?:財務)?(?:書類|書件|帳表|文件|報表|決算)|年度書表|去年的?那(?:本|包)?帳|年終帳)[^,，。;；]{0,12}?(?:沒有(?:獲(?:得)?|正式)?|沒(?:有)?(?:獲(?:得)?|正式)?|未(?:獲(?:得)?|正式)?|尚未(?:獲(?:得)?|正式)?)(?:承認|通過)|(?:沒(?:有)?|未|尚未)(?:正式)?(?:承認|通過)(?:該|那份)?年度(?:財務)?(?:書類|書件|帳表|文件|報表|決算)|年度(?:書類|書件|帳表|文件|報表|決算)[^,，。;；]{0,12}(?:遭|被)(?:否決|退回)|(?:去年那本帳|上年度決算)[^,，。;；]{0,7}大會不給過/.test(factual)&&!/(?:不是|並非)(?:沒(?:有)?|未)(?:獲(?:得)?)?(?:承認|通過)|(?:但|不過|後來|現在).{0,6}(?:已|已經)(?:獲(?:得)?|依法|正式)?(?:承認|通過)/.test(factual);
 const books=/(?:第36條|第三十六條|年度(?:財務)?書類|法定書類|業務報告.{0,8}資產負債)/.test(lawPart)||!hasReport&&/普通合作社|一般合作社/.test(q)&&definiteUnapproved;
 if(books&&!hasReport&&definiteUnapproved&&/社員(?:代表)?大會|大會/.test(q)){
  const regular=/定期社員大會|年度社員大會|例行社員大會/.test(q)&&!/(?:不是|並非)(?:例行|年度|定期)|(?:真正|實際|另召|依法召集的)臨時社員大會/.test(q), extraordinary=/臨時社員大會/.test(q)&&!/(?:不是|並非)(?:要辦)?臨時社員大會/.test(q);
  const prior=q.match(/會前(?:也)?(?:只有|僅|才)?([1-9]|[一二兩三四五六七八九])(?:日|天).{0,8}(?:送|交|給)監事/);
  const steps=[['照實留存會議紀錄','不要把未表決、否決或未承認的年度書類寫成已承認。先保留實際議案、表決和會議紀錄，由理事會補正並依法再提社員大會。'],
   ['只有正式承認後才算一個月','《合作社法》第36條的年度書類，要從社員大會實際承認後的一個月內，以書面向該管主管機關備查；不是依本次閉會日、監事審查日或先送文件的日期起算。']];
  if(regular&&prior)steps.push(['定期社員大會：不足十日','依第36條，年度書類原則至少在社員大會開會十日前送經監事會審核。你說的不足十日不符定期大會的提前要求；勿自行倒填或把它當成臨時大會。']);
  else if(extraordinary&&/(?:十|10)日|十天|10天|監事/.test(q))steps.push(['真正另召的臨時社員大會有例外','第36條對臨時社員大會另有例外，不能硬套定期大會的十日前規定，也不能推成所有文件一概不必審。']);
  return {direct:true,guarded:true,category:'普通合作社｜年度書類',title:'已開會但未承認，不起算一個月',summary:'不能報成已承認，也還沒開始算一個月。社員大會有開完，不等於承認年度書類。',steps,refs:[{title:'合作社法第36條',source:act}],questionState:{focus:'compound',domain:'annual-finance-filing'}};
 }
 if(!hasReport&&!books)return null;
 const inspected=/抽查|派員查帳/.test(q);
 const steps=[],refs=[];
 if(hasReport){
  steps.push(['定期查帳報告：監事會查帳，經大會承認再陳報','監事會查帳後製作報告並由全體監事連署，連同相關書類，至少於社員大會或社員代表大會開會 3 日前送還理事會。經社員大會或社員代表大會承認後，合作社連同第4條相關書類，於業務年度終了後 3 個月內向原主管機關陳報，不從大會承認日另起算一個月。']);
  if(inspected)steps.push(['主管機關另有實地抽查','依第11條，主管機關以查帳報告與書類為依據，實地抽查合作社總數至少十分之一，並通知抽查結果。這不是要求每個合作社自行抽查自己。']);
  refs.push({title:'合作社帳目審查辦法第4、6、7、11條',source:audit});
 }
 if(books){
  steps.push(['年度法定書類：從承認日算','依合作社法第36條，年度業務報告、資產負債表等該條書類，應在社員大會承認後 1 個月內，書面報原主管機關備查；不是按固定 30 日，也不是從業務年度終了起算。']);
  refs.push({title:'合作社法第36條',source:act});
 }
 return {direct:true,guarded:true,category:'一般合作社｜定期查帳與年度法定書類',
 title:'兩種報送事項，分開找起算點',
 summary:[hasReport?'定期查帳報告：業務年度終了後 3 個月內，陳報原主管機關。':'',books?'第36條年度書類：社員大會承認後 1 個月內，書面報原主管機關備查。':''].filter(Boolean).join(' '),
 steps,refs,questionState:{focus:'compound',domain:'annual-finance-filing'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedCooperativeAnnualAuditDeadlines=route;
})(typeof window!=='undefined'?window:globalThis);
