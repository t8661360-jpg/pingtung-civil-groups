(function(root){
'use strict';
const src=n=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
const first=/第(?:一|1)次[^。；;！？!?]{0,30}(?:流會|出席不足|人數不夠)/;
const second=/第(?:二|2)次/;
const prompt='櫃檯確認合作社第二次:';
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
if(typeof module!=='undefined'&&module.exports)module.exports={route};
else root.verifiedCooperativeSecondFailureVote=route;
})(typeof window!=='undefined'?window:globalThis);
