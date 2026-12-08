const {test}=require('node:test'),a=require('node:assert/strict'),{handoverStage:s}=require('./association-handover-refusal.js');
test('inauguration of an established body differs from first formation and statutory reorganization',()=>{
 const form=s('另問，普通協會第一次成立，新選第一屆理事長，籌備資料交接期限是十日或十五日嗎？');
 a.match(form?.summary??'',/籌備會.*未就這項移交訂10日或15日/);
 const restore=s('另問，主管機關限期整理一般協會，整理小組召集人要交接，已選新理事長，幾天起算？');
 a.match(restore?.summary??'',/整理小組召集人.*選出後10日內/);
 const two=s('另問，甲普通協會換屆新理事長已就任、乙是新成立協會選出第一屆理事長。各自交接起點與天數、移交人，帳目和印信怎麼清點留證？');
 a.match(two?.summary??'',/甲：整屆改選.*正式就任後15日.*乙：新成立.*籌備會/);
});
test('unknown stage needs a choice and each choice retains the same context',()=>{
 const r=s('另問，我只知道一般協會新理事長已當選，未說是第一次成立還是換屆，也不知道是否已就任。想問交接期限，先只需確認哪件事？');
 a.equal(r?.choices.length,4);
 for(const c of r.choices) a.ok(s(c.question)?.summary);
 a.match(s(r.choices[1].question).summary,/還未正式就任，期限尚未起算/);
});
test('do not capture pure banking, other organizations, or unrelated setup questions',()=>{
 for(const q of ['一般協會換一整屆，銀行印鑑交接期限幾日？','普通合作社新成立，選出第一屆理事長，交接期限？','一般協會第一次成立，會員大會通知要幾天？'])a.equal(s(q),null);
});

test('spoken whole-term handoff and mixed restructuring do not share a starting date',()=>{
 const regular=s('另問，我們協會換了一整屆，不是只換理事長，人已經上任了，舊的扣著印章不放。點交要在幾天內完成？');
 a.match(regular?.summary??'',/正式就任後15日/);
 const two=s('另問，甲一般協會已換屆且新任就任，乙為主管機關限期整理後成立的整理小組、已選出新任。請分起點、期限、由誰交，兩組都要等新的立案證書才交嗎？');
 a.match(two?.summary??'',/甲：整屆改選.*正式就任後15日.*乙：主管機關限期整理.*整理小組召集人.*選出後10日/);
});
