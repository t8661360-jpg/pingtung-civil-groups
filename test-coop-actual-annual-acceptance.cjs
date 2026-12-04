const a=require('node:assert/strict'),t=require('node:test'),f=require('./cooperative-assembly-calendar').actualCoopAccountsStage;
const lines=x=>x?.steps.flat().join('\n')||'';
t('only listening or seeing an auditor signature is not acceptance',()=>{
 for(const q of ['普通合作社的例行社員大會只聽會計報告，沒有表決年度決算，會後一個月內需要以通過的名義報備嗎？','我們普通合作社開過社員大會了，會計有上台講去年帳，大家沒投票，縣府那張說承認了可以先送嗎？','普通合作社去年帳在社員大會只口頭說明，沒有讓社員點頭決議；監事也先簽過了，核備要從哪天算？','普通合作社年底編五份年度表，監事看完報告，社員大會只聽沒投：是不是不能先報、誰要重新提、承認後向誰送？']){
  let x=f(q);a.match(x.summary,/不能以「已承認」報備.*還沒有起算/);a.match(lines(x),/理事會.*再依法提社員.*正式承認.*一個月內.*主管機關/s);
 }
});
t('corrected actual approval and late handling preserve genuine dates',()=>{
 const x=f('更正，後來普通合作社社員大會已正式承認年度決算，主席晚簽，現在從哪天算？');
 a.match(x.summary,/實際承認後.*一個月.*不等主席補簽/);
 const y=f('更正，其實社員大會正式承認了，不是只聽報告，現在已超過一個月，能不能用真的日期補送、向哪個機關、可不可以補填較早的日期？',x.coopActualStageContext);
 a.match(y.summary,/逾期.*實際日期.*補送.*不能倒填/);
});
t('not a substitute for missing status, credit cooperative or another issue',()=>{
 a.equal(f('如果不知道是一般協會還是普通合作社，只有監事簽年度決算，何時送？'),null);
 a.equal(f('換個問題，普通合作社如果社員大會正式承認年度決算，報主管機關從哪天開始算？'),null);
 a.equal(f('不確定社員大會是否承認，普通合作社年度決算報備何時？'),null);
 a.equal(f('另問信用合作社，社員大會沒通過年度決算，何時報備？'),null);
 a.equal(f('普通合作社年度社員大會12/28才開，12/21託人給監事看年度決算，提前幾天？'),null);
 a.equal(f('換個問題，社員大會承認後何時報備？',{stage:'approved'}),null);
});
t('negated approval is never evidence of actual approval; Taiwanese paraphrases stay pending',()=>{
 for(const q of [
 '普通合作社的社員大會只聽完年度會計報告，沒正式承認，現在就要報主管機關嗎？',
 '我們是普通合作社，會計師來說明去年帳，社員光聽沒投，還可以先當作通過拿去縣府備查嗎？',
 '不是社員大會已經通過，是監事先簽，社員大會只有聽去年帳沒有做決議，普通合作社的報備期限起算了嗎？',
 '更正，不是承認決算之後才補簽，是監事報告早簽，但普通合作社社員大會只有聽會計講去年帳，並未作任何決議；會後能報嗎、報期起算了嗎、誰要提案、監事簽名算承認嗎、例行要提前多久送監事？'
 ]){
  const x=f(q,{stage:'approved'});a.match(x?.summary??'',/不能以「已承認」報備.*還沒有起算/);a.equal(x.coopActualStageContext.stage,'pending');
 }
});
t('notice is counted before the meeting separately from filing after actual acceptance',()=>{
 let x=f('我們是一般合作社，社員只聽年度決算報告未承認。能先報、誰要重新提、7日前的會議通知和將來承認後報備是同一天起算嗎？');
 a.match(lines(x),/開會7日前.*書面.*向前|開會7日前.*書面.*往前排.*往後算/);
 x=f('普通合作社社員大會已確實承認年度決算，但監事漏簽，什麼日期起算報備？');
 a.match(lines(x),/漏簽.*確認如何補正/s);
 a.match(f('更正，我們普通合作社的社員大會不是只聽報告，後來正式承認年度決算，報備期限從哪天算？',{stage:'pending'}).summary,/已正式承認/);
});
t('contradictory actual states cannot assert approval and a later actual correction may supersede',()=>{
 let x=f('普通合作社社員大會已正式承認年度決算，但另說只聽會計報告未承認，怎麼報備？');
 a.match(x.summary,/先不要把這份決算當成已承認/);
 x=f('普通合作社先前社員大會沒承認年度決算，後來社員大會已正式承認年度決算，何時報備？');
 a.match(x.summary,/已正式承認/);
});
