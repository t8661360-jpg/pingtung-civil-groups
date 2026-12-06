(function(root){
'use strict';
const election='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093';
const coopLaw='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022';
const nonAssoc=/信用合作社|信合社|股東|管委會|公寓大廈|公會|農會|漁會|工會|村長|里長|公職|政黨/;
function elapsed(t){
 const word=t.match(/(?:結果.{0,6}(?:宣布|公布|公告|出來)|(?:宣布|公布|公告).{0,4}結果).{0,10}?(?:第|後|隔|已|到現在|過|滿)?([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)/)?.[1]??t.match(/(?:^|[,。;])第([0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:天|日)是從(?:宣布結果|結果宣布)(?:日)?算/)?.[1];
 if(!word)return null;
 if(/^\d+$/.test(word))return Number(word);
 const d='零一二三四五六七八九';const parts=word.split('十');
 if(parts.length===1)return d.indexOf(word);
 return (parts[0]?d.indexOf(parts[0]):1)*10+(parts[1]?d.indexOf(parts[1]):0);
}
function route(input,prior){
 const t=String(input||'').normalize('NFKC').replace(/\s+/g,'');
 const scoped=t.replace(/(?:不是|並非|非)(?:一般|普通)?(?:合作社|商業同業公會|公會)/g,'');
 if(!t||nonAssoc.test(scoped)||t.length>550)return null;
 const explicit=/(?:協會|社會團體|社團法人)/.test(scoped);
 const reset=/^(?:另問|換新題|換題|新題)/.test(scoped);
 const continuation=prior?.kind==='association-election-result'&&!reset&&/^(?:更正|我剛|那如果)/.test(scoped)&&/出席|到場|參加|異議/.test(scoped);
 if(!explicit&&!continuation)return null;
 const corrected=scoped.replace(/不是(?:對|問|要問).{0,14}(?:資格|提名|候選)[^,。;，；]{0,8}/g,'');
 const hasBallot=/選舉|改選|開票|選理事|選監事|投票過程/.test(corrected);
 const seeks=/異議|申訴|反映|寫給誰|書面去找誰|(?:程序|選務|開票|投票過程)(?:有問題|不對|違章)|(?:寫信|寫書面).{0,14}(?:過程不對|程序|違章)|(?:法|第)25條.{0,7}程序/.test(corrected);
 if(!continuation&&(!hasBallot||!seeks))return null;
 const coupled=/合作社/.test(scoped);
 const clauses=coupled?scoped.split(/(?:另一場|另有一場|普通合作社這邊|普通非信用合作社)/):[corrected];
 if(coupled&&clauses.length<2)return null;
 const a=clauses[0];
 if(/個資|聯絡地址|會費|決算|改章程|修章|財務|解散|當選名單哪裡看/.test(a))return null;
 const attendance=a.replace(/(?:當場|現場|當時)(?:沒有|沒|不曾|未)(?:提(?:出)?|反映|表示|說)/g,'');
 const absent=/(?:我|會員本人|社員本人)(?:本人|其實|當時|當天|真的|剛才說錯){0,3}(?:並未|沒有|沒|未)(?:出席|到場|到|參加|去)|是未出席/.test(attendance)&&!/不是(?:並未|沒有|沒|未)(?:出席|到場|參加|去)/.test(attendance);
 const present=!absent&&/我(?:當時|當天|那天)?(?:有到|有去|有出席|有參加|人有到|在場|在現場)|我是(?:有|實際)?出席|當天有到場|我人有到|我是.{0,9}出席(?:改選|選舉)的會員|我是.{0,9}會員[,.。;、]?當天有出席|協會會員有出席(?:改選|選舉)/.test(attendance);
 const known=absent?'absent':present?'present':continuation?prior.attendance:null;
 if(!known)return null;
 const day=elapsed(a)??(continuation?prior.day:null);
 const first=known==='absent'?'你當時沒有出席，不能直接套用第25條給出席會員或會員代表的書面異議程序。保留資料，若要走其他途徑應就實際情形請原主管機關或法律專業確認。':day!==null&&day>15?'如果第 '+day+' 天是依實際日期算出的日數，通常已超過結果宣布日起 15 日的書面異議期；請立即核對宣布日期與末日是否依法順延。若曾當場提出就保留證明，勿認定其他救濟一律失效。':(day!==null?'結果宣布後第 '+day+' 天，依所述仍在通常的 15 日內。':'')+'可以在結果宣布日起 15 日內，以書面向辦理選舉的協會提出，不是送縣府。現場發現時也可當場向主席或主持人提出。';
 const steps=[['協會這一場',first],['收件後與仍有爭議','協會收到依第25條提出的異議書後 15 日內查明，並書面回覆。異議人仍有爭議可向法院起訴。紙本選票由主席與監票員驗簽包封，交協會保管。'+(/改.{0,4}(?:當選|名單)|更改結果/.test(a)?'沒有收到回覆也不能自行改寫當選名單或宣告選舉無效；留存異議書、收件與結果資料，循適用程序處理。':'')]];
 if(coupled)steps.push(['普通合作社另場','出席的選舉人或被選舉人，在會議主席宣布結果時當場提出；未出席者在會議後 3 日內書面向主管機關提出，郵寄以郵戳為準。不可把協會的 15 日搬用到這一場。']);
 return {direct:true,guarded:true,title:'先確認哪一場選舉及出席身分，再算書面異議期限',category:'一般協會｜選舉或罷免異議',
 summary:first,steps,refs:[{title:'人民團體選舉罷免辦法第25、26條',source:election},...(coupled?[{title:'合作社選舉罷免辦法第37條',source:coopLaw}]:[])],
 context:{kind:'association-election-result',day,attendance:known},questionState:{focus:'compound'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedAssociationElectionResultObjection=route;
})(typeof window!=='undefined'?window:globalThis);
