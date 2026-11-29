const assert=require('node:assert/strict'), a=require('./vendor-transfer-fraud-safety.js');
const q=["協會收到像原廠商寄的信說要改匯款帳號，我還沒匯。要先打給誰、怎麼驗證、該不該先暫停付款？","我們文化協會剛匯活動尾款，供應商用以前留的電話說不是他的新帳戶；先找銀行還是警察、能否追回、要留哪些證明、會計怎麼先記、要不要直接再匯給真的供應商？","先更正，不是被盜刷信用卡，也不是收捐款，是合作社收到假交易通知後拿合作社帳戶匯款。對方叫我再付費追回、我能否撤回、打什麼電話、怎麼留下證據、是否要先跟理事會交代、原合約款要不要再付、能不能把收款人帳號貼到社群警告？","不只是收到可疑訊息：我們是有屏東縣補助的活動協會，今天轉了一筆場地尾款後，原店家來電說沒改帳戶。另一筆明天會自動匯，對方還在催追加保證金。先做哪三件、怎麼聯絡銀行、要不要報警、是否能保證追回、留哪些證據、要不要把假帳號公開、先把明天那筆停掉、要怎麼和真的店家確認、誤匯能否拿來核銷、怎麼向社會處說明？",{"q":"這筆是帳號有問題、還沒確認匯款成功，我想先分「還沒匯／已匯／正等自動付款」，可以先給選項嗎？","choose":[]},"換一題，協會會員大會已確定115年12月22日開，哪天前要通知？"], v=["錢還沒轉。對方從以前的廠商信箱寄來說換帳戶；協會要直接照信還是用舊電話確認？","不是刷卡也不募款，協會場地款剛轉錯到假冒店家的帳戶；對方說再繳一筆就能拿回，先做什麼？","我們是協會，已匯了一筆，還有明天一筆是預約自動轉帳，可以先停掉？","換個問法，我們只在銀行新開帳戶，沒有詐騙也沒轉帳；現在要帶什麼文件？","我剛剛在可疑的公益募款連結刷卡，輸入過信用卡資料，現在怎麼辦？","我們 用舊電話已核實廠商新帳戶，已匯出沒有詐騙，只問會計怎麼留付款紀錄。"];
const text=x=>JSON.stringify(a(x));
assert.match(text(q[0]),/回撥真正廠商/);
assert.doesNotMatch(a(q[0]).title,/已匯/);
for(const i of [1,2,3]){
 const r=a(q[i]);assert.match(r.title,/聯絡匯出銀行與警方/);assert.match(text(q[i]),/不能保證追回/);assert.match(text(q[i]),/儘速報警/);
}
assert.match(text(q[3]),/尚未|還沒執行/);assert.match(text(q[3]),/不能直接當成已依計畫支付/);
const x=a(q[4].q);assert.equal(x.choices.length,3);
for(const [i,c] of x.choices.entries()) assert.match(a(c.question).title,[/還沒匯/,/已匯/,/預約付款/][i]);
assert.match(a(v[0]).title,/回撥真正廠商/);
assert.match(a(v[1]).title,/聯絡匯出銀行/);
assert.match(a(v[2]).title,/預約轉帳是否仍能取消/);
for(const c of [q[5],...v.slice(3),'協會今天要繳工會會費，應用網銀還是郵局？','商店換聯絡帳戶，但我們只想知道銀行存摺怎麼補辦','協會收到法院寄的支付命令，合法送達後準備怎麼異議？'])assert.equal(a(c),null,c);
console.log('vendor transfer: before/after/queued, dual transfer, independent verification, charity and unrelated controls');
assert.match(a('協會剛匯租金，房東用原電話說沒改收款帳戶，疑似遭詐騙。租約還沒更正，現在怎麼辦？').title,/聯絡匯出銀行/);
