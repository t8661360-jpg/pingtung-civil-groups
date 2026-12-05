'use strict';
const assert=require('node:assert/strict'),{routineNoticeNotIncident:r,route}=require('./meeting-data-incident');
const cases=['一般協會開例行會員大會，只問通知要提前多少天。沒有寄錯個資，也沒有把名冊寄出去。','我們普通協會只是想問大會幾天前要通知會員啦。名冊沒寄錯，也沒有外流。','我們一般協會沒把名冊寄給外人，這不是個資事故。正常的會員大會通知要多久前給會員？'];
for(const q of cases){
 const v=r(q);assert.match(v.summary,/開會15日前/);assert.equal(route(q).title,v.title);assert.ok(v.refs.some(x=>JSON.stringify(x).includes('flno=10')));
}
for(const q of ['一般協會會員大會通知要幾天前，名冊沒寄出去，但是後來確實誤寄給外部員工。','一般協會會員大會通知要幾天前，名冊沒寄錯，但會員的住址外洩要通報嗎？','一般協會臨時監事會緊急通知要幾天前，沒有寄錯個資。','普通合作社員工沒有寄錯個資，社員大會幾天前通知？','一般協會會員大會通知要幾天前，名冊還沒寄出去但我打算公開名冊。','一般協會，沒有寄錯個資，只想問何時通報外流。'])assert.equal(r(q),null,q);
for(const q of ['一般協會會員大會通知要幾天前，沒有名冊外流其實收據確實誤寄給外人。','一般協會會員大會通知要幾天前，不是個資事故只是誤寄含住址的表單。','一般協會會員大會通知要幾天前，沒有外洩只是發到公開群組了。']) {
 assert.equal(r(q),null,q);
 assert.notEqual(route(q)?.questionState.focus,'routine-assembly-no-data-incident',q);
}
const trueEvent='一般協會會員大會把電話名冊誤寄給外部，通知當事人要怎麼做？';
assert.notEqual(route(trueEvent)?.questionState.focus,'routine-assembly-no-data-incident');
