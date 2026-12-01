(function(root){
'use strict';
const law=(title,pcode,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+n});
const p=n=>law('人民團體法','D0050091',n), g=n=>law('人民團體會務輔導辦法','D0020094',n), h=n=>law('醫師法','L0020001',n), c=n=>law('商業團體法','D0050100',n), cr=n=>law('商業團體法施行細則','D0050101',n);
const norm=x=>String(x??'').normalize('NFKC').replace(/\s/g,'');
function result(category,title,summary,steps,refs){return {category,title,summary,steps,refs,direct:true,questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};}
const explicitCommercial=/(?:商業同業公會|商業公會)/;
const negCommercial=/(?:不是|並非|不屬於|非指)(?:在問)?(?:商業同業公會|商業公會)/;
const otherGroup=/工業同業公會|工業會|信用合作社|信合社|合作社|社區發展協會|醫師公會|社工師公會|工會/;
const cleanContrast=t=>t.replace(/(?:不是|並非|不屬於)(?:在問)?(?:一般)?(?:合作社|信用合作社|協會|社會團體|工業會|工業同業公會|工會)(?=$|[，,、。；;!?？！])/g,'');
const isReset=/^(?:換個問題|換一題|換題|另問|再問別的|換新問題)/;
const isFollow=/^(?:那|如果|更正|我更正|補充|剛才|剛剛|其實)/;
const replacement=/改派|更換(?:會員)?代表|(?:代表|公司).{0,8}(?:換人|改由|換了)|(?:新(?:的)?|原|舊)(?:公司|會員)?代表|派(?:新人|另一位|任新人)|已派任|重新指派/;
function reassignment(q,prior){
 const raw=norm(q), t=cleanContrast(raw);
 // Seating an officer is a different question from counting a representative or proxy.
 if(/理事長|理監事|監事召集人|(?:理事|監事)(?:職|席|位|出缺)/.test(t)&&/候補|遞補|補選|補推/.test(t))return null;
 if(!t||t.length>450||negCommercial.test(t)||otherGroup.test(t))return null;
 const explicit=explicitCommercial.test(t), next=prior?.commerce&&isFollow.test(t)&&!isReset.test(t)&&replacement.test(t)&&!/一般協會|社會團體/.test(t);
 if(!explicit&&!next)return null;
 const event=/會員大會|臨時大會|開會|會議|通知|出席|表決|投票|代投|委託|代理|名冊|議決|勾選/.test(t);
 const topic=replacement.test(t)&&(event||next&&/改派.{0,8}(?:未完成|還沒完成|尚未完成)|只是打算換人/.test(t));
 if(!topic)return null;
 const pending=/(?:還沒|尚未|沒有|未曾)(?:正式)?改派|(?:改派|派任|派定).{0,8}(?:未完成|還沒完成|尚未完成|還沒辦|仍在辦)|沒有改派|不是改派|只是(?:請假|打算換人)|只有(?:請假|意願)|僅想換人|尚未正式/.test(t);
 const replaced=!pending&&/(?:已經|已|剛|正式)(?:經)?(?:正式)?(?:改派|派任|派定|換人|另派)|(?:新(?:的)?(?:公司|會員)?代表).{0,12}(?:已派|已經派|已定|派任|接任)|(?:會員公司|公司).{0,8}(?:換了|更換了|改派了)|(?:代表)?被改派|本週派新人|派定(?:新代表|另一位|新人)/.test(t);
 const left=/(?:離開|離職|辭職|辭任|解任|被解聘)/.test(t);
 // Ordinary proxy requests with an explicit denial of reassignment still use the established route.
 if(pending&&!next&&!/舊|原|接著|名冊|原來|仍有效/.test(t))return null;
 if(!replaced&&!pending&&!left&&!next)return null;
 const status=replaced?'new':pending?'pending':'check';
 const title=status==='new'?'改派已生效：舊代表的委託不能沿用':status==='pending'?'尚未正式改派：先核對現在仍有效的代表':'先核對現任代表資格，不以舊名冊直接計票';
 const summary=status==='new'?'新代表正式派定後，原代表喪失該公司的代表資格。舊人不能用原身分出席、投票，也不能沿用以原身分簽的委託。':status==='pending'?'只有打算改派，不能先用新人替代。先確認原代表仍符合資格；若已離職或不符第16條，也不能只因在舊名冊就算出席或投票。':'先核離職或改派是否已生效。原代表若已不符合第16條或新代表已正式派定，別用舊名冊或舊委託把他列進出席與投票。';
 const isBoard=/理事會|監事會|理監事會/.test(t)&&!/會員.{0,4}大會|臨時大會/.test(t);
 const steps=[
  ['先把書面改派和名冊核清楚','確認公司是否已正式派定、何時生效及新代表的法定資格，向公會核對書面變動及現行名冊。改派只改代表，不等同退出公會，也不是把舊委託轉給新人。'],
  ['會議通知給當時具資格的人',isBoard?'確認這次是理事會或監事會，先用適用章程及會議規則通知當時有職權的人；若名冊異動，留存更正、通知紀錄。不要把會員大會的代理方式套給理監事會。':'不是只把通知寄舊人就算完成。若通知已發，要核對正式改派時點、原通知送達對象及新代表能否依法取得通知；留補送紀錄，來不及符合程序時再和會務／主管機關核對是否應延期。會員大會通常十五日前通知；緊急事故臨時會議，須送達能適時到會才有例外。不要只因本週改派就假定必須改期或一定不用。'],
  [isBoard?'理監事會不得委託':'大會只算本人或合規書面代理',isBoard?'理事、監事應親自出席。若失代表資格且原人也任理監事，依商業團體法第25條處理解任與候補遞補，不能用委託書補。':'現任合格代表不能來，才可依法另用書面委託其他具資格代表；不收空白、不得重複計票。一人最多代理一人，代理總數不超過親自出席人數的一半，依受託人簽到先後計。'],
  ...(/修章|改章|章程.{0,6}變更/.test(t)?[['修章須由會員大會決議','修章至少全體會員代表三分之二出席、且出席代表三分之二同意；理事會不能拿委託書代為決定。會前另核適用通知和已列明的議程。']]:[])
 ];
 return {...result('商業同業公會｜會員代表改派',title,summary,steps,[c(16),c(18),c(19),c(25),c(28),c(29),cr(13),cr(14),cr(16)]),commercialRepresentativeContext:{commerce:true}};
}
function rememberCommercialRepresentative(q){
 const t=cleanContrast(norm(q));
 return explicitCommercial.test(t)&&!negCommercial.test(t)&&!otherGroup.test(t)&&/(?:派|會員代表|公司代表|代理|委託)/.test(t)?{commerce:true}:null;
}
function route(q){
 const t=norm(q);
 if(!t||t.length>450)return null;
 const med=/醫師公會/.test(t)&&!/(?:不是|並非|非屬|不是指)(?:醫師公會)/.test(t);
 const commerce=/商業(?:同業)?公會/.test(t)&&!/(?:不是|並非|非屬|不是指)(?:商業(?:同業)?公會)/.test(t);
 const proxy=/委託|代理|代為投|代投|找同事替|請員工帶/.test(t);
 const charter=/章程|修章/.test(t), addr=/會址|會所|搬家|搬遷/.test(t), election=/改選|改遴|選理監事|換理監事|選任職員/.test(t);
 if(med&&(charter||addr&&election)&&(election||addr||/主管機關|會前|會後|門檻|票數/.test(t))){
  const variant=/牙醫師公會|中醫師公會|全國聯合會/.test(t);
  const local=!variant&&/屏東|縣[（(]?市|地方公會|本縣/.test(t);
  return result('醫師公會｜會務與醫療監督','醫師公會的修章、會址和改選分開辦',
    '醫師公會不是商業同業公會或職業工會，不能照用那些團體的出席門檻。'+(local?'屏東縣級公會的章程、改選等會務先向屏東縣政府的人民團體窗口確認；醫療目的事業另受衛生主管機關指導監督。':'會務找所在地或相應層級的人民團體主管機關，醫療目的事業另受衛生主管機關指導監督。'),
    [
      ['會前先核對章程、議程與通知','會所所在地是醫師公會章程事項。換門牌或在同一區域遷址，先核對章程寫到哪個層級及現有登載；若要改章程，不能只報一個新門牌。定期會員（代表）大會通常按人民團體法第26條及會務輔導辦法第10條，十五日前通知會議種類、時間、地點及議程，並依法報請主管機關列席。不要把緊急會議例外當作例行改選的縮期方式。'],
      ['修章不等於改選，各自決議和記錄','醫師法有特別規定優先。一般會務原則按人民團體法第27條：非另有適用特別規定的大會須過半數出席，修章須出席者三分之二以上同意；如另有法院法人登記，請核對民法第53條及承辦程序，不把一般會務門檻當作所有法人一律。改選則依醫師法第37條，由會員（代表）大會選理監事，並按適用選罷規定與章程辦，不以修章同意票代替；章程變更怎麼影響本屆選舉，會前先對表並列入議程。'],
      ['會後送大會紀錄及變更文件，不是全部重立案','通常備大會紀錄、章程修正對照與修正全文、會址依據、當選與職員簡歷名冊、適用的理監事互選紀錄。人民團體法第54條所列章程、選任職員簡歷或負責人名冊異動，三十日內報人民團體主管機關核備；大會紀錄依會務輔導辦法第12條閉會後三十日內報備查。醫師法第38條規定立案文件分送中央及所在地衛生主管機關備查；這是立案規定，不等於每次異動須重立案或必須同一套文件分送。異動要不要另送衛生窗口及會址佐證，先核對立案機關要求。']
    ],[h(36),h(37),h('37-1'),h(38),h(39),p(1),p(3),p(26),p(27),p(54),g(10),g(12),law('民法','B0000001',53)]);
 }
 if(commerce&&!med&&proxy&&/會員|公司代表|員工|投票|出席/.test(t)&&!/工業同業公會|合作社/.test(t)){
   if(/(?:理事會|監事會|理監事會)/.test(t)&&(!/會員.{0,4}大會/.test(t)||/(?:不是|並非)會員.{0,4}大會/.test(t)))return result('商業同業公會｜理監事會出席','理事會、監事會不能拿委託書代替本人','這是理監事會，不是會員大會。理事、監事應親自出席，不得委託代理。',[],[cr(29),c(19)]);
   const alreadyRep=/(?:委託|由|請).{0,15}(?:另.{0,3}|其他|一名)會員代表/.test(t);
   return result('商業同業公會｜會員代表代理',alreadyRep?'可書面委託其他會員代表，但有名額上限':'公司員工不因持委託書就能代投',
   alreadyRep?'可以。若對方已是本公會另一名符合資格的會員代表，可書面委託他出席會員大會；每人最多代理一人，全場也有限額。':'如果那位員工不是本公會已依法具資格的其他會員代表，就不能拿委託書代原代表投票。若他本身是另一名有資格的會員代表，才依書面代理規定核對。',
   [
    ['先分代理出席與公司改派代表','原代表這次不能親自到，依商業團體法第19條只能書面委託其他會員代表出席會員大會。公司的員工可以代送文件，不因此取得代表或表決資格。公司要正式更換原派代表，是第16條的改派程序；向公會核對名冊、書面申報及時程，不用委託書當改派通知。'],
    ['一人只代理一人，另看全場半數上限','每位會員代表最多代理一人，代理總人數不能超過親自出席人數的半數；依施行細則第16條按受託人簽到先後計算，超出後的代理無效。這只適用會員大會，理事會或監事會仍須本人出席。']
   ],[c(16),c(18),c(19),cr(14),cr(16),cr(29)]);
 }
 return null;
}
if(typeof module==='object'&&module.exports)module.exports={route,reassignment,rememberCommercialRepresentative};
else {root.verifiedProfessionalGuildMeetingRules=route;root.verifiedCommercialRepresentativeReassignment=reassignment;root.rememberCommercialRepresentative=rememberCommercialRepresentative;}
})(typeof window==='object'?window:globalThis);
