const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./election-incident-clock');
const third='我是一般合作社社員且有選舉資格，沒出席社員大會，對選舉結果有異議。會後第3天郵戳寄書面到主管機關，機關第5天才收，這算逾期嗎？';
test('未出席合作社現場選舉：第三日郵戳不以第五日實收判逾期；第四日須核順延',()=>{
 const first=r(third);
 a.match(first.summary,/郵戳確為會後第三日，就在三日內.*不能只因.*第五日才收到.*逾期/);
 a.match(r('合作社那場改選我可以投但沒去。我在散會第三天就去郵局寄異議給管這個社的機關，到第五天才送到。算郵戳還是他收到？').summary,/第三日.*就在三日內/);
 const contrast=r('不是普通協會，是合作社。主管機關收件第五天，但郵戳是開完會後第三日。我有選舉資格、沒到場，期限算不算過？');
 a.match(contrast.summary,/第三日.*就在三日內/);
 const follow='同一合作社、同一名合格但沒出席的社員，會後第三天郵戳寄主管機關，實收第五天。算不算逾期、我還要不要抄寄給合作社才有效、這樣會不會自動撤掉結果？';
 a.match(JSON.stringify(r(follow,contrast.ballotIssueContext)),/不以另寄合作社為要件.*不會自動撤銷/);
 a.equal(r(follow),null);
 a.match(r('同樣是合作社、有選舉資格但沒出席，書面寄正確主管機關，唯一改變是郵戳是會後第四天且第三天沒有假日，也不是天然災害。還在三天內嗎？').summary,/沒有因休假或其他事由順延.*第四日.*已逾期/);
 const present=r('合作社選舉結果有異議。我有出席，但沒在當場向主席提，如果會後第三天郵戳寄書面給主管機關可以嗎？');
 a.match(present.summary,/你有出席.*當場/);a.doesNotMatch(present.summary,/就在三日內/);
 a.equal(r(third.replace('一般合作社','信用合作社')),null);
});
