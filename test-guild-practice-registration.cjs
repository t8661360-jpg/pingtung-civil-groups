'use strict';
const assert=require('node:assert/strict');
const {guildPractice:f}=require('./guild-practice-registration');
for(const [q,terms] of [
 ['護理師在屏東要執業，沒有加入所在地護理師護士公會，可以上班嗎？',['護理人員法第10條','不得執業','衛生主管機關']],
 ['醫師要在屏東診所執業，先加入所在地公會還是去辦執業登記？公會能拒絕嗎？',['醫師法第9條','衛生主管機關','先入公會，再辦執業登記']],
 ['第一次辦社工師執登，可以先送件再補公會會員證明嗎？',['社會主管機關','社會工作師法施行細則第4條','不能保證會受理']],
 ['商業同業公會可以拒絕有資格的同業公司入會嗎？跟社工師公會一樣嗎？',['會員是公司、行號','登記證照影本二份','社會工作師法第31條','暫緩入會']]
]) for(const x of terms) assert.ok(JSON.stringify(f(q)).includes(x),q+' '+x);
for(const q of ['地政士公會可以拒絕我入會嗎','護理師公會理事長能連任嗎','社工師事務所開業執照要如何申請','協會怎麼成立'])assert.equal(f(q),null,q);
console.log('guild practice tests passed');

const ptCases=["我不是要搬主要工作地，是物理治療師，原本在屏東登記執業，要週末去高雄一家機構幫忙幾個月。會變成第二個常設執業點嗎？誰要在什麼時候辦支援？公會是否要改？","更正：物理治療師要直接換到高雄全職，不是同時留兩處，之前說的支援可以當正式轉移嗎？","屏東物理治療師想異地執業，還沒決定是短期支援還是變更主要登記；原同一醫療機構。要找哪個窗口？","我剛拿到物理治療師證書，要到屏東上班，還沒執登，公會與執照哪個找衛生局？","我是在原本醫院執業的物治師，短期去另一間高雄醫療機構支援；只是支援，不打算變更原執業處所。原公會還要留嗎？","職能治療師不是物理治療師，在別縣市支援要先辦執照嗎？","我們物理治療師公會要改選理監事，怎麼公告？","我們是公司不是自由職業個人，全公司要把登記營業地址從屏東換到高雄，不是派員工偶爾跨區工作；原商業同業公會和新地要怎麼分？"];
const ptT=a=>[a.summary,...a.steps.flat()].join(' ');
assert.match(ptT(f(ptCases[0])),/沒有|不等於另設第二個.*不因合法支援就改.*第9條.*原執登地和受援地衛生局/);
assert.match(ptT(f(ptCases[1])),/不能代替變更主要執業處所.*第10條.*由高雄.*原發照機關/);
const picker=f(ptCases[2]);assert.equal(picker.choices.length,2);
assert.match(ptT(f(picker.choices[0].question)),/不等於另設第二個/);
assert.match(ptT(f(picker.choices[1].question)),/不能代替變更主要執業處所/);
assert.match(f(ptCases[3]).title,/第一次執業/);
assert.match(f(ptCases[4]).title,/合法支援/);
assert.equal(f(ptCases[5]),null);
assert.equal(f(ptCases[6]),null);
assert.equal(f(ptCases[7]),null);
