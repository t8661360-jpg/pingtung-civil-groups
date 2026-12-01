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

{
  const check = require('node:assert/strict');
  const route = require('./association-record-disclosure.js');
  const cases=[
  "協會的現任會員想翻臨時大會已記載的決議，個資不用給我，也不是要調縣府資料，自己能約去看嗎？",
  "更正，這是監事會紀錄而不是臨時大會，能不能先指定那筆核銷決議、不要在會員群貼姓名、許可函號本身算查閱嗎？",
  "一般協會已經開完理事會了，我是現任會員，想看對年費標準的決議而不需要完整姓名，找協會還是找縣府？",
  "更正不是理事會，而是臨時會員大會。我只想抄自己的那一段，不拿原案和別人的個資。",
  "一般協會現任會員問的不是簽到，我只要臨時大會上通過的決議，可以去協會看嗎？",
  "我們縣府立案的一般協會我還是正式會員，想看監事會決定先核對哪一筆款，已經閉會但我不要其他人的電話、姓名、簽到、代墊收據，也不打算拍照；有人只回覆承辦收件號，我是否應等縣府回覆？",
  "一般協會會員只要臨時大會的已通過決議，不用其他會員的住址，去會址翻紀錄可以嗎？",
  "換個問題，信用合作社社員要找公開財務報表，不必調個別貸款明細。",
  "一般協會要把臨時大會決議和會員的姓名、簽到表整份上網，適合嗎？",
  "我們商業同業公會會員要看臨時大會的決議，不要簽到表。",
  "我不是現任會員了，一般協會的決議說要除名，想看上次臨時大會紀錄，不用其他個資。",
  "一般協會現任會員，想直接向縣府申請已經收過的臨時會員大會紀錄，不看住址。",
  "一般協會的現任會員想查閱自己填的通訊地址，不是查閱臨時大會決議，也不需要別人的電話。"
];
  const wanted=['臨時會員大會','監事會','理事會','臨時會員大會','臨時會員大會','監事會','臨時會員大會'];
  let previous;
  for (let i=0;i<cases.length;i++){
    const r=route(cases[i],previous);
    previous=r?.associationDisclosureRecordContext;
    if(i<wanted.length){
      check.equal(previous?.minuteKind,wanted[i]);
      check.match(r.summary,/不能代替讓會員查閱/);
    }else check.notEqual(r?.questionState?.focus,'association-member-meeting-minute-visit');
  }
  check.equal(route(cases[1],null),null);
  check.notEqual(route('更正，臨時大會不是監事會，想改開會地點',route(cases[0]).associationDisclosureRecordContext)?.questionState?.focus,'association-member-meeting-minute-visit');
  check.notEqual(route('一般協會的現任會員想查看臨時大會決議，其他資料不用，還要把全份照片上網',null)?.questionState?.focus,'association-member-meeting-minute-visit');
}
const salaryPrivacy=require('./association-record-disclosure').salaryRecordDisclosure;
const salaryAssert=require('node:assert/strict');
const privacyQ='一般協會不是商業公會，監事會問去年報帳有一筆薪資，會員要看決議能不能把全員逐筆薪資上網、普通會員要找縣府還是協會？';
const salaryA=salaryPrivacy(privacyQ);
const salaryText=[salaryA.summary,...salaryA.steps.flat()].join(' ');
salaryAssert.match(salaryText,/不要把可辨識員工.*不必等主管機關回函/);
salaryAssert.match(salaryText,/會長、理事長或大會同意.*不等於可代替/);
salaryAssert.match(salaryText,/監事會依職權查核.*核對必要的帳簿/);
salaryAssert.match(salaryText,/在會址出示證件或用會員資料核對/);
salaryAssert.ok(salaryPrivacy('補充，會員大會表決同意公布員工薪資和私人的電話，還能放公開群組嗎？',salaryA.associationDisclosureRecordContext));
for(const q of ['一般協會會員只看監事會決議，不公開員工薪資，也不傳證件，向誰查？','我們是一般協會，只有不能辨識個人的薪資總額，想對外公布，不含姓名、簽到或電話。必要程序是什麼？','我們是勞動合作社，不是一般協會，社員要閱覽年度財報，能不能公開職員薪資？'])salaryAssert.equal(salaryPrivacy(q,salaryA.associationDisclosureRecordContext),null,q);
salaryAssert.match(salaryPrivacy('一般協會理事長已同意把未遮蔽的員工薪資明細與簽到簿放到網站，縣府也備查了，這就可以了嗎？').title,/不要公開可識別/);
const memberAccess=require('./association-record-disclosure').memberAccessScope;
const accessA=memberAccess('我們一般協會，會員想看會員大會的決議，理事長要先看縣府備查函，資料還沒報出。可以約在會所看嗎、可否拍原始簽到、選別的方式核身？');
salaryAssert.match(accessA.title,/會員大會紀錄，不必等縣府回函/);
const accessText=accessA.steps.flat().join(' ');
salaryAssert.match(accessText,/三十日內報主管機關備查.*監事會或聯席紀錄不一律/);
salaryAssert.match(accessText,/當面出示證件.*用途、必要性、保存及替代方式/);
salaryAssert.match(accessText,/拍攝.*不能單憑查閱權.*確實持有的文件/);
const after=memberAccess('更正，這次看監事會決議，不是會員大會。還沒回函，能先約、出示證件而不留影本嗎？',accessA.associationDisclosureRecordContext);
salaryAssert.match(after.title,/監事會紀錄/);
for(const q of ['一般協會，我已退會，想看監事會決議，還沒回函可否先約現場核身？','工業同業公會不是一般協會，會員只看理事會決議，還沒回函可核身嗎？','一般協會會員只向縣府申請縣府持有的文件，不想到會裡看，沒有影本怎麼處理？','我們一般協會只想先看決議。'])salaryAssert.equal(memberAccess(q),null,q);
salaryAssert.match(memberAccess('一般協會現任會員，決算大會後想只看一條決議，會方說沒回函不給看，能出示證件嗎？',after.associationDisclosureRecordContext).title,/決算大會紀錄/);
