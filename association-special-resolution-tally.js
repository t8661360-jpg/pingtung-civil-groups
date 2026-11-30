(function(root){
 "use strict";
 const total=/應(?:出席|到)(?:人數|總數)?(?:是|達|為|有|共|[:：])?(\d{1,6})(?:個|位|人|名)?|(?<!\d)(\d{1,6})(?:個|位|人|名)(?:會員|代表)?(?:應到|應出席)/g;
 const attend=/(?<!\d)(\d{1,6})(?:個人|個(?:會員|代表)?|位(?:會員|代表)?|人|名(?:會員|代表)?)(?:都已正確|都有|都)?(?:實際|有效|合法|正式)?(?:到場|出席|簽到|實到|到(?!任))|(?:實到|實際到場|有效出席|到場|出席人數|簽到人數|出席)(?:(?:人數)?(?:由|從|原有|原為)\d{1,6}(?:個人|個|位|人|名)?(?:更正|修正|調整|改)(?:到|成|為)|(?:只有|只剩|是|為|有|共|[:：]))?(\d{1,6})(?:個|位|人|名)?/g;
 const approve=/(?<!\d)(\d{1,6})(?:票|人|名|位)(?:都)?(?:贊成|同意)|(?:贊成票|同意票|贊成|同意)(?:是|為|有|共|[:：])?(\d{1,6})(?:票|人)/g;
 const ordinary=/普通協會|一般協會|社會團體|社團法人|協會|人民團體|會員(?:代表)?大會/;
 const different=/合作社|信合社|社區發展協會|商業公會|商業同業公會|工業會|職業公會|公會|工會|農會|漁會|基金會/;
 const noContext=/^(?:換成新題|換個問題|新題|換題|新問題|換一題|另外一題|改問)[，。！？,:：;；]*/;
 const expel=/會員.{0,6}除名|除名.{0,6}會員|開除會員|把會員開除|除名案/;
 const revise=/修章|修改章程|變更章程|章程修正/;
 const cite=(title,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n});
 function extract(t,r){
  let val=null;
  for(const m of t.matchAll(r)){
   const before=t.slice(Math.max(0,m.index-8),m.index);
   if(/(?:不是|並非|不是原本的|而非|錯寫成|原先寫成)$/.test(before))continue;
   val=Number(m[1]??m[2]);
  }
  return val;
 }
 function route(question,prior){
  const rawQuestion=String(question??'').normalize('NFKC').replace(/\s+/g,'').replace(/(?<=\d),(?=\d{3}(?!\d))/g,'');
  if(noContext.test(rawQuestion))prior=null;
  const q=rawQuestion.replace(noContext,'');
  if(!q||q.length>330||different.test(q.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:合作社|信合社|公會|工會)/g,'')))return null;
  if(/理事會(?:罷免|選舉)|會員代表選舉|重新清點|重新清查|因.{0,6}離席|重新召集|流會後/.test(q))return null;
  const e=expel.test(q),h=revise.test(q);
  if(h&&/除名|開除會員/.test(q.replace(/(?:不是|並非|不談)除名/g,"")))return null;
  const raw={total:extract(q,total),attend:extract(q,attend),approve:extract(q,approve)};
  const incoming=Object.values(raw).filter(x=>x!==null).length;
  const scoped=(e||h)&&(ordinary.test(q)||/^(?:大會要處理重大違反章程的會員除名|大會要處理會員除名)/.test(q))&&(incoming>=2||incoming===1&&raw.attend!==null&&/至少|幾票|多少票|重算|門檻/.test(q));
  const follow=!!prior&&!scoped&&q.length<=92&&/^(?:更正|補充|不是|其實|正式|重新確認|正確|贊成|出席|應到|應出席|同意)/.test(q)&&incoming>0&&
    !/合作社|社區|罷免|選舉|補選|改期|開會通知|報備|預算|清算|預支|另有|另外|其餘|我想換/.test(q);
  if(!scoped&&!follow)return null;
  const topic=e?'expel':h?'revise':prior.topic;
  const state={topic,...Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,v??(follow&&topic===prior.topic?prior[k]:null)]))};
  const title=topic==='expel'?'會員除名票數：先看成會，再算出席者三分之二':'章程變更票數：先看成會，再算出席者三分之二';
  const refs=[cite('人民團體法第27條：大會出席與特別決議',27),...(topic==='expel'?[cite('人民團體法第14條：除名事由與大會決議',14)]:[]),cite('人民團體法第16條：每一會員（代表）為一權',16)];
  const steps=[
    ['先查出席是否合法','應到採依法審定的資格名冊；實際出席要按本次會議依法計算，不能用事後補簽湊人數、重複計算委託，也不能把另一次會議的票拿來用。'],
    [topic==='expel'?'除名仍需法定事由與大會決議':'修章仍須依法列案與通知','票數過關只代表帳面門檻達到。'+(topic==='expel'?'仍須符合人民團體法第14條的事由、情節及合法大會程序。理事會先通過或理事長同意都不能替代大會。':'仍要依合法議程、章程及應辦報備程序，不能以臨時補簽替代。')],
    ['主席沒有一張額外補票','主席若有會員表決權，只能依法行使自己原有的票權，不能多投、事後補票或更改已正式開出的票。正式紀錄有誤，應依合法程序核對並留存更正依據。']
  ];
  const T=state.total,A=state.attend,Y=state.approve;
  let summary;
  if(T===0||A!==null&&T!==null&&A>T||Y!==null&&A!==null&&Y>A){
    summary='你提供的人數或票數對不上：有效出席不能高於應到，贊成票也不能多於有效出席。請核對有資格的名冊、出席及正式開票紀錄，再算門檻。';
  }else{
    const min=T===null?null:Math.floor(T/2)+1,quota=A===null?null:Math.ceil(2*A/3);
    const known=[T!==null?'應到'+T+'人':null,A!==null?'有效出席'+A+'人':null,Y!==null?'贊成'+Y+'票':null].filter(Boolean).join('、');
    const issue=[T===null?'應到人數':null,A===null?'合法有效出席人數':null,Y===null?'正式贊成票數':null].filter(Boolean);
    if(min!==null&&A!==null&&A<min)summary=known+'。成會至少要'+min+'人，這次未達門檻，不能用贊成票比例或補簽讓議案通過。';
    else if(issue.length)summary=known+'。'+(min!==null?'依法成會至少'+min+'人。':'')+(quota!==null?'以這次出席算，依法至少'+quota+'票同意。':'')+'要判定結果，請只補'+issue.join('、')+'。';
    else summary=known+'。成會至少'+min+'人，已達出席門檻；同意至少要'+quota+'票。'+(Y>=quota?'依你提供且有效的票數，達到表決門檻。':'贊成票不足，這案沒有通過。');
  }
  return {direct:true,questionState:{focus:'cross-association-special-resolution-tally'},category:'一般協會大會｜除名與修章票數',title,summary,steps,refs,associationSpecialTallyContext:state,actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationSpecialTally=route;
})(typeof window==='object'?window:globalThis);
