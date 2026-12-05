'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {plainAssemblyQuorum:check}=require('./association-special-resolution-tally.js');
const run=(q,s)=>check(q,s?.associationSpecialTallyContext);
test('a single attendee with two signed proxy forms only adds up to one',()=>{
 const p=run('一般協會的100個有投票權，49個真的到。阿伯已經在那49個裡面，拿了兩張別人簽給他代出席的單子，會湊到過半嗎？');
 assert.match(p.summary,/至少 51 人.*本人到場 49 人.*最多也只算 50 人.*不足以成會/);
 const c=run('同一場更正，不是同一個受託人；兩份書面各給兩個不同且在場的人，兩份都有效。總100、本人49不變。能不能到51人？',p);
 assert.match(c.summary,/合計有效出席 51 人.*已達/);
 const m=run('上面同一個普通協會，兩份實際都不同代理人，各自一份，總100人本人49，這場出席夠了嗎？普通案25票同意是否通過？有人散會後傳訊息說支持，能補上嗎？',c);
 assert.match(m.steps[0][1],/至少 26 票.*25 票不足/);
 assert.match(m.steps[1][1],/不能用散會後/);
 const delayed=run('換新題，一般協會會員大會應到100人，49人親到，另有2份書面委託，還沒查是不是同一個人代。可以成會嗎？',c);
 assert.match(delayed.summary,/最多可到 51 人.*目前不能判定/);
 const fresh=run('換新題，另一個一般協會，全部100位有表決權、50位本人親自出席，沒有任何人代理。剛好一半夠不夠成會？',c);
 assert.match(fresh.summary,/有效出席 50 人.*不足以成會/);
 assert.equal(run('一般協會理事會100人有表決權，49人親到，兩份委託都交給同一個到場會員，能成會嗎？'),null);
});
