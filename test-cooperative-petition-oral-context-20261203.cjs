const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-petition-assembly');
const first='一般合作社，社員請求臨時會，理事會按時發召集通知但會期在第12天，能否另開、是否呈報、十天怎麼算？';
test('identify shortened cooperative requests and avoid implying an automatic right',()=>{
 for(const q of [first,'一般合作社社員請求臨時會，理事會在期限內寄通知，會期排比較晚，可以自己另外開嗎？','一般合作社社員請求開臨時大會，理事會有準時通知、排第二週才開，社員可以自己另開嗎？']){
  const r=route(q);a.equal(r?.timelyCoopPetitionNotice,true,q);a.match(r.summary,/不能只因.*另開.*若如你所說/);
 }
});
test('carry only explicit same-case correction of expired no-notice status',()=>{
 const fx='更正，確認已滿十日仍未發通知，社員四分之一已具名書面請求，現在可直接自己發開會通知，還是先呈報？';
 a.equal(route(fx),null);
 const ctx=route(first).coopPetitionContext,r=route(fx,ctx);
 a.equal(r?.coopPetitionDeadlineFollow,true);a.match(r.summary,/先呈報主管機關，再依法自行召集/);
 a.notEqual(route(fx.replace('已滿十日','第十天'),ctx)?.coopPetitionDeadlineFollow,true);
 a.notEqual(route(fx.replace('仍未發通知','只是沒收到通知'),ctx)?.coopPetitionDeadlineFollow,true);
 a.notEqual(route('換題，'+fx,ctx)?.coopPetitionDeadlineFollow,true);
 a.notEqual(route(fx.replace('社員','協會會員'),ctx)?.coopPetitionDeadlineFollow,true);
});
