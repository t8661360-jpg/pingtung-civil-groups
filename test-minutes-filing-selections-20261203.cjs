const test=require('node:test'),a=require('node:assert/strict'),{filingKind,selected}=require('./association-minutes-filing-kind.js');
const ask='法院登記辦妥的協會要補以前的會議紀錄；但不確定是大會還是理事會、也沒有日期，可以先選會議嗎？';
test('all five visible choices keep the selected meeting, with no invented date',()=>{
 const initial=filingKind(ask);a.equal(initial.choices.length,5);
 for(const [i,c] of initial.choices.entries()){
  a.match(c.question,/法院登記的協會/);
  const got=selected(c.question);a.ok(got,c.label);a.equal(got.choices,undefined);
  if(i<4){a.match(got.summary,/還需要知道這一場的開會日期/);a.ok(got.title.includes(c.label));}
  if(i===0)a.match(JSON.stringify(got.steps),/閉會後30日內/);
  if(i>0&&i<4)a.match(got.summary,/自行留存/);
  if(i===4)a.match(got.summary,/不清楚.*原發文承辦/);
 }
});
test('retains an explicitly provided meeting date without using letter date; does not consume generic remedies',()=>{
 const q='一般協會收到補件通知，要補會議紀錄，開會日期115年6月10日，但不清楚哪一種會議。';
 const first=filingKind(q);for(const c of first.choices)a.match(selected(c.question).summary,/115年6月10日/);
 a.equal(selected('一般協會收到補件通知，但已收到正式駁回，該訴願嗎？'),null);
});
test('short date followup retains selected board and unrelated text drops context',()=>{
 const pending=selected(filingKind(ask).choices[1].question);
 const got=selected('開會日期是115年6月10日',pending.minutesFilingSelectionContext);
 a.match(got.title,/理事會/);a.match(got.summary,/115年6月10日/);
 a.equal(selected('換題，115年6月10日想報案',pending.minutesFilingSelectionContext),null);
});
