const a=require('node:assert/strict'), t=require('node:test'), {planned:p}=require('./association-recall-address-agenda');
const short='我們是一般協會，不是要把他退會，是會員大會當天想臨時提案把只上任四個月的理事換下來，可以直接投票嗎？現在能做什麼？';
const timely='換個問題，一般協會理事已經做了一年，他是大會選的，原來有80位選舉人，要幾人書面連署、誰來投票、可以在大會當場提案就投嗎？';
t('colloquial removal of the officer is neither member expulsion nor immediate voting',()=>{
 for (const q of [short, short.replace('不是要把他退會','不是除名').replace('換下來','踢掉')]){
  const r=p(q);a.match(r.summary,/未滿六個月.*不得提出/);a.match(JSON.stringify(r.steps),/不能在大會當天才臨時提案直接投票/);
 }
});
t('eligible director versus corrected board-elected chair',()=>{
 const r=p(timely);a.match(JSON.stringify(r),/至少 27 人簽署.*原選出理事或監事的會員（代表）大會/);
 const c=p('更正，不是理事要被罷免，是理事們從理事中選出來的理事長要被罷免；原本投票的是9位理事，已上任一年，誰來召集、要幾人書面連署、至少幾人出席、若6人到要幾票？',r.plannedRecallContext);
 a.match(c.summary,/理事會.*指定其他理事、監事召集/);
 a.match(JSON.stringify(c),/至少 3 人簽署.*至少 5 人出席.*有效出席 6 人，至少 4 票/);
});
t('unrelated and different organization contexts are not taken over',()=>{
 for (const q of ['一般協會請問如何讓欠費會員退會或除名？','一般協會打算投票換一個理事，原定下個月正常改選','換題，普通合作社理事上任四個月，要怎麼罷免、幾人連署？','另問，商業同業公會理事罷免要幾人簽署？','一般協會已完成合法提案和答辯，理事罷免，總共80位會員，已到42人，只有27票贊成，這樣通過嗎？'])a.equal(p(q,p(short).plannedRecallContext),null);
});
