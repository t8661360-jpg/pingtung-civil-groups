(function(root){
'use strict';
const law=(name,p,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const election=n=>law('人民團體選舉罷免辦法','D0050093',n);
const oral={title:'內政部：理事長於會員大會口頭辭職',source:'https://www.moi.gov.tw/News_Content.aspx?Create=1&n=14119&s=219866'};
const clock={title:'內政部：理事長准辭及補選如何起算',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=30&n=174&page=82&sms=9015'};
// A formally effective chair resignation is distinct from a recall and a director vacancy.
function effectiveChairOnly(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:要問|在問)?(?:辭(?:去)?理事(?:職務|席次)?|罷免(?:理事長|會長)?)(?=[,.。;!?、]|而是|$)/g,'');
 if(!t||t.length>300||!/(?:一般|普通)協會|(?:一般|普通)社會團體/.test(t)||!/理事長|會長/.test(t))return null;
 if(/合作社|公會|工會|商業會|工業會|農會|漁會|基金會|社區發展協會|罷免|免職|死亡|過世|撤回|收回辭呈|監事|總辭|同時辭|銀行|用印|公文|決算|會員除名|帳冊|對外|解散|失聯|欠薪|補助|超過.{0,5}一個月/.test(t))return null;
 if(/(?:尚未|仍未|未曾|還沒|沒有|未經|不確定|不知道|不清楚|是否已|有沒有).{0,12}(?:生效|准辭|辭職|卸任|出缺)|只(?:有|是)(?:口頭|收到辭呈)|另一次|另場|另家|兩場|如果|假如|假設/.test(t))return null;
 const asked=/補選|誰.{0,9}(?:選|接)|哪(?:個|一個|場).{0,8}會議|多少天|多久|哪天|何日起|起算|天內/.test(t);
 const only=/只(?:有|是|不過)?辭.{0,3}(?:理事長|會長)|辭去(?:理事長|會長)(?:職務|一職)|(?:理事|常務理事)(?:仍|還)(?:然|是|在){1,3}(?:任|理事)?|仍(?:保有|保留|擔任)(?:常務)?理事|(?:還是|還留|仍留)(?:一般|普通|常務)?理事/.test(t);
 const roleResignation=/書面(?:辭職|請辭|辭去)|辭呈|只辭.{0,3}(?:會長|理事長)|辭去(?:會長|理事長)|辭職.{0,6}生效/.test(t);
 const effective=/(?:已|已經|確實)(?:依法|正式|經理事會)?(?:依法|正式)?(?:准辭|出缺|解任|卸任)|(?:辭職|請辭|准辭)(?:已|已經|也|確實|正式|確定|已依法){0,3}生效|理事會.{0,8}決議准辭/.test(t);
 if(!asked||!only||!roleResignation||!effective)return null;
 const short=/(?:任期|所遺|尚|還)?剩(?:下|餘)?(?:不到|不足|未滿|少於)(?:6|六)個月|(?:剩|還有|尚有)(?:[1-5]|一|二|兩|三|四|五)個月(?!半|多|又|零|以上)/.test(t);
 const notShort=!short&&/(?:剩|還有|尚有)(?:[6-9]|1[0-9]|六|七|八|九|十)個月(?!不到|未滿)|(?:剩餘|所遺)任期(?:6|六)個月以上/.test(t);
 const steps=[
  ['誰選新理事長','依通常規則，由理事會辦理。設常務理事，由理事就常務理事中選出一人；未設，則由理事互選。若有主管機關核准的不同選任方式，依核准章程。'],
  ['一個月從實際出缺日算','因書面請辭而出缺，從理事會決議准辭之日起算，不是辭呈收件日，也不用等到在會員（代表）大會報告才起算。'],
  ['只辭理事長，不補沒有出缺的理事席','據實保留理事席次，不能把仍在任者當成理事已出缺或叫候補直接頂替。']
 ];
 if(!notShort)steps.push(['不足六個月才有代理例外','所遺任期不足六個月，得在出缺後一個月內依章程規定，或由常務理事互推一人代理；未設常務理事，由理事互推。若恰好六個月，不屬不足六個月。']);
 return {direct:true,guarded:true,explicitEffectiveChairOnly:true,category:'一般協會｜理事長出缺補選',
 title:'只辭理事長：從准辭日起算，不動理事席次',
 summary:short?'出缺只在理事長一職。依你所說剩餘任期不足六個月，可在出缺後一個月內依法採代理，不一定要補選。':'出缺只在理事長一職。原則由理事會依法在出缺日起一個月內補選，不是走罷免程序。',
 steps,refs:[law('人民團體法','D0050091',17),law('人民團體法','D0050091',41),election(17),election(27),{title:'內政部：理事長准辭及補選起算日',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=200&_CSN=1633&n=8361&page=1&sms=9015'}],questionState:{focus:'compound',domain:'association-chair-status'}};
}

function route(q){
 const effective=effectiveChairOnly(q);if(effective)return effective;
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>260||/合作社|公會|工會|基金會|農會|漁會|管委會|管理委員會|公司|過世|往生|死亡|身故|撤回|收回辭呈|辭呈.撤回|辭去理事職/.test(t))return null;
 const plainAssociation=/(?:一般|普通)協會|(?:我們|本會)是協會|協會的理事長/.test(t);
 const newEffective=/(?:已|已經|確實)(?:依法|正式|經理事會)?(?:准辭|完成辭任|卸任|出缺)|(?:辭職|辭任|辭呈)(?:已|已經)(?:經理事會)?(?:生效|准辭)|現在.{0,6}(?:已生效|已出缺)/.test(t);
 const ordinaryOralPending=plainAssociation&&/理事長|會長|負責人/.test(t)&&
  /口頭|只是?說.{0,5}不做|只是提到.{0,5}不做/.test(t)&&
  /(?:尚未|還沒|沒有|未)(?:正式)?(?:生效|卸任|辦完|准辭)|(?:文件|辭職|辭任).{0,8}(?:未|還沒|沒有).{0,4}生效/.test(t)&&
  /先.{0,8}(?:選|代理|接|報|送)|選新人|換人|人名拿掉|補選|改選|報名冊|負責人更換/.test(t)&&
  !newEffective&&!/不開會|不召集|連署|法院|訴願|撤銷|已任命代理|商業|另問|撤回/.test(t);
 const chair=/理事長/.test(t)||/辭呈|准辭/.test(t)&&/理事會/.test(t)&&/代理|出缺|補選|得票最高|誰接|任期/.test(t);
 const colloquialChair=/會長/.test(t)&&/一般協會|社會團體|縣府立案/.test(t);
 if(!chair&&!colloquialChair&&!ordinaryOralPending)return null;
 const verbal=/口頭.{0,8}(?:不做|不當|不幹|辭|卸任)|(?:不做|不當|不幹|辭職).{0,9}口頭/.test(t);
 const notApproved=/(?:還沒|尚未|未|沒(?:有)?)(?:寫|交|送|提出|收到)(?:書面)?(?:辭職書|辭呈)|(?:還沒|尚未|未|沒(?:有)?)(?:由理事會)?(?:准辭|同意|決議准辭)|理事會.{0,4}(?:還沒|尚未|未|沒(?:有)?)(?:同意|准辭|決議)/.test(t);
 const pendingStated=notApproved&&/說不(?:想)?(?:做|當|幹)|辭職書|辭呈|准辭|口頭.{0,8}(?:辭|卸任)/.test(t);
 const pending=/不准.{0,6}辭|拒絕.{0,6}(?:准辭|辭職|辭任)|(?:不開|不排|不處理|拖著|不表決|未決議|不議|沒人.{0,4}接).{0,12}/.test(t)&&/辭職|辭任|辭呈|准辭/.test(t);
 const approved=/已准辭|准辭後|決議准辭|已經.{0,5}准辭|已(?:通過|核准|同意).{0,5}(?:辭職|辭任|辭呈)/.test(t)&&!/沒有決議准辭|尚未決議准辭|不准辭|沒准辭|未准辭/.test(t);
 const noShortTerm=!/(?:不到|不足|未滿|少於).{0,2}(?:六|6)個月/.test(t)&&/(?:剩|還有|尚有|所遺|任期還|任期尚).{0,5}(?:六|七|八|九|十|[6-9]|1[0-9])個月|(?:六|6)個月(?:以上|整)/.test(t);
 const noStanding=/沒有常務理事|沒設常務理事|未設常務理事|無常務理事/.test(t);
 if(!ordinaryOralPending&&!verbal&&!pending&&!pendingStated&&!(approved&&/一個月|起算|任期|補選|代理|互推|出缺|生效|多久/.test(t)))return null;
 const oralStep=['不是由會員大會口頭宣告就生效','人民團體選舉罷免辦法第27條：理事長須以書面辭職，由理事會決議准辭，會員（代表）大會舉行時再提出報告。理事會是否准辭要看正式會議紀錄，不以口頭宣告或收到辭呈代替。'];
 const hold=['理事會不准或一直不處理時','第27條規定准辭程序，沒有明定理事會可因沒人接而無限期不議，也沒規定拖到某日自動出缺。可留書面辭呈、收件證明、催請列入議程的紀錄與章程。向原主管機關請教可如何依法召集、列案與確認權限；此時不要只憑票數最高就直接接任。'];
 const next=['從准辭決議日算，才進入補選或代理','內政部說明，理事會決議准辭之日為出缺日；從該日起一個月內原則補選。理事長所遺任期不足六個月，可在同一個月內依章程或由常務理事互推代理；未設常務理事時，由理事互推。'+(noStanding?' 您說沒有常務理事，所以符合不足六個月且選擇代理時，走理事互推。':' 得票最高的理事不是當然代理人。')];
 if(ordinaryOralPending){
  const role=/理事長|會長/.test(t)?'理事長':'如果你說的負責人是理事長';
  return {direct:true,category:'人民團體會務｜理事長辭職與代理',title:'尚未出缺，不要先選新理事長或報新名冊',
   summary:role+'，依你所說辭職目前尚未生效。不能只憑口頭表示就當成出缺，不能先按出缺補選，也不能把未實際發生的人事異動報成已更換。',
   steps:[oralStep,
    ['暫時主持和正式接任是兩回事','先核對現任理事長能否處理會務、章程的合法召集、通知簽署與代理程序。若確有不能執行職務的情況，按適用規定處理暫代，不把主持或代辦程序當成已選新理事長，也不由其他理事自行取代職權。'],
    ['確有出缺或人事異動，再按實際狀況辦理','確認合法出缺日期及所遺任期後，再依法補選或依不足六個月的例外核對代理。負責人名冊或選任職員簡歷冊實際有異動，才依人民團體法第54條於30日內報主管機關核備；沒有異動先不要把現任刪掉。只依正式管道送所需附件，不公開含簽名或個資的原件。']],
   refs:[election(27),election(17),law('人民團體法','D0050091',54),oral,clock],explicitPendingChair:true,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 return {direct:true,category:'人民團體會務｜理事長辭職與代理',title:approved?'理事長已准辭：從理事會准辭決議日算一個月':verbal||pendingStated?'理事長還沒完成辭職程序，不能直接當出缺':'理事會不准辭或不開會：先確認辭職程序，不直接視為出缺',
 summary:approved?(noShortTerm?'您說的剩餘任期不符合「不足六個月」的代理例外，應在一個月內補選。':'若只剩不到六個月，可在期限內依法互推代理，不一定得補選。')+'期限從准辭決議日算，不是收辭呈或大會報告的日期。':verbal||pendingStated?(verbal?'只口頭說不做，不因這句話就卸任。':'尚未由理事會決議准辭，不能視為辭職已生效。')+' 若無其他合法出缺原因，不能直接以出缺辦補選。':'理事長辭職要書面提出，由理事會決議准辭。條文未明定不准辭或久不議的效果，不能因此說理事會可無限期拒絕，也不能把最高票理事直接當接任人。',
 steps:approved?[next,oralStep]:verbal||pendingStated?[oralStep,hold,next]:[hold,oralStep,next],refs:[election(27),election(17),oral,clock],explicitPendingChair:pendingStated&&!approved&&!/不開會|不召集|過半.{0,8}連署|連署.{0,8}過半|另問/.test(t),questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,effectiveChairOnly};return;}
root.verifiedAssociationChairResignationDeadlock=route;
})(typeof window!=='undefined'?window:globalThis);
