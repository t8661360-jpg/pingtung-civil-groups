const t=require('node:test'),a=require('node:assert/strict'),route=require('./cooperative-petition-assembly').route;
const q='我們普通合作社八十個社員，20個人寫清楚要開臨時社員大會的理由跟提案，交給理事會之後整整十天沒有召集通知。連署夠不夠？現在能自己開嗎？要先找主管機關嗎？';
t('fourth petitioner threshold and valid plain requests',()=>{
const x=route(q);a.equal(x.coopPetitionPriority,true);a.match(x.summary,/至少要 20 人.*達到.*先呈報主管機關/);
const y=route('上一題改一個數字：普通合作社全體80人，不是20，是19名社員請求召集，理事會一樣十天沒通知。十九人這樣可以呈報後自行召集嗎？',x.coopPetitionContext);
a.equal(y.coopPetitionPriority,true);a.match(y.summary,/19 人未達全體 80 人的四分之一（至少 20 人）/);
const u=route('普通合作社20名社員寫好理由和臨時社員大會的議案，送理事會十天沒發召集通知，可以由這20位自己開嗎？全體有幾人我不知道。');
a.match(u.summary,/還要知道全體.*如果書面請求符合門檻/);a.equal(u.coopPetitionContext.total,null);
const v=route('更正：理事會在第九天已發出召集通知，只是第十五天才開。這20名社員還能以超過十天為由自己開嗎？',x.coopPetitionContext);
a.match(v.summary,/不能只因.*另開/);
const w=route('上一題改一個數字：普通合作社全體80人，不是20，是19名社員請求召集，理事會一樣十天沒通知。十九人這樣可以呈報後自行召集嗎？',v.coopPetitionContext);
a.equal(w.coopPetitionPriority,true);a.match(w.summary,/19 人未達/);
a.equal(route('換新題，商業同業公會會員會費怎麼繳？',x.coopPetitionContext),null);
});
