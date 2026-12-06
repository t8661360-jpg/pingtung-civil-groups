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
