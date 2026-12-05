'use strict';
const a=require('node:assert/strict'),{venueOnlyFixedOffice:r}=require('./association-venue-only-proxy');
const plain='一般協會只是下一次會員大會的開會場地要換，章程和登記的會址還是原地址。需要修章或變更會址嗎？已通知會員要不要補通知新地點？';
const correction='普通協會同一場會員大會仍是12月20日，12月4日原通知已合法到達，僅換開會場地，並沒搬辦公室。會議日期還是20日嗎，需要即時通知誰，能不能把場地換了就當會址變更送法院？';
for(const t of [plain,correction]){
 const x=r(t);a.match(x.summary,/不.*修章.*不用向法院或縣府辦會址變更/);a.match(x.steps[0][1],/應出席的會員.*同步更正.*送達紀錄/);a.match(x.steps[1][1],/不一律從頭算/);
}
a.match(r(correction).summary,/會議仍是12月20日/);
a.equal(r('一般協會原會址以前沒變，但這次辦公室要搬，下一場會員大會只換會場。要改章程嗎？'),null);
a.equal(r('一般協會只換會員大會場地，正式會址沒動，但會期也要改到12月28日，怎麼通知？'),null);
a.equal(r('普通合作社社員大會只是換場地，社址沒搬，通知要幾日前？'),null);
a.equal(r('一般協會只換會員大會會場，會址沒變，原委託書可以沿用嗎？'),null);
