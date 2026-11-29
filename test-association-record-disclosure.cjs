const assert = require('node:assert/strict');
const {route}=require('./association-record-disclosure');
const show=a=>[a.summary,...a.steps.flat()].join(' ');
const questions=[
['我們協會收會員手機和住址是為了寄開會通知，現在有人想把整份名冊放在不用登入的網頁，還想給贊助商打電話賣東西，可以直接做嗎？', /不可僅依原用途交商家推銷/],
['我是一般會員，想確認會員大會有沒有過半，理事長要把簽到簿、大家的電話、委託書、選票拍照貼公開臉書。', /應出席、實際出席和符合規定的委託人數.*包封保管/],
['企業要協會交出聯絡資料發廣告。協會只為寄通知收集；先讓我更正地址，再處理如何拒絕推銷。', /行銷方就應停止.*持有資料的協會請求更正/],
['會員說要公開協會改選：住址手機的名冊、委託書、簽到簿、每個人的選票、大會錄影都放網路；志工拿回家處理，另讓商家匯出會員手機。我想更正地址，縣府叫我們送備查。', /改選備查.*包封保管.*拍攝不等於同意公開.*不直接.*志工只接觸.*請求更正/]
];
for(const [q,want] of questions){const a=route(q);assert.ok(a,q);assert.match(show(a),want);}
const corrected='更正，不是要放在網站，也不打算給商家，單純是依法送主管機關備查；但是檔案還有會員手機和住址，要全部送嗎？';
assert.equal(route(corrected),null);
const follow=route(corrected,true);assert.equal(follow.choices.length,3);assert.doesNotMatch(show(follow),/停止行銷|行銷方|選票分開/);
for(const [i,c] of follow.choices.entries()){const select=route(c.question);assert.ok(!select.choices);if(i===2) assert.ok(select.refs.some(r=>r.source.includes('D0050091&flno=10')));assert.match(show(select),[/閉會後 30 日內報/,/先分會議紀錄、選舉結果/,/成立大會後 30 日內/][i]);}
for(const q of ['換個題目，合作社想辦社員大會。','協會跟贊助商有廣告對價，開哪種收據？','協會補助核銷的受助者名冊報送如何處理？','協會有會員過世了，要修正名冊跟考慮會員能否繼承。','協會一般會員可以去會內查閱紀錄嗎？']) assert.equal(route(q,true),null,q);
