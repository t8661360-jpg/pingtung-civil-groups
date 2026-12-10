const test=require('node:test'),assert=require('node:assert/strict');
const route=require('./guild-liquidation-residue');
test('第39條以會員不足時的解散原因決定賸餘歸屬',()=>{
 const a=route('同業公會會員不夠，已經依法收掉了，清算剩下的錢到底是給原本加入的縣商業會還是還給會員？');
 assert.match(a.summary,/歸它所加入.*不分給會員公司/);
});
test('否定會員不足後，區別重行組織與縣商業會',()=>{
 const a=route('更正，甲不是會員不足，是原來同業公會解散後已重行組織。賸餘還是給原本加入的屏東縣商業會嗎？');
 assert.match(a.summary,/賸餘歸重行組織.*不是原來加入的縣商業會/);
});
test('同句兩案都須明確回答',()=>{
 const a=route('兩個案例分開回答：一個屏東縣商業同業公會因會員不足依法解散，另一個同業公會解散後依法重行組織，剩餘財產各給誰？');
 assert.match(a.summary,/兩案分開.*縣（市）商業會.*另一案.*歸重行組織.*兩案都不分/);
});
test('真正入會問題、職業團體及一般協會不劫持，未知維持澄清',()=>{
 assert.equal(route('商業同業公會是否要加入屏東縣商業會？'),null);
 assert.equal(route('職業公會清算賸餘要給縣商業會嗎？'),null);
 assert.equal(route('普通協會解散清算賸餘能不能分？'),null);
 assert.equal(route('公會已清算，種類不確定，剩餘財產給誰？').questionState.focus,'clarify');
});
