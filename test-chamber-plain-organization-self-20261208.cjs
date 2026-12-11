'use strict';
const test=require('node:test'),a=require('node:assert/strict'),r=require('./commercial-chamber-join').route;
const kind='商業團體｜公會本身的會員資格';
test('already founded guild asking to become a county chamber member is not asking how to form',()=>{
 for(const q of ['我們是屏東縣已成立的商業同業公會。公會這個組織應該成為縣商業會的會員嗎？','屏東縣商業同業公會是否應該成為縣商業會的團體會員？']){
  const x=r(q);a.equal(x.category,kind);a.match(x.summary,/團體會員/);
 }
});
test('everyday wording can clarify the organization without assuming any guild is commercial',()=>{
 const x=r('我問的是公會這塊招牌本身要不要去縣商會登一個會員，不是店家個別要不要加。');
 a.equal(x.category,kind);a.match(x.summary,/如果你說的是本縣依法成立的商業同業公會/);a.match(x.summary,/先核對正式立案種類/);
});
test('does not overwrite companies or guilds outside the county',()=>{
 for(const q of ['我們是屏東公司，不是公會，可不可以成為縣商業會會員？','高雄市商業同業公會是否成為高雄市商業會團體會員？','屏東工業同業公會能否成為縣商業會會員？','屏東商業同業公會想成立新的公會要幾家？','屏東商業同業公會本身向縣商業會查會員名冊可以嗎？','我們不是縣內商業同業公會，可否加入縣商業會？'])
   a.notEqual(r(q)?.category,kind,q);
});
