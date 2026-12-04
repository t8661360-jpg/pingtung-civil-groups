const assert=require('node:assert/strict'), fs=require('node:fs'), test=require('node:test');
const {earlyCoopGroupDisclosure:direct,routeCoopIncident:route}=require('./privacy-incident-guidance.js');
test('actual external sharing of cooperative assembly lists routes to incident',()=>{
 for(const q of [
  '普通合作社的社員大會名冊已錯傳到外部群組，內有社員姓名、電話、地址，還不知道影響幾筆。現在先做什麼、要不要通知本人和主管機關？',
  '我們合作社的社員大會名單不小心貼到外面的群組，整份電話都出去了，還在清點。怎麼阻止再傳，先留哪些紀錄？',
  '更正，不是一般協會，是普通合作社；社員大會名冊真的被人誤傳到外部群組，不是還沒送。影響人數與動作還在查；誰通知、能不能再把原檔貼給大家看？'
 ]){
  const a=direct(q);assert.equal(a.privacyIncidentContext.scope,'unknown');assert.match(a.summary,/先限制存取/);
  assert(a.steps.some(([,body])=>/不必重新傳送原檔/.test(body)));
  assert(a.steps.some(([,body])=>/通知受影響/.test(body)));
 }
});
test('threshold uses affected records and clarified scope can change',()=>{
 const a=direct('一般合作社的社員資料誤貼到外部群組，已確認影響一千筆，什麼時候要報主管機關？');
 assert.equal(a.privacyIncidentContext.scope,'over');assert.match(a.summary,/發現後72小時/);
 const f=route('補充，確認未滿一千筆，已經關連結，還要通知本人嗎？',a.privacyIncidentContext);
 assert.equal(f.privacyIncidentContext.scope,'below');assert.match(f.summary,/不等於不用依法通知/);
 assert.equal(direct('一般合作社的社員資料已誤貼到外部群組，估計有1200個人。').privacyIncidentContext.scope,'unknown');
});
test('no premature incident attribution to plans or another organization',()=>{
 for(const q of [
  '普通合作社員工打算把社員大會的名冊提供給外部廠商，還沒傳出。',
  '普通合作社的社員大會要七日前通知嗎？沒有錯傳。',
  '信用合作社的社員資料錯傳到外部群組。'
 ])assert.equal(direct(q),null);
 const idx=fs.readFileSync(__dirname+'/index.html','utf8');assert(idx.indexOf('const earlyCoopDisclosure=')<idx.indexOf('const noticeDelivery='));
});
