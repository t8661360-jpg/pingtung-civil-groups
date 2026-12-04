const {test}=require('node:test'),a=require('node:assert/strict');
const {routeProxyQuorum:r}=require('./association-assembly-recount');
const add='一般協會會員80位，大會本人來40名另外有2份合法的書面委託，每個人只受一份；有效出席42算過半嗎？';
const oral='我們一般協會，八十人、現場四十個、再加兩個有寫委託書的、不同人代，大會人數夠嗎？';
test('general association: validated proxies added only when distinct and separately stated',()=>{
 for(const q of [add,oral])a.match(r(q).summary,/40人親自到場＋2名有效代理＝42人.*至少41人.*已達/);
 a.match(r(add.replace('會員80','會員82')).summary,/至少42人.*已達/);
 a.match(r(add.replace('會員80','會員84')).summary,/至少43人.*未達/);
 a.match(r(add.replace('每個人只受一份','同一個人收兩份')).summary,/先確認/);
 a.match(r(oral.replace('不同人代','不是不同人代')).summary,/先確認/);
 a.match(r(oral.replace('有寫委託書','口頭請人代')).summary,/先確認/);
});
test('follow-up correction removes extra proxies and preserves the annual-accounts question',()=>{
 const x=r('更正，40人已經包括那兩份委託，不是另外加；還是80位會員，普通決議和年度決算可以到場表決嗎？',r(add).initialAssemblyContext);
 a.match(x.summary,/40人已含代理.*至少41人.*不能表決/);
 a.match(x.steps.flat().join(' '),/不能表決年度決算.*先送監事會審核/);
 a.equal(r('換題，更正40人已經包括那兩份委託，普通決議可以表決嗎？',x.initialAssemblyContext),null);
 a.match(r(add+'普通決議要幾票？').steps.flat().join(' '),/至少需22票贊成/);
 a.equal(r(add.replace('一般協會','商業同業公會')),null);
 a.equal(r(add.replace('大會','理事會')),null);
 a.equal(r(add+'收支報表要怎麼填？'),null);
 a.match(r(add+'4份委託這次都還沒核驗。').summary,/先確認/);
});
