'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const b=require('./association-budget-assembly-vote.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})||{title:'',summary:''};
for(const q of ['商業同業公會會員退會後，之前欠的會費還要繳嗎','商業同業公會的會員退會後，欠的常年會費可以追討嗎','商業公會會員退會欠費怎麼辦','公司歇業退出商業同業公會，之前欠的會費還要繳嗎'])
  assert.match(get(q).title,/退會前欠的會費/,q);
for(const q of ['商業同業公會會員欠會費九個月會停權嗎','工業同業公會會員退會欠費還要繳嗎','商業同業公會的會員退出，可以要求退還入會費嗎','公司停業了公會會費還要繳嗎','公會會員退會了欠費可以追討嗎'])
  assert.doesNotMatch(get(q).title,/退會前欠的會費/,q);
assert.match(get('舊會計不交帳冊，可以重新做一本嗎').summary,/重做一本帳冊：本站查到的法規沒有規定/);
assert.doesNotMatch(get('舊會計不交帳冊怎麼辦').summary,/重做一本帳冊/);
const route=b;
assert.ok(route,'route');
for(const q of ['大會否決預算，已經花掉的活動費怎麼辦','預算被會員大會否決了，已經辦過的活動費用怎麼辦','大會沒有通過預算，之前花掉的錢要誰負責'])
  assert.match(route(q).summary,/已經花掉的費用/,q);
assert.doesNotMatch(route('預算被會員大會否決了怎麼辦').summary,/已經花掉的費用/);
console.log('ok test-daily-20261209b');
