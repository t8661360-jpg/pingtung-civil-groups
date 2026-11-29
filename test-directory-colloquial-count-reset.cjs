'use strict';
const assert=require('node:assert/strict');
const {query,response}=require('./directory-count-intent');
const {rows,meta}=require('./data/directory.json');
const towns=['佳冬鄉','林邊鄉','潮州鎮','內埔鄉'];
const cats=[['學術文化團體',/文化|藝文|學術/],['慈善團體',/慈善|公益/],['體育運動團體',/體育|運動|健行/]];
const old=query('佳冬鄉文化類團體目前有幾個，只看存續？',towns,cats);
assert.equal(old.scope,'live');
for(const s of ['換個題目，林邊鄉目前有幾個團體？','我想換一個題目：想查林邊鄉有幾個團體？','換個題目想查林邊鄉有幾個團體？','另一個題目，林邊鄉有多少團體？']){
 const p=query(s,towns,cats,old);assert.deepEqual(p.regions,['林邊鄉']);assert.equal(p.filters[0].key,'all');
 assert.match(response(s,p,rows,meta).summary,/林邊鄉｜全部名冊類別：存續 71 個/);
}
const gone='換一個題目，林邊鄉有幾個團體？連解散的也算。';
const g=query(gone,towns,cats,old);assert.equal(g.scope,'all');
assert.match(response(gone,g,rows,meta).summary,new RegExp('含已解散 '+rows.filter(r=>r.d==='林邊鄉').length+' 個'));
const cultural='換個題目，想查佳冬鄉文化類團體有幾個？';const a=query(cultural,towns,cats,old);
assert.match(response(cultural,a,rows,meta).summary,/學術文化團體：存續 5 個/);
const two='換個題目，內埔鄉文化和慈善類團體各有幾個，資料哪天更新？';
assert.deepEqual(query(two,towns,cats,old).filters.map(f=>f.name),['學術文化團體','慈善團體']);
const unknown='換個題目，潮州鎮目前有幾個健走類團體？';
const p=query(unknown,towns,cats,old);
assert.equal(p.kind,'unsupported');assert.equal(p.name,'健走類');
assert.match(response(unknown,p,rows,meta).summary,/不會把它算成 0/);
assert.equal(query('換個題目，佳冬鄉文化類團體要怎麼成立？有幾個發起人？',towns,cats,old),null);
assert.equal(query('佳冬鄉有幾個叫「換個題目，文化協會」的？',towns,cats,old),null);
assert.equal(query('換個題目，佳冬鄉文化協會有幾個會員？',towns,cats,old),null);
assert.equal(query('換個題目，佳冬鄉文化協會理事會要過半嗎？',towns,cats,old),null);
