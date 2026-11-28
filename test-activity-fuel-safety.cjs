const assert=require('node:assert/strict'),reply=require('./activity-fuel-safety.js');
const original=[
 ['活動中心開著瓦斯熱水器，裡面兩個人同時頭暈想吐，現在先打給誰？','疑似一氧化碳'],
 ['協會煮食時門窗都關著，大家頭痛，還有一個人留在裡面叫不醒；要先開開關、還是離開再打119？','疑似一氧化碳'],
 ['不是有人中毒，是這週想借密閉場地用木炭保暖，協會要怎麼先問場地安全？','密閉場所不要用炭火'],
 ['我們不知道是聞到瓦斯味、大家突然頭暈，還是只有想做設備檢查；先分情況，不要我等回報。','不用等選單'],
 ['長輩說是住家地震，沒有在辦活動，剛搖完，聞到瓦斯味，要先打電話嗎？','聞到瓦斯味'],
 ['突然頭暈想吐，沒聞到瓦斯味，我們室內正在用燃氣熱水器，現在怎麼辦？','疑似一氧化碳'],
 ['打119還是先在裡面開燈？活動中心現在聞到瓦斯味，旁邊還有人頭暈。','聞到瓦斯味']
];
for(const [question,title] of original){
 const ans=reply(question); assert(ans?.title.includes(title),[question,ans?.title]); assert(ans.refs.length>0);
}
const uncertain=reply(original[3][0]);assert.equal(uncertain.choices.length,3);
uncertain.choices.forEach((c,i)=>assert(reply(c.question).title.includes(['疑似一氧化碳','聞到瓦斯味','密閉場所不要用炭火'][i])));
const follow='補充：現場已經撤離、患者也已送醫，我只想知道先不要回去，和誰確認可以重開？';
assert.equal(reply(follow),null);
assert.match(reply(follow,true).title,/已撤離/);
assert.match(reply(original[0][0]).summary,/不要未受防護就回去/);
assert.match(reply(original[4][0]).summary,/室外安全處/);
for(const q of ['協會收到瓦斯費發票，補助要怎麼核銷？','志工在操場跑完現在頭暈想吐，要先打119嗎？','會員大會當選的理事未就任想退，有候補怎麼辦？','協會辦餐會有人吃花生後頭暈想吐','活動中心水費和瓦斯費怎麼記帳？','手機被水沖走，沒有人落水']) assert.equal(reply(q),null);
console.log('PASS fuel safety classification, order, choices, negation, re-entry context and adjacent exclusions');
