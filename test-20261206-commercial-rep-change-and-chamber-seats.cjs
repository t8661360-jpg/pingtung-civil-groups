const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./commercial-rep-change-and-chamber-seats');
const example='A商業同業公會，甲會員公司已正式改派代表，原代表做理事，公司會籍是否還在、新代表能否接理事、原席次如何補？B縣商業會，乙公司直接入會，負責人和經理能否同時各占一名代表，還能再派第三位同事嗎？';
test('formal change, company membership, officer vacancy, and other chamber delegate count',()=>{
 const a=route(example);
 for(const w of [/公司不會只因改派代表而退會/,/不能直接接任/,/已正式派定/,/應即解任，由候補/])assert.match(a.steps[0][1],w);
 assert.match(a.steps[1][1],/只派一位，由負責人或經理人/);
});
test('oral representation swap is not admission, and distinguish future proposal',()=>{
 const a=route('我們公會是商業同業公會，公司確定把出去參加會議的那個人換掉了。新人會直接接舊理事位子嗎？公司還是會員嗎？');
 assert.match(a.summary,/不能直接接任/);
 const b=route('只更正A公會的甲公司現在只是考慮換代表，尚未正式改派。B縣商業會的乙公司派兩人問題不變。甲目前原理事需要讓位嗎？乙還是能派兩人嗎？',route(example).commercialRepChangeSeatsContext);
 assert.match(b.steps[0][1],/尚未正式派定.*不能只因.*立即解任/);
 assert.match(b.steps[1][1],/只派一位/);
});
test('the chamber does not use the same quota for organizations and direct companies',()=>{
 assert.match(route('我們縣商業會，乙公司是直接會員，可以同時派兩個代表嗎？').summary,/只派一位/);
 assert.match(route('換題：商業同業公會自己是縣商業會的團體會員，不是直接加入的公司。出席代表名額是看經費比例與章程，還是一律一人？').summary,/負擔經費的比例.*章程/);
 assert.equal(route('普通協會，不是商業同業公會，代表幾人？'),null);
 assert.equal(route('縣商業會未入會的公司，能派兩人去參加嗎？'),null);
});

test('change of company head does not by itself settle existing guild officer status',()=>{
 const a=route('原公司還沒正式改派，但商業同業公會的會員公司換了負責人，舊代表已卸任理事嗎？');
 assert.match(a.summary,/不能直接判定原代表已解任.*是否仍符合代表資格.*現任職員.*縱未改派.*應即解任/);
 assert.match(route('商業同業公會會員公司變更負責人，原代表還是經理人，他的監事位子怎麼辦？').summary,/仍具資格且尚未派定新代表/);
 assert.match(route('商業同業公會會員公司換了負責人，也已正式改派新代表，舊代表的理事位子怎麼辦？').summary,/已正式派定.*應即解任/);
 assert.equal(route('工業同業公會公司變更負責人，原代表的理事位子怎麼辦？'),null);
});
