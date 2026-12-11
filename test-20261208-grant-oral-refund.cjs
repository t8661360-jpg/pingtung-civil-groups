const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./grant-multiple-sources.js');
const {unpaidCancellation}=require('./grant-project-closeout.js');
const text=x=>JSON.stringify(x);
test('白話和否定更正都不允許同一實支全額雙報',()=>{
 for(const q of [
  '我們是一般協會，這筆場租只有一張收據，兩個單位都補貼，我能不能拿同一筆費用向兩邊各請一次全額？',
  '更正，不是只分攤。一般協會想把同一張收據的整筆費用，向甲機關全額請報一次，再向乙機關全額請報一次，這樣行嗎？'
 ])assert.match(text(route(q)),/不能.*同一筆實際支出分別全額請領/);
});
test('實支差額不是第二機關核准額，已重報先補正',()=>{
 const q='一般協會的活動完成，兩機關都有核定；某張場租收據10,000，甲已核銷6,000，乙想核10,000，目前有補助餘款，能報嗎？';
 const a=text(route(q));
 assert.match(a,/4,000 元的實支差額/);
 assert.match(a,/不是乙已核准/);
 assert.match(a,/各原核定機關補正/);
});
test('缺實撥時只問實收，不說一定退款',()=>{
 const q='換題，只知道補助有核定，不知道有沒有領也不知道活動有沒有辦完，可以直接跟我說一定要還錢嗎？';
 assert.match(text(unpaidCancellation(q)),/請先確認：這筆補助實際有入帳嗎/);
});
test('兩筆款項的實撥與停辦狀態不互相套用',()=>{
 const q='兩案分開，甲是一般協會活動辦完、縣府補助已撥有剩錢；乙是合作社另案尚未撥且停辦。誰有錢要還、誰不可把支出當成已執行？';
 assert.match(text(unpaidCancellation(q)),/甲案核對實收與餘款；乙案未收款/);
});
test('外縣市扶助資格、個人補助與不同活動，不誤判公司兩張憑證',()=>{
 assert.equal(route('一般協會的兩個機關分屬不同活動，兩張收據可不可以各請一次全額？')?.category==='補助｜同一支出避免重複核銷',false);
 assert.equal(unpaidCancellation('個人的租屋補助有核定、不知道有沒有領，還錢嗎？'),null);
});

test('屏東縣府單案：口語未撥、核定公文、否定及收據補正',()=>{
 for(const q of [
  '屏東縣府活動補助有核定，協會一毛都沒拿到，活動喊停了，要還錢嗎？',
  '屏東一般協會的公文准了，錢還沒進帳，活動不辦了，領款收據先交了，那要退錢還是通知誰？',
  '不是說縣府的錢已經拿到，屏東協會只有補助核定，還沒入帳，活動停辦要退嗎？'
 ]){
  const a=unpaidCancellation(q);
  assert.match(a.summary,/沒有已撥款可繳回/);
  assert.match(text(a.steps),/已送領款收據或請款文件/);
 }
});
test('屏東縣府單案：不猜未明實收，改口入帳後只按核定辦繳回',()=>{
 const q='屏東縣府活動補助核定了，我不知道協會帳戶實際有沒有收到，活動停辦，現在能直接繳回嗎？';
 assert.match(unpaidCancellation(q).summary,/實際有入帳嗎/);
 const prior=unpaidCancellation('屏東一般協會補助核定但沒收到，活動取消，場地合約已簽，錢要退給誰，租約能當作一律不用履行嗎？');
 assert.match(text(prior.steps),/不等於租約自動解除/);
 const corrected=unpaidCancellation('更正，現在確認活動補助已入帳，活動還是取消，沒有任何可核支的費用，請只回退款這一步。',prior.unpaidCancellationContext);
 assert.match(corrected.summary,/繳回實收款/);
 assert.doesNotMatch(corrected.summary,/尚未實收/);
});
test('不套到外縣市、私人租借、改期、雙案或尾款',()=>{
 for(const q of [
  '高雄一般協會活動取消，市府補助錢還沒進帳，需要退錢嗎？',
  '屏東的協會活動取消，私人租用場地押金沒收到，要退錢嗎？',
  '屏東的協會活動改期，不是停辦，縣府補助已入帳，要退錢嗎？',
  '屏東的協會兩筆補助，甲已收到乙還沒入帳，活動取消要退錢嗎？',
  '屏東一般協會補助第一期已收到、尾款還沒入帳，活動取消要退錢嗎？'
 ])assert.notEqual(unpaidCancellation(q)?.category,'活動補助｜停辦與實撥對帳');
});
