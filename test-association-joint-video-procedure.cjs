const assert=require('node:assert/strict');
const {jointVote:route}=require('./meeting-quorum-kind-clarification.js');
const first='我們社會團體不是公會，章程沒有寫線上會議。準備開理監事聯席，一位監事反對，用視訊能不能開、通知幾天、理事表決可以跟監事合算、會議紀錄要報縣府嗎？';
for(const q of [first,'協會的理監事聯席要遠端，章程沒訂視訊；先問紀錄是給誰，再問通知和可以請監事代投嗎？']){
 const a=route(q);
 assert.match(a.summary,/章程沒訂視訊.*不能用書面委託/);
 const t=JSON.stringify(a);
 for(const re of [/監事會召集人.*都同意/,/七日前/,/前一日已送達/,/各自都要過半數出席/,/不能把兩組/,/不套會員大會會後30日備查/])assert.match(t,re,q);
}
const x=route('本協會理監事聯席，理事九位到了六位，監事三位只有一位，章程有視訊規定。可以讓監事委託代理再合併算嗎？');
assert.match(x.summary,/至少一組沒過半/);
assert.match(JSON.stringify(x),/理事應到9人，至少5人，實到6人，達標。監事應到3人，至少2人，實到1人，不足。/);
const y=route('協會理監事聯席後，章程寫了視訊，若遇天災緊急事故，通知和紀錄如何？');
assert.match(JSON.stringify(y),/中央視訊例外是兩個不同判斷/);
for(const q of ['我們是商業公會，理監事聯席能否視訊、通知幾天？','合作社社務會用視訊的紀錄要報嗎？','社區協會會員大會改視訊、理監事聯席也改，要通知嗎？','協會理監事聯席會兼改選，能用視訊要怎麼通知？'])assert(!/聯席會議與視訊/.test(route(q)?.category??''),q);
