const test=require('node:test'),a=require('node:assert/strict'),f=require('./cooperative-assembly-calendar');
const report=r=>JSON.stringify(r?.steps??[]);
test('Chinese clause separators and spoken dates keep separate roles',()=>{
 const semanticallySame=[
  '普通合作社，12月28日開例行社員大會，12月21日才送年度決算給監事，滿十天嗎？',
  '普通合作社，12月28日開例行社員大會、12月21日才送年度決算給監事，滿十天嗎？',
  '普通合作社，十二月二十八號開社員例會、二十一號才給監事看決算，提前十天夠嗎？',
  '不是二十一號開，普通合作社是12月28日開例行社員大會、12月21日交監事，這樣有十天嗎？',
  '普通合作社，12月21日送決算給監事、例行社員大會：12月28日，十天夠嗎？'
 ];
 for(const q of semanticallySame){const r=f(q);a.match(r?.summary,/12月21日.*12月28日.*相隔7天.*不足/,q);}
});
test('when actual date differs, change the days, not the legal rule',()=>{
 const r=f('普通合作社，12月28日開例行社員大會、12月18日送決算給監事，十天夠嗎？');
 a.match(r?.summary,/相隔10天.*已滿/);
 const absent=f('普通合作社12月28日開例行社員大會、會前十日送監事會，我只有會議日，實際送決算日期不清楚，請問是否已滿十日？');
 a.match(absent?.summary,/還缺實際送交監事會的日期/);
 a.equal(absent.cooperativeAssemblyCalendarContext.sent,null);
});
test('calendar follow-up preserves dates; missing formal approval cannot be treated as filing trigger',()=>{
 const q='普通合作社，12月28日開例行社員大會、12月21日送決算給監事，滿十天嗎？';
 const r=f(q);
 const early=f('更正，這場是依法另外召集的臨時社員大會，不是原例行會重排，還要十日嗎？還沒承認能否先報備？',r.cooperativeAssemblyCalendarContext);
 a.match(early?.summary,/相隔7天.*不以例行會10日/);
 a.match(report(early),/未承認前不能.*報備.*實際承認/);
 a.match(report(early),/7日前.*3日.*一個月/);
 a.equal(f('另問，信用合作社，例行社員大會12月28日、12月21日送決算給監事，十天夠嗎？',r.cooperativeAssemblyCalendarContext),null);
});
