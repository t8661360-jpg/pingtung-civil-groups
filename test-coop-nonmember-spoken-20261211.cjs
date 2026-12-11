const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./coop-nonmember-business');
test('自行發展白話營業額、分母與盈餘分開',()=>{
 const a1=route('普通合作社今年營業額一千萬元，為了自己發展想做給非社員使用的業務占三百二十萬元，沒有政府委託。金額有超過嗎？可以用去年營業額當分母嗎？');
 a.match(a1.summary,/3,000,000 元.*3,200,000 元，超過/);
 a.match(a1.steps[0][1],/當年營業額.*不看.*前一年/);
 const x=route('不是政府、公益團體委辦，是普通合作社自己發展要服務非社員。當年營業額一千萬，非社員三百萬元；法定上限多少、業務範圍照章程嗎、收益要扣哪些、能不能社員分紅？');
 a.match(x.summary,/30%.*沒有超過/);a.match(x.steps[0][1],/章程/);a.match(x.steps[1][1],/扣|減成本/);a.match(x.steps[1][1],/不能分給社員/);
});
test('委託比例未超不等於可在許可前營業，公積九千元上限',()=>{
 const q='普通合作社的章程有服務業務，公益團體委託代辦服務未取得主管機關許可，非社員營業額四百八十萬、全部一千萬。48%可否直接做、扣成本跟按比率分攤管銷後有九萬收益想提一萬公積可不可以？';
 const x=route(q);a.match(x.summary,/尚未取得許可.*不能先做.*4,800,000 元，沒有超過/);
 a.match(x.steps[1][1],/最多 9,000 元.*81,000 元.*10,000 元超過/);
 a.match(route(q.replace('未取得','已取得')).summary,/已取得許可.*4,800,000 元，沒有超過/);
});
test('仍缺委託條件提示有意義的索引，排除其他主體',()=>{
 const x=route('普通合作社今年營業額一千萬，非社員營業額三百二十萬，不確定有沒有正式委託，可以開辦或分收益嗎？');
 a.equal(x.choices.length,2);a.match(route(x.choices[0].question).summary,/3,200,000 元，沒有超過/);
 a.match(route(x.choices[1].question).summary,/3,200,000 元，超過/);
 a.equal(route('信用合作社今年一千萬，沒入社的人如果辦業務會如何？'),null);
 a.equal(route('普通合作社只問社員交易額，不是非社員服務，依法提撥後照什麼分配？'),null);
});
