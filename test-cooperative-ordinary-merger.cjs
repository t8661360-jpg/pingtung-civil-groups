'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./cooperative-ordinary-merger');
const qs=["一般合作社要和另一個一般合作社合併，需要多少人到場、多少人同意？","一般合作社合併的社員大會有36位社員、到27位、18位同意，另外一家也通過了；對方供應商說沒收到通知，兩家能直接改登記嗎？","合作社已經通過合併，沒提異議的一般債權人要另外通知嗎？","補充，對方不是沒收到，是已經書面提出異議了。還沒清償，也沒提供擔保，能讓合併對他生效嗎？","換成合作社，不是一般協會，我們要和隔壁社合併，雙方社員剛好到三分之二、各一半同意，對方欠了幾筆貨款，舊社員股金、債權人通知、財產清冊、登記和現任理監事怎麼處理？","換題，兩家信用合作社談合併，社員代表都到齊就可以一起處理嗎？","換題，普通合作社選社員代表，不是協會。最多圈兩人，票上畫三個人，能只刪多的一個嗎？"];
for(const i of [0,1,2,4]){
 const a=route(qs[i]);
 assert.match(a.title,/一般合作社合併/);
 assert.match(a.steps.flat().join(' '),/四分之三以上出席.*三分之二以上同意.*分別通知各債權人並公告.*至少一個月.*不能以合併對抗債權人.*辦變更.*辦解散.*辦設立/);
 assert.match(a.refs[0].source,/D0050112/);
}
assert.match(route(qs[1]).summary,/未收到.*全體36人需至少27人.*至少需18人同意.*兩項門檻均有達到/);
assert.match(route(qs[2]).summary,/不能省略依法通知各債權人/);
const context=route(qs[2]).coopOrdinaryMergerContext;
assert.match(route(qs[3],context).summary,/未清償.*未提供相當擔保.*不能以合併對抗/);
assert.match(route(qs[4]).summary,/只有半數同意.*不夠/);
assert.match(route(qs[5],context).refs[0].source,/G0380098/);
assert.match(route(qs[5],context).summary,/四分之三以上出席.*三分之二以上同意/);
assert.match(route(qs[5],context).steps.flat().join(" "),/至少三十日.*三分之一以上/);
assert.equal(route(qs[6],context),null);
assert.equal(route('換題，已經通知債權人，還需要登記嗎？',context),null);
assert.equal(route('工業同業公會和另一家會合併要怎麼辦'),null);
assert.equal(route('普通合作社解散以後清算人要做什麼？'),null);
assert.match(fs.readFileSync(__dirname+'/index.html','utf8'),/cooperative-ordinary-merger\.js\?v=20261201-ordinary-merger/);
