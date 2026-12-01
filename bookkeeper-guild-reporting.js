(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>380)return null;
 const clear=/^(?:換一題|換題|另案|另問|新題|換個問題)/.test(raw);
 const follow=!clear&&!!prior&&/^(?:補充|更正|那|所以|再問|如果)/.test(raw);
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:協會|商業同業公會|工業同業公會)[，,、；;]?(?:而是|是)?/g,'');
 const exact=/記帳士(?:的)?公會|記帳(?:及|和|與|暨)(?:報稅)?代理人(?:的)?公會|記帳報稅代理人公會/.test(t);
 if(!exact&&!follow)return null;
 if(/醫師公會|律師公會|地政士公會|工業同業公會|商業同業公會|會計師公會|合作社|工會/.test(t)&&!exact)return null;
 if(/(?:已|確定|不慎|遭).{0,7}(?:外洩|洩漏|流出)|寄錯.{0,8}(?:名冊|簡歷)|已上網公開/.test(t))return null;
 if(!/改選|補選|選出|理監事|理事監事|簡歷冊|名單|名冊|會議紀錄|開會時間|報|送|縣府|財政部|國稅局|期限/.test(t))return null;
 if(/(?:個人|我本人|事務所).{0,10}(?:執業|登錄|遷址|變更地址|停業)/.test(t)&&!/公會.{0,10}(?:改選|理事|監事|大會)/.test(t))return null;
 const agent=/記帳(?:及|和|與|暨)(?:報稅)?代理人(?:的)?公會|記帳報稅代理人公會/.test(t)||!exact&&prior?.agent;
 const steps=[['哪些資料應申報','包括當選理事、監事簡歷冊，會員大會或理事會、監事會的開會時間、地點及會議紀錄，以及提議、決議事項；章程與會員名冊、入退會也在同條的申報範圍。'],
 ['先確認兩邊各自的窗口與送件方式','若是屏東縣級公會，所在地的人民團體主管機關是屏東縣政府；《記帳士法》所稱主管機關是財政部。不要只送縣府就算兩邊都已申報。承辦科室、財政部是否有指定收件單位、方式及各項期限，按兩邊公布或正式回覆確認；第25條本身沒有直接列出統一日數。']];
 if(/公開|個資|名冊|簡歷/.test(t))steps.push(['申報不等於公開','依各機關指定方式提供法定必要資料；不要把完整簡歷冊或會員名冊貼到網站或群組。看到有人已誤寄或公開時，再依實際情況查處理規則。']);
 if(/印信|圖記|印章|拋印/.test(t))steps.push(['新舊任印信交接另辦','列清冊、保留催交和缺件紀錄，向原立案機關核對補發或圖記程序；這件事不等於改選資料已報，也不授權自己沿用舊印。']);
 return {direct:true,category:'自由職業公會｜改選申報',title:'記帳類公會：所在地主管機關與財政部都要申報',
 summary:(agent?'記帳及報稅代理人公會，依記帳士法第35條準用第25條。':'記帳士公會的改選資料，適用記帳士法第25條。')+'不能只報縣府：要向公會所在地的人民團體主管機關，以及財政部兩邊申報。其他自由職業公會先查各自的專業法，不能一律比照。',
 steps,refs:[ref('記帳士法第25條：應申報事項與兩類機關','G0340110',25),ref('記帳士法第3條：專業主管機關','G0340110',3),ref('人民團體法第3條：地方團體主管機關','D0050091',3),...(agent?[ref('記帳士法第35條：報稅代理人公會準用','G0340110',35)]:[])],questionState:{focus:'compound'},bookkeeperReportingContext:{agent},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedBookkeeperGuildReporting=route;
})(typeof window==='object'?window:globalThis);
