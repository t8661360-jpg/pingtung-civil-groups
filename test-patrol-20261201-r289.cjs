/* 第289輪：解散與清算——章戳＝印章、撤銷跟解散、會員不想繼續怎麼收掉、被縣府解散vs自己解散、清算報告誰承認 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,'（應含',m,'）')}}};
const nt=(qs,m)=>{for(const q of qs){const a=ans(q);if(a&&String(a.title).includes(m)){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['解散以後章戳要怎麼處理','協會解散了印章要繳嗎','解散後戳章要銷毀嗎','解散後圖章要交回去嗎','協會解散章戳要不要繳回'],'立案證書、圖記要繳回');
chk(['被縣府解散和自己解散有什麼差別','自己解散跟被主管機關解散哪裡不一樣','協會自行解散和被政府解散有什麼不同'],'被縣府解散和自己解散的差別');
chk(['清算報告要誰通過','清算的結果要誰承認','清算完的收支表要誰審查','清算報告要不要大會同意'],'清算報告要誰承認');

chk(['撤銷跟解散有什麼不同','取消跟解散差在哪'],'解散和廢止許可的差別');
nt(['協會想多招募會員怎麼辦','清算要多久','清算完畢要報法院嗎','清算人要不要登記'],'清算報告要誰承認');
nt(['被縣府解散會怎樣','縣府會不會解散協會'],'被縣府解散和自己解散的差別');
nt(['協會不想再辦了怎麼收起來','會員都不想繼續了怎麼收掉'],'協會解散後想再成立');
if(bad){console.log('失敗',bad);process.exit(1)}
console.log('r289 ok');
