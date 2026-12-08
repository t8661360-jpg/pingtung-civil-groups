const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./cooperative-heir-shares.js');
test('普通合作社的死亡代投及社股邀問，必須先否定代投',()=>{
 for(const q of [
  '普通合作社的社員本人剛過世，但朋友拿著以前的委託書。朋友能以亡者身分投下一次社員大會的票嗎？亡者股份和社員身分是否一起交給家人？',
  '普通合作社一名社員已經死亡，不是請假。家屬拿以前簽的委託書能代投社員大會嗎、死者可計入出席嗎、家屬自動成為社員嗎、非社員繼承股金是否要先入社、要先拿哪些證明讓合作社確認？',
  '普通合作社社員往生。家屬能用生前委託書投下一次社員大會的票嗎？他是否還算有效出席？家屬不是社員，如何處理社股？'
 ]){
  const ans=route(q);a.ok(ans?.heirSharesPriority,q);
  a.match(ans.summary,/不能用過世社員生前的委託書.*代投或計入出席/,q);
  a.match(ans.summary,/不會因繼承就自動成為社員/);
 }
});
test('明示沒有死亡時不能把前題死亡帶回來',()=>{
 const prior={kind:'coop'};
 for(const q of ['更正，家屬沒有過世，是健在社員，書面委託給同社社員，能投票嗎？','新題，社員沒有死亡，只是要自願退社，家屬可幫忙領股金嗎？'])a.equal(route(q,prior),null,q);
});
test('缺死亡事實或混入其他公會，不把單一身故規則套給全題',()=>{
 for(const q of ['普通合作社的社員走了，家屬拿以前的委託書可投票嗎？','普通合作社社員死亡、另有商業公會會員，兩邊代理規則一樣嗎？','一般協會持書面委託，出差的會員可以找家屬代投嗎？'])
  a.equal(route(q),null,q);
});

test('明確更正健在與同社書面代理，不帶回已撤回的死亡',()=>{const ans=route('更正，前題這一位本人未過世，現在資格有效，委託的是同社另一位社員，書面已簽，可否代投這次社員大會？',{kind:'coop'});a.match(ans?.summary??'',/可依法代投/);a.doesNotMatch(ans.summary,/死亡即出社/);});
