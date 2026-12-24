(function(root){
'use strict';
const a={title:'人民團體選舉罷免辦法第4、6、8、10、11、15、25、26條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'};
const m={title:'內政部：109年修正選票格式與團體自治說明',source:'https://www.moi.gov.tw/News_Content.aspx?n=145&s=211746'};
const c={title:'合作社選舉罷免辦法第19、33、37條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050022'};
const cfg={direct:true,category:'選務｜選票、同票及異議',questionState:{focus:'cross-ballot-authentication'},refs:[a,m],ballotAuthContext:true};
const check=['先查來源、當時適用的選務規則','一般人民團體現行選罷辦法第6條要求用符合規格的紙本或電子選票，第10條列非由團體提供的票為無效。舊版全國一律要求每票加圖記和監事簽章的規定已刪除；仍須核對特別法、章程或團體已採用的選務辦法。不能只看有沒有印章就認定票有效或無效。'];
const preserve=['保留原票，不可補蓋或改動','先保存原票、該次選務規則、開票紀錄和聲明異議的記錄。開票宣布後的紙本選票依法包封，由會議主席與監票員驗簽；這是票封的簽章，不是在單張票上補蓋。'];
const tie=['先確定有效票，再處理同票','真正的候選人同票依第15條抽籤，不由主席挑人。不在場，或在場經唱名三次仍不抽者，才由主席或主持人代抽。記下票數、抽籤經過和結果。'];
const object=['已公布結果：依第25條提出異議','有出席選舉的會員或代表，可當場向主席或主持人提出，或在宣布結果日起十五日內以書面向團體提出。團體收件後十五日內查明並書面回覆；仍有爭議得向法院提起訴訟。記下當時發現的問題，不自行改原票或原紀錄。'];
function route(q,previous){
 const raw=String(q||'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>750||/^(?:換題|換一題|換個問題|另問|新題)/.test(s))return null;
 const pick=s.match(/[;；]櫃檯協會選票確認:(make|dispute)$/)?.[1];
 const credit=/信用合作社|信合社/.test(s);
 const coop=/合作社|社員大會/.test(s)&&!/(?:不是|非)(?:一般)?合作社/.test(s);
 const specialized=/工會|農會|漁會|公職|管委會|公寓大廈|商業公會|職業公會|醫師公會|工業會/.test(s);
 const kind=/(?:協會|人民團體|社會團體|理監事|理事|監事|會員大會)/.test(s);
 const vote=/選票|選舉票|理監事.{0,8}(?<!沒|未|還沒|尚未|沒有)(?:改選|投票)|(?:這|一|每)(?:一)?張票|票是.{0,8}發|兩張票|(?:正取|候補|末席).{0,8}同票/.test(s);
 const seal=/圖記|監事(?:的)?(?:印章|簽章|章)|蓋章|補蓋|沒印章|用印|簽章|不蓋|印信|蓋(?:上)?(?:什麼|哪個|哪一個|哪顆|哪種|誰的|協會的?|團體的?|本會的?|理事長的?)(?:印章|章|印)/.test(s);
 const clubCase=/同一人.{0,6}(?:兩次|二次)|同一(?:位|個)(?:人|候選人).{0,8}(?:圈|填).{0,6}(?:兩次|二次)/.test(s);
 const follow=previous&&/^(?:更正|其實|補充|那|還沒投票|沒有投票)/.test(s)&&(seal||clubCase)&&!/銀行|公文|社址/.test(s);
 if(credit&&vote&&seal)return {...cfg,category:'信用合作社選務｜選票簽章',ballotAuthContext:false,refs:[{title:'信用合作社選聘辦法第25、33、38條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380069'}],title:'信用合作社選舉票：社方圖記及法定監督人員簽章',summary:'信用合作社要依專法，不用一般協會或普通合作社的選票規則。依信用合作社選聘辦法第25條，各項選舉票由信用合作社印製並加蓋圖記；理事、監事及兩會主席的選票，還須有市府財政局或縣市政府監督人員簽章。',steps:[['已投票請保留原票','不要事後補蓋。對結果有異議，出席的選舉人或被選舉人可當場向監選人員提出；未出席者在揭曉後三日內書面向市府財政局或縣市政府提出，郵寄以郵戳為憑。']]};
 if(credit||specialized||/(?:絕對|安全規定).{0,5}(?:政黨|選委會)/.test(s))return null;
 if(/交接|移交|不交|不還|霸占|扣住|扣著/.test(s)&&!/選票|選舉票/.test(s))return null; // 改選後不交接印信，交給不移交答案
 if(coop&&vote&&seal&&!pick)return {...cfg,category:'合作社選務｜選票簽章',ballotAuthContext:false,refs:[c],title:'一般合作社的選舉票，有自己的圖記及簽章規定',summary:'不要套用一般協會的選票規則。合作社選舉前，依合作社選舉罷免辦法第19條確認圖記和監事簽章；開票後發現問題不要回頭補蓋。',steps:[['先分通常情形、創立會或法定例外','一般須有合作社圖記及監事會推派監事的簽章；創立會使用籌備會戳記及召集人簽章。特殊情形無法蓋用或簽章，須經出席過半數同意，選一人與主席共同簽章；不是事後任意補蓋。'],['若對結果有異議','第37條：出席選舉人或被選舉人當場提出，未出席者會後三日內以書面向主管機關提出。郵寄看郵戳。']]};
 if(coop||!pick&&!follow&&!(vote&&seal||kind&&vote&&clubCase))return null;
 if(clubCase&&!seal)return {...cfg,title:'同一張有效選票重複圈同一人，只計一票',summary:'不是兩位候選人同票，不用為這個抽籤。一般人民團體依第11條，同一張票重複填同一人，只計一票；若兩張票各自有效，兩張各計一票。',steps:[['先確認沒有其他無效事由','例如超出依法採用的連記額數，依第10條另行判斷。不要把所有重複圈寫和超圈視為同一種情況。']]};
 const before=/還沒(?:投票|開票)|未投票|尚未(?:投票|開票)|印(?:製|刷)?(?:選票|理監事選票)|以前.{0,6}範本|舊(?:版|範本)|(?:要|該|應該|需要|一定要|必須)(?:不要)?蓋(?:上)?(?:什麼|哪|誰|協會|團體|本會|圖記|印|章)|要不要蓋章|需不需要蓋章|要蓋章嗎|蓋(?:什麼|哪個|哪一個|哪顆|哪種|誰的)(?:印章|章|印)/.test(s);
 const after=/已(?:經)?(?:唱票|開票|投票|宣布|公告)|先宣布|結果已|想(?:臨時|事後)?補蓋|能補蓋|異議|有一張.{0,4}(?:沒蓋|沒章)/.test(s)&&!/還沒(?:投票|開票)|尚未(?:投票|開票)/.test(s);
 if(pick==='dispute'||!pick&&after)return {...cfg,title:'已投票發現選票未蓋章：保留原票，別補蓋',summary:'先保留原票，不補蓋、不改寫。一般協會不能只因缺圖記就判有效或無效；先依現行規則查是否由協會提供，確認有效票後才處理同票和異議。',steps:[check,preserve,...(/同票|票數相同|平票/.test(s)?[tie]:[]),object]};
 if(pick==='make'||!pick&&before)return {...cfg,title:'一般協會印選票：不是每張依法一律要蓋圖記和監事章',summary:'不是一律必須。先核對團體本次採用的有效選務規則與是否有特別規定；舊範本留有印章欄，不等於現行的通用法定要求。',steps:[check,['票上要能確認是哪一次選舉','依第6條載明團體名稱、選舉屆次、職稱及日期，按本次選舉方式製作；選後紙本票包封另依第26條。']]};
 return {...cfg,title:'一般協會選票沒印章：先分印票或選後爭議',summary:'缺印章不能單獨判定有效或無效。先確認選票是否為協會提供，及本次選務規則。有實際投出的票就不要先補蓋。',steps:[check],choiceHeading:'現在是在準備，還是已經投票？',choices:[['make','還沒投票，想確認印票規則'],['dispute','已投票，選票或結果有疑問']].map(([k,label])=>({label,question:raw+'；櫃檯協會選票確認:'+k}))};
}
if(typeof module==='object'&&module.exports)module.exports=route;
else root.verifiedAssociationBallotAuthentication=route;
})(typeof window==='object'?window:globalThis);
