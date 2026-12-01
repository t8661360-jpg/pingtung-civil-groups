const a=require('node:assert/strict'),{route:r}=require('./plain-spoken-winding-up'); const q=["這個協會明年不想做了，最後一台冷氣能不能乾脆送給理事？不行的話給隔壁協會，有人又說應送公所，到底怎辦？","我們協會收攤以後，剩下的器材可以給會員嗎？章程沒寫的話，給另一個團體還是給鄉公所？","協會準備散了，會員捐的幾把椅子還堆在教室，有人說可以帶回家，也有人說要清算再給公益團體。我們只是縣府立案，該從哪一步做？","我們已辦法院法人登記，公益社團法人要收攤了，器材能分給社員、還是給營利公司？","前面說錯，不是一般協會，是商業同業公會。要關掉的時候，庫存跟剩餘的款可以照股分給同業嗎？","一般協會只是暫停辦活動不解散，器材想送給會員，這樣可以嗎？","合作社解散，80%出席，全體社員中60%同意；有過嗎？","我們協會已經依法解散，現有 45 人出席、同意 29 人，補助設備、墊款怎麼處理？","我們名下只有一家公司的商業同業公會會員停業三個月，想退公司繳的會費，這是公會解散嗎？"];
for(const i of [0,1,2,3]){const x=r(q[i]);a.ok(x,q[i]);a.match(x.summary,/不要把器材先分給/);a.equal(x.choices.length,2);}
const s=r(q[0]);a.match(r(s.choices[1].question).summary,/暫停活動不等於解散/);a.equal(r(s.choices[1].question).steps.length,1);
a.match(r(s.choices[0].question).steps.flat().join(' '),/清償/);
a.match(r(q[2]).steps.flat().join(' '),/不能由會員或理監事自行領走/);a.doesNotMatch(r(q[2]).steps.flat().join(' '),/已辦法院法人登記的協會/);
a.match(r(q[3]).steps.flat().join(' '),/不得把賸餘給會員個人或營利團體/);
{const x=r(q[4]);a.match(x.category,/商業同業/);a.match(x.steps.flat().join(' '),/重行組織/);a.ok(x.refs.some(z=>z.source.includes('D0050100&flno=39')));}
a.match(r(q[5]).summary,/暫停活動不等於解散/);
for(const i of [6,7,8])a.equal(r(q[i]),null,q[i]);
console.log('Spoken winding-up, choices, and event and organization controls passed');
