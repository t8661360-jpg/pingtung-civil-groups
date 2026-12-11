const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route,routeSpokenTally}=require('./cooperative-ordinary-merger.js');
test('oral threshold, merger registrations and individual creditor notices',()=>{
 const a=routeSpokenTally('我們一般合作社跟隔壁合作社要合成一家，80個社員來60個、40個點頭，另一間也達標。留下來的、被併掉的、另外成立新的，各要辦什麼登記、多久內辦？債主我們有公告沒一個個通知，還有人說不同意，是不是就算了？');
 assert.match(a.summary,/各債權人.*至少60人.*至少需40人.*實得40票/);
 assert.match(JSON.stringify(a.steps),/留下來的社辦變更.*消滅的社辦解散.*另成立新社辦設立/);
 assert.doesNotMatch(JSON.stringify(a.steps),/退社申請/);
});
test('negative merger correction does not select merger',()=>{
 assert.equal(route('我們不是合併，是一般合作社社員大會自己決定收掉，80人到59人'),null);
 assert.equal(route('更正，前面不是合併，是要減少每股金額並公告債主',{kind:'ordinary'}),null);
});
test('promised security is not yet furnished',()=>{
 const a=route('我們一般合作社已決議合併，貸款方在期限內提出異議，沒清償但願意給相當擔保，還可以對抗他嗎？');
 assert.match(a.summary,/不等於已提供相當擔保/);
});
test('early precedence does not swallow unrelated or credit co-op cases',()=>{
 assert.equal(routeSpokenTally('信用合作社要合成一家，80個社員來60個、40個點頭，多久辦登記？'),null);
 assert.equal(routeSpokenTally('一般合作社社員80人出席60人贊成40人，可以買設備嗎'),null);
});
