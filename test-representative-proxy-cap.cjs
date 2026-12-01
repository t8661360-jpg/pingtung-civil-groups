const a=require('node:assert/strict'), f=require('./representative-proxy-cap'),fs=require('node:fs');
const generic='會員代表可以委託別的代表出席嗎，限幾個';
const x=f(generic);a.equal(x.choices.length,4);a.match(x.summary,/半數，不是三分之一/);
const b=f('更正，是商業同業公會，會員代表大會18個人親自到，收了7份委託，這樣超過上限嗎？');
a.match(b.steps.flat().join(' '),/18 人親自出席，最多 9 人可以依法代理，7 份委託未超過/);
const i=f('先說我是工業同業公會，不是自由職業公會。親自到17人、委託9位，其中一位還想再代第二人；紀錄或票數要怎麼分開？');
a.match(i.steps.flat().join(' '),/最多 8 人可以依法代理，9 份委託超過/);
a.match(f('補充，是自由職業公會。',i.proxyCapContext).steps.flat().join(' '),/最多 5 人可以依法代理/);
for(const k of ['business','industrial','social','professional'])a.equal(f('櫃檯確認大會代理上限:'+k,x.proxyCapContext).proxyCapContext.kind,k);
a.equal(f('櫃檯確認大會代理上限:business'),null);
a.equal(f('換題，商業同業公會理事會委託幾位？',i.proxyCapContext),null);
a.equal(f('一般合作社社員大會每人可以代理幾位？',i.proxyCapContext),null);
const h=fs.readFileSync('index.html','utf8');a.match(h,/representative-proxy-cap\.js\?v=20261201-commercial-guild-quorum-short/);a.match(h,/verifiedRepresentativeProxyCap\?\.\(q,heldProxyCap\)/);
const r=require('./round-fixes.js');const covered=f.protectLegacy(r.verifiedRoundAnswer);
const g=covered(r.normalizeQuestion(generic),{});
a.match(g.summary,/半數，不是三分之一/);
a.equal(g.choices.length,4);
a.ok(g.refs.some(x=>x.title.includes('商業團體法第19條')));
const control='理事長任期還沒到，大會可以直接表決換人嗎';
a.deepEqual(covered(control,{}),r.verifiedRoundAnswer(control,{}));
a.ok(h.indexOf('round-fixes.js?')<h.indexOf('representative-proxy-cap.js?'));
const fix=f.verifiedAssociationNegation;
for(const q of [
'我說的是協會理事會，不是合作社；只有三個理事在現場，另有人寄委託書和選票，可以算進出席嗎？',
'一般社會團體，和合作社沒有關係。理事會只有兩個理事親自到，另一個人想找助理代投，怎麼算？',
'我問的是一般社會團體自己的監事會，不是信用合作社；無法出席的監事可以把委託書交給另一位監事，讓他代簽決算嗎？',
'我們是協會，不是合作社。五位現任理事只有兩人親自到，第三人讓助理把票寄來，另一位視訊，還有一人請假；可以先點人數和宣告成會嗎？'
]){const a1=fix(q);a.ok(a1,q);a.match(a1.title,/一般協會.*不得委託/);a.match(a1.steps[0][1],/不能|不列入/);}
a.match(fix('不是合作社，是一般社會團體。監事會四位實際任職監事只有兩人出席，缺席用委託書可以成會嗎？').steps.flat().join(' '),/4 位監事須至少 3 位.*未達過半/);
const noGuild=fix('本市的社團不是工業公會，會員代表大會親自出席十五人、七位書面代理，有人想拿兩份。要更換章程條文、補選監事、有些人是尚未批准會員，怎麼確認成會、表決門檻、委託文件和選票保管？');
a.match(noGuild.steps.flat().join(' '),/三分之二.*紙本/);
for(const q of ['我們是合作社，不是協會；理事會可代理嗎？','我們是工業同業公會，不是一般社會團體，有17個親自到、9張委託。','協會跟合作社都有理事會，兩邊都能委託嗎？','一般協會不是信用合作社，會費常年收據怎麼寫？'])a.equal(fix(q),null,q);
const mailed=fix('不是公司也不是信用合作社，是協會監事會；四位實際任職監事只有兩人出席，一位把表決票寄來。年度決算能先審、讓理事長先簽、等大會補追認，還要把財務表和缺席名單寄給縣府嗎？');
a.match(mailed.steps.flat().join(' '),/4 位監事須至少 3 位.*未達過半/);
const b1=fix('協會現任六名，三人現場、一人視訊，章程有寫可以視訊，這是理事會，不是聯席，可以開嗎？');
const txt=x=>x.steps.flat().join(' ');
a.match(b1.title,/協會理事會/); a.match(txt(b1),/6 位理事須至少 4 位.*3 位到場加視訊可算 4 位/);
const b2=fix('我們協會不是工業公會，今天是理事會不是理監事聯席，五席理事兩位親到，一位只寄表決票，一位監事來旁聽；這樣夠不夠？');
a.match(b2.title,/協會理事會/);a.match(txt(b2),/旁聽或列席者不計.*5 位理事須至少 3 位.*2 位已明確親自到場.*不成會/);
const b3=fix('更正，監事沒有投票，不是補選，章程沒寫視訊；剛剛寄票那位改成通話連線，能算出席嗎？',b2.boardAttendanceContext);
a.match(txt(b3),/5 位理事須至少 3 位.*只算現場 2 位.*不把電話或通話自行算出席/);
a.equal(fix('換一題，合作社當天要選理事，章程沒寫視訊可以算嗎？',b2.boardAttendanceContext),null);
const b4=fix('換新題，我們是社會團體，不是信用合作社，六名理事有三位在場、一位同步視訊、一位只寄票，監事旁聽但不投票，是理事會不是聯席，章程有訂視訊，只討論年度計畫而非選舉，若視訊中斷時表決，出席和決議怎麼算，要不要留會議紀錄？');
a.match(txt(b4),/6 位理事須至少 4 位.*可算 4 位.*至少須 3 票.*只剩 3 位.*暫停表決.*紀錄/);
const uncertain=fix('我們協會理事會不是聯席，三名理事在場，有人寄票能算出席嗎？');
a.match(txt(uncertain),/不要猜總席次/);
const trueJoint=fix('我們是一般社會團體，這一場確實是理監事聯席，理事四人到三人、監事三人只來一位，缺席監事寄票能算嗎？');
a.match(trueJoint.title,/聯席會/);a.match(txt(trueJoint),/理事與監事各自要過半/);
a.equal(fix('我們的理事會不是理監事聯席，而是工業同業公會自己的理事會，四位到場另有人郵寄票，可以代投嗎？'),null);

{
  const check=require('node:assert/strict');
  const f=require('./representative-proxy-cap.js');
  const cases=[
  "商業同業公會實到七位代表，幾張有簽名的代理、另一張是公司助理，會員代表大會要通過預算跟修改章程，21人應到。先算出席，再算議案，還是先簽核？",
  "另問，商業同業公會原名冊有21位會員代表，今天本人只有7位，有書面委託尚未核、有人重複受託、另一個受託人是助理不是代表，稍早已發改派文件，新代表還沒確認，預算和入會費修章能先放一案，能不能假設最多代理補足再開？",
  "換個問題，我是商業同業公會，21個有資格的會員代表，8個自己來、4張合格委託，這樣能在會員代表大會改章嗎？普通議案呢？",
  "商業同業公會現在21位代表在核定名冊上，只有7位親自出席且收到7份委託書，能辦年度預算嗎？",
  "我們商業同業公會的會員大會，應出席30位，13位代表本人到、6份已核對合格的書面委託，要改章程和表決預算。",
  "商業同業公會開會員大會，合法應到18位，12位本人親自出席，有4份委託還沒核過，可不可以改章程、要幾票？",
  "商業同業公會的會員大會，應到21位，8位代表本人到、4份已核對合格的委託，但其中一位委託人後來也親自到，預算或修章可不可以先過？",
  "換個問題，一般協會會員大會21名會員只來7個，有4張委託，能改章程嗎？",
  "工業同業公會會員代表大會21位應出席、7位本人到、4張代理，夠不夠？",
  "商業同業公會開理事會應到9位理事，4位本人到了，再給一位公司員工委託書，能表決嗎？",
  "商業同業公會，會員代表大會的代理有多少上限？",
  "合作社社員大會21位，親自出席7、4張委託，能修章嗎？",
  "商業同業公會會員大會要改章，名冊21位，現在到9位代表，但沒分本人或委託，能不能投？"
];
  const c=cases.map(x=>f(x));
  c.slice(0,7).forEach(x=>check.equal(x?.questionState?.focus,'commercial-guild-proxy-quorum-count'));
  for(const i of [0,1,3])check.match(c[i].summary,/最多.{0,7}10 位。兩種都不足/);
  check.match(c[0].summary,/即使將/);
  check.match(c[2].summary,/計入 12 位。修章不足/);
  check.match(c[2].steps.at(-1)[1],/至少 7 票/);
  check.match(c[4].summary,/16 位出席，修章至少 20 位出席。按現有條件計入 19 位/);
  check.match(c[5].summary,/確定 12 位.*最多 16 位/);
  check.match(c[5].steps[2][1],/已達出席門檻；不代表議案已通過/);
  check.match(c[6].summary,/親自出席.*重新核算/);
  c.slice(7).forEach(x=>check.notEqual(x?.questionState?.focus,'commercial-guild-proxy-quorum-count'));
  check.notEqual(f('商業同業公會會員代表大會應到21位，實到11位代表，收到4份委託，要表決預算')?.questionState?.focus,'commercial-guild-proxy-quorum-count');
}

{
  const check=require('node:assert/strict');
  const f=require('./representative-proxy-cap.js');
  const cases=[
  "我們商業同業公會會員代表大會應到21位；7 人本人到、9份書面代理、其中有人接兩份。能表決一般預算與章程會費嗎？",
  "更正，同一次會員大會，現在是8位本人到、核了4份有效書面，之前的委託已撤回不算；普通案能表決、章程哪個門檻、要寫哪個數字？",
  "這次不是同一次會議，是工業同業公會，21位應到、8位本人、4份代理，這和剛才商業公會的工業法規一樣嗎？",
  "商業同業公會會員代表大會21位應到，只7位本人到，受託代理有五張書面、助理也計在裡面、只處理收支預算和會費修章，能過哪一案？",
  "改問同一個公會，剛到的本人變成8位，已有4份合法委託，普通提案、改章，及之前有人同時受委託兩次，怎麼核對先後？",
  "再補充，同一場商業同業公會會員代表大會，21位名冊有誤，其實應到24位，8位本人到，4份合法委託，預算夠嗎？",
  "補充，同一場大會，只知道4份有效委託，還未確認今天本人來幾位，可以直接改章嗎？",
  "換個問題，商業同業公會另一場會員大會，8位代表本人到，4張合格委託，沒有應出席人數，能改章嗎？",
  "更正，這不是大會，是公會理事會，只有4位本人到，有代理簽可不可以？",
  "合作社社員大會不是同一場，我只想確認社員一票。",
  "商業同業公會會員代表大會有多少代理上限？",
  "換個問題，一般協會會員大會21位應出席，有7本人及4張委託，能審章程？"
];
  const q1=f(cases[0]);check.equal(q1.proxyCapContext.roster,21);
  const update=f(cases[1],q1.proxyCapContext);check.match(update.summary,/計入 12 位。修章不足/);
  check.equal(update.proxyCapContext.roster,21);
  check.notEqual(f(cases[2],update.proxyCapContext)?.questionState?.focus,'commercial-guild-proxy-quorum-count');
  const round=f(cases[3]);
  check.match(f(cases[4],round.proxyCapContext).summary,/21 位.*計入 12 位/);
  const newRoster=f(cases[5],round.proxyCapContext);check.equal(newRoster.proxyCapContext.roster,24);
  check.match(newRoster.summary,/24 位.*13 位出席，修章至少 16 位.*計入 12 位。兩種都不足/);
  check.match(f(cases[6],newRoster.proxyCapContext).summary,/確認現在有幾位本人出席/);
  for(const q of cases.slice(7))check.notEqual(f(q,newRoster.proxyCapContext)?.questionState?.focus,'commercial-guild-proxy-quorum-count');
  check.notEqual(f(cases[1])?.questionState?.focus,'commercial-guild-proxy-quorum-count');
}
{
  const check=require('node:assert/strict');
  const run=require('./representative-proxy-cap.js');
  const q=[
  "我們商業同業公會會員代表大會原有21位應到，現場7位本人、4張未核代理，準備過預算又修章，名冊、成會及投票先做哪個？",
  "同一場會員代表大會補充，現在8位本人，4份合格書面委託，聲明撤回的那一份已不計入。還是剛才兩案，怎麼據實記？",
  "商業同業公會的會員代表大會，一共應到24位，8本人到、4份核實有效的書面委託，過預算及調章程的入會費夠不夠？",
  "同一場補充，剛有一位本人加入並且原代理作廢，現在9位自己到、4份是仍有效的書面，普通預算和改章各幾票，如何記錄原先沒有表決的事項？",
  "商業同業公會會員大會名冊21位，現場7本人，另外4張書面先收未核，普通預算和章程改會費各能不能表決？",
  "更正同一場會員大會，本人到了8位，4份皆為仍有效的書面代理，舊的撤回未算，也沒有互相重複，麻煩重新列出席和表決門檻。",
  "換個問題，這次是工業同業公會，名冊21位，現場7位本人加4張代理，能改章嗎？",
  "商業同業公會理事會應到9位，現場4本人，1份委託，能投嗎？",
  "我們一般協會會員大會名冊21位，7本人到、4份代理，能改章？",
  "商業同業公會開會員代表大會，應到21位，8份代理送到，想過預算，不知道多少人親自出席。",
  "商業同業公會會員代表大會21位應到，7位本人到、5份未核委託，普通案呢？",
  "商業同業公會會員代表大會只有8位本人，目前沒有名冊數，四份委託都是合法，能改章嗎？"
];
  let old;
  const got=q.map(x=>{const y=run(x,old);old=y?.proxyCapContext;return y;});
  for(const i of [0,2,4])check.match(got[i].summary,/兩種都不足/);
  for(const i of [1,3,5])check.match(got[i].summary,/修章不足/);
  check.match(got[3].steps.at(-1)[1],/至少 7 票同意/);
  check.equal(got[3].proxyCapContext.roster,24);
  for(const i of [6,7,8,9,11])check.notEqual(got[i]?.questionState?.focus,'commercial-guild-proxy-quorum-count');
}
