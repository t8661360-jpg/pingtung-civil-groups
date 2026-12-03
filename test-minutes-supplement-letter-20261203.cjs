const test=require('node:test'),a=require('node:assert/strict');
const {officialLetter,selected}=require('./association-minutes-filing-kind.js');
const examples=[
 '我們是一般協會，縣府來文要補協會會議紀錄，只有發文日期115年6月10日、不知道會議是哪種也沒有會期。',
 '一般協會收到縣府公文要補會議紀錄，收文日115年6月12日，通知沒說是哪一場會議，要補哪份？',
 '法院登記的協會收到社會處來文要補會議紀錄，只看到公文日期115/6/10，不清楚是哪一種會議。'
];
test('letter issue or receipt is never a meeting date',()=>{
 for(const q of examples){
  const r=officialLetter(q);a.equal(r?.choices?.length,5,q);
  a.match(r.summary,/不是開會日/);
  for(const c of r.choices)a.doesNotMatch(c.question,/日期為/);
  const board=selected(r.choices[1].question);a.match(board.summary,/還需要知道這一場的開會日期/);
  a.match(selected('開會日期是115年5月7日',board.minutesFilingSelectionContext).summary,/115年5月7日/);
 }
});
test('keep a separately labelled actual meeting date and ignore letter date',()=>{
 const r=officialLetter(examples[0].replace('也沒有會期','但開會日期是115年5月7日'));
 a.match(r.summary,/115年5月7日/);a.doesNotMatch(r.choices[0].question,/115年6月10日/);
 a.match(selected(r.choices[0].question).summary,/115年5月7日/);
});
test('do not intercept final remedies, public personal records or unrelated filings',()=>{
 for(const extra of ['，已被正式駁回要訴願嗎？','，還想公開具名簽到表','，另外想問去年的決算期限','，來文可能是詐騙'])a.equal(officialLetter(examples[0]+extra),null);
 a.equal(officialLetter(examples[0].replaceAll('協會','商業公會')),null);
 a.equal(officialLetter('一般協會收到通知，開會日期115年5月7日，要怎麼召開會員大會？'),null);
});
