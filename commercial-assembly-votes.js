(function(root){
'use strict';
const ref=(title,code,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const units='(?:位|名|人|個|席)';
const totalKey='(?:有效(?:應出席|應到|會員)?代表|依法應計(?:會員)?代表|有權(?:會員)?代表|有權代表|應出席(?:會員)?代表|有效應到|算得到的代表|全體(?:有效)?(?:會員)?代表|代表都算)';
const presentKey='(?:有效出席|實際(?:到場|出席)?|實到|(?<!應)出席|到場|到了|今天到|(?<!應)到|來)';
const yesKey='(?:修章得|有效票(?:改為|改成|改|是)?|贊成|同意|支持|點頭|說好)';
const special='(?:修章(?:程)?|修(?:改|訂|正)章程|變更章程|更改章程|改章程|章程(?:要|想)?改(?:一下)?|章程變更)';
const normal='(?:一般(?:的)?(?:提案|議案|案)|普通(?:的)?(?:提案|議案|案)|平常(?:的)?(?:提案|議案|案))';
function one(t,patterns){const set=new Set();for(const p of patterns) for(const m of t.matchAll(new RegExp(p,'g')))set.add(Number(m[1]));
 return set.size===1?[...set][0]:null;
}
// Discard only an explicit, front-loaded correction to a named commercial guild.
function correctedOrganization(q){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const old='(?:普通|一般|信用)?合作社';
 const before='(?:(?:換題|換一題|另問|更正|我更正|剛才說錯)[:：,，。]?|更正剛才|更正一下[:：,，。]?)?';
 const denied='(?:不是(?:在問|問)?|並非|不問|不談)'+old+'(?:了)?|(?:剛剛|剛才|上面)(?:說的|問的)?(?:是)?'+old+'|'+old+'(?:剛才|剛剛)是另一題';
 const after='(?:現在(?:是|要問的是|要問|問)|改問|改成(?:問)?|我問(?:的是)?|我現在問(?:的是)?|而是|是|換成)';
 const r=new RegExp('^'+before+'(?:'+denied+')[,，。;；:：]?(?:'+after+')(商業(?:同業)?公會.*)$');
 const rest=t.match(r)?.[1];
 // Do not mask genuine cross-organization questions or infer meeting identity.
 return rest&&/(?:會員(?:代表)?大會|普通(?:議案|提案|案)|一般(?:議案|提案|案)|修章|修改章程)/.test(rest)&&/\d/.test(rest)?rest:null;
}
function route(q,prior){
 const t=correctedOrganization(q)??String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>230||/合作社|工業|職業公會|縣商業會|市商業會|商業總會|[^同業]聯合會|普通協會|一般協會|人民團體法|另案|另問|換題|換一題|除名|罷免|解任|解職|清算|改選|委託|代理|會費|抵押|財產|場地|出售|購置|通知|理事會|監事會|決算|預算|第一次|第二次|重新召集|補簽|會議紀錄|上次|那天/.test(t))return null;
 const own=/(?:商業(?:同業)?公會)/.test(t);
 if(/(?:不是|不問|不談|並非|非)商業(?:同業)?公會/.test(t))return null;
 const correction=/^(?:更正|我更正|補充更正|剛才說錯)[：:,，]/.test(t);
 if(!own&&!(prior&&correction&&/(?:同樣|不變|只(?:是|有|改)|數字都不變)/.test(t)))return null;
 const mNegative=new RegExp('(?:不是(?:要)?|並非|不問|沒有要)(?:'+special+'|章程)','g');
 const pos=t.replace(mNegative,'');
 const std=new RegExp(normal).test(t.replace(new RegExp('(?:不是(?:要)?|並非|不問|沒有要)'+normal,'g'),'')), ch=new RegExp(special).test(pos);
 const mode=ch&&!std?'charter':std&&!ch?'ordinary':!ch&&!std&&correction?prior?.mode:null;
 if(!mode||!/(?:門檻|算|至少|通過|達標|能過|有過|過沒|過嗎|夠嗎|人數|票數|能不能|可以|資格|過了|數字都不變|合格)/.test(t))return null;
 const n='(?<![0-9.%-])(\\d{1,5})(?![0-9.%])', linker='(?:只有|總共|分別|共|有|為|是|剩下|改成|改為)?';
 const total=one(t,[totalKey+linker+n+units+'?',n+units+'?(?:依法|有資格)?(?:且|都算的)?'+totalKey,n+units+'有權(?:表決的)?(?:會員)?代表', n+units+'有資格', n+units+'有效(?:且)?(?=[,，、;；。])','(?:有效)'+n+units+'(?=[,，、;；。])','全體'+n+units+'有資格']);
 const present=one(t,[presentKey+linker+n+units+'?(?!票|張)',n+units+'(?:有效出席|出席|到場|到了|(?:到|來)(?=[,，、。;；!?]|$)|實到)']);
 const yes=one(t,[yesKey+linker+n+'(?:票|張|位|人|個)?',n+'(?:票|張|位|名|人|個)(?:票)?(?:'+normal+')?'+yesKey,n+'(?:票|張)(?=[,，。;；!?]|夠|達|過|$)']);
 const inputPartial=/(?:名冊(?:原有|登載|有|上)|停權|不確定(?:有權|應出席|幾位|幾席)|有效.{0,4}(?:不知道|不清楚))/.test(t);
 if(total===null&&present===null&&yes===null&&!correction&&!inputPartial)return null;
 const same=correction&&/(?:數字都不變|人數票數不變|只(?:有)?(?:把)?(?:同意票|贊成票)|只改(?:票數|同意|贊成)|只是(?:這|該)一案|同樣(?:實到|出席)?\d+[位人名個]?出席)/.test(t);
 const tot=total??(same&&!inputPartial?prior?.total:null)??null;
 const p=present??(same?prior?.present:null)??null;
 const y=yes??(same&&/數字都不變|人數票數不變/.test(t)?prior?.yes:null)??null;
 const label=mode==='charter'?'修章案':'一般議案';
 const need=(x)=>mode==='charter'?Math.ceil(2*x/3):Math.floor(x/2)+1;
 const condition='以依法應計的全體會員代表為出席門檻的分母；以有效出席代表為同意門檻的分母。'+(mode==='charter'?'兩道門檻各是三分之二以上。':'兩道門檻各要過半，不是剛好一半。');
 const steps=[['先分開看出席和票數',condition]];
 let summary;
 const conflict=(tot!==null&&(tot===0||p!==null&&p>tot)||p!==null&&y!==null&&y>p);
 if(conflict){
  summary='您提供的人數和票數對不上，不能判定通過。請核對依法應計代表、有效出席和有效同意票三個人數。';
 }else if(tot===null){
  summary='還缺這次依法應計的全體會員代表人數，不能先判定'+label+'是否通過。'+(p>0&&y!==null?'若 '+p+' 位是有效出席，同意門檻為 '+need(p)+' 票，'+y+' 票'+(y>=need(p)?'達到':'未達')+'票數門檻；出席門檻另算。':'');
  steps.push(['請補一個數字','請確認這次依法應計的代表有幾位，不用提供姓名或名冊。只拿舊名冊或只知道有人欠費不能直接扣人；施行細則第 27 條只扣受停權處分會員所派出的代表。']);
 }else if(p===null){
  summary='依法應計 '+tot+' 位代表，'+label+'至少須 '+need(tot)+' 位有效出席。還需要有效出席人數才能判定；同意票分母也以實際有效出席人數為準。';
 }else if(p<need(tot)){
  summary=label+'不能通過：依法應計 '+tot+' 位，至少須 '+need(tot)+' 位有效出席，目前 '+p+' 位，出席不足。票數不能補足出席門檻。';
 }else{
  summary='依法應計 '+tot+' 位，至少須 '+need(tot)+' 位；有效出席 '+p+' 位，出席已達標。同意至少 '+need(p)+' 票。'+(y===null?'請再確認有效同意票。':' '+y+' 票'+(y>=need(p)?'達標，依所提供的人數與票數，'+label+'達兩道門檻；仍須程序合法。':'未達門檻，'+label+'不通過。'));
 }
 return {direct:true,category:'商業同業公會｜出席及表決人數',title:'商業同業公會'+label+'：先查有效出席，再算同意票',summary,steps,refs:[ref('商業團體法第 29 條：大會決議','D0050100',29),ref('商業團體法施行細則第 27 條：應計代表','D0050101',27)],commercialAssemblyVotesContext:{mode,total:conflict?null:tot,present:conflict?null:p,yes:conflict?null:y},questionState:{focus:'commercial-guild-assembly-votes',domain:'guild'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,correctedOrganization};return;}
root.verifiedCommercialAssemblyVotes=route;
root.verifiedCorrectedCommercialOrganization=correctedOrganization;
})(typeof window!=='undefined'?window:globalThis);
