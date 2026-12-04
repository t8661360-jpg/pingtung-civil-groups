const test=require('node:test'),a=require('node:assert/strict');
const {plainFiling:f}=require('./association-minutes-finance');
test('plain speech explicitly identifies an assembly, with a separate next step if late',()=>{
 for(const q of ['一般協會去年只做會員大會，不是理事會。會議紀錄沒送，閉會後多久報？','我們協會大夥開完年度大會，紀錄要幾天內交縣府？']){
  const x=f(q);a.match(x.summary,/閉會後30日/);a.doesNotMatch(x.summary,/自行留存/);
 }
 a.match(f('一般協會去年只做會員大會，不是理事會。會議紀錄沒送，閉會後多久報？').steps.flat().join(' '),/不倒填/);
});
test('corrected board filing and two meetings are different',()=>{
 a.match(f('不是大會，更正為只開一般協會理事會、議程是例行會務。紀錄一樣都要30天內送縣府嗎？').summary,/自行留存，不適用/);
 a.match(f('一般協會，同一天先開會員大會、後開第一次理事會。兩份紀錄是不是都靠當天起算30天、沒有應報特殊決議時分別怎麼處理？').summary,/大會紀錄在閉會後30日.*理事會.*留存/);
});
test('unrelated groups, retention, legally distinct remedies and involved elections defer',()=>{
 for(const q of ['合作社大會紀錄要幾天內報？','一般協會會議紀錄保存幾年？','一般協會理事會紀錄要送？縣府要求補件。','一般協會選理事會後，縣府來文幾天內補件？','一般協會同天開大會和理事會，當天怎麼通知？'])a.equal(f(q),null);
});
