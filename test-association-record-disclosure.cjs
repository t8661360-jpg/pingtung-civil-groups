const assert=require('node:assert/strict'),fs=require('node:fs'),f=require('./association-record-disclosure.js');
const original='協會開會員大會前想把含電話住址的名冊、簽到簿、委託書、會費紀錄、理監事候選資料、個別投票內容、監事查帳照片、未成年志工資料、活動醫療證明和申訴單全部上網，會員說他只是想查章程和決議，怎麼分開處理？';
const r=f(original);
assert.match(r.summary,/不應把這些資料整批公開/);
assert.match(r.steps.flat().join(' '),/名冊不等於網路公告/);
assert.match(r.steps.flat().join(' '),/無記名選票和投票人對應/);
assert.match(r.steps.flat().join(' '),/醫療證明可能涉及第6條個資/);
assert.match(r.steps.flat().join(' '),/查帳不等於把財務原件公開/);
assert.ok(r.refs.some(x=>x.source.endsWith('flno=6')));
assert.match(f('不是要放網路，我只想受理會員在現場查章程與會議決議。',r.associationDisclosureRecordContext).title,/會員現場查閱/);
assert.match(f('協會會員想看會員資格名冊，聯絡電話和住址能整批寄給所有會員嗎？').title,/不要把/);
assert.match(f('有人想公開未成年志工的醫療證明和姓名，我們是一般協會，想放出來證明服務出席，這個到底可不可以？').steps.flat().join(' '),/不能當成一般會務附件上網/);
const guild=f('不是社區協會，是商業同業公會。把會員代表和出席名單附在上網的會議紀錄裡，還有個別的表決選票，這樣可以嗎？');
assert.ok(guild);
assert.equal(guild.associationDisclosureRecordContext.ordinary,false);
assert.ok(!guild.refs.some(x=>x.source.includes('D0020094')));
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/renderAnswer\("會務資料查閱與公開範圍",associationDisclosureRecord\);return;/);
assert.ok(html.indexOf('const associationDisclosureRecord=') < html.indexOf('const youthParticipation='));
for(const q of ['新題，理事會會議紀錄要保存幾年？','協會志工來服務能開時數證明嗎？','協會可以提供章程下載嗎？','合作社清算何時可退股？'])assert.equal(f(q,r.associationDisclosureRecordContext),null,q);

{
  const routeVisit=require('./association-record-disclosure.js');
  const cases=[
  "我們是縣府立案的一般協會，我還是會員。想看監事會到底決定怎麼查帳，不要地址和簽到，只給我縣府收件號，這樣就算有讓我看嗎？",
  "不是監事會，是理監事一起開的；我只要在會址看決議，不拿副本。",
  "我還是協會正式會員。縣府有大會的備查號，但我只想看協會理事會如何處理我的費用申訴，不看別人的姓名或簽到、不拿副本、不要求看原始收據。縣府的號碼能代替查閱嗎？",
  "更正，這次要查的是監事會的決議，不是理事會；地點可以就約協會嗎？",
  "我是一般協會現任會員，會員大會決議我只想查閱，其他人的電話和簽到我不要；協會只回給我一個備查函號，這樣算有給我看？",
  "一般協會我是現任會員，想查閱理事會決議，不看簽到，也不要影印。",
  "在一般協會，我是正式會員，備查號有了，我不是要調原始帳本，只看監事會紀錄，請問要向誰看？",
  "換個問題，合作社自請退社，出資要什麼時候結算？",
  "我已經退會，不是現任會員，想看一般協會會員大會紀錄，不看其他姓名。",
  "我是一般協會的會員，要向縣府申請它已收到的會員大會紀錄，不要簽到表，如何補件？",
  "我們一般協會想把大會決議、會員的姓名、電話和簽到簿全貼上網，可以嗎？",
  "我還是商業同業公會會員，只看會員大會決議，不用地址和簽到，備查號可以代替嗎？",
  "我是一般協會現任會員，希望取得監事會查帳的原始銀行及付款憑證，不是要看會議決議。"
];
  const target=['監事會','理監事聯席會議','理事會','監事會','會員大會','理事會','監事會'];
  let context;
  for(let i=0;i<cases.length;i++){
    const result=routeVisit(cases[i],context);
    context=result?.associationDisclosureRecordContext;
    if(i<target.length){
      require('node:assert/strict').equal(result?.questionState?.focus,'association-member-meeting-minute-visit');
      require('node:assert/strict').equal(context.minuteKind,target[i]);
      require('node:assert/strict').match(result.summary,/函號或收件號不是實際提供查閱/);
      require('node:assert/strict').match(result.steps[1][1],/不因遮蔽而妨礙法定查閱/);
    }else{
      require('node:assert/strict').notEqual(result?.questionState?.focus,'association-member-meeting-minute-visit');
    }
  }
  require('node:assert/strict').notEqual(routeVisit('改成理事會只看決議',null)?.questionState?.focus,'association-member-meeting-minute-visit');
  require('node:assert/strict').notEqual(routeVisit('我是一般協會現任會員，想看大會決議，不看簽到也要公開會議紀錄',null)?.questionState?.focus,'association-member-meeting-minute-visit');
}
