const {test}=require('node:test'),assert=require('node:assert/strict'),{memberAdmission:f}=require('./cooperative-charter-membership');
const full=q=>{const x=f(q);return x?[x.summary,...x.steps.flat()].join(' '):'';};
test('written application, limited or guarantee, membership reports have distinct roles',()=>{
 const a=full('我們是一般有限責任合作社。成年新社員沒有兩個介紹人，可以自己寫申請嗎？理事會同意後還要向社員大會報告嗎？准他加入後多久報主管機關備查？');
 assert.match(a,/書面申請可代替兩位社員介紹/);assert.match(a,/理事會同意.*向社員大會報告/);assert.match(a,/准其加入後一個月內報主管機關備查/);
});
test('unlimited admission has a separate 3/4 threshold without invented denominator',()=>{
 const q='不是保證責任合作社，現在確定是無限責任合作社，社員大會40人出席，他要再入社，29票同意夠不夠？';
 assert.match(full(q),/社務會.*40 人出席，至少 30 票.*29 票，票數不足.*沒得到全體社員數/);
 assert.match(full(q.replace('29票','30票')),/30 票，票數達門檻/);
});
test('readmission and other known facts not confused with founding or credit',()=>{
 assert.match(full('一般有限責任合作社，這位是被除名出社，現在想回來再入社，可以書面申請嗎？'),/第29條重新申請/);
 assert.match(full('一般有限責任合作社，成年新人只填書面表，理事會同意後是否還要向社員大會報告、何時報主管機關？非營利法人能不能成為社員，營利公司可不可以？最少認幾股、第一次繳多少？'),/限非營利法人.*至少認購一股.*四分之一/);
 assert.equal(f('信用合作社成年新社員怎麼書面申請入社？'),null);
 assert.equal(f('尚未成立的合作社只有六位發起人，要如何申請入社？'),null);
});
