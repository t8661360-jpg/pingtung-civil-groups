const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
let bad=0;
const F=(qs,ks)=>qs.forEach(q=>{const a=A(q);const fo=a&&a.questionState&&a.questionState.focus;const s=a&&a.summary||'';if(fo!=='queue-1201b-hard'){bad++;console.log('✗',q,'=>',a&&a.title||'(無)');return}ks.forEach(k=>{if(!s.includes(k)){bad++;console.log('✗',q,'內文缺',k)}})});
const P=(qs,k)=>qs.forEach(q=>{const a=A(q);const t=a&&a.title||'';if(!t.includes(k)){bad++;console.log('✗',q,'=>',t||'(無)','期望',k)}});
const N=(qs)=>qs.forEach(q=>{const a=A(q);if(a&&a.questionState&&a.questionState.focus==='queue-1201b-hard'){bad++;console.log('✗ 誤觸',q)}});
/* #240 */
F(['理事長被停權了，理事會由誰召集','理事長停權期間理事會誰來開','會長被停權，理事會由誰主持','理事長受停權處分，誰代理召集理事會','理事長停權了理事會要誰召開'],['第11條','第32條','第23條','1100137213','請帶著章程']);
/* #241 */
P(['協會沒有開會紀錄被縣府抽查會怎樣','協會沒留會議紀錄被查到會怎麼樣','會議紀錄弄丟了被縣府抽查怎麼辦會處分嗎','我們沒寫會議紀錄，縣府查核會罰嗎','理事會紀錄找不到，被抽查會怎樣'],'開會沒有做會議紀錄會怎麼樣');
/* #242 */
P(['任期中途改章程把任期改成四年，現任理事也適用嗎','章程修改任期，這一屆理事適用嗎','修章把任期從三年改為四年，現任理監事可以多當一年嗎','章程改任期後是下一屆才適用嗎','協會修改章程延長任期，本屆適用嗎'],'從哪一屆適用');
/* #239 */
F(['協會的理事可以同時是政黨黨部主委嗎','理事長可以兼任政黨黨部主委嗎','協會理事長能當國民黨的黨職嗎','監事可以同時擔任民進黨黨部職務嗎','總幹事可以兼政黨黨部的工作嗎'],['沒有查到明文']);
/* 反例：不該觸發 */
N(['被停權的會員可以遞補理事嗎','會議紀錄有哪些？怎麼寫','章程可以訂理事任期嗎','理事長連任幾次','合作社理事主席被停權誰召集','政黨怎麼成立','帳冊被水災泡爛了怎麼辦']);
if(bad){console.log('失敗',bad);process.exit(1)}else console.log('test-queue-20261201b OK');
