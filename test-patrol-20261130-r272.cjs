/* 第272輪：解散與清算、會址與章程——沒錢還能繼續嗎、會址證明、租來的房子當會址、「會被解散嗎」假設問句 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!a.direct||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,a&&a.direct,'（應含',m,'）')}}};
const nt=(qs)=>{for(const q of qs){const a=ans(q);if(a&&/沒錢就解散|會址要附什麼證明|租來或借來/.test(String(a.title))){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['沒錢了協會還能繼續嗎','協會沒錢還能運作嗎','缺錢的協會要怎麼辦還能繼續嗎','協會經費用完了還可以存在嗎','我們協會沒有經費了會倒嗎','協會戶頭沒錢了還能撐下去嗎'],'沒錢了還能繼續');
chk(['會址要不要房屋證明','會址需要提供房屋所有權狀嗎','會址要附租約嗎','會址要不要房東同意書','辦公室要不要附產權證明'],'會址要附什麼證明');
chk(['租的房子可以當會址嗎','借來的地方可以設會址嗎','協會沒有自己的房子，會址可以用別人的嗎','租屋能不能當會所'],'租來或借來');
nt(['合作社沒錢了還能繼續嗎','協會沒錢了想解散怎麼辦','協會沒錢發員工薪水怎麼辦','會址要搬家要報備嗎','會址租約到期了怎麼辦','會址可以設在理事長家裡嗎','協會沒錢怎麼申請補助']);
const ps=require('./association-permit-status.js').route;
for(const q of ['協會連續兩年沒活動會被解散嗎','戶頭沒錢了協會會被解散嗎','協會會不會被縣府解散'])if(ps(q)){bad++;console.log('✗ 假設問句不該走處分模組',q)}
for(const q of ['協會被廢止許可會怎樣','協會被廢止許可後果是什麼'])if(!ps(q)){bad++;console.log('✗ 已被廢止許可應走處分模組',q)}
if(bad){console.log('失敗',bad);throw new Error('r272')}console.log('r272 OK');
