'use strict';
const test=require('node:test'),a=require('node:assert/strict'),r=require('./association-recall-address-agenda').planned;
test('改五個月成滿六個月，保留原理事互選的實況',()=>{
 const first=r('一般協會理事長是理事中互選，才就任五個月。會員想直接連署罷免，現在能提出嗎、由哪個會議表決、要先找誰？');
 a.match(first.summary,/未滿六個月.*不得提出/);
 const next=r('只更正，這位一般協會理事長今天剛好就任滿六個月，不是五個月。其他條件不變，會員可以直接召開會員大會來罷免嗎？',first.plannedRecallContext);
 a.match(next.summary,/已滿六個月.*原選任的理事會.*不是會員大會/);
});
test('原9名理事，4有效簽署已達；主管機關只指定召集人',()=>{
 const x=r('另問一般協會，理事長是理事互選並已任七個月。原選舉理事有9名，4名寫理由連署；提給誰、是否達門檻、要不要副知縣府、被罷的理事長自己召集嗎、答辯期限之後多久開？');
 a.match(x.summary,/原選任的理事會/);a.match(x.steps[0][1],/至少 3 人簽署.*4 份有效簽署即達/);a.match(x.steps[1][1],/答辯截止後15日內/);
});
test('另問理事而非理事長，原會員大會仍適用，不吞兩職混問',()=>{
 const x=r('另外一案：一般協會理事本身是會員大會原選出的，不是罷免理事長職務，已任七個月。哪個會議表決，出席和同意怎麼算？');
 a.match(x.summary,/原選任的會員/);
 a.equal(r('重新問普通協會：有一名一般理事是會員大會選的並任職七個月，另一位是這些理事互選出來的理事長、才任五個月；兩人都沒有辭職。如何提出罷免？'),null);
 a.equal(r('商業同業公會理事互選出來的理事長，上任七個月，可以怎麼提罷免？'),null);
});
test('spoken chair under six months is not an assembly-elected board member',()=>{
 const x=r('才當五個月的會長是那九個理事互選的，有三個簽名，這樣可以直接送罷免了嗎？是全體會員投，還是原來理事投？一般協會。');
 a.match(x.summary,/未滿六個月.*不得提出/);
 a.match(x.steps[0][1],/至少 3 人簽署.*3 份有效簽署/);
 a.match(x.steps[2][1],/不把會員大會/);
 const y=r('更正：不是五個月，已剛滿六個月。其他都不變，原選他的九位理事裡有三個人有效署名。可以提出理事長罷免嗎？',x.plannedRecallContext);
 a.match(y.summary,/已滿六個月.*原選任的理事會/);
 a.match(y.steps[0][1],/至少 3 人簽署.*3 份有效簽署/);
 a.equal(r('一般協會的會長剛當五個月，可以直接送罷免嗎？會員投還是理事投？'),null);
 a.equal(r('商業同業公會的會長是那九個理事互選的，剛滿六個月，可以直接送罷免嗎？'),null);
});
