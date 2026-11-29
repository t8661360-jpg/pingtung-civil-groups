'use strict';
const assert=require('node:assert/strict');
const {route}=require('./fundraising-confirmed-facts');
const b=x=>[x?.title,x?.summary,...(x?.steps??[]).flat()].join(' ');
const mix='補充，不是廠商主動，原本只有通知自己會員，後來會員把含匯款帳號的貼文公開，協會也轉貼了。改回不公開還要許可嗎？如果已收到外面三筆，要當自願捐款嗎，還是先停、分帳並請主管機關核實？';
const m=route(mix);
assert.equal(m.choices.length,3);
for(const option of m.choices) {
 const a=route(option.question);
 assert.ok(a&&!a.choices);
 assert.match(b(a),/不把後續款物改列成被動捐贈.*不會改變之前公開的事實.*第22條/);
}
const m2='原先某廠商主動送白米，後來我們的粉專公開邀捐，又收到三批物資，兩批能合併說都是被動受贈嗎？';
for(const tag of ['；方式確認：對方主動送。','；方式確認：只對會員募集。','；櫃檯公開勸募確認:passive'])assert.match(b(route(m2+tag)),/後來因公開邀捐收到的款項或物資不能改列/);
const single='公益性社團法人會址在屏東，原來只有純網路捐款，改成只有高雄一個實體點，屏東沒有實體募點，申請許可要找誰？';
const dual='同樣是公益性社團法人，原本純網路，接著屏東和高雄各有一個實體勸募點，要向誰申請許可？';
assert.match(route(single).summary,/高雄是唯一.*高雄市主管機關/);
assert.doesNotMatch(route(single).summary,/向衛生福利部申請/);
assert.match(route(dual).summary,/跨縣市.*衛生福利部/);
assert.match(b(route(single)),/會址在屏東.*重行申請.*七日前.*七日內將專戶報備/);
const done='依法許可勸募的公益性社團法人，許可已結束但物資分送計畫還沒做完，已收白米和捐款。收據要不要許可文號，物資怎麼列，何時停止募集，何時公告所得、何時交成果？如果要把剩款改成另一個服務，受益對象能直接換、捐贈人怎麼通知？';
assert.match(b(route(done)),/募集期滿翌日起30日.*實際執行完竣，再於30日.*一個月供異議.*三個月內/);
for(const t of ['我們沒有對外邀請，也沒有任何公開轉貼，是外人自己送一箱物資；這批怎麼留收據？','協會將物資放網路義賣營業稅如何處理？','換個題目，林邊鄉目前有幾個團體？','政治獻金可在屏東和高雄實體辦活動嗎？','我們協會打算下個月在粉專公開邀捐，還沒發文，廠商說要送白米。'])assert.equal(route(t,m.fundraisingFactsContext),null,t);
