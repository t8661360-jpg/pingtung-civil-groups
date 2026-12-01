(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const laws={coop:law('合作社法','D0050112',55),filed:law('人民團體法','D0050091',27),legal:law('民法','B0000001',57)};
const labels={coop:'一般合作社',filed:'僅立案的協會',legal:'已辦法人登記的協會'};
const rules={coop:'全體社員至少四分之三有效出席，出席社員至少三分之二同意。',filed:'全體有效會員過半出席，出席會員至少三分之二同意。',legal:'至少全體會員三分之二同意，不是只算出席會員的三分之二。'};
const menu={'確認解散團體:coop':'一般合作社','確認解散團體:filed':'協會只有立案，未辦法人登記','確認解散團體:legal':'協會已辦法院法人登記'};
const reset=/^(?:(?:換|另)(?:個|一)?(?:題|問題)|另外(?:問|一件)|再問別的)/;
const follow=/^(?:那|如果|更正|我更正|補充|剛才|剛剛|其實)/;
const negDiss=/不是(?:要|問|準備|討論)?解散|(?:尚未|還沒)要解散|只(?:問|是).{0,6}(?:退會|退社|停業)/;
const excluded=/信合社|信用合作社|公會|工業會|工會|農會|漁會|聯合社|保險合作社|財團法人|公司|宗親會.{0,4}祭祀/;
const trimTargets=t=>t.replace(/(?:不是|並非)(?:要問)?(?:一般|普通)?(?:信用合作社|信合社|合作社|協會|社會團體)(?=$|[，,、。；;!?？！])/g,'');
function number(t,rs){
 for(const r of rs){const m=t.match(r);if(m)return Number(m[1]);}
 return null;
}
function counts(t){
 let yes=number(t,[/(?:同意|贊成)(?:票|的)?(?:有|是|只有|共|為|僅)?(\d+)人?/,/(\d+)(?:張同意票|(?:(?:票|人|名|位|個)(?:說|都|均|投票|投了|投)?)?(?:同意|贊成))/]);
 const present=number(t,[/(?:實際出席|有效出席|出席|到場|到會|實到|來了|來)(?:人數)?(?:仍然|仍是|仍為|還是|有|是|共|只有|為|僅)?(\d+)人?/,/(?:^|[,、;。])(?:只有|共|已|實到)?(\d+)(?:人|名|位)?(?:有來|到場|出席|到會)(?![\d人數票])/,/(?:^|[,、;。])到(\d+)(?:人|名|位)?(?=$|[,、;。?!])/]);
 const total=number(t,[/(?:總共|一共|原有|共有|全體|一共有)(?:\s*(?:有效)?(?:會員|社員))?(?:共|有|為)?(\d+)人?/,/(\d+)(?:個|名|位)?(?:有效)?(?:會員|社員)(?!出席|到場|同意|贊成)/,/(\d+)(?:人|名|位)(?:[，,、])?(?:來了|實到|來|出席)(?=\d)/,/(?:協會|合作社|^|[,、;。])(\d+)人(?=[,、;。](?:\d+(?:名|人|位)?(?:到場|出席|到會)|出席|到場|到會|來了|實到))/]);
 // In a tally-only correction, a bare count after the attendance can be the affirmative tally.
 // Do not assume a bare count is affirmative if the sentence names ballots issued, invalid, or opposing.
 if(yes===null&&present!==null&&/^(?:那|如果|更正|我更正|補充|剛才|剛剛|其實)/.test(t)&&!/發票|領票|無效|反對|棄權|票數不詳|不知道|不是同意|未同意/.test(t)){
  yes=number(t,[/\d+(?:人|名|位)(?:到場|出席|到會)[,、;]?(?:只有|改成|共|有)?(\d+)票(?=$|[，,。;、?！?!])/]);
 }
 const mentionsUnclearVote=yes===null&&/\d+票|票數(?:不詳|未定)|忘了.{0,5}票|贊成.{0,5}不確定/.test(t);
 return {total,present,yes,mentionsUnclearVote};
}
function route(input,prior){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const picked=/[;；]確認解散團體:(coop|filed|legal)$/.exec(raw);
 const t=trimTargets(picked?raw.slice(0,picked.index):raw);
 if(!t||t.length>430||excluded.test(t)||negDiss.test(t)||/分攤|財產怎麼分|清算完|賸餘財產|被命令|命令解散|選清算人|合併/.test(t))return null;
 const explicit=/解散|散了|要散|散會以外的停辦/.test(t);
 const carry=!!(prior&&!reset.test(t)&&follow.test(t)&&/(?:協會|合作社|這樣|票|出席|來了|同意|贊成|不是|法人登記)/.test(t));
 if(!explicit&&!carry&&!picked)return null;
 const read=counts(t);
 const hasEvidence=[read.total,read.present,read.yes].some(x=>x!==null)||/只有過半|只過半|剛過半|不到四分之三|就一半|剛好一半/.test(t);
 if(!hasEvidence&&!carry&&!picked)return null;
 const coop=/合作社/.test(t),assoc=/協會|社會團體|社團法人/.test(t);
 if(coop&&assoc)return null;
 const statusText=t.replace(/(?:想|打算|可不可以|能不能)(?:改口|改說|當成|算成|報成)[^,、;。?!]*/g,'');
 const filed=/(?:只有|僅有|只辦|只在|只經|只|僅).{0,10}立案|(?:還沒|沒辦|未辦|沒有|未完成|沒做|尚未|沒有辦|沒).{0,5}(?:法院|社團)?法人登記|法人登記(?:還沒|未辦|沒有|尚未)/.test(statusText);
 const legal=/(?:已辦|辦了|已完成|有辦|已經|有法院|法院完成).{0,5}(?:社團)?法人登記|是社團法人|法人登記(?:有|已辦|已完成)(?=$|[,、;。?!])/.test(statusText)&&!filed;
 const newKind=picked?.[1]||(coop?'coop':filed?'filed':legal?'legal':assoc?'assoc':null);
 const changed=!!(carry&&newKind&&(newKind==='coop')!==(prior.kind==='coop')&&prior.kind);
 const p=carry&&(!changed||/同樣|一樣的.{0,5}人數/.test(t))?prior:{};
 const kind=(newKind==='assoc'&&['filed','legal'].includes(p.kind)?p.kind:newKind)||p.kind||null, total=read.total??p.total??null, present=read.present??p.present??null, yes=read.yes??(read.mentionsUnclearVote?null:p.yes??null);
 const state={kind,total,present,yes};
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
 const complete=!invalid&&total!==null&&present!==null&&yes!==null;
 const keepAccount=/關戶|關帳戶|銷戶|把帳戶關|把戶頭關/.test(t);
 const directly=invalid?'先核對數字：出席不能大於全體人數，同意票也不能多於有效出席。':lowPresent||lowYes?'不能用這組票數作成解散決議。'+(keepAccount?'也不要先關戶。':''):complete?'就這組數字而言，達到這一類團體的解散票數門檻；仍須核對召集、會籍、出席及委託是否合法。':'目前還不能判定已達解散門檻。'+(ratioBelow&&kind==='coop'?'只有一般議案的過半門檻，不等於解散所需的四分之三出席與三分之二同意。':'');
 const steps=[['適用門檻',rules[kind]],
  ...(needPresent!==null?[['核對出席','全體 '+total+' 人，至少要 '+needPresent+' 人有效出席'+(present!==null?'；你提供的是 '+present+' 人。':'。')]]:[]),
  ...(needYes!==null?[['核對同意票',(kind==='legal'?'按全體會員 ':'按這次有效出席 ')+by+' 人算，至少 '+needYes+' 票同意'+(yes!==null?'；你提供的是 '+yes+' 票。':'。')]]:[]),
  ...(!complete&&!invalid&&!lowPresent&&!lowYes?[['只需要還缺的數字','請補：'+[[total,'全體有效人數'],[present,'有效出席人數（說明是否已含有效代理）'],[yes,'實際同意票數']].filter(([v])=>v===null).map(x=>x[1]).join('、')+'。']]:[]),
  ...(changed?[['團體類型已更正','不沿用前一類團體的門檻。若是不同一場會議，請用實際這一場的正確人數。']]:[]),
  ...(kind==='coop'&&complete&&!lowPresent&&!lowYes&&/盤點|登記|送縣府/.test(t)?[['有效通過後，解散登記與盤點是不同工作','依合作社法第57條，決議解散後的一個月內向主管機關聲請解散登記並附會議紀錄；依第60、63條，清算人就任後即造資產負債表與財產目錄。可先備清冊資料，不用等清算終結才送解散登記。']]:[]),
  ...(keepAccount?[['先保留帳戶與帳簿','就算決議符合門檻，仍要由有權處理清算者先核帳、處理債務與有條件的款項，再依程序結帳。不能先關戶、轉走錢或分財產。']]:[]),
  ['先把票數與後續手續分開','計算時不要加進無效委託，也不因缺席者在群組留言就計票。沒達門檻不要據這次結果送解散或分配財產。']];
 return {direct:true,category,title:invalid?'先核對彼此矛盾的數字':lowPresent||lowYes?'這次解散票數不夠':'先算有效出席與同意票',summary:directly,steps,refs:[laws[kind],...(kind==='coop'&&complete&&!lowPresent&&!lowYes&&/盤點|登記|送縣府/.test(t)?[law('合作社法','D0050112',57),law('合作社法','D0050112',63)]:[])],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'},dissolutionTallyContext:state};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedDissolutionNumericTally=route;
})(typeof window!=='undefined'?window:globalThis);
