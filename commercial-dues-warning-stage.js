(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const chamber=/縣(?:市)?商業會/;
const guild=/(?:商業)?同業公會|商業公會/;
const noWarning=/(?:沒有|沒|未曾|未經|未|不曾|尚未|從未)(?:有|正式|依法|做過|做|遭到|被|受到|收到|發出|發|經過|經){0,3}警告|只(?:有|做過|經過|受過|被)?勸告.{0,8}(?:沒|未|無)/;
const warned=/(?:已(?:經)?|有|曾|受到|經|做過|滿六(?:個)?月)(?:依法)?(?:收到|遭到|受到|被|做過|做|發出)?警告|警告(?:後|過)|(?:勸告|勸過).{0,14}(?:[、與及]|六).{0,9}警告/;
const continuing=/仍(?:然|未|然未|不)?(?:欠|沒|不繳|未繳|繳)|還(?:沒|是沒|是未|是不)(?:把)?(?:繳|付)|一直(?:沒|未|不)繳/;
const n='([1-9][0-9]?|十二|十一|十|九|八|七|六|五|四|三|二|兩|一)';
const rx=new RegExp('(?:已經|可能|有|已|滿|到|欠了|拖了|欠|整整)?'+n+'個?月');
function convert(s){return /^\d+$/.test(s)?+s:({一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12})[s];}
function read(s,id,prev){
 const org=chamber.test(s)?'chamber':guild.test(s)?'guild':prev?.org;
 if(!org)return null;
 const items=s.split(/[，,；;。！？!?]/);
 const arrears=items.find(x=>/(?:欠|沒繳|沒交|未繳|不繳|不交|拖欠|還欠)[^。；;]{0,18}(?:會費|常年費|個月)|會費[^。；;]{0,12}(?:欠|沒繳|沒交|未繳|[0-9一二兩三四五六七八九十]個月)/.test(x)&&rx.test(x));
 const duration=arrears?.match(rx)?.[1]||s.match(new RegExp('(?:亦|也)(?:欠(?:費)?|已)?滿'+n+'個?月'))?.[1];
 const count=duration?convert(duration):prev?.count;
 if(!Number.isInteger(count)||count<9)return null;
 const uncertainWarning=/(?:不確定|不知道|還沒查到|沒查到|查無紀錄)(?:[^，,；;。！？!?]{0,20})(?:有沒有|是否|曾否|有無|警告)/.test(s);
 const stage=uncertainWarning?'unknown':noWarning.test(s)?'no':warned.test(s)&&(continuing.test(s)||/欠(?:費|繳|章程.{0,4}會費)/.test(s)&&/已.{0,8}警告|警告.{0,12}仍/.test(s))?'yes':prev?.stage||'unknown';
 return {id,org,count,stage};
}
function route(raw,last){
 const prior=last?.scope==='commercial-warning-stage'?last:null;
 const input=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 const oral=guild.test(input)&&/年費拖|還沒警告過|從未發警告|不是問停業或退會/.test(input);
 let q=oral?input.replace(/^(?:不是問|不是要問)停業(?:或退會)?[,:;。]/,'')
   .replace(/常年費拖|年費拖/g,'會費欠')
   .replace(/還沒警告過/g,'尚未警告')
   .replace(/從未發警告/g,'未曾發警告')
   .replace(/停掉(?:它|他|該公司)?的權利/g,'停權'):input;
 // Only normalize a clearly excluded business-status clause in a single guild dues question.
 const explicitGuildDues=guild.test(q)&&!chamber.test(q)&&/會費|常年費/.test(q)&&/停權|解職|解任/.test(q)
   &&!/另(?:一|有)|兩(?:家|邊)|聯合會|合作社|社團法人|社會團體|協會|工業會|職業公會/.test(q);
 if(explicitGuildDues){
   q=q.replace(/^(?:換題|換個問題|換新題|另問)[：:，,、；;。]+/,'')
     .replace(/(^|[，,、；;。])(?:不是在問|不是要問|不是問)(?:公司)?(?:停業|歇業)(?:或退會)?(?=[，,、；;。])/g,'$1')
     .replace(/(^|[，,、；;。])(?:不是|並非|沒|沒有)(?:停業|歇業)(?:也(?:沒有|沒)(?:停業|歇業))?(?=[，,；;。])/g,'$1')
     .replace(/([1-9][0-9]?|十二|十一|十|九)個?月(?:都)?(?:沒繳|沒交|未繳)(?:章程的?)?(會費|常年費)/g,'欠$2$1個月');
   if(!/警告/.test(q)) q=q.replace(/只有口頭(?:催過繳費|催過|提醒過|提醒|催繳)/g,'只有勸告，尚未警告');
 }
 const singleMember=(guild.test(q)!==chamber.test(q))&&/(?:會員公司|公司會員)/.test(q)&&!/另(?:一|有)|兩(?:家|邊)|中華民國|聯合會|報價|貨款|貨費|貸款|借款|罰款|捐款|租金|保證金/.test(q);
 if(singleMember&&/先勸|勸告|正式警告/.test(q)&&/沒繳錢|權利停掉|沒補繳/.test(q)){
   q=q.replace(/([一二兩三四五六七八九十\d]+個?月)沒繳錢/g,'欠會費$1')
     .replace(/(?:下過|發過|有下過)正式警告/g,'已警告')
     .replace(/還是不補(?:繳)?/g,'仍不繳')
     .replace(/(?:把)?權利停掉/g,'停權');
 }
 const appliedRights=singleMember&&/已依法停權/.test(q)&&/代表.{0,12}(?:出席|到會|投票)/.test(q)&&/已當選.{0,9}(?:理事|監事)/.test(q)&&!/從未|沒有警告|不確定|尚未停權|不曾|未經|停業|註銷|改選|罷免/.test(q)&&read(q,null)?.stage==='yes';
 if(appliedRights){
   return {direct:true,guarded:true,category:'商業團體｜欠費警告與停權',title:'已依法停權：不能出席、投票，現任理監事應解職',
    summary:'若該公司已因欠費依商業團體法第64條合法停權，代表不能出席會議或投票；已當選的理事或監事也不能留任，應予解職。不能利用委託繞過停權。',
    steps:[['先看停權是否已依法生效','欠費滿九個月並經警告仍不履行，才依第64條辦停權；不得把欠費直接當已停權。'],['席位依法處理','依第25條，代表因其公司受停權而解任時，缺額由該類候補依序遞補。']],
    refs:[law(64),law(25)],questionState:{focus:'cross-commercial-warning-stage'}};
 }
 if(!q||q.length>330||/名冊|分母|核算座席|停權(?:確定|決議)?已(?:經)?生效|已(?:依法|正式)?遭?停權|罷免|改選|解散|修章|銷毀|已(?:經)?(?:補)?繳清|補繳完|補繳清|合作社|社團法人|社會團體|協會|工業會|職業公會|未入會|尚未加入|未加入|依法應入/.test(q))return null;
 if(!/停權|解職|解任|不用做|不能任職/.test(q)||!/欠|未繳|沒繳|不繳|沒交|仍不繳/.test(q))return null;
 const change=q.match(/^(?:更正只改|更正|只改)(甲|乙)[:：，,]/)?.[1];
 const parts=q.split(/[。；;](?=乙(?:縣|是|為|公會|商業會))/); const found=[];
 if(change&&prior?.items?.some(x=>x.id===change)){
   const a=read(q,change,prior.items.find(x=>x.id===change));if(a)found.push(a);
 }else if(/甲.{0,58}公會|甲.{0,4}(?:是)?縣/.test(q)&&parts.length>=2&&/^乙/.test(parts[1])){
   const a=read(parts[0],'甲'),b=read(parts[1],'乙');
   if(a&&b&&a.org!==b.org)found.push(a,b);
 }else{
   if(/乙|丙|丁|兩(?:家|邊|個團體)|另(?:一|有)|停業|註銷|其他公司|其他會/.test(q))return null;
   const a=read(q,null);if(a)found.push(a);
 }
 if(!found.length)return null;
 const fmt=a=>(a.id?a.id+(a.org==='guild'?'同業公會':'縣商業會')+'：':'')+
 ('欠費滿'+a.count+'個月。'+(a.stage==='no'?'只有勸告或尚未警告，現在不能依第64條直接停權，也不能因此直接解除理事、監事職務。':a.stage==='yes'?'若既有勸告、警告及程序均合法，可依第64條辦理停權；依法停權後，該會員的代表不得參加會議或投票，也不能當選理事、監事；現任理事、監事應解職（限該公司代表）。':'月數已到，但還要確認是否曾依法警告且警告後仍未繳。沒有查到這兩件事前，不能直接停權或解職。'));
 const combined=change?prior.items.map(x=>x.id===change?found[0]:x):found;
 const steps=[['欠費階段分開','滿三個月先勸告；滿六個月，已勸告仍未繳，才警告；滿九個月，經警告仍不履行，才可依法停權。處分前核對章程會費標準、欠費期間、勸告和警告的紀錄。']];
 if(/註銷|停業|會籍/.test(q))steps.push(['停權與停業註銷是不同程序','欠費依第64條停權，不是解散或註銷公司會籍。公司停業滿一年未復業且查明屬實時，另依第65條經理事會通過、報主管機關備查並分送發證機關。']);
 return {direct:true,guarded:true,category:'商業團體｜欠費警告與停權',title:'滿九個月不等於已可停權',summary:found.map(fmt).join('\n'),steps,refs:[law(64),...(/註銷|停業|會籍/.test(q)?[law(65)]:[])],questionState:{focus:'cross-commercial-warning-stage'},commercialWarningStageContext:{scope:'commercial-warning-stage',items:combined}};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route};else root.verifiedCommercialWarningStage=route;
})(typeof window!=='undefined'?window:globalThis);
