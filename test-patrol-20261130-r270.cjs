/* 第270輪：志工——稅務／減稅、誤餐費金額、請志工離開、志工領獎 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['志工服務可以減稅嗎','當志工有沒有稅的優惠','志工可以抵稅嗎','志工做的時數可以抵稅嗎','志工服務時數可以扣抵所得稅嗎','做志工能少繳稅嗎'],'志工服務可以抵稅嗎');
chk(['志工誤餐費可以發多少','志工交通費上限多少','志工車馬費一次發幾元','志工誤餐費有沒有標準'],'沒有訂金額');
chk(['志工做錯事可以請他離開嗎','志工犯錯了可以叫他走嗎','志工闖禍要請他退出嗎','志工惹禍可以請他走嗎','志工不聽話可以叫他走嗎'],'志工不守規定或表現不好可以開除嗎');
chk(['志工服務滿多少可以領獎','志工做幾小時可以得獎','志工要服務多久才有獎'],'志工獎勵');
nt(['志工做錯事要賠償嗎','志工弄壞東西協會要賠嗎'],'可以開除嗎');
nt(['志工可以抵稅嗎捐款收據','志工車馬費要不要報稅'],'志工服務可以抵稅嗎');
if(bad){console.log('失敗',bad);throw new Error('r270')}console.log('r270 OK');
