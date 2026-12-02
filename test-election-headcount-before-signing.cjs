const assert=require('node:assert/strict');
const {electionHeadcountBeforeSigning:answer}=require('./association-filing-two-checks');
for(const [q,expected] of [
 ['這個協會會員大會只到一半，已推新理事長，紀錄寄了就可以簽新補助嗎？',/先釐清選任及代表權/],
 ['我們普通協會當初會員大會剛好半數，章程寫九位但只選五位，已寄資料，新理事長可用印嗎？',/一開始就沒選足/],
 ['協會才剛選理事，章程寫九個但只票出五位，沒有人辭職，可以直接叫候補來嗎？',/不能直接用任期中/],
 ['社區發展協會第一次改選理事就沒選滿，章程是九席，要怎麼辦？',/只?要|第17條/]
 ,['選完我們協會理事按章程應選九人，開票只選到五位，現在要用候補湊足還是當選的人就能簽補助？',/已寄件不等於選舉或代表權已確認/]
])assert.match(JSON.stringify(answer(q)??{}),expected,q);
for(const q of [
 '更正，協會不是出席一半，是有過半；現在選後一位理事剛辭，可以直接找候補嗎？',
 '我們普通合作社社員大會剛好半數，剛選理事長可以簽約嗎？',
 '會員大會出席正好一半，可以修改章程嗎？',
 '協會理事長要用自己的名字，還是協會名義申請補助？'
])assert.equal(answer(q),null,q);
