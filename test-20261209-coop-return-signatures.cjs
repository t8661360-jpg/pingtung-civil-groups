const {test}=require('node:test'),a=require('node:assert/strict');
const {route}=require('./cooperative-annual-audit-deadlines.js');
test('four days can be timely while a chair signature still fails',()=>{
 const x=route('一般合作社，常年社員大會前4日監事會把報告和原書類送回理事會，可是只有監事會主席簽名。時間夠嗎？只一人簽可以嗎？');
 a.match(x.summary,/4日.*符合.*3日/);a.match(x.summary,/不符全體監事連署/);
 const f=route('更正，確實全體監事都簽了，但改成大會前兩天才把原書類和報告還理事會。合在一起看哪項合規，會前七天的社員通知可用它替代嗎？',x.auditLeadContext);
 a.match(f.summary,/2日.*未達.*3日/);a.match(f.summary,/符合連署/);a.match(f.steps.map(x=>x.join('')).join(''),/通知社員不能用送還理事會代替/);
});
test('an omitted source report, hypothetical question and other organization remain distinct',()=>{
 const x=route('普通合作社社員大會前四日監事會把審核報告送還理事會，但沒有附原書類。這樣可以嗎？');
 a.match(x.summary,/沒有一併送還原書類/);
 const y=route('普通合作社社員大會前4日監事會把審核報告送還理事會。假設只有主席簽名，可以嗎？');
 a.doesNotMatch(y.summary,/只有主席或部分監事簽署/);
 a.equal(route('信用合作社社員大會前4日監事把報告送還理事會，只有主席簽名。'),null);
});
