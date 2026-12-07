const {test}=require('node:test');
const a=require('node:assert/strict');
const route=require('./association-charter-tally-order.js');
test('法院登記的完成事實和否定僅立案分開，使用更正後票數',()=>{
 const questions=[
  '我們協會已去法院登記成法人。人有六十個，現場來四十五個，改章程有三十三個點頭，這樣這關有過無？',
  '改個講法，修章只有33票贊成、來45人、總共60。不是只向縣府立案，法院的社團法人登記早就完成。這票夠不夠？',
  '這間社團法人修章總共60位，45人出席，33票同意，不是僅向縣府立案，是法院的法人登記已完成。這樣通過嗎？'
 ];
 for(const q of questions) a.match(route(q)?.summary??'',/至少 34 票同意；33 票未達/,q);
 const changed=route('換題只改一件事：同樣完成法院登記的協會修章，全體60位、出席45位，贊成從33票更正為34票。這樣票數有過嗎？');
 a.match(changed?.summary??'',/至少 34 票同意；34 票達/);
 const pending=route('縣府已核准立案，法院只受理申請，還在審。一般協會修章，全體60位、出席45位，33票同意。');
 a.match(pending?.summary??'',/僅主管機關立案.*至少 30 票/);
 const uncertain=route('一般協會修章，全體60位、出席45位，33票同意，法院法人登記狀態尚未確認。');
 a.equal(uncertain?.choices?.length,3);
 const rep=route('社團法人已向法院登記，會員代表大會修章，全體60位、出席45位，33票同意。');
 a.match(rep?.summary??'',/採會員代表制.*先向原主管機關/);
 a.equal(route('普通合作社修章，全體60位、出席45位，33票同意。'),null);
});
