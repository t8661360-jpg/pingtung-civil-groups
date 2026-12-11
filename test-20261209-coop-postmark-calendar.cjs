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
test('slash date, oral postmark, and change preserves separately timed rejection',()=>{
 const x=r('一般合作社12/14同時開票跟公告理事當選。我沒到，12/17郵戳的書面結果異議次日才到主管機關會不會太晚？另外乙當選人12/16收到通知，不想當時多久要用書面回覆，逾期不回是不是視為接受？');
 a.match(x?.summary??'',/第 3 日，在 3 日內.*12月16日.*七日內書面答覆.*視為接受/);
 const y=r('只更正第一件郵戳改成12/18，主管機關一樣12/18收到；我還是沒出席12/14的選舉。乙收到當選通知和不想當都不變。請把兩件各自講清楚。',x.cooperativeElectionPostmarkContext);
 a.match(y?.summary??'',/第 4 日，超過 3 日.*12月16日.*七日內書面答覆/);
 a.equal(r('另起一題，合作社我是有出席的選舉人，對主席當場宣布的結果沒有當場說，還能用沒出席的人三天書面異議嗎？',y.cooperativeElectionPostmarkContext),null);
 const b=r('我沒去投票，合作社十四號選完，我把對開票結果有意見的那張紙寄給主管機關，十二月十七郵局蓋章，十八才到，會不會超過時間？');
 a.match(b?.summary??'',/已知郵戳是 12月17日.*只補這場選舉實際開會日期/);
 a.equal(b.choices,undefined);
 a.equal(r('一般合作社12/14現場選理事，我有出席，郵戳是12/17，選舉結果異議逾期嗎？'),null);
});
