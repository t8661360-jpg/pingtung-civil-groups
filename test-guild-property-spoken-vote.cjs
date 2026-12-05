const test=require('node:test'),assert=require('node:assert/strict'),{route}=require('./property-security-triage.js');
const first='商業同業公會要出售自己名下的會館，會員代表總共60個，到35個，24個贊成。能議決嗎？';
const oral='商業同業公會要把自家的會館賣掉，六十個會員代表來三十五個，二十四個說好，這樣能賣嗎？';
const reverse='賣商業同業公會自己所有的會館，24個同意、35個到，會員代表應算60人，這樣決議有效嗎？';
test('three natural forms and reversed order: 24 votes do not remedy 35/60 attendance',()=>{
 for(const q of [first,oral,reverse]){
  const x=route(q);assert.match(x.title,/商業同業公會出售/);
  assert.match(x.summary,/應到60人，至少40人出席；實到35人，至少要24票同意。現在24票，本案未通過/);
  assert.equal(x.refs.some(y=>y.source.includes('D0050100&flno=29')),true);
 }
});
test('reclassify the same meeting without inventing new numbers or carrying across an independent topic',()=>{
 const prior=route(oral).propertySecurityContext;
 const x=route('更正，不是商業同業公會，是一般社會團體協會，只有立案、沒向法院登記。其他數字和出售自己的會館都一樣，決議可以嗎？',prior);
 assert.match(x.title,/一般協會出售/);
 assert.match(x.summary,/至少31人出席；實到35人，至少要24票同意。現在24票，出席和票數均達法定門檻/);
 assert.equal(x.refs.some(y=>y.source.includes('D0050091&flno=27')),true);
 const r=route('換一題，一般立案社會團體沒有法院登記，只向另一個團體借一天場地，不買不賣自己的不動產，要不要以財產處分辦？',x.propertySecurityContext);
 assert.match(r.title,/短期借用/);assert.doesNotMatch(r.summary,/31|40/);
 const c=route('換一題，我們是已向法院完成法人登記的一般協會，出售會館的投票門檻能照剛才嗎？',x.propertySecurityContext);
 assert.notEqual(c?.propertySecurityContext?.exactPropertyVote,true);
});
test('mix with short venue borrowing, and known attendance with votes missing',()=>{
 const both=route(first+'另外想向別人借一天會議室，也要用出售的規定嗎？');
 assert.match(both.summary,/至少40人出席.*本案未通過/);
 assert.match(both.steps.at(-1)[1],/不套這題出售的門檻/);
 const missing=route('一般協會只立案，尚未向法院辦法人登記，出售自己名下會館，應到60人、實到35人。我還不知道同意人數，能算有沒有通過嗎？');
 assert.match(missing.summary,/至少31人出席.*已達出席門檻.*需要確定有效贊成票數/);
 assert.doesNotMatch(missing.summary,/均達法定門檻/);
});
