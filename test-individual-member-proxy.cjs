const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {earlyIndividualProxy:answer,isIndividualMemberProxyFollow:follow}=require('./member-death-election-continuity.js');
const queries=[
'一般社會團體協會的會員在會員大會前死亡，他生前已書面委託另一位會員出席，這張委託書還能拿來投票嗎？',
'我們協會有個阿伯大會還沒開人就走了，之前有簽給會員代他投那張，當天還能算一票嗎？',
'更正，不是臨時來不了，是協會的會員在會員大會前已過世，委託書還算嗎？',
'我們一般協會，會員在會員大會前過世，之前有給另一個會員委託書；能不能算出席？他兒子不是會員，可以接投票權嗎？'
];
test('real death before association assembly invalidates prior proxy across phrasing',()=>{
 for(const q of queries){const a=answer(q);assert.match(a.summary,/不能.*出會/);assert.match(a.summary,/家屬也不能繼承/);assert(a.refs.some(x=>x.title==='人民團體法第42條'));}
});
test('keeps an eligible proxy in the contrasting living-only case',()=>{
 assert.match(answer('我們是一般協會，會員還在世，只是去外縣市不能到會員大會，已書面委託另一位在籍會員且對方只代他一人。還能代他投票嗎？').summary,/可以代理出席與表決/);
});
test('uncertain death is not asserted and permits no premature roster change',()=>{
 assert.match(answer('有人聽說我們協會會員可能已經過世、尚未確認。會員大會能先拿舊委託書投票嗎？').summary,/先不要劃掉名冊.*若確認會前死亡/);
});
test('does not capture companies, a denial or another issue',()=>{
 for(const q of [
  '我們協會的團體會員是一家公司，指派的會員代表在會員大會前死亡，舊委託書能投票嗎？',
  '我們一般協會會員不是去世，只是出差不能出席會員大會，有書面委託另一個會員，可代為投票嗎？',
  '我們是一般協會，監事會代理問題想請教。'
 ])assert.equal(answer(q),null,q);
});
test('the guarded route runs before the generic proxy classifier',()=>{
 const s=fs.readFileSync(__dirname+'/index.html','utf8');
 assert(s.indexOf('const individualMemberProxy=')<s.indexOf('const proxyCap='));
});

test('definite individual proxy retains a directly linked family follow-up only',()=>{
 const organic='再補充，已確認我們協會這位個人會員是會前去世，他兒子不是會員；這張舊委託能不能改成兒子代他投，他能不能接原來的一票？';
 assert(follow(organic));assert.match(answer(queries[0]+'；'+organic).summary,/家屬也不能繼承/);
 assert(!follow('換題，那張舊委託還能用嗎？家屬也來了。'));
 assert(!follow('再問，那張舊委託是同一位還在世的會員，他兒子要幫忙。'));
});
