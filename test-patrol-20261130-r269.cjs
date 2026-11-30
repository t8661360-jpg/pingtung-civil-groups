/* 第269輪：入會退會——欠會費能不能退會、理事長一人決定除名、會員過世會籍、退會多久生效 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m,body)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)||(body&&!body.every(b=>String(a.summary).includes(b)))){bad++;console.log('✗',q,'=>',a&&a.title,'（應含）',m)}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['欠會費可以退會嗎','沒繳會費能不能退會','會費還沒繳清想退會可以嗎','欠了兩年會費還能退會嗎','會費沒繳完可不可以退出協會','積欠會費要退會要先補繳嗎','欠會費想退社怎麼辦'],'退會或除名前欠的會費還要不要繳');
chk(['欠會費可以退會嗎','沒繳會費能不能退會'],'退會或除名前欠的會費還要不要繳',['可以退會']);
chk(['理事長一個人可以決定除名嗎','會長自己能決定開除會員嗎','理事會可以直接把會員除名嗎','理事長可以直接開除會員嗎'],'理事長不能直接開除');
chk(['我爸過世了他的會籍要怎麼辦','會員往生了會員資格怎麼處理','會員死亡了會籍怎麼辦'],'會員過世就是出會');
chk(['要退會了還要等多久','退會要等多久才生效','想退會了還要等多久','退會要多久生效'],'退會多久生效');
nt(['欠會費會被停權嗎','欠會費能被除名嗎','欠會費會被退會嗎'],'退會或除名前欠的會費還要不要繳');
if(bad){console.log('失敗',bad);throw new Error('r269')}console.log('r269 OK');
