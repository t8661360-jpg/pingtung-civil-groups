(function(root){
'use strict';
const labels={private:'一般民間人士，沒有政府身分',public:'公務人員或機關依法聘用、僱用',unknown:'還不確定聘用身分'};
const reset=/^(?:再換題|換一題|換題|新題|換個問題|換一個問題|另外是|另案)[，,。:：；;]*/;
const all=(title,pcode)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+pcode});
const single=(title,pcode,no)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+no});
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(reset.test(raw))prior=null;
 const t=raw.replace(reset,'').replace(/(?:不是|不談|並非)(?:一般)?(?:合作社|工業同業公會|商業同業公會)/g,'');
 if(!t||t.length>400||/合作社|商業公會|工業同業公會|公會|工會|基金會|財團法人|政務人員|兼行政的教師|公營事業/.test(t))return null;
 const chosen=t.match(/^櫃檯確認協會理事兼政黨身分:(private|public|unknown)$/)?.[1];if(chosen&&!prior)return null;
 const org=/協會|社會團體|社團法人|人民團體/.test(t);
 const office=/理事長|理事|理監事|監事|協會幹部/.test(t);
 const party=/(?:政黨|地方黨部|黨部|黨職|入黨|黨團).{0,16}(?:主委|主任|幹部|黨務|職務|兼任|能不能|可以|加入)|(?:兼任|當|擔任|同時|辭掉|退出).{0,18}(?:黨部|政黨|黨職)|黨部(?:主任|主委)|政黨地方分部/.test(t);
 const follow=!!prior&&/^(?:更正|再更正|補充|那|其實|如果|所以|改一下)/.test(t)&&/聘用|約聘|派駐|政府|公務員|黨部|政黨|入黨|會費|章程|辭職/.test(t);
 const activity=t.replace(/(?:不|並不|沒有|不涉及|並未|未曾|不是要|不問|不提)(?:替協會|以協會名義|使用政府場地|幫忙|從事)?(?:助選|站台|宣傳|支持|捐贈)/g,'');
 const explicitlyInstitutional=/(?:以|用|拿|動用)(?:協會|本會|團體)(?:的)?(?:名義|會費|補助|資源).{0,10}(?:助選|站台|捐贈|發文支持)|(?:協會|團體)(?:決定|要|想).{0,8}(?:捐.{0,12}候選人|助選|站台)|不是問個人兼任/.test(activity);
 if(!chosen&&(explicitlyInstitutional||!(follow||org&&office&&party)))return null;
 const ambiguous=/(?:不確定|不知道|沒查清|還沒查|尚不明|不清楚).{0,38}(?:公職|公務|聘用|約聘|外包|派駐|身分)|(?:依法聘用|約聘).{0,13}(?:還是|或).{0,10}(?:外包|派駐)/.test(t);
 const govNegative=/不是公務員|非公務員|並非公務員|不具(?:公職|公務員|政府聘用)身分/.test(t);
 const negHiring=/(?:不是|並非|未曾|未|沒有)(?:直接)?(?:由|受|經)?(?:縣府|縣政府|市府|政府|公所|機關)?(?:依法|直接|正式)?(?:約聘|聘用|聘僱|僱用|任用)/;
 const directWords=t.replace(new RegExp(negHiring.source,'g'),'').replace(/(?:不是|不算|不具|並非|非)(?:正式|編制內)?(?:公務員|公務人員)/g,'');
 const outsourced=/(?:外包|承攬|派遣)(?:公司|廠商|人員|單位)?.{0,8}(?:派駐|派遣|僱用|派來)|(?:政府|機關|公所|縣府)(?:的)?(?:外包|委外)人員|派駐廠商/.test(t)&&!/(?:不是|並非|不屬於)(?:外包|派遣)(?:的)?(?:公司|人員|廠商)?/.test(t);
 const hasPublic=/(?:縣府|縣政府|市府|公所|公家|政府|機關).{0,15}(?:依法)?(?:約聘|聘僱|聘用|僱用|編制內)|依法(?:聘用|僱用).{0,14}(?:縣府|市府|縣政府|公所|機關)|(?:依法任用|編制內)(?:的)?.{0,6}公務員|(?:是|為|擔任|具).{0,8}(?:公務員|公務人員)/.test(directWords);
 const privateOnly=/純民間人士|一般私人|沒有政府(?:任用|聘用|工作|身分)|自己是民間|不具公職|非公職/.test(t)&&!/不是一般私人/.test(t);
 const mode=chosen||(ambiguous||outsourced&&hasPublic?'unknown':outsourced?'outsourced':hasPublic?'public':privateOnly?'private':govNegative||negHiring.test(t)?'other':follow?prior.mode:'unknown');
 const privateLine='就一般社會團體而言，《人民團體法》沒有把兼任黨部職務本身列為理事當然解任的事由；不是看到兩個職稱就要辭理事。仍要分別查協會章程、政黨的任職規則和適用的特殊規定，不能當成所有人都能兼。';
 const publicLine='如果是《公務人員行政中立法》適用或準用人員，可以加入政黨，但不能兼任政黨職務。依法由機關聘用或僱用的人員也在第17條準用範圍；沒有替誰助選，不會消除這項兼任限制。';
 const outsourcedLine='由外包公司派駐，不等於由機關依法聘用或僱用。不能只憑工作地點就套用行政中立法的兼職限制，也不能因此斷言一定能兼。先核對聘僱文件的雇主、聘用依據和有無其他適用身分，再分別查協會章程與黨部任職規則。';
 const unknownLine='先分清是不是依法任用的公務人員，或由機關依法聘用、僱用等準用身分；只說「在政府上班」或「不是正式公務員」還不夠。若適用行政中立法，可入黨但不得兼任政黨職務。';
 const steps=[
  ['先分清個人黨職與協會理事職務',mode==='public'?'應先請任職機關人事核對聘用依據與黨部職務內容；如果確屬適用人員，不能因是無給職、未助選或休假就兼任黨部職務。不能反過來推論一定要辭掉協會理事；協會理事另查服務規範、利益衝突、章程及具體身分。如果也適用公務員服務法第15條，兼任非營利團體職務原則須經服務機關同意；無報酬且不影響本職，依法改報備查。不能把這項備查例外用於政黨職務。':privateLine+' 公司承攬或派駐與機關依法聘用不是同一件事；有疑義拿任用文件向實際任職單位人事核對。'],
  ['不是只因兼職就當然報縣府','若協會章程所列資格未改、負責人或選任人員名冊沒有異動，不要把個人兼任直接當作協會改選事件。若真的發生需核備之章程、選任職員簡歷冊、負責人名冊異動，才依人民團體法第54條辦理。個案有其他應報要求時，核對條文和主管機關指示。'],
  ['協會的名義和資源是另一個問題','個人職稱不代表協會支持任何候選人。用協會名義發布聲明、使用會費或補助、為政黨或候選人提供資源，須另外核對團體宗旨、有效授權、補助條件與政治獻金等適用規範；不能從個人兼職推論協會也可以做。']
 ];
 return {direct:true,category:'一般協會｜理事個人兼任政黨職務',title:mode==='public'?'適用行政中立法者可入黨，不得兼政黨職務':mode==='private'?'一般民間理事，不因兼黨職就當然解任':mode==='outsourced'?'外包派駐不等於機關依法聘用':'先確認任用身分，再判斷可否兼黨職',summary:mode==='public'?publicLine:mode==='private'?privateLine:mode==='outsourced'?outsourcedLine:unknownLine,steps,refs:[all('人民團體法第12、17、23、41、54條：章程、理監事資格及異動','D0050091'),single('公務人員行政中立法第2條：適用身分','S0110036',2),single('公務人員行政中立法第5條：得加入、不得兼任政黨職務','S0110036',5),single('公務人員行政中立法第17條：依法聘用、僱用等準用','S0110036',17),...(mode==='public'?[single('公務員服務法第15條：非營利團體兼職','S0020038',15)]:[])],partyRoleContext:{mode},questionState:{focus:'cross-association-party-role'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...((mode==='unknown'||mode==='other')&&!chosen?{choiceHeading:'這名協會理事的任用身分是哪一種？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認協會理事兼政黨身分:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedAssociationPartyRole=route;
})(typeof window==='object'?window:globalThis);
