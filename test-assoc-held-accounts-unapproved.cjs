const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-ordinary-annual-accounts').heldButUnapprovedAccounts;
const lines=x=>x?.steps.flat().join('\n')??'';
t('held annual account vote versus separate minutes deadline',()=>{
 for(const q of [
  '普通協會的會員大會已經實際散會，但沒正式表決年度決算；可以當作已通過送縣府嗎，會議紀錄要不要送？',
  '我們協會五月會員會開完了，只聽會計說去年花多少，沒人表決；可以先送說過了嗎，散會那份紀錄呢？',
  '不是大會沒有召開，是一般協會的大會開完但決算沒過。理事監事能不能先通過就當會員通過？閉會後會議紀錄哪時候要報？',
  '一般協會已開會員大會但決算否決，前面理事監事有點頭，能報主管機關、閉會30日還要報哪個、主席晚簽會不會改起算？'
 ]){
   const x=f(q);a.match(x?.summary??'',/不能.*已通過報備.*實際閉會後30日/);a.match(lines(x),/主席簽名日.*不等下次大會.*不倒填/s);
 }
});
t('do not conflate genuinely unheld, merely presumed facts, accepted corrections, and other organizations',()=>{
 for(const q of [
 '一般協會大會尚未召開，理監事聯席通過年度決算，沒追認可以報嗎？',
 '如果普通協會會員大會散會了但沒通過決算，該如何報備？',
 '普通協會先前會員大會只讀會計報告，後來會員大會已正式追認年度決算，是否可補送？',
 '普通合作社社員大會已散會沒表決年度決算，可以先備查嗎？',
 '一般協會會員大會確實沒過預算，如何報？'
 ])a.equal(f(q),null,q);
});
