const {test}=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-contact-and-records');
const q='普通協會會員要查電話但沒說是自己的還是全名冊，另上次會員大會散會了，紀錄幾天內要報、從哪天算？';
test('ambiguous actor only asks the missing choice and retains closed meeting record',()=>{
 const a=route(q);assert.match(a.summary,/30 日內報團體主管機關/);assert.doesNotMatch(a.summary,/受理後 15 日/);
 assert.deepEqual(a.choices.map(x=>x.label),['查我本人的資料','查協會的會員名冊']);
 const b=route(a.choices[0].question,a.ownContactAndRecordsContext);
 assert.match(b.summary,/受理後 15 日內/);assert.match(b.summary,/30 日內報團體主管機關/);assert.equal(b.choices,undefined);
 const c=route(a.choices[1].question,a.ownContactAndRecordsContext);
 assert.match(c.summary,/依法供會員閱覽.*不等於有權拿走/);assert.match(c.summary,/30 日內報團體主管機關/);assert.doesNotMatch(c.summary,/受理後 15 日/);
 assert.equal(route(a.choices[0].question),null);
});
test('only correct disputed contact actor; keep known record and refuse unauthorized disclosure',()=>{
 const a=route('普通協會想查本人的電話，上次會員大會已閉會，紀錄何時報？');
 const b=route('更正：不是想看自己的，是問可以把全體成員的手機公布在社群嗎？已閉會的大會紀錄期限不變。',a.ownContactAndRecordsContext);
 assert.match(b.summary,/不要把全體成員的聯絡資料直接公開/);assert.match(b.summary,/30 日內報團體主管機關/);assert.doesNotMatch(b.summary,/受理後 15 日/);
});
test('negating another member is not a negation of the stated own request',()=>{
 const a=route('普通協會會員不是要看其他會員的電話，是要查本人的手機，並問上次會員大會已閉會的紀錄幾天內報主管機關。');
 assert.match(a.summary,/受理後 15 日/);assert.match(a.summary,/30 日內報團體主管機關/);
});
test('new subject uses no unresolved contact state or altered service scope',()=>{
 const a=route(q);
 assert.equal(route('換題：普通合作社社員開會通知多久？',a.ownContactAndRecordsContext),null);
 assert.equal(route('普通協會會員想向縣府依政府資訊公開法申請全體會員電話。'),null);
});
