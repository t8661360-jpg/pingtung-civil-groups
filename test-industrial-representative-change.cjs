const assert=require('node:assert/strict');
const {route}=require('./industrial-representative-change');
const a=route('我說的是工業同業公會，不是商業公會。代表換人、原代表當理事但公司通知撤換，兩人都到、想用舊委託、現場要改章程和調會費。人票怎麼算、可否繼續當理事、誰可以代理、會費何時能收？');
assert.match(a.summary,/只算新代表一人.*不能繼續擔任/);
const body=(a)=>a.steps.flat().join(' ');
assert.match(body(a),/書面通知公會.*應即解任.*代理一人.*一半.*三分之二出席.*三分之二同意.*主管機關核准後酌增/);
assert.ok(a.refs.every(x=>x.source.includes('pcode=D0050103')||x.source.includes('pcode=D0050104')));
assert.match(body(route('工業同業公會的工廠換掉代表，舊的還是理事，可以自己再帶一張委託書投票嗎？')),/原代表已失資格/);
assert.match(route('同一家工廠新舊兩人都來，公會說資料還沒齊，怎麼知道誰能投票？',a.industrialRepresentativeContext).summary,/資料未齊/);
for(const q of ['商業同業公會不是工業公會，公司換代表，舊代表和新代表到場怎麼算？','換個問題，佳冬鄉有幾個文化團體？','我們有工業同業公會和商業公會，兩個都要改派代表怎麼投票？','工業會的理事資格是什麼？','工業同業公會第一年入會費要怎麼算？']){
 assert.equal(route(q,a.industrialRepresentativeContext),null,q);
}
