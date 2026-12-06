const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-election-result-objection');
const example='一般協會理事選舉我當天有到場，結果宣布後第六天發現開票程序違反章程，可以書面異議嗎？';
test('broad result objection keeps six-day rule even after candidate-qualification negation',()=>{
 for(const q of [example,'不是對候選資格有意見，我人有到選舉現場，是開票時違反章程。宣布結果到現在六天，這是一般協會，我要寫給誰？']){
  const a=route(q);assert.match(a.summary,/第 6 天.*仍在通常.*15 日.*協會/);assert.match(a.steps[1][1],/15 日內查明.*書面.*法院/);
 }
});
test('late and absence have distinct outcomes and new subjects reset',()=>{
 const a=route(example.replace('第六天','第十六天'));assert.match(a.summary,/第 16 天.*通常已超過.*末日/);
 const b=route('更正，前一場我當天其實沒有出席，還能書面異議嗎？',a.context);assert.match(b.summary,/沒有出席.*不能直接套用/);
 assert.equal(route('換題，一般合作社選舉會後第二天要異議。',b.context),null);
});
test('combined but clearly named sessions distinguish recipients and postal mark',()=>{
 const a=route(example+'另一場普通合作社我沒出席，會後第二天郵寄書面異議，算郵戳嗎？');assert.match(a.steps[2][1],/會議後 3 日內.*主管機關.*郵戳/);
 assert.equal(route('一般協會有違章或沒開會員大會，如何提一般決議異議？'),null);
 assert.equal(route('我是商業同業公會會員，有出席理事選舉，結果六天了能提異議嗎？'),null);
 assert.equal(route('一般協會理事選舉我當天有到場，結果六天了，決算怎麼報？也問異議。'),null);
});
