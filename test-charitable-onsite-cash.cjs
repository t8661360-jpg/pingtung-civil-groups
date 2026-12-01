const assert=require('node:assert/strict');
const route=require('./charitable-fundraising-closeout');
const q='我們社區發展協會辦現場募款，不是一般贊助，兩萬現金怎麼開收據、可先拿給志工買餐、閉幕還有錢怎麼做？';
const a=route(q), all=x=>[x.summary,...x.steps.flat()].join(' ');
assert.match(a.summary,/不要先把現場募得的現金交給志工買餐/);
assert.match(all(a),/兩萬元現金是收入.*勸募許可文號.*捐贈人.*金額.*日期.*一萬元以上.*用支票或.*匯款.*翌日起三十日.*完竣後三十日.*三個月內.*同意/);
assert.equal(a.choices.length,2);
const [yes,no]=a.choices.map(x=>route(x.question,a.fundCloseoutContext));
assert.match(yes.summary,/核准用途/);
assert.match(no.summary,/停.*保留款項.*未經許可.*返還/);
assert.equal(yes.choices,undefined);
assert.equal(no.choices,undefined);
assert.match(all(route('那閉幕只剩四千元，餐費先墊好嗎？',yes.fundCloseoutContext)),/低於一萬元也不表示可以越過核准用途/);
assert.match(route('不是企業贊助，我們協會現場公開募款，志工可先拿箱子裡的現金買麵嗎？').summary,/不要先/);
for(const v of ['換個問題，公益協會有幾個？','我們自己聘志工買餐，費用用原本的補助，不是勸募'])assert.equal(route(v,a.fundCloseoutContext),null);

const passive=route('不是現場募款，是企業主動捐贈兩萬，怎麼開收據？');
assert.match(passive.summary,/沒有對外邀捐.*主動捐款.*不.*填許可文號/);
assert.equal(passive.choices,undefined);
