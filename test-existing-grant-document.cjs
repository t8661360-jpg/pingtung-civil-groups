const test=require('node:test');
const assert=require('node:assert/strict');
const {existingGrantDocument:f}=require('./record-access-triage.js');
for(const q of [
 '我不是協會會員，只想向屏東縣政府索取縣府已留存的補助核定公文。怎麼申請、多久答覆？',
 '跟縣府拿早就存著的補助核准書，電話住址能不能打碼？找誰拿、多久回我？',
 '更正，不是要申請補助也不是要入會，我只問縣府手上有的已核定補助公文，怎麼拿？'
])test(q,()=>{const a=f(q),b=JSON.stringify(a);assert.match(a.summary,/向持有/);assert.match(b,/受理後15日.*最多再延15日/);assert.match(b,/可分離.*私人電話/);assert.match(f('那如果他們只願提供一部分，須不須用書面說明？',a.govRecordsContext).summary,/書面記明理由/);});
test('separate private and public records',()=>assert.match(f('我是會員，一件想跟我們協會看會員大會紀錄，另一件想跟縣府拿已存在的補助核定公文、遮掉私人電話。').summary,/向協會查.*向縣府申請/));
test('unknown holder',()=>assert.match(f('我想看那份補助核定公文，但不確定是縣府還是協會手上有。').title,/先確認/));
test('boundaries',()=>{for(const q of ['想跟縣府申請今年活動補助，社團要附哪些文件？','我是現任協會會員，要跟協會查閱會員大會紀錄，不找縣府。','我要向縣府申請更正補助公告的地址寫錯了','不是向縣府拿補助核定公文，是要問協會。'])assert.equal(f(q),null);});
test('holder choices carry the requested document and preserve routes',()=>{const q='我想看去年的補助核定公文，但不確定是縣府還是協會手上有。';const a=f(q);assert.equal(a.choices.length,2);assert.ok(a.choices.every(x=>x.question.startsWith(q)));assert.match(f(a.choices[0].question).title,/向持有機關/);assert.match(f(a.choices[1].question).title,/協會持有副本/);});
