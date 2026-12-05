'use strict';
const assert=require('node:assert/strict');
const {route}=require('./election-ballot-sequence');
const variants=[
'一般協會會員大會依法改選理事，採無記名連記法，應選5席，可圈選至多5人。一張原始選票圈了6位不同人，整張有效嗎？',
'我們普通協會要選五個理事，這張票不是只勾五個，就是多圈了一個，共六個不同的人。能算前五個嗎？',
'圈了四個不同人的這張原始理事選票，規則只給三格。不是同一個人重複劃。一般協會開票這張還算嗎？'
];
for(const q of variants){const a=route(q);assert.match(a.title,/整張選票無效/);assert.match(a.summary,/不能只不算最後一個/);}
const saved=route(variants[0]).ballotSequenceContext;
const fix=route('更正，同一個一般協會選理事，原票不是多圈，其實只圈5人，有一格圈選位置無法辨認，其他四格清楚。誰認定，要整張作廢嗎？',saved);
assert.match(fix.summary,/全體監票員/);
assert.match(fix.summary,/其餘可辨認且合法/);
assert.match(fix.steps.flat().join(''),/正反同票.*有效/);
for(const q of [
'換一題，另一個一般協會選理事，一張原票圈四位不同候選人，但這組究竟最多能圈幾個我不知道。可以現在斷定超圈嗎？',
'另一個一般協會選理事：某張票圈了5個人，不知道本組名額、也不確定現場有沒有採限制連記。這張票就一定有效嗎？'
])assert.match(route(q,saved).summary,/還不能判定/);
assert.doesNotMatch(route('普通合作社選理事應選三名，選票圈四名，另問最後兩人同票怎麼辦？')?.title??'',/圈選超過上限，整張選票無效/);
assert.doesNotMatch(route('一般協會理事選票上同一個候選人寫兩次，另問最後一席同票？')?.title??'',/圈選超過上限，整張選票無效/);
