const a=require('node:assert/strict'),{route,plainAssociationMemberRequest:f}=require('./requested-extraordinary-meeting.js');
for(const q of [
 '換個話題，我們是一般協會，不是合作社；理事一直不願召會員大會，會員要怎麼請開會、送到誰手上、過多久才能找縣府？',
 '我們是一般協會，不是合作社，理事長不肯開會員大會，會員要找哪些人連署、紙本送哪裡、要等多久？',
 '不是信用合作社喔，是一般協會。會長一直不讓會員開大會，我們大概要多少人才可以一起寫信請他開，信收了他還不開該去哪？',
 '我們一般社團，不是商業會或合作社。會員想臨時開會，先給理事長嗎？幾個人要一起寫，超過多久沒開成可找主管機關？'
]){
 const out=f(q);a.match(out?.summary??'',/五分之一.*30日內/);a.match(JSON.stringify(out.steps),/雙掛號.*實際收到|雙掛號.*30日從理事長收到/);
 a.match(route(out.choices[0].question,out.requestedMeetingContext).summary,/30日/);
 a.match(route(out.choices[1].question,out.requestedMeetingContext).summary,/民法第51條/);
}
for(const q of ['我們是普通合作社，社員連署開臨時社員大會，能用協會五分之一嗎？','不是問開會，是一般協會大會會議紀錄何時送','一般協會已在法院登記，會員連署要叫理事開大會，過多久能找縣府'])a.equal(f(q),null,q);
a.equal(f('我們是一般協會，只有縣府立案，會員想臨時開會，怎麼連署、寄給誰、要等多久？')?.choices,undefined);
