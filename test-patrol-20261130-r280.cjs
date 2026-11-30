/* 第280輪：志工與會員身分——志工收服務費、退休人員當志工、會員兼志工、退會要繳清會費、新會員要不要通過大會 */
const r=require('./round-fixes.js');const dv=require('./association-dues-voting-status.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['志工可以收服務費嗎','志工收服務費給誰','志工可以向民眾收費嗎','志工向受服務的人收錢可以嗎','志工收費用可以嗎'],'志工可以向受服務的人收費嗎');
nt(['志工收報名費可以嗎','志工幫忙代收會費','志工收捐款怎麼處理'],'志工可以向受服務的人收費嗎');
chk(['退休人員當志工','退休的人可以來當志工嗎','新住民可以當志工嗎','外籍人士當志工','身心障礙者可以當志工嗎'],'誰可以當志工');
chk(['會員可以兼志工嗎','會員也可以當志工嗎','會員同時是志工可以嗎','會友可以當志工嗎'],'會員可以同時當志工嗎');
nt(['會員志工可以投票嗎','志工可以當理事嗎','會員志工要保險嗎'],'會員可以同時當志工嗎');
chk(['新會員要不要通過大會','新會員要通過大會嗎','新會員需不需要經過大會'],'入會要不要經過會員大會');
nt(['會員大會要過半數出席','大會決議門檻'],'入會要不要經過會員大會');
for(const q of ['退會要繳清會費嗎','退會前要補繳會費嗎','要退會一定要繳清欠的會費嗎']){if(dv.route(q)){bad++;console.log('✗ 欠費卡片搶答',q)}}
chk(['退會要繳清會費嗎','退會前要補繳會費嗎'],'退會');
if(bad){console.log('失敗',bad);throw new Error('r280')}console.log('r280 OK');
