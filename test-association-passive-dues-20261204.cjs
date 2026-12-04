const {test}=require('node:test');const a=require('node:assert/strict');const {verifiedDonationSequence:r}=require('./in-kind-donation-distinction');
const cases=['我們是一般協會，有食品廠主動捐十箱米，跟照章向本會會員收常年會費，兩件都要先申請公益勸募嗎？','先說更正，不是對外募款，我們一般協會只向會員依章程收常年會費，又有民眾自己送米；要開什麼收據、要不要用勸募專戶、米還沒轉出去要不要記、要不要報勸募結案？','我們一般協會沒對外號召，有店家自己送物資，現在想另外在粉專向大家募集同款物資；前一批要不要補辦、下一批要不要先申請、要不要分開記？'];
test('章程會費、被動贈物不同，不捨棄第6條義務',()=>{
 for(const q of cases.slice(0,2)){const x=r(q);a.match(x.summary,/不用為這兩項申請/);a.match(x.steps.flat().join(''),/第6條.*五個月內.*第33條.*專戶及結案/s);}
});
test('之前是主動送、後續公開邀捐要分開；已公開募得不可誤走這個分支',()=>{
 a.match(r(cases[2]).summary,/先前.*不需補辦.*接下來.*取得許可.*分開記/);
 for(const q of ['我們一般協會已經發起公開募集，店家主動送了一批物資，也向會員收會費，能不辦勸募許可嗎？','不是一般協會，我們是合作社，民眾主動送物資也收會員費，需要公益勸募許可嗎？','我們是一般協會，店家主動送物資，轉售部分要怎麼報稅？'])a.notEqual(r(q)?.questionState?.focus,'cross-in-kind-dues-no-public-fundraising');
});
