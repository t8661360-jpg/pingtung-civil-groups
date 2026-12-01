const assert=require('node:assert/strict');
const {route}=require('./joint-calendar-separate-assemblies');
const text=a=>[a.summary,...a.steps.flat()].join('\n');
const r=route('合作社社員大會跟協會會員大會可以同一天一起開嗎？');
assert.match(r.summary,/同一天/);
assert.match(text(r),/15日前/);
assert.match(text(r),/7日前以書面/);
assert.match(text(r),/閉會後30日/);
assert.match(text(r),/承認後一個月/);
assert.match(text(route('同一群志工有加入我們協會跟普通合作社，這週日想在同一個活動中心開兩場。可不可以只發一張通知、共用同一份簽到冊，協會委託書拿去合作社也算嗎？')), /不同團體或會次的委託不能互抵/);
assert.match(text(route('更正，兩個團體不是合併，只是想同一天先開協會大會，再換合作社社員大會。有人只具社員身分，能不能在兩場都領票，會議紀錄可不可以一起核備？')), /不能因到同一會場就領協會的票/);
const f='那協會已經用十五天前通知，合作社那份後來才寄，能當成一起通知了嗎？';
assert.match(text(route(f,r.jointCalendarContext)), /還需要合作社實際開會日期/);
assert.equal(route(f),null);
assert.match(text(route('社團法人協會和一般合作社要同日分兩場大會，合作社那場變更日期，昨天通知還夠嗎？')),/更新後的會期/);
for(const q of ['不是要合辦兩場。這題只問一般合作社社員大會，會員大會是口誤。七天前寄通知可以嗎？','普通協會章程未載完整地址，只借學校開一次大會，不搬設址。需要改登記嗎？','我們只要合併公司股東會和董事會，能同一天開嗎？']){
 assert.equal(route(q,r.jointCalendarContext),null,q);
}
assert.match(text(route('另外不是合作社，是同一協會會員大會接著開理事會，理事會可以沿用大會委託書嗎？',r.jointCalendarContext)),/你問的是同一個協會/);
console.log('跨協會及合作社會議分時、通知、名冊、委託及報送檢查通過');
