const {test}=require('node:test'),a=require('node:assert/strict'),{plainCommercialSale:f}=require('./property-security-triage.js');
const sole='是同業商業公會要把自家會館賣掉，六十個代表來三十九，來的人都贊成，可以簽買賣了嗎？';
test('spoken and explicit votes close rather than permit a sale without quorum',()=>{
 for(const q of [sole,'商業同業公會會員代表應到60、有效出席39，全票同意出售公會會館。能不能通過？'])a.match(f(q)?.summary||'',/至少要40位出席。實到39位，出席不足/);
});
test('separate known ordinary agenda and unknown chamber representative count',()=>{
 const r=f('屏東商業同業公會代表60實到39，賣會館39票、普通案20票，各過嗎？如果不能賣可以先簽嗎？另問它加入縣商業會算團體還公司會員，可派多少代表需要知道什麼？');
 a.match(r?.summary||'',/不能當成通過或先簽約/);a.match(r.steps[1][1],/普通案20票達票數/);a.match(r.steps[2][1],/團體會員.*負擔經費比例/);
});
test('only change numeric sale facts, and no known yes votes asks just what matters',()=>{
 const h=f(sole).propertySecurityContext;
 a.match(f('只改公會會館出售案實際有效出席40、贊成26，其他不變。達出席門檻後同意票是否夠？',h)?.summary||'',/至少要27票同意。這一案有26票，票數不足/);
 a.match(f('商業同業公會應到60、出席40人，出售會館的同意票沒提供，可以先簽嗎？')?.summary||'',/至少27票；請補/);
 for(const q of ['一般協會應到60、有效出席39、賣自有會館，26票同意。','商業同業公會出售會館，應到60，實到39，其中有代理，39票贊成。','商業同業公會應到60、實到39，購置會館可以嗎？'])a.equal(f(q,h),null,q);
});
test('a rejected sale or lending the room is not a disposition vote',()=>{
 a.equal(f('商業同業公會應到60、出席39人，不是賣會館，是借給別人用一天，可以嗎？'),null);
});
