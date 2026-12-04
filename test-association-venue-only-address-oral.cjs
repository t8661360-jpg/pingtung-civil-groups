const assert=require('node:assert/strict');
const route=require('./association-address-steps.js');
const variants=[
 '一般協會只暫借隔壁鎮活動中心開會員大會，會址沒換。要修章嗎，開會通知地址寫哪裡？',
 '我們是一般協會，沒有換會址喔，純粹這次大會借隔壁鎮活動中心。章程要改嗎？開會通知寫哪，會後要報哪個地址？',
 '一般協會更正：正式會址未換，是借學校禮堂開會員大會。會後紀錄地址填什麼？',
 '一般協會改在里民中心開理事會，會址沒有更動，通知要寫什麼？'
];
for(const [i,q] of variants.entries()){
 const a=route(q);assert.match(a.title,/不.*變更正式會址/);assert.match(a.summary,/不用因此修章/);
 assert.match(a.steps[0][1],/實際地點/);
 if(i===1||i===2) assert.match(a.steps.at(-1)[1],/開會的實際地點.*會址.*仍填團體正式會址/);
 if(i===0||i===2) assert.match(a.steps[0][1],/十五日前/);
 if(i===3) assert.match(a.steps[0][1],/七日前/);
}
for(const q of [
 '一般協會確實搬正式會址到隔壁縣，不是只借場地，章程寫原縣市。要誰同意？',
 '一般協會不是沒有換會址，只是這次另外借到隔壁鎮活動中心開會員大會。要修章嗎？',
 '一般合作社會址沒換，這次借教室開社員大會。要修章嗎？',
 '一般協會會址沒換，這次借教室開會員大會還要改選。可以不通知嗎？',
]) assert.doesNotMatch(route(q)?.title??'',/只換這次開會地點/);
console.log('4 affirmative venue-only oral variants and 4 adjacent controls');
