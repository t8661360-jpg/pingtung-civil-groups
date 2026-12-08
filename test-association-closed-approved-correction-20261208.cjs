const {test}=require('node:test');
const a=require('node:assert/strict');
const route=require('./annual-finance-assembly-branches');
test('已閉會未表決和更正為合法通過要分開',()=>{
 const first=route('不是沒開大會，也沒有延期，是一般協會的大會已閉會，去年決算有列議程但沒表決。紀錄要寫已經通過嗎？');
 a.match(first.summary,/不能寫已通過.*30日/);
 const later=route('更正，這次年度決算有合法表決並通過；其他狀況相同，大會已閉會。紀錄仍要寫未通過嗎？',first.annualFinanceAssemblyBranchesContext);
 a.match(later.summary,/不用寫未通過.*照實記載.*30日/);
});
test('不把商業團體、休會、資料不足與假設當成已閉會已通過',()=>{
 for(const q of ['商業同業公會會員大會已閉會，決算有合法表決並通過，紀錄怎麼寫？','一般協會會員大會還沒閉會，只是休會，決算有合法表決並通過，紀錄怎麼寫？','如果一般協會大會已閉會，決算有合法表決並通過，紀錄怎麼寫？','另問，年度決算有合法表決並通過、大會已閉會。紀錄怎麼寫？'])
 a.notEqual(route(q,{scope:'annual-finance-assembly-branches',ordinaryClosed:true})?.questionState?.focus,'ordinary-assembly-verified-accounts-minutes',q);
});
