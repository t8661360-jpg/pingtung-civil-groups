const {route}=require('./property-security-triage.js');
const test=require('node:test'),assert=require('node:assert/strict');
test('oral self-owned hall and total institutional membership',()=>{
 const a=route('另問台灣普通協會，不是法人也不是公會。這次要賣自有會館，全會60人，35人到場，24票同意。請分別算開會與出售門檻。');
 assert.ok(a.propertySecurityContext.exactPropertyVote);assert.match(a.summary,/至少31人出席.*至少要24票.*均達/);
 const b=route('商業同業公會要賣自有會館，全體會員代表60人，35人到場，24票同意。請算成會及出售門檻。');
 assert.ok(b.propertySecurityContext.exactPropertyVote);assert.match(b.summary,/至少40人出席.*未通過/);
});
test('bounded by real title and supported denominators',()=>{
 const shared='這次要賣自有會館，全會60人，35人到場，24票同意。請算門檻。';
 for(const prefix of ['我們是法院已登記的社團法人協會。','我們一般協會，還不確定有沒有法院法人登記。','這是普通合作社。','一般協會但會館是理事長私人名下。']){
  const a=route(prefix+shared);assert.notEqual(a?.propertySecurityContext?.exactPropertyVote,true,prefix);
 }
 const a=route('普通協會這次要賣自有會館，全會60人，應到35人，24票同意，但實際出席未知。請算門檻。');assert.notEqual(a?.propertySecurityContext?.exactPropertyVote,true);
 const b=route('普通協會不是要賣自有會館，只是短借他人的場地，不是處分不動產。要不要大會表決？');assert.notEqual(b?.propertySecurityContext?.exactPropertyVote,true);
 const c=route('換新題：一般協會只短借別人的場地開活動，不賣房，不設定他項權利。是否直接套出售門檻？');assert.equal(c?.title,'短期借用場地，不是出售團體財產');
});
