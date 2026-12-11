(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const laws={coop:law('合作社法','D0050112',55),filed:law('人民團體法','D0050091',27),legal:law('民法','B0000001',57)};
const labels={coop:'一般合作社',filed:'僅立案的協會',legal:'已辦法人登記的協會'};
const rules={coop:'全體社員至少四分之三有效出席，出席社員至少三分之二同意。',filed:'全體有效會員過半出席，出席會員至少三分之二同意。',legal:'至少全體會員三分之二同意，不是只算出席會員的三分之二。'};
const menu={'確認解散團體:coop':'一般合作社','確認解散團體:filed':'協會只有立案，未辦法人登記','確認解散團體:legal':'協會已辦法院法人登記'};
const reset=/^(?:(?:換|另)(?:個|一)?(?:題|問題)|另外(?:問|一件)|再問別的)/;
const follow=/^(?:那|如果|更正|我更正|接著更正|同一案更正|承接前題更正|補充|剛才|剛剛|其實)/;
const negDiss=/不是(?:要|問|準備|討論)?解散|(?:尚未|還沒)要解散|只(?:問|是).{0,6}(?:退會|退社|停業)/;
const excluded=/信合社|信用合作社|公會|工業會|工會|農會|漁會|聯合社|保險合作社|財團法人|公司|宗親會.{0,4}祭祀/;
const trimTargets=t=>t.replace(/(?:不是|並非)(?:要問)?(?:一般|普通)?(?:信用合作社|信合社|合作社|協會|社會團體)(?=$|[，,、。；;!?？！])/g,'');
function number(t,rs){
 for(const r of rs){const m=t.match(r);if(m)return Number(m[1]);}
 return null;
}
function counts(t){
 let yes=number(t,[/(?:只改票數|改成|改為|更正)[^,;。!?]{0,12}?(\d+)(?:票)(?:贊成|同意)/,/(\d+)個(?:贊成|同意)/,/(?:同意|贊成)(?:票|的)?(?:有|是|只有|共|為|僅)?(\d+)人?/,/(\d+)(?:張同意票|(?:(?:票|人|名|位|個)(?:說|都|均|投票|投了|投)?)?(?:同意|贊成))/]);
 const present=number(t,[/(\d+)(?:人|位|名)?(?:合法|有效|親自)(?:出席|到場)(?=[,;、。!?]|$)/,/(?:實際出席|有效出席|出席|到場|到會|實到|來了|來)(?:人數)?(?:仍然|仍是|仍為|還是|有|是|共|只有|為|僅)?(\d+)人?/,/(?:^|[,、;。]|(?:會員|社員|人)中)(?:只有|共|已|實到)?(\d+)(?:人|名|位)?(?:有來|到場|出席|到會)(?![\d人數票])/,/(?:^|[,、;。])到(\d+)(?:人|名|位)?(?=$|[,、;。?!])/]);
 const total=number(t,[/(?:^|[,;、。!?]|(?:普通|一般)?協會)(?:有權|有效|合格|全體)?(?:會員|社員)(?:共|有|總計)?(\d+)(?:人|位|名)?(?=[,;、。!?]|$)/,/(\d+)(?:人|位|名|個)?(?:合法|合格|有效|有表決權的?|正式)?(?:會員|社員)(?=[,;、。!?]|$)/,/(?:總共|一共|原有|共有|全體|一共有)(?:\s*(?:有效)?(?:會員|社員))?(?:共|有|為)?(\d+)人?/,/(\d+)(?:個|名|位)?(?:有效)?(?:會員|社員)(?!出席|到場|同意|贊成)/,/(\d+)(?:人|名|位)(?:[，,、])?(?:來了|實到|來|出席)(?=\d)/,/(?:協會|合作社|^|[,、;。])(\d+)人(?=[,、;。](?:\d+(?:名|人|位)?(?:到場|出席|到會)|出席|到場|到會|來了|實到))/]);
 // In a tally-only correction, a bare count after the attendance can be the affirmative tally.
 // Do not assume a bare count is affirmative if the sentence names ballots issued, invalid, or opposing.
 if(yes===null&&present!==null&&/^(?:那|如果|更正|我更正|補充|剛才|剛剛|其實)/.test(t)&&!/發票|領票|無效|反對|棄權|票數不詳|不知道|不是同意|未同意/.test(t)){
  yes=number(t,[/\d+(?:人|名|位)(?:到場|出席|到會)[,、;]?(?:只有|改成|共|有)?(\d+)票(?=$|[，,。;、?！?!])/]);
 }
 const mentionsUnclearVote=yes===null&&/\d+票|票數(?:不詳|未定)|忘了.{0,5}票|贊成.{0,5}不確定/.test(t);
 return {total,present,yes,mentionsUnclearVote};
}

function cooperativeRateQuestion(t, prior, carry, explicit){
 if(!/合作社|社員/.test(t)&&!(carry&&prior?.kind==='coop'))return null;
 if(/協會|社會團體|社團法人|公會/.test(t)||(!explicit&&!carry))return null;
 if(/不是(?:要|問|討論)?解散|並非(?:要|問)?解散/.test(t))return null;
 const digits='一二三四五六七八九十';
 const rate='(?:\\d{1,3}(?:\\.\\d+)?%|[一二三四五六七八九十\\d]成(?:[一二三四五六七八九\\d])?|四分之三|三分之二|五分之四|一半)';
 const parse=s=>{
  if(s==='一半')return 0.5;
  if(s==='四分之三')return 3/4;
  if(s==='三分之二')return 2/3;
  if(s==='五分之四')return 4/5;
  if(s.endsWith('%'))return Number(s.slice(0,-1))/100;
  const unit=c=>digits.includes(c)?digits.indexOf(c)+1:Number(c);
  const [a,b]=s.split('成');
  return (unit(a)+(b?unit(b)/10:0))/10;
 };
 // Work clause by clause so "70% 出席、60% 同意" is not misread as
 // "出席 60%". Capture the basis for consent separately from its size.
 const clauses=t.split(/[,、;。?!]/);
 const wordA='(?:有效出席|出席(?:率)?|到場|到會|來了|只來|實到|有來|到了|到的社員|社員來)';
 const wordY='(?:贊成(?:率)?|同意(?:率)?|投同意票|投贊成票|通過的人)';
 const middle='(?:的比例|的人|人數|只有|只剩|差不多|約|大概|剛好|達到|是|有|占|佔|為|共|才|只)*';
 const find=(c,w)=>c.match(new RegExp(w+middle+'('+rate+')'))?.[1]||c.match(new RegExp('('+rate+')'+middle+w))?.[1];
 let shownA=null,shownY=null,base=null,approx=false,seenA=false,seenY=false;
 for(const raw of clauses){
  const c=raw.replace(/^[^\d一二三四五六七八九十]{0,7}不是[^，,]*的說法/,'');
  const a=find(c,wordA), y=find(c,wordY);
  if(!a&&!y)continue;
  if(/(?:是不是要|是否要|是否須|應不應|規定要|法定要|需要|須有|至少要|門檻是|要達到)/.test(c)&&!/實際|只有|這次有|我們有|已經有/.test(c))continue;
  if(/(?:不是|並非|不算)\s*(?:\d|[一二三四五六七八九十])/.test(c)&&!/改成|實際|正確|應是/.test(c))continue;
  if(a&&(!y||(!/出席(?:社員|者|的人)(?:中|當中|裡|裡面)/.test(c)&&a!==y))){
   shownA=a;seenA=true;
  }
  if(y){
   shownY=y;seenY=true;
   if(/(?:全體|全社|所有|總)[^,。;]{0,6}(?:社員|人數|人)(?:中|當中|裡|裡面|的)?|(?:占|佔)(?:全體|全部)/.test(c))base='total';
   else if(/(?:出席|到場|有來)(?:社員|者|的人|的社員)(?:中|當中|裡面|裡|之中)?|按(?:出席|到場)/.test(c))base='attendees';
   else base=null;
  }
  if(/大概|大約|約莫|差不多|四捨五入|約/.test(c))approx=true;
 }
 if(!seenA&&!seenY)return null;
 const p=carry&&prior?.rateVotes?prior.rateVotes:{};
 const A=shownA??p.shownA??null,Y=shownY??p.shownY??null;
 const B=seenY?base:p.base??null;
 const va=counts(t);
 const roll=va.total??(carry?prior.total:null);
 const present=seenA?null:(va.present??(carry?prior.present:null));
 const affirmative=seenY?null:(va.yes??(carry?prior.yes:null));
 const presentRate=A?parse(A):(Number.isSafeInteger(roll)&&roll>0&&Number.isSafeInteger(present)?present/roll:null);
 const yesRate=Y?parse(Y):null;
 const actualYes=B==='attendees'?yesRate:B==='total'&&presentRate>0&&yesRate!==null?yesRate/presentRate:!Y&&Number.isSafeInteger(present)&&present>0&&Number.isSafeInteger(affirmative)?affirmative/present:null;
 const invalid=[presentRate,yesRate,actualYes].some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>1+1e-12))||(seenY&&B==='total'&&presentRate===0&&yesRate>0);
 const lowA=presentRate!==null&&presentRate<3/4-1e-12;
 const lowY=actualYes!==null&&actualYes<2/3-1e-12;
 const approximate=approx||!!p.approx;
 const eqTol=1e-12;
 const yesEnough=actualYes!==null&&actualYes>=2/3-eqTol;
 const enough=presentRate!==null&&!lowA&&yesEnough;
 const pct=n=>Number((n*100).toFixed(4))+'%';
 const refs=[laws.coop],steps=[['適用門檻',rules.coop]];
 if(presentRate!==null&&!invalid)steps.push(['先對出席比例',pct(presentRate)+' '+(lowA?'低於':'達到')+'全體社員 75% 的門檻。']);
 if(actualYes!==null&&!invalid)steps.push(['再對同意比例',(B==='total'?'將全體社員同意比例換算為出席者的比例，約為 '+pct(actualYes)+'。':'按有效出席的人算，同意比例為 '+pct(actualYes)+'。')+(lowY?'未達三分之二。':'達到三分之二。')]);
 if(Y&&!B)steps.push(['同意的成數要說明分母','「'+Y+'同意」請再說明是算有出席的人，還是算全體社員。不能把兩個分母混成同一個。']);
 if(!invalid&&!enough&&!lowA&&!lowY&&!Y&&!Number.isSafeInteger(affirmative))steps.push(['還缺有效同意票數','請補實際同意票與有效出席的人數，或按有效出席者計算的同意比例。']);
 if(/決算|年度(?:財報|報表)|去年的帳/.test(t)||(carry&&prior?.rateVotes?.annual)){
  refs.push(law('合作社法','D0050112',36));steps.push(['去年的年度決算另辦','解散表決是否通過，不會免掉原本的年度報表程序。年度書類原則上先在社員大會開會至少 10 日前送監事會審核，再提報社員大會；社員大會承認後一個月內書面報主管機關備查。本次解散表決不算年度決算已獲承認。']);
 }
 const verdict=invalid?'出席和同意的比例對不起來，先核對實際票數。':approximate?'你給的是約數，先以全體社員、有效出席及實際同意票數核對，不把估計當成已通過。':lowA||lowY?'不能用這組數字通過合作社解散案。'+(lowA?'出席比例已經不足。':'同意比例不足。'):enough?'按你提供的比例，達到合作社解散的出席及同意門檻；仍要用實際人數、有效委託及召集程序核對。':'目前不能確認解散案通過。先算有效出席及同意票的正確分母。';
 return {direct:true,guarded:true,category:'一般合作社｜解散票數',title:'合作社解散：先對出席比例，再對同意票',summary:verdict,steps,refs,actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'},dissolutionTallyContext:{kind:'coop',total:roll??null,present:present??null,yes:affirmative??null,rateVotes:{shownA:A,shownY:Y,base:B,annual:refs.length>1,approx:approximate}}};
}


function route(input,prior){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const picked=/[;；]確認解散團體:(coop|filed|legal)$/.exec(raw);
 const t=trimTargets(picked?raw.slice(0,picked.index):raw);
 if(!t||t.length>430||excluded.test(t)||negDiss.test(t)||/分攤|財產怎麼分|清算完|賸餘財產|被命令|命令解散|選清算人|合併/.test(t))return null;
 const explicit=/解散|散了|要散|散會以外的停辦|(?:把|將)(?:整個)?(?:這個)?(?:協會|社團)(?:收掉|關掉)/.test(t);
 const carry=!!(prior&&!reset.test(t)&&follow.test(t)&&/(?:協會|合作社|這樣|票|出席|來了|同意|贊成|不是|法人登記)/.test(t));
 if(!explicit&&!carry&&!picked)return null;
 const rateResult=cooperativeRateQuestion(t,prior,carry,explicit||picked?.[1]==='coop');
 if(rateResult)return rateResult;
 const read=counts(t);
 const hasEvidence=[read.total,read.present,read.yes].some(x=>x!==null)||/只有過半|只過半|剛過半|不到四分之三|就一半|剛好一半/.test(t);
 if(!hasEvidence&&!carry&&!picked)return null;
 if(/甲.{3,175}乙/.test(t))return null; // Independent bodies must not lend numbers or status to one another.
 const coop=/合作社/.test(t),assoc=/協會|社會團體|社團法人/.test(t);
 if(coop&&assoc)return null;
 const statusText=t.replace(/(?:想|打算|可不可以|能不能)(?:改口|改說|當成|算成|報成)[^,、;。?!]*/g,'')
  .replace(/(?:不是|不只|不僅|並非)(?:只有|僅有|只辦|只在|只經|只|僅)(?:先)?(?:去|向|到|在)?(?:縣府|主管機關)(?:核准|辦理)?立案/g,'')
  .replace(/(?:不是|不只|不僅|並非)(?:只有|僅有|只辦|只在|只經|只|僅)(?:在?(?:縣府|主管機關))?立案/g,'')
  .replace(/(?:不確定|不知道|忘了|還在查|不清楚|想確認|有沒有|是不是|是否|有無)(?:有沒有|是不是|是否|有無)?[^,、;。?!]{0,14}(?:法人登記|法院登記|社團法人)/g,'')
  .replace(/(?:不是|並非)(?:已辦|已完成|有辦|有|在)?(?:法院登記的)?(?:社團法人(?:協會)?|法人登記)(?=$|[,、;。?!])/g,'未辦法人登記');
 const filed=/(?:只有|僅有|只辦|只在|只經|只|僅).{0,10}立案|(?:還沒|沒辦|未辦|沒有|未完成|沒做|尚未|沒有辦|沒).{0,5}(?:法院(?:的)?)?(?:社團)?法人登記|法人登記(?:還沒|未辦|沒有|尚未)/.test(statusText);
 const affirmedStatus=statusText.replace(/(?:不是|並非|沒有|沒辦|尚未|未辦|還沒|不曾|未曾|沒)(?:已(?:經)?|已辦|完成|辦理|辦|有|去|向|到|在){0,4}(?:法院|地院)?(?:的)?(?:社團)?法人登記/g,'').replace(/(?:不是|並非|沒有|尚未|還沒|未)(?:在|向|到|去)?(?:法院|地院)(?:完成|辦理)?登記(?:成|為|的)?(?:公益性)?(?:社團)?法人?/g,'');
 const spelledCourt=/(?:已經?|已完成|已辦妥|確已)(?:在|向)?(?:法院|地院)登記(?:的|之|為|成)?(?:公益性)?社團法人|(?:法院|地院)(?:已(?:經)?|已完成|正式|已經正式)登記(?:的|之|為|成)?(?:公益性)?社團法人|(?:已(?:經)?|已經正式|正式)(?:在|向)(?:法院|地院)登記(?:成|為)(?:公益性|社團)?法人|(?:法院|地院)(?:的)?(?:社團)?法人登記(?:已完成|已經完成|完成了)/.test(affirmedStatus);
 const legal=spelledCourt||/(?:已辦|辦了|已完成|有辦|已經|有法院|法院完成).{0,5}(?:社團)?法人登記|(?:已向|向|經)?法院(?:已|完成|辦了|辦過|完成了)?登記(?:的社團法人(?:協會)?|的協會|為社團法人|成法人|過)|是社團法人|法人登記(?:有|已辦|已完成)(?=$|[,、;。?!])/.test(affirmedStatus);
 const conflicting=legal&&filed;
 const newKind=picked?.[1]||(coop?'coop':conflicting?'assoc':filed?'filed':legal?'legal':assoc?'assoc':null);
 const changed=!!(carry&&newKind&&(newKind==='coop')!==(prior.kind==='coop')&&prior.kind);
 const p=carry&&(!changed||/同樣|一樣的.{0,5}人數/.test(t))?prior:{};
 const kind=(newKind==='assoc'&&!conflicting&&['filed','legal'].includes(p.kind)?p.kind:newKind)||p.kind||null, total=read.total??p.total??null, present=read.present??p.present??null, yes=read.yes??(read.mentionsUnclearVote?null:p.yes??null);
 const publicBenefit=kind==='legal'&&(/公益(?:性|目的)|社會慈善/.test(t)||p.publicBenefit===true);
 const state={kind,total,present,yes,...(publicBenefit?{publicBenefit:true}:{})};
 const missing=kind==='assoc'?['filed','legal']:['coop','filed','legal'];
 if(kind==='assoc'&&Number.isSafeInteger(total)&&Number.isSafeInteger(present)&&Number.isSafeInteger(yes)&&total>0&&present>=0&&present<=total&&yes>=0&&yes<=present&&(present<=total/2||yes<Math.ceil(present*2/3))&&yes<Math.ceil(total*2/3)){
  return {direct:true,category:'協會｜解散票數',title:'這組票無論是否辦法人登記都不夠',summary:'不能。依你給的有效人數，兩種登記狀態都未達解散門檻。',steps:[
   ['只有立案','全體 '+total+' 人，至少要 '+(Math.floor(total/2)+1)+' 人有效出席；出席 '+present+' 人，至少要 '+Math.ceil(present*2/3)+' 票同意。'],
   ['已辦法人登記','以全體 '+total+' 名會員算，至少要 '+Math.ceil(total*2/3)+' 票同意，而不是以出席人數算。'],
   ['不要用這個結果送解散','請核會籍、有效出席與同意票；依實際登記狀態及合法程序重新辦理。']
  ],refs:[laws.filed,laws.legal],questionState:{focus:'compound'},dissolutionTallyContext:state};
 }

 if(!laws[kind])return {direct:true,category:'解散｜先核對團體類型',title:'解散票數先分團體類型與法人登記',summary:'不同團體的算法分母不同。'+missing.map(k=>labels[k]+'：'+rules[k]).join(''),steps:[],refs:missing.map(k=>laws[k]),choiceHeading:'您指哪一種團體？',choices:missing.map(k=>({label:menu['確認解散團體:'+k],question:(picked?t:raw)+'；確認解散團體:'+k})),questionState:{focus:'compound'},dissolutionTallyContext:state};
 const category=labels[kind]+'｜解散票數';
 const ratioBelow=/只過半|剛過半|只有過半|不到四分之三/.test(t);
 const by=kind==='legal'?total:present;
 const needPresent=total===null||kind==='legal'?null:kind==='coop'?Math.ceil(total*3/4):Math.floor(total/2)+1;
 const needYes=by===null?null:Math.ceil(by*2/3);
 const invalid=[total,present,yes].some(x=>x!==null&&(!Number.isSafeInteger(x)||x<0))||total===0||(present!==null&&total!==null&&present>total)||(yes!==null&&present!==null&&yes>present);
 const lowPresent=present!==null&&needPresent!==null&&present<needPresent;
 const lowYes=yes!==null&&needYes!==null&&yes<needYes;
 const complete=!invalid&&total!==null&&(kind==='legal'||present!==null)&&yes!==null;
 const positiveEstate=publicBenefit&&/清算|分配|賸餘|剩餘|分給/.test(t);
 const alreadyClosed=kind!=='coop'&&/(?:已經?|正式|昨天|今日|今天|前天)閉會/.test(t)&&!/尚未閉會|還沒閉會|不是閉會|只是休會/.test(t);
 const keepAccount=/關戶|關帳戶|銷戶|把帳戶關|把戶頭關|(?:把)?(?:銀行)?戶頭(?:先)?收掉|把(?:銀行)?帳戶註銷/.test(t);
 const directly=invalid?'先核對數字：出席不能大於全體人數，同意票也不能多於有效出席。':lowPresent||lowYes?'不能用這組票數作成解散決議。'+(keepAccount?'也不要先關戶。':''):complete?'就這組數字而言，達到這一類團體的解散票數門檻；仍須核對召集、會籍、出席及委託是否合法。':'目前還不能判定已達解散門檻。'+(ratioBelow&&kind==='coop'?'只有一般議案的過半門檻，不等於解散所需的四分之三出席與三分之二同意。':'');
 const steps=[['適用門檻',rules[kind]],
  ...(needPresent!==null?[['核對出席','全體 '+total+' 人，至少要 '+needPresent+' 人有效出席'+(present!==null?'；你提供的是 '+present+' 人。':'。')]]:[]),
  ...(needYes!==null?[['核對同意票',(kind==='legal'?'按全體會員 ':'按這次有效出席 ')+by+' 人算，至少 '+needYes+' 票同意'+(yes!==null?'；你提供的是 '+yes+' 票。':'。')]]:[]),
  ...(!complete&&!invalid&&!lowPresent&&!lowYes?[['只需要還缺的數字','請補：'+[[total,'全體有效人數'],...(kind==='legal'?[]:[[present,'有效出席人數（說明是否已含有效代理）']]),[yes,'實際同意票數']].filter(([v])=>v===null).map(x=>x[1]).join('、')+'。']]:[]),
  ...(changed?[['團體類型已更正','不沿用前一類團體的門檻。若是不同一場會議，請用實際這一場的正確人數。']]:[]),
  ...(kind==='coop'&&complete&&!lowPresent&&!lowYes&&/盤點|登記|送縣府/.test(t)?[['有效通過後，解散登記與盤點是不同工作','依合作社法第57條，決議解散後的一個月內向主管機關聲請解散登記並附會議紀錄；依第60、63條，清算人就任後即造資產負債表與財產目錄。可先備清冊資料，不用等清算終結才送解散登記。']]:[]),
  ...(keepAccount?[['先保留帳戶與帳簿','就算決議符合門檻，仍要由有權處理清算者先核帳、處理債務與有條件的款項，再依程序結帳。不能先關戶、轉走錢或分財產。']]:[]),
  ...(positiveEstate?[['公益法人賸餘不能分給會員個人','先依法清算及清償債務，再依法令、章程或總會決議處理；公益法人賸餘不得歸屬自然人或營利團體，不能逾越此限制。']]:[]),
  ...(alreadyClosed?[['會議紀錄另有期限','會員（會員代表）大會從實際閉會後30日內報主管機關備查。紀錄應據實記載表決及決議，未通過不能當已解散報送。']]:[]),
  ['先把票數與後續手續分開','計算時不要加進無效委託，也不因缺席者在群組留言就計票。沒達門檻不要據這次結果送解散或分配財產。']];
 return {direct:true,category,title:invalid?'先核對彼此矛盾的數字':lowPresent||lowYes?'這次解散票數不夠':'先算有效出席與同意票',summary:directly,steps,refs:[laws[kind],...(positiveEstate?[law('民法','B0000001',44)]:[]),...(alreadyClosed?[law('人民團體會務輔導辦法','D0020094',12)]:[]),...(kind==='coop'&&complete&&!lowPresent&&!lowYes&&/盤點|登記|送縣府/.test(t)?[law('合作社法','D0050112',57),law('合作社法','D0050112',63)]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'},dissolutionTallyContext:state};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedDissolutionNumericTally=route;
})(typeof window!=='undefined'?window:globalThis);
