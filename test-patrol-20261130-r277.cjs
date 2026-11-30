/* 第277輪：解散與清算——會員走光還能不能解散、主管機關可否命令解散（假設問句不當公文處分） */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['協會沒人了可以解散嗎','協會會員都走光了可以解散嗎','社團沒人參加了要怎麼結束','會員全退了協會可以解散嗎','我們協會沒人要來了可以散夥嗎'],'會員剩很少或沒人了');
chk(['主管機關可以命令解散嗎','縣府可以強制解散協會嗎','縣府能不能廢止協會立案','政府有權解散協會嗎','社會處可以直接把協會解散嗎'],'主管機關可以解散協會');
/* 『跑光／沒有會員了』會被 normalizeQuestionR232 轉成既有『會員都走光了會自動解散嗎』答案，內容與本輪新答案一致（都是仍要大會決議、第27、59條） */
chk(['會員都跑光了還能解散嗎','協會沒有會員了怎麼解散'],'會員');
nt(['理事長不見了怎麼解散','協會只剩五個會員還能解散嗎','解散要多少人同意'],'會員剩很少或沒人了');
if(bad){console.log('失敗',bad);throw new Error('r277')}console.log('r277 OK');
