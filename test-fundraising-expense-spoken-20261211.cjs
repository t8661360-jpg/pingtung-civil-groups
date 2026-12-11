const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./fundraising-expense-cap.js');
test('article 17 spoken cash-only donation and extra amount stay in separate scenarios',()=>{
 const x=route('我們是有許可的公益勸募，活動收到現金1000萬元，無物資。必要的勸募活動支出最多多少？如果多募100萬元，能整筆改乘8%嗎？');
 a.match(x.summary,/10,000,000 元.*1,500,000 元.*11,000,000 元.*1,580,000 元.*不是整筆乘8%/);
});
test('article 17 high tier and donated goods valuation are both answered',()=>{
 const x=route('公益勸募募到1億2000萬，必要支出可以用所得支應的上限是多少？捐到的物品是依收時市價還是結案日估價？');
 a.match(x.summary,/120,000,000 元.*8,900,000 元/);
 a.match(x.steps.flat().join(' '),/捐贈當時時價/);
});
test('grant amount, payment method and unclear cash component are not total proceeds',()=>{
 a.equal(route('補助活動收到現金1000萬元，必要支出最多多少？'),null);
 a.equal(route('有許可的公益勸募單筆一萬元可不可以付現？'),null);
 a.match(route('公益勸募目前現金1000萬元，可能還有物品，必要支出上限呢？').summary,/請補充總額/);
});
