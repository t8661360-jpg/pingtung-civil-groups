const assert=require('node:assert/strict');
const {route}=require('./cooperative-ordinary-merger');
const q='一般消費合作社不是信用合作社：要跟另一社合併，這週想先把工作人員和設備移過去，要先哪個會議、多少人通過、社員不同意能退嗎、債權人要不要另通知、主管機關要做什麼？';
const all=a=>[a.title,a.summary,...a.steps.flat(),...a.refs.map(x=>x.title)].join(' ');
for(const t of [q,'不是信合社，是一般消費合作社。兩社想合併，可先搬設備跟換員工嗎，反對的社員能退股嗎？','一般消費合作社（不是信用合作社）要合併，可以先移設備嗎？']){
 const a=route(t);assert.equal(a.coopOrdinaryMergerContext.kind,'ordinary');assert.doesNotMatch(all(a),/金融機構合併法|金融主管機關/);
 assert.match(all(a),/不要先移走設備|不先.*移轉財產/);
}
const a=route(q); const text=all(a);
assert.match(text,/社員大會.*全體社員四分之三.*出席社員三分之二.*通知各債權人.*至少一個月.*存續|社員大會.*全體社員四分之三.*出席社員三分之二.*通知各債權人.*至少一個月.*留下來/);
assert.match(text,/年資由新雇主承認/); assert.match(text,/不同意合併，不等於當天退社或退股.*三個月前書面/);
assert.match(all(route('那不同意現在可以先退社嗎？',a.coopOrdinaryMergerContext)),/第27條.*第30條/);
assert.equal(route('我們是信用合作社，不是一般消費合作社，兩家要合併。').coopOrdinaryMergerContext.kind,'special');
assert.equal(route('保險合作社想合併').coopOrdinaryMergerContext.kind,'special');
assert.equal(route('換個問題，佳冬鄉有幾個文化協會？',a.coopOrdinaryMergerContext),null);
