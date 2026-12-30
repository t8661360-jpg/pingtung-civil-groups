(function(root){
'use strict';
/* 2026-12-26 社區發展協會的決算、預算等財務報表要送哪裡：同一套說法。
   原本同一件事，問法不同就答「先找公所」「報縣府備查」「文件送到縣府社會處」「先洽公所確認」，或出選單、難倒小屏。
   依據：社會團體財務處理辦法第11條（期限、程序、報主管機關備查）、第12條（四張表）、人民團體法第34條（決算先送監事會）、第3條（在縣是縣政府）、
   社區發展工作要點第17點（財務處理適用人民團體法）。
   法規只寫「報主管機關」，沒有寫要先經過公所；「先送公所、公所轉縣府」是本縣的收件方式，要改的話改 WHERE，
   round-fixes.js 裡另外四則社區的答案、prepare.js 的社區年度計畫、index.html 的 c-plan 也要一起改（測試會檢查）。
   這個檔接在 gapAnswer 最前面（和 backlog-answers.js 同一個做法）。測試：test-20261226-community-finance.cjs */
const WHERE='送所在地的鄉鎮市公所，由公所轉縣府備查';
const LAW='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=';
const P=n=>({title:'人民團體法第'+n+'條',source:LAW+'D0050091'}),F=n=>({title:'社會團體財務處理辦法第'+n+'條',source:LAW+'D0050097'});
const CDP=n=>({title:'社區發展工作要點第'+n+'點',source:'https://dep.mohw.gov.tw/DOSAASW/lp-553-103.html'});
const TITLE='社區發展協會的決算、預算等財務報表：'+WHERE;
const answer=t=>({direct:true,guarded:true,strict:true,category:'社區發展協會',title:TITLE,
 summary:(/直接|(?:不|沒|免)(?:用|必|要|需要)?(?:先)?經過?|跳過/.test(t)?'請先送公所，不要直接送縣府。\n\n':'')+'送給協會所在地的鄉（鎮、市）公所，由公所轉送縣府備查。公所是收件和輔導的窗口，縣府是主管機關。\n\n'
  +'要送的是：上年度的工作報告和會計報告（也就是決算，包括收支決算表、資產負債表、財產目錄、基金收支表），連同當年度的工作計畫和收支預算表（社會團體財務處理辦法第11條、第12條）。\n\n'
  +'什麼時候送：年度結束後三個月內由理事會編好，決算先給監事會審核（人民團體法第34條），再一起提會員大會通過，通過後就報備查。來不及開大會的，可以先經理事會和監事會通過，之後提大會追認，再報備查。\n\n'
  +(/大會.{0,4}紀錄|會議紀錄/.test(t)?'會員大會的紀錄，要在閉會後30日內報備查（人民團體會務輔導辦法第12條）。\n\n':'')
  +'要幾份、附哪些表，請先問公所的社區業務承辦人，或撥縣府總機 08-7320415 轉社會處。',
 statutes:[F(11),F(12),P(34),P(3),CDP(17)].concat(/大會.{0,4}紀錄|會議紀錄/.test(t)?[{title:'人民團體會務輔導辦法第12條',source:LAW+'D0020094'}]:[]),
 notes:['法規寫的是報「主管機關」，在縣是縣政府（人民團體法第3條），社區發展協會的財務也照人民團體法辦理（社區發展工作要點第17點）；先送公所，是本縣社區發展協會的收件方式。'],
 actions:[{label:'下載財務書表',view:'forms',sub:''},{label:'聯絡承辦',view:'contact',sub:''}],
 questionState:{focus:'community-finance-filing',domain:'social'}});
const norm=q=>String(q||'').normalize('NFKC').replace(/\s/g,'').replace(/臺/g,'台');
const COMM=/社區/;
const OTHER=/合作社|社員|公會|工會|農會|漁會|基金會|財團法人|管委會|管理委員會|一般協會|同鄉會|大樓|公寓|住戶|社區(?:大學|管理|照顧|巡守|據點)|據點|村里辦公處/;
const DOC=/財務|財報|結算|報表|決算|預算|資產負債表|收支(?:明細|報告)?表|財產目錄|會計報告|工作報告|年度(?:的)?(?:工作)?計畫|工作計畫|(?:年底|年度|每年|今年|去年|整年)的?帳/;
/* 問的是「送去哪裡、給誰」：有送的動作，而且有地點或單位 */
const SEND=/送|報(?!告|表|名|帳)|交|寄|繳|給|申報|呈|備查|核備|轉/;
const PLACE=/哪|誰|地點|公所|縣府|縣政府|社會處|主管機關|什麼(?:單位|機關|地方)/;
/* 另有答案的：補助核銷、稅、交接、沒報的後果、期限算法、內部審核、公開查閱、個別報表怎麼填 */
const NOT=/補助|核銷|結案|魅力|好讚|評鑑|勸募|募款|募捐|公彩|彩券|稅|法院|法人登記|交接|移交|前任|前理事長|卸任|新任|互推|沒報|沒有報|沒送|沒有送|沒交|沒有交|忘了|忘記|漏報|逾期|過期|來不及|不報|不送|不交|不給|不肯|拒絕|會怎樣|處分|罰|不簽|不蓋|蓋章|簽名|貪|挪用|不清|異常|質疑|檢舉|公開|查帳|會員(?:可以|能|要求|想)|給會員|向會員|跟會員|鄰居|居民|廠商|銀行|社區計畫|幹事|社工|會計師|保存|保管|遺失|不見|撤銷|解散|清算|結算申報|怎麼(?:填|寫|編|做|看)|範本|範例|格式|下載|哪些|幾張|幾項|有哪|哪(?:幾|一種)|哪一?年|誰(?:編|做|審|查|管|記|負責|簽|來)|哪天|超支|流用|追加|追認|修正|(?:通過|同意|審核)嗎|要不要(?:編|做|寫|訂|記|提|經)|活動(?:中心|計畫|費|成果)/;
function pick(q){
 const raw=String(q||'');
 if(raw.length<6||raw.length>60||/櫃檯[一-龥]{2,12}確認[:：]|^補充[:：]/.test(raw))return false;
 const t=norm(raw).replace(/[?？。!！~～]+/g,'');
 if(!COMM.test(t)||OTHER.test(t)||!DOC.test(t)||NOT.test(t))return false;
 const rest=t.replace(/報告|報表|財報|計畫/g,'');
 return SEND.test(rest)&&PLACE.test(rest);
}
function communityFinanceFiling(q){try{return pick(q)?answer(norm(q)):null}catch(e){return null}}
/* 「大會開完資料要送哪裡」問的是一整套，用「每年要報備查的事項」那一則（裡面財報的送法也是同一套） */
function yearly(q){const t=norm(q);return t.length<=40&&COMM.test(t)&&!OTHER.test(t)&&/大會|年會/.test(t)&&/資料|文件/.test(t)&&/(?:送|報|交|寄)(?:去|到|給)?(?:哪|誰|公所|縣府|縣政府)/.test(t)&&!/補助|核銷|改選|選舉|換屆|成立|通知|開會前|手冊/.test(t)?'社區發展協會每年要報什麼給公所':''}
if(typeof module!=='undefined'&&module.exports){module.exports={communityFinanceFiling,yearly,pick,WHERE,TITLE};return}
root.CommunityFinanceFiling={communityFinanceFiling,pick};
const prev=root.gapAnswer;
root.gapAnswer=function(q){
 const a=communityFinanceFiling(q);if(a)return a;
 const y=yearly(q);if(y&&typeof root.verifiedRoundAnswer==='function'){try{const b=root.verifiedRoundAnswer(y,{});if(b)return b}catch(e){}}
 return typeof prev==='function'?prev(q):null;
};
})(typeof window!=='undefined'?window:globalThis);
