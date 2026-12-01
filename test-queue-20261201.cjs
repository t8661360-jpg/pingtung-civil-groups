const {verifiedRoundAnswer:f}=require('./round-fixes.js');
const want='理事長什麼時候選：大會閉會後第7日起至15日內';
const pos=['協會剛成立要什麼時候選理事長','成立大會開完，理事長什麼時候選','協會成立大會開完多久要報縣府，理事長要什麼時候選','大會開完多久要選理事長','成立大會後理事長多久要選出來','理事長要在大會後幾天內選'];
const neg=['理事長走了多久內要選新的','理事長辭職什麼時候補選','理事長任期什麼時候到','合作社理事主席什麼時候選','當理事要什麼資格'];
let bad=0;
for(const q of pos){const r=f(q);if(!r||!r.title.startsWith(want)){bad++;console.log('FAIL pos',q,r&&r.title)}}
for(const q of neg){const r=f(q);if(r&&r.title.startsWith(want)){bad++;console.log('FAIL neg',q)}}
const r=f('協會成立大會開完多久要報縣府，理事長要什麼時候選');
if(!/三十日內/.test(r.summary)||!/籌備會召集人/.test(r.summary)){bad++;console.log('FAIL founding detail')}
if(bad)throw new Error('queue228 failed '+bad);console.log('ok');
