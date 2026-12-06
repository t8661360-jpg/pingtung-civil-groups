'use strict';
const test=require('node:test'),a=require('node:assert/strict'),f=require('./requested-extraordinary-meeting').qualifiedAssemblyReceipt;
const known='只有縣府立案的一般協會，有110位核定會員，22位有效書面連署臨時會員大會，理事長已簽收33天，還沒開完，我們可以自己開嗎？';
test('distinguish actual receipt and its day count from posting',()=>{
 const r=f(known);a.match(r.summary,/110 人.*22 人.*實收已 33 日.*已超過.*是否指定一位理事.*不能/);
 a.match(f(known.replace('33天','29天')).summary,/不能認定已超過30日/);
 a.match(f(known.replace('理事長已簽收33天','只是寄出33天，無法證明實收日期')).summary,/不能判定30日已過/);
 a.match(f(known.replace('22位有效','21位有效')).summary,/人數不足，不能從這次請求起算/);
 a.match(f('更正唯一條件：同一個一般協會，110位會員、有22位有效書面連署，雙掛號只是寄出33日，還無法證明理事長哪天收到。可以報逾期嗎？',r.receiptScope).summary,/只知道寄出.*不能判定/);
});
test('court and filing choices preserve numbers and do not flip month to days',()=>{
 const q='一般協會有110位核定會員，22位有效書面連署開臨時會員大會。還不知道是否有到法院登記，也沒有回執。';
 const first=f(q);a.equal(first.choices.length,2);
 const b=first.choices.map(k=>f(k.question,first.receiptScope));a.match(b[0].summary,/110 人.*22 人.*不能判定30日/);a.match(b[1].summary,/110 人.*22 人.*至少 11 人.*一個月.*法院.*無簽收日期/);a.equal(f(first.choices[1].question),null);
});
test('meeting minutes calendar and unrelated routes remain independent',()=>{
 const a1=f(known+'日後大會紀錄要何時送？');a.match(a1.steps.at(-1)[1],/該次閉會後起算30日/);
 for(const q of [known.replace('一般協會','農會'),known.replace('臨時會員大會','臨時理事會'),known+'另場監事會有自己的連署。',known.replace('只有縣府立案','已經在法院登記為社團法人')])a.equal(f(q),null,q);
});
