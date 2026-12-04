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

const {test}=require('node:test');
test('ordinary merger counts, regulatory negation and correction retain only confirmed totals',()=>{
 const baseline=route('一般合作社要併另一家，120名社員有表決權、89名到場，65票贊成，這樣可以通過合併嗎？廠商有貨款沒收，成立後一定要認這個合併嗎？');
 assert.match(baseline.summary,/至少90人出席.*實到89人.*65票同意也不能通過/);
 assert.match(baseline.steps.flat().join(' '),/不能以合併對抗債權人/);
 const fix=route('更正，是實到90位，不是89，贊成60票；普通合作社要併社這樣過了嗎？有認識的債主只看到公告，還得一個一個通知嗎？讓他們提異議最少給多久？',baseline.coopOrdinaryMergerContext);
 assert.match(fix.summary,/全體120人.*實到90人.*至少需60人同意.*實得60票.*另一社仍須獨立核對/);
 const neg=route('債主的反對信寄了還沒處理，合併可以拿來對抗債主嗎？公布之後最少留多少時間，已知債權人還要逐一告知嗎？留下的社跟不見的那家分別辦哪種登記？別用信合社的規則，是一般合作社；120個能出席，來90個，同意改成59個，這樣算過嗎？');
 assert.match(neg.category,/一般合作社/);
 assert.match(neg.summary,/實得59票.*同意票不足/);
 assert.match(neg.steps.flat().join(' '),/至少一個月.*不能以合併對抗債權人.*辦變更.*辦解散/);
 const competing=route('普通合作社合併，甲社120位社員實到90位，60票贊成；乙社80位社員實到60位，40票贊成，怎麼辦？');
 assert.ok(competing);
 assert.doesNotMatch(competing.summary,/這一社全體|合併通過/);
 const unrelated=route('換一題，普通合作社社員大會以60票同意普通議案，要合併計算數字嗎？',fix.coopOrdinaryMergerContext);
 assert.doesNotMatch(unrelated?.summary??'',/全體120人/);
 const credit=route('換一題，不是一般合作社，是信用合作社。社員代表大會合併是否還要主管機關許可？',fix.coopOrdinaryMergerContext);
 assert.match(credit.category,/信用/);assert.match(credit.refs[0].source,/G0380098/);
});
test('correction may use this society’s actual count but cannot borrow another society’s',()=>{
 const s=route('普通合作社合併，120名社員，實到90名，60票同意。').coopOrdinaryMergerContext;
 assert.match(route('更正，贊成改成59票。',s).summary,/實得59票.*同意票不足/);
 assert.doesNotMatch(route('更正，另一家同意59票，同樣是普通合作社合併。',s).summary,/全體120人/);
 assert.match(route('我們普通合作社要合併，120名社員有表決權，實到90名，還沒統計同意票。').summary,/至少需60票.*核對實際同意票數/);
});
test('expected attendance and actual attendance never share one token',()=>{
 const regression=route('換一題，不是一般協會，普通合作社要合併；應到120名、只有89到，65票贊成。用本地規則也可以告訴我有沒有過嗎？');
 assert.match(regression.summary,/全體120人需至少90人出席.*實到89人.*不足合併的出席門檻/);
 assert.doesNotMatch(regression.summary,/實到120人|至少需80人同意/);
 const pass=route('普通合作社合併，應到120名、90到，60票贊成，這樣可以嗎？');
 assert.match(pass.summary,/實到90人已達門檻.*至少需60人同意.*實得60票.*兩項門檻均有達到/);
 for(const q of ['普通合作社要合併；應到120名，不確定實到，65票贊成。能不能通過？','普通合作社準備合併，應到120，還沒有實際出席紀錄，現在要幾人到？','普通合作社合併，應到120名，聽說不到90名、未核對實到。就算同意65票，可以先說通過嗎？']){
  const b=route(q);assert.match(b.summary,/至少要90人實際出席.*確認當時實際有幾人出席/);
  assert.doesNotMatch(b.summary,/實到120人|已達門檻/);
 }
 assert.match(route('普通合作社合併，應到120人，到90人，59票同意。').summary,/實到90人已達門檻.*實得59票.*同意票不足/);
});
