const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./cooperative-assessment-current');
const body=a=>[a.summary,...a.steps.flat()].join('\n');
test('standalone repeal is independent of the annual assessment and current statutory appendix',()=>{
 for(const q of ['一般合作社：合作社考核評定表廢止，還要考核嗎？','普通合作社那張舊表被廢掉了，是不是不用考核了？','合作社考核評定表沒文號，怎麼知道哪張表？']){
  const a=route(q);assert.match(body(a),/不是取消.*年度考核/);assert.match(body(a),/現行第9條有法規附表/);assert.match(body(a),/11502868382/);assert.match(body(a),/書面考核.*實地考核/);
 }
});
test('current threshold contrasts and draft-only criteria remain separate',()=>{
 for(const [n,g] of [[0,'丁等'],[59,'丁等'],[60,'丙等'],[70,'乙等'],[79,'乙等'],[80,'甲等'],[85,'甲等'],[90,'優等'],[100,'優等']]){
   const a=route('合作社現行考核'+n+'分是哪一等？重大勞動違規的修正草案可直接降等嗎？');
   assert.match(a.summary,new RegExp(n+' 分是'+g));assert.match(body(a),/草案不是現行規定/);assert.match(body(a),/勞動法定義務仍須遵守/);
 }
});
test('does not replace specialized or unrelated requests',()=>{
 for(const q of ['信用合作社考核85分是哪一等','一般協會的考核評等表怎麼填','合作社選舉異議能不能改評定表','合作社社員退社後股金何時退還'])assert.equal(route(q),null);
 assert.match(route('合作社考核八十五分是什麼等？').summary,/85 分是甲等/);
 assert.match(route('合作社考核的甲等是不是八十分起？').summary,/80 分是甲等/);
 const a=route('一般合作社成立登記未滿一年，年底需要年度考核嗎？');
 assert.match(body(a),/到年度終了仍未滿一年的，不在該條所定年度考核對象內/);
});
