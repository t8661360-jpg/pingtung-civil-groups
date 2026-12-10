'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-and-guild-name-scope');
const basic='同一個縣已經有同級同類的社會團體，另一批人要用不同且合規的名稱申請新協會，沒有其他法律限制。會因同類已有人辦就一定不准嗎？';
test('same sector can apply; duplicate name cannot',()=>{
 const x=route(basic);assert.match(x.summary,/可以另行申請.*不等於已獲許可/);
 assert.match(route('不是只有宗旨一樣，我更正成新申請的協會全名跟一個已許可的團體完全一樣。同一縣同種類型能設兩個，所以也可以直接用一樣名字嗎？',x.nameScopeContext).summary,/應另取名稱/);
});
test('oral form and correction preserve ordinary group',()=>{
 const x=route('我們屏東已經有一家也是做同種服務的民間協會，我們要另外成立、名字不一樣也不冒充政府，不是要加入他們，只因為類型一樣就會被擋嗎？');
 assert.match(x.summary,/可以另行申請/);
 const e='更正只有服務領域一樣，新名稱不同、也不會讓人誤認與政府或營利團體有關，沒有歧視字眼。是否可以申請而不是已經核准？';
 assert.match(route(e,x.nameScopeContext).summary,/可申請不等於已獲許可/);
 assert.equal(route(e),null);
});
test('new topic and special trade one-per-zone still separate',()=>{
 assert.equal(route('換題：一般協會想問會費', {ordinary:true}),null);
 assert.match(route('同一縣市同一業別已有商業同業公會，能成立第二個嗎？').summary,/一會為限/);
});
test('different but misleading name is not approved',()=>{
 const x=route('一般協會申請新團體，名稱不完全一樣，但看起來像公家局處，有歧視性字眼；除此之外同縣有同類協會。請分開答命名問題、能否另申請同類、正式許可要找誰，不要猜登記名冊。');
 assert.match(x.summary,/公家機關.*就不可用/);
 assert.match(JSON.stringify(x.steps),/向屏東縣政府/);
});
