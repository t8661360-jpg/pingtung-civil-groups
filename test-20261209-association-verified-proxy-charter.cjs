const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./association-charter-tally-order.js');
const ordinary='一般協會僅主管機關立案，正式會員100位，會員大會60人親自出席，另外10份有效書面委託都由不同在場合格會員各受託一份，46票贊成修章。實際閉會後紀錄和章程要怎麼送？';
test('new valid proxies counted exactly once and a losing vote does not trigger filing',()=>{const r=route(ordinary);a.match(r.summary,/60 人親自出席＋10 份有效代理，共 70 人.*47 票.*46 票未達.*差 1/);a.match(r.steps[1][1],/閉會後30日.*不要把章程當成已修正送核備/);});
test('correct only vote and preserve who attended, including the valid proxies',()=>{const r=route('更正，不是四十六票，是四十七票，其餘不變。現在修章可以通過嗎？',route(ordinary).associationCharterTallyContext);a.match(r.summary,/70 人.*至少 47 票.*47 票達/);});
test('unconfirmed forms are not votes, and a separately given inclusive total is not inflated',()=>{const r=route(ordinary.replace('有效書面委託都由不同在場合格會員各受託一份','書面委託還沒核對'));a.match(r.summary,/60 人親自出席.*還不能確定修章所需票數/);a.doesNotMatch(r.summary,/46 票達/);const x=route('一般協會只有主管機關立案，總共100名，合法出席70人，已經包含10份有效代理，46票同意修章。');a.match(x.summary,/70 人.*47 票.*46 票未達/);});
test('same attendance under court registration has a different threshold',()=>{const r=route('另問，已辦法院法人登記的一般協會，採全體會員大會，應到100名，60名親自到場，10份有效書面委託分給10名不同會員，47票修章。夠嗎？');a.match(r.summary,/70 人.*至少 53 票.*47 票未達/);});
test('unknown registration is the only material clarifier when valid attendance is known',()=>{const r=route(ordinary.replace('僅主管機關立案','不知道有沒有法院法人登記'));a.match(r.summary,/70 人.*至少 47 票.*至少 53 票/);for(const v of r.choices.slice(0,2)){const x=route(v.question);a.match(x.summary,/全體 100 人.*70 人/);}});

test('do not carry the vote or eligible proxies when the user says it is another meeting',()=>{a.equal(route('更正，不是四十六票，是四十七票，但不是同一場。現在修章可以通過嗎？',route(ordinary).associationCharterTallyContext),null);});
