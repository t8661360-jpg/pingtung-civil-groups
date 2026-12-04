const test=require('node:test'),a=require('node:assert/strict');
const {instrumentHandover:f}=require('./association-handover-refusal.js');
test('recognizes colloquial refusal and returning the existing certificate without assuming a full election',()=>{
 for(const q of ['會長換人半個月了，舊會長不肯交會章跟帳本，我們協會現在先做什麼？','不是問改選名單送件，是問一般協會已接任後，前任要多久把立案證書給新任、從哪天開始？','我們是一般協會，前任理事長不肯交財產清冊和帳本，現任接任滿十六天，先列什麼清單、請縣府可以協助什麼？']){
  const r=f(q);a.match(r.summary,/整屆改選是新任理事長正式就任起15日內/);a.equal(r.choices.length,2);a.match(r.steps.flat().join(' '),/先書面列清冊/);
 }
});
test('remains distinct from lost certificates, other bodies and ordinary books',()=>{
 a.match(f('一般協會沒有換理事長，是自己弄丟立案證書要補發，要找原主管機關嗎？').summary,/向原核發的主管機關申請補發/);
 for(const q of ['一般協會會長問帳本要保存多久？','我們合作社新任主席不肯接舊會長的會章和帳本','一般協會前任會計不肯交帳本、次屆理事長要報銀行印鑑卡嗎？'])a.equal(f(q),null);
});
