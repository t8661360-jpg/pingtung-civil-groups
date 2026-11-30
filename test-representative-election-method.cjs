'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./representative-election-method');
const qs=["協會今年不改選理事，只要選分區會員代表；章程寫可郵寄，理事會就能決定嗎，選完要報哪些資料？","我們協會分區選會員代表，想把票寄回來就算，不到場可以嗎？","更正，不是由會員代表選理事，是協會要選各區會員代表；章程本來寫郵寄，現在可以照用嗎？","補充，不是要手機投票，是紙本郵寄。兩地會員比例不同、原先代表有人退會、同一人兼兩個分區會員、還有人說選票寄給親友代填，這樣可以先開票嗎？","換題，普通合作社要用網路選社員代表，非信用合作社，社員正好200，章程沒寫分組與電子投票、有兩名準社員進名冊、候選人要監票、有人要代理、原公告日期要改、場地有老社員不會用手機、電磁紀錄想讓群組下載、報備還沒發。哪些先辦，哪些不能當場決定？","普通合作社有210位社員，章程沒寫，能不能寄出選票選社員代表？","換題，協會理監事通訊選舉，紙本選票要在幾天前寄送？","換題，普通合作社社務會九席來六個，要開會至少幾個人，三票贊成算過嗎？"];
for (const i of [0,1,2]){
 const a=route(qs[i]);
 assert.match(a.title,/分區會員代表不能用郵寄/);
 assert.match(a.summary,/不能採通訊選舉/);
 assert.ok(a.refs.some(r=>r.title.includes('1080067191')));
 assert.match(a.steps.flat().join(' '),/超過300人.*45日.*30日/);
}
const f=route(qs[3],route(qs[2]).repElectionMethodContext);
assert.match(f.title,/不能用郵寄/);
assert.match(f.steps.flat().join(' '),/同一會員資格.*親友代填.*不要直接照這批郵寄票/);
const ordinary=route(qs[4]);
assert.match(ordinary.summary,/不是信用合作社.*200名社員.*未達/);
assert.match(ordinary.steps.flat().join(' '),/準社員.*沒有選舉權.*章程明訂.*主管機關備查.*不得兼任選務.*不得委託/);
assert.match(route(qs[5]).summary,/210名社員，已達/);
for(const q of [...qs.slice(6),'信用合作社社員代表能不能郵寄投票？','護理人員公會分區選會員代表可郵寄嗎？','協會理監事選舉用郵寄，由會員代表還是普通會員投？','換題，紙本寄出幾天後才開票？'])assert.equal(route(q,f.repElectionMethodContext),null,q);
assert.match(fs.readFileSync(__dirname+'/index.html','utf8'),/representative-election-method\.js\?v=20261201-rep-elect-nl/);

const ambiguous='我們是普通消費合作社，有200位正式社員外加3位準社員，章程沒有分組，主管機關點頭就能直接電子投票嗎？';
assert.match(route(ambiguous).summary,/先確認.*選社員代表.*200名社員.*未達「超過200名」/);
const mixedNeg='換題，我們不是合作社，是社會團體的會員大會選會員代表，不是選理監事，可以寄通訊選票嗎？';
assert.match(route(mixedNeg).summary,/分區選出.*不能採通訊選舉.*會員單位推派/);
assert.match(route('更正，我們是一般合作社，不是協會：3位準社員之外還有201位合格社員，章程沒寫分組，主管機關同意就能直接電子投票嗎？').summary,/201名社員，已達/);
assert.equal(route('一般合作社有201位社員，章程沒有分組，年度預算能在社員代表大會用電子投票表決嗎？'),null);
assert.equal(route('普通合作社社員代表大會要改選理監事，可以用電子投票嗎？'),null);
assert.equal(route('普通合作社有200位社員，手機投票可以嗎？'),null);
