(function(root){
'use strict';
const org=/協會|社會團體/;
const excluded=/合作社|信合社|商業會|公會|工會|基金會|農會|漁會|社區發展協會|罷免|改選下一屆|總辭|全體|全部|同時|兩邊/;
const monitor=/監事會(?:的)?召集人|常務監事|監事那邊帶頭開會的人/;
const chair=/理事長/;
const period=/(?:還剩|只剩|剩下?|餘|還有|再|剛好)(?:剛好)?([0-9]{1,2}|[一二兩三四五六七八九十])個?月/;
const toNum=x=>/^\d+$/.test(x)?Number(x):'零一二三四五六七八九十'.indexOf(x?.replace('兩','二'));
const cite=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 // Strip only explicit rejected types and rejected durations; keep affirmative alternatives.
 const newTopic=/^(?:換題|換一題|換個題目|另問|新題)[,:;，：；]?/.test(raw);
 const t=raw.replace(/^(?:換題|換一題|換個題目|另問|新題)[,:;，：；]?/,'').replace(/(?:不是|並非)(?:全體|全部)理(?:監)?事(?:都)?(?:請辭|辭職|辭)(?:[，,：:；;]|而是)/g,'').replace(/會長席(?:位)?(?:真的)?空下來/g,'理事長已出缺').replace(/(?:不是|並非|不問)(?:商業同業公會|商業公會|商業會|工業同業公會|職業公會|公會|合作社)[,，、;；]?(?=是(?:我們)?(?:一般)?(?:協會|社會團體))/g,'')
   .replace(/(?:不是|並非)(?:只?剩(?:下)?|還有|餘)?(?:剛好)?(?:[0-9]{1,2}|[一二兩三四五六七八九十])個?月[,，、;；]*(?:而)?是(?=(?:[0-9]{1,2}|[一二兩三四五六七八九十])個?月)/g,'剩')
   .replace(/(?:不是|並非)(?:只?剩(?:下)?|還有|餘)?(?:剛好)?(?:[0-9]{1,2}|[一二兩三四五六七八九十])個?月/g,'')
   .replace(/(?:整屆|全部|全體)(?:理監事)?要(?:重選|改選)嗎/g,'只補原職務嗎')
   .replace(/(?:是否|能否|要不要|是不是|還要|需要|不用)(?:整屆|全部|全體)(?:理監事)?(?:重選|改選)/g,'只補原職務');
 if(!t||t.length>200||excluded.test(t)||/連署|聯署|連名|聯名|臨時理事會|日期改期/.test(t)||/出國.{0,40}代理|理事(?:長)?辭職[、，,]?(?:理事|監事)又出缺|各只?剩(?:下)?[一1](?:位|名|個)(?:理事|監事)/.test(t))return null;
 const correction=!newTopic&&!!prior&&/^(?:更正|不是|其實|剛剛說的是)/.test(t);
 let role=monitor.test(t)?'monitor':chair.test(t)?'chair':null;
 if(role==='monitor'&&chair.test(t)){
  if(/(?:是|指的是)(?:監事會(?:的)?召集人|常務監事).{0,10}[，,、]不是理事長|不是理事長.{0,5}是監事會/.test(t))role='monitor';
  else if(/(?:援用|套用|比照)理事長.{0,10}(?:代理|互推|補選)|理事長那樣.{0,8}(?:互推|代理)/.test(t))role='monitor';
  else if(/不是監事會召集人.{0,5}是理事長/.test(t))role='chair';
  else return null;
 }
 const current=toNum(t.match(period)?.[1]);
 if(!correction&&(!org.test(t)||!role||!/出缺|辭職|准辭|辭呈|已.{0,10}准.{0,8}理事長|請辭|卸掉|不做了|不當|卸召集人|退下|位子.{0,8}(?:空出來|空著)/.test(t)||!/代理|先代|補選|遞補|先頂|頂著|多久|何時|誰准/.test(t)))return null;
 if(correction&&!role&&current<0)return null;
 role=role||prior.role;
 const months=current>=0?current:correction?prior.months:null;
 const pending=/還沒.{0,15}決議|未經.{0,15}決議|尚未.{0,10}准|口頭/.test(t)||!!(correction&&prior.pending&&!/已(?:准辭|通過|決議)|已(?:正式)?出缺/.test(t));
 const uncertain=/(?:是否|算不算|不確定|不知道|尚未|未確認|如果|若|假如|可能).{0,11}(?:准辭|出缺|已(?:經)?同意|空出來)|還在等|還沒(?:有)?准|沒有准/.test(t);
 const confirmed=(!pending&&!uncertain&&/(?:辭呈|請辭|辭職|離職|辭).{0,14}(?:已(?:經)?(?:經|獲|由)?(?:同意|通過|准|決議)|已(?:經)?同意)|已(?:經|正式|用書面)?(?:准辭|准.{0,8}辭職|出缺)|已.{0,4}准離職|確已出缺|已經空出來/.test(t))||!!(correction&&prior.confirmed&&!pending&&!uncertain);
 const ambiguity=/監事那邊帶頭開會的人/.test(t)&&!/(?:召集人|常務監事)/.test(t);
 const name=role==='monitor'?'監事會召集人':'理事長';
 const body=role==='monitor'?'監事會':'理事會';
 const canAct=role==='chair'&&months!==null&&months<6;
 const lead=canAct?'若已出缺，剩餘任期不足六個月，可以在出缺起一個月內依規定推人代理至本屆任滿，不一定要補選。':role==='chair'&&months===null?'若已出缺，原則上一個月內補選；只有剩餘任期不足六個月時，才可在同一期限內依規定推人代理。':'若已出缺，應自出缺之日起一個月內補選。'+(role==='monitor'?'不足六個月可代理到任滿的例外只適用理事長，不適用監事會召集人。':months===6?'剛好六個月不是不足六個月，不能用這個例外。':'');
 const chosenLead=confirmed?lead.replace(/^若已出缺，/,'已確認出缺，'):lead;
 const summary=ambiguity?'如果你指的是監事會召集人，'+lead+' 如果只是一位一般監事辭職，要先按候補順序處理。':(pending?'尚未經'+body+'決議准辭，不能先當成出缺；補選期限從實際出缺日起算，不是收到辭職書就開始。 ':'')+chosenLead;
 const seat=role==='monitor'?'監事':'理事';
 const counts=t.match(/(?:章程(?:所定)?(?:理事)?(?:名額)?(?:是|有|為)?([0-9一二兩三四五六七八九十]{1,2})|([0-9一二兩三四五六七八九十]{1,2})(?:名|人|個)理事的章程名額).{0,15}(?:目前|補完後|遞補後)([0-9一二兩三四五六七八九十]{1,2})(?:名|人|個)?(?:理事)?(?:仍)?在任/);
 const seatsTotal=counts?toNum(counts[1]||counts[2]):-1, inOffice=counts?toNum(counts[3]):-1;
 const boardLine=role==='chair'&&seatsTotal>0&&inOffice>=0&&seatsTotal>=inOffice&&/(?:候補|遞補).{0,7}(?:都已補完|都補完|已補完|完畢|用完|已遞補)/.test(t)?[['理事席次另外算','章程 '+seatsTotal+' 席、候補補完後 '+inOffice+' 席在任，門檻為至少 '+Math.ceil(seatsTotal*2/3)+' 席。'+(inOffice*3<seatsTotal*2?'未達三分之二，應補選足額。':'已達三分之二，單依本條不必補選理事席次。')+' 這不取代理事長職務出缺的處理。']]:[];
 return {direct:true,category:'協會會務｜職務出缺',title:name+'出缺：'+(canAct?'不足六個月可依法代理':'先確認出缺日，再辦補選'),summary,steps:[...boardLine,['何時起算','辭職應以書面提出，由'+body+'決議准辭，並於會員（代表）大會提出報告。以實際出缺日為準，不把大會報告日當成出缺日。'],['有沒有遞補席次','單一職務出缺，不必整屆重選。只卸'+name+'且仍留任'+seat+'，就沒有這個'+seat+'席要找候補。若連'+seat+'一起辭並生效，該席才由候補'+seat+'依次遞補。'],[role==='monitor'?'補選前的召集':'理事長的代理方式',role==='monitor'?'監事會臨時由誰召集，先核對章程代理程序；章程沒有訂或無法判斷，請向原主管機關確認，不能把臨時代理召集當成免補選。':'剩餘任期不足六個月時，依章程或由常務理事互推；沒有常務理事，由理事互推。不知道剩多久時，請先確認出缺日與本屆任滿日。']],refs:[cite('人民團體選舉罷免辦法第17條','D0050093',17),cite('人民團體選舉罷免辦法第27條','D0050093',27),cite('人民團體會務輔導辦法第13條','D0020094',13)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],vacancyRoleContext:{role,months,pending,confirmed}};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationChairVacancyRole=route;
})(typeof window==='object'?window:globalThis);
