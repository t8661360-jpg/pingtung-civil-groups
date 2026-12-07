const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-dues-warning-stage.js');
const oral='公會一家會員公司已經九個月沒繳錢，我們商業同業公會有先勸、也下過正式警告，還是不補。這樣現在能把權利停掉嗎？';
test('plain Taiwanese dues language reads the stage without mistaking other debts',()=>{
 const r=route(oral);
 assert.match(r.summary,/可依第64條辦理停權/);
 assert.match(r.summary,/不得參加會議或投票/);
 assert.match(r.summary,/現任理事、監事應解職/);
 const minus=oral.replace('也下過正式警告','從未正式警告');
 assert.match(route(minus).summary,/不能依第64條直接停權/);
 assert.equal(route(oral.replace('沒繳錢','沒繳租金')),null);
 assert.equal(route(oral.replace('商業同業公會','一般協會')),null);
 assert.equal(route(oral.replace('九個月','八個月')),null);
});
test('already-lawful suspension does not route to proxy attendance',()=>{
 const q='商業同業公會公司會員欠費九個月，已勸告與正式警告仍未履行。如果已依法停權，這家指派的代表還能出席、投票，已當選的理事能留任嗎？';
 const r=route(q);
 assert.match(r.summary,/代表不能出席會議或投票/);
 assert.match(r.summary,/不能留任/);
 assert.ok(r.refs.some(x=>x.title.includes('第25條')));
 assert.doesNotMatch(route(q.replace('如果已依法停權','還沒停權'))?.title||'',/^已依法停權/);
});
test('unknown prior warning is not described as definitely absent',()=>{
 const q='縣商業會直接入會公司已欠會費九個月，可以停權嗎？我不確定以前到底有沒有警告。';
 assert.match(route(q)?.summary,/還要確認是否曾依法警告/);
});
