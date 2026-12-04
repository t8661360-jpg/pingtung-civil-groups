const a=require('node:assert/strict'),test=require('node:test'),{actualCoopAccountsStage:f}=require('./cooperative-assembly-calendar');
const pending={stage:'pending'},approved={stage:'approved'};
test('affirmed old accounts in their own clause override previous pending',()=>{
 for(const q of [
 '更正，普通合作社這個社員大會，去年決算正式承認了，明年預算才是沒表決。決算書面備查從哪天算，監事晚簽有影響嗎？',
 '更正，這回是普通合作社的社員大會，去年帳正式承認了，只有明年預算沒表決；那個報備的一個月從哪天算？'
 ])a.equal(f(q,pending)?.coopActualStageContext.stage,'approved',q);
});
test('other agenda did not approve the accounts, including oral unconsidered status',()=>{
 for(const q of [
 '普通合作社社員大會只同意下年度預算，上年度決算只有列案尚未承認，現在可當作已通過去報嗎？',
 '我們這合作社社員開會時點頭的只有今年的業務計畫，去年帳來不及談，決算一個月這條有開始嗎？',
 '不是前一年度決算被承認，是普通合作社社員大會只通過下一年的預算，去年決算只列在議程上。能先報決算嗎？',
 ])a.equal(f(q,approved)?.coopActualStageContext.stage,'pending',q);
});
test('hypothetical options or uncertainty do not convert pending to approval',()=>{
 for(const q of [
 '普通合作社的社員大會今年預算通過，去年決算是否已正式承認我不確定，一個月從哪天算？',
 '普通合作社的社員大會明年預算通過了，假如去年決算正式承認了，實際哪天開始算一個月？'
 ])a.notEqual(f(q,pending)?.coopActualStageContext.stage,'approved',q);
});

test('retracting previous approval does not get counted as approval, with or without session state',()=>{
 const q='改一下，普通合作社前面說決算已過不對，過的是明年度預算，去年帳沒表決。之前的報告要留嗎，現在能說決算已承認嗎，主管機關期限起算了嗎，下一步誰再提？';
 for(const context of [approved,undefined])a.equal(f(q,context)?.coopActualStageContext.stage,'pending');
 const reverse='更正，普通合作社社員大會，明年預算沒過，去年決算正式承認了。報備從哪天起算？';
 a.equal(f(reverse,pending)?.coopActualStageContext.stage,'approved');
});
