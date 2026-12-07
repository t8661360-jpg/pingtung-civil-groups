const assert=require('assert');const {route}=require('./commercial-chamber-join.js');
for(const q of ['商業同業公會未加入商業會會有罰則嗎','商業同業公會一定要加入商業會會員嗎','商業公會沒加入商業會會怎樣','同業公會不加入商業會有處分嗎','商業同業公會可以不加入商業會嗎','商業公會要不要加入縣商業會'])assert(route(q),q);
for(const q of ['公司沒加入商業同業公會會被罰嗎','公司可以直接加入商業會嗎','商業同業公會加入商業會要派幾位代表','工業同業公會要加入工業會嗎','商業同業公會會費沒繳會怎樣','沒有公會的行號要加入商業會嗎','商業同業公會不得拒絕公司入會嗎'])assert(!route(q),q);
console.log('commercial-chamber-join OK');

const neg='不是問店家啦，我說我們這個縣內的商業同業公會，要不要加縣商業會？';
assert.match(route(neg).summary,/由商業會報請主管機關/);
assert.match(route('不是問店家，我們這個同業公會自己要不要加入屏東縣商業會？沒入會要給誰處理？').summary,/第63條第2項/);
const mix=route('同縣兩類會員都沒入會：一個是有相符公會的商號，一個是商業同業公會本身。各應向誰入會、最先誰動作、哪一類才有公司罰鍰？');
assert.match(mix.steps[0][1],/相符同業公會.*先書面通知至少三個月.*1,500元至10,000元/);
assert.match(mix.steps[1][1],/商業會報請團體主管機關.*第63條第2項.*第67條/);
const no=route('屏東商業同業公會沒加入縣級商業會，另一家公司在縣內沒有相符公會；不入會兩邊要怎麼通知、期限、逾期後果、誰做處分、誰可成為縣商業會的直接會員？');
assert.match(no.steps[0][1],/無相符公會.*第55條第2款.*直接會員/);
assert.equal(route('普通協會要不要依商業團體法裁罰沒加入的公司？'),null);

assert.match(route('本縣已有對應同業公會。一間剛開業的登記行號跟那個公會本身，各要加入哪個團體？各適用哪一條？').summary,/已有相符公會.*公會本身加入/);
assert.match(route('同一縣有一家登記行號和一家商業同業公會沒加入各自應加入的團體，兩條流程先由誰通知、期限和結果分別是什麼？能用公司罰鍰罰公會嗎？').steps[1][1],/不能直接套/);

{
 const oral=route('不是行號，我問的是公會自己，還沒入縣商業會會怎樣？');
 assert.match(oral.summary,/第63條第2項/);
 assert.match(route('我是問公會自己要不要入縣商業會，不是店家要不要入公會啦。').summary,/第63條第2項/);
 const noGuild=route('更正，不是自己不願入會，而是這家屏東公司的業別根本沒有相符的公會，也不是公會自身要不要加入。這家公司要加入縣商業會嗎？');
 assert.match(noGuild.summary,/縣（市）商業會.+第55條第2款/);
 assert.match(noGuild.steps[0][1],/第63條第1項/);
 const hasGuild=route('換題：同一個縣已有合法商業同業公會，只有公司尚未加入公會，沒有任何公會沒加商業會。這要走哪個規則？');
 assert.match(hasGuild.summary,/開業後一個月內加入該公會/);
 assert.match(hasGuild.steps[0][1],/第63條第1項/);
 assert.equal(route('換題：我們公司還沒查到到底有沒有同業公會，應加入縣商業會嗎？'),null);
 assert.equal(route('換題：一般協會不是商業同業公會，也要加入縣商業會嗎？'),null);
}
for(const q of [
 '本縣有登記也實際開店，行業在屏東縣內確實沒有對應商業同業公會，是否應加入縣商業會？',
 '我們這行屏東沒有公會可以入，我店在縣內有登記也有營業，現在是不是改加入屏東縣商業會？'
])assert.match(route(q).summary,/第55條第2款/,q);

assert.match(route('咱們同行已經組好公會了，我是問公會自己啦，要不要進縣商會？').summary,/第63條第2項/);
for(const q of [
 '不是問店家入公會。縣商業會有兩個問題：A 公會要不要加縣商業會？B 公司目前不知道當地有沒有同業公會，兩種情形各是加入誰？',
 '同一縣有甲公會沒入縣商業會，乙公司已開業但不知當地是否有對應公會。請分答甲加入誰、甲逾三個月的處理、乙有對應公會時的對象與期限、確無時能否直接入縣商業會、不能把哪項罰鍰套到甲。'
]){
 const a=route(q);
 assert.match(a.summary,/仍不清楚.*開業後一個月.*第55條第2款.*公會本身.*不套公司的罰鍰/);
 assert.match(JSON.stringify(a.steps),/1,500元至10,000元.*第63條第2項及第67條/);
}
assert.equal(route('公司在縣商會的代表有幾位，可以同時上場嗎？'),null);
