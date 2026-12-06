const {test}=require('node:test'),assert=require('node:assert/strict'),f=require('./annual-finance-assembly-branches.js');
const answer=(q,state,p)=>{const a=f(q,p?.annualFinanceAssemblyBranchesContext);assert.ok(a,q);assert.deepEqual(a.annualFinanceAssemblyBranchesContext.states,state);return a;};
const row=(a,k)=>a.steps.find(s=>s[0].includes(k))?.[1]??'';
test('三種白話明確延期的一般協會，不重問大會狀態',()=>{
 for(const q of ['普通協會會員大會趕不及開，去年財報都做完，是等大會認了才報，還是先送縣府？','我們只是一個一般協會，前一年的年度決算弄好了但會員大會沒法照原定時間開，監事看完之後要往哪裡送，還是等正式追認完？','我們社會團體不是商業會，上一整年年度財務決算已審完，會員大會確定不能按時開，先報主管還是等追認？']){
  const a=answer(q,{social:'late'});assert.match(row(a,'一般社會團體'),/理事會和監事會各正式通過.+追認後再報/);assert.ok(!a.choices);
 }
});
test('普通協會和縣商業會兩場延期；僅更改乙照期開完',()=>{
 const x=answer('甲普通協會和乙縣商業會去年全年的決算，兩場大會都趕不及開。哪邊先讓大會追認，哪邊先報主管機關？',{social:'late',chamber:'late'});
 assert.match(row(x,'縣（市）商業會'),/應先報主管機關.+事後|應先報主管機關.+之後/);
 assert.match(row(x,'一般社會團體'),/追認後再報/);
 const y=answer('只更正乙的代表大會已經照期開完且通過決算；甲普通協會照舊沒開。兩邊怎麼報？',{social:'late',chamber:'regular'},x);
 assert.match(row(y,'縣（市）商業會'),/五月底前/);assert.doesNotMatch(row(y,'縣（市）商業會'),/應先報主管機關/);
});
test('別將甲未開歸給已閉會且通過的乙；只補缺少的乙',()=>{
 const a=answer('五項：甲普通協會與乙縣商業會都結去年全年決算。甲大會原本能開但已延期，乙代表大會如期閉會且通過；甲編表期限、乙編表期限、甲內部審查與追認先後、乙哪個月前報備、甲原定那場沒開能不能起算閉會後三十日？',{social:'late',chamber:'regular'});
 assert.match(row(a,'大會紀錄'),/未實際召開.+不能從原定日期/);
 const b=answer('甲是普通社會團體，乙屏東縣商業會，去年整年結帳。甲的會員大會沒法照原定時間開、乙還沒確認能不能按時開；分別說編表時間、先經哪個審核、甲等追認或先報、乙缺什麼、如果乙正常如期通過最晚幾月、甲沒實際開是否開始算大會紀錄的30天？',{social:'late',chamber:'unknown'});
 assert.equal(b.choices.length,2);assert.ok(b.choices.every(v=>v.question.includes('chamber')));
});
test('不同範圍不攔截，換題不沿用舊狀態',()=>{
 for(const q of ['普通協會今年的期中收支急著開大會，怎麼填核銷？','合作社去年決算大會趕不及開，怎麼送？','普通協會去年決算大會已開但沒有通過，怎麼報？','普通協會的公益勸募專戶去年決算，大會沒法照期開怎麼報？','另問：一般協會過半理事書面連署收件後臨時理事會多久內要開完？'])assert.equal(f(q,{scope:'annual-finance-assembly-branches',states:{social:'late'}}),null,q);
});
