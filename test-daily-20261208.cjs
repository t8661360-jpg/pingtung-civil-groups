// 每日巡檢 2026-12-08：沒錢了、理監事全部不想做、里辦經費混用、合作社答案領域標示
const assert=require('assert');
const rf=require('./round-fixes.js'), arb=require('./answer-arbiter.js');
const ans=q=>rf.verifiedRoundAnswer(rf.normalizeQuestion(q),{});
const cases=[
 ['協會沒錢了怎麼辦',/沒錢不會自動解散/],
 ['沒錢了',/您是不是要問/],
 ['理監事全部不想做',/理監事全部想辭職/],
 ['里長把里辦公處和協會的經費混在一起用可以嗎',/不能和村（里）辦公處的經費混在一起用/],
 ['里辦公處撥經費給協會要開收據嗎',/是公款，不是政治獻金/],
 ['合作社帳冊要報縣府嗎',/年度書類/],
];
for(const [q,re] of cases){const a=ans(q);assert(a&&re.test(a.title),q+' => '+(a&&a.title));}
for(const q of ['合作社帳冊要報縣府嗎','合作社理事缺額可以補選嗎','合作社的社員大會可以由理事會代替嗎']){
 const a=ans(q);assert(a,q);const v=arb.judge(q,[a]);assert(v.answer===a,'仲裁層退回：'+q);}
console.log('test-daily-20261208 OK');
