const {test}=require('node:test'),a=require('node:assert/strict'),{commercialAssemblyClocks:r}=require('./guild-meeting-records.js');
test('縣商業會理監事會紀錄準用十五日，和公會各自起算',()=>{
 for(const q of ['屏東縣商業會理事會開完後，會議紀錄幾天內要報，報給主管機關還是也要報目的事業主管機關？','不是單一行業公會，是縣商業會自己的理事會。散會後會議紀錄要多久內送哪裡？','先講期限，我問的是縣商業會理事會，要三十天還是十五天，並非只問商業同業公會的紀錄。'])a.match(r(q)?.summary??'',/商業會適用十五日.*目的事業主管機關/,q);
 const mixed=r('先問糕餅商業同業公會理事會再問屏東縣商業會理事會，都已散會。各紀錄期限、各該報的機關、各要分送給哪些人？');a.equal(mixed.steps.length,2);
 const fix=r('更正，縣商業會理事會尚未召開。同業公會理事會已散會不變。紀錄的期限各開始起算了嗎？',mixed.commercialAssemblyClocksContext);
 a.match(fix.summary,/尚未起算.*同業公會.*照常起算/);
 for(const q of ['一般協會理事會紀錄也要十五天報嗎？','縣商業會理事會9名理事6票表決，紀錄報誰？','商業同業公會理事會紀錄幾天要送？'])a.equal(r(q),null,q);
});
