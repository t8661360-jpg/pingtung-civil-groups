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
test('changing assembly kind does not turn a statutory duration into a calendar date',()=>{
 const base=r('普通合作社，例行社員大會12/28、12/21才送決算監事，七天夠嗎？');
 const correction=r('更正，這場是依法另外召集的臨時社員大會，不是原例行會重排，還需要會前10日送監事？',base.cooperativeAssemblyCalendarContext);
 a.match(correction.summary,/12月21日.*相隔7天.*不以例行會10日/);
 const short=r('更正，這是依法另召的臨時社員大會，不是只改日期。還套十天送審嗎、社員通知須七天嗎、一個月何時開始？',base.cooperativeAssemblyCalendarContext);
 a.match(short.summary,/12月21日.*相隔7天.*臨時會/);
 a.match(short.steps.flat().join(' '),/7日前.*3日.*承認後一個月/s);
 const regular=r('更正，是原本例行社員大會臨時改日期，不是依法另外召集的臨時社員大會，12月21日到12月28日還得滿十天嗎？',correction.cooperativeAssemblyCalendarContext);
 a.match(regular.summary,/12月21日.*相隔7天.*不足/);
 a.match(r('更正，18日才送監事，確定有會前10日嗎？',regular.cooperativeAssemblyCalendarContext).summary,/12月18日.*相隔10天.*已滿/);
});
test('compact first question and minimum lead-time phrases',()=>{
 const q='普通合作社12月28日加開臨時社員大會，不是改期，12月21日送監事，有無十日限制、書面通知仍幾天？';
 const x=r(q);
 a.equal(x.datedCooperativeAudit,true);
 a.match(x.summary,/相隔7天.*臨時會/);
 a.equal(r(q.replace('普通合作社','信用合作社')),null);
 const base=r(late);
 for(const phr of ['至少10日','提前10日','10日前','開會前10日']){
  a.match(r('補充，監事送審到底要'+phr+'送監事嗎？',base.cooperativeAssemblyCalendarContext).summary,/12月21日.*相隔7天.*不足/);
 }
});
