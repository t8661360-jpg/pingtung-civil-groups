const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./commercial-chamber-join.js');
test('只談公會、兩個申請人、無相符公會與更正均辨識各自主體',()=>{
 const guild=route('是屏東這個同業公會自己還沒進縣裡的商業會，不是問店家；這樣它到底得不得加？');
 a.match(guild.summary,/第63條第2項/);
 const pair=route('兩邊分開說：縣內公會自己沒進縣商業會；屏東一間行號開業，在當地有它這一業的公會。分開講哪邊加哪邊、三個月期限怎麼分、是否同樣會按月罰錢？');
 a.match(pair.summary,/公會本身應加入縣商業會.*一個月內加入該同業公會/);
 a.match(pair.steps[0][1],/商業會報請團體主管機關.*第63條第2項/);
 a.match(pair.steps[1][1],/先以書面通知限期至少三個月.*主管機關另通知三個月.*不是自動按月罰/);
 const updated=route('補個更正：剛說那間屏東行號確實有開業，但本縣沒有跟它業別相符的同業公會，其他情況不變。行號和原本那個屏東縣商業同業公會，誰還是必須加入縣商業會、誰是可以直接加入？');
 a.match(updated.summary,/公會本身應加入.*行號.*應加入屏東縣商業會.*不是自願選項/);
 const firm=route('換新只看那家屏東行號：已開業，本縣沒有其業別的同業公會。在還沒出現相符公會前，是一定得加入縣商業會，還是可以選擇直接加入？');
 a.match(firm.summary,/應加入屏東縣商業會.*第62條/);
 a.equal(firm.steps.length,1);
 a.ok(firm.refs.some(x=>x.source.endsWith('s=219420')));
 for(const q of [
 '一般協會不是商業同業公會，是否一定得加入屏東縣商業會？',
 '換題：屏東行號還沒查到到底有沒有同業公會，應加入縣商業會嗎？',
 '屏東行號未開業，兼營兩種業務，是否一定得加入縣商業會？',
 '縣內同業公會的理事要投票，沒進縣裡的商業會會怎樣？'
 ]) a.equal(route(q),null,q);
});
