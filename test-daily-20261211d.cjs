// 協會職務出缺規則不可蓋掉：長期出國、併問理事缺額
const assert=require('assert');
const route=require('./association-chair-vacancy-role.js');
for(const q of ['協會理事長要出國一年，可以先辭職等回來再選嗎，還是請副理事長代理就好','協會理事長辭職、理事又出缺，代理理事長跟補選是不是同一件事？','協會理事長辭職後，各只剩一位理事和監事，可以只報縣府就補選嗎？','協會理事長辭職、監事又出缺，要怎麼補選'])
  assert.strictEqual(route(q),null,q);
assert(route('協會理事長辭職了，多久內要補選'),'單純理事長出缺仍由本規則回答');
console.log('ok');
