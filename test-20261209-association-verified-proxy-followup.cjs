const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./association-charter-tally-order.js');
const initial='一般協會只有主管機關立案，正式會員100人到60人，10份代理尚未核對，46票同意修章，主席先休會。';
test('verified proxy correction in same meeting changes the denominator from 60 to 70',()=>{
 const prev=route(initial).associationCharterTallyContext;
 const r=route('更正，這10份都有效、每人各一份，100人名冊及本人60不變。修章仍46票；主席昨天不是休會了，是正式閉會。票數夠嗎、紀錄及章程要不要報？',prev);
 a.match(r?.summary||'',/共 70 人.*47 票.*46 票未達/);
});
test('the same follow-up with unverified proxies does not treat 46 as passed',()=>{
 const r=route('更正，這10份仍要查，100人名冊及本人60不變。修章仍46票，已正式閉會。',route(initial).associationCharterTallyContext);
 a.match(r?.summary||'',/60 人親自出席.*還不能確定修章所需票數/);
});
test('court registration uncertainty does not make verified proxies uncertain',()=>{
 const r=route('另問，協會全體有權100人到60人，10份有效書面委託各給不同會員，46票修章，昨天閉會。不知道法院法人登記狀態。先答有效出席與紀錄，只問我會改結論的事。');
 a.match(r?.summary||'',/共 70 人.*47 票.*53 票/);
});
test('restating previously verified proxy forms cannot count them twice',()=>{
 const q='更正，這10份都有效、每人各一份，100人名冊及本人60不變。修章仍46票；主席昨天不是休會了，是正式閉會。';
 const ctx=route(initial).associationCharterTallyContext;
 const once=route(q,ctx);
 a.match(route(q,once.associationCharterTallyContext)?.summary||'',/60 人親自出席.*共 70 人.*46 票未達/);
});
