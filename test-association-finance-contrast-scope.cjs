const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-finance-meeting-month').reportingPeriodFirst;
const prose=r=>JSON.stringify(r?.steps??[]);
t('cooperative comparison does not change a named association finance scope',()=>{
 for(const q of [
  '我們一般協會五月開會員大會，不是合作社。去年度收支做到幾月、今年一到四月能代替嗎、會議紀錄從何時算？',
  '不是問合作社成立，我是一般協會五月大會，去年決算做到哪天、編報期限、今年四月帳能不能代替，還有是不是不用合作社七天？',
  '另問，一般協會五月開會員大會，我不是問合作社。去年的決算涵蓋到哪天、最晚幾月編好、今年四月的收支另外怎麼放、會議紀錄從何時算多少天、是否能先報今年的收支代替去年決算、是不是不用合作社七天？'
 ]){
  const r=f(q);a.match(r?.summary,/一般協會.*12月31日/);a.match(prose(r),/3月31日前.*不能代替.*閉會後30日/);a.ok(!r.choices);
 }
});
t('resolve a true choice without assuming approval occurred',()=>{
 const r=f('另問，我不知道我們是一般協會還是合作社，承認決算有沒有一個月要送，是從主管簽名還是會議通過算？');
 a.deepEqual(r.choices.map(x=>x.label),['一般協會','普通合作社']);
 a.ok(r.choices.every(x=>/假設|如果/.test(x.question)));
 a.match(r.summary,/若是普通合作社.*正式承認後一個月/);
});
t('affirmative or genuinely mixed cooperative question is not rewritten as association',()=>{
 a.equal(f('更正，現在問普通合作社，不是一般協會，年度決算經社員大會承認後，同樣是報紀錄30天還是另一條？'),null);
 a.equal(f('一般協會去年度收支做到哪天，我也替普通合作社問決算承認後多久報？'),null);
});
