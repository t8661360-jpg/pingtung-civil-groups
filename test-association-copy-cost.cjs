const t=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-copy-cost.js');
t('own data copy permits only necessary expenses, not linking unrelated dues, and gives the right clock',()=>{
 const q='不是向縣府調公文，我是向協會要本人資料複本。能收必要成本，還是得先繳會費欠款才給？';
 const x=route(q);a.match(x.summary,/必要成本.*不得把不相干的會費欠款.*受理後 15 日.*再延 15 日.*書面/);
 a.match(route('我只是想拿自己在這家協會留下的那一份紀錄，不是要別人的名冊。影印錢要我出嗎？').summary,/必要成本/);
});
t('copies and correcting inaccurate own data have separate costs and time',()=>{
 const q='向普通協會拿自己的聯絡資料複本，並更正其中錯的電話。兩件能依個資法第14條收必要成本嗎？';
 const x=route(q);a.match(x.steps[0][1],/15 日/);a.match(x.steps[1][1],/不是只更正.*30 日.*書面/);
 const y=route('更正剛才，只剩更正協會保有的本人錯誤電話，不申請閱覽或複本了。是否仍適用個資法第14條影印成本？');
 a.equal(y.steps.length,2);a.match(y.summary,/30 日/);a.doesNotMatch(y.summary,/15 日/);
});
t('keeps noncopy disputes, county public information, full rosters and deletion out of the fee-specific route',()=>{
 for(const q of ['我不要自己的資料，要向縣府申請協會的報備紀錄複本，費用怎算？','協會能不能提供全員名冊給我？收取費用嗎？','協會可以讓我查詢我自己的會費繳款記錄嗎？','我想刪除協會保有我的資料，費用是多少？']){
 assertNone(q);
 }
 function assertNone(q){a.equal(route(q),null);}
});
