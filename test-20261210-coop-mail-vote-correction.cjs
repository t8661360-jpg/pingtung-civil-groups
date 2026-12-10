const t=require('node:test'),a=require('node:assert/strict'),r=require('./cooperative-assembly-calendar').failedOrdinaryCoopAssembly;
t('corrected ten days takes precedence over nine; voting response not meeting attendance',()=>{
 const q='普通合作社社員大會真的流會兩次，理事會有書面告知全體社員、已載要表決的事項。原先打算留九天，現在更正留十天才截止，最低期限夠不夠；如果最後全體40人只有19人表示意見，主管機關可以因此命令解散嗎？';
 const x=r(q);a.match(x?.summary??'',/更正後 10 日，已達/);a.match(x.summary,/未表示意見的是 21 人/);a.match(x.summary,/得命令解散；不是自動解散/);
 const y=r(q.replace('只有19','只有20'));a.match(y?.summary??'',/沒有超過半數，不能依這一款/);
});
t('one actual failed assembly cannot use the mechanism, despite ten-day written notice',()=>{
 a.match(r('還是普通合作社，只有一次流會，並非兩次。已準備書面題目、也要給十天，可否就按同一條用通信表決？')?.summary??'',/第一次流會不能/);
});
t('negated defeated motion still leaves two real failed meetings',()=>{
 const x=r('我問的是兩次真的開不成，不是同個議案已經投票沒過。一般合作社，理事會想把還要討論的案子寄給全體社員，讓大家九天內寄回，這期限合不合？');
 a.match(x?.summary??'',/不到 10 日，不夠/);
});
