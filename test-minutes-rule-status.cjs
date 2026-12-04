const test=require('node:test'),a=require('node:assert/strict'),f=require('./association-ordinary-annual-accounts').minuteRuleStatus;
const steps=x=>JSON.stringify(x?.steps??[]);
test('current rule, known meeting, and hypothetical 45-day draft',()=>{
 for(const q of ['一般協會會員大會紀錄，聽說修法草案擬從閉會後30天改45天，現在送件要用哪個？','更正，不是問更改開會日期，我是一般協會問現在法定的會議紀錄報備，草案45日是否已經可以用？']){
  const x=f(q);a.match(steps(x),/尚未生效的草案.*正式公布.*生效日/);a.doesNotMatch(x.summary,/45/);
 }
 a.match(f('一般協會會員大會紀錄草案擬改45日，現行日數從哪起？').summary,/實際閉會後30日/);
});
test('give known rules first without guessing the missing meeting',()=>{
 const x=f('一般協會有人稱會議紀錄現在改成45日，我不確定是舊規、草案還是已公告，30日從哪一天算？');
 a.match(x.summary,/先分會議種類.*閉會後30日.*理事會或監事會.*不是一律/);
 a.match(steps(x),/實際閉會日/);
 a.match(f('一般協會理事會紀錄新版也是30日嗎，不是會員大會的紀錄？').summary,/原則自行留存/);
});
test('separate the commercial guild and genuine procedural or legislative case',()=>{
 const x=f('另問，商業同業公會理事會會議紀錄，有人說新版也30天，和社會團體一樣嗎、會後要給誰？');
 a.match(x.summary,/15日內分送各會員.*目的事業主管機關/);
 a.equal(f('一般協會會員大會臨時改期，新的會議紀錄如何修改？'),null);
 a.equal(f('普通合作社社員大會會議紀錄草案改45天嗎？'),null);
});
