(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>law('人民團體法','D0050091',n),g=n=>law('人民團體會務輔導辦法','D0020094',n),m=n=>law('民法','B0000001',n);
// Explicit court-registered civil association: voluntary departure is not expulsion.
function registeredNotice(q,prior){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>245||/合作社|信合社|公會|工會|財團法人|基金會|農會|漁會|被公司開除|解散|清算|勸募|正在法院送件|(?:還沒|沒有|未辦|尚未|不曾).{0,7}(?:法院)?(?:法人)?登記|僅縣府立案|只有縣府立案|不是.{0,5}法院登記/.test(t))return null;
 if(!/協會|社團法人/.test(t)||!/法院.{0,10}(?:登記|有登記)|已(?:完成|辦妥)法人登記|(?:經|有)法院的法人登記/.test(t))return null;
 const u=t.replace(/(?:不是|並非|不問)(?:大會|理事會)?(?:把我|我被)?(?:除名|開除)(?=[,，。;；、]|$)/g,'');
 const follow=prior===true&&/^(?:只改|更正|補充)/.test(u)&&/同一個|原本|同一件|預告/.test(u);
 if((!follow&&!/退會|退社|自己退出|自願離開|不想繼續當會員/.test(u))||/我被除名|已被除名|團體要除名|強制退會|辦理除名|同意除名|被除名/.test(u))return null;
 const clean=u.replace(/(?:不是|並非|不是要)[0-9一二兩三四五六七八九十]+個?月(?:整)?/g,'');
 const ns='([0-9]{1,2}|[一二兩三四五六七八九十]{1,2}|半)';
 const a=clean.match(new RegExp('提前(?:要|須)?'+ns+'個?月'))||clean.match(new RegExp('(?:預告|通知|退會|退社)(?:期|期限|時間|是|為|改成|約定|要|須|提前|的|寫){0,8}'+ns+'個?月'))||clean.match(new RegExp('(?<![0-9])'+ns+'個?月前(?:先)?(?:說|通知|告知|講|預告|書面提出|提出退會書|提出申請)'));
 if(!a)return null;
 const n=/^\d+$/.test(a[1])?+a[1]:a[1]==='半'?0.5:a[1]==='十'?10:a[1].startsWith('十')?10+'〇一二三四五六七八九'.indexOf(a[1][1]):'〇一二三四五六七八九'.indexOf(a[1].replace('兩','二'));
 if(!Number.isFinite(n)||n<=0)return null;
 const extras=/會費|退款|退費/.test(u),vote=/計票|投票|出席|名冊/.test(u);
 const summary='法院已登記的社團法人，民法第54條的退社預告期最多六個月。你說的 '+n+' 個月'+(n>6?'已超過這個上限，不能用超過法定上限的期間擋住退社。':'沒有超過預告期上限；不代表已能確定哪天生效。');
 const steps=[['自願退社，不是大會除名','原則上社員可隨時退社；章程得依法約定事務年度終了或預告期滿才退社，不能把自願退出一律改成必須大會決議除名。留存書面送達證明，再按有效章程、送達及合法預告期間核對生效日；送達日期不一定就是退社生效日，不憑聊天文字或尚未查證的日期猜。']];
 if(/送達(?:證明|留|要怎麼)|留下.{0,6}證明|如何.{0,6}送達|掛號回執/.test(u))steps.push(['留下可核對的送達證明','把書面退會聲明交給協會有權收件的窗口，保留與原件一致的副本、收文章或郵寄回執，能核對交付對象和收件日期；是否生效另依合法的章程條件判斷。不需把回執或完整個資貼上網。']);
 if(vote)steps.push(['會籍生效日與當次名冊分開核對','退社確已生效，就不能以舊名冊、舊委託繼續計為該會有效會員或行使表決；仍在籍時依當次名冊與資格審定，不先自行刪除。']);
 if(extras)steps.push(['已繳會費不保證全數退還','退費另看款項性質、合法章程與退費原則；如有退費需要，依社會團體財務處理辦法第14條由理事會訂原則並提大會通過。可向協會索取適用原則，對照收據，不能因退會就直接判定一定退費。']);
 return {direct:true,guarded:true,category:'法院已登記之社團法人｜自願退社',title:'退社預告不能超過六個月',summary,steps,refs:[m(54),m(95),p(12),...(vote?[p(16),g(10)]:[]),...(extras?[law('社會團體財務處理辦法','D0050097',14)]:[])],questionState:{focus:'registered-voluntary-withdrawal-notice',domain:'registered-voluntary-withdrawal-notice'}};
}
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>205||!/協會|社會團體/.test(t)||/合作社|工會|公會|公司|基金會|農會|漁會|管委會|罷免|清算|解散|勸募/.test(t))return null;
 if(/退會(?:書|申請|聲明)|(?:提交|遞|送|寄).{0,6}退會/.test(t)&&/投票|表決|出席|會員名冊/.test(t)&&/不收|不決議|還沒|拒收|不接受|有收到|已收到|已簽收|已生效|有回執|沒回執|送達不明|無法確認/.test(t)&&!/除名|會費|退款|退費|任期|候選人|已重新入會/.test(t)){
  const effective=/已(?:確認|正式)?生效|確認已退會/.test(t)&&!/未生效|不確定/.test(t);
  const received=!effective&&/確定.{0,5}(?:收到|送達)|已簽收|收文證明|已收到|有回執/.test(t)&&!/不確定|沒回執|無法確認/.test(t);
  const uncertain=!effective&&!received;
  const step=['先分送達、有沒有生效、和理事會是否處理','退會是會員表達退出意願。先核對實際送達證明、章程規定及生效日期；沒有理事會紀錄不能直接斷定已退會，也不能一律說沒開會就不能退。書面意思表示一般依民法第95條看通知是否到達；社團法人另核第54條與章程可能的退社時點，不把簽收日直接當成必然生效日。'];
  const vote=['大會投票：會員資格和審定名冊都要核對','人民團體法第16條的表決及選舉權屬會員（會員代表）。已確定退會生效就不能再以先前會員身分投票；會員身分仍有效者，還要核對大會出席資格、名冊及權利是否受限制。若有爭議，先在會前書面請協會核對，保留答覆，必要時向主管機關查證，不憑一張退會書或舊名冊逕行投票。'];
  const roster=['會員名冊：依已確認的會籍異動更新','會務輔導辦法第10條要求平時更新會籍，並於大會15日前審定及造具應出席名冊。請協會核對送達與生效證明並依規定處理更正，保留異動日期及依據；還有爭議時，不只因傳言或未核對的退會書就逕自刪名。'];
  return {direct:true,category:'協會｜退會送達、投票與名冊',title:'退會書送達和生效不同，大會資格不能只看舊名冊',
   summary:effective?'既已確認退會生效，不再以舊會員身分投票；請協會按生效日期更新會籍及名冊。':received?'已收到退會書，但須另外核對有沒有生效；不能只憑簽收、理事會尚未處理或名字仍在名冊，就判定可否投票。':'先確認退會書有沒有送達及退會是否生效。理事會沒有處理，不等於已退會或一定不能退；大會名冊與表決權也要一併核對。',
   steps:[step,vote,roster],refs:[p(12),p(16),g(10),m(95),m(54)],questionState:{focus:'compound'},
   ...(uncertain?{choiceHeading:'退會書目前確認到哪一步？',choices:[
    {label:'協會已收到，但生效不清楚',question:'協會已收到我的退會書但未決議，我可否出席會員大會投票？名冊怎麼處理？'},
    {label:'退會已確認生效',question:'協會確認我的退會書已生效，我還可否出席大會投票？會員名冊怎麼更新？'}
   ]}:{})};
 }
 if(!/會址|登記地址/.test(t)||!/搬|遷|異動|變更|新會址/.test(t)||!/章程.{0,6}(?:已改|改了|改過|改完|修改|變更|修正)|(?:修改|修正|變更).{0,4}章程|修章/.test(t)||!/沒報|沒送|未報|漏報|忘.{0,4}(?:報|送)|只報|不用報|未核備|還沒核備/.test(t)||/沒有搬|沒搬|會址.{0,5}(?:未變|不變|没变)|章程(?:沒改|沒修|未改)|修章還沒通過|想先修章/.test(t))return null;
 const notice=/通知|會員大會|理事會議/.test(t)&&/已發|已寄|也寄了|通知.{0,4}寄了|先前.{0,4}通知|舊通知/.test(t);
 const venueSame=/(?:開會|大會)?(?:地點|場地|會場).{0,6}(?:沒換|不變|未變|沒變|沒改)|(?:開會|大會).{0,8}(?:原地點|原會場|原場地)/.test(t)&&!/會場也改|地點也改/.test(t);
 const move=['會址變更，另由理事會決議後備查','依人民團體會務輔導辦法第8條，實際搬遷團體登記會址，先有理事會通過，報原立案主管機關備查。可備新址、決議紀錄及依承辦要求的證明；做了會址備查不等於章程異動也已核備。'];
 const charter=['章程已改，另報章程異動核備','依人民團體法第54條，完成章程異動後30日內報主管機關核備。若漏報，儘速拿會員（會員代表）大會決議、修正條文及對照表向縣府確認補報。若章程只是草案尚未依法通過，先按第27條處理，不把已搬遷或已送會址當等同已修章。'];
 const venue=['如果原會議通知也受影響，另核對會議地點',(venueSame?'依您說的大會仍在原地點，如果其他通知事項也沒變，不必只因登記會址搬遷而重發開會通知。':'先確認已發通知的會場有沒有跟著變。')+'如果會場沒變，不因協會會址搬家就把通知的會場改掉；若會場已變，應更正官方或會員收到的舊資料、通知應出席者；大會一般15日前通知，快到開會日應查補正或改期。不把會址備查當作會議通知。'];
 return {direct:true,category:'協會｜章程核備及會址備查',title:'章程已改且會址已搬，不能只報新會址',
  summary:'章程異動要核備，實際會址異動另由理事會通過報備查，兩項不能互相取代。若都要送，可請同一承辦確認是否同件檢送，但不能漏掉其中一項。',steps:[charter,move,...(notice?[venue]:[])],refs:[p(12),p(27),p(54),g(8),...(notice?[g(10)]:[])],questionState:{focus:'compound'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,registeredNotice};return;}
root.verifiedAssociationWithdrawalAndFiling=route;
root.verifiedRegisteredWithdrawalNotice=registeredNotice;
})(typeof window!=='undefined'?window:globalThis);
