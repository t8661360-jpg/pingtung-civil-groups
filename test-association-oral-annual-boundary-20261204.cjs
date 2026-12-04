const {test}=require('node:test'), assert=require('node:assert/strict'),route=require('./association-ordinary-annual-accounts');
const cases=['五月才開大會，我們一般協會結去年的帳，是不是要把今年頭四個月算進去？決算最晚何時做？','我是一般協會，今年1月到4月要不要一起算進去年的決算？五月才開會員大會。','更正，不是問送件。我們是一般協會，去年決算不能把今年前四個月併入，對嗎？什麼時候編？'];
test('oral year boundary and exact compile rule',()=>{for(const q of cases){const r=route(q);assert.match(r.summary,/不用把今年這幾個月併進去.*1月1日至12月31日.*若帳已結到4月30日/);assert.match(r.steps.flat().join(''),/終了後三個月內編/);assert.equal(r.choices,undefined);}});
test('does not silently replace other organization or accrual fact',()=>{assert.equal(route('我們是商業同業公會，去年決算是否要把今年前四個月算進去？'),null);assert.doesNotMatch(route('一般協會去年決算，有一筆應收款今年前四個月才收到，要不要併入去年帳？')?.summary||'',/不用把今年這幾個月併進去/);});
