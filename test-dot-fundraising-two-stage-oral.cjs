const test=require('node:test'),assert=require('node:assert/strict'),route=require('./charitable-fundraising-closeout');
test('plain language says the first deadline is not delayed by unfinished use',()=>{
 const r=route('我們那個公開募錢的時間結束了，東西還沒發完。第一份帳要等都發完才公布嗎？');
 assert.match(r?.summary??'',/不用等.*次日起30日/);
 assert.match(JSON.stringify(r?.steps),/計畫執行完竣後30日/);
 assert.match(route('更正，現在是已經公告過第一份，而且原來用款計畫今天實際執行完竣；這次從哪個時點算30日，還要公告及報嗎？',r.fundCloseoutContext)?.summary??'',/實際執行完竣後算30日/);
});
test('a payment question and report use the same, confirmed fundraising activity',()=>{
 for(const [q,p] of [['我們是普通協會，募款活動已經到期，辦活動的款有一筆剛好一萬元，可以給現金嗎？活動收支多久要公告？',/次日起30日.*一萬元不能付現/],['更正，不是一般會費，我問公益勸募支出9999元。這筆一定不能給現金嗎、憑證還要留嗎、活動期滿的公告從哪天開始算？',/次日起30日.*9,999元.*保存憑證/]])assert.match(route(q)?.summary??'',p);
});
test('won’t guess nonprofit ordinary accounts, unauthorized fundraising or personally identifying data',()=>{
 const r=route('公開公益勸募活動期滿，但使用計畫未完工，第一份收支報告何時公告？');
 assert.equal(route('換題：普通協會年度收支報告何時公告？',r.fundCloseoutContext),null);
 assert.equal(route('我們沒有許可的公開勸募活動到期，可以照期限公告嗎？'),null);
 assert.doesNotMatch(route('公開勸募期滿，要把證號和銀行帳號公開徵信嗎？')?.summary??'',/募款期滿先報收支/);
});
