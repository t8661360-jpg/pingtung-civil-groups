(function(root){
'use strict';
const src=n=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
const first=/第(?:一|1)次[^。；;！？!?]{0,30}(?:流會|出席不足|人數不夠)/;
const second=/第(?:二|2)次/;
const prompt='櫃檯確認合作社第二次:';
function routeSpoken(raw){
 const q=String(raw??'').normalize('NFKC').replace(/\s+/g,'');
 if(q.length>300||!/合作社/.test(q)||/信合社|信用合作社|聯合社|公會|協會|借款|賣產|解散|社員代表大會|修章|罷免/.test(q))return null;
 const general=/一般社務案|普通社務案|社務議題/.test(q), mail=/寄(?:單子|表決票|給|回)|通信表決|書面表決/.test(q);
 if(!general||!mail||!/大會/.test(q))return null;
 const two=/(?:連續?|連著)(?:兩|二|2)(?:場|次).{0,9}(?:湊不滿|開不成|不夠|不足|流會)|(?:確實|已|因出席不足)(?:連續)?流會(?:兩|二|2)次/.test(q);
 const one=/只(?:有)?流會(?:一|1)次/.test(q);
 if(two===one||/取消|不確定|還沒確認/.test(q))return null;
 const mixed=/(?:另外|另問).{0,18}理監事改選/.test(q);
 const positive=q.replace(/不是在?選理監事/g,'');
 if(!mixed&&/改選|選理監事/.test(positive))return null;
 const insufficient=/(?<![0-9一二兩三四五六七八九十百])[一二兩三四五六七八九1-9](?:天|日)(?![0-9])/.test(q);
 const steps=[['一般社務：另外做書面程序','理事會書面寫清應議事項，請全體社員通信表決，不限曾到場者，從法定程序給至少十日。'+(insufficient?'題述不到十日，不夠。':'')]];
 if(one)steps[0]=['只有一次流會','第一次流會不能直接改成第51條通信表決。重開社員大會時，理事會應在七日前書面通知，寫清召集事由與提議事項。'];
 if(mixed)steps.push(['理監事改選另走選舉程序','不把一般社務通信表決當改選。理監事須開選舉會議投票；出席不足流會者，十五日內重開。重新召開時，只有章程有規定才得用實到人數且仍須達應出席三分之一。']);
 const summary=one?'不行，只有一次流會不能直接改用通信表決。':insufficient?'兩次都因人數不足而流會，可依法另辦一般議案通信表決，但只給這幾天不夠。':'若確實兩次都因出席不足而流會，可以依法另辦一般議案的通信表決。';
 return {direct:true,guarded:true,category:'普通合作社｜社員大會流會',title:'一般議案的通信表決，和理監事改選不同',summary,steps,refs:[src(46),src(48),src(51),...(mixed?[{title:'合作社選舉罷免辦法第3條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050022&flno=3'}]:[])],questionState:{focus:'cross-coop-second-adjournment'}};
}
function route(raw,previous){
 const prior=previous?.scope==='coop-second-failure'?previous:null;
 const q=String(raw??'').normalize('NFKC').replace(/\s+/g,'').replace(/(?:不是|並非|不問)(?:信用合作社|信合社)(?=[，,。；;]|$)/g,'');
 if(!q||q.length>310||/信用合作社|信合社|合作社聯合社|協會|社團法人|公會|社務會|社員代表大會|選舉|改選|罷免|年度|財務|決算|撤銷|當場異議|修章|結餘|社員退社|重新報備/.test(q))return null;
 const picked=q===prompt+'failed'?'failed':q===prompt+'canceled'?'canceled':null;
 const follow=prior&&/^(?:只(?:把|改)|更正|補充|那|如果|第二次|(?:我)?現在知道)/.test(q)&&!/換(?:新)?題|另(?:問|一題|一件事|一個團體)/.test(q);
 if(picked&&!prior)return null;
 if(!picked&&!follow&&!/(?:普通|一般)合作社/.test(q))return null;
 const ask=/通[信訊]表決|書面(?:投票|表決)|(?:算成?|當作?|確定|算是)流會(?:二|兩|2)次/.test(q);
 const knownFirst=first.test(q)||Boolean((follow||picked)&&prior?.first);
 if(!knownFirst||(!picked&&!second.test(q))||(!picked&&!follow&&!ask))return null;
 const tail=q.slice(q.search(second)+3);
 const uncertain=/不(?:知道|清楚|確定)|還沒確認|待確認/.test(tail);
 const tookCount=!/(?:可能|假如|假設|如果|尚未|還沒|並沒有|不是|並非)[^，,。；;]{0,15}(?:因出席不足|出席不足|點名|流會)/.test(tail)&&/(?:如期|現場|點名後|實際|真的|確實|人數(?:太少|不夠|不足|不到)|出席不足)[^。；;]{0,17}(?:流會|不足|不夠)/.test(tail);
 const canceled=/取消|根本(?:沒|未)開|根本(?:沒|未)召|沒有走到(?:點名|開會人數|確認)|未進行點名/.test(tail)
   && !/(?:不是|並非|沒有)(?:宣布|事前|先)?取消/.test(tail);
 const status=picked || (uncertain||tookCount&&canceled?'unknown':tookCount?'failed':canceled?'canceled':'');
 if(!status)return null;
 const short=/(?<![0-9一二兩三四五六七八九十百])[一二兩三四五六七八九1-9](?:天|日)(?![0-9])/.test(q) || Boolean((follow||picked)&&prior?.short);
 const summary=status==='canceled'?'這是一次流會加一次取消，不是兩次流會。不能依第51條改採通信表決。':
 status==='failed'?'前後兩次都確實因出席不足而流會，理事會才可以依第51條另採通信表決。':
 '現在能確定已有一次流會，還不能把第二次也算進去。要看第二次是事前取消，還是依法召集後確認出席不足。';
 const steps=[['通信表決要另外照程序做','確實流會兩次以上，才得由理事會用書面載明應議事項，通知全體社員通信表決，不只通知上次到場的人。期間最少十日。'+(short?'你提到不足十日，這樣不夠。':'')]];
 if(status==='canceled')steps.unshift(['先重新安排社員大會','把第一次流會與第二次取消分開記錄。重新召集時依規定以書面提前七日通知社員，寫明召集事由及提議事項。']);
 if(status==='failed')steps.push(['原兩場仍記為流會','通信是獨立程序，不回填原場出席或表決；各案的其他法定要件仍要另外確認。']);
 return {direct:true,guarded:true,category:'普通合作社｜第二次是否流會',title:'取消和出席不足流會，不能算成同一件事',summary,steps,refs:[src(46),src(48),src(51)],questionState:{focus:'cross-coop-second-adjournment'},failedCoopContext:{scope:'coop-second-failure',first:knownFirst,short},...(status==='unknown'?{choiceHeading:'第二次是哪一種情況？',choices:[
 {label:'第二次事先取消，沒有確認出席',question:prompt+'canceled'},
 {label:'第二次已確認出席不足而流會',question:prompt+'failed'}
 ]}:{})};
}
if(typeof module!=='undefined'&&module.exports)module.exports={route,routeSpoken};
else {root.verifiedCooperativeSecondFailureVote=route;root.verifiedCooperativeSpokenFailureVote=routeSpoken;}
})(typeof window!=='undefined'?window:globalThis);
