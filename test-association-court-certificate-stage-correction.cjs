const test=require('node:test'),assert=require('node:assert/strict');
const {certificateClock}=require('./association-cooperative-court-certificate.js');
const by=[
 ['correct bad stage','更正：不是法院法人證書，是我們協會剛開完成立大會，尚未向縣府申報，還沒到法院階段。那30天從哪天算、先找誰？','D0050091',10,'從成立大會後'],
 ['ordinary pre-registration','我們協會成立大會才開完，還沒向主管機關申報。幾天內要送？','D0050091',10,'向人民團體的主管機關'],
 ['court known completed but not the date','社團已向縣府立案，也從法院拿到法人證書，但不知道法院當天何時完成登記。說30天，是拿到證書開始，還是登記日？我現在只記得12月4日拿到。','D0050091',11,'以法院實際完成'],
 ['court date not receipt','一般協會不問成立大會。法院登記已完成，這30天應該不是從收到證書算對吧？','D0050091',11,'不是以收到'],
 ['ordinary cooperative spoken submission','不是網路上說的人民團體30天。普通合作社的創立會是11月3日，12月3日交籌組文件和會議紀錄，說一個月，請問從哪一天起算、到哪個機關？','D0050112',9,'所在地主管機關'],
 ['both stages explicit remain separate','我們協會成立大會和法院法人登記都辦了，兩個30日分別從哪裡算，法院證書影本送哪裡？','D0050091',10,'兩個30日']
];
for(const [id,q,law,n,phrase] of by)test(id,()=>{
 const a=certificateClock(q);
 assert.ok(a?.summary?.includes(phrase),JSON.stringify(a));
 assert.ok(a.refs.some(x=>x.source.includes('pcode='+law+'&flno='+n)));
 if(n===10&&id!=='both stages explicit remain separate')assert.equal(a.refs.length,1);
});
test('annual acceptance and ambiguous chat disclosure do not reroute',()=>{
 for(const q of ['普通合作社今日社員大會承認上年度決算，多久要報主管機關？','協會會員可否在線上貼出整個名冊跟身分證號查閱？','一般協會要辦社團法人登記是去哪個法院，要帶哪些資料？']){
  assert.equal(certificateClock(q),null,q);
 }
});
