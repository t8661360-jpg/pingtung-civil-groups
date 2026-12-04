const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs');
const fn=require('./member-death-election-continuity.js').verifiedEarlyCorporateRepresentativeDeath;
const tests=[
 '一般社會團體協會有法人作為團體會員。派去會員大會的個人代表已在會前死亡，但法人仍存在。這個團體會員要從應出席分母扣掉嗎？',
 '我們協會收了一間公司當會員，那家公司來開會的那位不在了，公司還在啊，下次算要來幾家的時候可以扣掉那一間嗎？',
 '不是會員公司倒了，是它派來一般協會開會員大會的代表過世，請問要不要把原本的團體會員劃掉？',
 '一般協會的團體會員是公司，派去的代表過世，公司仍有會籍。舊份書面委託能否代理出席和投票、公司能否依法另外指派、應出席數是否原樣？',
 '再問這同一家公司仍然是我們協會的團體會員，來開會的代表已經過世，原委託和公司改派新代表應怎麼辦？'
];
test('corporate membership remains and deceased representative cannot vote by old proxy',()=>{
 for(const q of tests){
  const x=fn(q);assert.match(x.summary,/不因原代表過世把公司從會員名冊或應出席人數扣除/);
  assert.match(x.summary,/舊委託書不能/);
  assert(x.steps.some(([,d])=>/核對資格、生效/.test(d)));
 }
});
test('refuses to infer corporate membership or confirmed death from a different scenario',()=>{
 for(const q of [
   '不是公司派來的；個人會員過世該怎麼計票？',
   '一般協會公司會員已解散，代表也死亡，要從名冊扣嗎？',
   '公司派來一般協會的代表聽說死亡，尚未核實，可以把他劃掉不准投票嗎？',
   '商業同業公會會員公司代表死亡，還能用委託書投票嗎？',
   '協會的個人會員在會員大會前過世，書面委託能投票嗎？'
 ])assert.equal(fn(q),null,q);
});
test('corporate route precedes generic proxy route and individual handling still exists',()=>{
 const s=fs.readFileSync(__dirname+'/index.html','utf8');assert(s.indexOf('const corporateRepresentativeDeath=')<s.indexOf('const meetingProxyByOrg='));
 assert.match(s,/verifiedEarlyIndividualMemberProxy/);
});
