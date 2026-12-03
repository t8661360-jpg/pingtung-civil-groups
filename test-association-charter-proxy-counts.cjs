const {test}=require('node:test');
const assert=require('node:assert/strict');
const {charterAmendmentVoteCheck:answer}=require('./association-charter-counted-consent.js');
const first='另問一般協會已取得法院法人登記，名冊100親到五十位，另兩張合格書面委託由不同人持有，修章有三十八票，不是只在縣府立案；有44份同意書、能混進大會票、可否會後用群組補、先改登記或先報主管、要寄含代表手機名冊給全體嗎？';
const cases=[
 [first,/有效出席 52 人.*至少 39 票.*38 票不足/,/至少要 67 人.*44 份.*不足/,'不要直接寄出含手機'],
 ['我們是已法院登記的一般協會，問會員大會修章，應到80，親到40，一張合格委託，改章程拿到28票，可另用書面和大會一起算嗎？',/有效出席 41 人.*至少 31 票.*28 票不足/,/至少要 54 人/],
 ['這次修章同意38票；一般協會已在法院登記為社團法人，我們有44份書面同意書，應出席100人、本人到場50人，2份合法委託各由不同會員持有，能跟大會票合算嗎？',/有效出席 52 人.*至少 39 票/,/44 份.*不足/],
 ['一般協會已在法院辦理法人登記，名冊100人、親到50位，另兩份書面委託尚未確認，修章拿到38票，44份同意書可以一起算嗎？',/暫不能用 38 票判定/,/至少要 67 人/],
 [first.replace('由不同人持有','由同一人持有'),/暫不能用 38 票判定/,/至少要 67 人/],
 [first.replace('另兩張合格書面委託由不同人持有','另兩張合格書面委託由不同人持有，但合格性仍不確定'),/暫不能用 38 票判定/,/至少要 67 人/]
];
for(const [i,[q,summary,detail,privacy]] of cases.entries())test('validating proxy arithmetic '+i,()=>{const r=answer(q);assert.match(r.summary,summary);assert.match(r.steps.flat().join(' '),detail);if(privacy)assert.ok(r.steps.flat().join(' ').includes(privacy));});
test('corrected status persists only when referring to the same event',()=>{const last=answer(first).charterVoteContext;const corrected=answer('更正，同一場大會，只有縣府立案，沒有法院法人登記。',last);assert.match(corrected.summary,/至少 35 票.*38 票達/);assert.match(corrected.steps.flat().join(' '),/不用辦法院章程變更登記/);assert.equal(answer('更正，另開一次，只有縣府立案，沒有法院法人登記。',last),null);});
test('commercial guild stays out of the association route',()=>{assert.equal(answer(first.replace('一般協會','商業同業公會')),null);});
