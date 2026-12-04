const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./cooperative-assembly-calendar');
const late='普通合作社，社員年度大會12/28開，理事會12/21才交年度決算給監事，只有7天，能照常審決算嗎？';
test('elapsed days determine the one pre-audit condition, not all other steps',()=>{
 const base=r(late);
 a.match(base.summary,/12月21日.*12月28日.*相隔7天.*不足/);
 a.match(r('普通合作社12月28日開社員大會，12月21日才把年度決算交監事，這樣來得及嗎？書面通知和監事回報各要提前幾天？').summary,/相隔7天.*如果是例行.*沒有滿/);
 a.match(r('我們是一般合作社，12月28號社員大會，21號才把全年決算報表交監事看，滿不滿十天？').summary,/相隔7天.*沒有滿/);
 const x=r('更正，12月18日已送監事審核，有十天嗎？',base.cooperativeAssemblyCalendarContext);
 a.match(x.summary,/相隔10天.*已滿這項.*不代表/);
 const y=r('更正，不是年度社員大會，是依法另行召集的臨時社員大會，這個十天是否還要？一個月報主管機關從監事簽名開始嗎？',base.cooperativeAssemblyCalendarContext);
 a.match(y.summary,/另行召集的臨時會.*不以例行會10日/);
 a.match(y.steps.flat().join(' '),/7日前.*3日.*承認後一個月/s);
});
test('safe choices, year rollover and a distinct organization do not follow old context',()=>{
 const amb=r('普通合作社12月28日開社員大會，12月21日才把年度決算交監事，這樣有十天嗎？');
 a.equal(amb.choices.length,2);
 a.match(r(amb.choices[0].question,amb.cooperativeAssemblyCalendarContext).summary,/相隔7天.*不足/);
 a.match(r(amb.choices[1].question,amb.cooperativeAssemblyCalendarContext).summary,/臨時會.*不以例行/);
 a.equal(r(late.replace('普通合作社','信用合作社')),null);
 const newyear='普通合作社，民國116年1月10日開例行社員大會，民國115年12月31日才送年度決算給監事，滿10日嗎？';
 a.match(r(newyear).summary,/相隔10天.*已滿/);
 a.doesNotMatch(r(newyear.replace(/民國11[56]年/g,'')).summary,/相隔10天/);
 a.equal(r('換題，一般協會要問個資法，多久要報？',amb.cooperativeAssemblyCalendarContext),null);
});
