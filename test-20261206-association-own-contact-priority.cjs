const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-own-contact-priority');
test('negative copy language does not swap own correction into a third-party records request',()=>{
 for(const q of ['我在一般協會的會員名冊電話寫錯，我是本人，要請協會更正，不是索取副本。協會收到申請後幾天要決定？','協會把我的手機號碼打錯了，我是會員本人，只想叫他改一改。通常他收到後多久要回我准不准？','我不是要看資料也不拿影本，只要改協會會員名冊上我自己的電話。需要多久才要對我的更正申請作准駁？']){const a=route(q);assert.match(a.summary,/30 日/);assert.equal(a.subjectAccessContext.ask,false);assert.match(a.steps[1][1],/私下核對身分/);}
});
test('a combined question separates own correction, own access, disputed use, member roster and County request',()=>{
 const a=route('把三件事分開。第一，我是普通協會會員，自家地址寫錯且發現有爭議，我想查本人及更正：兩者時限、可否延長、如何驗身分、爭議還沒釐清前能不能照用。第二，大會前我依會員身分要看應出席名冊：理事會何時以前審定、能否閱覽、可否在公開網路放原檔。第三，我用一般民眾身分向縣府申請該會名冊：縣府是否一定持有、能否提供未遮蔽第三人住址、若只可依法提供部分是否要評估分離？縣府是否持有我還不確定。');assert.equal(a.steps.length,6);assert.match(a.summary,/30 日.*15 日/);assert.match(a.steps[3][1],/停止處理或利用.*書面同意.*註明/);assert.match(a.steps[4][1],/15 日前審定/);assert.match(a.steps[5][1],/是否持有.*隱私.*分離/);
 const b=route('更正上一題第一件事，我現在不請更正，也不問爭議，只要我的資料複本，第二與第三件不變。這個申請之前查錯時限了，請只答受理幾天和最多延幾天。',a.subjectAccessContext);
 assert.equal(b.steps.length,1);assert.match(b.summary,/15 日.*15 日.*書面/);
});
test('read-only correction keeps previously known identity without continuing unrelated parts',()=>{
 const a=route('我是一般協會會員，本人的地址被登錯，要請協會更正，另外想查同一筆本人資料。請把更正和查詢的准駁期限分開。'); const b=route('只更正上一題的目的：我現在不是要改，只要向協會申請看我自己的資料或拿副本。協會收到後多久要決定？',a.subjectAccessContext);
 assert.equal(b.subjectAccessContext.fix,false);assert.equal(b.subjectAccessContext.ask,true);
});
test('do not intercept third-party roster, actual leak, medical, cooperative or new agenda',()=>{
 for(const q of ['一般協會會員想拿其他會員完整電話地址，可以把全份名冊傳我嗎？','一般協會把我的地址誤寄給外人，已經外洩，該如何通報？','我是合作社社員，打錯了我的電話需要更正嗎？','換題，不是個資，也不是會員名冊；一般協會臨時理事會，由過半理事書面連署送達理事長後多久開完？'])assert.equal(route(q),null);
});

test('更正自己的資料與索取他人聯絡名冊分開，並辨縣府持有',()=>{
 for(const q of [
  '我在協會自己存的名冊上電話錯了要改，另外能不能拿到所有會員的完整地址和電話，兩件分開回。',
  '協會自己保管的名冊，我的地址登錯要更正，順便想拿全部會員的電話。'
 ]){
  const r=route(q);assert.match(r.summary,/持有資料的協會.*30 日/);assert.match(r.steps[1][1],/不及於他人的完整名冊/);
 }
 const r=route('更正，寫錯我的通訊資料的不是協會自存的名冊，是縣府承辦處持有的那一份。只要改自己的，該找哪邊，跟向機關申請看所有會員的電話一樣嗎？');
 assert.match(r.summary,/持有那一份資料的縣府機關.*30 日/);assert.match(r.steps[1][1],/第三人隱私.*可分離/);
 const unknown=route('我是一般協會的會員，我的電話登錯，但不確定是誰保管名冊，另外想拿所有會員地址。');
 assert.match(unknown.steps[0][0],/協會還是縣府保管/);
 for(const choice of unknown.choices){
  assert.equal(route(choice.question,null),null);
  assert.match(route(choice.question,unknown.subjectAccessContext).summary,new RegExp(choice.label.slice(0,2)+'.*30 日'));
 }
 assert.equal(route('一般協會會員想拿其他會員完整電話地址，可以把全份名冊傳我嗎？'),null);
});
