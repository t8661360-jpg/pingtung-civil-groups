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

const {exactBoardPetitionCounts,explicitAssociationPetitionClock}=require('./requested-extraordinary-meeting');
const mixedPetition='一般協會理事長不能親自召集，已有5位現任理事（共9位）書面請求臨時理事會。他說簽完找人依章程代理召集和用委託書替理事出席是一樣，都可以。怎麼區分、幾天內開完、若無適任代理應去哪裡？';
const mixedBoard=explicitAssociationPetitionClock(mixedPetition);
assert.match(mixedBoard.summary,/在任 9 人.*5 位.*至少 5 位.*15日內須開完/);
assert.match(JSON.stringify(mixedBoard.steps),/章程所定的代理人依法召集.*本人出席不可用委託書代替.*至少 5 位本人出席/);
assert.match(JSON.stringify(mixedBoard.steps),/找不到合法代理人.*原主管機關/);
const correctedBoard=explicitAssociationPetitionClock('更正：這次有一人不是現任理事，實際只有四位現任理事書面連署，總共九位。還能用已收件後十五日那一條嗎？',mixedBoard.requestedMeetingContext);
assert.match(correctedBoard.summary,/在任 9 人、4 位.*未達.*5 位.*不能啟動15日/);
const colloqBoard=explicitAssociationPetitionClock('我們協會的理事總共九個，五個一起簽書面請頭家加開理事會，他收信不理。多久以前是要開完還是只寄通知？我們能自己叫大家來開嗎？');
assert.match(colloqBoard.summary,/在任 9 人.*5 位.*15日/);
assert.equal(exactBoardPetitionCounts('一般協會有5位現任理事聯名，理事長收到請求，準備加開理事會，何時開完？'),null);
assert.equal(exactBoardPetitionCounts('換題，不是理事會，是一般協會臨時會員大會；100名有效會員有20名書面請求且理事長收到了。這次也是十五日內開完嗎？',mixedBoard.requestedMeetingContext),null);
assert.equal(exactBoardPetitionCounts('普通合作社九個理事五個連署臨時理事會，多久才可自行開？',mixedBoard.requestedMeetingContext),null);

{
 const start=route('普通合作社全體社員80位，有20位書面列出提案與理由請理事會開臨時社員大會。這樣人數夠嗎、等十天是要開完還是發通知？');
 assert.match(start.summary,/80 名社員.*至少 20 人。20 人達/);
 assert.match(JSON.stringify(start.steps),/10日是發召集通知.*七日前.*至少 41 人/);
 const b=route('我們這個合作社八十個人，現在只有十九個簽名，信也已送到。過十天沒有寄通知，可以直接自己叫大家來嗎、還差幾個、怎麼補書面？');
 assert.match(b.summary,/19 人未達，還差 1 人/);
 const corrected=route('更正，是20個社員依法書面請求，不是19。理事會沒在提出後10日內發召集通知，社員能怎麼辦、要把什麼留存、真正開會七天前要不要另外通知、最少幾個人到才能開？',b.requestedMeetingContext);
 assert.match(corrected.summary,/20 人達/);
 assert.match(JSON.stringify(corrected.steps),/先呈報原主管機關.*七日前.*至少 41 人/);
 const oral=route('我們合作社八十一個社員、二十一個人簽名請理事會開會，事情和理由都有寫。人夠不夠，十天是要把會開掉還是先發通知？');
 assert.match(oral.summary,/81 名社員.*至少 21 人。21 人達/);
 const fail=route('更正只有20個社員簽，其他條件不變，全體仍81。即使已過十日未通知，這一次能用呈報後自召嗎，還差幾人？',oral.requestedMeetingContext);
 assert.match(fail.summary,/至少 21 人。20 人未達，還差 1 人/);
 const association=route('再換一題，普通協會不是合作社，在籍80人16人書面請求開臨時會員大會。應由誰召，幾日內開完，逾期能否自行召開，原則幾日前要通知，閉會紀錄何時報原主管機關？',oral.requestedMeetingContext);
 assert.match(association.summary,/30日內沒開完/);
 assert.doesNotMatch(JSON.stringify(association),/普通合作社｜臨時社員大會書面請求/);
 assert.equal(route('信用合作社全體社員81人，21人書面請求臨時社員大會，十日可以自行召開嗎？'),null);
}

{
 const {earlyMemberPetitionClock}=require('./requested-extraordinary-meeting');
 const early=earlyMemberPetitionClock('合作社全體社員81人，21人書面載明提議及理由，要理事會召集臨時社員大會。達法定門檻嗎？理事會10日內要作什麼？');
 assert.equal(early.numericMemberPetition,true);
 assert.match(early.summary,/至少 21 人。21 人達/);
 const follow=earlyMemberPetitionClock('更正只有20個社員簽，其他條件不變，全體仍81。即使已過十日未通知，這一次能用呈報後自召嗎，還差幾人？',early.requestedMeetingContext);
 assert.match(follow.summary,/20 人未達，還差 1 人/);
}

{
 const {earlyMemberPetitionClock:f}=require('./requested-extraordinary-meeting');
 const a=f('普通合作社全體有82名社員，21人聯名書面請求理事會召集臨時社員大會。要幾人、十天內做什麼、開會至少幾個人到？');
 assert.match(a.summary,/82 名社員.*至少 21 人。21 人達/);
 assert.match(JSON.stringify(a.steps),/至少 42 人/);
 const b=f('還是上題，先不要算開完。信早提出且十天沒通知，先向誰呈報、能不能自行召集、通知幾日前、只寫時間地點夠嗎、票數要照連署計嗎？',a.requestedMeetingContext);
 assert.match(JSON.stringify(b),/先呈報原主管機關.*七日前.*不算同意票/);
 const creditChange=f('不是普通合作社，是信用合作社。全體82社員有21人書面請求臨時社員大會，十日要照搬嗎？',a.requestedMeetingContext);
 assert.match(creditChange.summary,/信用合作社.*不要直接用普通合作社/);
 assert.equal(creditChange.requestedMeetingContext,null);
 const d=f('另起一題，普通合作社不是信用合作社。全體社員82、21人正式書面寫理由及議案，理事會收到並十天沒發召集通知。請問臨時社員大會怎麼開、最低出席、普通決議實到42人要幾票？');
 assert.match(JSON.stringify(d.steps),/至少 42 人.*至少 22 票/);
}

{
 const early=require('./requested-extraordinary-meeting').earlyMemberPetitionClock;
 const credit=early('更正，不是普通合作社，是信用合作社。照剛才社員83人和21人聯名，遇董事會沒動靜能不能直接照普通合作社做？要先問哪一個機關，不要給我一般合作社的窗口。');
 require('node:assert/strict').match(credit.summary,/信用合作社.*不要直接用普通合作社/);
 require('node:assert/strict').match(credit.steps[0][1],/金管會.*縣市政府.*金融監理/);
 for(const q of [
  '我們普通合作社的監事翻帳看到有問題，想找社員來開一次臨時大會，得先找四分之一的人簽名喔？',
  '不是社員揪人請求開會。我們是一般合作社，現在是監事看帳後認為有必要要開社員大會，是不是還要先有社員四分之一聯名？',
  '另問，我不是信用合作社也不是要用社員聯名，是普通合作社的監事查帳發現問題，想自己召開臨時社員大會。要先湊到社員四分之一嗎？要多久前通知、可以只口頭說一聲嗎？'
 ]){
  const r=early(q);
  require('node:assert/strict').match(r.summary,/監事為執行監查.*不必先湊/);
  require('node:assert/strict').match(r.steps[0][1],/七日前.*書面/);
 }
 const other=early('信用合作社存款利率跟銀行一樣嗎？');
 require('node:assert/strict').equal(other,null);
}
