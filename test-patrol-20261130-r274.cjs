/* 第274輪：入會退會與會員資格——「沒有繳會費」同「沒繳會費」、會員名冊給縣政府／社會處 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
chk(['會員大會時沒有繳會費可以投票嗎','沒有繳會費的人可以投票嗎','會費還沒繳可以選舉嗎','未繳會費能不能投票','會員沒有交會費可以參加大會投票嗎','都沒有繳會費還能投票嗎'],'欠繳會費');
chk(['會員名冊要給縣政府嗎','會員名冊要送社會處嗎','會員名單要交給縣政府嗎','會員名冊要不要報給縣政府','會員名冊要提供給社會處嗎'],'會員名冊');
chk(['我已經交了入會費怎麼還不是會員','我繳了入會費可是還不是會員','入會費都繳了怎麼還沒成為會員','已經繳了入會費卻還不是會員怎麼辦'],'已繳入會費');
chk(['理事長不讓我退會','協會不准我退會怎麼辦','不想參加了怎麼退'],'退會');
chk(['協會的會員可以是公司嗎','會員可以是公司行號嗎'],'公司行號可以入會嗎');
chk(['我已經退會了還會收到繳費通知','退會了怎麼還被催繳會費','退出協會後還要繳會費嗎'],'退會');
const nt=qs=>{for(const q of qs){const a=ans(q);if(a&&/欠繳會費會不會影響投票權/.test(String(a.title))){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
nt(['合作社社員沒有繳股金可以投票嗎','會員沒有繳會費可以除名嗎']);
if(bad){console.log('失敗',bad);throw new Error('r274')}console.log('r274 OK');
