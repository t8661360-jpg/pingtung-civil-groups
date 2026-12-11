const {test}=require('node:test'),assert=require('node:assert/strict'),{actualCoopAccountsStage:r}=require('./cooperative-assembly-calendar.js');
test('合作社普通案和年度書類各自回答，票數更正不混線',()=>{
 const qs=['一般合作社社員大會全體36，表決時19人有效出席，普通案9票；另年度決算這次閉會仍未承認。可成會、普通案有過嗎、年度報備從什麼時候算？','先講決算：一般合作社的社員大會只聽監事報告，沒有認年度決算。另有普通案社員36、有效出席19且無代理、9票贊成。備查可否先送、何時起算、多久、向誰、要準備哪些書類？普通案這組數字有沒有成會、最低幾票、是否通過、兩案能不能併計？'];
 for(const q of qs){
   const a=r(q);assert.match(a.summary,/有成會.*沒有通過.*19.*10.*9.*年度決算.*一個月還沒有起算/,q);
   const b=r('更正：普通案同意10票，其他不變，決算仍未承認。',a.coopActualStageContext);
   assert.match(b.summary,/已成會.*票數也達標.*19.*10.*年度決算.*一個月還沒有起算/);
 }
 assert.equal(r(qs[0].replace('一般合作社','信用合作社')),null);
 assert.notEqual(r('一般合作社社員大會年度決算已正式承認，多久報備？')?.coopActualStageContext.scope,'ordinary-coop-vote-and-accounts');
});
