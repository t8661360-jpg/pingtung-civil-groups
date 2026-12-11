(function(root){
'use strict';
const ref=(title,p,n)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const unauthorized=/(?:無故|沒有理由|沒有正當理由|沒理由|沒正當理由|無正當理由|沒開也沒理由|沒開也沒原因|無理由)/;
const notCalled=/(?:漏開|會次漏(?:了)?|未依法召[集開]|未依(?:規定|本法[^,，。;；!?]{0,12})召[集開]|未開|未召開|未召集|沒開(?:會)?|沒有開(?:會)?|沒有召集|沒有召開|沒召集|沒召開|不召集|不召開|不開(?:會)?|沒開過|都沒開|不開理事會|不開監事會|沒叫(?:理事|大家)開(?:理事會|監事會))/;
const attendance=/(?:另一位|另外一位|第二位|另有|其他|還有|相比|同時另一位)(?:[^,，。;；!?]{0,10})?(?:理事|監事)(?:[^,，。;；!?]{0,20})(?:真正缺席|真缺席|真的缺席|缺席|真的沒到)/;
const pairScope=/(?:縣(?:內)?商業同業公會|商業同業公會).*(?:縣商業會|縣市商業會)|(?:縣商業會|縣市商業會).*(?:縣(?:內)?商業同業公會|商業同業公會)/;
const n28={兩:2,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
const countOf=s=>n28[s]??Number(s);
const re28='(?:漏開(?:的是)?|(?:會)?漏召集(?:的是)?|(?:無故)?未召集(?:的)?)([2-9]|[1-9][0-9]|兩|二|三|四|五|六|七|八|九|十)(?:個(?:該開的)?)?(?:理事會|監事會)?(?:會次|次|監事會|理事會|(?=[,，。;；!?]|$))';
function pairResult(x){
 const c=x.convenerCount;const chair=x.convener==='super'?'監事會召集人':'理事長';
 const act=x.convener==='super'?'另行改推監事會召集人':'另行改選理事長，不是由會員大會重選整批理事';
 const tally=c>2?'無故未召集 '+c+' 個會次，已超過兩個；應解除'+chair+'的召集職務並'+act+'。第28條不當然使理事或監事席次出缺。':'只有 '+c+' 個會次，尚未達「超過兩個」；不能僅因這些會次按第28條解職。';
 let steps=x.secondary==='absence'?
  [['商業同業公會｜理事長未召集',tally],['縣商業會｜普通監事缺席','第29條須本人出席，請他人代理不算到場。連續缺席滿兩個會次視同辭職，由候補監事依序遞補；不可與公會理事長的召集會次合算。']]:
  [['縣商業會｜監事會未召集',tally],['商業同業公會｜理事會未召集',x.guildCount>2?(x.guildUnexcused?'無故未召集 '+x.guildCount+' 個會次，應解除理事長職務並另行改選；不當然使理事席次出缺。':'已知 '+x.guildCount+' 個會次未召集，還需確認這些是否無故。第28條不能僅憑未開即判解除職務。'):'只有 '+x.guildCount+' 個會次，尚未達「超過兩個」，不按第28條解職。']];
 return {direct:true,guarded:true,category:'商業團體｜未召集與未出席分開',title:'公會和商業會分別認定',summary:steps.map(s=>s.join('：')).join(' '),steps,refs:[ref('商業團體法第31條：分別召開','D0050100',31),ref('施行細則第28條：未召集','D0050101',28),ref('施行細則第29條：缺席','D0050101',29),ref('施行細則第41條：商業會準用','D0050101',41)],commercialConvenerContext:x,questionState:{focus:'commercial-convener-nonmeeting'}};
}
function paired(t,last){
 if(/^(?:換新題|另起一題|另一場|新問題)|(?:不是|並非)商業團體|合作社|工業同業|(?:不是|並非)無故|已依法召集|只是流會/.test(t))return null;
 if(last?.secondary==='absence'&&/^(?:接剛才|延續上題|更正上一題)/.test(t)&&/只更正商業同業公會理事長/.test(t)&&/縣商業會普通監事仍連續缺席兩次/.test(t)){
  const m=t.match(new RegExp(re28));
  return m?pairResult({...last,convenerCount:countOf(m[1])}):null;
 }
 if(!pairScope.test(t)||!/無故/.test(t))return null;
 const both=t.match(new RegExp('縣商業會監事會的召集人無故'+re28+'[^。]*?商業同業公會理事長則(只|也無故|同樣無故)'+re28));
 if(both)return pairResult({convener:'super',convenerCount:countOf(both[1]),secondary:'convener',guildCount:countOf(both[3]),guildUnexcused:both[2]!=='只'});
 const mixed=t.match(new RegExp('商業同業公會理事長無故'+re28+'.*?縣商業會普通監事不是召集人.*?連續兩次無故未親到'));
 if(mixed)return pairResult({convener:'board',convenerCount:countOf(mixed[1]),secondary:'absence'});
 return null;
}

function route(q,last){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const pair=paired(t,last);if(pair)return pair;
 if(!t||t.length>320||!/(?:商業同業公會|我們同業公會)/.test(t)||/(?:不是|並非|不問)商業同業公會|合作社|一般協會|社會團體|工業|職業公會|縣商業會|市商業會|商業總會|聯合會|抵押|章程修正|改選結果|罷免|選票|監事查帳|補助|會員(?:代表)?大會|7日|七日|選票|代墊/.test(t))return null;
 const u=t.replace(/^(?:更正[:：,，]?)?(?:不是|並非|不問)(?:理事|監事)(?:本人)?(?:沒有出席|沒出席|不出席|沒來|沒到|缺席)[,，。;；:：]/,'');
 if(/(?:不是|並非)(?:理事長|召集人|常務監事)(?:沒開|不開|不召集|沒有開)|依法(?:召集|通知)但(?:出席|流會)|(?:有|已)(?:依法)?召集但流會|並非無故|不是無故|公假理由已/.test(u))return null;
 const board=/理事長|會長/.test(u)&&/理事會|(?:叫|通知)理事(?:來|到|開會)/.test(u);
 const supervisory=/(?:監事會.{0,8}召集人|召集人.{0,8}監事會|常務監事|監事會負責召集|召集的常務監事)/.test(u)&&/監事會/.test(u);
 if(!board&&!supervisory)return null;
 if(u.includes('理事長')&&u.includes('監事會')&&!board&&!/不是理事長|監事會召集人|常務監事/.test(u))return null;
 const alt=u.search(attendance),head=alt<0?u:u.slice(0,alt),tail=alt<0?'':u.slice(alt);
 const didNotify=/(?:依法(?:有)?(?:發過?|發出)?通知|有依法(?:召集|通知)|依法召集|合法通知|照規定(?:有)?叫|依規定(?:有)?通知)/.test(head.replace(/(?:沒有|未|並未|沒)(?:依法召集|合法通知|依法通知)/g,''));
 const failedQuorum=/(?:流會|未成會|沒成會|人湊不齊|人不夠|出席不足|不到開會門檻)/.test(head);
 const limitedNoncall=/[兩二2](?:個)?會次(?:無故)?(?:沒召集|未召集|不召集)|(?:無故)?(?:兩|二|2)次(?:無故)?(?:沒召集|未召集|不召集)|(?:漏開|沒召集|未召集|沒有召集)[^,，。;；!?]{0,5}(?:只有|剛好)(?:兩|二|2)(?:個)?(?:會次|次)/.test(head);
 const expressSuccessful=/開成了|並非沒開/.test(head);
 const noticeOnly=didNotify&&failedQuorum&&!limitedNoncall&&!/(?:多於|超過|逾)(?:兩|二|2).{0,10}(?:無故)?(?:沒有召集|沒召集|未召開)/.test(head);
 if((!notCalled.test(head)&&!noticeOnly)||expressSuccessful&&!noticeOnly)return null;
 const below=/(?:剛好|恰好|只有|僅|滿)(?:兩|二|2)(?:個)?(?:會次|次)|(?:兩|二|2)(?:個)?會次(?:都|沒有|沒|不)開/;
 const above=/(?:超過|逾|超出)(?:兩|二|2)(?:個)?(?:會次|次)|(?:[三3四4五5六6七7八8九9十]|[1-9]\d)(?:個|個別)?(?:會次|次)(?:都|沒|不|未|了|以上|仍|這樣|$|[，,。；;!?])|(?:[三3四4五5六6七7八8九9十]|[1-9]\d)(?:個)?會次|第[三3四4五5六6七7八8九9十](?:個)?(?:會次|次)/;
 const counts=head.replace(/(?:不是|並非|沒到|還不到)(?:連續)?(?:兩|二|2|三|3)(?:個)?(?:會次|次)/g, "");
 const onlyTwo=below.test(counts)||/(?:只有|只發生|僅有)(?:兩|二|2)(?:個)?(?:會次|次)|(?:兩|二|2)(?:個)?(?:會次|次)(?:都)?(?:沒理由|無故|沒有正當理由)(?:不召集|沒召集|沒有召集|沒召開|沒開)/.test(counts)||/剛好(?:兩|二|2)(?:個)?會次/.test(head)||/(?<!超過)(?<!超出)(?<!逾)(?:兩|二|2)(?:個)?會次[,，。;；!?]|漏開(?:剛好)?(?:兩|二|2)(?:個)?會次/.test(head);
 const third=(above.test(counts)||/會次漏(?:了)?(?:[三3四4五5六6七7八8九9十]|[1-9]\d)(?:個|次)/.test(head))&&!/沒有第三次|沒有第三個會次|未到第三次|不是超過(?:兩|二|2)次/.test(head), hypothetically=/如果|若|改成|再一|第三個會次還|沒有第三次|還是超過/.test(head);
 const fault=unauthorized.test(head)||/沒交代(?:正當)?理由/.test(head);
 const kind=board&&supervisory?'理事長、監事會召集人':board?'理事長':'監事會召集人';
 const replace=board&&supervisory?'另行改選理事長、改推監事會召集人':board?'另行改選理事長':'另行改推監事會召集人';
 const material='理事會、監事會各自每三個月至少開一次。細則第 28 條看的是無故不召集「超過二個會次」，不是滿二次；已依法召集但因出席不足流會，不能只憑流會就算未召集。';
 let summary;
 if(limitedNoncall&&didNotify&&failedQuorum)summary='依題述只有兩個會次無故未召集，另一場依法召集但流會不能算未召集，所以尚未達細則第 28 條「超過二個會次」門檻。';
 else if(noticeOnly)summary='不能把已依法召集、但因人數不足而流會，算成無故未召集。僅憑這些流會紀錄不能用細則第 28 條解除召集職務。';
 else if(!fault)summary='要先查是否無故未召集對應會議，且超過兩個會次。未確認原因及次數前，先不要認定'+kind+'視同辭職。';
 else if(onlyTwo&&(!third||hypothetically))summary='若只有兩個會次無故未召集，還未達細則第 28 條門檻。到第三個會次仍無故未召集，才是超過兩次。';
 else if(third&&!onlyTwo)summary='按您說的，若確實無故未召集已超過兩個會次，細則第 28 條視同辭職，應解除'+kind+'的召集職務，'+replace+'。';
 else summary='門檻是無故未召集超過兩個會次。只有兩次尚不足；第三次仍無故未召集才適用，先核對對應會議及每次的召集紀錄。';
 const steps=[['先算未召集的會次，不是缺席次數',material],['照規定處理這個召集職務','要件經核實後，解除對應職務並'+replace+'，不以本人先提辭職書或自請辭職同意票為前提。第 28 條本身不等於理事或監事資格一律喪失；是否另有應解任或遞補原因，請分開核實。'],['保留紀錄','保留會次、應召集日期、通知、事由及是否流會的證明，依章程和組織規定辦理；事實有爭議時請洽該公會主管機關，不補簽成已開會。']];
 if(tail){
  steps.push(['另一位理事或監事真的缺席：另用第 29 條','該理監事應親自出席、不能代理。連續缺席滿兩個會次，視同辭職，由對應候補依序遞補；除公假外，連續請假兩次只折算一次缺席。請如實核對每場簽到及假別。']);
 }
 if(/紀錄|記錄/.test(u)&&/分送|報備|多久|送給|哪兩類機關/.test(u))steps.push(['曾實際召開的會議紀錄另算','會議後十五日內將紀錄分送各會員，並報團體主管機關與目的事業主管機關備查。']);
 return {direct:true,guarded:true,category:'商業同業公會｜召集職務與缺席分開',title:'沒召集會議不等於本人缺席',summary,steps,refs:[ref('商業團體法第 31 條：每三月至少召開一次','D0050100',31),ref('施行細則第 28 條：無故未召集','D0050101',28),...(tail?[ref('施行細則第 29 條：理監事缺席','D0050101',29)]:[]),...(steps.some(a=>a[0].startsWith('曾實際'))?[ref('施行細則第 25 條：會後紀錄','D0050101',25)]:[])],questionState:{focus:'commercial-convener-nonmeeting',domain:'guild'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedCommercialConvenerMeetings=route;
})(typeof window!=='undefined'?window:globalThis);
