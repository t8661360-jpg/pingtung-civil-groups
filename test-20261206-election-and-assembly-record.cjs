const test=require('node:test'), assert=require('node:assert/strict');
const {route}=require('./association-election-result-objection');
test('spoken question on how to contest, not how to count ballots',()=>{
 const a=route('我那天有去投票，我們是普通協會。開票的做法我覺得不對，結果一公布，我還有幾天可以寫去會裡？他們收了信多久要回我？');
 assert.match(a.summary,/結果宣布日起 15 日內.*協會/);
 assert.match(a.steps[1][1],/收到.*15 日內.*書面回覆/);
});
test('two separate clocks and scoped revision',()=>{
 const a=route('普通協會會員大會散會了，我有出席選舉，想用書面對開票程序提異議。協會收了要多久回，另外大會紀錄要在閉會後幾天內報主管機關？');
 assert.match(a.steps[2][1],/從實際閉會日起算.*30 日內向團體主管機關/);
 const b=route('只更正：我那天沒有到場，也沒有出席參加這場選舉。其他都不變，還能用剛才的選舉異議程序嗎？',a.context);
 assert.match(b.summary,/沒有出席.*不能直接套用/);
 assert.match(b.steps[2][1],/30 日內/);
});
test('missing attendance asks one fact and choice retains separate filing clock',()=>{
 const a=route('一般協會開完會員大會及理監事選舉，選務程序有人要提異議，但還不知道那人有沒有到場參加。大會紀錄確定已閉會，先告訴我紀錄何時送，再說異議還要確認什麼。');
 assert.match(a.summary,/30 日內.*只需確認/);
 assert.deepEqual(a.choices.map(c=>c.label),['有出席參加','沒有出席參加']);
 const b=route(a.choices[1].question,a.context);
 assert.match(b.summary,/沒有出席.*不能直接套用/);assert.match(b.steps.at(-1)[1],/30 日內/);
 assert.equal(route(a.choices[1].question,null),null);
});
test('do not treat explicitly stated usual filing deadline as elapsed',()=>{
 const a=route('普通協會，我有參加選舉，結果宣布後十五日內要交給協會還是主管機關？另外當天大會已閉會，會議紀錄幾天內報？');
 assert.match(a.summary,/15 日內/);
 assert.doesNotMatch(a.summary,/第 15 天/);
});
test('ordinary cooperative and association participation qualifications stay distinct',()=>{
 const a=route('我們有兩件：甲一般協會我是出席投票的會員，乙是普通合作社我為未出席的選舉人，兩場都要對選舉結果提異議。各從哪天起算幾天、向誰提出？');
 assert.match(a.summary,/向辦理選舉的協會/);assert.match(a.steps.at(-1)[1],/會議後 3 日內書面向主管機關.*郵戳/);
 for(const q of ['普通合作社的選舉有異議期限嗎？','一般協會採通訊投票，我沒有去現場投票，可以提異議？','換題，我們一般協會下週要寄理事會通知。'])assert.equal(route(q,a.context),null);
});
