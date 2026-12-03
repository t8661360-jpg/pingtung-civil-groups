const test=require('node:test'),a=require('node:assert/strict'),{route,registryMeeting}=require('./association-court-representation');
const exclusion=[
 '換個問題，法人協會開臨時會，要改章程又要換人，請說明誰召集、開會通知的方式、用哪天算、可否臨時加案、會員代理、出席、票數、會議紀錄、名冊、縣府與法院怎麼分。',
 '法院登記的協會臨時會員大會改章程，會員不在可委託誰出席？議案要報哪裡？',
 '不是去法院辦登記那一關，先問協會會員大會修章怎麼計委託出席及票數。'
];
test('in-meeting proxy and court registration do not establish a lawsuit',()=>{
 for(const q of exclusion)a.equal(route(q),null,q);
});
test('genuine proceeding with governance background still routes to court',()=>{
 for(const q of [
   exclusion[1]+' 另外協會收到法院的傳票，總幹事能否代替理事長出庭？',
   '法院登記的協會開臨時會修章，收到法院調解通知，總幹事能代表協會簽和解嗎？',
   '在法院登記的協會會員大會議程先不談；郵局領法院信件能委託總幹事嗎？'
 ])a.match(route(q)?.category??'',/法院通知與代表/,q);
});
test('targeted meeting answer covers the steps without assuming already-known or unknown facts',()=>{
 const unknown=registryMeeting(exclusion[0]);
 a.match(unknown.summary,/先確認.*會員.*理事會.*法人登記證書/);
 assertSteps(unknown,/五分之一/,/會前15日/,/四分之三/,/三分之二/,/閉會後30日/,/核備/,/登記法院/);
 const known=registryMeeting(exclusion[1]);
 a.doesNotMatch(known.summary,/請先確認是否已領|換人/);
 assertSteps(known,/書面委託/,/每人限代理一人/);
 a.equal(registryMeeting(exclusion[1]+' 這場有84人、43人到場32票，夠嗎？'),null);
 a.equal(registryMeeting(exclusion[1]+' 另收到法院傳票要出庭。'),null);
});
function assertSteps(ans,...patterns){
 for(const r of patterns)a.match(JSON.stringify(ans.steps),r);
}
test('different daily phrasing still distinguishes meetings, proxies and registry',()=>{
 for(const q of [
 '法院登記的協會開臨時會要修章，會員能委託出席嗎，紀錄報縣府跟法院怎麼分？',
 '我們協會有法院法人證書，臨時會員大會改章程，沒到場有委託書，會後要送縣府還是法院？',
 '法人協會的臨時大會想改章程，不能親自來要人代理，後續縣府備查跟法院登記怎麼分？'
 ]){a.equal(route(q),null);assertSteps(registryMeeting(q),/書面委託/,/核備/,/登記法院/);}
});
