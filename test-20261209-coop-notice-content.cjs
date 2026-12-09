const {test}=require('node:test'),a=require('node:assert/strict'),{cooperativeNoticeContent:f}=require('./cooperative-assembly-calendar.js');
const s='普通合作社社員大會訂12月27日，12月17日送達書面通知，但通知完全沒寫提議事項。十天到了，能當作通知完整嗎？';
test('content deficiency, synonymous colloquial and reversed',()=>{
 const q=[s,'我們合作社不是信合社，27號要開社員大會啦，17號有收到紙本，但那張只說在哪、幾點，沒半句寫要討論啥。這樣十天算數也算通知好了嗎？','不是說17日沒收到，是12月17日已收到紙本，但紙上沒寫提案。普通合作社12月27日開社員大會，這樣通知合法嗎？'];
 for(const raw of q){const x=f(raw);a.match(x?.summary||'',/^不算完整。/,raw);a.match(x?.steps[0]?.[1]||'',/七日前/);}
});
test('condition-only correction and mixed charter without capturing unknown domains',()=>{
 const prior=f(s).cooperativeAssemblyCalendarContext;
 const x=f('更正，提議事項和會議目的其實已經完整寫在通知正文，沒另附議程。現在還會只因未另附而不完整嗎？',prior);
 a.match(x?.summary||'',/^不是只因沒另附議程/);
 const y=f('普通合作社社員大會紙本通知沒列提議事項，臨時加改章程要怎麼做？');
 a.match(y?.steps[1]?.[1]||'',/出席社員過半同意/);
 for(const q of ['信用合作社社員大會紙本通知沒列提議事項，可否算完整？','普通合作社社員大會通知沒寫提議事項，監事會的年度書類也還沒送，41人出席怎麼算？','另問一般協會，紙本通知沒列提議事項，怎麼處理？'])a.equal(f(q,prior),null,q);
});
test('do not confuse the actual date lead with the ten-day filing rule',()=>{
 a.match(f(s)?.steps[0]?.[1]||'',/相隔 10 日，時間達七日前/);
 a.match(f(s.replace('12月17日','12月22日'))?.steps[0]?.[1]||'',/相隔 5 日，未達七日前/);
});

test('ask only about the missing content of the existing notice',()=>{
 a.match(f('普通合作社社員大會的書面通知沒附議程，不知道正文有沒有提議事項，現在能判定通知完整嗎？')?.summary||'',/還不能.*正文是否已寫明召集事由和提議事項/);
});
