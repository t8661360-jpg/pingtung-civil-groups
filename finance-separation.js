(function(root){
'use strict';
const LAW='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=';
const F={title:'社會團體財務處理辦法第17、22條',source:LAW+'D0050097'};
const W={title:'社會團體工作人員管理辦法第2、4條',source:LAW+'D0050096'};
const M={title:'內政部常見問答：協會理監事不能兼任財務',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=20&_CSN=1633&n=8361&page=4&sms=9015'};
const C={title:'合作社財務報表及經費處理準則第10條',source:LAW+'D0050114'};
const L={title:'合作社法第36、39、40條',source:LAW+'D0050112'};
const step=(title,body)=>[title,body];
const bank=step('提用存款不是理事長一個人蓋章','一般社會團體提用存款，應由團體負責人、秘書長或總幹事、以及財務人員在領款憑證共同蓋章。志工協助輸入或記帳，不會因此取得財務用印或付款權限；不能以理事長一枚印代替。網銀的管理及核准方式另查銀行約定，也不能省略團體依規定應有的內部憑證和核准程序。');
function route(q,prior){
 let t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>420)return null;
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(t,{}):null;if(vr&&vr.questionState&&(vr.questionState.focus==='cross-1202r51'||vr.questionState.focus==='cross-1202r54'))return null;}catch(e){} /* 交叉巡檢第51輪：理事長出缺副理事長代理、監事配偶當會計、大會臨時動議改選理事長，讓給已核對的直接答案 */
 const reset=/^(?:換題|換一題|換個問題|另問|跟上題無關)[,:，：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 const follow=!!prior&&/^(?:補充|更正|那|所以|剛才|剛剛)/.test(t);
 const corrected=t.replace(/(?:不是|並非|不問|不談)(?:一般|普通)?(?:社會團體|社團|協會|合作社|工會|公會)(?=$|[,，。;；:：]|而是)/g,'');
 const ruledOut=corrected!==t;t=corrected;
 if(/信用合作社|保險合作社|公會|工會|財團法人|基金會|農會|漁會|管委會|公司|股東|學校/.test(t))return null;
 const coa=/合作社|社員/.test(t), assoc=/協會|社團|社會團體|人民團體/.test(t);
 if(coa&&assoc)return null;
 const org=coa?'coop':assoc?'assoc':follow?prior.org:'';
 const books=/會計|記帳|帳務|帳簿|帳本|帳冊|憑證/;
 const cash=/出納|付款|管錢|財物管理|匯款|把款|現金|保管(?:款|財物|金錢)/;
 const combining=/同一|同個|同人|兼|一人(?:包|做|負責|辦)|分開|分工|分人/;
 const kin=/(?:理事長|會長)(?:的)?(?:太太|老婆|妻子|先生|老公|丈夫|配偶|兒子|女兒|媳婦|女婿|爸爸|媽媽|家人|親戚|弟弟|妹妹|哥哥|姊姊|姐姐)/.test(t)&&!/(?:理事|監事)(?!長)(?:可以|能|可不可以|能不能)?(?:兼|當|擔任)/.test(t.replace(/理事長/g,'')); /* 交叉第28輪：理事長的配偶、親屬當會計不是「理監事兼任」 */
 const elected=!kin&&/(?:理事|監事)(?:[，,、與或和跟]|.{0,6}(?:能|可|兼|做|擔任|不領|同一|放同|一起))|(?:當選|現任|選任).{0,6}(?:理事|監事)/.test(t);
 const signing=/(?:蓋.{0,3}章|印章|用印|簽章|三方|印鑑)/.test(t)&&/(?:領款|提款|提用存款|匯款|把款|付款|財務憑證)/.test(t)&&/(?:能不能|可不可以|可以|只要|只用|一個人|三方|共同|代替)/.test(t);
 const pair=books.test(t)&&cash.test(t)&&combining.test(t);
 const staff=elected&&books.test(t)&&/(?:兼任|兼作|兼管|兼做|可不可以|能不能|可否|擔任|放同|同一人)/.test(t);
 const make=(org,title,summary,steps,refs)=>({direct:true,category:org==='coop'?'合作社｜財務分工':'社會團體｜財務分工與核章',title,summary,steps,refs,...(ruledOut?{financeSeparationGuardQuestion:t}:{}),financeSeparationContext:{org},questionState:{focus:'compound'}});
 if(org==='coop'&&(pair||staff&&cash.test(t)))return make('coop','合作社記帳和管財物須由不同人辦理','不能因為社員大會同意、人少或章程沒寫，就由同一人包辦帳務和財物管理。準則第10條明定要由不同人員辦理。',[
 step('先切開記帳與管錢、管財物','依實際工作分配。如果出納同時保管款項或管理財物，不應再由該人包辦帳務。'),
 step('再切開辦帳、審帳','理事會編製年度資料送監事會審核；不能用監事的查帳權替代財務分工。監事不得兼任本社事務員或技術員；財務職稱是否屬這兩類要看實際任務及任用，不能只看職名。')],[C,L]);
 if((org==='assoc'||(!org&&signing&&/志工|總幹事|秘書長/.test(t)))&&(staff||pair||signing)){
 const separate=step('人手不足可由其他工作人員兼辦，不等於所有財務可由同一人包辦','第17條原則要求辦理會計、出納、財物管理的財務人員專任；只有團體編制不足，才得由其他工作人員兼辦。條文沒有明文一律准許同一人兼做會計、出納，也不能只憑章程沒有寫或理事會同意就認定可以。應先確認分工、專任或兼辦安排、主管機關是否另有更嚴格規定；實務上宜分開記帳和出款，再由監事會獨立查核。');
 const office=step('選任職員不能兼任聘僱的會計工作','工作人員管理辦法第4條禁止由選任職員兼任聘僱工作人員。內政部也說明協會理監事不可兼任財務一職；不領薪或查自己帳時迴避，不能代替這項分工。可就具體安排向原立案機關確認，不在聊天室提供帳冊或個資。');
 const steps=staff?[office,...(pair?[separate]:[]),...(signing?[bank]:[])]:signing?[bank,...(pair?[separate]:[])]:[separate,bank];
 return make('assoc',staff?'協會現任理監事不能兼任聘僱會計':signing?'理事長單獨用印不能替代提款共同蓋章':'協會有編制不足的兼辦例外，不等於同一人可以包辦記帳和出納',steps[0][1],steps.slice(1),staff?[W,M,F]:[F]);
 }
 return null;
}
function receiptWithdrawal(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>220||!/協會|一般社會團體|社會團體/.test(t)||/合作社|公會|工會|農會|漁會|基金會|財團法人|繼承|過世|死亡|離任|出缺|換印|變更.{0,6}(?:印鑑|戶名)|網銀|支票|定存|核銷|收據遺失|銷毀|聯席會|流會/.test(t))return null;
 const negateWithdraw=/(?:不是|並非|不問|不用|沒有要)(?:在問|要)?(?:從銀行)?(?:提用存款|提存款|提款|提領|領存款|領錢)/.test(t);
 const receipt=/(?:會費|年費|團體收入|收到.{0,5}款|收款|會員.{0,5}繳).{0,28}(?:收據|存根)|(?:正式收據|收據).{0,10}(?:存根|備查)|收款開據|收錢開據/.test(t);
 const withdraw=/(?:提用存款|提存款|提款|提領|領存款|領錢|戶頭.{0,5}領|領款單|領款憑證)/.test(t);
 const stamps=/蓋章|蓋.{0,9}章|用印|三方|一起蓋|共同蓋/.test(t);
 if(!withdraw||!stamps||(negateWithdraw&&!receipt))return null;
 if(/(?:怎麼|如何|要不要|能不能)開(?:銀行)?(?:帳戶|戶頭)|開戶要/.test(t)&&!/(?:不是|並非|不問)(?:在問|要問)?(?:怎麼|如何)?開(?:銀行)?(?:帳戶|戶頭)/.test(t))return null;
 const staffing=/人手不足|編制不足|財務.{0,12}兼|工作人員.{0,6}兼/.test(t);
 const heads=[];
 if(receipt)heads.push('收到會費等收入，應開正式收據並留存根備查。');
 if(negateWithdraw)heads.push('只是收款開收據，並非提款，不需要套用領款憑證的三方蓋章規定。');
 else heads.push('不能只蓋理事長的章。提用存款時，團體負責人、秘書長或總幹事，以及財務人員，三方都要在領款憑證上共同蓋章。');
 if(staffing)heads.push('承辦會計、出納、財物管理的財務人員原則應專任；團體編制不足時，可由其他工作人員兼辦。');
 const steps=staffing?[step('兼辦與核章是兩件事','確認兼辦者的實際財務職務與授權；不能用人手不足作為跳過三方核章的理由。')]:[];
 return {direct:true,category:'社會團體｜收據與提款',title:negateWithdraw?'收款開正式收據；不是提款三方用印':receipt?'收款開據、提款共同蓋章分開看':'協會提款要三方共同蓋章',summary:heads.join('\n\n'),steps,refs:[{title:'社會團體財務處理辦法第17條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=17'}],questionState:{focus:'cross-association-receipt-withdrawal'}};
}
function receiptDeposit(q){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非|非屬|不問|不談)(?:在問|問|那種|任何)?(?:商業同業公會|工業同業公會|商業公會|商業會|工商團體|職業團體|信用合作社|普通合作社|一般合作社|合作社|工會|公會|財團法人|基金會)(?=[，,。.;；、?？]|而是|是|$)/g,'');
 if(!t||t.length>280||!/協會|社會團體|社團/.test(t)||/公會|商業會|工會|(?<!信用)合作社|(?:我們|本社|一般|是)信用合作社|財團法人|基金會|管委會|補助|核銷|銷毀|稅務|捐贈抵稅|公益勸募|公開勸募|公開募款/.test(t))return null;
 const income=/收(?:到|了)?(?:會費|年費|團費)|(?:活動|報名|場次|會費|年費|團費).{0,9}(?:費|收入|收|繳)|收(?:到|了)?(?:款|現金|費|錢)|收入|收到的錢/;
 const out=/支出|場地費|場租|租金|付(?:款|錢)|費用/;
 const deposit=/存(?:差額|淨額|剩下的)|存進|入帳|存到|存入|去存|進戶頭|隨收隨存|才進|轉.{0,12}(?:回|進)協會/;
 if(!income.test(t)||!out.test(t)||!deposit.test(t))return null;
 const whole=/(?:全額|原額|全部|一毛不扣).{0,10}(?:隨收隨存|存進|存到|存入|入帳|進戶頭)|隨收隨存/;
 const privateAccount=/私人(?:帳戶|戶頭)|個人(?:帳戶|戶頭)|(?:總幹事|理事長|出納|會長)(?:的)?(?:私人|個人)/;
 const refuse=privateAccount.test(t)&&!/(?:不|沒有|不會)(?:要|用|存|經過){0,4}(?:.{0,7})?(?:私人|個人)(?:帳戶|戶頭)/.test(t);
 const split=/不(?:先)?扣|另(?:行|付|記)|分開.{0,4}(?:付|記)|先.{0,8}全額.{0,8}存.{0,18}再付/;
 const net=/只存(?:差額|淨額|剩下的)|收支坐抵|收支坐支|扣完|直接.{0,9}扣|只(?:把|存|轉|剩)?[^，。；？]{0,11}(?:存|進|轉)|剩.{0,18}(?:存|進戶頭)|差額.{0,9}(?:入帳|存)|用其中.{0,14}(?:場地費|場租|付款)/;
 if(!refuse&&!net.test(t)&&!(whole.test(t)&&split.test(t)))return null;
 const ok=!refuse&&whole.test(t)&&split.test(t)&&!/只(?:把|存|轉)[^，。；？]{0,11}(?:存|進|轉)|扣完/.test(t);
 const summary=ok?'可以。會費或活動費全額隨收隨存到協會名義的合規帳戶，另行付款、憑證與帳務分開處理。':'不可以。協會不能先從收款扣場地費再只存差額，也不能用個人帳戶代收。收入應全額隨收隨存，支出另外依法付款。';
 const steps=[step('收入全額入協會帳戶','銀行、農會、漁會、信用合作社或郵局的團體名義帳戶均可依法存放。收款開正式收據並留存根；如果收一萬元，收入及存款以一萬元處理，不是只登記扣除支出後的淨額。'),step('支出與收入各自有憑證','例如場租三千元，另保留支出憑證並依法辦理付款，帳上分別記收入一萬元、支出三千元。如以提用存款方式付款，領款憑證由負責人、秘書長或總幹事及財務人員共同蓋章。')];
 return {direct:true,category:'社會團體｜收款存入與支出',title:ok?'全額存入、支出另外處理':'不能把收入扣除花費後只存差額',summary,steps,refs:[{title:'社會團體財務處理辦法第5、16、17條',source:LAW+'D0050097'}],questionState:{focus:'cross-association-receipt-deposit'}};
}
root.verifiedAssociationReceiptDeposit=receiptDeposit;
root.verifiedAssociationReceiptWithdrawal=receiptWithdrawal;
root.verifiedFinanceSeparation=route;
if(typeof module!=='undefined'&&module.exports)module.exports={route,receiptWithdrawal,receiptDeposit};
})(typeof window==='undefined'?{}:window);
