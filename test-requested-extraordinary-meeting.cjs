const {route}=require('./requested-extraordinary-meeting');
const assert=require('node:assert/strict');
const a=route('協會不是理事長不肯改選，是他拒絕開臨時會員大會。四分之一有簽名、理事會沒決議，能不能自己發通知？');
assert.match(JSON.stringify(a),/會員聯署達門檻，也不能自行發.*五分之一.*雙掛號.*30日從理事長收到.*指定理事/);
const follow=route('更正，是全體有80名會員，20個想要求臨時大會，理事長收到書面後過了30天還沒召開，縣府或會員本人誰能召集？',a.requestedMeetingContext);
assert.match(JSON.stringify(follow),/至少需 16 人；20 人達到/);
const c=route('普通合作社不是協會，社員要臨時大會，不是重選人。四分之一寄書面，理事會十天都沒發通知，可以直接發還是要先呈報？',follow.requestedMeetingContext);
assert.match(JSON.stringify(c),/10日內沒發召集通知.*先呈報主管機關.*七日前/);
assert.doesNotMatch(JSON.stringify(c),/D0050091/);
const m=route('換題：一般協會的監事有三人，兩人簽名請監事會召集人開臨時監事會，通知對方哪一天算、是不是用會員大會的30天？',c.requestedMeetingContext);
assert.match(JSON.stringify(m),/監事會由監事會召集人.*15日內開完.*2 人符合過半數/);
const under=route('一般社會團體80位會員只有15個寫信連署，理事會什麼都沒做，能要求臨時會員大會嗎？');
assert.match(JSON.stringify(under),/15 人未達門檻/);
const menu=route('有書面連署請求開臨時會議，召集人不發通知怎麼辦？');
assert.equal(menu.choices.length,4);
for(const [i,w] of [/30日/,/15日/,/10日/,/共同署名/].entries())assert.match(route(menu.choices[i].question,menu.requestedMeetingContext).summary,w);
for(const q of ['一般協會會員要提罷免案，書面連署向誰提出？','信用合作社社員要求臨時大會四分之一書面連署','普通合作社例行社員大會提前幾天通知？','一般協會臨時會員大會平時需要幾天前通知？','商業同業公會請求開臨時大會'])assert.equal(route(q,c.requestedMeetingContext),null,q);
console.log('petition thresholds, competent convener and dates passed');

const board=route('普通合作社有五個監事，三個寫信要開臨時監事會，主席收到十五天還沒開，不是社員大會。這三個人能自己開？怎麼通知和推主席？');
assert.equal(board.requestedMeetingContext.group,'coopboard');
assert.match(JSON.stringify(board),/共同署名.*互推.*雙掛號寄合作社社址.*副知主管機關備查/);
assert.doesNotMatch(JSON.stringify(board),/D0050091/);

const correction=route('更正為一般人民團體協會，監事過半書面連署，召集人拒絕十五天，這次是監事會而不是臨時大會。也能共同署名自己開嗎？',board.requestedMeetingContext);
assert.equal(correction.requestedMeetingContext.group,'board');
assert.match(JSON.stringify(correction),/監事會由監事會召集人.*主管機關依人民團體法第32條/);

const same=route('補充：不是主席公司地址收件，是雙掛號寄到合作社社址、已拿回執。有人說還是等主管機關指定監事，合作社要先報哪一份，最後開會再報哪一份？',board.requestedMeetingContext);
assert.equal(same.requestedMeetingContext.group,'coopboard');

const denied=route('我們沒有法人登記，只有縣府立案，不是合作社。理事長一直不開會員大會，會員要連署、調前一次決議，也想撤換理事長，寄給誰、又要等多久？');
const body=x=>JSON.stringify(x);
assert.equal(denied.requestedMeetingContext.group,'assembly');
assert.match(body(denied),/五分之一/);assert.match(body(denied),/30日/);assert.match(body(denied),/雙掛號/);
assert.match(body(denied),/紀錄另行申請/);assert.match(body(denied),/換負責人不是/);
const unconfirmed=route('我們不是合作社，是一般協會，而且理事長不開會員大會，會員要怎麼合法連署提議？');
assert.equal(unconfirmed.choices.length,2);assert.match(body(unconfirmed),/十分之一/);
assert.equal(route(unconfirmed.choices[1].question,unconfirmed.requestedMeetingContext).requestedMeetingContext.group,'corporate');
assert.equal(route(unconfirmed.choices[0].question,unconfirmed.requestedMeetingContext).requestedMeetingContext.group,'assembly');
assert.equal(route('換題，合作社一年開幾次社員大會？',denied.requestedMeetingContext),null);
