const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./grant-multiple-sources.js').sameReceiptOral;
test('explicit and oral same-amount requests are refused',()=>{
 for(const q of ['一般協會活動拿到屏東縣社福補助，已用一張發票全額核銷給縣府，想再向另一補助機關用同一張發票請全額，可以嗎？','這張辦活動的單據，縣府那邊整張錢都核過了，還能拿這張去另一邊再領一次整筆嗎？我們是一般協會。'])a.match(f(q)?.summary||'',/不能把同一筆支出/);
});
test('both known parts and narrowly affirmed split',()=>{
 const x=f('一般協會同一筆屏東縣活動補助有剩，某張發票已向縣府全額核銷，其他機關能否再報全額，以及餘款可否自己拿來做下次活動？');
 a.match(x?.summary||'',/兩邊各報全額/);a.match(x?.steps[1]?.[1]||'',/餘款應繳回/);
 const y=f('更正，不是重複全額，是兩機關書面核可同一張單據按不同金額分攤，總報支沒有超過實支，這樣可以按核准比例分開申報嗎？');
 a.match(y?.summary||'',/書面核准分攤，可據實分列/);
 for(const q of ['只有提到一張發票，不知道是哪個補助計畫。','縣府補助和公益勸募可用同一張發票兩邊全報嗎？','信用合作社補助同張發票另一機關能不能再報全額？'])a.equal(f(q),null,q);
});
