(function(root){
'use strict';
const p=n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n});
const refs=[p(12),p(14),p(15),p(27),
 {title:'人民團體選舉罷免辦法第5條：改選名冊',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=5'},
 {title:'社會團體財務處理辦法第14條：會費繳納',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=14'},
 {title:'內政部：會員未逾期繳費與除名',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256675'},
 {title:'內政部：章程明訂欠費視為退會',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256721'}];
const com=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
function commercialDues(t,prior){
 const cleaned=t.replace(/(?:不是|並非|不問)(?:一般)?(?:協會|社會團體|普通合作社|工業同業公會|職業工會)(?=[,:：，。！？；]|$)/g,'');
 if(/(?:不是|並非|不問)(?:商業同業公會|商業公會)|工業同業公會|職業工會|醫師公會|律師公會|信託業|證券商同業公會|銀行商業同業公會|聯合會|(?:欠|逾期未)繳|欠費|停權|退費|抵費|退會|免收|免繳/.test(cleaned))return null;
 const explicit=/商業(?:同業)?公會/.test(cleaned);
 const change=/調(?:漲|整|高|低|費)|提高|漲|多收|改.{0,7}(?:會費|標準|級距)|(?:會費|標準|級距).{0,7}(?:改|調)|追加|加收|新(?:費率|金額)/.test(cleaned);
 const unchanged=/(?:不是|沒有|不會|沒有要|不打算)(?:真要|要|再)?(?:調費|調漲|調整|加收|改標準)|單純(?:依|照)(?:現行)?章程|原標準|照舊/.test(cleaned);
 const regular=/會費|費率|繳款金額|按章程收|依章程收/.test(cleaned);
 const follows=prior?.kind==='commercial-dues'&&/^(?:那|更正|補充|所以|其實)/.test(t)&&!/換題|另外|另問|其他問題|協會|社會團體|合作社|工會/.test(cleaned)&&(regular||unchanged);
 if(!((explicit&&(regular||unchanged)||follows)&&(change||unchanged||/理事會.{0,10}(?:自行|拍板|決定|先收)|怎麼.{0,8}(?:收|算)|依(?:現行)?章程/.test(cleaned))))return null;
 const project=!unchanged&&/買|購置|添購|增加|辦|舉辦/.test(cleaned)&&/會所|設備|展覽|展會/.test(cleaned);
 const summary=unchanged?'只是依現行章程收，不必為照原標準收費再修章。先查最新有效章程、公司或行號適用的等級、以及這一期繳費通知。':project?'不能由理事會先加收再把結果交大會追認。若為買會所、增加設備或辦展覽而加收，應先由會員大會決議；若同時改了常年會費級距或繳法，另按修章程序。':'商業同業公會的理事會可先提案，不能先訂新常年會費、先收錢再讓大會追認。要改章程所定的級距標準或繳費方式，先由會員大會依法修章。';
 const steps=[['先分正常會費、臨時增收與修章','商業團體法第33條：公司或行號是會員，會員代表到大會行使代表權。常年會費按會員資本額並參照營業額分級，級數標準與繳費方式由章程訂定。依現行章程核出個別會員等級，不等於修改全會收費規則。購置會所、增加設備或辦展覽等要增繳的，應先經會員大會決議。']];
 if(unchanged){steps.push(['請核對三項資料','用最新有效章程和適用的會員級距核金額；按章程、有效決議與本期繳費通知找繳納期及截止日。若通知金額或日期與章程不一致，先請公會書面說明，不把新額當應繳。']);}
 else {steps.push(['要改章程：兩道三分之二都要算','依商業團體法第29條，會員代表全體至少三分之二出席，出席代表至少三分之二同意。依公會層級向其主管機關辦理章程異動及需要的會議文件，縣級公會找縣政府；先確認適用報送及新額生效條件再實施，不把大會表決、機關收件和生效當同一件事。']);}
 return {direct:true,category:'商業同業公會｜常年會費',title:unchanged?'照現行章程收：看級距與本期繳費通知':'要改會費，不是理事會先收再追認',summary,steps,refs:[com(6),com(15),com(21),com(29),com(33)],associationDuesVoteContext:{kind:'commercial-dues'},questionState:{focus:'cross-commercial-dues'}};
}
function duesVote(question,previous){
 const raw=String(question??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>340)return null;
 const commercial=commercialDues(raw,previous);if(commercial)return commercial;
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
// Known attendance for a plain association's dues increase/change. Keep
// election, expulsion, professional groups and corporate thresholds separate.
function duesAssemblyChange(question,prior){
 const raw=String(question??'').normalize('NFKC').replace(/\s+/g,'');
 if(!raw||raw.length>390)return null;
 const t=raw.replace(/(?:不是|並非|不問)(?:普通|一般)?(?:合作社|公會)(?=[，,；;。？！!?]|而是)/g,'');
 if(!/協會|社會團體/.test(t)||/合作社|信合社|公會|工會|農會|漁會|公司|除名|罷免|選舉|改選|法院登記|社團法人|理事會(?:只|才|到了|有|開|決議).{0,6}(?:人|位|席|票)/.test(t))return null;
 const continuation=prior?.kind==='dues-assembly-counts'&&/^(?:更正|補充|再更正)/.test(t)&&/同樣|同一/.test(t)&&!/另問|換新|新題/.test(t);
 if((!/入會費|常年會費|會員費|會費/.test(t)&&!continuation)||!/調(?:漲|整|高|降)|提高|漲|加收|增收|增加(?:常年|會員|入)?會費|拉高|新(?:的)?(?:會費|金額|費率|錢|數字)|正式修章議案|改.{0,7}(?:會費|費額)|(?:會費|章程).{0,8}(?:想改|要改|固定金額要修正)/.test(t))return null;
 if(!/大會|開會|有效出席|實到|表決|舉手|票數|(?:[票人位個]|人舉手)(?:都)?(?:贊成|同意|說好|說要|點頭)|(?:[0-9一二兩三四五六七八九十百]+)(?:位|人|名|個)(?:人)?(?:有)?(?:到|來)|(?:來|到)(?:剛好|正好)?一半/.test(t))return null;
 const body=t.replace(/(?:不是(?:說)?|並非)(?:有)?[\d一二兩三四五六七八九十百千零〇]+(?:人|位|名|個)?(?:(?:有)?(?:來(?:開會)?|出席|到場|到))?(?=[，,。；;])/g,'');
 const digits='[0-9一二兩三四五六七八九十百千零〇]{1,6}';
 function num(z){
  if(/^\d+$/.test(z))return +z;if(!z)return 0;
  let a=0,n=0;for(const k of z){const u={十:10,百:100,千:1000}[k];if(u){a+=(n||1)*u;n=0;}else{const v='零一二三四五六七八九'.indexOf(k);n=k==='兩'?2:k==='〇'?0:v;}}
  return a+n;
 }
 const pick=patterns=>{for(const p of patterns){const m=new RegExp(p.replaceAll('#','('+digits+')')).exec(body);if(m)return num(m[1]);}return NaN;};
 const total=pick([
   '會員(?:代表)?大會(?:全體|共有|總共|有)?#(?:名|人|位|個)(?=(?:只)?(?:來|到))',
   '(?:全體|全部|全會|應到|會員(?:總共|共有|合計|有|共|共計)?|總共|共有|一共有|協會[，,]?(?:目前|全體|總共|一共有|共有|大會|有|共){1,4})#(?:名|人|位|個)(?:有效|具表決權|有表決權)?(?:的)?(?:會員|人|個)?',
   '#(?:名|人|位|個)(?:有效|有表決權|具表決權)?(?:的)?會員[，,；;。]',
   '全體#個會員'
 ]);
 let here=pick([
   '(?:實到|實際(?:出席|到|來)|實際只有|有效出席|出席(?:人數)?(?:是|有|為)?|到(?:了)?|來(?:了)?|只來(?:了)?|才來)#(?:名|人|位|個)(?![一二三四五六七八九十百千0-9])',
   '(?:只有|有|僅|只)#(?:位|名|人|個)(?:的)?(?:有效)?(?:親自)?(?:出席|到場|來(?:了)?|到(?:了)?)',
   '#(?:人|名|個|位)(?:人)?(?:有效)?(?:有)?(?:出席|到場|來(?:了|開會)?|到)[，,；;。]'
 ]);
 if(!Number.isFinite(here)&&total%2===0&&/(?:剛好|正好|只有)一半(?:的)?人.{0,4}(?:到|來|出席)|(?:來|到|出席)(?:剛好|正好)?一半/.test(body))here=total/2;
 if(!Number.isInteger(total)||total<3||total>100000||!Number.isInteger(here)||here<0||here>total)return null;
 const required=Math.floor(total/2)+1,ok=here>=required;
 const votes=pick(['#(?:票|位|名|個|人)(?:人)?(?:舉手)?(?:贊成|同意|說好|點頭|說要(?:漲|調高|漲常年會費))','(?:贊成|同意)(?:的)?(?:有|是|共)?#(?:票|位|名|個|人)','(?:入會費|常年會費|會員費|會費).{0,9}(?:收到|得到|拿到|獲得)#票']);
 if(Number.isFinite(votes)&&(votes<0||votes>here))return null;
 const charter=/(?:明確|確定|同時|一起|必須|要|須|確實)(?:得|要)?(?:一併)?(?:修章|修改章程|變更章程)|章程.{0,9}(?:固定金額|明訂金額|固定額度|固定會費).{0,18}(?:修章|修正|變更章程|改章程)|有(?:正式|明確)(?:修章|變更章程)議[案程]|(?:修章|修改章程).{0,7}(?:多少票|票數|門檻|也達|兩個門檻)/.test(body)&&!/(?:還不知道|不確定|沒說|要不要|需不需要).{0,6}(?:修章|改章程)/.test(body);
 if(ok&&!charter&&!/追溯|補收|先收|現在收|直接收|生效|收費|核備/.test(t))return null;
 const needVote=Math.ceil(2*here/3),amendPassed=Number.isFinite(votes)&&votes>=needVote;
 const counts='全體 '+total+' 人，至少要 '+required+' 人有效出席；這次 '+here+' 人，'+(ok?'已達出席門檻。':'沒有過半，不能作成調整會費的決議。');
 const verdict=!ok?'即使有人贊成，也不能依這次結果按新費率收費或報成已通過。':charter?(Number.isFinite(votes)?'章程修正至少須 '+needVote+' 票同意；'+votes+' 票'+(amendPassed?'達票數門檻，仍須確認合法召集、議程、章程及核備。':'不夠，不能報成修章通過或按新費率收。'):'如果此次同時修章，至少需 '+needVote+' 票同意；請補有效同意票數。'):'出席達標不等於調幅已合法通過；還要按議案種類、章程與有效票數核對，不先當成已可收新金額。';
 return {direct:true,category:'一般協會｜會費調整與大會出席',title:'先確認大會成會，再看能不能按新金額收',summary:counts+' '+verdict,steps:[
   ['先查現行章程','入會費與常年會費的標準和繳納方式依章程；若要改章程明定的固定金額或收費方式，得依法列案修章，不能只議決一個與章程不同的金額。'],
   ['合法通過後，再向原主管機關核備','會費數額及方式須經會員（代表）大會通過，報原主管機關核備後才可實施。'+(!ok?'這次不夠人，請依法重新召集，不能只把這次票數送去核備。':'如屬需核備的章程異動，另依第54條辦理。')],
   ...(/追溯|追收|補收|欠繳|之前|以前|去年|上月|當月|這月/.test(t)?[['舊欠費與新費率分開','舊期已發生的欠費，按當時有效規定核對。新費率先確認合法決議、核備及適用日期，不因有人提案或現場同意就倒回去補收。']]:[])
 ],refs:[p(27),p(33),p(54),refs[5]],associationDuesVoteContext:{kind:'dues-assembly-counts'},questionState:{focus:'association-dues-assembly-known-attendance'}};
}
// Scope to the ordinary association's member meeting, not commercial guild
// arrears or questions asking how to conduct an expulsion vote.
// A prospective warning and a presently effective suspension are distinct.
// Run before generic proxy eligibility; do not arbitrarily infer the facts.
function commercialSuspendedMeeting(input,prior){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>300||/^(?:換|另問|新題)|一般協會|工業|工會|合作社|商業會|商業總會|信用|清算|兩家|另一家|別家公司|甲.{0,55}乙|乙.{0,55}甲|退會|註銷|停業|廢業|修章|財產|罷免/.test(t))return null;
 const cont=prior?.kind==='commercial-suspended-meeting'&&/^(?:我|那我)?(?:更正|同一案|補充|剛剛講錯)/.test(t);
 if(!/商業同業公會/.test(t)&&!cont)return null;
 const dues=/欠.{0,7}(?:會費|年費)|會費|欠費|被催|(?:依法|收到|被|只有|沒有|沒)警告|只(?:有|是)催(?:繳)?/.test(t);
 const relevant=/表決|投票|代投|代表|理事|監事|委託|名冊|分母|大會|能參加|不計|排除/.test(t);
 if(!dues||!relevant||!/停權/.test(t))return null;
 const noWarningCorrection=cont&&/(?:仍)?(?:沒有|沒|未曾|從未)(?:依法|正式)?警告/.test(t)&&/(?:沒有|沒|未曾|尚未|還沒)(?:依法|正式)?(?:作成|被)?停權/.test(t);
 const absent=noWarningCorrection||/(?:並未|尚未|沒有|從未|未曾|沒)(?:正式|依法|作成|被|收到)*(?:作成|收到|被)?停權|(?:只|僅)(?:有|是|收過)(?:依法|正式)?警告/.test(t);
 const activeWords=/(?:依法|正式)(?:已(?:經)?)?(?:作成)?(?:(?:有效)?停權)(?=[,，。;；、!?]|[了而且、和，由已]|$)|停權(?:處分|決定)?(?:已經|已|仍)(?:生效|有效)|已(?:經)?(?:依法|正式)?有效停權/.test(t);
 const cleanAffirmative=t.replace(/(?:沒有|從未|尚未|還沒|未曾|並未|不是|並非)(?:正式|依法)?(?:作成|被)?(?:有效)?停權/g,'');
 const clear=/已(?:經|依法|確定|被|正式|收到)?(?:依法|正式|確定|生效|正式)?(?:作成|收到|被)?(?:有效|正式)?停權|正式停權.{0,6}(?:已生效|仍有效)|停權(?:處分|決定)?(?:已經|已|仍)(?:生效|有效)/.test(cleanAffirmative);
 const unclear=/(?:不確定|未確認|沒有確定|不知道|尚不知|只是聽說|只聽說).{0,16}(?:停權|處分)|(?:假設|如果|想知道是否|能否|可否|可以先|還沒確定).{0,8}(?:已經|已被|正式)?停權/.test(t);
 if(absent&&clear||unclear||(!absent&&!clear))return null;
 if(clear&&/(?:已補繳|繳清|補繳完|恢復權利|撤銷處分|已失效|已到期|停權期滿|原本停權)/.test(t))return null;
 if(clear&&!activeWords&&!/(?:已|且|確定)(?:經)?生效|(?:目前|一直)?仍(?:然)?有效|(?:目前|現在|仍)(?:然)?在停權(?:期間)?/.test(t))return null;
 const active=clear&&!absent;
 const totalMatch=t.match(/(?:名冊(?:本來|原來|原有|原本|是|有)?|應到(?:名冊)?(?:原有)?|全體(?:代表)?(?:原有|原本)?)([0-9]{1,5})(?:位|名|人)/);
 const numberMatch=t.match(/(?:含|包含|包括)(?:受停權)?(?:這家(?:公司)?|該公司|這家公司)(?:派的|所派的?)?([0-9]{1,4})(?:位|名|人)(?:(?:會員)?代表|(?=[,;。!?]|$))/);
 const hadDeducted=/已扣|已減|不含(?:該|這)|已剔除/.test(t);
 const n=totalMatch?Number(totalMatch[1]):cont?prior.total:0;
 const k=numberMatch?Number(numberMatch[1]):cont?prior.count:0;
 const basis=!!numberMatch||cont&&prior.included;
 const known=n>k&&k>0&&basis&&!hadDeducted;
 const votes=active?'正式停權有效期間，這家公司所派的會員代表不能以該資格出席、投票，也不能靠委託別人代投，也不能以這個被停權的代表資格受託替其他會員投票。':noWarningCorrection?'只有催繳、沒有正式警告及生效的停權，不因欠費就直接取消原本合格代表的出席或表決權。':'只有警告而沒有已生效的停權，不因這筆欠費取消原本合格代表的出席或表決權。';
 const roster=known?(active?'原名冊 '+n+' 位已包含該公司所派 '+k+' 位，應扣除，會員大會全體代表分母為 '+(n-k)+' 位。':'原名冊 '+n+' 位仍含該公司 '+k+' 位，若無其他資格異動，不能單憑催繳或警告扣除，分母仍是 '+n+' 位。'):(active?'商業同業公會開會員大會，從全體代表數扣除該受停權會員所派的代表；原名冊已扣過則不再扣。':'僅有催繳或警告不從全體代表數扣除；已正式停權的會員所派代表才依法排除。');
 const office=active?'代表該公司的現任理事或監事，依法解任，缺額才依序由候補遞補。':'只收到催繳或警告不因此解任該公司的代表所任理事、監事；其他獨立事由另查。';
 return {direct:true,guarded:true,category:'商業同業公會｜生效停權與表決',title:active?'停權已生效：不可委託投票':noWarningCorrection?'只有催繳：不當成停權':'只有警告：不當成停權',summary:votes,steps:[['會員大會分母另算',roster],['現任理事、監事',office],['核對處分及生效日期','請依正式處分、送達證明、當次有效會員代表名冊核對，不把欠費通知、警告、尚在提案或傳聞當作生效。此分母規則適用會員大會，不直接用來算理事會或監事會的出席。']],refs:[com(19),com(25),com(64),{title:'商業團體法施行細則第27條：會員大會總代表數',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=27'}],associationDuesVoteContext:{kind:'commercial-suspended-meeting',total:n,count:k,included:basis&&!hadDeducted},questionState:{focus:'commercial-suspended-meeting'}};
}
function memberMeetingRights(input,prior){
 const commercial=commercialSuspendedMeeting(input,prior);if(commercial)return commercial;
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>390)return null;
 const t=raw.replace(/(?:不是|並非|不問)(?:一般|普通)?(?:合作社|商業同業公會|工會|公會)(?=[,;、。!?]|$|而是)/g,'');
 if(/合作社|信合社|商業會|公會|農會|漁會|工會|管委會|法院已登記|已登記為法人|法院判決|自動退會|視為退會|視同退會|逾章程.{0,8}視同/.test(t))return null;
 const cont=prior?.kind==='member-meeting-rights'&&/^(?:再更正|更正|補充|同一(?:個)?|其實)/.test(t)&&!/新案|換題|另問|另一團體/.test(t);
 if(!(/普通協會|一般協會|一般社會團體|我們(?:的)?協會|(?:只|僅)立案(?:的)?協會/.test(t)&&(/會員(?:代表)?大會|大會|自動出會|喪失(?:會員)?資格/.test(t)||/名冊|名單/.test(t)&&/在籍|出席|進場|表決/.test(t))||cont))return null;
 if(!/名冊|名單|刪名|出席|參加|進去|進場|門口|投票|表決|選舉權|自動出會|喪失資格/.test(t)||!/欠費|欠.{0,5}會費|沒繳|未繳|欠年費|除名|開除會員|仍在籍|退會|沒出會/.test(t))return null;
 if(/(?:多少|幾)(?:票|席)|投票門檻|(?:兩|三)分之(?:二|三)|擬出.{0,4}除名流程/.test(t))return null;
 const pending=/(?:理事會|會裡).{0,8}(?:還只是|只是|僅|剛|還在)(?:提議|提案)|(?:會員(?:代表)?大會|大會).{0,7}(?:尚未|還沒|沒有|未)(?:作成|做|做出|有)?(?:除名|決議)|(?:除名|決議).{0,7}(?:不確定|尚未|還沒|仍未|未)生效/.test(t);
 const doubt=/(?:不確定|沒有說|不清楚|沒證據|沒有.{0,6}資料).{0,14}(?:是否|有無|有沒有|會議|依法除名|停表決|停投票)|是否已合法除名/.test(t);
 const safe=t.replace(/(?:不是|並非|沒有|尚未|未曾|並未|未)(?:經|依法|曾經|做過|被|作成|決議){0,4}(?:除名|開除會員|開除|退會|失去會籍)/g,'')
    .replace(/(?:還沒|尚未|不確定是否|沒有說是否)生效/g,'');
 const closed=!pending&&!doubt&&/(?:經|由|在)(?:會員(?:代表)?大會|大會).{0,9}(?:合法|依法).{0,10}(?:除名|開除)|(?:會員(?:代表)?大會|大會)(?:已(?:經)?)?(?:合法|依法).{0,7}(?:決議)?(?:除名|開除)/.test(safe)&&/(?:確定|確已|已經|已|正式)生效/.test(safe);
 const knownOnly=/(?:只(?:有|是|規定|能)?|僅(?:是|規定|能)?|只是)(?:依法|合法|依章程|欠費期間|暫時|暫行|這次){0,4}(?:暫停|停|不能|不准|不得|停止)(?:投票|表決|表決權|行使表決權)|章程.{0,8}(?:只|僅).{0,6}(?:不能投票|停表決|暫停表決權|停止表決權)/.test(t)
   &&!/(?:不確定|沒證據|說不清).{0,10}(?:表決|停權)|(?:同時|另外|也)(?:停止|限制)出席/.test(t)&&!closed;
 const omitted=/(?:是否|有沒有|有無|不確定|沒說|沒有說|不知道|不清楚|沒證據).{0,14}(?:章程|停表決|停權|停止出席|合法除名)|沒說章程|沒有說章程|欠費是否自動|欠費是不是自動/.test(t);
 if(!closed&&!knownOnly&&!pending&&!omitted)return null;
 const general='欠費不等於已出會；不能只因欠費就從應出席名冊刪名。';
 const summary=closed?'照你更正的情況，會員大會依法除名且已生效，就不是現任會員：下次大會不以這個會籍列入應出席名冊，也不能以會員身分出席或投票。保留會籍異動及決議紀錄，不是把舊紀錄刪掉。':pending?'只有提議、尚未依法決議並生效，不等於已除名。不能先刪應出席名冊或單憑提案拒絕入場；若沒有其他合法限制，仍按會員資格參加及投票。':knownOnly?'只限制表決權、沒有停止出席，而且仍是在籍會員：可以依會員資格出席會員大會，不得因此刪除應出席名冊。應註明依法受限的是表決權，不能擴張成拒絕出席。':general+' 先請協會核對章程的具體條文、有無合法且已生效的會籍處分，以及本次資格審定有沒有分別限制出席或表決。';
 const rules={title:'人民團體會務輔導辦法第10條：大會應出席名冊與權利限制',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=10'};
 const data={title:'個人資料保護法第20條：非公務機關個資利用',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno=20'};
 const privacy=/公開|貼.{0,4}(?:群組|網路)|手機|住址|地址|身分證|電話/.test(t);
 const steps=[
  ['先用合法的應出席名冊','依人民團體會務輔導辦法第10條，由理事會於大會十五日前審定應出席資格並造冊；保留審定依據和會籍異動，依法註明權利受限的範圍，不以拒絕入場代替正式程序。'],
  ['會籍與權利分開核對',closed?'核對生效日期與相關決議、通知等資料。過去的會議紀錄仍照當時事實保留；不自行回溯改票或改簽到。':'理事會造冊不等於有權作成紀律除名。若章程或處分效力仍有爭議，先依法核對及更正，不把會費收據、提案和會員大會的生效決議視為一樣。'],
  ...(privacy?[['法定會員閱覽不等於公布','只按適用法規提供會員閱覽；不要把含電話、住址、證號或簽名的整份資料貼公開群組或網路。若需公示，另確認合法依據、用途及必要範圍。']]:[])
 ];
 return {direct:true,guarded:true,category:'一般協會｜會籍、出席及表決權',title:'先確認會籍，再分開看出席和表決',summary,steps,refs:[p(14),p(15),p(16),p(27),rules,...(privacy?[data]:[])],questionState:{focus:'member-meeting-rights'},associationDuesVoteContext:{kind:'member-meeting-rights'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={duesVote,duesAssemblyChange,memberMeetingRights,commercialSuspendedMeeting};return;}
root.verifiedAssociationDuesVote=duesVote;root.verifiedMemberMeetingRights=memberMeetingRights;
root.verifiedAssociationDuesAssemblyChange=duesAssemblyChange;
})(typeof window!=='undefined'?window:globalThis);
