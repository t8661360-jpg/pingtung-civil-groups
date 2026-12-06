const test=require('node:test');
const assert=require('node:assert/strict');
const {liveAssemblyMotion:ask}=require('./association-live-quorum-recount.js');
const raw=(a)=>JSON.stringify(a);
const short='屏東一般協會大會80個應到，原有45人簽到。開到一半有人離開，現場通過清查動議，實點只剩39人。還能用45人來算嗎、主席現在要不要散會、沒投的決算能寫通過嗎？';
const sufficient='我們屏東普通協會開會員大會，80人有資格，45人先到；有人中途先走，現場清點動議確已表決通過，點完剛好41人。可以繼續嗎？一般工作案21票算過嗎？另有普通會員除名27票算過嗎？兩案可以合計嗎？紀錄什麼時候送？';
test('清查已通過並完成，不再要求重投動議',()=>{
 const a=ask(short);assert.match(a.summary,/39.*41.*立即宣布散會/);assert.match(raw(a),/不把沒有表決寫成否決或通過/);assert.ok(!a.choices);
});
test('達門檻時分開讀取工作與除名票數',()=>{
 const a=ask(sufficient);assert.match(a.summary,/41.*達/);assert.match(raw(a),/21 票達到/);assert.match(raw(a),/27 票未達/);assert.match(raw(a),/閉會後30日/);
});
test('只更正清查人數而未散會，已知應到維持且不把未投寫成通過',()=>{
 const a=ask('更正，現場清查結果是41，不是39；還沒有宣布散會，其他都不變。現在能繼續審議嗎？沒投過的決算或除名可直接寫通過嗎？',ask(short).associationQuorumRecount);
 assert.match(a.summary,/41 人.*已達/);assert.match(raw(a),/應到 80 人/);assert.match(raw(a),/尚未表決，就不能寫成已通過/);
});
test('中途以前已完成的合法議案不一律失效；已宣布散會不直接重新視為續會',()=>{
 const a=ask('屏東普通協會會員大會，80個應到，原先簽到46，表決前現場通過清查，實點39；出席不足前曾合法表決工作計畫，之後決算、除名、選舉一票都未投，主席想等人回來。怎麼記錄？');
 assert.match(a.summary,/立即宣布散會/);assert.match(raw(a),/不因後來依法清查不足就自動失效/);
 const b=ask('更正，已經宣布散會，清查結果是41人，還能繼續嗎？',a.associationQuorumRecount);assert.doesNotMatch(b?.summary??'',/不必因人數而散會/);
});
test('排除假設、未表決、明確公會及換題；否定公會不是公會題',()=>{
 assert.doesNotMatch(ask(short.replace('現場通過清查動議','還沒表決清查動議'))?.summary??'',/39.*立即宣布/);
 assert.doesNotMatch(ask(short.replace('現場通過清查動議','如果現場通過清查動議'))?.summary??'',/39.*立即宣布/);
 assert.equal(ask(short.replace('一般協會','商業同業公會')),null);
 assert.match(ask(short.replace('屏東一般協會','不是公會，屏東一般協會')).summary,/立即宣布散會/);
 assert.equal(ask('換一題，普通協會遺失立案證書。',ask(short).associationQuorumRecount),null);
});
test('從選項補實點數時，保留原句已知應到人數',()=>{
 const a=ask('屏東一般協會會員大會有80人應到，原先45人簽到，有人離席。有人提出清點動議，現在可以繼續表決嗎？');
 assert.equal(a.associationQuorumRecount.total,80);
 const seen=ask('櫃檯確認清點狀態:confirmed',a.associationQuorumRecount);
 assert.match(raw(seen),/不必重報已知的應到80人/);
 const n=ask('補充，清查後39人。',seen.associationQuorumRecount);
 assert.match(n.summary,/立即宣布散會/);assert.match(raw(n),/41人有效出席.*清點39人/);
 const pending=ask('櫃檯確認清點狀態:pending',a.associationQuorumRecount);
 assert.match(pending.summary,/交付現場表決/);
 const notPassed=ask('櫃檯確認清點狀態:notPassed',a.associationQuorumRecount);
 assert.match(notPassed.summary,/沒有依法表決清查/);
});
