(function(root){
'use strict';
const refs=[
 {title:'人民團體會務輔導辦法第12條：會議紀錄及報請備查',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'},
 {title:'人民團體法第54條：章程、選任職員或負責人名冊異動',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=54'}
];
const labels={assembly:'會員（代表）大會',board:'理事會',supervisor:'監事會',joint:'理監事聯席會議'};
const status={direct:true,category:'社會團體會務｜會議紀錄補件',questionState:{focus:'compound'}};
const essentials=['現在先檢查手上資料，不用先全部送出','準備來文、其附件、對應屆次與開會日期。依第12條，會議紀錄應寫開會日期、出缺席狀況和決議，留存並供會員或會員代表查閱。只準備來文要求的正式紀錄及附件；不要在小屏上貼具名名冊、證號或完整公文。'];
const askIssuer=['核對來文上的開會種類、場次和補件期限','若通知沒有講清楚，依原發文機關的正式聯絡方式，提供文號或案件編號並問應補哪一場、哪些附件及期限；不自行把監事會改填成會員大會，也不倒填日期。送件方式依來文指示，不假定可以只寄電子郵件。'];
const assembly=['會員（代表）大會紀錄','會務輔導辦法第12條一般要求閉會後30日內報主管機關備查。這與來文指定的補件期限是兩件事；若已過期限，仍應按來文或承辦確認補正，不以新日期取代原日期。'];
const boards=['理事會、監事會或聯席會議紀錄','原則由團體自行留存；若決議事項依法應報主管機關或目的事業主管機關核辦，依該事項檢附會議紀錄等相關文件，例如特定改選、補選或章程異動所需證明。不要把大會閉會後30日的通則直接套到每次理監事會。若已收到特定補件通知，仍要依通知核對，不是所有理監事會紀錄都不送。'];
const dates=/(?:民國)?\d{2,4}年(?:\d{1,2}|[一二三四五六七八九十]{1,2})月(?:(?:\d{1,2}|[一二三四五六七八九十]{1,3})[日號])?|\d{2,4}[/-]\d{1,2}[/-]\d{1,2}|(?:\d{1,2}|[一二三四五六七八九十]{1,2})月(?:\d{1,2}|[一二三四五六七八九十]{1,3})[日號]/;
const letterDate=/(?:發文|收文|來文|公文|函文)(?:日期|日)|(?:來函|來文|公文)上(?:的)?日期/;
function filingKind(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>235||!/協會|社會團體|人民團體/.test(t)||!/會議紀錄|會議記錄|會議紀要|大會紀錄/.test(t)||!/補件|補正|(?:通知|縣府|來文).{0,14}(?:補|紀錄)|(?:要|要求|收到).{0,8}補/.test(t)||/合作社|社員|信合社|工會|公會|基金會|家長會|農會|漁會|公司|勸募|解散|招標/.test(t))return null;
 const unknown=/不知道|不確定|不清楚|沒(?:有)?寫|沒(?:有)?說|看不出|分不清/.test(t)&&/會議|通知|來文|大會|日期/.test(t);
 const explicit=/(?:已確認(?:是)?|(?<!不)確定是|來文明確指定|通知寫的是)(?:會員(?:[（(]?代表[）)]?)?大會|理事會|監事會|理監事聯席)/.test(t);
 const precise=t.match(new RegExp('(?<!不是)(?<!不是原)(?:原開會日期|開會日期|會議日期|原開會日|開會日)(?:是|為|：|:)?('+dates.source+')'))?.[1];
 const candidates=[...new Set(t.match(new RegExp(dates.source,'g'))||[])];
 const date=precise||(candidates.length===1&&!letterDate.test(t)?candidates[0]:''); const d=date?('，開會日期為'+date):'';
 const corporate=/法院(?:已)?登記(?:辦妥|完成)?(?:的)?協會|(?:已辦|辦妥|有|完成)(?:法院)?法人登記/.test(t)&&!/尚未|沒有法院登記|不確定是不是法人/.test(t);
 const group=corporate?'法院登記的協會':'一般協會';
 const choices=[...Object.values(labels).map(label=>({label,question:group+'補件的會議紀錄，已確認是'+label+d+'，現在要先交什麼？'})),
 {label:'仍不確定是哪一場',question:group+'要補會議紀錄，通知仍看不出會議種類或場次'+d+'，我要先交什麼？'}];
 const end=/通知仍看不出會議種類或場次/.test(t);
 if(end||unknown&&!explicit)return {...status,title:'補會議紀錄前，先確認是哪一種會議',summary:'先不要猜是哪一份紀錄，也不要把不同會議的資料全送出。先看來文與附件；如果不清楚，就請原發文承辦確認。'+(letterDate.test(t)?'發文日、收文日或來文日期不是開會日，不要拿來填會議紀錄。':'')+(date?'已提供「'+date+'」，先保留這個日期。':'') ,steps:[essentials,askIssuer],refs,...(!end?{choiceHeading:'縣府通知要補哪一種？',choices}:{})};
 const types=[...(/會員(?:[（(]?代表[）)]?)?大會|會員代表會議/.test(t)?['assembly']:[]),...(/理監事聯席/.test(t)?['joint']:[]),...(/理事會/.test(t)?['board']:[]),...(/監事會/.test(t)?['supervisor']:[])];
 if(types.length!==1)return null;
 const k=types[0];
 return {...status,title:'確認是'+labels[k]+'，再對照補件通知',summary:(date?'先以您提到的「'+date+'」核對這一場，確認它是原開會日期而不是來文日期。':'還需要知道這一場的開會日期。您可以只補充日期，例如「一般協會要補監事會會議紀錄，開會日期是115年6月10日」。')+(k==='assembly'?' 大會紀錄與縣府來文要求一併核對。':' 這類紀錄通常自行留存，但來文已要求時應按個案確認。'),steps:[essentials,k==='assembly'?assembly:boards,askIssuer],refs};
}
function officialLetter(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 // One narrow first-turn intent: an authority requests missing minutes, but its letter date is not the meeting date.
 if(!letterDate.test(t)||!/(?:縣府|縣政府|社會處|主管機關|府函).{0,24}(?:來文|公文|函|要求|通知)|(?:來文|公文|函|通知).{0,15}(?:縣府|縣政府|社會處|主管機關)/.test(t))return null;
 if(/訴願|行政救濟|正式駁回|不予受理|行政處分|否准|申復|報案|詐騙|個資|簽到|名冊|另問|另外想問|順便|表決|委託|決算|補助|章程|改選|除名|退會|不是.{0,12}(?:補件|補正|要補|會議紀錄)/.test(t))return null;
 const result=filingKind(q);
 return result?.choices?.length===5?result:null;
}
function selected(q,previous){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 // Handle only the text emitted by the meeting-type controls, before generic remedies.
 const group='(?:一般協會|法院登記的協會)';
 const selectedType='(?:會員\\(代表\\)大會|理事會|監事會|理監事聯席會議)';
 const supplied='(?:,開會日期為'+dates.source+')?';
 const exactly=new RegExp('^'+group+'(?:補件的會議紀錄,已確認是'+selectedType+supplied+',現在要先交什麼[?]|要補會議紀錄,通知仍看不出會議種類或場次'+supplied+',我要先交什麼[?])$');
 if(exactly.test(t)){
  const r=filingKind(q);
  return r&&!dates.test(t)&&/已確認是/.test(t)?{...r,minutesFilingSelectionContext:t}:r;
 }
 if(!previous||!exactly.test(previous)||!/已確認是/.test(previous)||dates.test(previous))return null;
 const answer=t.match(new RegExp('^(?:(?:原)?開會(?:日期|日)?(?:是|為|:)?|那場是|日期是)?('+dates.source+')[。!?]?$'))?.[1];
 return answer?filingKind(previous.replace(',現在要先交什麼?',',開會日期為'+answer+',現在要先交什麼?')):null;
}
function retention(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const meeting=/(?:理事會|監事會|理監事會|理監事聯席|會員(?:代表)?大會|大會)/;
 if(!t||t.length>440||!meeting.test(t)||!/會議紀錄|會議記錄|會議紀要|會議筆錄|會議錄|理事會紀錄|大會紀錄|簽到(?:簿|表)/.test(t)||!/保存|保留|留存|保存期|多久|幾年|銷毀|丟掉|掃描|紙本|電子檔|關掉舊/.test(t))return null;
 if(/合作社|社員|公會|工會|特別法|農會|漁會|基金會|公司|信用合作社|社區發展協會/.test(t)||/補件|補正/.test(t))return null;
 /* 理解把關第41輪：問大會紀錄多久內送縣府（報備期限），不是問保存年限 */
 if(/(?:送|報|交|寄)(?:給|到)?(?:縣府|縣政府|主管機關|社會處)|多久內|幾天內|(?:多久|幾天|什麼時候|何時).{0,4}(?:要)?(?:報|送|交|備查)/.test(t)&&!/保存|保留|留存|幾年|銷毀|丟掉|掃描|電子檔/.test(t))return null;
 const anchor='人民團體會務輔導辦法第12條要求閉會後自行留存，並提供會員（會員代表）查閱；第12條沒有明定這類會議紀錄要保存幾年。';
 return {direct:true,category:'社會團體會務｜會議紀錄留存',title:'會議紀錄自行留存，不直接套會計憑證的年限',
  summary:'如果是一般協會，'+anchor+'不要因已滿五年或十年就銷毀，也不能只拿收據的保存年限來算。',
  steps:[['會議紀錄與會計文件分開','保留能證明開會日期、出缺席及決議的正式紀錄，依規提供會員查閱；查閱不是把整份具名簽到簿或個資公開。會計帳簿、憑證和會計報告表冊則另依社會團體財務處理辦法第21條；如果一份附件也是會計或補助案依據，須再核對相關保存要求。'],
   ['要改成電子檔，先不要把原件丟掉','掃描可作備份，但不能只因掃描就認定能銷毀紙本。先檢查章程、主管機關或補助規定，以及是否還有核銷、查核、異議或訴訟；保持文件完整可查。已報備的會員大會紀錄和團體應自行保存的紀錄，也不是二選一。']],
  refs:[refs[0],{title:'社會團體財務處理辦法第21條：會計檔案保存規則',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=21'}],questionState:{focus:'meeting-record-retention'},actions:[]};
}
function electionOmission(q){
 const raw=String(q??'').normalize('NFKC').replace(/s/g,'');
 const t=raw.replace(/(?:不是|並非|不是在問)(?:商業(?:同業)?|工業(?:同業)?|職業)?公會(?=[,，。;；]|$)/g,'');
 if(!t||t.length>195||/合作社|信合社|信用社|公會|工會|基金會|農會|漁會|公司|管委會|董事會|社區發展協會|親屬|刑事|偽造文書|公文|來函|補助|罷免|重計|開錯票|同票/.test(t))return null;
 if(!/紀錄|記錄/.test(t)||!/改選|選舉|投票|開完票|當選/.test(t)||!/漏.{0,10}(?:寫|記|段|記載)|沒.{0,7}(?:寫|記|把.{0,5}寫上)|補記|補成|補字|補登|補正|另作更正|填入|寫成|寫進/.test(t))return null;
 const ordinary=/一般協會|普通協會|協會|社會團體|人民團體/.test(t)&&!/不是(?:一般|普通)?協會|不是(?:社會|人民)團體/.test(t);
 const reset=/^(?:換題|換一題|換個問題|新題)/.test(t);
 const originalVote=/(?<!沒)有.{0,5}(?:合法)?(?:選舉結果|投票|進行選舉|完成改選|開完票)|[已確]實(?:有)?(?:投票|選舉|改選|選完)|已(?:經)?完成.{0,8}(?:理監事)?改選|當選名單|合法改選已經做完|不是沒選/.test(t);
 const notVoted=/根本沒(?:有)?(?:投票|選舉|改選|選)|沒有(?:投票|選舉|改選)|沒投票|沒有進行.{0,3}(?:改選|選舉)|當天沒選|事後.{0,8}(?:補投|投票)|群組.{0,8}(?:補投|投票)|群組先投/.test(t.replace(/不是.{0,5}(?:事後投票|沒投票|沒選)/g,''));
 if(!ordinary&&(reset||!notVoted||!/當天|那天|當作|冒|寫成/.test(t)))return null;
 const summary=notVoted&&!originalVote?'當天沒有投票，就不能把事後群組投票寫成當天已改選。':'已依法完成選舉而紀錄漏寫，可以按原始資料據實補正；如果當天沒有投票，就不能事後投票再填成當天已改選。';
 return {direct:true,category:'協會會務｜改選紀錄補正',title:(ordinary?'一般協會：':'')+'更正已做的選舉紀錄，不是事後補投',summary,
 steps:[
 ['若當天確實選完，按原資料補正','先核對當時的簽到和選務資料、開票結果及當選名單。保留原版、選務資料與更正版本，記下實際更正日期、原因及更正處；不要倒填，也不要拆動依法封存的票件。已送出的，向原受理主管機關說明並核對補送方式。'],
 ['若當天根本沒有選，依法另辦','不得以群組補投、補寫或補簽當作先前已有決議。依適用選舉規定安排合法召集及選務；通訊等方式僅在符合法定例外時適用。'],
 ['大會紀錄仍從實際閉會後起算','若是一般協會會員（代表）大會，原則閉會後30日內報主管機關備查；整理、更正或有人後來補簽不重新起算。已逾期照實核對補正，不改原會議日期。']],
 refs:[refs[0],{title:'人民團體選舉罷免辦法第3、26條：選舉方式與選務資料',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050093'}],
 actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={filingKind,retention,selected,officialLetter,electionOmission};return;}
root.verifiedAssociationMinutesFilingKind=filingKind;
root.verifiedAssociationMinutesFilingSelection=selected;
root.verifiedOfficialMinutesSupplementLetter=officialLetter;
root.verifiedAssociationElectionMinutesOmission=electionOmission;
root.verifiedAssociationMinutesRetention=retention;
})(typeof window!=='undefined'?window:globalThis);
