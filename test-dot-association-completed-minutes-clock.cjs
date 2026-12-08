const test=require('node:test');const assert=require('node:assert/strict');
const f=require('./association-ordinary-annual-accounts.js').completedAssemblyMinutesAndAccounts;
test('mentions approved annual accounts as context but asks when to send actual closed minutes',()=>{
 for(const q of ['一般社會團體已開完會員大會並通過去年決算，會議紀錄要從何時起多久報主管機關？','我們就是一般協會啦，去年帳會員都點頭了，大會散了，會議紀錄幾天內送縣府？','一般協會，會議紀錄幾天內報備？去年帳會員都點頭了，大會昨天閉會。'])assert.match(f(q)?.summary??'',/實際閉會後30日/);
});
test('already held but unvoted: record separately; do not file as approved',()=>{
 let x=f('一般協會大會昨天散會，財報還沒表決。紀錄幾天內送？財報可不可以說大會通過一起送？');assert.match(x?.summary??'',/30日/);assert.match(JSON.stringify(x.steps),/不能把未表決或未通過/);
});
test('leave other bodies, recess, and other topics to existing routes',()=>{
 for(const q of ['合作社社員大會已閉會、決算已通過，紀錄幾天內送？','一般協會理事會開完，決算已通過，紀錄幾天內送？','一般協會大會休會，決算未通過，紀錄幾天內報備？','一般協會已開完大會通過年度決算，決算幾天內送？','我們這個團體大會散了，決算已通過，紀錄幾天內報備？'])assert.equal(f(q),null);
});
