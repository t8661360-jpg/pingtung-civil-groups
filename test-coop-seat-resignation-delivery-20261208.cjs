'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {ordinarySeatResignation:r}=require('./cooperative-chair-transition.js');
test('ordinary cooperative signed resignation effective at actual address delivery',()=>{
 for(const q of [
  '普通合作社理事已將書面辭職書送達合作社登記社址。辭職何時生效，是否還要理事會決議？',
  '普通合作社這位理事不做了，辭呈有簽字，也真的交到合作社登記的地址了，要等理事們點頭才算離職嗎？',
  '更正，不是口頭、也不是公文簽收，是普通合作社理事的紙本辭呈確實送到合作社社址；生效是不是還要開會表決？'
 ]) {
   const x=r(q);
   assert.match(x.summary,/送達登記社址時就生效.*不必.*表決/);
   assert.match(x.summary,/候補理事依序/);
 }
});
test('oral-only and decision-not-received cannot trigger replacement',()=>{
 for(const q of [
  '普通合作社理事只口頭說要辭職，還沒有書面送到社的辦公處。現在他還是理事嗎？候補能先接嗎？',
  '只改一個條件：普通合作社理事的書面辭呈現在只是寄出，並沒有送達社址。現在已生效了嗎？'
 ])assert.match(r(q).summary,/尚未生效.*候補不能先接/);
});
test('correction that only supplies actual receipt uses prior type and role',()=>{
 const first=r('普通合作社理事只口頭說要辭職，還沒有書面送到社的辦公處。現在他還是理事嗎？');
 const n=r('更正，剛送達合作社辦公處，收到有簽名的書面辭職。現在生效不用表決嗎？候補怎麼接？',first.coopChairTransitionContext);
 assert.match(n.summary,/就生效.*候補理事依序/);
});
test('replacement threshold, same term, and handover are separate',()=>{
 const r1=r('普通合作社理事書面辭呈已送達社址。他何時離職、有哪些候補先接、如果遞補之後人數仍不到章程理事名額的一半，要補選還是換整屆？');
 const steps=r1.steps.flat().join(' ');
 assert.match(steps,/仍不到半數，應另辦補選/);
 assert.match(steps,/接續本屆任期/);
 assert.match(steps,/完成原辦任務交接.*報告案/);
 const r2=r('普通合作社理事書面辭呈已送達社址，遞補後理事剛好一半，需要補選嗎？');
 assert.match(r2.steps.flat().join(' '),/剛好半數，不因這項門檻而要補選/);
});
test('do not misroute officer titles, association/corporate law, public notice, or stock questions',()=>{
 for(const q of ['一般協會監事書面辭職送達但監事會未准','信用合作社理事書面辭職送達社址','合作社理事會主席書面辭職送達社址','合作社理事簽收縣府公文要核對送達嗎','普通合作社理事退社想拿股金，怎麼辦？'])assert.equal(r(q),null);
});
