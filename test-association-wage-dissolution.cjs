'use strict';
const {wageAndDissolution:f}=require('./association-unpaid-wage-triage'),test=require('node:test'),a=require('node:assert/strict');
const raw='我們協會沒有錢了付不出總幹事薪水，可以直接解散嗎';
const txt=x=>[x?.summary,...(x?.steps??[]).flat()].join(' ');
test('answers both the current wage debt and a lawful association dissolution',()=>{
 for(const q of [raw,'欠的總幹事薪水怎麼辦？我們這個一般協會現在連支付工資的錢都沒有。可不可以理事長宣布解散就不用付？','我們是一般協會，帳戶沒錢了，還欠受僱的總幹事兩個月薪水。是不是關掉協會、解散就好了？']){
  const r=f(q);a.match(txt(r),/工資仍是協會的債務/);a.match(txt(r),/會員或會員代表大會決議/);a.equal(r.choices.length,2);
 }
});
test('two real branches must preserve wages and only use court terms for registered corporations',()=>{
 const first=f(raw); const both=first.choices.map(x=>f(x.question,first.wageAndDissolutionContext));
 a.match(txt(both[0]),/只有主管機關立案/);a.doesNotMatch(txt(both[0]),/十五日內報告法院/);
 a.match(txt(both[1]),/十五日內報告法院/);
 for(const r of both){a.match(txt(r),/工資仍是協會的債務/);a.equal(r.choices,undefined);}
 a.equal(f(first.choices[0].question),null);
 a.match(txt(f('更正，說的是一般協會已經在法院登記為社團法人，不是只有縣府立案。有薪水未付，現在理事會說解散了就算付清，這對嗎？')),/已向法院登記/);
});
test('unrelated cooperation, guilds, internal dues, volunteer or unpaid only remain outside route',()=>{
 for(const q of [raw.replace('協會','合作社'),raw.replace('協會','商業同業公會'),raw.replace('薪水','會費'),'一般協會我沒有受僱，只是志工，欠交通費和薪水要解散嗎？','一般協會沒收到補助欠社工薪資，找誰申訴？','一般協會沒錢能不能自行解散？'])a.equal(f(q),null,q);
});
