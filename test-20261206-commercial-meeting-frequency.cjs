'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./commercial-meeting-frequency.js');
const first='屏東商業同業公會理事會距上一次已四個月，監事會才兩個月，他們可以合併開一次就算兩個都開過嗎？';
const group='屏東縣商業會理事會四個月、監事會兩個月沒開；另一個商業同業公會理事會兩個月、監事會四個月沒開。兩邊各哪個超過期限？可以把理事跟監事會合為一次嗎？';
const large='五個分開答：同業公會理事會四個月沒開、監事會兩個月沒開，縣商業會的監事會四個月沒開，一般社會團體沒有較嚴格章程的理事會四個月沒開，普通合作社的理事會四個月沒開。五個哪個有超過定期召開的門檻？';
const pattern=r=>r.steps.map(x=>x[1]).filter(x=>x.includes('法定至少')).map(x=>x.includes('已超過')?'Y':x.includes('未超過')?'N':'?').join('');
test('公會四個月超過、兩個月未超過；口語分別開會',()=>{
 for(const q of [first,'我們這個商業同業公會理事那邊四個月沒開，監事才兩個月，兩邊開同一場就好了嗎？']){
  const r=f(q);a.equal(pattern(r),'YN');a.match(r.steps.at(-1)[1],/不能只開一場/);
 }
});
test('多組織各自基準；只更正指定商業會會議，維持三類以上',()=>{
 a.equal(pattern(f(group)),'YNNY');a.equal(pattern(f('更正，只有屏東縣商業會的理事會其實才兩個月，其他條件都不變，現在哪一個超過期限？',f(group).commercialMeetingFrequencyContext)),'NNNY');
 const r=f(large);a.equal(pattern(r),'YNYNY');
 a.equal(pattern(f('只更正前題縣商業會的監事會只有兩個月，其他四個不用改。哪些超過頻率？',r.commercialMeetingFrequencyContext)),'YNNNY');
});
test('剛好三月不說逾期；不誤套其他組織、其他事項或新題',()=>{
 a.equal(pattern(f('商業同業公會理事會剛好三個月沒開，逾期了嗎？')),'?');
 const prev=f(group).commercialMeetingFrequencyContext;
 for(const q of [first.replace('屏東商業同業公會','醫師公會'),first.replace('屏東商業同業公會','同業公會'),first+'還有代理和表決門檻呢？','換一題：普通合作社召集社員大會要提前幾日書面通知？','只更正甲監事會其實才兩個月沒開。'])a.equal(f(q,prev),null,q);
});
test('不把超過、差幾天、矛盾、至少當成剛好',()=>{
 const q=x=>'商業同業公會理事會'+x+'未開，監事會兩個月沒開，哪場逾期？';
 for(const x of ['超過三個月','三個月又一天','逾三個月','已過三個月','三個月又多一天','三個月多了兩天'])a.equal(pattern(f(q(x))),'YN',x);
 for(const x of ['差一天才滿三個月','不到三個月','未滿三個月','不滿三個月'])a.equal(pattern(f(q(x))),'NN',x);
 for(const x of ['至少三個月','超過兩個月','不到四個月','差兩天剛滿三個月'])a.equal(pattern(f(q(x))),'?N',x);
});
test('單場未知時先判已知；更正只變該場、保持新題隔離',()=>{
 const q='同業商業公會理事會三個月又一天未開，縣商業會監事會不清楚何時開。各場超過期限嗎，先答已知？';
 const a1=f(q);
 a.match(a1.steps[0][1],/已超過/);a.match(a1.steps[1][1],/只需補這場上一次實際/);
 const changed=f('只更正縣商業會監事會差一天才滿三個月，其他不變。',a1.commercialMeetingFrequencyContext);
 a.equal(pattern(changed),'YN');
 const back=f('只再補充：縣商業會的監事會其實不知道上次日期，其他不變。',changed.commercialMeetingFrequencyContext);
 a.equal(back.commercialMeetingFrequencyContext.items[1].n,null);
 a.match(back.steps[1][1],/只需補這場/);
 a.equal(f('換一題：一般社會團體非緊急監事會通知多久？',back.commercialMeetingFrequencyContext),null);
});

test('縣商業會直問頻率、兩邊均逾期、半年度和更正舊數字',()=>{
 const assert=require('node:assert/strict');
 const fn=require('./commercial-meeting-frequency.js');
 const values=a=>a.commercialMeetingFrequencyContext.items.map(x=>[x.group,x.role,x.n]);
 const general=fn('屏東縣商業會理事會、監事會最少多久各開一次？');
 assert.deepEqual(values(general),[['chamber','理事會',null],['chamber','監事會',null]]);
 assert.ok(general.steps.slice(0,2).every(([,v])=>/每 3 個月/.test(v)&&!/資料不足/.test(v)));
 const both=fn('縣商業會兩邊四個月才各開一次，這樣有過嗎？不是問會員大會。');
 assert.ok(both.steps.slice(0,2).every(([,v])=>/超過法定頻率/.test(v)));
 const shared=fn('同一天甲是商業同業公會，乙是縣商業會。兩邊都想理事會半年度、監事會每三個月，請分開說兩類理事會、監事會的頻率。');
 assert.deepEqual(values(shared),[['guild','理事會',6],['guild','監事會',3],['chamber','理事會',6],['chamber','監事會',3]]);
 const multi=fn('有兩團體不是同一家：縣商業會的理事會兩個月開一次、監事會四個月一次；商業同業公會的理事會每季、監事會半年才開。逐項判四個時程、候補可否列席、可否只用一次聯席會取代雙方該分別開的會。');
 assert.equal(values(multi).length,4);
 assert.match(multi.steps.at(-1)[1],/候補理事、候補監事得列席/);
 const fixed=fn('更正，只改縣商業會監事會，不是四個月，實際每三個月一次，理事會仍每兩個月。現在兩場都符合頻率嗎？',multi.commercialMeetingFrequencyContext);
 assert.deepEqual(values(fixed),[['chamber','理事會',2],['chamber','監事會',3],['guild','理事會',3],['guild','監事會',6]]);
 assert.equal(fn('換題：一般協會，不是縣商業會，兩會都半年開一次。',fixed.commercialMeetingFrequencyContext),null);
});

test('聯席、同桌、改口只開一場，各不能取代理監事分別開會',()=>{
 const qs=[
  '縣級商業同業公會，理事會跟監事會如果一季只開一場聯席，沒有各自開，可以算兩邊都完成每季會議嗎？',
  '我們商業同業公會把理事跟監事都揪來同一桌，一季只搞這個合開的就好嗎？',
  '不是兩邊分開在同一天開，是商業同業公會整季只有一場聯席。理事會與監事會可以把那一場各算一次嗎？'
 ];
 for(const q of qs){
  const r=f(q);a.ok(r,q);a.equal(r.steps.length,3);a.ok(r.steps.slice(0,2).every(([,v])=>/每 3 個月/.test(v)));a.match(r.steps[2][1],/不能只開一場/);
 }
 const two=f('比較甲縣級商業同業公會和乙縣商業會，兩邊都打算每半年才各開一次理事會與監事會；不是一般協會，兩邊頻率能不能都照規劃，理由是什麼？');
 a.ok(two.steps.slice(0,4).every(([,v])=>/若照規劃每 6 個月才開一次，會超過法定頻率/.test(v)));
 for(const q of [qs[0].replace('商業同業公會','職業工會'),qs[0]+'會後會議紀錄幾天送呢？','甲是縣商業會，乙是商業同業公會，同一日開完理事會再開監事會，聯席表決可混算嗎？'])a.equal(f(q),null,q);
});
