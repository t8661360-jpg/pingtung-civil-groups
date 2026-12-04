const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-finance-meeting-month').reportingPeriodFirst;
t('actual close cannot be extended on the basis of a later meeting',()=>{
 const r=f('我們一般協會帳只關到三月底，四月那幾筆還沒核，五月開會年中的收支上面可以先寫到四月底嗎？');
 a.match(r?.summary,/不能.*1月1日至3月31日/);
 a.doesNotMatch(r?.summary,/4月30日/);
});
t('explicit corrected close reverses the result, no guessed missing date',()=>{
 const r=f('更正，不是四月還沒結，這次一般協會四月底的帳已經確實結完，期中收支到哪一天？',new Date('2026-12-04'),true);
 a.match(r?.summary,/1月1日至4月30日/);
 const u=f('一般協會今年到四月底都還沒結帳的期中收支，我可以照四月底先填嗎？');
 a.match(u?.summary,/不能.*最後確實結帳/);
 a.doesNotMatch(u?.summary,/1月1日至4月30日/);
});
t('last year and board/delegate assembly minutes stay distinct',()=>{
 const r=f('我們一般協會，現在四月底未結，期中收支能先填嗎，能代替去年決算嗎；理事會紀錄和會員大會紀錄是不是都30日？');
 a.match(r?.summary,/不能/);
 const steps=JSON.stringify(r?.steps);
 a.match(steps,/不能取代.*1月1日至12月31日.*閉會後30日.*理事會.*自行留存/s);
 a.equal(f('另問，普通合作社今年四月尚未結帳，不是一般協會，我想填年度收支算到開會前一天嗎？'),null);
});
