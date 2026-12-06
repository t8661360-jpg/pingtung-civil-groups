'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const f=require('./association-first-board-term.js');
const half='一般協會8月1日大會改選閉會，8月10日合法首次理事會，8月12日首次監事會。理監事任期和大會會議紀錄報備各怎麼起算？';
test('同時回答任期與閉會紀錄；各自日期和法源都不能丟',()=>{
 const a=f(half);
 assert.match(a?.summary,/都從8月10日/);
 assert.match(a.summary,/紀錄從8月1日.+閉會後30日/);
 assert.deepEqual(a.refs.map(r=>r.title.includes('第12條')),[false,true]);
 const b=f('不是商業公會，是一般協會。八月一日會員大會改選閉會，八月十日合法首次理事會，八月十二日首次監事會；各何時起算任期、首次會議通常哪段時間、年度大會紀錄多快報備、改選職員名冊要不要另外核備？');
 assert.match(b?.summary??'',/8月10日.+紀錄從8月1日/);
 assert.match(JSON.stringify(b?.steps),/第7日起至第15日內.*名冊異動/);
});
test('只更正首理日期不改閉會；新題不把舊日期套入',()=>{
 const a=f(half);
 const b=f('只更正第一次合法理事會是8月9日，大會紀錄報備起算變不變？',a.firstBoardTermContext);
 assert.match(b?.summary??'',/8月9日.+紀錄從8月1日/);
 assert.match(JSON.stringify(b?.steps),/起算日沒有變/);
 assert.equal(f('換新題：普通合作社年度書類經社員大會承認後何時報備？',b.firstBoardTermContext),null);
 assert.equal(f('只更正第一次合法理事會是8月9日，大會紀錄報備起算變不變？'),null);
});
test('缺實際首理日期，先答閉會紀錄，不用流會或選舉日猜',()=>{
 const a=f('一般協會8月1日會員大會改選閉會，8月10日第一次理事會流會，監事會8月12日早已開。理事監事的任期從何時算，大會紀錄多久要報備？');
 assert.match(a?.summary??'',/只需確認那場理事會實際依法開成的日期.+紀錄從8月1日/);
 assert.doesNotMatch(a.summary,/都從8月10日/);
 assert.equal(f(half.replace('一般協會','商業同業公會')),null);
});
