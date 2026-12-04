'use strict';
const test=require('node:test'), a=require('node:assert/strict');
const {failedAssemblyAccounts,heldButUnapprovedAccounts}=require('./association-ordinary-annual-accounts.js');
const cases=[
 '更正，會員大會不是沒審過，已於昨天合法通過決算。是一般協會、只有縣府立案。決算能先送嗎、閉會後30天是同一個期限嗎、紀錄有何差別？',
 '普通協會年度決算何時送件？大會並非沒有審議，昨天大會已經正式通過了這份決算。紀錄閉會算嗎？',
 '我們協會會員代表大會不是沒表決，而是確實有通過去年決算，所以報備可以和紀錄一起嗎？'
];
for(const q of cases)test(q,()=>{const answer=failedAssemblyAccounts(q);a.equal(answer?.annualAccountsContext?.stage,'approved');a.match(answer.summary,/沒有訂大會後幾天/);a.match(answer.steps.flat().join(''),/實際閉會後30日內/);a.match(answer.steps.flat().join(''),/三個月是編造期限/);a.deepEqual(answer.refs.map(r=>r.source.split('flno=')[1]),['11','12']);});
test('retain stage on a minutes follow-up but do not carry it into a different case or latest negative fact',()=>{
 const prior=failedAssemblyAccounts(cases[0]).annualAccountsContext;
 a.equal(failedAssemblyAccounts('那大會紀錄還是從閉會算30天嗎？',prior)?.annualAccountsContext.stage,'approved');
 for(const q of [
  '換題：普通合作社社員大會審查年度決算，何時書面報備？',
  '更正，普通協會會員大會不是沒審過，確實有審但沒有通過。決算能先送嗎？',
  '如果一般協會會員大會不是沒審過，是否可以當作通過年度決算先報備？',
  '一般協會大會不是沒審過，已於昨天合法通過決算，但還沒表決。決算能先送嗎？',
  '一般協會會員大會不是沒表決，但只有把監事報告通過，還沒通過決算，能先報備？'
 ])a.notEqual(failedAssemblyAccounts(q,prior)?.annualAccountsContext?.stage,'approved',q);
});
test('actual rejection after double negation is not only a disclaimer',()=>{
const ans=failedAssemblyAccounts('更正，普通協會會員大會不是沒審過，確實有審但沒有通過。決算能先送嗎？');
a.equal(ans?.annualAccountsContext?.stage,'rejected');a.match(ans.summary,/但沒有通過/);a.match(ans.steps.flat().join(''),/閉會後30日內/);
});
test('both boards agree and main assembly has not reviewed',()=>{
const q='一般協會今年只開了理事和監事兩個會，去年年度決算兩邊都過了，會員大會尚未審議。編製期限、是不是可以先報備、還要走什麼程序？';
a.match(heldButUnapprovedAccounts(q)?.summary??'',/不能先把決算當成已通過送備查/);
});
