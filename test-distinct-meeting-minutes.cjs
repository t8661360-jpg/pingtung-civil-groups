const t=require('node:test'),a=require('node:assert/strict'),route=require('./association-ordinary-annual-accounts').distinctMinutes;
const lines=x=>x?.steps.flat().join('\n')??'';
t('same day does not mean same meeting even in everyday language',()=>{
 for(const q of ['我們是一般協會，會員大會與理事會同一天各自開，兩場紀錄能合成一份嗎？','我們一般協會的會員開完以後換理事開，能不能就寫同一張紀錄？','一般協會會員代表大會閉會後，五天後主席才簽字，當天另一場理事會紀錄能跟大會併成一份報嗎，多久內送？','我們一般協會會員大會跟理事會同日先後各自開，可否只寫一份、哪一份要報、期限從主席簽字還是散會算？']){
  let x=route(q);a.match(x.summary,/每場各做一份/);a.match(lines(x),/實際閉會起算.*30日內.*主席.*不順延/);a.match(lines(x),/自行留存.*會員/);
 }
});
t('explicit no-joint differs from a real joint meeting',()=>{
 let separate=route('不是理監事聯席，是理事、監事同一天分兩場開，我們是一般協會，要留兩份嗎？');
 a.match(separate.summary,/每場各做一份/);a.doesNotMatch(lines(separate),/一場一份/);
 let joint=route('換個問題，我們一般協會會員代表大會閉會後隔天理事監事一起開，前一場主席還沒簽：兩場各留幾份、大會何時送、聯席會要送嗎、會員可以查嗎、理事與監事各自算出席嗎？');
 a.match(joint.summary,/一份聯席紀錄.*大會另做一份/);a.match(lines(joint),/理事與監事.*各自列明/);
});
t('corrected commercial guild has distinct statutory rule and recipients',()=>{
 let q='更正，前面是商業同業公會，不是一般協會；會員代表、理事、監事分三場開，紀錄能否合成一份、各自哪天起算、多久、送哪些人與機關？';
 const x=route(q); a.match(x.summary,/分別做紀錄/);a.match(lines(x),/結束後15日內.*各會員.*及目的事業主管機關/);a.doesNotMatch(lines(x),/30日/);
 let y=route('那主席提早簽名會提前起算嗎？',x.distinctMinutesContext);a.match(lines(y),/15日/);
});
t('do not assert unknown identity, rewrite drafts, or classify new cooperative and annual finance questions',()=>{
 a.equal(route('我們那邊會員大會和理事會一起開，兩場紀錄能合併嗎？'),null);
 a.equal(route('一般協會會員大會與理事會同一天各自開，通知時間怎麼算？'),null);
 a.equal(route('一般協會改期，理事會紀錄和會員大會紀錄要報嗎？'),null);
 a.equal(route('一般協會會員大會和理事會同日各自開，決算沒通過，能用原紀錄嗎？'),null);
 a.equal(route('另問，普通合作社社員大會承認決算後多久報備？',{commercial:true}),null);
});
