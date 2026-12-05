const test=require('node:test'),assert=require('node:assert/strict'),{route}=require('./property-security-triage.js');
test('commercial property: oral vote counts and explicit negative sale do not fall into the wrong pathway',()=>{
 const x=route('商業同業公會要賣自己的會館，全體代表六十位，來了三十五個、二十四個點頭，這樣能賣嗎？');
 assert.match(x.summary,/至少40人出席；實到35人，至少要24票同意。現在24票，本案未通過/);
 for(const q of ['我們是商業同業公會。想向別人借一天會議室，不是要賣自己的會館。要用出席三分之二的門檻嗎，誰先核對同意，原本的出售題票數還要用嗎？','我們商業同業公會不是要賣自己的會館，只向其他團體借一天場地，比照財產處分門檻嗎？']){
  const a=route(q,x.propertySecurityContext);assert.match(a.title,/短期借用/);assert.doesNotMatch(a.summary,/40人|24票/);
 }
 const y=route('更正，商業同業公會，不是借別人的會議室，是要賣自己的會館。全體代表六十位，來了三十五個，二十四個點頭，這樣能賣嗎？');
 assert.match(y.summary,/至少40人出席.*本案未通過/);
});
test('with a genuinely unresolved transaction, ask once and use the known counts only for a confirmed sale',()=>{
 const a=route('商業同業公會自己名下的會館，應到60人、實到35人；還不確定是要出售還是要借別人的會議室，能先怎麼判斷？');
 assert.equal(a.choices.length,2);assert.equal(a.propertySecurityContext.numericVote,null);
 const sale=route(a.choices.find(x=>x.label==='出售團體自己的房地').question,a.propertySecurityContext);
 assert.match(sale.summary,/至少40人出席.*實到35人.*未達成會門檻/);
 const borrow=route(a.choices.find(x=>x.label==='短期借用別人的場地').question,a.propertySecurityContext);
 assert.match(borrow.title,/短期借用/);assert.doesNotMatch(borrow.summary,/40人|35人/);
 const old=route('換一題，已向法院登記的協會出售自有會館，是跟商業同業公會一樣嗎？',sale.propertySecurityContext);
 assert.notEqual(old?.propertySecurityContext?.exactPropertyVote,true);
});
