const test=require('node:test'),a=require('node:assert/strict'),route=require('./board-vacancy-seats').route;
const q=[["a","普通協會理事會九位在任理事，五位本人出席，兩位同意，一般議案可通過嗎？"],["b","一般協會我們這屆九個理事，當天五個自己來，只有兩個點頭，這案算過嗎？"],["c","不是會員大會，是普通協會的理事會。支持兩票，到場的是五位本人，全體九席都在任。這個一般案算過嗎？"],["m","一般協會的理事會九位在任，五人親到、兩票同意一般案；其他沒來的理事口頭託其中一個投票。會議紀錄能寫通過嗎，會後有沒有一律30天送縣府？"],["f","更正，只改成同意三票，五人親到、九位在任都不變，其他照舊。"],["x","換題，普通協會在任理事九位，四位本人到、四位都同意，另有一張委託；一般案算過嗎？"]]
;
test('same nine-member board rejects two, regardless of word order',()=>{
 for(const [,s] of q.slice(0,3)){const r=route(s);a.match(r?.summary??'',/應出席 9.*本次 5.*至少要 3.*2 票未達/);}
});
test('preserve nonproxy counts and separately answer board record filing on correction',()=>{
 const r=route(q[3][1]);a.match(r?.summary??'',/2 票未達/);a.match(JSON.stringify(r?.steps),/原則自行留存/);
 const s=route(q[4][1],r.boardSeatContext);a.match(s?.summary??'',/3 票達到/);a.match(JSON.stringify(s?.steps),/原則自行留存/);
 a.match(route(q[5][1],s.boardSeatContext)?.summary??'',/本次 4.*未達成會/);
 a.equal(route('協會會員大會九十位到場，60票贊成改章程，議案過嗎？'),null);
});
