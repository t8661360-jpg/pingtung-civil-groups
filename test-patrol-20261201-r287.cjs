/* 第287輪：會址與章程——會址換地方＝搬家（根源同義詞）、章程要不要公告、章程不寫完整門牌 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['會址換地方要開會嗎','會址要換地方要不要開會','會所改地點要開會嗎'],'搬家要不要先開理事會');
chk(['辦公室換地址要通知縣府嗎','會所改地點要不要報','辦公室要換到別的地方要通知誰'],'報縣府');
chk(['會址換新地址要開大會嗎','協會地址換地方要開會員大會嗎'],'開會員大會');
chk(['章程要不要公告','章程要登報嗎','章程一定要公告嗎','章程需要張貼嗎','章程修改完要公告嗎'],'章程要不要公告或登報');
chk(['章程能不能不寫完整地址','章程可以只寫鄉鎮不寫門牌嗎','章程裡的地址一定要寫幾號嗎','章程會址只寫縣市可以嗎','章程地址不用寫完整吧','章程會址要寫到門牌號碼嗎'],'會址要寫到門牌號碼');
chk(['章程可以不寫會址嗎','章程要不要寫會址'],'章程裡可以不寫會址嗎');
nt(['開會可以換地方嗎','理事會換地方開可以嗎','會議通知要公告嗎','選舉公告章程'],'章程要不要公告');
nt(['章程可以不寫會址嗎'],'門牌');
if(bad){console.log('失敗',bad);process.exit(1)}
console.log('r287 ok');
