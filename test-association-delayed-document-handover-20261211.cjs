const test=require('node:test'),a=require('node:assert/strict'),{delayedDocumentHandover:r}=require('./association-handover-refusal');
const d='一般協會理監事要換屆，未辦完的案子跟帳冊、人事怎麼先造冊、選出新會長後但還沒就任要不要先算十五天、誰陪新任接，如果已到期還不交，立案證書跟圖記怎麼處理？';
test('full transition before appointment and confirmed correction',()=>{
 const x=r(d);a.match(x.summary,/還沒起算/);a.match(JSON.stringify(x.steps),/常務監事/);
 const y=r('更正，新任理事長已正式就任十六天，不是還沒就任，舊的還沒移交。清冊要列什麼不用重講，現在能請縣府做什麼，舊圖記還能用嗎？',x.delayedHandoverState);
 a.match(y.summary,/註銷並重發.*原備查圖記失效/);a.doesNotMatch(y.summary,/如果|尚未/);
});
test('unknown transition conditional; midterm and lost document unaffected',()=>{
 const x=r('一般協會改選，新任理事長正式就任超過十五天，舊理事長仍壓住立案證書跟圖記。誰可報請縣府、請求做什麼、原備查圖記還能用嗎？');
 a.match(x.summary,/如果是整屆/);
 a.equal(r('一般協會任期中只換理事長，已就任十六日、仍不交圖記'),null);
 a.equal(r(d.replace('一般協會','合作社')),null);
 a.equal(r('一般協會證書單純遺失要補發'),null);
});
