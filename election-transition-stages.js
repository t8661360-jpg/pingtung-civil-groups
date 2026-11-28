(function(root){
'use strict';
const e=n=>({title:'人民團體選舉罷免辦法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno='+n});
const a=n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno='+n});
const data={title:'個人資料保護法第5、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'};
const stages={pre:'投票前退出參選',decline:'當選後、就任前放棄',office:'就任後辭職'};
const texts={
 pre:['投票前：先把候選人退出與投票資格分開','請先留下本人退出的書面或可核實紀錄，核對章程、選務規定、這次用的票種及已發通知。第6條的參考名單不是封閉候選名單；應保留與應選名額相同的空白格，不因退出任意刪減。不要臨場自行劃掉、替選民改票或直接認定一定要重發通知；印製、更新公告與是否影響合法投票或通知，須依本次規定與主管機關核對。'],
 decline:['已當選但還沒就任：可放棄當選','第15條允許當場放棄，或在就任前以書面提出。理監事任期原則從本屆第一次理事會之日算，不以是否已送縣府、核備或交接判斷。保留原開票結果與放棄證明，補記實際日期及處理經過，不回頭塗改原紀錄。'],
 office:['已就任：按辭職程序走','依第27條以書面提出，由理事會或監事會依職務分別決議，並於下次會員（代表）大會報告。辭職後原任期不得再當選同一職務，理事或監事不得退為候補；候補若書面放棄遞補，也不得保留候補身分。'],
 replace:['候補、同票與補選：不等於整場重選','理事、監事分別由合法候補按次序遞補；有法令或章程名額比例時，按同類別的候補遞補。先核對原始名次，別自行補填未選出的候補。相同職位的同票名次抽籤，不能由主持人選人；未到場或唱名三次仍不抽，由主持人代抽。依序遞補後不足章程名額三分之二，應補選足額，不是全部重新選舉。'],
 dual:['同一人同時當選理事及監事：不保留兩職','由本人當場擇一；本人不在場或沒有選定，取票數較多的職位，同票抽籤。若一項是正式當選、另一項是候補當選，以正式當選為準。另有被選舉資格或本人未出席的疑問，核對本次章程、資格與紀錄，不以事後口頭同意代替法定選務。'],
 evidence:['票數有爭議：保全原票，按期限書面異議','應當場開票、宣布結果。當場向主席或主持人提出，或由出席參加者自結果宣布日起十五日內向團體提出書面異議；團體收到後十五日內查明且書面回復。紙本票宣布後全數包封、由主席與監票員驗簽；沒有爭訟才在本屆任期屆滿且改選完畢後銷毀。對帳或更正要保留原檔及依據，不能自行拆票袋或覆改，也不以送縣府代替內部程序。'],
 board:['改選理事長另外辦，報縣府也不是發生爭議時的補救','理事長通常由理事依章程互選，不以會員大會投理監事票直接替代。首次理、監事會各自依第12條安排，若要同日須一併通知，且當選不限出席者時須各該全體當選人同意才可同日召開。向主管機關報送會議或異動文件前，先向承辦核對未決點與送件時限，據實附異議及處置文件，不自行推定縣府已裁定或逕行延後。'],
 privacy:['選舉結果與投票人個資分開','無記名票不公開個人投票選擇。不要把含姓名、簽到或可識別票意的整份資料任意貼群組；如要提供結果，以必要資訊與法定用途為限。']
};
function route(input){
 const raw=String(input??'').trim(); const s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>650||/合作社|社員|工會|公會|商會|公司股東|公職|政黨|里長|村長|立委|通訊選舉|罷免連署/.test(s))return null;
 const pick=s.match(/[;；]小屏改選階段:(pre|decline|office)$/)?.[1];
 const q=s.replace(/[;；]小屏改選階段:(pre|decline|office)$/,'');
 const candidate=/候選人|參選|登記參選|退選/.test(q);
 const pre=/(?:選前|投票前|開會前|選舉前).{0,14}(?:退出|撤回|撤|退選)|(?:退出|撤回參選|退選).{0,12}(?:票|通知|名單)|候選人.{0,7}(?:先撤|不選|退出|退選|撤回)/.test(q);
 const decline=/(?:放棄|拒絕)當選|拒(?:絕)?就任|當選人?.{0,16}(?:不願|不想|不接|放棄|拒絕)|(?:選完|開完|就任前).{0,12}(?:不接|不願|放棄)|還沒(?:有)?就任.{0,12}(?:不接|辭|退出)/.test(q);
 const office=/(?:就任後|上任後|已(?:經)?(?:就任|上任)).{0,14}(?:辭職|請辭|不做|辭)|(?:已(?:經)?(?:就任|上任)).{0,16}(?:退|不當)/.test(q);
 const dual=/同時.{0,7}當選.{0,12}(?:理事.{0,7}監事|理監事)|同時.{0,7}(?:當選)?理監事.{0,8}(?:兩|兼)|同時當選理監事/.test(q);
 const dispute=/異議|不服|抱怨|不符|封|保存|銷毀|開票紀錄|塗改|原紀錄|票數.{0,8}不/.test(q);
 const rec=/遞補|候補|同票|補選|重選/.test(q);
 const report=/縣府|主管機關|核備|備查/.test(q);
 const board=/理事長.{0,8}(?:選舉|還沒辦)|選理事長|第一次理事會/.test(q);
 const privacy=/選票.{0,8}姓名|投票人.{0,10}姓名|票意|投票姓名/.test(q);
 const org=/協會|人民團體|社會團體|會員(?:代表)?大會/.test(q);
 const context=/理(?:事長|監事|事)|監事|會員|當選人|候補|改選/.test(q);
 const choose=!pick&&[pre,decline,office].filter(Boolean).length>=2&&/不確定|哪一種|讓我點選|三種階段/.test(q)&&!/這次.{0,8}無記名|一人|另有人/.test(q);
 if(!pick&&!choose&&!(context&&((pre&&candidate)||(decline&&(org||rec||dispute||/當選人|理事|監事/.test(q)))||(office&&/改選|當選|候補|遞補/.test(q))||(dual&&dispute&&rec))))return null;
 const main=pick?[pick]:[pre?'pre':null,decline?'decline':null,office?'office':null].filter(Boolean);
 const refs=new Set(),steps=[];
 const add=(k,...n)=>{steps.push(texts[k]);n.forEach(v=>refs.add(v));};
 const out={direct:true,category:'協會選務｜退出、遞補及票務',questionState:{focus:choose?'clarify':'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 if(choose)return {...out,title:'先確認進度：選前、當選未就任，還是已就任？',summary:'這三種情況不能一律當作辭職或重新選舉。選最接近的狀況，再核對票或候補。',steps:[],refs:[e(6),e(15),e(27),e(28)],choiceHeading:'目前進展到哪一步？',choices:Object.entries(stages).map(([k,label])=>({label,question:raw+'；小屏改選階段:'+k}))};
 for(const k of main){if(k==='pre')add(k,6);if(k==='decline')add(k,15,28);if(k==='office')add(k,27);}
 if(dual)add('dual',16);
 if(rec||dual||main.includes('decline')||main.includes('office'))add('replace',15,17,19);
 if((dispute&&!main.every(k=>k==='pre'))||dual)add('evidence',25,26);
 if(board||(report&&(dual||main.includes('decline'))))add('board',12);
 if(privacy)add('privacy',4);
 if(!steps.length)return null;
 const multi=main.length>1||dual;
 return {...out,title:multi?'協會改選：按階段處理退出、同票與異議':main[0]==='pre'?'投票前退出：先核對選票和通知，不要臨場自行改票':main[0]==='decline'?'當選但未就任：先記錄放棄，依候補順序處理':'已就任想退出：走書面辭職，不用放棄當選',
 summary:multi?'先分尚未投票、已當選未就任及已就任，再依原始結果核對雙重當選、同票、候補與票務，不把所有問題合成整場重選。':texts[main[0]][1],
 steps,refs:[...[...refs].map(e),...(report||board?[a(17),a(23)]:[]),...(privacy?[data]:[])]};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;return;}
root.verifiedElectionTransitionStages=route;
})(typeof window!=='undefined'?window:globalThis);
