const assert=require('node:assert/strict');
const {route}=require('./meeting-data-incident');
const isPlanned=(q,p)=>route(q,p)?.questionState?.focus==='planned-event-data-share';
const cases=[
 '剛那題只問照片，不是說已經有個資外洩：志工只打算上傳，家長不同意，還能用嗎？',
 '活動主辦單位沒有把兒童照片貼出去，只是贊助者想請志工傳給他。家長當初只同意報名。可不可以先傳？',
 '更正，只問能不能把全體電話名冊交給場館。沒有外洩、也沒有寄出。',
 '補充，現在沒有任何人受傷，志工名冊還沒外流或寄出，我只問可不可以附在公開網站。',
 '更正只問志工還沒貼照片，還沒有事故，家長不同意，可否先用同意公開的照片上傳？',
 '我們把孩子的照片只保存在電腦，沒公開；招生目的沒提公開成果。能上傳給贊助者看，還是要先另確認？'
];
for(const q of cases)assert.equal(isPlanned(q),true,q);
const a=route(cases[0]);assert.match(a.summary,/不是已發生的外洩/);
assert.match(a.steps.flat().join(' '),/未同意者可被辨識.*不要由志工/);
assert.match(route(cases[2]).steps.flat().join(' '),/人數、分組或主辦聯絡人/);
for(const q of ['我們之前已把孩子照片公開，現在沒有再上傳，要怎麼辦？','協會名冊沒有上傳到網頁，但昨天已寄給未授權的人，場館可以怎麼做？','照片還沒公開但是昨天已轉傳給贊助商，志工能不能再上傳？','不知道名冊是不是早就寄出，能不能先貼選舉名單？','東港鎮的公開團體名錄怎麼找，不要會員資料？','合作社收到誤寄名冊，現在要怎麼處理？'])assert.equal(isPlanned(q),false,q);
console.log('Pending event photo and roster routes and confirmed controls passed');
