const assert=require('node:assert/strict');
const {managerRole}=require('./cooperative-concurrent-offices');
const q='在一般合作社，理事兼經理被社員質疑，監事想查聘僱契約、也想把整份薪資表寄給投訴人；要先由理事會決議、監事能查什麼、怎麼遮個資、任期到前可解任嗎、社員大會應該知道什麼？';
const a=managerRole(q);
assert.match(a.summary,/^先不要把整份薪資表.*監事依法查資料.*理事原則不能兼任.*主管機關同意/);
assert.match(a.steps.flat().join(' '),/第39條由監事代表.*個別監查不以理事會同意.*先經監事會通過.*提供必要摘要.*全體社員過半數/);
assert.equal(a.choices.length,2);
for(const option of a.choices){
 const b=managerRole(option.question,a.managerRoleContext);
 assert.match(b.summary,option.question.endsWith('appointed')?/主管機關同意/:/只是暫代/);
 assert.match(b.summary,/不要把整份薪資表/);
 assert.equal(b.choices,undefined);
}
assert.match(managerRole('那改成只向投訴人說明處理結果，不給薪資明細呢？',a.managerRoleContext).steps.flat().join(' '),/回覆投訴先說處理進度或提供必要摘要/);
assert.match(managerRole('不是監事，是消費合作社理事兼任經理；能看薪資和聘任契約嗎？').summary,/理事原則不能兼任/);
assert.match(managerRole('一般合作社的監事可以兼經理嗎？').title,/合作社監事能否兼經理/);
assert.match(managerRole('信用合作社監事代行經理可不可以？').title,/信用合作社監事/);
assert.equal(managerRole('換個問題，佳冬鄉有多少個文化團體？',a.managerRoleContext),null);
