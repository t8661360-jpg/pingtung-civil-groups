const assert=require('node:assert/strict');
const {route}=require('./board-resignation-type');
const industry='不是工會，是工業會，理事臨時辭職，候補理事還沒補上，理事會能用原本開會通知繼續開、要怎麼算出席、是否也要告知會員？';
const community='我在社區發展協會，不是公寓管委會，理事長搬家要辭職，常務理事能先代嗎、多久補選、監事可不可以一起投票、補完後要報什麼給縣府？';
const txt=x=>[x.title,x.summary,...x.steps.flat()].join(' ');
for(const q of [industry,'我們是工業會，不是工會。有人從理事辭職，還沒有候補遞補；會議原通知寄過了怎麼辦？']){
 const a=route(q);assert.match(txt(a),/候補只能列席.*過半數出席.*三分之二.*原通知/);
 assert.equal(a.choices.length,2);
 assert.match(route(a.choices[0].question,a.resignationTypeContext).summary,/依法|合法通過/);
 assert.match(route(a.choices[1].question,a.resignationTypeContext).summary,/尚未.*不先/);
}
for(const q of [community,'並非大樓管委會，是社區發展協會。理事長想辭任，常務理事可以暫代嗎？多久要補選？']){
 const a=route(q);assert.match(txt(a),/書面.*一個月.*監事身分不能投.*不足六個月.*三十日/);
 assert.match(route(a.choices[0].question,a.resignationTypeContext).summary,/自出缺日起一個月/);
 assert.match(route(a.choices[1].question,a.resignationTypeContext).summary,/先不要當成已出缺/);
 assert.equal(route('換個問題，佳冬鄉文化類團體有幾個？',a.resignationTypeContext),null);
}
assert.match(route('我們是工會，不是工業會，理事辭職要補人嗎？').summary,/勞工工會.*不.*直接套一般協會/);
assert.equal(route('我在大樓管委會，不是社區發展協會，主委辭職要怎麼補選？'),null);
assert.equal(route('工業同業公會9位理事中有5位出席，3位同意理事辭職可不可以？'),null);
assert.match(txt(route('我們是工業同業公會，理事請辭、候補還沒上，他們要收到會議通知嗎？')),/七日內分送各會員/);
assert.match(route('那已經正式准辭，候補能出席嗎？',route(industry).resignationTypeContext).summary,/未完成遞補/);
