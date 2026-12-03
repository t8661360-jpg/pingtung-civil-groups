const test=require('node:test'),a=require('node:assert/strict'),{numeric}=require('./association-recall-address-agenda');
const ordinary='不是自己辭，是我們要罷免他的理事身分。一般協會有80名合格會員，開大會42人出席、27人贊成，夠嗎？能在群組補票嗎、誰保留紀錄、理事長也跟著卸任嗎？';
const trade='更正，其實是商業同業公會，80名合格會員代表，還是只有42到、27票同意。我們是要解除他理事職務，不是公司改派代表，出席、票數、由誰提出、決議沒過能不能改名冊？';
test('association recall: distinguish meeting quorum, higher vote threshold, and attendance wording',()=>{
 const r=numeric(ordinary);a.match(r.summary,/至少41人出席.*至少28票同意.*27票，票數不足/);
 a.match(r.steps.flat().join('\n'),/不能用群組補投/);
 const alt=numeric('一般協會開會員大會要罷免監事，共有80名會員，來了42位，贊成28票，這樣算過嗎？');
 a.match(alt.summary,/至少28票同意；實際28票，人數與票數達門檻，仍要核對正式程序/);
});
test('commercial guild: does not count a quorum failure as vote success',()=>{
 const r=numeric(trade);a.match(r.summary,/至少54人出席；實到42人，出席不足/);
 a.match(r.steps.flat().join(' '),/第66條.*至少8人/);
 a.match(numeric(trade.replace('只有42到、27票','只有54到、36票')).summary,/54人.*至少36票.*達門檻/);
});
test('other organization, chair-only role, ambiguous type, or explicit negative stays out',()=>{
 for(const q of ['合作社有80名社員，罷免理事42人出席、27人贊成',ordinary.replace('一般協會','這個團體'),ordinary.replace('罷免他的理事身分','罷免理事長（同時是理事）'),ordinary.replace('我們要罷免','我們不是要罷免')])a.equal(numeric(q),null);
});
