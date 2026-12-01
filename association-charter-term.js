(function(root){
'use strict';
const law=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
const refs=[
 {title:'內政部：任期中修章與改選大會先修章的適用屆次',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256755'},
 law('人民團體法第20條：任期上限','D0050091',20),
 law('人民團體法第27條：修章表決','D0050091',27),
 law('人民團體法第54條：章程及名冊異動報核備','D0050091',54),
 law('人民團體選舉罷免辦法第28條：新一屆任期起算','D0050093',28),
 law('人民團體會務輔導辦法第12條：大會會議紀錄','D0020094',12)
];
const labels={mid:'原任期中途修章，這次不改選',before:'同次改選大會先修章，再投票',after:'新任已選出，才要修章'};
const fresh=/^(?:換一個問題|換個問題|換一題|換題|新題|另案)[，,。:：；;]*/;
const picked=/^櫃檯確認任期修章時點:(mid|before|after)$/;
function route(question,prior){
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(fresh.test(raw))prior=null;
 const t=raw.replace(fresh,'').replace(/(?:不是|不問|並非)(?:一般)?(?:消費合作社|合作社|工業同業公會|商業同業公會|公會)/g,'');
 if(!t||t.length>350||/合作社|公會|工會|財團法人|基金會|家長會|管委會|農會|漁會|公司董事|國際性社會團體/.test(t))return null;
 const choice=t.match(picked)?.[1];
 if(choice&&!prior)return null;
 const follow=!!prior&&/^(?:補充|更正|如果|改一下|那|所以|也|其實)/.test(t)&&/修章|章程|任期|改選|已經選|法院|法人/.test(t);
 const charter=/修章|(?:改|修|變更|調整).{0,5}章程|章程.{0,16}(?:改|修正|延長|從)/.test(t);
 const term=/任期|任職|多做一年|多當一年/.test(t)||/(?:三|3)年/.test(t)&&/(?:四|4)年/.test(t);
 const application=/現任|原屆|現在這屆|這次任期|本屆|現屆|同一屆|下屆|這一屆|中途|改選|現在的理事|舊任|新選|屆次|已投|已選出/.test(t);
 const org=/協會|社會團體|社團法人|人民團體/.test(t)||!!prior;
 if(!(choice||follow||charter&&term&&application&&(org||/(?:現任|本屆|中途).{0,18}(?:理監事|理事|任期)|任期中途|選票已投|已經選出/.test(t))))return null;
 const unclear=/(?:不知道|不確定|未確定|還沒查清).{0,26}(?:修章|任期|改選|投票|先後)/.test(t);
 const withoutNegative=t.replace(/(?:尚未|未|還沒|沒有|還沒有)(?:經|選出|選好|選完|選舉|選新一屆|改選|投票)[^，,。；;？]{0,8}/g,'');
 const before=/先.{0,14}(?:修章|表決修章|章程).{0,20}(?:再|才|隨即|接著|然後).{0,8}(?:改選|投票|選舉|選新)/.test(t)||/改選.{0,12}(?:前|大會).{0,10}先.{0,12}(?:修章|改章程)/.test(t);
 const after=/(?:選票已投|票已投|已改選完|改選完才|已(?:選出|選好|選完)|選好才).{0,48}(?:修章|改章程|調任期|改四年)/.test(withoutNegative);
 const mid=/(?:任期|在任|任職)中途|非改選(?:年|年度)|任期還沒到|任期未滿|現屆.{0,9}已選|中途.{0,7}(?:修章|把章程)|這屆已做|現任已.{0,7}年|任期.{0,8}已經做了.{0,5}年/.test(t);
 const stage=choice||(unclear?'unknown':before?'before':after?'after':mid?'mid':follow?prior.stage:'unknown');
 const corporation=!/不是社團法人|尚未辦法人登記|沒有辦法人登記|沒有法院登記/.test(t)&&(/社團法人|法院.{0,8}(?:登記|核發)|法人登記/.test(t)||!!((choice||follow)&&prior?.corporation));
 const lead=stage==='mid'?'不能用中途修章直接延長現任。已選出的這一屆維持原任期，合法修正的任期依內政部函釋原則自下屆改選起適用。':
   stage==='before'?'今年改選且尚未投票，如果同次大會先合法通過任期修正、再進行改選，新選出的這一屆可適用修正後任期。這不是把即將卸任那一屆直接延長。':
   stage==='after'?'如果新一屆已經選出，之後才改任期，不能倒回去用新章程修改那場選舉當時的任期；先按選舉當時有效的章程核對。':
   '關鍵是修章有沒有在改選投票前合法通過。中途修章通常自下屆起；改選年度同次先合法修章再投票，才有可能讓新選的一屆用新規定。不能直接延長已當選的這一屆。';
 const summary=(org?'':'如果是一般協會，')+lead;
 const steps=[
 ['先確認這一屆的選舉及修章順序','拿原章程、修章決議及改選紀錄核對先後，寫明施行屆次。人民團體法第20條規定理事、監事任期最長四年，不是修章或縣府收件就自動增加一年。'],
 ['修章由會員（代表）大會決議，不是理事會自行延任',corporation?'已辦社團法人登記時，除了人民團體的會務程序，內政部說明還應核對民法第53條：全體社員過半出席、出席者四分之三以上同意，或全體社員三分之二以上書面同意；不能只拿一般團體的出席者三分之二。依章程及適用規定確認程序，不以書面修章方式代替理監事改選。':'按人民團體法第27條，應有全體會員（代表）過半出席，並有出席者三分之二以上同意修章。會議議程與紀錄要寫清楚改了什麼、表決結果及適用屆次，不把修章與選票混成一項。'],
 ['新一屆起算、送章程和送會議紀錄分開','新一屆理、監事任期原則從該屆第一次理事會開會日起算。章程等登載事項有異動，依人民團體法第54條三十日內報原主管機關核備；會員（代表）大會的會議紀錄，依會務輔導辦法第12條在閉會後三十日內報備查。附件照原主管機關要求，通常備大會紀錄、修正對照表和新版章程，不把備查日期當任期起日。']
 ];
 if(corporation)steps.push(['縣府核備與法院法人變更登記不是同一件事','地方主管機關的會務報送不能代替法院法人變更登記。原已向法院登記，若涉法院登記事項或應檢附章程變動，帶主管機關函、修正章程及大會紀錄，向原登記法院核對所需文件及申辦程序。']);
 return {direct:true,category:'一般協會｜修章與理監事任期',title:stage==='mid'?'任期中途修章，不直接延長現任':stage==='before'?'同次大會先合法修章再改選，新選一屆可用新規':stage==='after'?'先改選才修章，不倒回去變更已選一屆':'確認修章在改選前還是改選後',summary,steps,refs:[...refs,...(corporation?[law('民法第53條：社團法人修章','B0000001',53),{title:'司法院：法人變更登記聲請書',source:'https://www.judicial.gov.tw/tw/cp-1365-57442-44b2f-1.html'}]:[])],termCharterContext:{stage,corporation},questionState:{focus:'cross-association-charter-term'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(stage==='unknown'&&!choice?{choiceHeading:'這次是在哪個時間點修章？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認任期修章時點:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationCharterTerm=route;
})(typeof window==='object'?window:globalThis);
