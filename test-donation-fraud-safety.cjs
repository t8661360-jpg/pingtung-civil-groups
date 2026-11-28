const assert=require('node:assert/strict');
const fraud=require('./donation-fraud-safety');
const water=require('./activity-water-rescue');
function check(q,title,...words){const a=fraud(q);assert.ok(a,q);assert.match(a.title,title);for(const w of words)assert.ok(JSON.stringify(a).includes(w),q+' missing '+w);return a;}
check('我收到自稱屏東協會的捐款簡訊，還沒匯錢，貼了一張縣府字號。可以怎麼核對到底是那個團體、帳號是真的嗎？',/還沒匯款/,'先不要付','許可期間','官方電話','165');
check('朋友已掃碼匯款才發現是假勸募，對方還說要我回傳網銀驗證碼才會退，那是先找銀行、打165還是先問協會？',/已匯款/,'匯出銀行','打110','不要再提供驗證碼');
check('有人用我們真協會的名字在社群貼錯的帳戶，民眾還沒有匯款。團體怎麼先保留證據、用自己的官網提醒、向平台或警方處理，同時不要公布捐款人資料？',/名義被冒用/,'平台檢舉','未授權','勿重貼');
check('對方說是公益捐款，畫面有許可文號，但頁面跟銀行戶名不一樣；我已經轉帳、也輸過簡訊驗證碼，後來才發現對方用協會名義。現在先做什麼、怎麼保留證據、還能不能拿回錢、真正的勸募可從哪裡核對？',/已匯款/,'銀行','打110','不能先保證','時間','核准收款管道');
check('更正，沒匯款，但我在可疑的捐款網頁輸入信用卡資料，不是問協會怎麼開捐款收據。',/先聯絡發卡行/,'卡背','停卡或換卡','爭議款');
check('收到冒名協會捐款簡訊，對方要我先匯款，還沒匯，要查證。',/還沒匯款/);
check('可疑捐款網址我已付款，請問怎麼止損？',/已匯款/,'打110');
const r=check('想捐協會又怕有問題，現在還沒確定有沒有付錢或輸過驗證碼，你先問最重要的。',/先停止操作/,'銀行','110');
assert.equal(r.choices.length,3);
const titles=[/先不要付/,/立刻聯絡銀行/,/先聯絡銀行/];
r.choices.forEach((x,i)=>check(x.question,titles[i]));
for(const q of ['屏東協會向公眾勸募要注意什麼？','不是詐騙，就是已知協會的自願捐款，要收據嗎？','協會要報補助嗎？','換一題，協會會員大會改選，已當選還沒就任想放棄怎麼辦？','公司網銀驗證碼可以換手機嗎？'])assert.equal(fraud(q),null,q);
assert.match(water('社區協會在溪邊看見有人被水沖走，先打哪支電話？').title,/立即打119/);
assert.equal(water('手機被水沖走、沒有人掉進去，可以先去找嗎？'),null);
console.log('PASS donation fraud and water regression');
