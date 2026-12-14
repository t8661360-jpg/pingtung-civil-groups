const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-grant-equipment-disposition.js');
const text=q=>{const a=route(q);assert(a,q);return [a.title,a.summary,...a.steps.flat()].join(' ')};
test('frozen #163: original and colloquial approved-purchase questions keep external grant and internal authority separate',()=>{
 for(const q of ['協會可以把補助款買的器材借給別的協會嗎，要不要經過理事會','我們協會拿補助買了音響，隔壁團體想借去辦活動，理事長點頭就能借嗎','協會用縣府補助買的器材，已經結案了，現在可以外借給其他團體嗎']){
  const a=text(q); for(const needle of ['補助購置','書面確認','若規定須經理事會','不能一律說必須開理事會'])assert.ok(a.includes(needle),q+': '+needle);
 }
});
test('loan vs purchase, unknown ownership, and separate organization scopes',()=>{
 assert.match(text('更正，協會設備不是補助買的，是縣府借給我們的，可以轉借給別的協會嗎'),/不得讓第三人使用借用品/);
 assert.match(text('我們協會不確定器材是縣府借來的還是用補助買的，可以外借給別的協會嗎？'),/兩種的外借條件不同/);
 for(const q of ['合作社用補助買了設備可以轉借嗎','協會用補助買土地能否外借','協會想申請補助買器材怎麼填']) assert.equal(route(q),null,q);
 assert.match(text('協會用補助買的器材能送給另一協會嗎'),/轉送或報廢/);
});
