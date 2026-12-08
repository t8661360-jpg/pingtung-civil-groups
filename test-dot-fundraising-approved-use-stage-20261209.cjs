const assert=require('node:assert/strict');
const {test}=require('node:test');
const route=require('./charitable-fundraising-closeout');
const q='我們協會領到公開勸募的許可，收款已停止，核准的運用計畫還沒做完。哪份報告現在要送、哪份等做完才送？還有一筆一萬元可以付現嗎？';
test('現金門檻及兩份報告須回答，而且停止不推定期滿',()=>{
 const a=route(q);assert.match(a.summary,/不一定等於募款期滿/);
 assert.match(JSON.stringify(a),/期滿翌日起30日內.*執行完竣後30日內.*一萬元不能付現/);
});
test('更正為用款完竣，三個月內提同類目的計畫、經同意才動支',()=>{
 const a=route('更正一下，不是今天募集到期，是今天核准的用途都做完了。還有剩餘款，三個月內先做什麼，能自行轉作下次活動嗎？最後的收支還要備查跟公告嗎？',route(q).fundCloseoutContext);
 assert.match(a?.summary??'',/完竣後算30日/);
 assert.match(JSON.stringify(a),/3個月內擬具同類目的使用計畫，經主管機關同意後方可動支/);
});
test('同義換序；未完竣和無許可、換題及非同款源不應誤用',()=>{
 const a=route('我們已取得公益勸募許可，勸募活動已期滿。用款計畫還沒做完，可不可以先把剩餘款轉作明年？哪一份報告要先備查？');
 assert.match(a?.summary??'',/確實期滿就先辦第一份/);
 assert.match(JSON.stringify(a),/不能當完竣後的賸餘自行挪用/);
 for(const alt of ['沒有取得勸募許可，用款計畫還沒做完，哪份報告要公告？','換題：協會年度收支報告何時公告？','合作社沒有勸募的收支要報嗎？'])assert.equal(route(alt,route(q).fundCloseoutContext),null,alt);
 assert.doesNotMatch(route('有公益勸募許可，運用計畫還沒做完，另用私人帳現金付一萬元，哪份報告先？')?.title??'',/收款停止與用款完成/);
});
