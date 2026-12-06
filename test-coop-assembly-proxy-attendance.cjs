'use strict';
const f=require('./cooperative-assembly-calendar').ordinaryCoopAssemblyTally;
const test=require('node:test'),assert=require('node:assert/strict');
const ordinary='一般合作社全體80位社員，社員大會有40位親自到場，另1位沒來的社員書面委託給已到場的社員，對方只代他，可以開會嗎？一般議案幾票同意？';
const same='一般合作社80位社員，社員大會只有39位親自到場，兩位缺席的社員書面委託同一位在場社員，兩張都能算進出席嗎？';
const split='40位親自到場，加1位沒來的社員有效書面委託給在場社員，對方只代他；一般合作社有80位社員，社員大會可以開會嗎？';
const pairs='一般合作社80位社員、39位親自出席，兩張有效書面委託分別給兩位不同且都到場的社員，一人只代一位；社員大會可以開會嗎？';
const mixed=ordinary+'同一天另一場理事會有5位理事但只到2位，可以把它的大會委託算進去嗎？';
const notice=ordinary+'開會通知提前7天書面發了，只有日期沒有原因和議案可以嗎？';
const look=r=>[r?.summary,...(r?.steps??[]).flat()].join(' ');
test('ordinary cooperative assembly uses eligible written proxy and two strict majority counts',()=>{
 for(const q of [ordinary,split,ordinary.replace('40位','四十位'),ordinary.replace('40位親自到場','不是39位已包含委託，是40位親自到場')]){
  const a=f(q);assert.match(look(a),/40 位親自到場.*共 41 人有效出席.*至少 21 票同意/);assert.equal(a.refs[1].source.endsWith('flno=50'),true);
 }
 assert.match(look(f(ordinary+'另有21票同意。')),/已有 21 票，票數達標/);
 assert.match(look(f(ordinary+'另有20票同意。')),/只有 20 票，票數未達標/);
});
test('one proxy cannot stand for two and separate agents can',()=>{
 assert.match(look(f(same)),/至多 40 人.*未成會/);
 assert.match(look(f(pairs)),/39 位親自到場加 2 位合法代理，共 41 人.*21 票/);
 assert.match(look(f(same.replace('39位','40位'))),/請核明依法可計入/);
});
test('notice and same-day board are separate and special types excluded',()=>{
 assert.match(look(f(mixed)),/5 位理事至少 3 位出席；你說 2 位，未成會.*不能挪來補理事會/);
 assert.match(look(f(notice)),/七日前書面通知.*提議事項.*只寫日期不夠/);
 for(const q of [ordinary.replace('一般合作社','信用合作社'),ordinary.replace('社員大會','社員代表大會'),ordinary.replace('書面委託','口頭委託'),ordinary+'另問改選的選舉結果異議。'])assert.equal(f(q),null,q);
});
