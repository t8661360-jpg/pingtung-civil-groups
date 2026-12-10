const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-staff-timing');
test('新聘不得由理事會同意破例',()=>a.match(route('屏東縣商業同業公會想聘理事的配偶為新任專職會務人員，原來沒在公會任職，能直接聘嗎？').summary,/不能新聘.*不能破例/));
test('縣商業會先聘後當監事，不是監事辭職',()=>a.match(route('屏東縣商業會先前就聘了小林，後來小林的配偶才當監事。也得因為新親屬關係把原有工作辭掉嗎？').summary,/可依原聘僱繼續任職/));
const both='屏東縣商業同業公會要新聘理事的配偶為總幹事，理事會同意能例外嗎？另外縣商業會的原有會務人員是在親屬當上理事之前已聘用，這人能留嗎？他想兼任另一個工商團體的會務職務要不要理事會同意、聘僱資格和程序還要不要查？';
test('分兩團體，各答先後與兼任；只更正前半，不捏造後半狀態',()=>{
 const x=route(both);a.match(x.steps[0][1],/不能新聘/);a.match(x.steps[1][1],/可依原聘僱繼續任職.*須經理事會同意.*第7至12條/);
 const y=route('更正前半：配偶是先在同業公會任職，之後另一半才當上理事；不打算兼任，只問是否須因親屬關係辭職。縣商業會那邊不變。',x.commercialStaffTimingContext);
 a.match(y.summary,/可依原聘僱繼續任職/);a.equal(y.steps.length,1);a.equal(y.commercialStaffTimingContext[1].kind,'chamber');
});
test('缺聘用順序時雙條件，純兼任不談親屬；保留其他組織與一般人事',()=>{
 a.match(route('屏東縣商業會會務人員是理事的配偶，我不清楚誰先任職，怎麼判斷能留嗎？').summary,/只差聘用先後/);
 const y=route('重開一題，不是新聘親屬，只問一位現職商業同業公會工作人員受邀兼任另一工商團體會務，能不能只口頭告訴理事長而不經理事會？');
 a.match(y.summary,/須經理事會同意.*第7至12條/);a.doesNotMatch(y.summary,/親屬/);
 for(const s of ['一般協會理事長的新聘秘書是配偶能不能聘？','商業同業公會總幹事離職幾天前要告知？','信用合作社總經理是主席配偶可否繼續？'])a.equal(route(s),null);
});
