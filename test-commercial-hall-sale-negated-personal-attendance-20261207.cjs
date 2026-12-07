'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./property-security-triage');
test('negated personal attendance is excluded before counting actual attendance',()=>{
 for(const prefix of ['不是說親自出席二十七位。','不是講有27位親自出席。','更正：不是現場來27人，','不是說到場27位。']){
 const x=route(prefix+'商業同業公會全體63、有42出席，只有27票同意賣公會會館。能通過嗎？');
 assert.match(x?.summary??'',/實到42人，至少要28票同意.*現在27票，本案未通過/,prefix);
 }
});
test('do not treat a negated number as fact when no replacement is provided',()=>{
 const a=route('不是說親自出席27位。商業同業公會全體63人，只有27票同意賣公會會館，出席數還不確定。能通過嗎？');
 assert.notEqual(a?.propertySecurityContext?.exactPropertyVote,true);
});
