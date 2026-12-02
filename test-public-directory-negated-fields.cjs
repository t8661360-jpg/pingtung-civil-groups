const assert=require('node:assert/strict');
const {query,publicListClaim,response}=require('./directory-count-intent');
const towns=['恆春鎮','東港鎮','佳冬鄉','屏東市'];
const cats=[['學術文化團體',/文化/]];
const sentences=[
 ['再換一道，幫我找恆春鎮公開社區發展協會名錄和資料日期，只列團體名，勿列會員、住址、手機或全縣。','恆春鎮'],
 ['換題，只查東港鎮社區發展協會團體名錄和資料日期，不要放住址、不看任何會員名簿或全縣。','東港鎮'],
 ['我在找佳冬鄉公開學術文化團體，沒有問私人會員名冊。不想看地址或電話。','佳冬鄉'],
 ['更正，只要查東港社區發展協會公開團體清單，任何姓名、電話、住址都不要。','東港鎮'],
 ['給我公開恆春鎮的社區發展協會團體名錄，只找恆春，不需要看會員姓名、電話或地址。','恆春鎮']
];
for(const [s,t] of sentences){const p=query(s,towns,cats);assert.equal(p.kind,'public-list',s);assert.deepEqual(p.regions,[t]);}
const row={n:'公開團體測試名',d:'恆春鎮',t:'社區發展協會',phone:'不要顯示甲',address:'不要顯示乙',chair:'不要顯示丙'};
const p=query(sentences[0][0],towns,cats);
const txt=JSON.stringify(response(sentences[0][0],p,[row,{...row,d:'東港鎮',n:'不應顯示東港團體'}],{sources:['社區發展協會名冊（2026-11-16）']}));
assert.doesNotMatch(txt,/不要顯示[甲乙丙]|不應顯示東港團體/);
for(const q of ['有哪些佳冬文化團體，不要姓名，但把所有會員電話列出來。','找東港公開社區發展協會名錄，不要姓名、要電話。','查恆春社區發展協會，要拿到它的內部會員名簿及電話。','不要姓名，但想問如何公開社區發展協會會員名冊。'])assert.equal(publicListClaim(q),null,q);
console.log('Public directory negative field lists preserve town and privacy');
