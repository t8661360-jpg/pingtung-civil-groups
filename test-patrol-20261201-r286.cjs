/* 第286輪：入會退會與會員資格——「會員不想當了」語序、會員想走、會員資格什麼時候喪失 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['會員不想當了怎麼退','會員不要當了怎麼辦','會員不想當了','會籍不想要了怎麼退','不想做會員了怎麼退','會員想走怎麼辦','有會員要走了'],'會員想退會');
chk(['會員資格什麼時候喪失','會員資格何時會喪失','什麼情況會喪失會員資格'],'出會');
chk(['會員死了會籍怎麼辦','我爸過世了他的會籍要怎麼辦'],'會員過世就是出會');
nt(['理事不想當了怎麼辦','監事不想當了要怎麼辦','總幹事不想當了','員工想走怎麼辦','我要走怎麼辦'],'會員想退會');
nt(['會籍什麼時候消失'],'出會');
if(bad){console.log('失敗',bad);process.exit(1)}
console.log('r286 ok');
