const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./guild-meeting-records.js').commercialAssemblyClocks;
const all=x=>[x?.summary,...(x?.steps||[]).flat()].join(' ');
test('post-meeting means actual adjournment, not signature and not pre-notice',()=>{
 for(const q of ['商業同業公會定期會員大會會議紀錄，要從實際散會或補簽之日起算，在幾天內給所有會員及哪兩個機關？只問會後，不是會前通知。','我們做同業的商業公會開完會員大會了，主席晚幾天才簽那份紀錄。紀錄是從開完開始還是補章開始算？要送給沒來的會員嗎，縣府和業務主管單位是否都要？']){
  const x=f(q);a.match(all(x),/會議結束後算十五日.*不從主席補簽.*分送各會員.*團體主管機關與目的事業主管機關/);a.equal(x.steps.length,1);
 }
});
test('duly specified guild and county commerce both get separate minutes and notice timelines',()=>{
 const x=f('先說乙縣商業會，再說甲商業同業公會。今天都開完定期會員大會。請說兩邊事前發通知各幾天、派主管機關人員到場是可選或一定、閉會後紀錄分送哪些人、需報哪兩個機關及從實際開完或主席補簽算，後面代表出席名單有沒有變不要自己猜。');
 a.match(all(x),/兩個不同的十五日.*開會十五日前通知.*得報請團體主管機關派員列席.*商業同業公會｜會後紀錄.*縣市商業會｜會後紀錄/);
 const y=f('只更正乙縣商業會：乙今天還沒開會，今天只簽好議程。這不是閉會或補簽紀錄。請問乙的會後十五天起算了嗎，甲仍按先前實際閉會嗎？',x.commercialAssemblyClocksContext);
 a.match(all(y),/縣市商業會還沒開會，會後十五日尚未起算.*另一個團體的時間不變/);
 a.equal(y.commercialAssemblyClocksContext.states.guild,'ended');a.equal(y.commercialAssemblyClocksContext.states.county,'pending');
});
test('no invented closing date for new known county meeting or unknown organization',()=>{
 const x=f('縣商業會的定期會員代表大會紀錄要幾天內送什麼人？');
 a.deepEqual(x.commercialAssemblyClocksContext.states,{});
 a.equal(f('公會會員大會紀錄幾天送各會員？'),null);
});
test('keep other organization and annual finance routing out',()=>{
 for(const q of ['換新題：一般協會的會員大會散會之後，主席過一星期才簽紀錄，法定備查三十天是從閉會還是簽名算？不問商業團體。','商業同業公會年度收支決算已經會員大會通過，連同會議紀錄是五月底還是十五日？','甲是商業同業公會，乙普通協會，定期會員大會紀錄分別在幾天內送？','工業同業公會會員大會，要在實際會後幾日內送紀錄？'])a.equal(f(q),null);
});
