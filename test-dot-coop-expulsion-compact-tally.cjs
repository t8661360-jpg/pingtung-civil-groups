const test=require('node:test'),assert=require('node:assert/strict'),m=require('./cooperative-expulsion-sequence.js');
const q=vote=>'合作社社務會全體理監事15人出席12人同意'+vote+'票，要除名社員。票數夠嗎、要口頭還是書面通知、是否一定要社員大會追認？';
test('attached explicit vote count takes priority over attendance',()=>{
 assert.deepEqual(m.counts(q(8)),{attendance:12,ayes:8,total:15});
 assert.match(m.numericPriority(q(8))?.summary??'',/至少要9票；8票不足/);
 assert.match(m.numericPriority(q(9))?.summary??'',/至少要9票；9票達同意票門檻/);
});
test('colloquial social meeting 15 roster, 12 present, 9 yes',()=>{
 let p='合作社不是大會，是理監事一起開社務會，15個裡來12個，九個點頭要把社員除名。夠票嗎？';
 assert.deepEqual(m.counts(p),{total:15,attendance:12,ayes:9});assert.match(m.numericPriority(p)?.summary??'',/9票達同意票門檻/);
});
test('new vote only retains total and attendance; new topic does not',()=>{
 const p=m.numericPriority(q(9));
 const r=m.correctedCount({original:q(9),data:p.coopExpulsionNumbers},'改一下只有8位贊成，出席12、應到15都沒變。那還能說除名通過嗎？');
 assert.match(r?.summary??'',/至少要9票；8票不足/);
 assert.equal(m.correctedCount({original:q(9),data:p.coopExpulsionNumbers},'換一題：普通協會票數改成8票。'),null);
});
test('do not apply cooperative vote to credit cooperative or ordinary association',()=>{
 assert.equal(m.numericPriority(q(8).replace('合作社','信用合作社')),null);
 assert.equal(m.numericPriority(q(9).replace('合作社','一般協會')),null);
});
