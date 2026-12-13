// 雲端語意比對：直接回答前的把關（semantic-understand.js 的 pick）
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

function load() {
  const listeners = [];
  const ctx = {
    window: {}, location: { search: '' }, URLSearchParams,
    document: {
      querySelector: sel => sel.includes('semantic-endpoint') ? { content: 'https://example.invalid' } : null,
      addEventListener: (t, f) => listeners.push([t, f]),
    },
    renderAnswer: () => {}, fetch: () => Promise.resolve({ ok: false }), setTimeout, clearTimeout, AbortController,
  };
  ctx.window.LocalUnderstand = { compatible: () => true };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'semantic-understand.js'), 'utf8'), ctx);
  return ctx.window.SemanticUnderstand;
}
const S = load();
assert.ok(S && typeof S.pick === 'function', 'SemanticUnderstand.pick 存在');

// 一般換說法：0.93 以上直接回答
assert.strictEqual(S.pick('會員連續幾次缺席開會可以把他除名', [{ q: '會員連續沒來開會幾次可以除名', s: 0.949 }]).q, '會員連續沒來開會幾次可以除名');
// 低於門檻不回答
assert.strictEqual(S.pick('退休人士能不能加入協會', [{ q: '退休的人可以入會嗎', s: 0.921 }]), null);
// 一句問兩件事：題庫最像的那題只答其中一件，不直接回答（實測雲端曾以 0.944、0.959 直接答）
assert.strictEqual(S.pick('協會總幹事由合作社理事兼任，薪水怎麼算', [{ q: '合作社理事主席可以兼協會的總幹事嗎，薪水怎麼算', s: 0.944 }]), null);
assert.strictEqual(S.pick('公會會員退會，常年會費要繳到哪個月', [{ q: '公會會員退會，入會費可以退嗎，常年會費要繳到哪個月', s: 0.959 }]), null);
// 方向相反的動作、比較句要一致
assert.strictEqual(S.pick('協會可以聘總幹事嗎要怎麼做', [{ q: '協會可以解聘總幹事嗎', s: 0.95 }]), null);
assert.strictEqual(S.pick('合作社跟協會解散後剩餘財產的處理一樣嗎', [{ q: '合作社和協會解散後剩餘財產怎麼處理', s: 0.957 }]), null);
// 第一名就是原題：不用再答一次
assert.strictEqual(S.pick('罷免理事要多少人同意', [{ q: '罷免理事要多少人同意', s: 1 }]), null);
assert.ok(S.guard('罷免理事需要多少人贊成', '罷免理事要多少人同意'));
assert.ok(S.multiPart('股金的利息有上限嗎？清算結束多久內呈報清算報告？', '股金的利息有上限嗎'));
assert.ok(!S.multiPart('都沒有人願意擔任理事長該怎麼辦', '理事長沒人要做怎麼辦'));
// 前段只是情境、只問一件事：照樣回答（20261213 新題組：這類被舊規則一律擋下 24 題）
assert.strictEqual(S.pick('理事去國外住半年，這樣算出缺嗎', [{ q: '理事出國半年算出缺嗎', s: 0.962 }]).q, '理事出國半年算出缺嗎');
assert.strictEqual(S.pick('協會不想經營了，把立案證書丟掉就好了嗎', [{ q: '協會不要了，直接把立案證書丟掉可以嗎', s: 0.963 }]).q, '協會不要了，直接把立案證書丟掉可以嗎');
// 問兩件事、題庫那題也問同樣兩件：照樣回答
assert.ok(S.pick('監事能調閱理事會會議紀錄嗎，理事長不給怎麼辦', [{ q: '監事可以要求看理事會的會議紀錄嗎，理事長不給怎麼辦', s: 0.98 }]));
// 問兩件事、題庫那題只答一件：列選單
assert.strictEqual(S.pick('入會費可以退嗎，常年會費呢', [{ q: '入會費可以退費嗎', s: 0.95 }]), null);
// 買／賣／租、借入／借出方向不同：列選單
assert.strictEqual(S.pick('合作社要出售不動產，要由哪個會議同意？', [{ q: '合作社要購買不動產，要由哪個會議同意？', s: 0.952 }]), null);
assert.strictEqual(S.pick('合作社要出租不動產，要由哪個會議同意？', [{ q: '合作社要購買不動產，要由哪個會議同意？', s: 0.936 }]), null);
assert.strictEqual(S.pick('協會可以借錢給理事嗎', [{ q: '協會可以向理事會員借款嗎', s: 0.968 }]), null);
console.log('test-cloud-semantic-20261212: ok');
