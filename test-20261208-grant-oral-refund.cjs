const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./grant-multiple-sources.js');
const {unpaidCancellation}=require('./grant-project-closeout.js');
const text=x=>JSON.stringify(x);
test('白話和否定更正都不允許同一實支全額雙報',()=>{
 for(const q of [
  '我們是一般協會，這筆場租只有一張收據，兩個單位都補貼，我能不能拿同一筆費用向兩邊各請一次全額？',
  '更正，不是只分攤。一般協會想把同一張收據的整筆費用，向甲機關全額請報一次，再向乙機關全額請報一次，這樣行嗎？'
 ])assert.match(text(route(q)),/不能.*同一筆實際支出分別全額請領/);
});
test('實支差額不是第二機關核准額，已重報先補正',()=>{
 const q='一般協會的活動完成，兩機關都有核定；某張場租收據10,000，甲已核銷6,000，乙想核10,000，目前有補助餘款，能報嗎？';
 const a=text(route(q));
 assert.match(a,/4,000 元的實支差額/);
 assert.match(a,/不是乙已核准/);
 assert.match(a,/各原核定機關補正/);
});
test('缺實撥時只問實收，不說一定退款',()=>{
 const q='換題，只知道補助有核定，不知道有沒有領也不知道活動有沒有辦完，可以直接跟我說一定要還錢嗎？';
 assert.match(text(unpaidCancellation(q)),/請先確認：這筆補助實際有入帳嗎/);
});
test('兩筆款項的實撥與停辦狀態不互相套用',()=>{
 const q='兩案分開，甲是一般協會活動辦完、縣府補助已撥有剩錢；乙是合作社另案尚未撥且停辦。誰有錢要還、誰不可把支出當成已執行？';
 assert.match(text(unpaidCancellation(q)),/甲案核對實收與餘款；乙案未收款/);
});
test('外縣市扶助資格、個人補助與不同活動，不誤判公司兩張憑證',()=>{
 assert.equal(route('一般協會的兩個機關分屬不同活動，兩張收據可不可以各請一次全額？')?.category==='補助｜同一支出避免重複核銷',false);
 assert.equal(unpaidCancellation('個人的租屋補助有核定、不知道有沒有領，還錢嗎？'),null);
});
