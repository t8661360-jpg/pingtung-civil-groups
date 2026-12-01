const assert=require('node:assert/strict');
const {creditCoopShareRedemption:route}=require('./verified-mixed-questions.js');
for(const q of [
 '更正這個新題：不是一般合作社，是信用合作社。只問已經離開之後，社員代表大會今天通過決算，股金什麼時候退？',
 '我們的信用合作社不是普通合作社，已不當社員，今天社員代表大會說決算過了，我什麼時候拿到社股的錢？',
 '我在信合社已經不再當社員，社股幾時拿得到？'
]){
 const a=route(q);
 assert.match(a.summary,/社員代表大會決議通過後三個月內/,q);
 assert.doesNotMatch(a.title,/期限不同/,q);
 assert.match(JSON.stringify(a.refs),/G0380058.*12-1/,q);
 assert.equal(a.choices,undefined,q);
}
assert.match(route('我們是一般勞動合作社，不是信用合作社。正式退社之後股金會在三個月內退嗎？').summary,/一般合作社不能直接套用/);
assert.match(route('補充，我們是一般勞動合作社，社員大會是上週，不是信合社代表大會。章程沒拿到，社股是不是三個月內一定會退？').summary,/一般合作社不能直接套用/);
assert.match(route('一般合作社和信合社，股金退還期限相同嗎？').title,/期限不同/);
for(const q of ['信用合作社一般定存解約幾天會到帳？','信用合作社社員死亡後股金何時領？','協會會員已經離開，何時能退我會費？'])assert.equal(route(q),null,q);
