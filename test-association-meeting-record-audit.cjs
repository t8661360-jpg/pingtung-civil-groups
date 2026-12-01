'use strict';
const assert=require('node:assert/strict');
const route=require('./association-meeting-record-audit');
const q=route('協會沒有開會紀錄被縣府抽查會怎樣');
assert.equal(q.meetingAuditContext.kind,'unknown');
assert.equal(q.choices.length,4);
for(const [i,k] of ['unheld','unwritten','missing','unfiled'].entries())assert.equal(route(q.choices[i].question,q.meetingAuditContext).meetingAuditContext.kind,k);
const unheld=route('我們一般協會根本沒開理事會，但縣府抽查要紀錄，先補舊日簽到還是書面說明沒有開？');
assert.match(unheld.summary,/不補簽、不倒填/);
const held=route('更正，有開理事會也有原簽到和議程，只是當時沒把理事會紀錄打出來。能怎麼補、會議日期與補製日期要分開嗎、報給縣府要附什麼？',unheld.meetingAuditContext);
assert.equal(held.meetingAuditContext.kind,'unwritten');
assert.match(held.summary,/實際開會日與補製日期/);
const lost=route('一般協會開過理事會，原紀錄紙本搞丟了，現在縣府抽查怎麼補？');
assert.equal(lost.meetingAuditContext.kind,'missing');
const filed=route('一般協會會員大會有開，原會議紀錄在，只是漏報縣府被催補，要重開嗎？');
assert.match(filed.summary,/只是漏送.*儘速補送原紀錄/);
const pv=route('另案，我們社區發展協會實際沒開監事會，主管機關已限十天補正，幹部叫我補簽，會員擔心個資。是否要偽補、回函該附什麼？');
assert.match(pv.steps.flat().join(' '),/監事會召集人.*不讓理事長直接代開.*不要自行當成已延.*不要把完整名冊貼群組/);
assert.equal(route('換題，工業同業公會的理事會沒留紀錄、需要報哪些機關？',pv.meetingAuditContext),null);

const colloquial=route('更正，有開也有原簽到和議程，只是當時沒把理事會紀錄打出來。能怎麼補、會議日期與補製日期要分開嗎、報給縣府要附什麼？',unheld.meetingAuditContext);
assert.equal(colloquial.meetingAuditContext.kind,'unwritten');

const a=route('會員大會開完多久要把紀錄送縣府，晚交會怎樣');assert.equal(a.meetingAuditContext.kind,'filing');assert.match(a.summary,/從會議結束算.*自動罰款/);
const b=route('我們一般協會會員代表大會上一屆從未開過，縣府來函要紀錄，能否把前年的簽到拿來用、現在誰召集、十五天通知能不能省？');assert.equal(b.meetingAuditContext.kind,'unheld');assert.match(b.steps.flat().join(' '),/理事長召集.*十五日前/);
const c=route('補充，原本說錯了，有開確定有主席簽過的紀錄，只是大會閉會後超過三十天才寄縣府。要不要重新開、催補函是不是罰款、可否附兩種日期？',b.meetingAuditContext);assert.equal(c.meetingAuditContext.kind,'unfiled');assert.equal(c.meetingAuditContext.meeting,'會員大會');
const d=route('再更正找不到正式版，只有會前草案和當天的簽到，能不能當作決議填進去？',c.meetingAuditContext);assert.equal(d.meetingAuditContext.kind,'draft');assert.match(d.summary,/不能當成正式紀錄，也不能證明實際通過/);
assert.equal(route('工業同業公會，會員大會開完多久要把紀錄送縣府，晚交會怎樣'),null);

assert.equal(route('一般協會會員大會不是沒開，原紀錄也還在，只是沒送縣府').meetingAuditContext.kind,'unfiled');
