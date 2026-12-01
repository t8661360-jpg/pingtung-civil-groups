(function(root){
'use strict';
const cite=(name,p,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
function associationChairFiling(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!/理事長/.test(t)||!/(當選|新任|新理事長|選出|選完|補選|換理事長)/.test(t)||!/(報|送|交|備查|核備)/.test(t)||!/(資料|文件|書表|附件|要附|要報什麼|報備什麼|報什麼|送什麼|交什麼)/.test(t))return null;
 if(/合作社|社區發展協會|公會|工會|基金會|公司|體育團體|農會|漁會|政黨|法人登記|法院|國稅局|銀行|印鑑|移交|交接|全國性|省級|視訊|罷免|成立大會|第1次成立/.test(t))return null;
 if(/不(肯|願意?)?(把|將).{0,12}(交|還|給)|不交|不給|不還|不肯交|拒交|扣著|扣住/.test(t))return null; /* 理解把關1201-40：「上一屆理事長不把資料交給新任」是前任不移交，不是新理事長報異動要附什麼 */
 return {direct:true,category:'改選與任期',title:'協會選出新理事長：30日內報異動，備妥理事會互選紀錄',
  summary:'一般協會是先由會員大會選理事，理事長再由理事互選，不是由會員大會直接選出（人民團體法第17條）。送件時先備妥載明互選結果的理事會紀錄，以及異動後的選任職員簡歷冊或負責人名冊。簡歷冊或名冊有異動，要在30日內報主管機關核備（第54條）。\n\n如果這次也召開了改選理監事的會員大會，大會紀錄另應在閉會後30日內報主管機關備查（人民團體會務輔導辦法第12條）。如果只補選理事長，先以這次實際召開的理事會紀錄確認補選結果，不要把它和整屆改選混在一起。\n\n如要申請理事長當選證明書，本站「書表下載 → 改選」有申請表。屏東縣實際還要哪些附件、幾份，請依最新書表並向縣府承辦確認；全國性團體的申報表不可直接套用。',
  statutes:[cite('人民團體法','D0050091',17),cite('人民團體法','D0050091',54),cite('人民團體會務輔導辦法','D0020094',12)],notes:[],
  actions:[{label:'下載改選書表',view:'forms',sub:'改選'},{label:'聯絡承辦',view:'contact',sub:''}]};
}
const generalRef=[cite('人民團體法','D0050091',54),cite('人民團體會務輔導辦法','D0020094',12),{title:'內政部台內團字第1030136171號函：社會團體選任職員異動屬備查性質',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256701'}];
function electionFilingCorrection(q,previous){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>440||/^(?:另問|換個問題|換一題|新題)|合作社|公會|工會|農會|漁會|基金會|公司|社區發展協會|公職選舉|候選議員/.test(t))return null;
 const association=/協會|社會團體|人民團體|已立案社團/.test(t);
 const officers=/簡歷冊|選任職員(?:資料|名冊|異動)|負責人名冊|理監事|理事|監事/;
 const prior=previous?.scope==='association-election-filing';
 const corrected=prior&&/^(?:更正|補充|不是|並非|那)/.test(t);
 const qualification=/(?:不在|未列|沒有|不具|欠缺).{0,8}(?:會員資格|有表決權名冊|合法會員|可選名冊)|當選前.{0,6}(?:尚未|沒|未曾)入會|投票當天.{0,14}(?:會員).{0,6}資格|(?:次高票|後一名).{0,7}(?:改|正取|遞補)/.test(t);
 if(corrected&&qualification&&/選票|當選|候補|次高票/.test(t)){
   return {direct:true,category:'一般協會｜改選資格與保全',title:'候選資格有爭議，不是一般補件',summary:'不要自行刪改原當選公告、把次高票寫成正取或拆開已封存的選票。先保全原始文件，查明該人在選舉當時的會員資格，以及主管機關來函究竟要求查明、更正，還是已作成處分。',steps:[
     ['留原件，分清誰有資格','保存封存票件、唱票紀錄、當時審定的選舉名冊、大會紀錄、原公布結果與主管機關函。理監事原則上由會員或會員代表中選出；不以事後補登會員改寫投票時的事實。'],
     ['會員選務異議與主管機關處分，是不同程序','出席參加選舉者可以當場提出，或從結果宣布之日起十五日內以書面向團體提出。團體收受後十五日內查明並書面回覆。如已收到正式函或處分，另查其理由、要求與救濟教示，不能用補件期間替代。'],
     ['名單如何處理，不先猜結果','是否要更正、由誰遞補或須另辦選舉，視原選舉事實、章程、適用法令及主管機關函的內容，不當然改列次高票。請拿原函與選務紀錄向原主管機關確認，不在此貼姓名或附件。']
   ],refs:[...generalRef,cite('人民團體法','D0050091',17),cite('人民團體法','D0050091',58),cite('人民團體選舉罷免辦法','D0050093',25),cite('人民團體選舉罷免辦法','D0050093',26)],questionState:{focus:'cross-association-election-filing-correction'},administrativeReliefContext:{scope:'association-election-filing'}};
 }
 if(/(?:不是|不用|不要|無須|並非)(?:在問|問|答|回答)(?:新任)?(?:理監事|理事|監事|選任職員)(?:當選|改選|異動)/.test(t))return null;
 if(!association||!officers.test(t)||!/(?:選任職員|簡歷冊|負責人名冊|改選|選出|當選|已改選)/.test(t)||!/補件|補正|補(?:寄|章|簽|頁)|缺(?:一頁|簽|章|附件)|少(?:一頁|簽|章)|欠(?:一頁|職員簽|簽|章|證明)/.test(t))return null;
 const substance=t.replace(/(?:不是|沒有|沒說|沒有說|未稱|並未)(?:縣府)?(?:已|正式)?(?:不予核備|駁回|撤銷|選舉有違法|投票違法|有爭議)/g,'');
 if(/正式駁回|不予核備|拒絕核備|撤銷|救濟教示|訴願|法院|不適格|並非只是補件/.test(substance)||qualification)return null;
 if(!/(?:只(?:是|通知|要求)?補件|少一頁|缺(?:章|戳|簽到|簽字|附件)|補章|欠(?:職員簽字|簽名|一頁)|補正通知|補件通知)/.test(t))return null;
 return {direct:true,category:'一般協會｜改選文件補正',title:'只是改選報件缺附件，先依函補正，不當然重選',summary:'如果函文只要求補齊改選文件，沒有認定選舉違法或撤銷結果，先在函上的期限內補交。缺頁、章戳或簽到影本不等於要再辦一次選舉。選任職員異動的報送，內政部函釋說明屬備查性質，不是縣府重新選一次。',steps:[
   ['先照正式函件期限補正','逐項核對缺件、繳交方式、截止日及收件機關，附原收件號和真實原始文件的適當副本。若資料不存在，向承辦說明實況；不要補造簽名、倒填日期或更改原始會議紀錄。'],
   ['兩個30日分開，與補件期限不必是同一天','人民團體法第54條：選任職員簡歷冊或負責人名冊發生異動，依法三十日內報主管機關核備。會務輔導辦法第12條：會員大會紀錄從實際閉會起三十日內報主管機關備查。不要改成從收到補件、收到回函或補件完成才算；函上補正期限另看，不能推定原兩個期限都會自動延長。'],
   ['留存原件；函文若另作認定就要分流','保留原選舉紀錄、當選名單、原來的報送及補件證明。如果函文不是單純補件，而是質疑候選資格、正式不予備查或撤銷決議，先按來函理由與救濟教示核對，不據此答案判定就任或換人。']
 ],refs:generalRef,questionState:{focus:'cross-association-election-filing-correction'},administrativeReliefContext:{scope:'association-election-filing'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports=associationChairFiling;module.exports.electionFilingCorrection=electionFilingCorrection;return;}
root.verifiedElectionFilingCorrection=electionFilingCorrection;
root.associationChairFiling=associationChairFiling;
})(typeof window!=='undefined'?window:globalThis);
