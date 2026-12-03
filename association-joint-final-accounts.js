(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const h=law('人民團體會務輔導辦法','D0020094',11),f=law('社會團體財務處理辦法','D0050097',11),p=law('人民團體法','D0050091',34);
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>195||!/聯席會|聯合開|理事及監事一起開/.test(t)||!/決算|預決算/.test(t)||!/理事|監事/.test(t)||!/只.{0,5}(?:到|出席|一位|兩位)|過半|不夠|不足|缺席|都到|全到|應到|實到|少.{0,3}(?:一|兩|二|三)|來了/.test(t)||/合作社|社員|社務會|農會|漁會|工會|公會|基金會|公司|解散|法院|罷免/.test(t))return null;
 const one=/監事.{0,6}(?:只.{0,3}(?:一位|一人|1位|1人)|(?:一位|一人|1位|1人)(?:出席|到|來))/.test(t);
 const checked=/一般協會|協會|社會團體/.test(t);
 const exact=t.match(/監事(?:應到|應出席)([0-9]{1,3})(?:位|人).{0,12}(?:實到|實際出席|出席)([0-9]{1,3})(?:位|人)/);
 const required=exact&&Number(exact[1])>0&&Number(exact[2])<=Number(exact[1]);
 const floor=required?Math.floor(Number(exact[1])/2)+1:null;
 return {direct:true,category:'人民團體財務｜聯席會議出席門檻',title:'理監事聯席會議要兩邊各過半；不能只靠理事到齊',
  summary:(checked?'':'如果是一般協會，')+'理事和監事要分開、各自有過半數出席；理事全到也不能補監事人數。'+(required?'以應到'+exact[1]+'位監事計，至少'+floor+'位才過半；'+(Number(exact[2])<floor?'本次未達監事出席門檻，不能由這場聯席會議通過決算。':'這組數字達監事出席門檻，還須核對理事出席、召集及表決程序。'):one?'若依法應到3位、實到1位，監事須至少2位才過半，這場不能通過決算。':'請核對兩組應到與實到人數，再判斷能否成會。'),
  steps:[['分別核對兩邊出席和同意票','依會務輔導辦法第11條，理監事聯席會議應具理事及監事各過半數的出席，決議也分組算，各以出席者過半或較多數同意。一次只有一人到，不等於監事出缺；如有正式出缺，依章程及法規另行處理，不把另一組人數合併計。'],
  ['財務程序不能用不足額會議補過','依人民團體法第34條，年度決算先送監事會審核，依法提會員（代表）大會。若大會因故不能如期開，依財務處理辦法第11條，可由兩會或合法聯席會議先通過，但仍須大會追認後才正式報備。欠缺法定出席，應另依程序安排，不能先記成已通過。']],
  refs:[h,f,p],questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
// Compute an ordinary association's own director and supervisor thresholds
// before generic annual-accounts guidance. Keep context only for a clear correction.
function talliedAccounts(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>260)return null;
 const fresh=/^(?:換題|換一題|換個問題|新題|另問|另外一題)/.test(raw);
 const follow=!fresh&&prior?.mode==='association-accounts-boards'&&/^(?:更正|補充|那|剛才|如果)/.test(raw);
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:合作社|商業同業公會|工業同業公會|公會)(?=[，,、。；;]|而是)/g,'');
 if(/合作社|社務會|公會|工業會|工商團體|工會|農會|漁會|基金會|罷免|選舉|除名|不動產|財產處分|個資|補助|視訊|股東|公司/.test(t))return null;
 const association=/一般協會|社會團體|協會/.test(t);
 const joint=/(?:理監事(?:會)?聯席|理事會.{0,6}監事會.{0,6}聯席|一起開理監事聯席)/.test(t)&&!/(?:不是|並非|不開)聯席/.test(t);
 const separate=/分開開|分開(?:召集|開會)|各自(?:開|召集)|同日兩場|同一天兩場|不是聯席/.test(t)&&/理事會|監事會|理監/.test(t);
 const meeting=separate?'separate':joint?'joint':follow?prior.meeting:null;
 const finance=/決算|年度財報|去年(?:的)?(?:財報|會計報告)|上一年度.{0,5}(?:會計|財務)/.test(t);
 const intent=/成會|過半|能(?:不能|否)|可(?:不可以|否)|多少票|幾票|同意|委託|代理|表決|通過/.test(t);
 if(!intent||!meeting||(!follow&&(!association||!finance)))return null;
 const word={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 const n='([0-9]{1,3}|[零一二兩三四五六七八九十])', u='(?:人|位|名|席|個)?';
 const val=x=>/^\d+$/.test(x||'')?Number(x):word[x];
 const role=(name,old)=>{
  const all=[...t.matchAll(new RegExp(name+'(?:會)?(?:原有|共有|共|有|全體|應出席|應到)?'+n+u+'[，,：:]?(?:實到|實際出席|出席|到場|來了|只來|只到|來|到)'+n+u,'g'))];
  if(all.length>1)return null;
  if(all.length===1)return {total:val(all[0][1]),present:val(all[0][2])};
  if(!follow||!old)return null;
  const fix=t.match(new RegExp(name+'(?:會)?(?:改成|改為|更正|變成)?(?:實到|只到|只來|出席|來|到)'+n+u));
  if(fix)return {...old,present:val(fix[1])};
  return /同一場|跟前面一樣|跟剛才一樣|其他都|各多少票|各幾票|至少要幾票/.test(t)?old:null;
 };
 const d=role('理事',prior?.d),s=role('監事',prior?.s);
 if(!d||!s)return null;
 for(const a of [d,s])if(!Number.isInteger(a.total)||a.total<1||!Number.isInteger(a.present)||a.present<0||a.present>a.total)return null;
 const minimum=a=>Math.floor(a.total/2)+1, ok=a=>a.present>=minimum(a), passed=ok(d)&&ok(s), votes=a=>Math.floor(a.present/2)+1;
 const spoken=(a,label)=>label+'應到'+a.total+'人，至少'+minimum(a)+'人；實到'+a.present+'人，'+(ok(a)?'達門檻。':'不足。');
 const summary=meeting==='joint'?(passed?'理事與監事兩邊出席都過半，數字上可以成會；決算是否通過還需分組計票。':'至少一邊出席不足，這場聯席不成會，不能通過決算，也不能合併兩組人數。'):
 (ok(d)?'理事會出席達標；':'理事會出席不足；')+(ok(s)?'監事會出席達標。':'監事會出席不足。')+(!passed?'兩場不能合算，也不能寫成理監事均已通過。':'是否通過還需按各場的表決。');
 return {direct:true,guarded:true,category:'協會會務｜理事與監事分別成會',title:meeting==='joint'?'理監事聯席：出席與同意票都各自算':'同日分開開的理事會、監事會：各自成會',
 summary,steps:[['照已提供的人數分開算',spoken(d,'理事')+spoken(s,'監事')+(passed?'若依各組出席過半數計票，至少理事'+votes(d)+'票、監事'+votes(s)+'票同意；如依法適用較多數方式，另按該案程序。':'出席不足的一組不能先表決，再用另一邊或事後補票湊足。')],
 ['召集和通知',meeting==='joint'?'理事長及監事會召集人同意後召集，一般7日前通知各應出席人員；理事、監事須本人出席，不能用書面代理。':'由各自召集人召集，一般7日前分清各場時間、地點及議程通知各應出席人員；理事、監事須本人出席，不能用書面代理。'],
 ['年度決算另提會員大會','應依法經監事會審核後再提會員（代表）大會。若大會因故不能如期開，只有合法的兩會或聯席會議先通過，仍需大會事後追認，才正式報備；不把出席不足或監事看過當作通過。'],
 ['保留真實紀錄',meeting==='joint'?'一份聯席紀錄可分欄列兩組出席與表決；照實記是否成會。':'兩場會議分別記載出缺席、未成會及實際決議，不用一份未分場紀錄取代。']],
 refs:[h,law('人民團體會務輔導辦法','D0020094',12),f,p,law('人民團體法','D0050091',31)],questionState:{focus:'compound'},jointVoteContext:{mode:'association-accounts-boards',meeting,d,s}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,talliedAccounts};return;}
root.verifiedAssociationJointFinalAccounts=route;root.verifiedAssociationTalliedAccounts=talliedAccounts;
})(typeof window!=='undefined'?window:globalThis);
