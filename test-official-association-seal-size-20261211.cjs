const {test}=require('node:test'), a=require('node:assert/strict'), r=require('./association-handover-refusal.js').officialSealSize;
test('白話二點九否定私章',()=>a.match(r('不是理事長私章，是屏東協會要做正式圖記，直徑二點九公分夠嗎，刻完印樣要不要報？').summary,/2\.9公分.*不符合/));
test('橢圓短徑與受損證書各答',()=>{const x=r('一般協會新刻橢圓正式圖記，長徑4公分短徑2.9公分，夠不夠、誰製作、印模送哪裡，另有一張立案證書泡水能不能直接以新章代替申請？');a.match(x.summary,/短徑2\.9公分/);a.match(x.steps[1][1],/不能用新章代替/);});
test('剛好3及缺尺寸',()=>{a.match(r('更正這次是一般協會的圓形正式圖記，直徑剛好3公分，不是2.9，符合尺寸嗎？').summary,/符合至少3/);a.equal(r('一般協會正式圖記尺寸有規定嗎？').questionState.needsClarification,true);});
test('不攔截交接或個人私章',()=>{a.equal(r('協會理事長的私章長3公分要報嗎？'),null);a.equal(r('協會圖記被前任扣著不交，直徑3公分，如何交接？'),null);});
