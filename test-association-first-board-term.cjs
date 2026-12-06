'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const f=require('./association-first-board-term.js');
const sample='一般協會8月1日會員大會改選閉會，8月10日合法召開本屆第一次理事會，8月12日才開第一次監事會。理事跟監事各從哪天開始算任期？';
test('改選、首監、備查與首理區別，明確及口語都用共同日期',()=>{
  for(const q of [sample,'我們是一般協會，八月一號大會換人散會，十號新理事第一次有合法開會，十二號監事才頭一次開，他們兩邊到底哪天開始算這一屆？','一般協會這屆不是從八月一日改選閉會就起算嗎？本屆理事會八月十日才合法第一次開，監事會八月十二日第一次開，請問兩邊任期真正起算日。',sample+'九月一日收到備查函，會改變嗎？'])assert.match(f(q)?.summary??'',/理事和監事都從8月10日/);
});
test('追問只換首理日期，無上下文、流會、跨類別、非任期不攔截',()=>{
  const follow='更正：前面只有本屆第一次合法召開的理事會改成八月九日，監事會仍是八月十二日，其他日期不改，現在各從哪天算？';
  assert.match(f(follow,f(sample).firstBoardTermContext)?.summary??'',/都從8月9日/);
  for(const q of [follow,sample.replace('一般協會','普通合作社'),sample.replace('合法召開','不合法而開'),sample.replace('合法召開','流會未成會'),sample.replace('理事跟監事各從哪天開始算任期','首次會議幾天內開')])assert.equal(f(q),null);
});
