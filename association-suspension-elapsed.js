(function(root){
'use strict';
const statute={title:'人民團體法第23條第4款',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=23'};
const moi={title:'內政部台內團字第1110131620號函：須實際執行逾任期一半',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=297791'};
const nums={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,十一:11,十二:12,十三:13,十四:14,十五:15,十六:16,十七:17,十八:18,十九:19,二十:20,二十一:21,二十二:22,二十三:23,二十四:24};
const num=s=>nums[s]??(/^\d+$/.test(s??'')?+s:null);
const n='([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})';
const months=new RegExp(n+'(?:個)?月');
const span=new RegExp(n+'年(?:(?:又|零)?'+n+'(?:個)?月)?(?:(?:又|零)?'+n+'天)?');
function parse(s){
 const first=span.exec(s),m=months.exec(s);
 if(first&&(!m||first.index<=m.index)){const a=num(first[1]),b=first[2]?num(first[2]):0,d=first[3]?num(first[3]):0;return a!==null&&b!==null&&d!==null?{months:a*12+b,days:d}:null;}
 const base=num(m?.[1]);if(base===null)return null;
 const day=new RegExp('^(?:又|零)?'+n+'天').exec(s.slice(m.index+m[0].length));
 const days=day?num(day[1]):0;
 return days===null?null:{months:base,days};
}
const excluded=/(?:商業|工業)(?:同業)?公會|商業會|職業工會|合作社|農會|漁會|基金會/;
const retirement=/解任|解職|理事職|監事職|丟掉|拔掉|職權|遞補|候補|視同辭職/;
const removeOther=/(?:不是|而非|不談)(?:一般)?(?:協會|商業(?:同業)?公會|合作社)(?=[,，。；;]|而是)/g;
function state(t,prev){
 const safe=t.replace(/(?:不是|並非)(?:會員(?:權利)?)?(?:停權)?(?:整整|正好|剛好)?[0-9一二兩三四五六七八九十]+(?:年|個月|月)(?:多|又一天)?(?=[,，。；;])/g,'');
 const prefixTerm=safe.match(/([0-9一二兩三四五六七八九十]{1,3}年)任期/);
 const termMatch=safe.match(/任期(?:仍(?:是)?|為|是|共有|有)?([^,，。；;？！?！]{1,10})|([0-9一二兩三四五六七八九十]{1,3}年)一任|一任([0-9一二兩三四五六七八九十]{1,3}年)/);
 const term=prefixTerm?parse(prefixTerm[1])?.months:termMatch?parse(termMatch[1]||termMatch[2]||termMatch[3])?.months:prev?.term;
 if(!term||term>48||term%2)return null;
 const segment=safe.match(/(?:會員(?:權利|資格)?)?停權([^,，。；;？！?!]{1,25})/)?.[1]??'';
 let duration=parse(segment.replace(/(?:從[^,，。；;？！?!]{1,10}?)(?:變成|改成)/,''));
 if(!duration&&/正好|剛好/.test(safe))duration=parse(safe.match(/(?:正好|剛好)([^,，。；;？！?!]{1,12})/)?.[1]??'');
 const first=/(?:今天|今日|剛剛|剛才)(?:才)?(?:作成|決議|開始)|現在才(?:作成|決議|開始)|(?:尚未|還沒|未)開始執行/.test(safe);
 const elapsed=!first&&/實際.{0,7}(?:執行|停權)|已經.{0,6}(?:停權|執行)|已連續|已執行|事實已|實際停了/.test(safe);
 const earlyReturn=/(?:已|提前|先)(?:經)?恢復(?:會員)?權利|(?:已|提前|先)(?:經)?復權/.test(safe.replace(/(?:沒有|並未|未曾|還沒|未)提前復權/g,''));
 return {term,duration,first,elapsed,earlyReturn};
}
function one(s,role){
 const cap=s.term/2, replacement=role==='監事'?'候補監事':'候補理事';
 if(s.earlyReturn)return '曾提前復權，須按有效執行的起訖重新核對，不能拿原定停權期間直接解任。';
 if(s.first)return '不能今天就解任或讓'+replacement+'先接任。光作成停權處分，尚非實際執行逾任期一半。';
 if(!s.duration)return '本屆任期一半為'+cap+'個月。請先確認會員權利停權的實際執行期間，有無提前復權。';
 const {months:m,days:d}=s.duration, over=m>cap||m===cap&&d>0;
 if(m<cap&&m+Math.ceil(d/28)>=cap)return '月份和額外日數接近任期一半，請核對有效停權起訖日期及是否復權；先不要據此逕予解任。';
 if(!over)return '停權'+m+'個月'+(d?'又'+d+'天':'')+(m===cap?'剛好等於':'未超過')+'任期一半（'+cap+'個月），單憑此項不解任，也不先遞補。';
 if(!s.elapsed)return '所述期間超過任期一半（'+cap+'個月），但要看實際有沒有執行到逾半，不是只看處分列的期間。確已執行逾半才解任，由'+replacement+'依序遞補；如果只是原定期限，不能現在就換人。';
 return '會員權利確已持續停權逾任期一半（'+cap+'個月），且題述無提前復權時，依法應解任，由'+replacement+'依序遞補。';
}
function route(raw,previous){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'').replace(removeOther,'');
 if(!t||t.length>510||excluded.test(t)||!/停權/.test(t)||!retirement.test(t))return null;
 const same=/^(?:更正|補充|只改|那如果)/.test(t)&&!/換題|另問/.test(t);
 const org=/(?:一般|普通)?(?:協會|社會團體)|社團/.test(t);
 if(!org&&!(same&&previous?.org))return null;
 if(/(?:開除|除名|法院判決|撤銷停權|暫停會籍|股權)/.test(t))return null;
 let summary='',steps=[];
 const pair=t.match(/理事甲(.*?)監事乙(.*?)(?=兩人|各自|$)/);
 const s=state(t,same?previous:null);
 if(!s)return null;
 if(pair){
  const a=state(pair[1],s),b=state(pair[2],s);
  if(!a?.duration||!b?.duration)return null;
  steps=[['理事甲',one(a,'理事')],['監事乙',one(b,'監事')]];
  summary='理事、監事分開判：必須看各自的停權實際執行情形。';
 }else{
  const role=/監事(?:職|任期|受|被|已)/.test(t)&&!/理事(?:職|任期|受|被|已)/.test(t)?'監事':'理事';
  summary=one(s,role);
 }
 steps.push(['先分清楚會員權利與職務','會員權利停權，不等於理事會當天就能解除選任的理事或監事。內政部函釋要求實際執行逾本屆任期一半；若處分已撤回、提前復權或尚未開始，不能照預計期限認定。仍應另查有無其他法定解任事由。']);
 return {direct:true,guarded:true,category:'一般協會｜停權與理監事解任',title:'會員停權不等於立刻解任',summary,steps,refs:[statute,moi],suspensionElapsedContext:{org:true,term:s.term},questionState:{domain:'association-suspension-elapsed',focus:'association-suspension-elapsed'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedAssociationSuspensionElapsed=route;
})(typeof window==='object'?window:globalThis);
