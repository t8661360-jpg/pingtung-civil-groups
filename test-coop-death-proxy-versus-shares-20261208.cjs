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

test('裸否定不觸發身故，監事會不能拿大會委託書',()=>{for(const q of ['新題，普通合作社是監事會，人沒去世，可否拿社員大會委託書讓別人代投監事會？','普通合作社監事會，不是社員大會，人沒往生；能拿大會委託代投嗎、能不能算出席、簽到要怎麼記？']){const ans=route(q,{kind:'coop'});a.match(ans?.summary??'',/不能.*監事會.*代投/);a.doesNotMatch(ans.summary,/死亡|身故/);}});

test('會議只換成社員大會才可使用同社社員書面委託',()=>{const q='普通合作社，會員人健在，這一場改成社員大會而非監事會，已書面指定同一社另一位有資格的社員。可以代投嗎？';a.match(route(q)?.summary??'',/^可以.*書面委託/);const b='合作社這次是監事開的會，人還在啦。拿社員大會那一張幫別人投，這樣行嗎？';a.match(route(b)?.summary??'',/如果是監事會，不能.*代投；如果是監事召集的社員大會/);});

test('普通合作社省略稱謂仍讀通知，未見會議名稱給條件',()=>{const a1=route('更正，只問剛才合作社那一場，現在通知寫的是監事會，不是社員大會，人沒去世。可否把社員大會委託書拿去代投？');a.match(a1?.summary??'',/不能.*監事會.*代投/);const a2=route('普通合作社的監事召集一場會，但我沒看到會議名稱，只知道是監事主持。若是社員大會同社社員能持書面委託嗎、若是監事會是否可代投或算成出席、要看通知上哪個地方？');a.match(a2?.summary??'',/如果是監事會.*如果是監事召集的社員大會/);});
;{
 const check=require('./cooperative-heir-shares').route;
 const deceased=check('普通合作社社員大會，原社員過世，家人拿舊委託想投。舊授權算不算、算不算應到、能不能票、股金家人能繼承嗎、家人自動入社嗎？');
 require('node:assert/strict').match(deceased.summary,/不能.*代投或計入/);
 const alive=check('更正合作社員還在，只是不能出席，已用書面找另一名社員，對方已代了一名。能不能再代理、票可否分開投、人數怎麼算、能否改找另一社員？',deceased.heirSharesContext);
 require('node:assert/strict').match(alive.summary,/不能再代第二位/);
 require('node:assert/strict').equal(check('更正，換題：普通合作社理事會社員還在，只是不能出席，已用書面找另一名社員，對方已代了一名。',deceased.heirSharesContext),null);
}

test('承接健在第二份代理，前題須明確是社員大會或本題說明會種',()=>{
 const ambiguous=route('普通合作社有一個社員過世，家屬不是社員，怎麼領應退股金？');
 a.equal(ambiguous?.heirSharesContext?.memberAssembly,false);
 const correction='更正合作社員還在，只是不能出席，已用書面找另一名社員，對方已代了一名，能繼續代理嗎？';
 a.equal(route(correction,ambiguous.heirSharesContext),null);
 a.match(route(correction+'本次開的是社員大會。',ambiguous.heirSharesContext)?.summary??'',/不能再代第二位/);
 const resolved=route('普通合作社社員大會，原社員過世，家人拿舊委託想投。舊授權算不算？');
 a.equal(resolved?.heirSharesContext?.memberAssembly,true);
 a.match(route(correction,resolved.heirSharesContext)?.summary??'',/不能再代第二位/);
 a.match(route(correction+'不是社員大會，是監事會。',resolved.heirSharesContext)?.summary??'',/不能.*監事會.*代投/);
});

test('frozen #894: deceased ordinary member, proxy roster and share inheritance before admission',()=>{
 for(const q of [
  '普通合作社社員大會，原社員過世，家人拿舊委託想投。舊授權算不算、算不算應到、能不能票、股金家人能繼承嗎、家人自動入社嗎？',
  '一般合作社的社員大會，我爸已經走了，家裡拿他簽的白紙黑字還能沿用、代他投這一票嗎？他算應到嗎？股金能不能繼承、家屬是不是自動入社？'
 ]){
  const ans=route(q);
  a.equal(ans?.earlyDeathProxy,true);
  a.match(ans.summary,/不能.*代投或計入出席/);
  a.match(ans.summary,/不列入.*應出席名額/);
  a.match(ans.summary,/合法繼承人可承繼社股.*不會因繼承就自動成為社員/);
  for(const n of [14,20,26,30,50]) a.ok(ans.refs.some(({source})=>source.endsWith('flno='+n)));
  const corrected=route('更正，前題這一位本人未過世，現在資格有效，委託的是同社另一位社員，書面已簽，可否代投這次社員大會？',ans.heirSharesContext);
  a.match(corrected?.summary??'',/可依法代投/);
 }
 for(const q of [
  '普通合作社社員先離開會場，家人拿舊委託想投，股金還在，能算出席嗎？',
  '信用合作社社員大會，原社員過世，家人拿舊委託想投，股金家人能繼承嗎？',
  '普通合作社新社員要怎麼入社？'
 ]) a.notEqual(route(q)?.earlyDeathProxy,true,q);
});
