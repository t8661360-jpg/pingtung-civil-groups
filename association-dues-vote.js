(function(root){
'use strict';
const p=n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n});
const refs=[p(12),p(14),p(15),p(27),
 {title:'人民團體選舉罷免辦法第5條：改選名冊',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=5'},
 {title:'社會團體財務處理辦法第14條：會費繳納',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=14'},
 {title:'內政部：會員未逾期繳費與除名',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256675'},
 {title:'內政部：章程明訂欠費視為退會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256721'}];
function duesVote(question,previous){
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>340)return null;
 const clean=s=>s.replace(/(?:不是|並非|不問|不涉及|不討論)(?:在問|指|一般|普通|職業|商業|工業|信用)?(?:合作社|信合社|公會|工會|農會|漁會)(?=[，。！？、；]|$)/g,'');
 const t=clean(raw);
 if(/合作社|信合社|公會|工會|農會|漁會|商業會|政黨|公司|會員死亡|法院判決|教師會/.test(t))return null;
 const assoc=/協會|社會團體|社團法人|民間社團/.test(t);
 const vote=/選[舉票權]|投[票權]|表決|改選|選理事|選監事|[選名]冊|會員名單|刪名|刪掉|沒名字|不給票|領票/.test(t);
 const dues=/會費|欠繳|欠費|沒繳|未繳|晚繳|補繳|遲繳|繳費|繳錢/.test(t);
 const harm=/停權|停.{0,2}選權|除名|自動退會|視為退會|不算會員|取消資格|喪失.{0,4}資格|刪名|刪掉|不給票|沒名字|沒在名單|名冊沒有|沒投票權|不讓.{0,4}投|不能投|不能選/.test(t);
 const noOver=/沒到期|未到期|還沒到(?:期|繳費|截止)|沒逾期|未逾期|繳費日還沒到|繳費期限還沒到|繳款日還沒到/.test(t);
 const disc=/除名/.test(t);
 const auto=/視為.{0,2}退會|視同退會|自動(?:退會|出會)|欠.{0,8}才退會/.test(t);
 const suspended=/停權|停.{0,2}選權|喪失選舉權|無選舉權/.test(t);
 const late=/晚繳|只晚|逾期|遲繳|拖了|欠費/.test(t)&&!noOver;
 const voluntary=/聲明退會|本人(?:主動|書面)退會|自己.{0,4}提出退會/.test(t);
 const next=previous?.kind==='association-dues-vote'&&!assoc&&/^(?:那|如果|所以|補充)/.test(t)&&/(?:會費|補繳|補交|繳清|補錢|停權|名冊|領票)/.test(t)&&!/(?:另問|新題|換題|換個|地址|報稅|財報|預算|通知|章程修正)/.test(t);
 if(!next&&(!assoc||!vote||!harm||(!dues&&!disc&&!suspended)||voluntary&&!dues))return null;
 const expelledByBoard=disc&&/(?:理事會|總幹事|理事長).{0,16}(?:除名|刪)/.test(t);
 const steps=[];
 if(auto)steps.push(['欠到章程規定的期間，才判斷是不是已退會','章程有合法、明確的自動退會規定，才按章程和內政部函釋核對欠費期間、適用條件及會籍異動程序。若已符合且退會已生效，才不再以會員身分列冊、投票；仍未到章程門檻，不得按這一條當作已退會。也不能把它套用到沒這條章程的協會。']);
 if(noOver||late)steps.push(['先核對繳費期限和章程','會費標準和繳納方式依章程。繳款日還沒到，不是逾期，不得單用這個理由扣選權或刪名；若只是晚繳，核對章程有沒有獨立、合法的停權規定，及何時生效、如何恢復，不可把遲繳直接當成失去會籍。']);
 if(disc||!next)steps.push(['紀律除名須由會員大會決議，不是理事會說了就算','依人民團體法第14、27條，違反法令、章程或不遵守大會決議，並且危害團體情節重大，才可能由會員或會員代表大會除名。適用一般人民團體法門檻時，大會須有會員或會員代表過半數出席，出席者三分之二以上同意；理事會審定名冊不等於能代替大會作成紀律除名。沒有合法除名、也沒有其他會籍終止事由，就不因此刪名。']);
 if(/補錢|補繳|補交|繳清|要求|怎麼辦|名[冊單]|刪|早|投票|改選/.test(t)||next)steps.push(['補繳、看名冊與書面更正','可以依章程補繳確實應繳的款、保存收據，向理事會書面請求查閱及說明異動或限制依據；有誤就請在選舉前更正。仍要核對章程、會籍狀態及當次資格審定，補繳不保證自動恢復本次投票資格。有爭議且選舉在即，宜及早攜章程、繳費與往來紀錄向主管機關確認，不在這裡貼別人的會員名冊或聯絡資料。']);
 steps.push(['還是會員，就不要用刪名取代權利註記','依人民團體選舉罷免辦法第5條，理監事或會員代表的改選、罷免，由理事會在開會15日前審定會員資格、造冊，提供會員閱覽。仍具會員資格但依法無選舉權、被選舉權或罷免權，要在姓名下註明，並非刪掉整筆；有選舉權者依法參與。會員閱覽不等於對外公開。']);
 const lead=next?'可以按章程補繳並保留收據，但先核對是否真的欠費，以及本次選舉的資格有沒有合法受限制。':auto&&disc?'把三種情況分開：達到章程退會條件的先查是否已生效；只晚繳而未達條件的不因此退會；理事會不能自行作成紀律除名。':noOver?'會費還沒到期，不能把會員當欠費刪名或不給票。停權跟除名不是一回事。':auto?'只晚繳而未達章程所定退會期間，不能按那條從會員名冊刪名；有沒有合法停權規定要另外查。':expelledByBoard?'理事會不能自行作成紀律除名；還是會員的話，先核對名冊和有無合法選權限制。':'會員資格與投票權是兩件事。仍然是會員，即使合法停權，也不能把他的姓名從名冊整筆刪掉。';
 return {direct:true,category:'社會團體｜會費、名冊與選權',title:'先看有沒有失去會籍，再判斷本次選權',summary:lead,steps,refs,associationDuesVoteContext:{kind:'association-dues-vote'},questionState:{focus:'cross-association-dues-vote'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={duesVote};return;}
root.verifiedAssociationDuesVote=duesVote;
})(typeof window!=='undefined'?window:globalThis);
