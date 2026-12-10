const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./industrial-late-membership');
test('formal, plain, and negated already-member phrasings use next month',()=>{
for(const q of ['我們屏東是依法登記的工廠，有相符工業同業公會，過了法定入會期限但還沒有入會，後來加入時，可以從開業第一個月起補收會費嗎？章程有規定追收。','工廠過了加入期限才去辦會員，工業公會章程說會回頭算會費。工廠營業頭一個月也算嗎，還是從隔月？','有相符的工業同業公會，我說的不是已入會欠繳，是工廠晚了才入會；晚繳回算的章程有寫，我只確認開業的當月要不要算。'])
a.match(route(q).summary,/章程有規定.*下一個月.*開業當月不算/);
});
test('arrears from late joining and delayed admission enforcement stay separate',()=>{
 const r=route('同一個工廠還沒加入相符工業同業公會，已逾六個月，主管機關還沒通知過。現在是公會自己叫他停業，還是先報請主管機關通知？之後經通知超過一年不加入，誰決議誰處分，真的加入後能撤銷嗎？');
 a.match(r.summary,/逾六個月.*通知限期加入.*經通知逾一年.*理事會.*轉請目的事業主管機關.*撤銷/);
 a.match(route('更正，只改成工廠早已是工業同業公會會員，現在是欠章程會費滿六個月，之前已有勸告還沒繳。可以直接停權，還是先警告？').summary,/不能直接停權.*應先警告/);
});
test('commercial comparison and unknown or unrelated scopes',()=>{
 a.match(route('重開一題，這是一家普通商號沒有工廠登記，我要問的是商業同業公會，公司行號未依規加入也能直接套工業的停業流程嗎？').summary,/不能直接套.*第63條/);
 for(const q of ['不知道有沒有相符工業同業公會，沒有相符公會時怎麼加入？','工業同業公會正常會員常年會費如何定？','工業同業公會團體會員不依法入會，能否停業？','一般協會會員欠會費幾個月？'])a.equal(route(q),null);
});
