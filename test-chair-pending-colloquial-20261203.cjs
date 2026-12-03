const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-chair-resignation-deadlock');
test('colloquial spoken intention and unapproved resignation do not create a vacancy',()=>{
 for(const q of ['協會理事長說不做了，還沒寫辭職書也還沒准辭。現在要直接補選新的理事長嗎？','我們是縣府立案的協會，不是社團法人；有一名理事長只說不做了，理事會還沒同意。誰可以叫開會、能不能直接補選、還是先留下書面？','我們只有縣府立案，是一般協會。會長只是口頭說不幹，沒交辭呈也沒有理事會決議。可以直接補選換人嗎？']){
  const r=route(q);a.equal(r.explicitPendingChair,true,q);a.match(r.summary,/不能直接以出缺辦補選/);a.match(JSON.stringify(r.steps),/書面辭職.*理事會決議准辭/);
 }
});
test('approved resignation, different offices and independently specified petition are not taken by early guard',()=>{
 const q='一般協會理事長已經准辭，補選的一個月從哪時開始？';
 a.match(route(q)?.summary,/期限從准辭決議日算/);a.equal(route(q).explicitPendingChair,false);
 for(const raw of ['更正，不是理事長，只有一名沒有當召集人的監事已准辭，候補有一位可否遞補？名冊何時報？','縣府立案協會理事長口頭說不做還沒准辭，收到理事過半書面連署後15天不開會怎麼辦？','普通合作社主席還沒交辭呈要直接補選嗎？'])
   a.notEqual(route(raw)?.explicitPendingChair,true,raw);
});
