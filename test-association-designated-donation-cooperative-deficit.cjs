const assert=require('node:assert/strict');
const {designated}=require('./association-designated-donation-cooperative-deficit.js');
const a='協會收到這筆指定捐款可以拿去補赤字嗎',c='合作社年度短絀是不是也要理監事負責';
for(const q of [a+'？另外'+c+'？',c+'？另外'+a+'？',a+'，'+c+'？']){
 const r=designated(q);assert.ok(r,q);const s=JSON.stringify(r);
 for(const p of ['不能任意挪補','第19條','第36條','短絀分擔案','第4條有限、保證、無限責任'])assert.ok(s.includes(p),p);
}
for(const q of [a,c,'信用合作社年度短絀要理監事出錢嗎？'+a])assert.equal(designated(q),null,q);
console.log('協會指定用途、責任與合作社短絀分流通過');
const {restrictedGift}=require('./association-designated-donation-cooperative-deficit.js');
const sample='我們的公益社團法人收到民眾指定買輪椅的捐款，不是縣府補助，最近結餘想拿去付志工車馬費，可以嗎？如果先還給捐款人要怎麼留紀錄？';
const alt='社團法人有人指定現金給身障家庭買輪椅，不是直接送輪椅，也沒拿補助；買了一輛後剩錢，可以付志工車馬費和房租嗎？受贈收據和退款要怎麼留？';
for(const q of [sample,alt,'房租能用剩下的現金嗎？協會原本收到指定買桌子的現金捐款，是捐款不是補助。']){
 const v=restrictedGift(q);assert.ok(v,q);assert.match(v.summary,/先分帳.*不要先拿去/);assert.equal(v.choices.length,3);assert.match(v.steps.at(-1)[1],/實際付款或收訖證明/);
 assert.match(restrictedGift(v.choices[0].question).steps[0][1],/三個月.*主管機關同意/);
 assert.match(restrictedGift(v.choices[1].question).steps[0][1],/附負擔贈與/);
 assert.equal(restrictedGift(v.choices[2].question).choices,undefined);
 const next=restrictedGift('補充，是民眾主動捐的，不是公開勸募。',v.restrictedGiftContext);
 assert.match(next.steps[0][0],/民眾主動/);
 assert.equal(restrictedGift('換一題，收到二手輪椅可以轉贈嗎？',v.restrictedGiftContext),null);
}
for(const q of ['協會收到一台二手輪椅可以轉贈嗎？','縣府補助買輪椅有剩，可以改付店租或退款嗎？','協會收會費，剩下可以付場地費嗎？','公益團體要開始公開勸募，可以在超商放捐款箱嗎？'])assert.equal(restrictedGift(q),null,q);
const licensed='我們是社團法人，去年核准公益勸募的款不是個人主動捐贈，買輪椅後有剩，已完成計畫兩個月。要先做結案還是改用途、何時送新計畫、可不可以拿去付平常辦公費？';
for(const q of [licensed,'一般辦公費能用嗎？我們協會公益勸募案已核准，募集的款完成買輪椅後有結餘，計畫已完成兩個月。結案和新使用計畫要怎麼報？']){
 const a=restrictedGift(q);assert.ok(a,q);assert.equal(a.restrictedGiftContext.kind,'campaign');assert.equal(a.choices,undefined);
 assert.match(a.steps[0][1],/30日.*三個月/);assert.match(a.steps[0][1],/不能等結案備查才重算/);assert.match(a.steps[1][1],/同類目的.*同意/);
}
assert.equal(restrictedGift('協會未經核准公益勸募，臨時在門口放捐款箱，活動散場有餘額，可以留著嗎？')?.restrictedGiftContext?.kind==='campaign',false);
const closing=restrictedGift(licensed);
const closes=restrictedGift('那已經辦完兩個月，真的要先結案才能送嗎？',closing.restrictedGiftContext);
assert.match(closes.steps[0][1],/不能等結案備查才重算/);
{
const {unauthorizedCampaign:f}=require('./association-designated-donation-cooperative-deficit');
const a=f('團體未經決議擅自對外勸募');assert.ok(a);assert.equal(a.choices.length,3);assert.match(a.steps[0][1],/追認不能代替/);
const b=f('協會的幹部擅自用協會名義在網路公開勸募，沒理事會決議也沒有勸募許可，已收三筆指定捐款；能先停止、退錢、把名冊貼出來嗎？');
assert.equal(b.unauthorizedCampaignContext.state,'none');assert.match(b.steps[1][1],/第22條須返還.*難以返還.*報請主管機關/);assert.match(b.steps.at(-1)[1],/不把完整名冊/);
assert.equal(f(a.choices[1].question).unauthorizedCampaignContext.state,'valid');
assert.match(f('補充，我們沒有勸募許可，已經收到錢，退款聯絡不上怎麼辦？',a.unauthorizedCampaignContext).steps[1][1],/依法確認未經許可/);
assert.equal(f('協會沒有公開勸募，是民眾主動捐，指定買課桌剩餘可以改房租嗎？'),null);
assert.equal(f('協會已有核准勸募，計畫完成後餘款三個月如何計算？'),null);
}
{
const {unauthorizedCampaign:f}=require('./association-designated-donation-cooperative-deficit');
assert.equal(f('協會幹部公開勸募，董事會沒有核准並非主管機關的問題，但到底有無許可還不知道？').unauthorizedCampaignContext.state,'uncertain');
}
