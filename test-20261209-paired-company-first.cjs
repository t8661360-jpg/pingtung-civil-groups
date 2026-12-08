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
