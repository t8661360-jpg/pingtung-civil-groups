const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-withdrawal-and-filing.js').registeredNotice;
const q='一般協會有法院法人登記，章程要提前八個月才能退社。依民法第54條合理嗎？送退會書就當天生效嗎、還能投票、當年會費退不退、怎麼留下送達證明？';
t('citation does not replace the fact-specific multi-part answer',()=>{
 const x=f(q);a.match(x.summary,/8 個月已超過/);a.equal(x.questionState.domain,'registered-voluntary-withdrawal-notice');
 a.match(JSON.stringify(x.steps),/收文章或郵寄回執/);
 a.match(JSON.stringify(x.steps),/退社確已生效，就不能/);
 a.ok(x.refs.some(r=>r.source.includes('D0050097&flno=14')));
});
t('unchanged scope for laws-only and other group',()=>{
 a.equal(f('民法第54條條文是什麼'),null);
 a.equal(f(q.replace('有法院法人登記','沒有法院法人登記')),null);
 a.match(f('已經法院登記的協會，章程要求八個月前書面提出，會員自願退會，可以嗎？').summary,/8 個月已超過/);
});
