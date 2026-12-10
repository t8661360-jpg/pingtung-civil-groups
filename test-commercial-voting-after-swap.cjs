const test=require('node:test'),a=require('node:assert/strict'),{votingAfterSwap:f}=require('./commercial-rep-change-and-chamber-seats');
test('voting changes at a valid designation, not merely discussing a new rep',()=>{
 a.match(f('商業同業公會公司的成年現職員工可當會員代表嗎？換人後前一位何時沒資格？').summary,/有效派定.*喪失/);
 a.match(f('縣商業同業公會會員是公司，不是縣商業會。老闆換派現在公司的同事，原本那位還能在會裡投票嗎？').summary,/不能再/);
 a.match(f('商業同業公會公司還沒正式改派，舊代表可以投票嗎？').summary,/尚未有效派定.*不能因此認定/);
});
test('mixed chamber member types do not inherit the ordinary company rule',()=>{
 const s=JSON.stringify(f('同日兩場，縣商業同業公會的行號改派成年現職職員，舊代表有沒有票、新代表一人幾票？縣商業會的團體會員由誰選派代表、如果是直接加入的公司又誰派？'));
 for(const w of [/不能再用原代表身分投票/,/每人各有一權/,/該團體產生/,/負責人或經理人充任/])a.match(s,w);
});
test('explicit correction, true member, and neighboring routes',()=>{
 a.match(f('更正，第一場不是換現職職員，是改派已離職且不是負責人或經理人的前同事，這個人可以當商業同業公會代表嗎？').summary,/不能.*離職/);
 a.match(f('換題，縣商業同業公會自己加入縣商業會，會員是公會還是公會選派到商業會的個人？').summary,/會員是公會/);
 for(const q of ['我們不是商業同業公會，公司改派舊代表怎麼投票？','縣商業會公司的代表想換人，舊代表能投嗎？','商業同業公會公司代表書面委託代理怎麼投票？'])a.equal(f(q),null);
});

test('same county guild: active delegate and authorized board cap stay separate',()=>{
 const {votingWithCountyCap:g}=require('./commercial-rep-change-and-chamber-seats'), {route:c}=require('./commercial-county-board-seat-caps');
 let x=g('縣商業同業公會公司的新代表已正式改派，舊代表能投嗎？另問這個縣公會有效會員代表50人，理事可以有23席嗎？',c);
 a.match(x.summary,/不能再用原代表身分投票/);a.match(x.summary,/理事最多21席.*23席，超過/);
 x=g('縣商業同業公會公司還沒正式改派，舊代表可以投票嗎？再問同一個縣公會代表40人，理事可以設20席嗎？',c);
 a.match(x.summary,/尚未有效派定/);a.match(x.summary,/最多20席.*20席，未超過/);
 a.equal(g('縣商業同業公會公司的新代表已正式改派，舊代表能投嗎？另問縣商業會會員代表50人，理事可以有23席嗎？',c),null);
});
