const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-stock-exit.js');
const asks=['我是普通合作社社員，還欠合作社一筆錢，繳過的股金可以直接拿來抵掉嗎？','一般合作社社員有借款還沒還清，能不能從已繳的股份裡直接扣，不另外繳錢？','我們不是信用合作社，是一般合作社，社員欠社裡錢，能直接用實繳股金沖欠款嗎？'];
test('three colloquial ordinary cooperative paid share offsets get the same rule',()=>{for (const q of asks){const r=route(q);a.equal(r?.paidOffsetPriority,true);a.match(r.summary,/不得直接抵銷/);a.match(r.refs[0].source,/flno=18$/);}});
test('correction carries known ordinary cooperative only in the same conversation',()=>{
 const q='更正，我問的是現在能不能個別退社請領退股，不是用股金直接抵債；我還沒正式退社。';
 const r=route(q,route(asks[0]).coopStockContext);a.match(r.summary,/不能.*立即領錢/);a.match(JSON.stringify(r.steps),/第27條.*第30條/);a.equal(route('另問，'+q,route(asks[0]).coopStockContext)?.paidOffsetPriority,undefined);
});
test('leave unpaid or credit cooperative cases out of the ordinary paid share branch',()=>{for(const q of ['信用合作社的已繳股金，可以直接抵欠款嗎？','一般合作社未繳的股金可以用應付給我的代墊款沖帳嗎？','普通合作社已退社的應付退股款可以抵欠款嗎？'])a.notEqual(route(q)?.paidOffsetPriority,true);});
