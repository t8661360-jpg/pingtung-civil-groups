/* 理解把關 2026-11-30 第10輪：
   1.「理事會人數沒過半還是做了決議」＝出席人數不足，≠表決沒通過
   2.「理事長把協會的錢拿去自己用」＝挪用協會的錢（拿去買協會設備不算）
   3.「合作社可以…，那協會的…也可以…嗎」問的是協會，不配合作社答案
   4.「我們是職業工會不是協會」＝工會（業務分流），「找你們」也算問主管單位
   5. 留下來的舊印章、協會沒在運作了印章怎麼處理 ≠ 圖記怎麼刻；答案沒談印章 → 選單（guard18 U）
   6. 罷免理事長要多少人連署 ≠ 罷免後能否補選（association-post-removal-election.js 不接）
   7. 監事帶律師、會計師查帳：答案沒談 → 選單（guard18 S）；association-audit-borrowing.js 不接
   8. 最後問「他捐的東西要不要還」，答案沒談捐贈 → 選單（guard18 T） */
const r=require('./round-fixes.js');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};

/* 1 */
for(const q of ['開理事會人數沒過半結果還是做了決議，這樣有效嗎','理事會來的人沒過半還是照樣表決通過，可以嗎','監事會人數未過半硬要做決議還是照做了','理事會人沒到一半，理事長硬要通過提案','理事會人數不到半數還是照樣通過決議有效嗎','理事會出席沒過半還是照樣做決議算數嗎']){
 titleNot(q,'表決沒通過');titleHas(q,'出席人數沒過半數不能硬開|過半數出席|出席')}
titleHas('理事會表決沒過半理事長還是照樣執行可以嗎','理事會表決沒通過');
titleHas('理事會否決的案子理事長硬要做','理事會表決沒通過');

/* 2 */
for(const q of ['理事長把協會的錢拿去自己用了','總幹事把會裡的錢拿去自己花掉了怎麼辦','會計把協會的公款領出來自己用','理事長把會費拿去私人使用','前任理事長把協會的經費都拿去自己花','出納把協會的錢拿去還自己的債']){
 titleHas(q,'懷疑理事長或幹部亂用協會的錢')}
titleNot('理事長把協會的錢拿去買冷氣放活動中心可以嗎','亂用協會的錢');
titleNot('理事長把協會的錢拿去定存可以嗎','亂用協會的錢');
if(N('合作社理事主席把社裡的錢拿去自己用')!=='合作社理事主席把社裡的錢拿去自己用')fail('合作社理事主席把社裡的錢拿去自己用','合作社不改寫');

/* 3 */
for(const q of ['合作社的盈餘可以分給社員，那協會的結餘也可以分給會員嗎','合作社可以分紅給社員，那我們協會也可以把結餘分給會員嗎','合作社有賺錢會分給社員，所以協會的結餘也能分給會員嗎','聽說合作社賺的錢可以分，那協會賺的錢也可以分給會員嗎','合作社年底會分紅，協會的結餘是不是也可以分給會員呢']){
 titleNot(q,'合作社的結餘可以分給社員');titleHas(q,'協會的結餘|不能分|分給會員')}
if(N('合作社社員可以委託出席，協會會員也可以嗎')!=='合作社社員可以委託出席，協會會員也可以嗎')fail('合作社社員可以委託出席，協會會員也可以嗎','後半只剩「也可以嗎」不該改寫');
titleHas('合作社的盈餘可以分給社員嗎','合作社');
if(N('合作社跟協會的理事任期一樣嗎')!=='合作社跟協會的理事任期一樣嗎')fail('合作社跟協會的理事任期一樣嗎','比較題不改寫');

/* 4 */
for(const q of ['我們是職業工會不是協會，理事改選也是找你們嗎','我們是產業工會不是協會，改選找你們嗎','我們是工會並不是協會，章程修改也是你們這邊辦嗎','職業工會的會務是找你們嗎','企業工會理事長改選是這裡辦嗎','我是職業工會的，不是社團，要報備是找你們嗎']){
 titleHas(q,'工會')}
titleNot('商業同業公會改選找你們嗎','工會是勞工團體|工會不是這個櫃檯');
titleNot('志工會議要怎麼開','工會是勞工團體|工會不是這個櫃檯');

/* 5 */
for(const q of ['我爸以前是理事長，他留下一顆協會的印章，現在協會好像沒在運作了，這顆印章要怎麼處理','協會停擺了，前理事長留下的圖記怎麼辦','理事長過世留下協會的大印要怎麼處理','協會沒在運作了印章怎麼處理','老理事長往生，家裡留著協會的印章怎麼辦','協會不運作了圖記要繳回嗎']){
 titleNot(q,'圖記自己刻')}
titleHas('協會的印章要怎麼刻','圖記自己刻');
titleHas('圖記要多大','圖記自己刻');
titleHas('協會的大印去哪刻','圖記自己刻');

/* 6 */
for(const q of ['罷免理事長要多少人連署，罷免成功後誰代理','罷免理事長要幾個人連署','罷免理事長的門檻是多少','罷免理事長要多少人簽署才能提','罷免理事長要幾分之幾同意，之後誰代理','協會罷免理事長連署要多少人']){
 titleNot(q,'能否補選');titleHas(q,'罷免')}
{const m=require('./association-post-removal-election.js');const f=m.route||m.answer||m.default||(typeof m==='function'?m:null);
 if(f){for(const q of ['罷免理事長要多少人連署，罷免成功後誰代理','協會罷免理事長要幾個人連署，之後誰代理']){let x=null;try{x=f(q)}catch(e){}if(x&&/能否補選/.test(x.title||''))fail(q,'罷免後補選模組不該接')}}}

/* 7、8、5：answer-guard.js guard18 */
{global.window={};try{require('./answer-guard.js')}catch(e){}
 const g=global.window.__understandingGuard18;
 if(typeof g!=='function')fail('guard18','answer-guard.js 沒有匯出 __understandingGuard18');
 else{
  const audit={title:'監事可以查帳：協會的財務查核本來就是監事會的工作',summary:'監事會查核協會財務。',category:'人民團體財務'};
  for(const q of ['監事可以帶律師去查帳嗎','監事查帳可以請會計師一起來嗎','監事可以找外面的人幫忙查帳嗎','監事查帳能不能帶記帳士','監事會查帳可以委託會計師嗎','會員要看帳可以帶律師一起去查帳嗎']){
   let x=null;try{x=g(q,audit)}catch(e){fail(q,'guard18 例外 '+e.message)}
   if(!x||!/您是不是要問|難倒小屏/.test(x.title))fail(q,'答案沒談到這種人，應出選單')}
  for(const q of ['監事可以查帳嗎','監事多久要查一次帳','監事會怎麼查核財務']){let x=null;try{x=g(q,audit)}catch(e){}if(x)fail(q,'不該被擋')}
  const withCpa={title:'查帳可以請會計師',summary:'可以委託會計師協助查核。',category:'人民團體財務'};
  {let x=null;try{x=g('監事查帳可以請會計師一起來嗎',withCpa)}catch(e){}if(x)fail('監事查帳可以請會計師一起來嗎','答案已談到會計師，不該擋')}
  const fee={title:'除名或退會後入會費、會費要不要退、還要不要繳：法規沒有明文，看章程和退費原則',summary:'會費的退費要由理事會訂退費原則。',category:'人民團體會務說明'};
  for(const q of ['會員退會後會費可以退嗎，他之前捐的東西要還他嗎','會員退會了會費要退嗎，他捐的冷氣要還給他嗎','被除名的會員會費退不退，以前送給協會的桌椅他可以要回去嗎','退會後會費怎麼算，他捐的錢可以拿回去嗎','會員不做了，會費可以退嗎？他贈送的音響要退還嗎']){
   let x=null;try{x=g(q,fee)}catch(e){fail(q,'guard18 例外 '+e.message)}
   if(!x||!/您是不是要問|難倒小屏/.test(x.title))fail(q,'只答到會費，應出選單')}
  for(const q of ['會員退會後會費可以退嗎','退會了已繳的會費可以退嗎']){let x=null;try{x=g(q,fee)}catch(e){}if(x)fail(q,'不該被擋')}
  const idle={title:'協會很久沒運作：可以恢復開會改選，或經會員大會決議解散',summary:'可以恢復運作或解散。',category:'人民團體會務說明'};
  for(const q of ['我爸以前是理事長，他留下一顆協會的印章，現在協會好像沒在運作了，這顆印章要怎麼處理','協會停擺了，前理事長留下的圖記怎麼辦','理事長過世留下協會的大印要怎麼處理','協會沒在運作了印章怎麼處理','老理事長往生，家裡留著協會的印章怎麼辦']){
   let x=null;try{x=g(q,idle)}catch(e){fail(q,'guard18 例外 '+e.message)}
   if(!x||!/您是不是要問|難倒小屏/.test(x.title))fail(q,'答案沒談印章，應出選單')}
  {let x=null;try{x=g('協會很久沒在運作了怎麼辦',idle)}catch(e){}if(x)fail('協會很久沒在運作了怎麼辦','不該被擋')}
 }}

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261130-10 失敗 '+bad)}
console.log('test-understanding-20261130-10 全部通過');
