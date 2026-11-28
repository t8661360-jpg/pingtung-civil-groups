const assert=require('node:assert/strict');
const a=require('./activity-aed-access');
function ask(q,t,...need){const r=a(q);assert.ok(r,q);assert.match(r.title,t);for(const s of need)assert.ok(JSON.stringify(r).includes(s),s);return r;}
ask('我們協會有貼公共 AED 的牌，店門休息時拿不到，還能算隨時都能拿嗎？',/先查當天/, '不等門','哪個入口','不等於24小時');
ask('社區協會跟學校合辦活動，場地有 AED，但週日校門鎖著；要先確認誰能開門、能不能用現場另一台、要不要打 119？',/先查當天/,'校方值班','備援','先打119');
ask('社區活動有人不舒服在旁休息，我們要問設備問題，不是現在有人倒下。AED 放哪裡、沒開門要先找誰確認？',/先查當天/,'場地方');
ask('公寓管委會的 AED 可以公開給附近的人用嗎，這跟社區協會自辦活動一樣嗎？',/管委會AED/,'規約','門禁','協會借場');
ask('不是在問購買，我只想知道當天場地的 AED 在哪、誰可拿。',/先查當天/,'場地方');
ask('隔壁的 AED 鎖在門後，現在有人昏倒叫不醒、呼吸不正常，先找誰？',/先打119/,'接線員','CPR','另一人');
ask('現場 AED 剛用過，已送到醫院，接下來管理員要回報嗎？',/急救已交接/,'7日內','補充');
ask('事前演練，如果有人倒下不呼吸，AED 放在哪才能取用？',/先查當天/,'如真有人倒下');
const r=ask('我們社區為活動準備電擊器，還沒決定要放在借用場地還是平常固定備用，要先問哪些資訊？',/先分活動/,'先打119');
assert.equal(r.choices.length,3);
ask(r.choices[0].question,/先查當天/,'確認當日');
ask(r.choices[1].question,/固定設AED/,'7日內','管理員','安心場所');
ask(r.choices[2].question,/先打119/,'CPR');
for(const q of ['協會活動公共意外責任險怎麼保？','換一題，疑似中暑要打給誰？','社區協會戶外辦活動，發現有人溺水，沒有提 AED，先打給誰？','魚池要用電擊器電魚','公寓管委會和協會誰可以開會？','活動要不要買防身的電擊棒？','協會要不要做 CPR 訓練？'])assert.equal(a(q),null,q);
console.log('PASS AED access');
