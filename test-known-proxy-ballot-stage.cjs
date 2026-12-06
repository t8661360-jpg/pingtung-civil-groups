const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-proxy-arrival').statedElectionBallotStage;
t('known unissued vote avoids asking again, including Taiwanese speech',()=>{
 for(const q of [
 '一般協會在實體會員大會改選。我原已書面委託另一位會員；本人現在趕到，代理人還沒領我的票或投票。我想改本人投票，該先做什麼？可不可以口頭說就算？',
 '我們協會今天現場改選，我剛來，本來請同會的朋友用委託書幫我投，他還沒拿我的票。我自己到了想自己圈，跟工作人員講一下就好嗎？',
 '還沒領票或投票，才有人要改。這是一般協會會員大會現場改選，寫好委託書後本人親自到場，不是要找別人代。如何終止原委託，我們兩個能不能都算我的出席？',
 '一般協會實體改選，代理人持書面但尚未為我領票，我現在本人到場。要不要書面終止、我還要不要簽到、原先代理簽到是否要調整？寫在紀錄就等於能直接投嗎？'
 ]){const r=f(q);a.match(r.summary,/書面終止委託.*簽到.*本人.*領票/,q);a.equal(r.choices,undefined);}
});
t('positive cast correction cannot double vote',()=>{
 const q='只更正：一般協會這場改選的代理人不是還沒投，是早已投下我的那張票。我剛到，可不可以直接書面終止後再投一次同一案？';
 const r=f(q);a.match(r.summary,/不能.*同一項選舉再投一次/);
});
t('unknown ballot, different meeting, and other organization fall through',()=>{
 for(const q of ['一般協會改選，我本人到場，代理人有沒有領票我不知道。','商業同業公會改選，我本人到場，代理人還沒領票。','一般協會大會普通議案，我本人到場，代理人還沒投。'])a.equal(f(q),null);
});
