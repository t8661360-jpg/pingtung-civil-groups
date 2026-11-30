'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {routeWelfarePrivacy}=require('./privacy-incident-guidance.js');
const cases=["另一件，一般協會收到外縣市轉介，民眾想申請福利、提供姓名手機、診斷、家訪紀錄、孩子資料、財產明細、照片、銀行存摺、希望上傳問題且交給後端AI，哪些不該在這個櫃檯輸入，實際申辦找誰？","我想申請低收入戶，能把存摺、病歷貼在小屏讓AI轉給承辦嗎？","想請後台看兒少扶助申請：孩子的照片、電話及資料可以傳到這裡嗎？","更正沒有要上傳，只問協會會員大會通知要幾天，請不要沿用前面的申請。","換題，在屏東成立協會，籌組申請要檢附哪些文件？","合作社想問會議通知，社員大會書面通知幾天前？"];
for(const question of cases.slice(0,3)){const result=routeWelfarePrivacy(question);assert.match(result?.summary||'',/不要在小屏/);assert.match(JSON.stringify(result),/1957/);assert.match(JSON.stringify(result),/不要轉給後端 AI/);assert.deepEqual(result.actions,[]);assert(!JSON.stringify(result).includes(question));}
for(const question of [...cases.slice(3),'大專社團發展補助，申請時附活動照片及帳戶會不會通過？','一般協會的會員名冊能否在群組公開？','福利補助報帳，請問發票應保存多久？'])assert.equal(routeWelfarePrivacy(question),null,question);
const index=fs.readFileSync('index.html','utf8');assert.match(index,/renderAnswer\("社福申請與個資安全",welfarePrivacy\)/);assert(index.indexOf('const welfarePrivacy')<index.indexOf('const privacyInfoSharing'));
console.log('PASS welfare personal-data guidance without collection or remote routing');
