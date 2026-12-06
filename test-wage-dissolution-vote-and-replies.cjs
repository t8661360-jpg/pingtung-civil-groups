const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),{wageAndDissolution:f}=require('./association-unpaid-wage-triage');
const line=(a,k)=>a.steps.find(s=>s[0].startsWith(k))?.[1]??'';
const ask=(q,states,old)=>{const a=f(q,old?.wageAndDissolutionContext);assert.ok(a,q);assert.deepEqual(a.wageAndDissolutionContext.states,states);return a};
const mixed='甲協會僅在縣府立案，乙協會已向法院登記為社團法人，兩家有已到期員工薪資未付，皆想自主解散。請分各自清算和表決，欠薪不能直接取消對嗎？';
test('quick synthetic expectation asserts debt and no automatic dissolution, not old permissive line',()=>{
 const s=fs.readFileSync(require.resolve('./scripts/site-smoke.mjs'),'utf8');
 const q='我們協會沒有錢了付不出總幹事薪水，可以直接解散嗎';
 const x=ask(q,{one:'unknown'});
 const expected=['不能只因沒錢就由理事長或理事會宣布解散','工資仍是協會的債務'];
 assert.ok(s.includes("['"+q+"', ["+expected.map(y=>"'"+y+"'").join(', ')+"]]"));
 assert.ok(expected.every(y=>x.summary.includes(y)));
 assert.equal(x.choices.length,2);
});
test('unregistered society vote uses present members; court case distinguishes vote and court filing',()=>{
 const x=ask(mixed,{甲:'filed',乙:'court'});
 assert.match(line(x,'甲｜只有'),/過半數出席.+出席者三分之二以上/);
 assert.doesNotMatch(line(x,'甲｜只有'),/全體社員三分之二|法院監督/);
 assert.match(line(x,'乙｜已向法院'),/人民團體法第27條.+出席者三分之二.+民法第57條.+全體社員三分之二.+登記法院的要求.+法院監督/);
 assert.match(x.summary,/工資仍是協會的債務/);
});
test('correction is scoped, with selected choice only for the unknown association',()=>{
 const x=ask(mixed,{甲:'filed',乙:'court'});
 const y=ask('只更正甲已經向法院辦理完成法人登記，乙維持已登記，兩家仍欠薪。',{甲:'court',乙:'court'},x);
 const z=ask('只更正乙是否向法院登記成功其實還不知道，甲已登記。兩家欠的錢不變。',{甲:'court',乙:'unknown'},y);
 assert.ok(z.choices.every(v=>v.question.endsWith(':乙')));
 const w=ask('櫃檯補充協會欠薪解散:filed:乙',{甲:'court',乙:'filed'},z);
 assert.match(line(w,'乙｜只有'),/過半數出席/);
 assert.equal(f('櫃檯補充協會欠薪解散:filed:乙'),null);
});
test('non-scope and revised oral triggers',()=>{
 const x=ask('我們這個普通協會還沒辦法院法人，欠員工薪水，理事會有人說乾脆收掉。要多少會員到場跟同意？欠款還要清嗎？',{one:'filed'});
 assert.match(line(x,'只有主管機關'),/出席者三分之二/);
 for(const q of ['我們合作社欠員工薪資，要解散和還股金','我們協會沒有受僱的總幹事，只是志工欠車馬費要解散','一般協會沒錢了，與薪資無關。我問欠會費能否退會。','換新題：年度決算遭縣商業會否決怎麼報？','更正甲地址登記已完成'])assert.equal(f(q,x.wageAndDissolutionContext),null,q);
});
