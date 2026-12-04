const test=require('node:test'),a=require('node:assert/strict');
const {missingOrSameDayNotice:f,route}=require('./meeting-notice-calendar');
const now=new Date('2026-12-04T02:10Z');
test('unknown meeting or specific date gives both rules first and retains planned month',()=>{
 const r=f('下個月要開會，最晚哪一天要通知會員或理監事？',now);
 a.match(r.summary,/大會通常15日前.*通常7日前/);a.equal(r.choices.length,4);
 const x=f(r.choices[1].question,now);a.match(x.summary,/開會7日前.*補實際開會日期/);a.equal(x.nextNoticeDate.kind,'directors');
 a.match(route('115年12月28日',now,x.nextNoticeDate).steps.flat().join(' '),/2026年12月21日/);
});
test('same day with explicit two types reuses one date, day before is not routine',()=>{
 const r=f('還是一般協會：一月二十日理事會、同一天另有會員大會，分別幾天前和哪一天通知？前一天補送可行嗎？',now);
 a.equal(r.choices,undefined);const s=r.steps.flat().join(' ');
 a.match(s,/理事會：通常7日前.*1月13日/);a.match(s,/大會：通常15日前.*1月5日/);a.match(s,/前一日送達.*寄出不等於送達/);
});
test('specific individual, cross-org, and past notices keep the specialized routes',()=>{
 for(const q of ['協會理事會一月20日，最晚哪一天通知？','合作社下個月要開會，最晚哪一天通知社員和理事？','一般協會一月二十日理事會及同日大會，分別幾天前通知？已寄通知要補改選。'])a.equal(f(q,now),null);
});
test('chosen meeting accepts only the missing day without forgetting next month across New Year',()=>{
 const r=f('下個月要開會，最晚哪一天要通知會員或理監事？',now);
 const x=f(r.choices[1].question,now);
 a.equal(x.nextNoticeDate.relativeMonth,'下個月');
 a.match(f('20號',now,x.nextNoticeDate).steps.flat().join(' '),/2027年1月13日/);
 a.equal(f('換題，我問員工薪水',now,x.nextNoticeDate),null);
});
