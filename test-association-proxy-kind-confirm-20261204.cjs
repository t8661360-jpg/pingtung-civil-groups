const {test}=require('node:test'),a=require('node:assert/strict'),{socialPlainProxy:f}=require('./representative-proxy-cap');
test('未知會議的代理問題先分規則且可點選三種會議',()=>{
 const qs=['我們是一般協會，會議類型還不清楚。我是會員，不能到，可以寫委託書嗎？','這次協會要開會，但還不知道是大會、理事會還是監事會，我能拜託別人到現場替我簽到嗎？','不是要問給誰，我不知道是哪個會；一般社團要開會可以讓會員書面代理嗎？'];
 for(const q of qs){const r=f(q);a.ok(r,q);a.equal(r.choices.length,3);a.match(r.summary,/大會.*書面委託.*理事會或監事會.*不能/);}
 const r=f(qs[0]);for(const [i,c] of r.choices.entries())a.match(f(c.question).summary,i===0?/書面委託/:/不能請別人代簽到、代投/);
 a.equal(f('普通合作社會議類型還不清楚，不能到，可以寫委託書嗎？'),null);
});
