(function(root){
'use strict';
const statute=(title,code,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const both={
 commerce:{name:'商業同業公會',act:'商業團體法',code:'D0050100',rule:'商業團體法施行細則',ruleCode:'D0050101',n:25,days:15},
 industry:{name:'工業同業公會',act:'工業團體法',code:'D0050103',rule:'工業團體法施行細則',ruleCode:'D0050104',n:30,days:7}
};
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>190||!/修章|(?:章程|章則).{0,6}(?:更改|修改|修正|變更|修訂|怎麼改)|(?:修改|修正|變更|修訂|更改|改)章程/.test(t))return null;
 if(/(?:不問|沒有要|不是要)(?:修改|修正|變更|改)?章程|(?:不問|沒有要)修章|解散|撤免|除名|罷免|改選|租借|出借|抵押|處分|出售|購置|買賣|決算|會費|委託|代理|緊急|董事會|理事會|監事會|聯席|同一天|同一場/.test(t))return null;
 const c=/商業(?:同業)?公會/.test(t),i=/工業(?:同業)?公會/.test(t);
 if(c===i||/合作社|職業公會|不是(?:商業|工業)(?:同業)?公會|和(?:一般)?協會|與(?:一般)?協會|跟(?:一般)?協會/.test(t))return null;
 const cfg=c?both.commerce:both.industry;
 const number=(pattern)=>{const m=t.match(pattern);if(!m)return null;const n=Number(m[1]);return n>0&&n<=10000?n:null;};
 const total=number(/(?:全體|應出席|應到|名冊上有)?(\d{1,5})(?:位|名|人)(?:有權|應出席|應到)?會員代表|(?:應出席|應到|全體代表)(?:有|為|共|是)?(\d{1,5})(?:位|名|人)/)??number(/(?:應出席|應到|全體代表)(?:有|為|共|是)?(\d{1,5})(?:位|名|人)/);
 const present=number(/(\d{1,5})(?:位|名|人)(?:有效出席|出席|到場|到了|到(?=[,。;!?]|$))/)??number(/(?:有效出席|實到|出席)(?:有|為|共|是)?(\d{1,5})(?:位|名|人)/);
 const yes=number(/(\d{1,5})(?:張|票|位|人)(?:票)?(?:贊成|同意)/)??number(/(?:同意|贊成)(?:有|為|共|是)?(\d{1,5})(?:張|票|位|人)/);
 const steps=[['修章的兩個分母分開算','先以依法應計的全體會員代表核出席是否達三分之二，再以依法計入的出席代表核同意票是否達三分之二。不能用同一個分母計兩道門檻。']];
 let summary='修章由會員（代表）大會決議；全體應計會員代表至少三分之二出席，出席代表至少三分之二同意。';
 if(total&&present&&present<=total&&(yes===null||yes<=present)){
  const need=Math.ceil(total*2/3),needYes=Math.ceil(present*2/3);
  if(present<need)summary='若 '+total+' 人是依法應出席代表、'+present+' 人是有效出席，至少 '+need+' 人才能就修章作成決議；目前不足，不能先表決修章。';
  else summary='若 '+total+' 人應出席、'+present+' 人為有效出席，達 '+need+' 人的修章出席門檻；同意票至少 '+needYes+' 票。'+(yes===null?'':('您提供 '+yes+' 票，'+(yes<needYes?'未達同意門檻。':'已達同意門檻，仍須程序合法。')));
 }
 steps.push(['會議紀錄不等同修章報件','會議後 '+cfg.days+' 日內將紀錄分送各會員，並報團體主管機關與目的事業主管機關備查。修章決議和新舊條文對照等另按該公會主管機關規定辦理，不套一般協會的三十日期限，也不要以寄出紀錄代替修章程序。']);
 return {direct:true,category:cfg.name+'｜修章門檻與紀錄',title:cfg.name+'修章：出席、同意、會後紀錄分開',summary,steps,refs:[statute(cfg.act+'：修章',cfg.code,29),statute(cfg.rule+'：會後紀錄',cfg.ruleCode,cfg.n)],questionState:{focus:'cross-guild-charter-deadline',domain:'guild'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedGuildCharterDeadline=route;
})(typeof window!=='undefined'?window:globalThis);
