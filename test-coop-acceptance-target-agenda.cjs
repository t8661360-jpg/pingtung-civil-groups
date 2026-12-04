const a=require('node:assert/strict'),t=require('node:test'),{actualCoopAccountsStage:f}=require('./cooperative-assembly-calendar');
const st=q=>f(q)?.coopActualStageContext.stage??null;
t('formal approval of a different agenda does not start filing',()=>{
 for(const q of [
   '普通合作社社員大會正式承認的是今年預算，去年的年度決算只有列案，現在可報備嗎？',
   '普通合作社社員大會正式承認的是今年的年度業務計畫，去年的年度決算只有列案，現在可報備嗎？',
   '我們普通合作社開完社員大會，只表決通過下一年預算，去年決算列案沒人投票；要現在報備嗎？',
   '普通合作社的社員大會已經通過今年預算但上年度決算只有列案，何時報備？',
 ]){a.equal(st(q),'pending',q);a.match(f(q).summary,/還沒有起算/);}
});
t('missing adoption of subsequent budget does not cancel formal adoption of annual material',()=>{
 for(const q of [
  '普通合作社社員大會正式承認年度決算，但沒有表決下一年的預算，決算何時報備？',
  '普通合作社社員大會已正式承認年度決算，可是明年預算未表決，現在可報備嗎？',
  '普通合作社社員大會正式承認年度決算，監事簽章晚補，現在可否從實際承認日起算一個月？'
 ])a.equal(st(q),'approved',q);
});
t('neither an unconfirmed agenda nor a credit cooperative receives general approval',()=>{
 a.equal(st('普通合作社社員大會正式承認的是今年預算，去年決算有沒有承認還不確定，現在可報備嗎？'),null);
 a.equal(st('信用合作社社員大會正式承認的是今年預算，年度決算只是列案，現在可報備嗎？'),null);
});
