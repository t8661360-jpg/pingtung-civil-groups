const test=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./cooperative-election-postmark');
const q=(date,tail)=>'一般合作社'+date+'現場選理事，我有投票權但沒出席。'+tail;
test('兩個曆日用會後天數；送達日無關，年界可算',()=>{
 const x=r(q('2026年12月21日','郵戳是12月24日，12月28日才收到，會不會逾期？'));
 a.match(x.summary,/12月24日 郵戳.*第 3 日，在 3 日內/);
 a.match(r('只更正郵戳，不是12月24日，是12月28日，其他不變，逾期嗎？',x.cooperativeElectionPostmarkContext).summary,/第 7 日，超過 3 日/);
 a.match(r(q('12月30日','郵戳是1月2日，1月5日才收到，異議逾期嗎？')).summary,/第 3 日，在 3 日內/);
 a.match(r('普通合作社十二月二十一號選理事，我能投但那天沒去會場。郵局章是十二月二十四號，二十八號才寄到主管機關，有沒有太晚？').summary,/第 3 日/);
});
test('未知或不可能郵戳不猜，不把其他社員電話送出或混用協會',()=>{
 const missing=r(q('12月21日','12月28日才到，郵戳不知道，異議逾期嗎？'));
 a.match(missing.summary,/只補信封/);a.equal(missing.choices.length,2);
 const bad=r(q('2月27日','郵戳是2月30日，異議逾期嗎？'));a.match(bad.summary,/只補信封/);
 const x=r(q('12月21日','郵戳是12月24日，異議逾期嗎？能在公開群組貼其他社員的私人電話嗎？'));
 a.match(x.summary,/第 3 日/);a.match(x.steps.at(-1)[1],/不要.*私人電話/);
 a.equal(r(q('12月21日','郵戳是12月24日，異議逾期嗎？').replace('一般合作社','信用合作社')),null);
});
test('先說收件不是郵戳，保留會期供下一步更正',()=>{
 const x=r('不是看12月28日機關收件。普通合作社實體理事選舉12月21日開會，我有資格未到，書面異議郵戳是12月24日，請問這是哪一天、會不會遲？');
 a.match(x.summary,/第 3 日/);
 a.match(r('只更正郵戳，不是12月24日，是12月28日，12月21日開會和我沒到都不變，這樣逾期嗎？',x.cooperativeElectionPostmarkContext).summary,/第 7 日/);
});
test('有曆日的23日郵戳不當作會後23天；無年跨二月不猜',()=>{
 a.match(r(q('12月20日','郵戳23日，12月28日收件，異議逾期嗎？')).summary,/請只補信封/);
 a.match(r(q('2月28日','3月3日郵戳，異議逾期嗎？')).summary,/日期與年份/);
});
