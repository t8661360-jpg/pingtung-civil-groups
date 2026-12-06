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
 const action=/什麼時候|哪時|何時|期限|最晚|最慢|多久|幾天|一個月|三個月|[^位]誰|報(?:送|哪|給|縣|主管)|送(?:哪|給|縣|主管)|看(?:誰|哪)|陳報|抽查|起算|要準備什麼/.test(q);
 if(!action)return null;
 const lawPart=withoutDeniedAudit.replace(/(?:不是|不問|並非|不想問|不要問)(?:要問|問)?[^,，。;；]{0,30}(?:書類|報表)[^,，。;；]{0,5}(?=[,，。;；]|而是|$)/g,'');
 const books=/(?:第36條|第三十六條|年度(?:財務)?書類|法定書類|業務報告.{0,8}資產負債)/.test(lawPart);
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
