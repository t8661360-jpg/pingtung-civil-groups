const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./commercial-paired-admission.js');
test('named county roles can be in either order and correction preserves counterpart',()=>{
 const text='屏東的公司確認有相符公會，只有登記尚未開始營業，該加入哪裡？另外屏東的商業同業公會本身也要加入哪裡？';
 const r=route(text);a.match(r?.summary||'',/公會本身要加入屏東縣商業會.*相符的商業同業公會/);
 a.match(JSON.stringify(r.steps),/尚未實際開業，不從領證日/);
 const c=route('更正，公司今天實際開業了，對口公會不變。另一案公會仍照舊。',r.localGuildContext);
 a.match(c?.summary||'',/入屏東縣商業會.*相符的商業同業公會/);
 a.match(JSON.stringify(c.steps),/實際開業後一個月.*以今天的實際開業日/);
});
test('uncertain company and negative cross-organization controls are not broadened',()=>{
 const r=route('屏東的公司不知道有沒有相符公會，該加入哪裡？另外屏東商業同業公會自己也要加入哪裡？');
 a.match(r?.summary||'',/網路查不到不等於確定沒有/);
 a.equal(route('屏東的公司確認有相符公會，該加入哪裡？另外屏東的工業同業公會本身也要加入哪裡？'),null);
 a.equal(route('另問，公司今天開業了，對口公會不變。',r.localGuildContext),null);
});
test('today in vernacular updates prior non-opening and does not fine the guild as a company',()=>{
 const r=route('屏東行號確認有相符公會，尚未開業，該加入哪裡？另外屏東商業同業公會本身也要加入哪裡？');
 const answer=route('更正，行號從今天才開業，對口公會不變。另一案公會仍照舊。請分開兩案、何時起算、各是什麼會員、公會未加會受公司罰鍰嗎？',r.localGuildContext);
 a.match(JSON.stringify(answer?.steps),/期限以今天的實際開業日/);
 a.match(JSON.stringify(answer?.steps),/第63條第2項及第67條.*不套第63條第1項/);
 a.equal(answer.localGuildContext.counterpart,'local');
});
