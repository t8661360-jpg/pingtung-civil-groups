const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./commercial-chamber-join.js').route;
test('short western-medicine guild phrasing and explicitly excluded pharmacist',()=>{
 const oral='藥局真的只有調藥賣藥，沒賣保健食品或化妝品，也沒有其他商業登記，西藥公會要加嗎？';
 a.match(f(oral)?.summary??'',/如果這間確實持有藥局許可.*不必加入西藥商業同業公會.*確認/);
 const contrast='不是問藥師本人要不要加入藥師公會，是問有藥局許可只做藥師業務這間店要不要加入西藥商業同業公會。';
 a.match(f(contrast)?.summary??'',/持照藥局，不因這部分業務就必須加入西藥商業同業公會/);
 a.equal(f('藥師本人要不要加入藥師公會？'),null);
});
test('do not mix facts across named pharmacies, keep existing guild and correction separate',()=>{
 const r=f('甲合法藥局僅藥事；乙合法藥局同時營利販售非藥品且辦妥商業登記；既存西藥商業同業公會是否要入縣商業會，三者各自要不要加入哪一個？');
 a.match(r?.summary??'',/甲：.*不因這部分.*乙：.*應加入所在地西藥商業同業公會.*公會本身：.*應入所在地縣/);
 const c=f('更正，甲藥局也有兼賣非藥並已辦商業登記，原本持有藥局許可不變，問甲不是縣商業會。');
 a.match(c?.summary??'',/完成商業登記，應加入所在地西藥商業同業公會/);
 a.doesNotMatch(c.summary,/另須加入所在地縣/);
 a.equal(f('更正，甲藥局兼賣非藥品，營業稅怎麼繳？'),null);
 const unknown=f('我們藥局看起來像有賣藥，不確定有沒有執照，西藥公會要入嗎？');
 a.match(unknown?.summary??'',/目前不能只憑/);
});
