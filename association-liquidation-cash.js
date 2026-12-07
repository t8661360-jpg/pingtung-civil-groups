(function(root){
'use strict';
const law=(title,code,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const people=law('人民團體會務輔導辦法第27條：解散清算','D0020094',27);
const minutes=law('人民團體會務輔導辦法第12條：會議紀錄','D0020094',12);
const civil={title:'民法第37至44條：清算人、法院監督、清算賸餘',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=B0000001'};
const company=law('公司法第327條：債權公告及通知','J0080001',327);
const grant={title:'屏東縣政府對民間團體補助經費作業要點第8點之一',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454#page=3'};
const fundraising=law('公益勸募條例第22條：解散時未用勸募財物','D0050138',22);
const fees=law('社會團體財務處理辦法第14條：會費與退費','D0050097',14);
const choices={yes:'已辦法院社團法人登記',no:'只有立案，未辦法院法人登記'};
function cashRoute(q,previous){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const activity=root.verifiedSingleActivityWithoutDissolution?.(q);
 if(activity)return activity;
 const early=/^(?:更正|同一團體|換題|兩(?:案|個協會|邊))/.test(raw)&&/解散|清算/.test(raw);
 const actors=early&&root.verifiedPostDissolutionActors?.(q,previous?.actors);
 if(actors)return {...actors,associationLiquidationCashContext:{q:raw,actors:actors.liquidationPathContext}};

 if(!raw||raw.length>385)return null;
 const sel=raw.match(/^櫃檯確認清算登記:(yes|no)$/)?.[1];
 const base=sel?previous?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問)(?:一般|普通|信用)?(?:合作社|信合社|公會|工會|公司)(?=[，。！？、；]|$)/g,'');
 if(/合作社|信合社|公會|工會|基金會|財團法人|公司|農會|漁會|破產|欠薪|薪資|解散.{0,8}(?:門檻|幾票)|反對票|同意票|委託投票|書面表決|年報|取消活動|不是要解散|不是解散|沒有解散|不打算解散|尚未決議解散|不解散|不清算/.test(t))return null;
 const grantCash=/補助.{0,12}(?:剩|沒用|未用|餘款|結餘)|(?:剩下|未用完|沒用完).{0,11}補助/.test(t);
 const grantFollow=previous?.q&&!sel&&/^(?:那|如果|所以|補充|這筆)/.test(t)&&grantCash&&!/另問|換一題|新題/.test(t);
 if(grantFollow)return make('補助結餘不能直接捐給別的協會','如果這筆確實是屏東縣一般民間團體補助未使用的餘款，要依規定繳回原補助機關，不能當成協會的錢再轉捐。',[['先對帳再繳回','請依核定函分開已實支待核銷、未使用補助和自籌款，向原補助機關核對應繳回的金額與方式。其他專案依核定條件；不要直接把整筆銀行存款當成補助餘款。']],[grant],previous);
 const group=/協會|人民團體|社會團體|社團法人/.test(t);
 const dissol=/解散|清算/.test(t);
 const liquidator=/清算人|誰.{0,5}(?:清算|出面|跑銀行)|誰去跑銀行/.test(t);
 const money=/錢|財產|押金|債務|會費|補助|存款|銀行|捐款/.test(t);
 const certainCorrection=/更正|講錯|說錯/.test(t)&&/不是未登記|不是沒登記|並非沒有登記/.test(t)&&/有法院(?:社團)?法人登記|已辦(?:法院)?(?:社團)?法人登記/.test(t);
 const notSure=/不確定|不知道|不清楚/.test(t)&&/法院|法人/.test(t);
 const novel=liquidator&&money||liquidator&&notSure||certainCorrection;
 if(!group&&!certainCorrection||!dissol||!novel)return null;
 const yes=/(?<!沒)(?:已(?:經)?(?:辦|完成|有)?|有(?:辦)?)法院(?:社團)?法人登記|已辦社團法人登記|公益社團法人/.test(t)||certainCorrection;
 const no=/未(?:曾)?辦(?:法院)?(?:社團)?法人登記|沒(?:有)?辦(?:法院)?(?:社團)?法人登記|沒有法院法人登記|只(?:有)?立案|不是社團法人/.test(t);
 const reg=sel||(certainCorrection?'yes':notSure||yes&&no?null:yes?'yes':no?'no':null);
 const done=/(?:已經|已)解散|依法.{0,10}決議解散|大會(?:已)?決議解散|已進入清算|正清算/.test(t);
 const noAssembly=/大會.{0,8}(?:無法|不能|沒辦法|開不成)/.test(t);
 const appointYes='有法院社團法人登記：民法第37、38條原則由董事（協會的理事）清算，不只有理事長；章程另定或總會另有決議時照該規定。仍不能確定清算人時，由法院依法選任。';
 const appointNo='只有立案、沒有法院社團法人登記：依會務輔導辦法第27條先看章程或有效大會決議；章程沒指定，或大會無法召開時，由理事長或章程所定代理人擔任；無法產生時由原主管機關選任。';
 const steps=[['誰來清算',reg==='yes'?appointYes:reg==='no'?appointNo:appointNo+' '+appointYes]];
 if(!done&&noAssembly)steps.unshift(['先確認團體是否已依法解散','只有大會開不成，不表示團體已解散。若尚無有效解散決議或主管機關處分，先向原主管機關確認；這裡的清算人規則適用於已依法解散後。']);
 if(reg!=='no')steps.push(['報法院與報縣府是兩件事','依法由章程或總會決議解散的法人，董事應於15日內向法院報告；主管機關撤銷許可或命令解散的，由主管機關同時通知法院。原主管機關需要的大會紀錄等文件另行報送，會員大會紀錄依第12條於閉會後30日內備查，不要等待其中一邊而錯過另一邊。']);
 if(reg!=='yes')steps.push(['未辦法院法人登記時，向原主管機關確認','不照搬法人法院15日的報告程序。原主管機關為屏東縣政府時，向縣府查本案解散與清算結案文件；有舉行大會的會議紀錄依第12條在閉會後30日內備查，這不是清算終結一律30日。']);
 if(money)steps.push(['銀行的錢不是全都能領走','由依法有權的清算人憑其身分及銀行要求的必要文件接洽。先造冊核對存款、借支及租約押金是應收或應付、廠商債務與各筆限制款項；依適用程序公告催報債權並另通知明知的債權人，不能先把帳戶領光、結清或分錢。按民法準用清算程序時，債權受理／清償時間依規定，不因是會員或熟識廠商就先付。']);
 if(grantCash||/補助/.test(t))steps.push(['未用完補助不屬於可分配賸餘','適用屏東縣民間團體補助要點第8點之一的賸餘補助應繳回；已花但未核銷與未花餘款分開，按核定函向原機關對帳，不先轉贈、分給會員或當作自籌。']);
 if(/指定用途|勸募/.test(t))steps.push(['指定捐款另查來源和條件','核對捐贈約定和指定用途，不自行改用途。若屬依法辦理的公益勸募，解散時的未用勸募財物另依公益勸募條例第22條退還；難以返還須經主管機關認定後繳交，不把所有捐款一概視作勸募款。']);
 if(/會費/.test(t))steps.push(['已繳的會費不會因解散自動退還','依法核對是否真的有退費請求，依章程和理事會訂定、經會員大會通過的退費原則處理；不得拿補助或清算賸餘當退費發給會員。']);
 if(money)steps.push(['清償後才能定賸餘歸屬','盤點、處理限制款及依法清償後，依適用法規、章程或有效大會決議，把賸餘交給有權受領者。章程若指定地方自治團體，請按合法有效內容移交。已辦法人登記且沒有特別法律、章程規定或有效大會決議時，民法第44條以法人住所所在地的地方自治團體為受領人；公益法人不得把賸餘交給自然人或營利團體。不能看到銀行有餘額就分給會員。']);
 const summ=(reg==='yes'?'你說的是已辦法院法人登記的協會。清算人原則是理事，章程或大會另有安排才例外。':reg==='no'?(done||!noAssembly?'沒有法院法人登記時，先按章程或有效大會決議找清算人；沒有其他人選時找理事長或章程代理人。':'大會開不成，不等於已依法解散。若已依法解散，按章程及原主管機關規定找清算人。'):'清算人看你有沒有法院法人登記；不是先去銀行領錢。兩種程序分開，清債並核對限制款後才看賸餘歸誰。');
 const c={q:base};
 return make('協會解散：清算人、銀行款項與賸餘分開看',summ,steps,[people,minutes,civil,...(money?[company]:[]),...(/補助/.test(t)?[grant]:[]),...(/指定用途|勸募/.test(t)?[fundraising]:[]),...(/會費/.test(t)?[fees]:[])],c,reg?null:'有沒有辦過法院社團法人登記？');
}
function make(title,summary,steps,refs,context,ask){
 return {direct:true,category:'協會解散｜清算人及帳上款項',title,summary,steps,refs,associationLiquidationCashContext:context,questionState:{focus:'cross-association-liquidation-cash'},...(ask?{choiceHeading:ask,choices:Object.entries(choices).map(([k,label])=>({label,question:'櫃檯確認清算登記:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={cashRoute};return;}
root.verifiedAssociationLiquidationCash=cashRoute;
})(typeof window!=='undefined'?window:globalThis);
