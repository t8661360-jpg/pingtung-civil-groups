'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const title=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})?.title||'';
for(const [q,re] of [
 ['章程規定理事要繳年費才能當，這樣有效嗎',/章程能不能要求繳年費才能當理事/],
 ['章程規定要繳年費才能當理事嗎',/章程能不能要求繳年費才能當理事/],
 ['常務理事辭職，理事要一併辭嗎',/沒有規定要一併辭掉理事/],
 ['理事長辭職，會員代表身分要一起辭嗎',/沒有規定要一併辭掉會員代表/],
 ['常務理事辭職要怎麼辦',/^常務理事、常務監事辭職/],
 ['理事長辭職後還是會員嗎',/仍然是會員/],
 ['忘記改選怎麼辦',/超過任期沒改選/],
]) assert.match(title(q),re,q);
for(const q of ['去年決算還沒報，今年又要改選，可以一起送嗎']) assert.doesNotMatch(title(q),/超過任期沒改選/,q);
for(const q of ['辭會員代表，理事要一起辭嗎']) assert.doesNotMatch(title(q),/沒有規定要一併辭掉會員代表/,q);
console.log('ok test-daily-20261208c');
