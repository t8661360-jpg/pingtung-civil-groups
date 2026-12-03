const test=require('node:test'),a=require('node:assert/strict'),{plainSpecialProxy:r}=require('./association-special-resolution-tally');
const q='我們一般協會應到八十位，今天四十個人親到，另一張書面委託有效；賣掉會所有二十五票，這樣到底能不能開會、能不能賣？';
const f='更正，委託書是同一位會員交了兩張，只確定一張有效；這次是改章而非賣地，25票能過嗎？';
const paired='一般協會會員大會改章和賣地都要表決，80名會員今天只有40位到、還有一張委託是真的，25票贊成賣地，先能不能開會、這票數能不能算通過、補夠出席就能沿用票嗎？';
test('大會出席與各案表決按明確的有效書面委託分算',()=>{
 const x=r(q);a.match(x?.summary,/本人到40人.*有效委託1人.*共41人.*至少28票.*25票不足/);
 const p=r(paired);a.match(p?.summary,/共41人.*28票.*25票不足/);a.match(p.steps.flat().join(' '),/出售案的票不可拿來認定修章通過/);
});
test('更正案由、重複委託以及不明委託不誤判',()=>{
 const prior=r(q).associationSpecialTallyContext,y=r(f,prior);a.match(y?.summary,/共41人.*修章案.*28票.*25票不足/);
 const k=r('一般協會應到80位，40位親到，有一張委託還沒核對，要賣地的25票夠嗎？');
 a.match(k?.summary,/至少41人.*先核實/);a.doesNotMatch(k.summary,/可以成會/);
 for(const z of ['是商業同業公會，80人應到、40個人親到和1張有效委託，要賣地','我們是法院登記的社團法人，80人應到、40個人親到和1張有效委託，要修章','更正，原協會只是借場地不是賣地，25票可以嗎？','一般協會監事要查原始帳目，不是賣地',f]){
  a.equal(r(z,z===f?null:prior),null,z);
 }
});

test('same sale follows verified proxy and counts personal vote number',()=>{
 const p=r('一般協會要賣地，應到86，43位本人到，有一份委託還查不到受託人身分、29人贊成，可以算成已通過嗎，先看出席又怎麼看？');
 a.match(p.summary,/至少44人.*先核實/);
 const answer=r('更正，確認那一張有效而且由已親到的同會會員代理，票是29，名冊86不變；這樣出席有過半、同意差幾票，能不能會後補？',p.associationSpecialTallyContext);
 a.match(answer.summary,/共44人.*至少30票.*29票不足，還差1票/);
});
test('never borrow earlier agenda on reset or claim the other proxy was verified',()=>{
 const p=r('我們一般協會修章，應到86，43人親到，另有兩份委託未核對，29票贊成？');
 a.equal(r('更正，不是修章，另外一案那張有效，票是29，夠不夠？',p.associationSpecialTallyContext),null);
 const answer=r('更正，那一張有效，票是29，這樣出席過半嗎？',p.associationSpecialTallyContext);
 a.match(answer.summary,/先核實/);
});
