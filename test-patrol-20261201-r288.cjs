/* 第288輪：志工——志工（非會員）看名冊、運用結束／年度函報、保險保額 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['志工想看會員名冊','志工不是會員能不能看名冊','非會員的志工可以查會員名單嗎','志工想看理監事名冊','沒入會的志工可以查會員資料嗎','志工可以拿到理監事的電話嗎'],'志工想看會員名冊');
chk(['志工保險要保多少錢','志工的保險金額有規定嗎','志工保險保額多少','志工意外險要保幾萬','志工保險理賠上限多少'],'保額');
chk(['志工運用結束後要函報嗎','志願服務運用完要回報嗎','志工年度成果要交嗎','志工年度結束要報告嗎','志工隊年度要報縣府嗎','年底要報志工的資料給縣府嗎','志願服務計畫辦理情形要報嗎'],'志願服務計畫要報');
nt(['志工保險費誰出','要幫志工保險嗎','志工保險要誰買'],'保額');
nt(['會員想看會員名冊','會員可以看名冊嗎'],'志工想看會員名冊');
if(bad){console.log('失敗',bad);process.exit(1)}
console.log('r288 ok');
