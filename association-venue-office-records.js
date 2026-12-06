(function(root){
'use strict';
const association=/(?:一般|普通)(?:協會|社會團體|人民團體)|我們(?:一般)?協會/;
const assembly=/會員(?:[（(]會員代表[）)]|代表)?大會|(?:上次|前次|前場|上一場|下次|下一次|下一場|這次|下回|普通協會|一般協會)大會/;
const newVenue=/(?:換|改)(?:到|用|借|了|一個|另一個|下一場|不同|另一間|開會|大會){0,4}(?:會場|場地|地點|地方)|(?:借|換借)(?:別間|別人(?:的)?|另外一間|另一間)?(?:會議室|教室|活動中心|會場)|(?:會場|場地|地點).{0,10}(?:要換|異動|有變|變更)|(?:變更|另借|借用)(?:本次|這次|別的|其他|新)?(?:會議)?(?:會場|場地|地點|活動中心|會議室)|借(?:別的|另一個)(?:地方|場地)|搬.{0,6}(?:會場|開會地點)/;
const out=/商業同業|工業同業|商業會|合作社|公寓大廈|工會|農會|漁會|基金會|職業公會|社團法人|跨縣市|變更主管機關|改選|補選|罷免|委託|選票|罷免|緊急事故|預算|決算|借錢|抵押|租金|門牌改編/;
const stableOffice=/會址(?:仍|完全|都|確實)?(?:不變|不動|沒變|沒換|沒改|仍舊)|(?:原本|原|正式|登記|立案)(?:的)?(?:會址|地址).{0,9}(?:不變|不動|沒變|沒改|沒換|未改|未動|仍舊|照舊)|沒有(?:另外)?(?:搬家|搬辦公室|搬會址|另改已立案的會址)|不搬(?:家|正式會址)|(?:不是|而非)(?:要)?(?:變更|改|搬)(?:正式|立案|登記|團體){0,2}(?:的)?(?:地址|會址)|留給縣府的地址.{0,8}不動/;
const changedOffice=/(?:會址|登記地址|立案地址|正式地址).{0,8}(?:也要改|也要換|也(?:已)?決定搬|也會移|也(?:要|真的)搬|真的改|已變更|要搬)|(?:連|也要|真的)(?:正式|立案|登記|團體){0,2}(?:的)?會址.{0,9}(?:要改|要換|搬|改變)|確定會址也改|立案會址也會移/;
const pendingOffice=/(?:不確定|不知道|未確認|還不知道|不清楚).{0,14}(?:會址|登記地址)|(?:會址|登記地址).{0,8}(?:尚未知|還不知道|不確定)/;
const fileRecords=/(?:紀錄|記錄|記錄報備).{0,16}(?:報|備查|送|幾日|幾天|多久|最晚)|(?:閉會|散會|已開完).{0,16}(?:紀錄|記錄)/;
const oldClosed=/(?:前一次|前次|前一場|前場|上一場|上一次|上次|乙場|上週|上月).{0,33}(?:閉會|散會|已經開完|已開完|確實開完|開完了|紀錄|記錄)|(?:已閉會|已經閉會|確實已閉會|昨天閉會|已散會).{0,18}(?:紀錄|記錄)/;
const limited=/(?:只|剩|不足|不到|少於|來不及|距會議).{0,11}(?:(?<![0-9十])(?:十[一二三四]?|1[0-4]|[1-9])(?:天|日)|(?:通知)?期間)|(?:不到|少於|不足)(?:15|十五)(?:日|天)|時間不夠|期不足|通知期限.{0,8}(?:不夠|不足)/;
const askNotice=/通知|重寄|重發|再發|怎麼告知|跟會員(?:再)?講|寫哪|寄給誰|改期|延期/;
const ref=n=>({title:'人民團體會務輔導辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno='+n});
const pick=/^櫃檯確認協會會址:(same|changed)$/;
function route(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>480||out.test(t))return null;
 const reset=/^(?:換題|換個(?:新)?問題|換新問題|另問)/.test(t);
 const pressed=t.match(pick)?.[1];
 if(pressed&&prior?.scope!=='association-venue-office')return null;
 const follow=!reset&&prior?.scope==='association-venue-office'&&(!!pressed||/^(?:更正|只更正|補充|我剛才說錯)/.test(t)&&/(?:正式|立案|團體|登記)?會址|登記地址/.test(t));
 const place=newVenue.test(t)&&assembly.test(t);
 const office=pendingOffice.test(t)?'unknown':changedOffice.test(t)?'changed':stableOffice.test(t)?'same':'unknown';
 if(!follow&&(!association.test(t)||!place||!(askNotice.test(t)||office!=='unknown'||fileRecords.test(t))))return null;
 if(!follow&&!place)return null;
 const state=pressed||(follow&&office==='unknown'?prior.office:office);
 const records=oldClosed.test(t)&&fileRecords.test(t)||!!(follow&&prior.records);
 const tooShort=limited.test(t)||!!(follow&&prior.tooShort);
 const steps=[['把正確的會場通知所有應出席者','若先前已寄舊地點，儘快重新發出更正通知，寫清會議種類、日期和時間、新地點及議程，發給所有應出席的會員或會員代表，保留寄發及收悉證明。原先已請主管機關派員的，也同步更正列席資料；不能只在群組貼新地址。'],['先看通知期','一般會員（會員代表）大會通常須在會前 15 日通知。單改會場不一定一律重算，也不能一律沿用舊通知。'+(tooShort?'距原訂會期不足 15 日時，先發更正並確認應出席者能收到；若無法確保或有合規疑慮，宜改期並按新日期留足通知期。必要時可向原主管機關確認，不直接宣告原會無效。':'若距會期太近、不能確保所有應出席者收到更正或有合規疑慮，宜改期並留足通知期；不要只把舊通知當作一定合規。')]];
 if(state==='same')steps.push(['正式會址沒動','只換這次會場，不用辦正式會址異動，也不因此修章。更正活動地址和變更團體會址是兩件事。']);
 else if(state==='changed')steps.push(['正式會址也搬，另辦備查','在原主管機關轄區內，正式會址異動應先經理事會決議通過，再報團體立案主管機關備查。若章程本身所載條文也要改，另循修章程序；不要以更正會議通知代替會址備查。']);
 else steps.push(['唯一需確認的事','先照上述方式更正會場通知。只有團體的正式會址也搬，才另按第8條辦會址異動。請確認正式會址是否也改。']);
 if(records)steps.push(['上次已閉會的大會紀錄','前次大會紀錄從它實際閉會日起算，30 日內報團體主管機關備查。此次換場地、正式地址異動或現在才寫好紀錄，都不改前次的起算日。']);
 return {direct:true,guarded:true,title:'這次會場、正式會址、前次紀錄分開',category:'一般協會｜會場與會址',summary:steps.map(x=>x.join('：')).join(' '),steps,refs:[ref(8),ref(10),...(records?[ref(12)]:[])],associationVenueOfficeContext:{scope:'association-venue-office',office:state,records,tooShort},questionState:{focus:'venue-office-records'},...(state==='unknown'?{choiceHeading:'正式會址是否也搬？',choices:[{label:'只換會場，會址不變',question:'櫃檯確認協會會址:same'},{label:'正式會址也改了',question:'櫃檯確認協會會址:changed'}]}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedAssociationVenueOfficeRecords=route;
})(typeof window==='undefined'?globalThis:window);
