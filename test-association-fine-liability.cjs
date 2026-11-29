const assert=require('node:assert/strict');
const { route }=require('./association-fine-liability.js');
let a=route('縣府處分書只寫協會，逾期沒繳，理事長個人帳戶會被扣嗎？');
assert.match(a.summary,/不能只因他是理事長/);
assert.match(JSON.stringify(a.steps),/第42條排除/);
a=route('教練是員工，協會被罰，處分上另列代表人且提到重大過失，這筆與協會的是同一筆嗎？');
assert.match(JSON.stringify(a.steps),/未盡防止義務/);
const found=route('協會罰款收到執行署通知，但我不知道處分書列協會還是我，要先查什麼？');
assert.deepEqual(found.choices.map(x=>x.label),['只列協會','也另對個人裁罰','不確定列誰']);
assert.equal(new Set(found.choices.map(x=>route(x.question).title)).size,3);
for(const other of ['不是罰鍰，是廠商向協會請款，理事長私下有簽保證書','合作社罰款沒繳','另問：佳冬鄉文化類團體幾個？','協會怎麼成立','協會要變更銀行印鑑']){
 assert.equal(route(other),null,other);
}
console.log('協會罰鍰的原義務人、行政執行與個人處分通過');
const j=JSON.stringify;
const only=route('協會已辦法院社團法人登記，罰鍰處分書只寫協會名稱，前理事長任內收到沒繳。換任後罰的是誰，可否直接扣新任理事長個人戶頭？');
assert.match(j(only),/不會只因身分.*第42條排除/);
const two=route('補充，不是只有協會，另一份公文又列前負責人個人是受處分人。哪筆由誰繳、訴願會不會先停止執行、能用新募款繳個人那筆？',only.fineContext);
assert.match(j(two),/不同受處分人.*送達次日起30日內.*訴願原則不自動停止執行.*公益勸募款/);
assert.equal(two.choices,undefined);
const impound=route('我們收到行政執行分署命令，不是法院民事扣押，銀行凍的是協會帳戶。公文送達有爭議、部分是補助款、會費準備付薪資；能不能提出異議或分期，個人可否代填？');
assert.match(j(impound),/向分署查扣押.*原處分機關.*執行程序終結前.*不會自動停止.*分期.*補助和薪資用途不會自動解除扣押/);
const coop=route('一般合作社不是協會，帳戶被行政執行扣押、理事主席另被個人裁罰，會費和社員股金能付嗎？');
assert.match(j(coop),/合作社帳戶.*第30條.*第63條.*第39條由監事代表/);
assert.doesNotMatch(j(coop.refs),/屏東縣政府對民間團體補助經費作業要點/);
const p=route('那只問前任個人的裁罰能不能由團體出嗎？',coop.fineContext);
assert.match(j(p),/不會因職務變成團體應付.*合作社的社員股金或政府補助/);
for(const s of ['換一題，屏東縣九如鄉文化類團體有幾個？','這不是罰鍰，是理事長私戶收協會會費','協會收到法院民事支付命令，並不是行政執行分署扣押','協會被縣府廢止立案，不是收到行政執行扣款命令，能用個人名義辦活動嗎？','普通合作社沒有任何行政裁罰，理事報到時間是什麼？'])assert.equal(route(s,coop.fineContext),null,s);
