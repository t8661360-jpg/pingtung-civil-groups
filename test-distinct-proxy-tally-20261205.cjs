'use strict';
const assert=require('node:assert/strict');
const {plainAssemblyQuorum:r}=require('./association-special-resolution-tally');
const q='一般協會會員大會有90名有表決權，44人親自到，另外兩份書面委託都交給同一位到場會員。最多能算幾份，這樣能成會嗎？';
const oral='一樣是這個普通協會，90個人有投票權、44個本人有來，另外兩個不能來的人都請同一個會員代。這樣夠開大會嗎、會後補手續或補票可以嗎、沒成會要怎麼寫紀錄？';
for (const t of [q,oral]){
 const a=r(t); assert.match(a.summary,/不能成會.*90人.*46人.*最多出席45人/);
 assert.match(a.steps[0][1],/不能事後補投.*分別核對本人出席和有效代理/);
 const v=r('更正仍是同場普通協會，全體90人、親到44，兩份有效書面委託改由不同且有資格的出席會員各代理一人。能成會嗎、有效出席幾個、一般議案23票會不會過、紀錄要不要把本人和代理分開？',a.associationSpecialTallyContext);
 assert.match(v.summary,/46人.*有效數字，出席46人，已達.*24票.*23票不足/);
}
for (const t of ['商業同業公會會員大會有90名有表決權，44人親自到，另外兩份書面委託都交給同一位到場會員。最多能算幾份，這樣能成會嗎？','一般協會理事會有90名有表決權，44人親自到，兩份書面委託都交給同一位到場人員，這樣能成會嗎？','我們普通協會大會有90人有表決權、44人親自到，兩份委託是否有效還沒核對、也不知道是誰代理，能正式開會嗎？']){
 const v=r(t);assert.ok(v===null||!/已達出席門檻/.test(v.summary));
}
