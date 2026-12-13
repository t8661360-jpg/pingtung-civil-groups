const {test}=require('node:test'),a=require('node:assert/strict');
const {priorityAnswer}=require('./closeout-priority-answers.js');
test('普通合作社的原始帳冊、例行報送、正式稽查分開',()=>{
 for(const q of ['合作社帳冊要報縣府嗎','普通合作社的原始帳簿要例行送縣府備查嗎？','合作社收到書面稽查通知要把帳冊繳主管機關嗎？']){
  const r=priorityAnswer(q);a.match(r?.category,/年度報送與帳冊稽查/);
  a.match(r.summary,/社員大會承認後一個月內/);
  a.match(r.steps[0][1],/社員大會開會十日前.*臨時社員大會/);
  a.match(r.steps[1][1],/書面或實地.*保存原件.*社員個資/);
 }
});
test('屏東的一般要點與指定補助公告以及財務欠報分開',()=>{
 for(const q of ['協會沒繳交年度工作報告，還能申請縣府補助嗎','一般協會的年度工作報告沒報，還能申請屏東縣政府補助嗎？']){
  const r=priorityAnswer(q);a.match(r?.category,/年度工作報告欠報/);
  a.match(r.summary,/財務資料未依規定陳報.*不代表保證受理或核准/);
  a.match(r.steps[1][1],/年度.*受理單位.*審查規範.*補正期限/);
  a.ok(r.refs.some(x=>x.source.startsWith('https://ptc.familyedu.moe.gov.tw/')));
 }
});
test('信用社、協會帳冊、帳冊保管、財務欠報、外縣補助及混題不套用',()=>{
 for(const q of ['信用合作社的帳冊要送縣府嗎','協會帳冊要報縣府嗎','合作社帳冊要保管多久才能銷毀？','高雄協會沒送年度工作報告還能申請縣府補助嗎？','合作社帳冊要報縣府嗎？另外問合作社怎麼解散。']){
  a.doesNotMatch(priorityAnswer(q)?.category||'',/年度工作報告欠報|年度報送與帳冊稽查/,q);
 }
});

test('相近高風險反例按自己的規則回答',()=>{
 const cr=priorityAnswer('信用合作社的帳冊要送縣府嗎');
 a.match(cr?.category,/金融監理報送/);
 a.doesNotMatch(cr.summary,/一個月/);
 const r=priorityAnswer('我們協會財務沒報又沒交年度工作報告，還能申請縣府補助嗎？');
 a.match(r?.summary,/財務資料確實未依規定陳報.*第5點第3款第4目.*不予補助/);
});
