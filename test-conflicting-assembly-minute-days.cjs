const test=require('node:test'), a=require('node:assert/strict'), f=require('./association-ordinary-annual-accounts').conflictingAssemblyMinuteDays;
test('known ordinary association: days conflict with excluded guild',()=>{
 for(const q of [
  '我手上的舊講義說，一般協會會員大會紀錄閉會後只給十五天；有人說現行要三十天。確定是一般協會，不是同業公會；我們的大會已實際閉會，哪一個天數才可以用？',
  '普通協會的大會紀錄，會開完了。到底是30日還是15日？',
  '更正，我們是一般協會，不是商業同業公會；會員大會已散會。大會紀錄到底是十五日還是三十日？'
 ]){const x=f(q);a.match(x.summary,/實際閉會後30日內報主管機關/);a.doesNotMatch(x.summary,/15日內/);}
});
test('guild contrast and explicit two organizations',()=>{
 const q='換問另一個團體：屏東縣商業同業公會的會員大會已開完，聽說三十日，有人說十五日，現行要幾天內、分給哪些人？';
 a.match(f(q).summary,/15日內分送各會員.*目的事業主管機關/);
 a.match(f('兩邊分別問：一般協會和商業同業公會的會員大會都已開完，會議紀錄現行期限有十五日跟三十日嗎？').summary,/30日.*15日/);
});
test('unknown or genuinely mixed adjacent topics are not intercepted',()=>{
 for(const q of [
 '我們的大會開完了，會議紀錄到底要十五日還是三十日？',
 '普通協會的理事會通知、會議紀錄會後到底十五日或三十日？',
 '合作社大會會議紀錄散會後到底是十五日還是三十日？',
 '商業同業公會會員大會紀錄現行會後十五日或三十日？想一併問決算',
 '一般協會會員大會還沒開，會議紀錄現行會後十五日還是三十日？',
 '不是商業同業公會而是普通協會，會員大會開完，紀錄到底十五日或三十日？'
 ])a.equal(f(q),null,q);
});
