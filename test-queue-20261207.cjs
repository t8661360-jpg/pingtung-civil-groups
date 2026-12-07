const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
let bad=0;
const F=(qs)=>qs.forEach(q=>{const a=A(q);const fo=a&&a.questionState&&a.questionState.focus;if(fo!=='queue-1207'){bad++;console.log('✗',q,'→',a&&a.title)}});
const N=qs=>qs.forEach(q=>{const a=A(q);if(a&&a.questionState&&a.questionState.focus==='queue-1207'){bad++;console.log('✗ 誤觸',q)}});
F(['商業同業公會一定要加入商業會會員嗎','商業同業公會要加入商業會嗎','商業同業公會一定要加入縣商業會嗎','商業同業公會可以不加入商業會嗎','同業公會要不要加入商業會','公會一定要加入縣商會嗎','商業同業公會必須加入商業會嗎']);
N(['公司一定要加入商業同業公會嗎','公司一定要加入商業會嗎','商會一定要加入嗎','商業會的理事名額是幾人','商業同業公會的會費怎麼算','工會要加入商業會嗎']);
if(bad){console.log('失敗',bad);process.exit(1)}else console.log('test-queue-20261207 OK');
