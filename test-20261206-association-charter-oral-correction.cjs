const test=require('node:test'),assert=require('node:assert/strict'),r=require('./association-charter-tally-order');
test('已知100人而49人到先判不成會，即使全數同意也不能修章',()=>{
 const qs=['一般協會會員一百名，四十九名合法出席，四十九票同意修章。組織只有立案沒有法院登記，今天成立大會議決嗎？','我們縣府立案的協會，不是法院法人。會員總共一百個，只來四十九個人，這些人都投好，改章程算過沒？','換題，一般協會，不是合作社，100名會員，49人到，49位都同意修章。是不是票夠但仍不能開會？'];
 for(const q of qs){const a=r(q);assert.match(a.summary,/全體 100 人，至少 51 人出席；實到 49 人，未達成會門檻/);assert.doesNotMatch(a.summary,/至少 33 票|49 票未達/);}
});
test('口語更正出席與同意票，再只更正法院身分，保留該場數字',()=>{
 const a=r('一般協會會員100人，49人到，49票同意修章，只有縣府立案。');
 const b=r('更正，團體還是只有立案、總數100不變，出席現在為51人，同意34票。這次依普通會員大會門檻有過嗎？',a.associationCharterTallyContext);
 assert.match(b.summary,/51 人出席至少 34 票同意；34 票達/);
 const c=r('再更正同一組數字，剛查到有完成法院法人登記，仍是全體會員現場大會。還差幾票？',b.associationCharterTallyContext);
 assert.match(c.summary,/法院法人.*39 票.*還差 5 票/);
 const d=r('更正同一個協會是法院已登記法人，不是只立案，其他人數照舊。還能不能成會、至少幾票、差幾票、能否用會後簽名補成同一場的票、沒通過可不可以報送新章程？',b.associationCharterTallyContext);
 assert.match(d.summary,/39 票.*不可把會後簽名加回本次會議票數/);
});
test('確認登記身分才換法源，不抹去已提供的數字與紀錄',()=>{
 const a=r('另一同類案，只知道一般協會100人、51人到、34票同意章程變更，但法院登記狀態未知。哪些能確定？');
 assert.match(a.summary,/全體 100 人.*至少 34 票；法院登記.*39 票/);
 assert.match(r(a.choices[1].question).summary,/還差 5 票/);
 const b=r('新案法院法人協會100人有51人到，34票同意修章，另外問它本次會員大會紀錄要多久內報主管機關？先講有無過及送哪個紀錄，請別把未過寫成已過。');
 assert.match(b.summary,/全體 100 人.*法院法人.*39 票.*還差 5 票/);
 assert.match(b.steps.flat().join(' '),/閉會後30日.*未通過不得當成已通過/);
 assert.equal(r('換題，普通合作社社員100人有51人到，34票同意改章程，能過嗎？',b.associationCharterTallyContext),null);
});
