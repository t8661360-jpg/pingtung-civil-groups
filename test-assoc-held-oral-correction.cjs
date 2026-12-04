const test=require('node:test'),a=require('node:assert/strict'),f=require('./association-ordinary-annual-accounts').heldButUnapprovedAccounts;
test('ordinary association with meeting already held but no annual vote',()=>{
 for(const q of [
  '不是大會沒開，是一般協會會員會確實舉行而且散會，只讓會計講去年收入支出、沒讓大家投票。能先發函當過了、還是開過那場的紀錄要先送？',
  '我們這普通協會的會員會舉行過，年度決算只是報告沒有表決，理事會可不可以先送？已開那場的紀錄何時要報？',
  '一般協會會員代表大會舉辦完畢，決算只聽報告沒表決，紀錄要送嗎？',
  '普通協會去年決算沒有表決，那天會員大會確已舉行。規定多久報紀錄？',
  '一般協會大會開成了，可是決算沒有投票，理事說可以先報，會議紀錄怎麼算？'
 ])a.match(f(q)?.summary??'',/大會已通過報備.*實際閉會後30日/);
});
test('do not treat wrong organization, uncertain convening or actual later correction as held',()=>{
 for(const q of [
  '普通協會會員大會沒有舉行過，年度決算沒表決，會議紀錄要報嗎？',
  '先不管去年決算，一般協會會員會實際舉行，但今年一到四月的期中報告沒表決，會議紀錄要送嗎？',
  '若普通協會的會員會確已舉行而沒表決決算，什麼時候送會議紀錄？',
  '普通協會會員會舉行過嗎？決算沒表決，紀錄何時送？',
  '一般協會會員大會舉行過，年度決算沒表決，後來確認大會根本沒開，會議紀錄要報嗎？',
  '普通合作社的社員大會舉行過，但沒承認年度決算，期限怎麼報？',
  '一般協會會員大會舉行過，決算沒表決，後來的大會正式通過了，多久報？'
 ])a.equal(f(q),null,q);
});
