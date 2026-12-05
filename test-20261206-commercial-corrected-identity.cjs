const {test}=require('node:test');const assert=require('node:assert/strict');
const {route,correctedOrganization:c}=require('./commercial-assembly-votes');
const mortgage=require('./property-security-triage').commercialPropertyMortgage;
const split=require('./commercial-mortgage-vote-split').route;
test('Explicit correction replaces only the negated group and uses the new numbers',()=>{
 for(const q of [
 '不是普通合作社，是商業同業公會，應到64個有效代表、38名到、20票普通案同意。先問有成會嗎，再問這案過嗎？',
 '普通合作社剛才是另一題，我現在問商業同業公會會員代表大會，有效64位，38位來，20票一般案贊成。人數最低要多少、票最低多少、能算通過嗎？',
 '更正：剛才是普通合作社，現在要問的是商業同業公會會員代表大會，有64位有效代表、38位出席、20票同意一般案，能過嗎？'
 ])assert.match(route(q).summary,/33 位.*20 票達標/);
 assert.match(route('不是普通合作社，是商業同業公會的會員代表大會，有58位有效代表、34位出席、一般案18票同意，達標嗎？').summary,/30 位.*18 票達標/);
 assert.match(route('不是普通合作社，是商業同業公會會員代表大會，有76位有效代表、41位出席、一般案20票同意，這案有沒有過？').summary,/39 位.*21 票.*20 票未達/);
});
test('Counterexample: same assembly now votes on a charter, so ordinary threshold is not used',()=>{
 const x=route('相同團體是商業同業公會會員代表大會，仍是62位有效代表、33位出席，但這案不是普通案，是修改章程；17票同意有沒有過？');
 assert.match(x.summary,/修章案不能通過.*42 位/);
});
test('Corrected mixed question keeps the other organization and does not erase actual second questions',()=>{
 const q='更正剛才不是合作社，而是商業同業公會會員大會，64個有效代表、38名有效出席、20名同意普通案，出席門檻和票數門檻、是不是過了？縣商業會的辦公室若要抵押，要先經哪個大會、辦完是否備查？';
 assert.match(split(q,route,mortgage,null,c).summary,/33 位.*20 票達標[\s\S]*縣（市）商業會.*不能先抵押再追認/);
 assert.equal(route('普通合作社和商業同業公會誰能收會員？有64名。'),null);
 assert.equal(route('不是商業同業公會，是普通合作社社員大會，有64人，38人到，20票同意。'),null);
 assert.equal(route('不是普通合作社，是商業同業公會會員代表大會有效64位，38位出席，20票一般案同意，另問信用合作社股金何時還？'),null);
 assert.equal(c('合作社可以加入商業同業公會嗎？公司60位員工。'),null);
});
