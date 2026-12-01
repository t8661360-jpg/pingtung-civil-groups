/* 第282輪：稅務——問「找誰／誰輔導／有人教嗎／去哪報」交給國稅局；借用房子的稅問題走房屋稅；發票存根保存不被「開發票要多久」誤吃 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['協會稅務誰來輔導','協會的稅問題縣府可以幫忙嗎','報稅有人可以教嗎','協會要到哪個單位報稅','協會報稅要去哪裡問','協會的稅誰可以教我們報','協會報稅有誰幫忙','稅務有人輔導嗎','稅務問題要問誰','協會稅務有問題找誰'],'協會的稅務問題要問誰');
chk(['協會借用公所的房子要繳稅嗎','協會租來的辦公室要繳稅嗎','協會的會址房子要不要繳稅','協會辦公室免稅嗎','我們協會的房子有稅嗎','協會自己的房子要繳什麼稅'],'協會的房屋稅');
chk(['發票存根要保存多久','協會要開幾年的發票存根','統一發票要留幾年'],'稅務憑證要留幾年');
chk(['協會買房子要繳什麼稅'],'協會買土地或房子要繳哪些稅');
chk(['協會付辦公室租金要扣稅嗎'],'協會付租金要先扣10%');
nt(['協會收入要不要繳所得稅'],'協會的稅務問題要問誰');
nt(['理事長領車馬費要報所得稅嗎','協會付講師費要扣稅嗎','協會要繳娛樂稅嗎'],'協會的稅務問題要問誰');
if(bad){console.log('失敗',bad);throw new Error('r282')}console.log('r282 OK');
