'use strict';
const test=require('node:test'),a=require('node:assert/strict'),f=require('./association-charter-tally-order').ordinaryAgenda;
const clear='一般協會只在縣府立案，會員大會67位應出席，45位有效出席，普通議案23票同意。不是解散或修章。這案可以過嗎？';
test('refused categories and actual agenda give different decisions',()=>{
 for(const q of [clear,'一般協會會員大會，六十七個要來，四十五個有到，二十三個點頭，例行活動幾點開始的一般案有過嗎？','一般協會會員大會有80位應出席、50位有效出席，普通議案不是修章也不是解散，26票同意。可以作決議嗎？'])
  a.match(f(q)?.summary??'',/普通議案.*達標/);
 a.match(f(clear.replace('23票','22票'))?.summary??'',/22 票不夠/);
 a.match(f(clear.replace('45位','33位'))?.summary??'',/沒有成會/);
 for(const q of [clear.replace('普通議案','正式修章'),clear.replace('一般協會','合作社'),clear.replace('會員大會','理事會'),clear+'同時要算委託',clear.replace('23票','46票')])a.equal(f(q),null,q);
});
test('separate votes remain separate',()=>{
 const q='只有縣府立案的一般協會會員大會，67位應出席、45位有效出席。普通議案23票同意；同一場另外一案是正式修章，另案也是23票。兩個都通過嗎？';
 a.match(f(q)?.summary??'',/23 票達標。.*修章案至少 30 票；23 票未通過，還差 7 票/);
});
test('missing agenda choice preserves arithmetic and admits registration conditions',()=>{
 const q='只有縣府立案的一般協會會員大會有67位應出席、45位有效出席、23票同意。還不知道是普通議案或章程變更。';
 const first=f(q);a.match(first.summary,/45 人.*先確認/);a.equal(first.choices.length,2);
 const answers=first.choices.map(x=>f(x.question,first.ordinaryAgendaContext));a.match(answers[0].summary,/23 票達標/);a.match(answers[1].summary,/30 票；23 票未通過/);
 a.equal(f(first.choices[0].question),null);
});
