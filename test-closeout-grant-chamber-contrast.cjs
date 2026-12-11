const assert=require('node:assert/strict');
const {priorityAnswer:a}=require('./closeout-priority-answers.js');
for(const q of ['協會用補助款的收支報表怎麼填？','屏東縣政府的補助收支報表怎麼填？','實際支用明細表要怎麼寫？公所補助的。']){
 const r=a(q);assert.match(r?.title??'',/補助案填該案實支/);assert.match(JSON.stringify(r),/不得重複請領/);
}
assert.match(JSON.stringify(a('我們協會的屏東縣府補助收支報表怎麼填？')),/家庭教育中心/);
assert.deepEqual(a('協會用補助款的收支報表怎麼填？').refs,[]);
for(const q of ['商業同業公會是要加入屏東縣商業會還是工業會？','本縣商業同業公會到底該加本縣商業會或工業會？','我們商業同業公會該加入工業會還是屏東縣商業會？']){
 assert.match(a(q)?.summary??'',/應加入屏東縣商業會/);
}
for(const q of ['我們工業同業公會要加入屏東縣商業會還是工業會？','我們公司要加入商業同業公會、屏東縣商業會還是工業會？','全國商業同業公會應加入屏東縣商業會還是工業會？','這張不是補助的，協會收支報表怎麼填？','協會補助收支報表怎麼填？年度決算一起如何報？'])assert.equal(a(q),null,q);
