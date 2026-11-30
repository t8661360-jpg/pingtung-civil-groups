/* 第273輪：志工與稅務——志工餐費交通費報帳、招募志工、志工隊費 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!a.direct||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,a&&a.direct,'（應含',m,'）')}}};
chk(['志工餐費可以報帳嗎','協會可以請志工吃便當報帳嗎','志工交通費可以核銷嗎'],'志工的餐費、交通費');
chk(['我們想招募志工要怎麼做','協會想招志工','想招募志工','要招志工怎麼辦','招志工要先做什麼'],'協會想招志工');
chk(['志願服務計畫要報嗎','志願服務計畫要不要報縣府','志工計畫要報給縣府嗎'],'備案');
chk(['營所稅要怎麼申報','協會營所稅期限幾月','營所稅要不要申報'],'所得稅結算申報');chk(['營所稅什麼時候報'],'結算申報');
const nt=qs=>{for(const q of qs){const a=ans(q);if(a&&/志工的餐費、交通費可以補助，也可以/.test(String(a.title))){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
nt(['志工的交通費誤餐費可以發多少','志工領車馬費要報稅嗎','志工隊要收隊費可以嗎','合作社志工餐費報帳','志工月費怎麼收']);
if(bad){console.log('失敗',bad);throw new Error('r273')}console.log('r273 OK');
