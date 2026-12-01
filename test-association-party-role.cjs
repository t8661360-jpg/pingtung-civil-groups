'use strict';
const assert=require('node:assert/strict');
const route=require('./association-party-role');
const raw=route('協會的理事可以同時是政黨黨部主委嗎？');
assert.equal(raw.partyRoleContext.mode,'unknown');
assert.equal(raw.choices.length,3);
const one=route('一般協會的理事是純民間人士，也當政黨地方黨部主委，沒有替協會助選。是否要辭去理事職務？');
assert.equal(one.partyRoleContext.mode,'private');
assert.match(one.summary,/沒有把兼任黨部職務本身列為理事當然解任.*查協會章程/);
const two=route('補充，這位平常是縣政府依法約聘的社工員，他是還沒入黨，也沒站台，能否去兼政黨分部職務？',one.partyRoleContext);
assert.equal(two.partyRoleContext.mode,'public');
assert.match(two.summary,/可以加入政黨，但不能兼任政黨職務.*第17條準用/);
const three=route('再更正，我還沒查清是縣府依法聘用員工還是外包公司派駐人員；入黨與擔任地方黨部的職務各受什麼限制，要先問誰？',two.partyRoleContext);
assert.equal(three.partyRoleContext.mode,'unknown');
for(const [i,k] of ['private','public','unknown'].entries())assert.equal(route(three.choices[i].question,three.partyRoleContext).partyRoleContext.mode,k);
assert.equal(route(three.choices[0].question),null);
assert.equal(route('換個問題，不是問個人兼任，是一般協會決定捐會費給候選人並用協會名義發文助選，公費和政治獻金規則相同嗎？',three.partyRoleContext),null);
assert.equal(route('另外是醫師公會，不是一般協會，理事可以去另一個私人團體擔任監事嗎？',three.partyRoleContext),null);
const as=route('一般協會理事不算正式公務員，但由公所依法聘用，也是地方政黨黨部主委，能不能兼？');
assert.equal(as.partyRoleContext.mode,'public');

assert.match(two.steps.flat().join(' '),/無報酬且不影響本職.*依法改報備查.*不能把這項備查例外用於政黨職務/);

const o=route('更正，他是外包公司派駐不是由政府依法聘用，也不代表協會。協會職務是否自動解除、要改名冊嗎、兩方章程怎麼分、會費不可當什麼用途、是不是政黨職務本身一定違法？',two.partyRoleContext);
assert.equal(o.partyRoleContext.mode,'outsourced');
assert.match(o.summary,/不等於由機關依法聘用或僱用.*不能因此斷言一定能兼/);
assert.doesNotMatch(o.summary,/不能兼任政黨職務/);
assert.equal(route('更正，不是外包公司派駐，是由公所依法聘用，能不能兼黨部主委？',o.partyRoleContext).partyRoleContext.mode,'public');
assert.equal(route('一般協會理事是在縣府做事，但不是正式公務員也沒有由政府依法聘用，兼政黨黨部主委可以嗎？').partyRoleContext.mode,'other');
