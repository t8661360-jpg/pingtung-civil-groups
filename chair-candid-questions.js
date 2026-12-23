(function(root){
'use strict';
const l=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>l('人民團體法','D0050091',n), e=n=>l('人民團體選舉罷免辦法','D0050093',n), g=n=>l('人民團體會務輔導辦法','D0020094',n), c=n=>l('合作社法','D0050112',n);
const civilMeeting= l('民法','B0000001',51);
const ministryMeeting={title:'內政部｜法人登記後的會員大會召集門檻',source:'https://www.moi.gov.tw/News_toggle3.aspx?PageSize=200&_CSN=1633&n=8361&page=1&sms=9015'};
const legalRefused=['已辦法院法人登記的社團：十分之一可以請求','由全體有資格會員（社員）十分之一以上，列明會議目的及理由向董事（理事）提出，保留書面和送達證明。董事收到請求後一個月內仍不為召集時，原請求人可向法院聲請許可；經許可才自行召集，不是向縣府請指定理事。董事不召集時，監事也可依民法第51條行使召集權。'];
const phone={label:'聯絡承辦',view:'contact',sub:''};
const dated=['快到任期的正常改選','一般協會通常在本屆理監事任期屆滿前一個月內召開會員（代表）大會，選出新理監事；確實有困難，向主管機關申請核准延期，最多三個月。理事長原則上由理事互選：有常務理事時，從常務理事中選；沒有常務理事時，由理事互選。章程若有主管機關依法核准的不同選任方式，先核章程。'];
const absent=['任期中出缺，先核對是不是只少了理事長','已確認理事長出缺後，通常在出缺起一個月內補選理事長，不用為此重選整屆。剩餘任期不足六個月，得在一個月內依章程或由常務理事互推一人代理；未設常務理事則由理事互推。辭職要先確認是否依法准辭，理事席次是否也出缺要分開看。'];
const refused=['會員如何促成大會','一般協會的定期會員（代表）大會每年一次。需開臨時大會時，理事過半數或會員（代表）五分之一以上可書面連署，或由監事會函請；用雙掛號寄給理事長，將掛號回執報主管機關備查。理事長收到後應在 30 日內召開；不能依法召開時，持書面與回執向主管機關反映，由主管機關依法指定一位理事召集，不要由連署人直接自行開會。'];
// Scoped oral arrears route for a company member of a commercial trade guild.
// Reuse later handlers for actual, disputed suspensions or more than one party.
function oralCommercialArrears(input){
 const s=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>235||!/商業同業公會/.test(s)||/工業|工會|合作社|一般協會|社會團體|商業會|總會|兩家|兩公司|另一家|甲.{0,90}乙|變更地址|賣|處分會館|借場地|修章|罷免|不是商業同業公會|現已.{0,6}停權|(?:已正式|已依法|已經|已被|確定被)(?:被)?停權|停權(?:已|處分已)生效|繳清|已補繳|補繳完/.test(s))return null;
 const masked=s.replace(/(?:不是|並非)(?:停業|沒停業|[一二兩三四五六七八九十\d]+個?月前(?:才)?(?:收到)?警告|[一二兩三四五六七八九十\d]+個?月)(?=[,;。!?]|$)/g,'').replace(/(?:從來沒|並未|沒(?:有)?|不曾)停業/g,'');
 if(/現在停業|暫停營業|(?:已經|確實|已)?停業.{0,8}(?:一年|月|沒復業)|(?:不知道|不確定|尚未確認).{0,10}欠費|另問|另外|又有/.test(masked))return null;
 const money=/(?:常年)?會費|欠費|(?:更正|改口).{0,32}(?:公司|會員).{0,7}(?:只)?欠/.test(masked);
 const role=/公司|會員店家|店家|行號|商號|會員/.test(masked);
 const ask=/停權|停.{0,9}(?:會員權利|會籍|權利)|除名|註銷|解職|續任|留任|代表.{0,7}(?:出席|表決|投票|扣|總數)/.test(masked);
 if(!money||!role||!ask)return null;
 const num='([0-9]{1,2}|[一二兩三四五六七八九十]{1,3})個?月';
 const patterns=[new RegExp('(?:累積|積了|積欠|欠繳|欠費|積|只欠|欠了|欠)(?:會費|常年費|常年會費)?(?:總共|總計|已經|剛好|已|整整|只|滿|到|了){0,4}'+num),
 new RegExp('(?:會費|年費).{0,4}(?:積了|累積|積欠|欠繳|欠了|只欠|積|欠)(?:總共|總計|已|滿|到){0,4}'+num)];
 const values=patterns.map(p=>masked.match(p)?.[1]).filter(Boolean);
 if(!values.length||values.some(x=>x!==values[0]))return null;
 const chars={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 const halves=values[0].split('十');
 const k=/^\d+$/.test(values[0])?Number(values[0]):halves.length===2?(chars[halves[0]]||1)*10+(chars[halves[1]]||0):chars[values[0]];
 if(!Number.isInteger(k)||k<1||/(?:不滿|未滿|不到|還差|左右|可能|約有).{0,5}(?:個?月)/.test(masked))return null;
 const noWarning=/(?:沒有|沒(?:有)?收到|尚未|未曾|未經|不曾)(?:正式|合法|依法)?警告/.test(masked);
 const warned=!noWarning&&/(?:經過|經|曾|已|有|早|先前|之前)(?:確實|經|依法|合法|收到|作成|給過)?警告|警告(?:過|都有|都走完|都完成|後|之後|已合法作成)|(?:勸告|催告)(?:及|與|和|跟|、)警告/.test(masked);
 const unpaid=/(?:還|仍|依然|還是|一直)(?:尚)?(?:沒|沒再|未|不|沒再)(?:有)?(?:繳|付|履行|交)/.test(masked);
 const predicate=masked.replace(/(?:能否|是否|可否|可以|可不可以|會不會|能不能|現在能|要不要|可以先).{0,6}停權/g,'').replace(/停權之後|依法停權後|停權後/g,'');
 if(/(?:明明|說是|證明|聲稱|異議).{0,8}(?:已|有|正式)停權|(?:確認是否|撤銷|解除)停權/.test(predicate))return null;
 const law=n=>l('商業團體法','D0050100',n);
 const summary=k<9?'目前欠會費 '+k+' 個月，未滿九個月。即使之前有警告，也不能只因這筆欠費停權、註銷會籍或解職。':
 warned&&unpaid?'已欠滿 '+k+' 個月，你也說已警告且仍未繳。前面的勸告、警告與程序若依法有效，可依第64條辦理停權；這不是直接註銷會籍。':
 noWarning?'即使欠滿 '+k+' 個月，未經有效警告，不能只憑月份直接停權。':'已達九個月這項門檻；要先確定依法警告後仍未繳，未查明前不直接停權。';
 const steps=[['欠費是從欠繳期間算','不是從警告之日才開始算九個月。滿三個月勸告；滿六個月且經勸告仍未履行，才警告；滿九個月且經有效警告仍不繳，才依法停權。'],
 ['會員大會代表及現任理監事',k<9?'若無其他有效限制，原本合格的代表仍可出席與投票，不因這筆欠費從會員大會全體代表數扣除，現任理事、監事也不能因此解職。':'只有依法作成停權且在生效期間，才排除受停權會員所派代表的出席、投票及會員大會全體代表數；該公司派出的現任理事、監事應依法解職。未生效前不先扣名額、不先解職。'],
 ['停權與會籍註銷不同','停權不等於直接從會籍除名，也不免除原來依章程應繳的常年會費。會費、歷次通知與正式處分生效時間請留存。']];
 return {direct:true,guarded:true,category:'商業同業公會｜會費欠繳與停權',title:'先看實際欠費月份及警告，再判斷停權',summary,steps,refs:[law(25),law(33),law(64),l('商業團體法施行細則','D0050101',27)],questionState:{focus:'commercial-oral-arrears-explicit'},actions:[phone]};
}
function commercialDuesEnforcement(input, enhanced=false){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>300)return null;
 const t=raw.replace(/(?:不是|並非)(?:在問|要問)?(?:一般)?(?:商業同業公會|商業公會|工業同業公會|職業工會|協會|合作社)(?=[。；;、，,]|$)/g,'');
 if(/工業同業公會|工業會|職業工會|工會|合作社|醫師公會|律師公會|建築師公會|會計師公會/.test(t))return null;
 const explicit=/商業同業公會|商業公會/.test(t);
 if(!explicit&&(!/公會/.test(t)||!/公司|行號|商號/.test(t)||/協會|社會團體/.test(t)))return null;
 const money=(enhanced&&/(?:會費|年費).{0,8}(?:拖|少繳|累積|欠)|(?:拖|少繳).{0,12}(?:會費|年費)/.test(t))||/欠.{0,8}(?:會費|費用)|會費.{0,9}(?:未繳|沒繳|沒交|逾期|欠|補繳|催)|(?:催|未繳|沒繳|沒交|積欠|補繳).{0,18}(?:會費|常年費)/.test(t);
 const status=(enhanced&&/到場|投票|表決|委託|受託|算人頭|分母|名冊/.test(t))||/停權|解任|解職|解除.{0,7}(?:理事|監事|職)|不讓.{0,8}(?:開會|出席|投票|表決)|不能.{0,9}(?:開會|出席|投票|表決)|禁.{0,3}(?:投票|表決)|會員代表資格|除名|會籍|勸告|警告|取消.{0,6}(?:資格|會員|出席)/.test(t);
 if(!money||!status)return null;
 if(enhanced&&explicit&&/(?:不欠|並未欠|沒(?:有)?欠)(?:任何)?會費/.test(t)&&/(?:只是|僅是).{0,10}(?:沒到|沒來|缺席|未出席)/.test(t)&&/分母|全體.{0,9}(?:扣|減|算)|名冊/.test(t)&&!/停權|解職|停業|註銷|理事會|監事會/.test(t)){
  return {direct:true,guarded:true,category:'商業同業公會｜會員大會出席與全體人數',title:'單純缺席不從全體代表分母扣除',
   summary:'不用扣。合格代表只是缺席，仍列入全體會員代表人數；實際出席人數要分開算。',
   steps:[['區分缺席與依法停權','施行細則第27條扣除的是依法停權會員所派代表，不是單純缺席的合格代表。']],refs:[l('商業團體法','D0050100',29),l('商業團體法施行細則','D0050101',27)],actions:[phone]};
 }
 const pat=/(?:拖了?|欠繳|欠了?|沒繳|沒交|未繳)(?:常年)?(?:會費|年費)?(?:已經|剛好|整整|只有|已|滿|到)?(\d{1,2}|一|二|兩|三|四|五|六|七|八|九|十|十一|十二)個?月/;
 const hit=t.match(pat);
 const k=hit?({'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12}[hit[1]]??Number(hit[1])):null;
 const paid=/已(?:經)?補繳|補繳清|已(?:經)?繳清|補繳完/.test(t);
 const noWarning=/(?:沒(?:有)?收到|沒(?:有)?發|尚未(?:收到|作成)?|未曾(?:收到)?|沒有經過|未經|不曾)警告|沒有被警告/.test(t);
 const warned=!noWarning&&/(?:警告(?:過|之後|後)|已(?:經)?(?:收到|遭到)?警告).{0,13}(?:仍未|還沒|還是沒|依然未|仍不).{0,6}(?:繳|付|履行)/.test(t);
 const asksRights=enhanced&&/到場|開會|出席|投票|表決|委託|受託|算人頭|分母|名冊/.test(t);
 const denied=/(?:沒(?:有)?|未|尚未|並未|不曾)(?:正式|依法|真正|被|作成)?停權|只有(?:被|收到)?警告|只有(?:被|收到)?勸告/.test(t);
 const inForce=!denied&&!/(?:是否|如果|假設|能不能|可以|能否|會不會).{0,4}(?:已|依法|正式)?停權/.test(t)&&/(?:已經|已確定|確實|已|遭到|受到)(?:依法|正式|作成|被)*停權|停權(?:決定|處分)?(?:已經|已|確實)生效/.test(t);
 // The statutory roster exclusion applies to a guild's members' assembly,
 // not all board/supervisor denominators or an ordinary absentee.
 const guildAssemblyRoster=explicit&&asksRights&&/會員(?:代表)?大會|全體(?:會員)?代表|開會分母|會員代表名冊/.test(t)&&!/理事(?:會|會議)|監事(?:會|會議)|出席股東|其他公司/.test(t);
 const zhSmall={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
 const asCount=txt=>{if(/^\d+$/.test(txt))return Number(txt);const parts=txt.split('十');return parts.length===2?(zhSmall[parts[0]]||1)*10+(zhSmall[parts[1]]||0):(zhSmall[txt]||0);};
 const totalMatch=t.match(/(?:名冊原|全體(?:原有|原本|有)?|原本(?:有)?)(\d{1,4}|[一二兩三四五六七八九十]{1,3})(?:名|位|人)(?!會員公司|公司|行號)/);
 const removedMatch=t.match(/(?:它派的|該公司派的|該會員派的|原有|^|[，,。；;！？!?])(?:這)?(\d{1,3}|[一二兩三四五六七八九十]{1,3})(?:名|位|個)代表/);
 const total=totalMatch?asCount(totalMatch[1]):0,removed=removedMatch?asCount(removedMatch[1]):0;
 const rosterText=(guildAssemblyRoster&&inForce&&!paid&&(k===null||k>=9))?'會員大會計算全體會員代表時，應扣掉該受停權會員所派的代表。'+(total>removed&&removed>0?'原有 '+total+' 位且含該 '+removed+' 位時，分母是 '+(total-removed)+' 位；已扣過就不再重複扣。':'請核對原名冊是否已扣除，避免重複扣除。'):'';
 const proxy=/委託|受託|代(?!表).{0,6}(?:出席|投票|開會)|(?:代(?!表)|幫).{0,7}(?:票|開會)/.test(t);
 const prefix=explicit?'':'如果公司／行號加入的是商業同業公會，';
 const answer=paid?'已補繳時，先核對公會有無正式停權或解職決議及生效日，不要認為補繳就自動回到某個理監事席位。':
  k!==null&&k<9?'若確實欠繳 '+k+' 個月，單以這筆欠費尚未達停權及因停權解職的門檻。':
  k!==null&&k>=9&&noWarning?'雖然欠繳 '+k+' 個月，如果公會並未依法警告，不能只憑到了九個月就停權。先確認公會是否確有依法警告的紀錄。':
  k!==null&&k>=9&&warned?'你已說警告後仍未繳，且欠繳已達 '+k+' 個月。如果前面的勸告、警告及程序都符合法規，依第64條可進入停權處理。':
  k!==null&&k>=9?'欠繳 '+k+' 個月達時間門檻，但仍要核對是否已依法警告、之後仍未履行，不能只算月份就宣告停權。':
  '先看實際欠繳多久，不是被催了多久。未到九個月，不能單憑這筆欠費停權或因此要求理監事解職。';
 const activeAnswer=asksRights&&!paid?(inForce&&k!==null&&k<9?'你說欠費 '+k+' 個月卻已因這筆會費正式停權，和第64條九個月的門檻不一致。請先核對正式處分依據及生效日，不要只憑月份或口頭說法改列名冊。':
   inForce?'若如你所說，這項停權是依法作成，且目前有效，該會員不得透過代表參加、投票或用委託規避；核對此次有效資格名冊後再計算出席。':
   denied||k!==null&&k<9?'欠費或警告本身不會取消資格。沒有其他有效限制、代表原本合格時，仍可出席、投票；不能只憑欠費把會員代表從應出席名冊剔除。':''):'';
 const law=n=>l('商業團體法','D0050100',n);
 const steps=[
  ...(rosterText?[['商業同業公會會員大會：扣除正式停權會員的代表',rosterText]]:[]),
  ...(asksRights&&proxy?[['委託出席另核資格和上限','商業同業公會會員代表不能親自出席會員大會，依第19條可書面委託其他合格代表；一名受託人最多代理一人，全場委託出席不得超過親自出席人數的二分之一。停權的會員不得用委託規避。理監事會另有規定，不沿用會員大會的委託規則。']]:[]),
  ['欠費到什麼階段，要看帳期和前置程序','依第64條：欠繳滿三個月，勸告；滿六個月且經勸告仍未履行，警告；滿九個月且經警告仍未履行，才停權。依法停權後才涉及參加會議、當選及團體權利；已當選的理事或監事依法處理解職。這不是一般協會除名規則，也不是一次催繳就可以解除職務。'],
  ...(/停權/.test(t)&&/(理事會|大會|誰決定|誰決議|誰可以|誰來)/.test(t)?[['停權由誰決定','第64條規定的是欠費期間，以及停權前要先勸告、警告；條文沒有寫停權要由理事會還是會員大會決議。請查公會章程和歷次決議，不確定時向主管機關確認。']]:[]),
  ['公司會籍與代表資格要分開查','先區分會員公司／行號的會費帳、會員代表的資格，以及該人是否擔任理事或監事。公司改派代表、離職不適任或公司遷出組織區域是另有規則的事情，不用欠費進度替代判斷。由有權的代表依法出席，也不能用委託規避已依法停權的會員權利限制。'],
  ['可先核對並提出異議','請公會以書面說明欠費的費期、章程標準、歷次勸告／警告及處理理由；把繳款憑證與有爭議的決議留下。可先請公會更正或說明，必要時向該公會的團體主管機關反映；縣級商業同業公會是縣政府，但不是所有公會都由同一機關管理。不同爭議管道另查，不自行假定申訴天數。']
 ];
 return {direct:true,guarded:true,category:'商業同業公會｜欠費、停權與代表資格',title:activeAnswer?'商業同業公會：欠費與會員代表資格':'商業公會欠費不會立刻停權或解職',summary:prefix+(activeAnswer||answer)+(rosterText?' '+rosterText:''),steps,refs:[law(6),law(16),law(17),...(proxy?[law(19)]:[]),law(33),law(64),...(rosterText?[l('商業團體法施行細則','D0050101',27)]:[])],questionState:{focus:'commercial-dues-enforcement'},actions:[phone]};
}
/* Apply Commercial Groups Act Article 65 only to documented company/shop membership and suspension, not an inactive guild. */
/* Keep the two Commercial Groups Act procedures separate before assuming membership loss. */
function commercialDisputedMembership(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const opts=[
  {label:'確認是否因欠費已停權',question:'商業同業公會會籍狀態確認:dues'},
  {label:'確認是否因停業已註銷',question:'商業同業公會會籍狀態確認:closure'},
  {label:'尚不知道有沒有正式處理',question:'商業同業公會會籍狀態確認:unknown'}
 ];
 const key=/^商業同業公會會籍狀態確認:(dues|closure|unknown)$/.exec(t)?.[1];
 if(!key&&(!/商業(?:同業)?公會/.test(t)||/商業會|工業(?:同業)?公會|醫師公會|職業工會|合作社|一般協會|社會團體|(?:不是|並非)商業(?:同業)?公會|兩家|甲.{0,100}乙/.test(t)||
  !/欠費|欠.{0,8}會費|會費.{0,6}(?:沒繳|欠繳)/.test(t)||!/停權/.test(t)||!/停業|暫停營業/.test(t)||!/註銷|刪(?:會籍|名冊)/.test(t)||
  !/不確定|不知道|還沒(?:有)?確認|分不清|是.{0,55}還是|究竟|搞不清/.test(t)||
  !/代表|出席|投票|表決|會籍|名冊/.test(t)))return null;
 const law=n=>l('商業團體法','D0050100',n);
 const dues=['如果是欠費停權','滿三個月是勸告；滿六個月且勸告後仍不繳才警告；滿九個月且警告後仍不繳才依法處理停權。先查正式處分、生效日及現在是否仍在停權。只有欠費或警告，不當成已停權。'];
 const closure=['如果是停業註銷會籍','屬團體查實停業滿一年且尚未復業，由該公會理事會通過後註銷，再報主管機關備查並分送發證機關。單憑暫停營業、停業剛開始、文書草稿或傳聞，不當成已註銷；核對決議與生效時點。'];
 const vote=['要不要列入會議名冊','公司依法停權而仍有效，或已依法完成註銷，都不能透過原代表繼續行使這一會籍的出席及表決權；涉及原任理監事另依第25條處理解任及遞補。尚未核實就以公會有效資格名冊和書面資料確認，不能只憑傳言把代表刪掉。'];
 const summary=key==='dues'?'你選的是欠費。請確認有無依法作成且現在仍有效的停權，不用再說是哪一種公會。':
  key==='closure'?'你選的是停業。請確認停業是否滿一年、目前尚未復業，以及理事會有沒有依法通過註銷並生效。':
  key==='unknown'?'先向公會核對有無正式書面決議、原因、生效日期與現在的會籍名冊。未核實前，不能僅憑聽說已停權或停業就刪除代表。':
  '不是只看有沒有欠費或停業。先分是欠費停權，還是停業滿一年未復業後正式註銷；代表能否出席或投票，要看實際生效的處分與有效名冊。';
 return {direct:true,category:'商業同業公會｜停權或註銷',title:'先分欠費停權和停業註銷，再核投票資格',summary,
  steps:[...(key==='dues'?[dues]:key==='closure'?[closure]:[dues,closure]),vote],...(!key?{choiceHeading:'你先要查哪一種？',choices:opts}:{}),refs:[law(18),law(25),law(64),law(65)],actions:[phone]};
}
function commercialMemberClosure(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const guild=/商業(?:同業)?公會/, county=/(?:縣|市)商業會/, firm=/公司|行號|商號/;
 const ask=/會籍|刪(?:會籍|掉|名冊)|劃掉|畫掉|註銷|會員名冊|分送|誰.{0,5}(?:查|決議|處理)|理事會.{0,7}(?:通過|決議)/;
 const pause=/停業|暫停營業|停工|停開|暫停開業/;
 if(!raw||raw.length>450||!(guild.test(raw)||county.test(raw))||!ask.test(raw)||!pause.test(raw)||
    /工業(?:同業)?公會|醫師公會|職業工會|合作社|一般協會|農會|個資|吊銷登記|已(?:經)?註銷.{0,10}(?:理事|監事)/.test(raw))return null;
 const law=n=>l('商業團體法','D0050100',n);
 const verified='先由公司或行號實際所屬團體查明停業起日、是否滿一年及仍未復業，提該團體理事會通過才註銷會籍；報請該團體主管機關備查，並將辦理結果分送原發證機關。不是秘書、理事長或另一個團體逕自刪名。';
 const under='只停業十個月尚未達一年，不能單憑本次停業依第65條註銷，也不能因此先刪會籍。';
 const common='停業滿一年仍未復業不等於已經註銷；要查明後由實際所屬團體完成程序。';
 const both=guild.test(raw)&&county.test(raw)&&/甲.*乙/.test(raw);
 if(both){
   if(!/(?:兩家|兩間)(?:公司|行號)?都停(?:業|開)(?:已經|已)?滿(?:1|一)年.{0,8}(?:沒有復業|沒復業|未復業)/.test(raw)||
      !/甲.{0,40}商業(?:同業)?公會.{0,12}(?:公司|行號)|甲.{0,40}(?:公司|行號).{0,15}商業(?:同業)?公會/.test(raw)||
      !/乙.{0,40}(?:縣|市)商業會.{0,15}(?:直接加入|直接會員)/.test(raw))return null;
   return {direct:true,category:'商業團體｜兩個會籍各自辦理',title:'兩家公司由各自所屬團體辦理，不由縣商業會代辦',summary:common,
     steps:[['甲：公司是商業同業公會會員','由那個同業公會核實，提該公會理事會決議；不是由縣商業會處理這家公司。'],['乙：公司已是縣商業會直接會員','由其所屬縣商業會核實，提該縣商業會理事會決議；不是請其他同業公會代辦。'],['各自分別備查、分送',verified]],refs:[law(55),law(65)]};
 }
 const countyOnly=county.test(raw)&&!guild.test(raw.replace(/(?:沒有|無|不是加入|不是從)(?:對應|相符)?(?:同業|商業同業)?公會/g,''));
 if(county.test(raw)&&guild.test(raw)&&!countyOnly)return null;
 if(countyOnly&&!/(?:直接|自己)(?:加入|入會|會員|加)|直接會員/.test(raw))return null;
 if(!firm.test(raw)||/沒有停業|未曾停業|無停業|會員(?:自己)?都沒停業/.test(raw)||
    /(?:兩場|兩家公司|甲.{0,120}乙|另問|分別說)/.test(raw)||/永久停業|已(?:經)?廢業|已(?:經)?解散/.test(raw))return null;
 let t=raw.replace(/不是[^。；;，,]{0,15}(?:廢業|解散|欠費)[。；;，,]/g,'');
 const months=t.match(/(?:停業|停工|停開|暫停營業)(?:已經|已|只有|才|將近|差不多|約|滿|剛滿|還不到|不到|未滿|未達|剛好){0,3}(\d{1,2}|[一二兩三四五六七八九十])個?月/);
 const names='〇一二三四五六七八九十';
 const n=months?(months[1]==='兩'?2:(/^\d+$/.test(months[1])?Number(months[1]):names.indexOf(months[1]))):null;
 const below=(n!==null&&n>=0&&n<12)||/(?:還沒滿|未滿|還不到|不到|未達|快滿|將近|差一些)(?:1|一)年/.test(t);
 const full=!below&&(n!==null&&n>=12||/(?:剛滿|已滿|滿了|滿|整整|超過|到)(?:1|一)年/.test(t));
 const noBack=/(?:尚未|還沒|沒|未|沒有)(?:再|能|已)?(?:復業|重新(?:開門|營業)|重新開|開始營業|再開)/.test(t);
 const name=countyOnly?'該縣（市）商業會':'實際加入的商業同業公會';
 const summary=below?(n!==null&&n>=0?under.replace('十個月',n+' 個月'):'既然尚未滿一年，不能單憑這次停業依第65條註銷。'):full&&noBack?common:'能確定的是不能逕自刪名。先核對實際停業起日，確認確已滿一年而且目前仍未復業，才按第65條辦理。';
 return {direct:true,category:'商業團體｜公司停業與會籍',title:'停業滿一年未復業，仍須查證與理事會通過',summary,
 steps:[['由'+name+'查證並處理',verified],['和欠費停權、廢業退會分開','這裡只處理公司、行號暫停營業；正式廢業、遷出或永久停業和欠費停權另有規定。先留存停業證明、復業查核以及理事會紀錄，不把停業日期直接當註銷生效日。']],refs:[law(14),...(countyOnly?[law(55)]:[]),law(64),law(65)],actions:[phone]};
}
function commercialBoardResignationVote(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:問|在問)?(?:一般協會|普通協會|商業同業公會|商業公會|工業同業公會|工業公會|縣商業會)(?=[,，;；。]|$)/g,'').replace(/(?:不是|並非|不問)(?:在問|要問|問)?(?:辭的是)?理事長(?:的)?(?:職務|辭職|請辭)?(?=[,，;；。：:]|而是|$)/g,'');
 const asksBoardProxy=/(?:理事|監事)(?:不能來|沒來|未到|缺席|沒出席|不能出席)(?:的)?(?:話|時)?(?:能|可|可否|能否|能不能|可不可以|可以)?(?:請|找)?(?:人|其他人|別人)?(?:書面)?(?:代理|委託)|(?:沒來|未到|缺席|不能到的)(?:那位|的)?(?:理事|監事)(?:能|可|可否|能否|能不能|可不可以|可以)(?:請|找)?(?:人|別人)?(?:代理|委託)/.test(t);
 if(!/商業(?:同業)?公會/.test(t)||/商業會|工業(?:同業)?公會|普通協會|一般協會|合作社|工會|醫師公會|理事長|召集人|理監事聯席|罷免|解職|總辭|全部.{0,4}辭|出席身分不明|代簽|代投|分開開兩場|兩個團體|會員代表/.test(t)||(/代理|委託/.test(t)&&!asksBoardProxy)||
 !/辭職|請辭|准辭|辭任|想辭|要辭|自請辭|不做了|不當了/.test(t)||!/理事|監事/.test(t)||!/出席|到場|來了|親自來|同意|點頭|贊成|通過|夠不夠|准不准/.test(t))return null;
 let type=/監事/.test(t)?'監事':'理事';
 if(type==='監事'&&/理事/.test(t))return null;
 let num='(\\d{1,2}|[一二兩三四五六七八九十]{1,3})',people='(?:個|位|名|席|人){0,2}';
 const value=s=>{if(s===undefined)return null;if(/^\d+$/.test(s))return Number(s);s=s.replace(/兩/g,'二');const digs='〇一二三四五六七八九';if(!s.includes('十'))return digs.indexOf(s);const [a,b]=s.split('十');return (a?digs.indexOf(a):1)*10+(b?digs.indexOf(b):0);};
 const first=patterns=>{for(const pattern of patterns){const m=t.match(new RegExp(pattern));if(m)return value(m[1]);}return null;};
 const total=first([num+people+'(?:有效|在任|現任)'+type,type+'會'+num+people+type, type+'會?'+num+people+'在任', '(?:現有|現任|在任|總共|一共|共有|應有)'+num+people+type, type+'(?:會|仍|有|本來有)?'+num+people+'(?=來了|、|，|,|。|;|；|在任|總共)',num+people+type+'(?=總數|在任|[、，,。;；]|[0-9一二兩三四五六七八九十]+(?:位|名|人|個)?(?:出席|到場|到))',num+'(?:個人|位理事|名理事|位監事|名監事)(?:中|裡)?有'+num+people+'到']);
 const present=first(['(?:實際親自到場|親自來了?|本人到了?|實到|親自到場(?:共|有)?)'+num+people,num+people+'(?:親自出席|本人出席|親自到場|(?:都|有)?親自來|到場|實際出席|出席|到(?=[、，,。;；]|$))','(?:出席(?:仍|有|是)?|到場(?:仍|是|有)?|來了|到會|親到|到)'+num+people]);
 const yes=first([num+'(?:張|位|個|名|人)?(?:人)?(?:票)?(?:同意|贊成|贊同|點頭|說好)', '(?:同意|贊成|贊同)(?:票數|票)?(?:仍|是|改成|改為|只有|有)?'+num+'(?:票|位|人)', '(?:每案|各有|都是)'+num+'票', num+'票(?=准辭(?:[、，,。;；？?]|這樣|算|夠|有沒有|可以|$))']);
 const mixed=/普通會務|一般議案|一般決議|普通案/.test(t);
 if(mixed&&!/(?:每案|兩案(?:都|各)|同樣|各有)\d+票|(?:每案|兩案(?:都|各)|同樣|各有)[一二兩三四五六七八九十]+票/.test(t))return null;
 if(total!==null&&(total<1||total>99)||present!==null&&(present<0||present>99)||yes!==null&&(yes<0||yes>99)||total!==null&&present!==null&&present>total||present!==null&&yes!==null&&yes>present)return null;
 const law=n=>l('商業團體法','D0050100',n);
 const countsIncludeProxy=/(?:出席|到場|到會|[0-9一二兩三四五六七八九十](?:人|位)?到).{0,10}(?:包含|包括|加上|含有|含)(?:.{0,5})(?:代理|委託)|(?:代理|委託).{0,10}(?:算進|計入|算入)出席/.test(t);
 const quorum=total===null?null:Math.floor(total/2)+1,needed=present===null?null:Math.ceil(present*2/3), ordinary=present===null?null:Math.floor(present/2)+1;
 const text=countsIncludeProxy?'理事、監事須親自出席，先排除代理再按有效出席及有效同意票重算，不能以含代理的數字認定已成會或通過。':quorum!==null&&present!==null&&present<quorum?`在任 ${total} 名${type}須至少 ${quorum} 名出席；只到 ${present} 名，這場出席未達門檻，不能靠同意票補救。`:
  total!==null&&present!==null&&yes!==null?`在任 ${total} 名${type}，出席 ${present} 名已達至少 ${quorum} 名。准辭需至少 ${needed} 票，${yes} 票${yes>=needed?'達到':'未達'}法定同意票門檻。`:
  quorum!==null&&present!==null&&present>=quorum?`出席 ${present} 名，已達 ${quorum} 名的出席門檻；准辭至少須 ${needed} 票。請補這一案的同意票數。`:
  '先看這一場在任人數、實際有效出席及同意票。辭職不是一般議案：要過半數出席，再有出席者三分之二以上同意。';
 const steps=[
  ['准辭與普通議案分開','依商業團體法第32條，理事會與監事會各自用在任總數過半出席；普通議案需出席過半同意，理事或監事辭職則需同一會議實際出席者三分之二以上同意。'],
  ...(mixed&&total!==null&&present!==null&&yes!==null?[['同一場普通議案',present<quorum?'出席未達門檻，兩案均不能決議。':`普通案需至少 ${ordinary} 票，同樣 ${yes} 票${yes>=ordinary?'達到':'未達'}普通案的同意門檻。`]]:[]),
  ...(asksBoardProxy?[['理事會、監事會須親自出席','依商業團體法施行細則第29條，理事、監事不得請人代理理事會、監事會；接受會員代表書面代理的是不同會議規則，不能拿來算本案。']]:[]),
  ['尚未准辭，不先當成出缺','同意票足夠也要核對程序、當次完整紀錄與辭職生效；依法確認准辭解任後，才依第25條由對應候補依序遞補。這不等於理事長單獨請辭、會員大會罷免或全體總辭。']
 ];
 if(!countsIncludeProxy&&quorum!==null&&present!==null&&present>=quorum&&yes===null)steps.push(['只差同意票','出席門檻已達。請補這一案有幾票同意，不必再說一次團體或原有人數。']);
 return {direct:true,category:'商業同業公會｜理監事辭職表決',title:'公會准辭須另算出席與同意票',summary:text,steps,refs:[law(25),law(32),...(asksBoardProxy?[l('商業團體法施行細則','D0050101',29)]:[])],actions:[phone]};
}
/* The adult representative requirement is separate from company membership and ordinary association rules. */
/* Criminal proceedings and a final conviction currently being executed are distinct under Article 17. */
/* Article 17(1)(3): the individual's active court declaration, not the company's membership. */
/* Ending a commercial guild's own undertaking does not dissolve the guild or change a member's status. */
/* The five-household rule, single guild rule, and preparation/filing dates are separate. */
/* Three separate deadlines: representative inquiry, written response, and assembly notice. */
/* Three independent statutory recall gates for a commercial guild. */
/* A verified change of business is governed by the enforcement rules, not a temporary shutdown. */
function commercialChangedTrade(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'')
 .replace(/(?:不是|並非)(?:單純)?(?:搬址|暫停|停業十個月要等)(?=[,、;，；。]|$)/g,'');
 if(!/商業同業公會|商業公會/.test(t)||!/公司|行號|店/.test(t)||/商業會|一般協會|工業|職業工會|合作社|甲.*乙|乙.*甲|不確定|還未改業|只想改業|尚未改業|(?:只|仍)做原(?:本)?的?(?:營業|業務|業別)|原業仍(?:在)?經營|兼營/.test(t)||
 !/正式改業|確已改業|已改業|已經改業|從原來那一行完全改成另一行|換做另一業/.test(t)||
 !/不再(?:繼續)?(?:經營|營業)|原業.{0,8}(?:不做|停止)|完全改成另一行/.test(t)||
 !/會籍|退會|公會怎麼辦|備查|收件|原理事|原會|滿一年|入會/.test(t))return null;
 const next=/(?:新業|改做的新業).{0,12}(?:有符合|有相符|有該業).{0,12}公會|新業.{0,16}(?:開業|加入)/.test(t);
 return {direct:true,guarded:true,category:'商業同業公會｜公司改業',title:'確已改業不必等停業滿一年',summary:'公司實際改業、原業不再經營，原商業同業公會查明後，應由理事會通過註銷原會籍，並分別向主管機關及發證的目的事業主管機關備查。不用套暫時停業須滿一年未復業的門檻。',
 steps:[['先查真正改業，不是只搬地址','依商業團體法施行細則第12條，改業和商業團體法第14條退會情形依規處理。公會可核對原業已停止、登記異動與實際營業，不把同區搬址、兼營或短期停業當成必然改業。'],
 ['原代表兼任理事或監事','依法註銷公司原會籍後，不再以原公司該會代表身分出席、投票；依商業團體法第25條，即解任原理事或監事，由同職的候補依次遞補。未確認時不逕刪資格。'],
 ...(next?[['新業另外核對入會','若新業已依法開業、同一區域有相符商業同業公會，依商業團體法第12條，原則於新業開業後一個月內辦入會。原會籍不自動轉成新會會籍；另依登記與實際業別核對。']]:[])],
 refs:[l('商業團體法施行細則','D0050101',12),l('商業團體法','D0050100',12),l('商業團體法','D0050100',14),l('商業團體法','D0050100',25),l('商業團體法','D0050100',65)],actions:[phone]};
}


function commercialOfficerRecall(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'')
 .replace(/(?:不是|並非)(?:一般|普通)?協會(?=[,;，；。]|$)/g,'')
 .replace(/(?:不是|並非)(?:理事|監事)?(?:主動|自己)?請辭(?=[,;，；。]|$)/g,'');
 if(!/商業同業公會|商業公會/.test(t)||!/罷免|罷掉/.test(t)||!/理事|監事/.test(t)||
 /商業會|工業|職業工會|合作社|一般協會|普通協會|甲.*乙|乙.*甲|另案|(?:縣府|主管機關).{0,10}(?:撤免|解散)|(?:理事|監事).{0,5}(?:請辭|辭職)/.test(t))return null;
 const word='(?:[0-9]{1,5}|[一二兩三四五六七八九十]{1,3})';
 const parse=s=>{if(/^[0-9]+$/.test(s))return +s;
 const d={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
 const [l,r]=s.split('十');return s.includes('十')?(l?(d[l]??NaN):1)*10+(r?(d[r]??NaN):0):d[s]??NaN;};
 const find=patterns=>{const got=new Set();for(const p of patterns)for(const m of t.matchAll(new RegExp(p.replaceAll('@',word),'g'))){const k=parse(m[1]);if(Number.isFinite(k))got.add(k);}return got.size===1?[...got][0]:null;};
 const total=find(['(?:全體合格|全體有效|有效應到|共有|全體|有)(@)(?:名|位|個)?(?:合格|有效)?(?:會員)?代表','全體合格(@)(?=[,，、;；。])','(?:^|[,，、;；。])(@)(?:名|位|個)(?:合格|有效)(?:會員)?代表']);
 const proposal=find(['(@)(?:名|位|人|個)?(?:合格)?(?:會員)?(?:代表)?(?:提出|連署|提(?=[,，、;；。])|要把公會)','(?:提案|提出|連署)(?:有|是|為|共)?(@)(?:人|名|位)?(?=[,，、;；。]|$)']);
 const attend=find(['(?:有效到會|有效出席|出席|到會|來)(@)(?:位|名|人|個)?(?=[,，、;；。]|$)','(@)(?:位|名|人|個)?(?:有效)?(?:出席|到會|到場)']);
 const yes=find(['(?:同意|贊成)(@)(?:票|位|名|人|個)?(?=[,，、;；。]|$)','(@)(?:票|名|位|人|個)(?:同意|贊成)']);
 if(total===null||[proposal,attend,yes].every(x=>x===null)||total<1||proposal!==null&&proposal>total||attend!==null&&attend>total||yes!==null&&attend!==null&&yes>attend)return null;
 const p=Math.ceil(total/10),a=Math.ceil(total*2/3),v=attend===null?null:Math.ceil(attend*2/3);
 const checks=[['提案',proposal,p],['出席',attend,a],['同意',yes,v]];
 const missing=checks.filter(x=>x[1]===null||x[2]===null).map(x=>x[0]);
 const failed=checks.filter(x=>x[1]!==null&&x[2]!==null&&x[1]<x[2]).map(x=>x[0]);
 const summary=failed.length?'未達'+failed.join('、')+'門檻，不能用其他票數補足。':missing.length?'已知數字先算，仍要確認'+missing.join('、')+'，目前不能宣告通過。':'提案、出席與同意數字都達到門檻；不代表已確認罷免合法成立，仍須核實理由與會議程序。';
 const fact=(got,min,unit)=>min===null?'先確認本案有效出席，才能算同意票。':'至少 '+min+' '+unit+'；'+(got===null?'尚未提供這一項的有效數字。':'已知 '+got+' '+unit+'，'+(got>=min?'達到':'未達')+'門檻。');
 return {direct:true,guarded:true,category:'商業同業公會｜會員代表罷免理監事',title:'罷免提案、出席、同意三關各算',summary,steps:[
 ['提案用全體代表十分之一',fact(proposal,p,'人')],
 ['出席用全體代表三分之二以上',fact(attend,a,'人')],
 ['同意用有效出席三分之二以上',fact(yes,v,'票')],
 ['不把罷免、准辭與主管機關撤免混在一起','商業團體法第66條針對理監事執行職務時違背本法或營私舞弊的會員罷免，由主管機關依法處理。仍應核實所述事由、代表資格、召集程序及會議紀錄；尚有爭議不要先宣布職位已出缺。']
 ],refs:[l('商業團體法','D0050100',66),l('商業團體法','D0050100',32),l('商業團體法','D0050100',67)],actions:[phone]};
}


function commercialReassignmentNotice(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'')
 .replace(/(?:不是|並非)(?:一般|普通)?協會(?=[,:;，：；。]|$)/g,'');
 if(!/商業同業公會|商業公會/.test(t)||/商業會|工業|職業工會|合作社|一般協會|甲.*乙|乙.*甲|監護宣告|判刑|褫奪公權|破產|停權|代理|委託/.test(t)||
 !/大會/.test(t)||!/改派|換派|續派/.test(t)||
 !/聲明|書面回覆|(?:一|1)個月前|(?:二十|20)(?:日|天)前|通知公司/.test(t))return null;
 const late=/逾期|(?:期限|聲明期)已過|超過.{0,18}(?:聲明|期限)|過了.{0,12}(?:聲明|期限)/.test(t);
 const noResponse=/沒有書面(?:聲明|回覆)|沒(?:有)?(?:交|提出)?(?:書面)?聲明|未(?:書面)?聲明/.test(t);
 const noNew=/沒(?:有)?(?:依法|正式){0,2}(?:派定|改派|另派)|尚未(?:正式)?派定/.test(t);
 const newValid=!noNew&&/(?:已|確實已|確定已)(?:依法|正式){1,2}(?:派定|改派)(?:合格)?新代表/.test(t);
 const summary=newValid?'公司已依法正式派定合格的新代表，原代表即喪失該席資格，不能再用原身分投票。大會前未聲明視續派，是沒有聲明時的規則，不能用來讓新舊代表同時保有同一席。':
 late&&noResponse&&noNew?'逾期沒有書面聲明，也沒有依法派定新代表，原合格代表視為續派；不是沒回覆就失去資格。仍須核對有效名冊與其他出席資格。':
 '公會在會員大會一個月前書面通知公司或行號；公司或行號在大會二十日前書面聲明是否改派。逾期不聲明，視為續派，不是原代表自動失去資格。';
 return {direct:true,guarded:true,category:'商業同業公會｜會員代表改派期限',title:'改派聲明與大會召集通知分開算',summary,steps:[
 ['誰做、何時做','依商業團體法施行細則第14條，公會一個月前書面通知會員，會員二十日前以書面聲明。沒有聲明依續派處理，不能只憑口頭改名冊。'],
 ['另有合格新代表派定時','依商業團體法第16條，公司因業務需要得依法改派；新代表確實依法派定後，原代表才喪失該席。請核對書面派任、效力時點與名冊，不讓兩人同時用同一席。'],
 ['真正開會通知另算','依商業團體法第28條，會員大會召集通知原則在會議十五日前；緊急事故召集臨時會、已送達且能適時到會才有例外。那不是第14條的改派聲明期限。']
 ],refs:[l('商業團體法施行細則','D0050101',14),l('商業團體法','D0050100',16),l('商業團體法','D0050100',28)],actions:[phone]};
}


function commercialGuildFormation(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:普通|一般)?協會(?=[,:;，：；。]|$)/g,'');
 if(!/商業同業公會/.test(t)||/全國|聯合會|工業|職業工會|合作社|一般協會|普通協會|縣商業會|甲.*乙|乙.*甲|解散|財產|退會/.test(t)||
 !/成立|發起|籌備|立案|組織/.test(t)||
 !/籌備會|籌備工作|發起人|成立大會|(?:\d{1,2}|[三四五六七八九十])家|同類公會|相同公會|同業公會已/.test(t))return null;
 const prep=/籌備會剛成立|籌備會成立|籌備期限|籌備會已成立|籌備工作|籌備會.{0,12}(?:屆|滿|期限)|展延|延期|(?:三|3)個月|(?:15|十五)日/.test(t);
 const negative=/沒有(?:同類|相同|對應|原有)?公會|(?:未有|尚無|沒有|不存在)同區同類|同區.{0,5}(?:沒有|無)同類|無同類公會/.test(t);
 const existing=/(?:已有|早有|先已有|已存在)(?:同一區域|同區|同業|相同|同一業|同類){1,3}(?:的)?公會|(?:同區同類|同類同區).{0,5}(?:公會)?.{0,5}已成立/.test(t)&&!negative;
 const exact=/沒有行政區(?:域)?調整|不是行政區(?:域)?調整|不屬行政區(?:域)?調整|無行政區(?:域)?調整|沒有.{0,7}歷史例外/.test(t);
 const low=/(?:只有|目前僅|才有|實際只有|只剩|僅剩|目前剩)(?:[1-4]|一|二|三|四|兩)家/.test(t);
 const alone=/自然人|沒有開公司|沒有公司|未登記/.test(t);
 const unknownExisting=/(?:不知道|還不確定|尚未確認|還沒查到).{0,25}(?:公會|同業組織)(?:是不是|是否|有沒有|已經有|已成立)/.test(t);
 const insufficient=low&&!prep;
 const summary=prep?'籌備會從成立日起三個月內完成；有特殊情形也須主管機關先核准，才可以延長一個月，不是自己延。成立大會「前」十五日和公會成立「後」十五日是兩次不同的備查。':
 existing&&exact?'不行。同一區域同類商業同業公會原則以一會為限；既已有同區同類公會，又沒有行政區域調整前成立的例外，達五家以上也不能成立第二個。':
 existing?'同區同類已經有公會，原則不能再成立一個；請先由主管機關確認組織區域、分業及是否有行政區域調整前已成立的例外。':
 insufficient&&alone?'不能用未登記為公司或行號的自然人湊足五家。現在只有符合條件的四家或更少，沒有達同一區域已領證同業公司、行號至少五家的門檻。':
 insufficient?'目前的家數未達五家門檻，先核是否為同一區域、同一業別且依法領有公司或商業登記證照的公司、行號。':
 unknownExisting?'同區同類原則只設一會。你還不知道屏東有沒有現成同類公會，先請屏東縣政府按實際業別核對；不能把五家有照當成可直接另立。沒有同類公會且合格同業達五家時，再申請許可。':
 '先確認同區沒有同類公會、達同區同業持有登記證照的公司或行號至少五家，再向所在地主管機關申請許可；不要先開成立大會。縣級在屏東向屏東縣政府申請。';
 const law=n=>l('商業團體法','D0050100',n),rule=n=>l('商業團體法施行細則','D0050101',n);
 return {direct:true,guarded:true,category:'商業同業公會｜成立與籌備',title:'商業同業公會先核五家、同類一會與許可',summary,steps:[
 ['先發起、許可後才成立籌備會','由同業的公司、行號發起，備申請書、發起人名冊及登記證照影本報主管機關許可；許可後由發起人開會推選籌備員、組籌備會。發起申請與成立大會不能倒過來。'],
 ['成立大會前十五日','籌備會報請主管機關備查：章程草案、會員與會員代表資格審查及名冊、年度工作計畫與收支預算、提案。起算點是預定召開成立大會之日往前，不是從申請許可日起。'],
 ['成立後十五日內','報送章程、會員及會員代表名冊、職員簡歷冊；由主管機關轉知目的事業主管機關。資料符合法令後，由主管機關發給立案證書與圖記。'],
 ['籌備期限與籌備費','籌備會自成立日起三個月內須完成籌備。遇特殊情形，須經主管機關核准才可延長一個月，不能自行延；籌備費由籌備會籌墊，並提成立大會追認。']
 ],refs:[law(6),law(8),law(9),law(10),rule(5),rule(6),rule(7)],actions:[phone]};
}


function commercialOwnBusinessStop(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw
 .replace(/(?:不是|並非)(?:要)?解散(?=(?:屏東縣?)?商業(?:同業)?公會)/g,'')
 .replace(/(?:不是|並非)(?:商業(?:同業)?公會|公會|會員公司|會員行號|會員店家|店家|公司)(?:要)?(?:解散|停業)(?:啦|了)?(?=[,，;；。!?！？]|$)/g,m=>m.includes('商業')?'商業同業公會':'')
 .replace(/(?:不是|並非)(?:要)?(?:解散(?:屏東縣?|公會)?|一般協會|會員公司停業|公司停業|只由理事會決定)(?:了)?(?=[,，;；。!?！？]|$)/g,'');
 if(!/商業同業公會|商業公會/.test(t)||/商業會|工業|職業工會|合作社|甲.*乙|乙.*甲|丙|補助|外部委辦|稅務|破產|(?:會員公司|會員行號|會員店家|另一家公司).{0,16}(?:停業|欠費|退會)|(?:要|已|決議)解散.{0,12}公會|公會.{0,6}(?:已(?:經)?(?:正式)?|正式|要|將|依法)?解散|解散清算/.test(t))return null;
 const named=/(?:停止|停掉|停辦|收掉|不再辦).{0,20}(?:自己(?:在)?辦|自己發起|興辦|共同事業|所辦事業|公會事業)|(?:自己(?:在)?辦|所辦|興辦|公會事業).{0,16}(?:事業)?.{0,9}(?:停止|停掉|停辦|收掉)/.test(t)&&/事業/.test(t);
 const spoken=/(?:公會|我們|本會).{0,8}(?:自己(?:在)?(?:做|辦|經營)|辦的共同|自行(?:辦|經營)).{0,12}(?:物流|配送|展覽|共同事業|事業).{0,12}(?:停掉|停辦|收掉|沒要做|不(?:再|想|做)|結束|收起來)|(?:不做|停掉|停辦|要收掉|停止)(?:公會|本會|自己|自己的){0,3}(?:自己(?:在)?辦的|辦的|所辦的|的)?(?:共同)?(?:物流|配送|展覽|事業)/.test(t);
 if(!named&&!spoken)return null;
 const denied=/沒(?:有)?決議|尚未(?:決議|通過)|只是討論|只有理事會|只由理事會.{0,6}決定/.test(t);
 const passed=!denied&&/(?:會員(?:代表)?大會|大會).{0,12}(?:已(?:經)?通過|已(?:經)?決議|決議停止|決議停辦)/.test(t);
 const summary=passed?'既然是會員大會已依法決議停辦公會自己辦的事業，停止的是這項事業，不是公會解散。原事業的應收款、應付款及契約權利義務由公會承擔；公會可以繼續辦理其他合法會務。':
 denied?'不行。大會只是討論、還未決議，理事會不能代大會決定停止公會自己辦的事業；先把停辦案提會員大會。日後依法停止，事業的權利義務仍由公會承擔。':
 '停止公會自己辦的事業，要由會員大會決議，理事會可提案但不能單獨決定。依法停辦後，原事業的權利義務由公會承擔，不代表公會解散或會員公司停業。';
 return {direct:true,guarded:true,category:'商業同業公會｜停止所辦事業',title:'停辦事業不等於公會解散',summary,steps:[
 ['先看大會有沒有正式決議','商業團體法第40條：先向會員大會提案、記錄合法決議，不用解散清算程序代替。停辦不會讓原來該付、該收或應履行的契約自動消失；由公會盤點、處理並保留紀錄。'],
 ['事業帳與本會帳分開','依第38條及工商團體財務處理辦法第13條，所辦事業應另立會計，事業收支預決算循法定程序先送監事會審核，再提會員大會通過，分報主管機關及目的事業主管機關備查。不要把事業未結的往來直接當本會一般收入或費用，也不套用會員公司停業或欠費規則。']
 ],refs:[l('商業團體法','D0050100',38),l('商業團體法','D0050100',40),l('工商團體財務處理辦法','D0050106',13)],actions:[phone]};
}


/* Article 17(1)(4): individual bankruptcy, not company bankruptcy or association liquidation. */
/* Mandatory membership enforcement under Article 63, not dues or discipline. */
/* Article 23: separate chartered seats and renewal caps for each office. */
/* Commercial Trade Groups Act Article 22: dual eligibility in each separate group. */
/* Annual roster review: Article 13 of the enforcement rules, separate from Article 14. */

function associationDirectorResignationDenominator(input,prior){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>220||!(/協會|社會團體/.test(t)||prior&&/^更正/.test(t))||/合作社|公會|商業會|工會|農會|漁會|理事長|罷免|總辭|視同辭|無故缺席|聯席|補選|退會|欠費|改選|銀行|用印|候補.{0,6}代/.test(t))return null;
 if(!/(?:理事(?!會|長)|這位|同一位)/.test(t)||!/書面|辭呈|辭職書|辭職信/.test(t)||!/(?:辭職|辭呈|准辭|准.{0,4}辭)/.test(t)||!/應到|應出席|算.{0,8}人(?:數|頭)|算要到幾個人|(?:把他|把這位|人數).{0,6}扣/.test(t))return null;
 const x=t.replace(/(?:還沒|未|沒有)(?:經|經過)?理事會/g,'理事會未');
 const pending=/理事會.{0,12}(?:尚未|還未|還沒|未議決|沒有|沒准|沒決議|未作|未准)|尚未議決|還沒有開理事會|沒(?:有)?開理事會|那場.{0,5}(?:還沒有|還沒)(?:答應|同意)/.test(x);
 const effective=/理事會.{0,12}(?:已經?|正式).{0,8}(?:決議通過|議決准辭|准辭|准了|通過|同意)|(?:已經?|正式).{0,6}經理事會.{0,10}(?:准辭|決議通過|同意)/.test(x);
 if(pending===effective)return null;
 const report=/大會.{0,10}報告|跟會員大會/.test(t);
 return {direct:true,guarded:true,category:'一般協會｜理事辭職與會議出席',title:pending?'只交辭呈、理事會還沒准：這位仍算應到':'理事會已准辭：生效後不再把原理事算入應到',summary:pending?'只交辭呈不會立即解任。題目沒有其他依法出缺事由，這位仍是理事，應列入理事會應出席人數；如果他沒到，不能把他算成實到。':'書面辭職經理事會決議准辭並生效後，原理事不再列入應到；缺額由候補理事依序遞補。這次會議按當時實際在任的理事計算，已依法遞補者列入。',
 steps:[['由理事會決議，不是監事會','辭的是理事職務，應由理事會作成准辭決議。理事會應有應出席人員過半數的出席，以簽到或報到計算。'],...(report?[['向大會報告是另一件事',pending?'先依法處理准辭，之後在會員（代表）大會報告，不能以大會報告代替准辭。':'仍應在會員（代表）大會舉行時報告，但不是等大會報告才解任。']]:[])],
 refs:[{title:'人民團體會務輔導辦法第9、16條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020094'},{title:'人民團體選舉罷免辦法第27條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050093&flno=27'}],actions:[phone],questionState:{focus:'cross-explicit-answer-gate'}};
}


function commercialFederationCommonAction(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>350||/工業會|工業同業|合作社|農會|漁會|信用合作|勞動工會|價格|售價|漲價|聯合定價|分配市場|串通|壟斷|共同行銷|折扣/.test(t))return null;
 const clean=t.replace(/(?:不是|並非|而非|沒有問|不問|不談)(?:臺灣|全國|縣|單一|本縣|屏東縣)?(?:商業同業公會聯合會|商業公會聯合會|商業同業公會|商業公會|商業總會|商業會|工商公會)/g,'');
 const explicitlyOnlySingle=/(?:單一|只有).{0,10}商業同業公會[，,](?:並)?不是(?:全國|商業同業公會)?聯合會/.test(t);
 const federation=!explicitlyOnlySingle&&/(?:商業|同業).{0,5}(?:公會)?聯合會|同業公會聯合會|各地公會組成的.{0,10}聯合會/.test(clean);
 const county=/(?:縣|縣市|屏東縣).{0,4}商業會/.test(clean);
 const single=/(?:單一|一家|一個|我們是|只有).{0,10}商業同業公會(?!聯合會)/.test(clean);
 const common=/一致行(?:為|動)|統一.{0,7}(?:做法|做某項|措施|作法)|(?:一起|共同).{0,7}(?:採取|做法|方式)/.test(clean);
 const pending=/還未核准|尚未核准|未核准|核准前|沒有通過|沒通過|口頭說沒意見|立刻做|先辦|先實施/.test(clean);
 const procedure=/會員代表大會|代表大會|理事會|機關|批准|核准|拍板|第46條/.test(clean);
 if(!(federation||single||county)||!(procedure||single&&common)||!(common||federation&&pending)||/第4[0-57-9]條/.test(clean)&&!/第46條/.test(clean))return null;
 const comparison=county||single;
 const steps=[];
 if(federation)steps.push(['先通過，再核准','限各級商業同業公會聯合會，為所屬團體會員的目的事業，確有一致行為必要時。應由會員代表大會通過，再報該業務的目的事業主管機關核准，核准後才可辦。不能用理事會決議、一般團體備查或口頭表示無異議代替。']);
 if(comparison)steps.push(['縣商業會或單一商業同業公會，不直接套第46條','第46條是商業同業公會聯合會的特別規定。第62條規定各級商業會在本章未規定時準用第二章，不是直接準用聯合會所在的第三章。單一同業公會也不因稱作公會就有同一項權限。若另有個案依據，要依其組織、章程、業務及其他適用法規查證。']);
 if(county&&/代表|負責人|經理人/.test(clean)&&/直接入會|直接會員|公司會員/.test(clean))steps.push(['縣商業會直接入會的公司如何派代表','公司、行號會員以一人為限，由負責人或經理人擔任；團體會員代表依其負擔經費的比例，由章程定名額。']);
 if(county&&/常年會費/.test(clean))steps.push(['縣商業會直接會員的常年會費','公司、行號會員的常年會費按章程定，但不得高於各團體會員實繳常年會費的最低額。']);
 return {direct:true,guarded:true,category:'商業團體｜聯合會一致行為',title:comparison?'先分聯合會、縣商業會和單一同業公會':'聯合會一致行為要經代表大會並獲主管機關核准',summary:comparison?(federation?'聯合會須先經會員代表大會通過，再報目的事業主管機關核准。縣商業會、單一同業公會不能直接套第46條。':'不能直接套用。商業團體法第46條規範的是各級商業同業公會聯合會。'):(pending?'不能先辦。會員代表大會通過，以及目的事業主管機關核准，兩步都要完成。':'要經會員代表大會通過，再報該業務的目的事業主管機關核准，才可以辦。'),steps,refs:[{title:'商業團體法第46、59、60、62條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'}],actions:[phone],questionState:{focus:'cross-explicit-answer-gate'}};
}


function commercialFirstBoardClocks(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|不問|並非|而非|不是問)(?:一般|普通)?(?:人民團體|協會)/g,'').replace(/(?:不是|不問|並非)(?:往後|一般|平常)?(?:季度例會|每幾個月的例會)/g,'');
 if(t.length>245||!/商業同業公會/.test(t)||/商業同業公會聯合會|商業會|工商公會|工業|協會|(?:不是|並非|而非|不問)(?:.*?的)?商業同業公會|合作社|撤免|臨時理事會|理事長拒|投票率|罷免|購置|房屋|賣|收支|決算|年度名冊/.test(t))return null;
 const boardQuestion=/(?:第一次|首(?:次|場)|第一場|頭一場|首回).{0,7}理事會|理事.{0,12}(?:第一次|首次|第一場|聚第一次)|(?:新理事|新一屆).{0,14}第一次/.test(t);
 const newBoard=boardQuestion||/改選/.test(t)&&/任期|三年/.test(t)&&/簡歷冊/.test(t)&&/會議紀錄|理事會紀錄/.test(t);
 const afterElection=/改選|新一屆|選完|本屆|這屆|閉幕|閉會|結束|散場|散會|選畢/.test(t);
 const clocks=/任期|三年|起算|多久|幾天|多少天|十[五六八]天|十五日|1[568]天|何時|期限|核可|核准|公文|試問|要報哪|哪一天/.test(t);
 if(!newBoard||!afterElection&&!/第一次理事會.{0,6}(?:開|可|期限)/.test(t)||!clocks)return null;
 const facts=t.replace(/(?:不是|並非)(?:真的)?(?:沒(?:有)?|尚未|未)(?:給|收到|獲)?(?:核可|核准|准許)/g,'');
 const denied=/(?:沒(?:有)?|尚未|還未|未能|還沒|未)(?:給|收到|獲|得到|經)?(?:主管機關|縣府)?(?:的)?(?:正式|書面)?(?:核可|核准|准許)|未報經|不予核可/.test(facts);
 const uncertain=/(?:如果|假設|倘若|若|還不知道|不知|不確定|尚未確認|是否|假如).{0,14}(?:獲|經|主管機關|縣府|口頭).{0,8}(?:核可|核准|允許|同意|准許)|只有.{0,4}口頭|只(?:有)?問過|已申請|申請.{0,8}還在等|等.{0,5}(?:核可|核准)/.test(facts);
 const authorization=/(?:主管機關|縣府).{0,8}(?:已經|已(?:正式|書面)?|確實)(?:核可|核准)|(?:已(?:經)?|確實)報經主管機關核可|(?:已(?:經)?獲|確實取得|獲|經)(?:主管機關|縣府)(?:正式|書面)?(?:核可|核准)|(?:主管機關|縣府)(?:的)?(?:書面)?(?:核可文|核准文)(?:先|已經?|也)?(?:到了?|收到了?|拿到了?)|(?:主管機關|縣府).{0,4}有公文(?:說)?(?:可以|准許|同意)(?:延|另期)/.test(facts);
 const approved=authorization&&!denied&&!uncertain;
 const late=/(?:第)?(?:1[6-9]|2\d|3\d|十[六七八九]|二十|三十)(?:天|日)/.test(t)&&!/第1[6-9]條/.test(t);
 const files=/簡歷冊|職員名冊|新理監事.{0,5}(?:資料|送).{0,5}十五/.test(t);
 const minutes=/紀錄|記錄/.test(t);
 const steps=[['第一次理事會的期限','正常情形須在會員（代表）大會閉幕之日起十五日內召開本屆第一次理事會；沒有「一定要等到第7日」的下限。報經主管機關核可才可例外。'],
 ['三年任期的起點不同','本屆理事、監事任期從召開本屆第一次理事會之日起算，不從選舉日或大會閉幕日自動起算。']];
 if(files)steps.push(['職員簡歷冊：從就任後起算','理事、監事就任後十五日內造具職員簡歷冊，報團體主管機關備查。這是就任後的報件，不是會議紀錄；由主管機關依施行細則轉知目的事業主管機關。']);
 if(minutes)steps.push(['正式會議紀錄：從每場會後起算','會員大會、理事會或監事會，各場會議後十五日內，各自分送各會員，並報團體主管機關及目的事業主管機關備查。這項不是統一從改選日或就任日開始。']);
 const summary=approved?'已有主管機關核可，可依核可內容另期召開。新屆任期仍從實際召開本屆第一次理事會之日計，不自原改選日提前起算。':late?(denied&&!authorization?'題述尚未取得主管機關核可；題述安排已超過閉幕後十五日的通常期限，不能直接照原計畫當作符合時限。請先聯繫主管機關核對正式程序，不只憑日期認定會議效力。':'若沒有主管機關核可，所述日期已超過閉幕後十五日的通常期限。不要把逾期召集視為已合規；先核對正式文件與主管機關規定程序，個案效力不能只憑日期判定。'):'商業同業公會的本屆第一次理事會，通常應自會員（代表）大會閉幕之日起十五日內召開。理監事任期另從本屆第一次理事會當天起算。';
 return {direct:true,guarded:true,category:'商業同業公會｜改選後第一次理事會',title:'第一次開會、就任資料與會議紀錄的起算',summary,steps,refs:[{title:'商業團體法施行細則第7、17、19、25條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'},{title:'商業團體法第23條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'}],actions:[phone],questionState:{focus:'cross-explicit-answer-gate'}};
}


function commercialAssemblyNoticePlain(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:在問|只問)?(?:一般|普通)?協會(?=[，,。；;]|而是)/g,'');
 if(!t||t.length>290||/一般協會|普通協會|社會團體|合作社|工業|工會|聯合會|商業總會|罷免|改選|修章|抵押|決算|出缺|補選|財產|已改期|已改到|新日期.{0,8}提前/.test(t))return null;
 if(/不知道.{0,10}(?:商業同業公會|商業會)|不確定.{0,10}(?:商業同業公會|商業會)|(?:不是|並非)(?:在問)?(?:屏東縣|本縣)?(?:商業同業公會|縣商業會|商業會)/.test(t))return null;
 const isGuild=s=>/商業同業公會/.test(s),isCommerce=s=>/縣(?:市)?商業會/.test(s);
 if(!(isGuild(t)||isCommerce(t)))return null;
 const meeting=/(?:會員(?:[(（]?代表[)）]?)?|代表|定期|臨時|年度|常年)(?:開|的)?(?:大會|代表會)|代表(?:會議|會)/;
 const dates=/(?:通知|告知|收到|拿到|送達|送到|寄出|送出|傳出)/;
 if(!meeting.test(t)||!dates.test(t))return null;
 if(/(?:理事會|監事會).{0,13}(?:也有|同樣|通知期限)/.test(t)&&!/代簽|代投|代理|代為出席/.test(t))return null;
 const proof=s=>{
   const z=s.replace(/不是(?:定期|常年|年度)(?:代表|會員)?(?:大會|會)/g,'');
   const regular=/(?:定期|常年|年度|每年固定|平常固定|平時固定|平常的|固定(?:開|辦|的))|(?:不是|並非)(?:真的|真正|有)?緊急|忘(?:記|了).{0,9}(?:通知|寄|按送出|發出)|通知.{0,5}(?:來不及|太晚)/.test(z);
   const urgent=/臨時/.test(z)&&/緊急|突發事故|臨時事故|真的有急事|確有急事/.test(z)&&!regular;
   const prefix='(?:前|提前|只給|只有|剩|僅|提前了|提早|距)';
   const shortN='(?:1[0-4]|[1-9]|十四|十三|十二|十一|十|[一二三四五六七八九])';
   const day=new RegExp(prefix+shortN+'(?:天|日)|(?<![0-9一二三四五六七八九十])'+shortN+'(?:天|日)(?:前|才(?:收|拿|發|通))');
   const few=day.test(z)||/不足15日|不足十五日|不到15天|不到十五天/.test(z);
   const sent=/已(?:經)?(?:送達|送到)|通知(?:已|都)?送達|確實送達|確定.{0,9}(?:送達|收到)|(?:每(?:個|位|一位)|全體|全部|全員|皆|都|均|各位|各應出席者|各代表|各應到).{0,10}(?:收到|收到了|拿到|送達)|(?:收到|送達).{0,5}(?:大家|全體|全員)|逐一.{0,6}(?:確認|證明).{0,4}收到/.test(z);
   const can=/都(?:來得及|能到|能出席|趕得上|趕得來|到場|可以到)|(?:均|皆)(?:能|來得及|可)(?:到|出席)|(?:能|可)(?:適時|及時|按時|準時)(?:到|出席)|來得及(?:到|出席)|都到場|送達又能來/.test(z);
   const no=/沒有?(?:能|證明|確認|查明|看見|核對).{0,10}(?:收到|送達|趕得|趕得來|都到)|沒(?:有)?收到|尚未.{0,10}(?:送達|收到)|不確定.{0,10}(?:收到|送達|能到)|不能確認.{0,10}(?:送達|收到)|沒證明|未證明|不一定.{0,5}(?:到|趕)|只(?:是)?(?:按.{0,4}送出|貼|寄|傳|發)|只(?:看得到|顯示)已傳/.test(z);
   if(regular&&few)return '通知不足，不能按原日期照開。定期大會須在開會十五日前通知；忘了通知不能改稱緊急。先確認新日期並留足十五日，重新通知。';
   if(regular&&no)return '不能把這次定期大會視為已合法通知。先確認通知確實送達，並留足十五日前的通知期間；來不及就依程序重訂日期。';
   if(urgent&&no)return '不能先用緊急例外照開。即使有緊急事故，只有按送出、未確認送達或不能確認適時到會，仍不符合這項例外。';
   if(urgent&&sent&&can)return '按題述，確因緊急事故召集臨時大會，且通知已送達、應出席者能適時到會，可不受十五日前通知限制，法律未另定固定前一日下限；其他召集及成會條件仍要符合。';
   return null;
 };
 const chunks=t.split(/[。；;，,](?=(?:隔壁|另(?:外)?(?:一(?:場|家|個))?|乙(?:是|為)?|甲(?:是|為)?|第二場|第一場)(?:的|有)?(?:屏東(?:縣)?|本縣)?(?:縣商業會|縣市商業會|商業會|商業同業公會))/).filter(Boolean);
 const labeled=[];
 if(isGuild(t)&&isCommerce(t)){
   if(chunks.length!==2)return null;
   for(const chunk of chunks){
     if(isGuild(chunk)===isCommerce(chunk)||!meeting.test(chunk)||!dates.test(chunk))return null;
     const conclusion=proof(chunk);
     if(!conclusion)return null;
     labeled.push([isGuild(chunk)?'商業同業公會這場':'縣（市）商業會這場',conclusion]);
   }
 }else{
   const conclusion=proof(t);if(!conclusion)return null;
   labeled.push([isGuild(t)?'商業同業公會會員（代表）大會':'縣（市）商業會會員（代表）大會',conclusion]);
 }
 const steps=[...labeled];
 steps.push(['通知與列席要分開','寫明會議種類、時間及地點，附會議議程，留存送達情形。商業團體法第28條是得報請主管機關派員列席，不是每場都必須報請派員；若另有適用規定，仍須一併遵守。']);
 if(/(?:理事會|監事會|理事|監事).{0,45}(?:代簽|代投|代理)|(?:代簽|代投|代理).{0,15}(?:理事會|監事會)/.test(t))steps.push(['另一場理事會或監事會','理事、監事應親自出席；不能請人代簽、代投或把未到者計作出席。']);
 if(/紀錄|記錄/.test(t))steps.push(['會議紀錄另算','通知不等於會議紀錄，會後仍應留存本場紀錄。依施行細則第25條，各法定會議的分送及報備期限自各場會後分別核對。']);
 return {direct:true,guarded:true,category:'商業團體｜會員代表大會通知',title:'按實際會議和通知情形判定',summary:labeled.length===1?labeled[0][1]:labeled.map(([k,v])=>k+'：'+v).join(' '),steps,refs:[{title:'商業團體法第28、62條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},{title:'商業團體法施行細則第23、25、29、41條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'}],actions:[phone],questionState:{focus:'commercial-assembly-notice-plain'}};
}
function commercialAssemblyNoticeDelivery(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非|而非|不問|不談)(?:屏東縣|縣|縣市)?(?:商業同業公會|同業公會|商業會|商業總會)/g,'').replace(/(?:不是|並非|而非)(?:一般|普通)?協會/g,'');
 if(t.length>300||/選舉|改選|罷免|修章|財務|決算|財產|出售|抵押|縣市合併|工業|工會|農會|漁會|合作社|聯合會|商業總會|目的事業的資料/.test(t))return null;
 const guild=/商業同業公會/.test(t),commerce=/商業會/.test(t),assoc=/一般協會|普通協會/.test(t);
 const count=Number(guild)+Number(commerce)+Number(assoc);
 if(!count||!(guild||commerce||assoc&&/緊急/.test(t))||!/(?:會員|代表|定期|常年|年度|臨時).{0,6}大會/.test(t)||!/通知|送達|收到|送到|送給|已傳|已讀|按.{0,4}(?:送出|傳送)|貼.{0,6}公告/.test(t))return null;
 if(/理事會|監事會/.test(t)&&!/會員.{0,4}大會議程/.test(t))return null;
 const fact=t.replace(/(?:不是|並非|不屬於)(?:定期|常年|年度).{0,5}大會/g,'').replace(/(?:不是|並非)(?:忘了|漏了).{0,4}通知/g,'');
 const regular=/(?:定期|常年|年度)|不是(?:因為|因|真的|真正|確有)?緊急|並非緊急|忘了.{0,4}(?:發|寄|通知)|通知(?:拖了|晚了)|來不及.{0,5}通知/.test(fact);
 const urgent=/(?:急事|急迫|十分緊急|緊急事故|緊急的|緊急臨時|真緊急|真有事|真的緊急|真正緊急|確有緊急|臨時有真急事)/.test(fact)&&/臨時.{0,6}大會|臨時.{0,8}開會員大會|臨時.{0,5}有真急事/.test(fact);
 const delivered=/確實送達|已(?:經)?(?:確實)?送(?:達|到)|都(?:有)?收到|都收到了|各代表.{0,6}收到|通知當天才送到|證明同日送達|通知有確實送達|逐一.{0,6}(?:證實|確認).{0,4}收到|(?:逐一|各自).{0,8}確認送達/.test(fact);
 const timely=/能(?:準時|適時|及時)到|(?:都|大家)能(?:準時|適時|及時)到|來得及到|都能到|各代表可到|可(?:準時|適時|及時)到|能(?:夠)?趕到/.test(fact);
 const unproven=/(?:沒(?:有)?|尚未|未|還沒)(?:能|已|曾)?(?:經確認|確實|正式|實際)?(?:送達|收到|能(?:適時|及時|準時)到會|(?:適時|及時|準時)到會)|只(?:是)?(?:寄|傳|發)(?:出|了|出去)|沒有(?:證明|確認)(?:每位|各位)?(?:收到|送達)|未(?:能)?確認(?:各位)?(?:送達|收到)|還沒確認(?:收到|送達)|無法(?:證明|確認)(?:每位|各位)?(?:送達|收到|能適時到會)|未必能.{0,3}到|不一定.{0,6}趕得上|(?:沒人|沒有任何人).{0,4}(?:回|回覆)|(?:沒|未|還沒)(?:有)?確認.{0,12}(?:已讀|已收到|能到|送到)|(?:不曉得|不知道|不確定).{0,14}(?:誰看見|看見|讀到|送到|收到|能到|趕不趕得上|來得及到)|只.{0,4}(?:看得到|看到).{0,4}已傳|按.{0,3}(?:送出|傳送).{0,14}(?:還沒|沒人|不確定)/.test(fact);
 const same=/同日|當天|今天.{0,12}今天|今天.{0,12}(?:到|通知)|當日|前一[天日]|前一天/.test(fact);
 const short=/剩(?:(?:一個)?禮拜半|不到兩(?:個)?禮拜)|(?:不足|只|剩|提前|離現在|離新日期|只提前|才通知|最快只能提前).{0,5}(?:1[0-4]|[1-9]|十四|十三|十二|十一|十|[二三四五六七八九]|一個禮拜半)(?:天|日|個禮拜|日前|前)|(?:[8-9]|1[0-4]|十)日後/.test(fact);
 const askedEvidence=/收件時間|證明|留存|已讀|Line群|LINE群|通訊軟體|通知要包含|通知內容|記下/.test(t);
 const moved=/改期|改.{0,4}日期|換地方|換位置|場地移|場地換|場地變更|換場地|移到別處|只貼/.test(fact);
 if(!(regular||urgent||unproven||same||moved||short))return null;
 const steps=[];
 const guildName=guild&&commerce?'商業同業公會與縣（市）商業會':commerce?'縣（市）商業會':'商業同業公會';
 if(guild||commerce)steps.push([guildName+'｜通常十五日前；真正緊急才例外','定期大會及沒有緊急事故的臨時大會，須在開會十五日前通知應出席者。真正緊急而召集臨時大會，則須已送達通知且應出席人員能適時到會，這時第28條不另設前一日的下限。只寄出、不能確認送達或不能適時到會，不能據此援引例外。'+(commerce?'縣（市）商業會按商業團體法第62條準用。':'')]);
 if(assoc)steps.push(['一般協會｜真正緊急也要前一日送達','通常十五日前通知。真正緊急召集臨時會員（代表）大會時，仍應在開會前一日送達通知；在當天才送達，不符合這項例外。']);
 if(moved||regular||short||count>1)steps.push(['改期或通知不足，重新通知','先由有權召集者依規定及章程確認新日期，留足適用的通知期間。通知各應出席的會員或代表，寫明會議種類、時間、地點並附議程，保留通知及送達紀錄。改期不能只沿用舊日期的通知，貼會場公告也不能取代通知。']);
 if(askedEvidence&&(guild||commerce))steps.push(['寫清楚通知內容，保留送達依據','附上會議種類、時間、地點及議程。選擇章程或團體採用、能證明送達的通知方式，並保留各應出席者的送達紀錄及時間。傳送成功或群組貼文不當然等於每一位收到；也不一律要求用特定軟體或以已讀作為唯一證明。']);
 const split=fact.split(/另一(?:個|場|家)|另問|另一邊/);
 const clearSplit=guild&&commerce&&split.length===2&&/商業同業公會/.test(split[0])&&/緊急事故/.test(split[0])&&/商業會/.test(split[1])&&/不是緊急|非緊急|定期/.test(split[1])&&delivered&&timely&&!unproven;
 const summary=clearSplit?'兩場分開：真正緊急的商業同業公會臨時大會，通知當天確實送達且代表能適時到會，不必固定提前一天。縣商業會是定期大會，仍須十五日前通知；若通知不足十五日，先依法重訂日期並重發。':count>1?(assoc?'兩種團體要分開：商業團體在真正緊急的臨時大會，通知已送達且能適時到會時，可能同日召開；一般協會的緊急臨時大會則至少前一日送達。':'兩個商業團體的正常大會一般都要十五日前通知，不能只貼公告；有真正緊急的臨時大會，仍須另外核對是否送達、能否及時到會。'):regular?(short?'通知時間不夠。定期大會不能因通知來不及就改用緊急例外；須依法留足十五日前通知。':'定期大會或非緊急的臨時大會，通常須十五日前通知。'):(urgent&&delivered&&timely&&!unproven?(assoc?'不能用當天才送達替代。一般協會真正緊急的臨時大會，仍須於開會前一日送達通知。':'按題述，若確實因緊急事故召集臨時大會、通知已送達且應出席者能適時到會，不必固定提前一天，同日可以；仍要符合其他召集及成會程序。'):unproven?'先不要把它當成符合例外。只寄出、尚未證明送達或無法確認能適時到會，不能直接照緊急方式開。':assoc?'一般協會真正緊急的臨時會員（代表）大會，至少要在開會前一日送達。':'先確認是真正緊急事故召集的臨時大會，再確認通知已送達且應出席者能適時到會；滿足時無固定前一日的下限。');
 return {direct:true,guarded:true,category:'會務｜會員大會通知與改期',title:'分開核對會議類型、送達與通知期限',summary,steps,refs:[...(guild||commerce?[{title:'商業團體法第27、28、62條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},{title:'商業團體法施行細則第23、41條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'}]:[]),...(assoc?[{title:'人民團體法第26條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050091&flno=26'}]:[])],actions:[phone],questionState:{focus:'cross-explicit-answer-gate'}};
}


function countyRepresentativeQuota(t){
 const target=/(?:縣市商業會|縣商業會|市商業會|屏東縣商業會)/.test(t)&&!/(?:不是|並非)(?:在問|問的是|要問)?(?:縣商業會|屏東縣商業會|商業會)/.test(t);
 const quota=/代表.{0,8}(?:名額|人數|幾位|幾人|幾名)|(?:派|選派)(?:幾個|幾人|幾位|幾名|多少|1位|一位)|每(?:家|個|一個|個公)?會.{0,8}(?:一位|一名|1位|一人)|代表.{0,6}(?:資格|由誰|怎麼派)|分攤.{0,4}經費|經費比例/.test(t);
 const direct=/直接(?:入會|加入|會員)|公司.{0,8}(?:誰|幾位|資格|負責人|會計|經理人|代表)/.test(t);
 if(!target||!quota&&!direct)return null;
 if(/退會|註銷|罷免|申請成立|代表資格喪失|理事長選舉|保證|罰鍰|財報|薪|捐款|章程變更|修章|屆期|戶籍/.test(t))return null;
 const parts=[
  ['商業會團體會員：不是每家固定一席','各團體會員依其負擔經費比例產生代表人數，具體名額依該商業會章程。不能只憑公會的數量，就認定每家都是一位。'],
  ['公司、行號直接加入商業會：限一位','公司、行號已具該商業會會員資格時，每家公司或行號限派一位，由負責人或經理人充任。單純是會計、其他員工或持有委託書，不會因此取得直接會員代表資格。沒確認直接入會資格時，應先確認能否依第55條加入。']
 ];
 if(/兼任|同時|另一(?:家|個)(?:公司|公會)|跨公會|互換/.test(t))parts.push(['另問兼任時，先分身分','這兩個席次不是互相代換。若要判斷能否在另一公會兼任，縣市商業會的公司直接會員代表限負責人或經理人；同業公會由被代表的公司或行號依法派任，再核對是否為該公司成年負責人、經理人或現任員工（商業團體法第16條）。單憑另一家公司已派任，不能互換。請補哪一種席次及公司關係，不必提供姓名。']);
 const refs=[{...l('商業團體法','D0050100',60),source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},l('商業團體法','D0050100',55)];
 return {parts,refs};
}
function commercialAssemblyAndCountyRepresentative(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>255||/一般協會|合作社|工業|工會|全國商業|職業|撤銷資格|罷免|代理投票資格爭議|法院|改派/.test(t))return null;
 const reassign=t.replace(/(?:不是|並非)(?:在問|問的是|要問)?(?:屏東縣商業會|縣商業會|商業會)(?=[，,。；;])/g,'');
 if(/商業同業公會/.test(reassign)&&!/商業會|選票|當天|改選|選舉|親到|出席人數|解任|員額|追認|罷免|超過|期限|欠費/.test(reassign)&&/(?:換代表|改派(?:會員)?代表|代表.{0,8}改派)/.test(reassign)&&/誰(?:決定|派|辦)|文件|書面|如何|怎麼/.test(reassign)){
  return {direct:true,guarded:true,category:'商業同業公會｜會員公司改派代表',title:'公司、行號改派，公會核對書面及登記',summary:'由原派代表的會員公司或行號決定改派，不是公會替公司指派。新代表依法派定後，原代表即喪失該席代表資格。',steps:[
   ['確認公司書面派定與新代表資格','請會員公司、行號以書面聲明改派，保存派定或通知文件，供公會核對會籍及會員代表名冊。新代表須為該公司的成年負責人、經理人或現任職員，並須符合其他法定資格。'],
   ['大會前的定期查核另照規定','公會應在會員大會一個月前通知會員於二十日前書面聲明是否改派；逾期未聲明視為續派。這是大會前的名冊作業，不能靠原代表自己簽名改派，也不要把尚未派定寫成已生效。']
  ],refs:[l('商業團體法','D0050100',16),{...l('商業團體法施行細則','D0050101',14),source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'}],actions:[phone],questionState:{focus:'commercial-member-reassign-own-company'}};
 }
 const pieces=t.split(/[。；;，,、](?=(?:另一題|另(?:外)?(?:問|有)?|乙(?:是|為)?|甲(?:是|為)?|第二題|第一題)(?:屏東(?:縣)?|本縣)?(?:縣市商業會|縣商業會|市商業會|商業會|商業同業公會))/).filter(Boolean);
 if(pieces.length===2){
  const countyPiece=pieces.find(x=>countyRepresentativeQuota(x));
  if(!countyPiece)return null;
  const guildPiece=pieces.find(x=>x!==countyPiece&&/商業同業公會/.test(x)&&!/商業會/.test(x));
  if(!guildPiece)return null;
  const guild= commercialProxyHeadcount(guildPiece);
  if(!guild)return null;
  const county=countyRepresentativeQuota(countyPiece);
  const refs=[...new Map([...guild.refs,...county.refs].map(x=>[x.title,x])).values()];
  return {...guild,category:'商業團體｜大會出席與商業會代表',title:'兩個團體分開答',summary:'商業同業公會：'+guild.summary+' 縣市商業會：團體會員名額按經費比例及章程；直接加入的公司、行號另按一位及相應資格。',steps:[...guild.steps.map(([name,detail])=>['同業公會｜'+name,detail]),...county.parts],refs,questionState:{focus:'commercial-assembly-and-county-representative'}};
 }
 // A guild is sometimes only the member that asks about its representation at the county association.
 if(/親到|親自出席|出席上限|簽到先後|委託書|抵押|購置|聯席|辭職|加入同業公會/.test(t))return null;
 const county=countyRepresentativeQuota(t);
 if(!county||!/名額|人數|派(?:幾個|幾人|多少)|分攤|固定1|固定一/.test(t))return null;
 return {direct:true,guarded:true,category:'縣市商業會｜會員代表',title:'公會團體會員的代表名額，不是每家一位',summary:'公會作為商業會的團體會員，名額按經費分攤比例和該商業會章程；一位上限只適用於直接加入的公司、行號會員。',steps:county.parts,refs:county.refs,actions:[phone],questionState:{focus:'county-representative-quota-only'}};
}
function commercialProxyHeadcount(input,prior){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>255)return null;
 const t=raw.replace(/(?:不是在問|不是問|不是|不問|並非)(?:單獨|只問)?(?:理事會|監事會)(?=[，,、。；;]|是|而是)/g,'').replace(/(?:做同業的|同行的)商業公會/g,'商業同業公會');
 const social=/(?:一般|普通)(?:協會|社會團體)/.test(t)&&/會員(?:代表)?大會/.test(t);
 const compareOnly=/(?:而非|不是|並非|非)商業同業公會|(?:商業同業公會|商業團體法)(?:的)?(?:半數|一半|上限)/.test(t)&&!/另外.{0,10}商業同業公會|(?:甲|乙|兩場|兩家|分別|另一場).{0,8}商業同業公會|兩種.{0,10}比較/.test(t);
 if(social&&compareOnly&&/代理|委託/.test(t)&&/半數|一半|上限|照樣/.test(t)&&!/理事會|監事會|罷免|改選|工業|合作社|縣商業會/.test(t)){
  return {direct:true,guarded:true,category:'一般社會團體｜會員大會代理',title:'不套商業同業公會的半數上限',summary:'不適用。一般社會團體會員大會依人民團體法第42條，書面委託同一團體的其他會員，每人最多代理一位；不因代理張數大於本人出席的一半，就依商業團體法扣掉。',steps:[['先驗各份委託，再核出席','確認代理人、被代理人資格、書面效力，以及沒有把本人和代理重複計算；章程及適用的其他規定需另核。只看委託上限並不能直接確定開會或決議是否達標。']],refs:[l('人民團體法','D0050091',42)],actions:[phone],questionState:{focus:'social-does-not-inherit-commercial-cap'}};
 }
 if(social||!/商業同業公會/.test(t)||/商業同業公會聯合會|(?:不是|並非)商業同業公會|商業會|協會|合作社|工業|職業|工會|聯席|罷免|改選|改派|修章|財產|報備|時限|通知|停權|(?:合計|已)含(?:了)?(?:代理|委託)|不是(?:本人|親自)出席/.test(t))return null;
 const continued=prior?.scope==='commercial-assembly-proxy'&&/^(?:只更正|更正|修正)[:：,，]/.test(t)&&/同一(?:個|場).{0,10}會員(?:代表)?大會/.test(t)&&/原本.{0,8}各自合格|其他.{0,8}不變/.test(t);
 const board=/理事會|監事會/.test(t);
 const assembly=/會員(?:[(（]?代表[)）]?)?大會|代表(?:大會|會)|(?:開|辦|召開)大會|商業同業公會(?:的)?大會/.test(t);
 if(!assembly||!continued&&!/(?:委託|受託|代理|代人投的紙|能代的紙本)/.test(t)||!/(?:幾份|幾張|幾位|幾個|幾人|多少|上限|認列|算|加起來|合計|總出席|最多)/.test(t))return null;
 if(/約有|大約|超過\d|至少\d|估計|預計|還沒確定|不清楚|沒有確定|(?<!否)不確定是/.test(t))return null;
 const u={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
 // A separately named board meeting cannot supply the assembly's proxy count.
 const boundary=board?t.search(/[,，。；;、](?:另外|另|再問|分開答|至於|還有|而)(?:那場|另一場|有|有人|一場|一位|該場|那次)?(?:商業同業公會(?:的)?)?(?:理事(?:會)?|監事(?:會)?)/):-1;
 const forCounts=(boundary>=0?t.slice(0,boundary):t)
  .replace(/^(?:並)?不是[零〇一二兩三四五六七八九十\d]{1,5}(?:個|位|人|名)人?(?:親到|親自出席)[,，]而是(?=[零〇一二兩三四五六七八九十\d])/,'')
  .replace(/[,，;；](?:並)?不是[零〇一二兩三四五六七八九十\d]{1,5}(?:個|位|人|名)(?=[,，;；。!?])/g,'');
 const n=forCounts.replace(/[零〇一二兩三四五六七八九十]{1,3}(?=(?:個|位|人|名|張|份|是|書面|委託|，[0-9]|[,，。；;])|親自|本人)/g,s=>{if(!s.includes('十'))return String(u[s]??s);const [a,b]=s.split('十');return String((u[a]??1)*10+(u[b]??0));});
 const rhead=/(?:親自(?:出席(?:人數)?|到場|來了?|到)|親到|本人(?:出席(?:人數)?|到場|到|來了?)?|自個兒(?:來了?|到場|到)|自己(?:來了?|到場|到))(?:的|有|算|改成|為|等於|是|了|只有|共|：|:){0,4}(\d{1,4})(?!\d)/g;
 const lhead=/(\d{1,4})(?:名|位|個|人|位代表|名代表)(?:人|會員代表|代表)?(?:是)?(?:自己(?:來了?|到場|到)|本人(?:出席|到場|來|到)|親自(?:出席|到場|來|到)|親到)/g;
 const head=new Set([...n.matchAll(rhead),...n.matchAll(lhead)].map(x=>Number(x[1])));
 // A denied old quantity or a single last-arriving authorization is not the total batch.
 const distributed=new Set();
 // A count of different holders who each hold one form is the batch, not one form.
 // Scope this to a plain affirmative clause. Duplicates, negation and conflicts still need review.
 const batchClause=/(^|[,，。；;、])(?:另(?:外)?(?:有)?|其中(?:有)?|有)?(\d{1,4})(?:位(?:合格)?(?:代表|受託人|會員代表)?|名(?:合格)?(?:代表|受託人|會員代表)?|人)(?:各自|各)(?:拿|持有|攜帶|帶|持)1(?:張|份)(?:(?:的|有效|合格|合法|書面)){0,5}(?:委託(?:書)?|代理)(?=$|[,，。；;、!?！？])/g;
 const counted=n.replace(batchClause,(_,sep,holders)=>{distributed.add(Number(holders));return sep;});
 const batchText=counted.replace(/(?:不是|並非|不只)(?:就|僅|只有)?\d{1,4}(?:張|份)(?:正式|合格|有效|書面)?(?:代理|委託(?:書)?)(?=[,，。；;])/g,'')
  .replace(/最後(?:才)?(?:簽到|到場|到|送達)(?:的)?(?:那|這)?\d{1,3}(?:張|份)(?:有效|合格|書面)?(?:代理|委託(?:書)?)/g,'');
 const paper=new Set([...batchText.matchAll(/(\d{1,4})(?:張|份)(?:的|均|都|是|有效|合格|合法|不同(?:合格)?(?:受託人|代表)(?:所持|持有|拿的|所拿)?|各(?:由)?(?:不同)?(?:合格)?(?:受託人|代表)(?:所持|持有)?|書面){0,5}(?:的)?委託(?:書|紙)?|(?:收到|另有|共計|合格委託|書面委託)(\d{1,4})(?:張|份)|(\d{1,4})(?:張|份)(?:分別|各自|各|都是|原本各自)?(?:確認)?(?:合格代理|合法代理|合規代理|書面代理|有效(?:的)?書面代理|原本各自合格|還是原本各自合格|代人投的紙)|(?:送來|另有)(\d{1,4})(?:張|份)[^,，。；;]{0,23}(?:書面委託|書面代理)/g)].map(x=>Number(x[1]??x[2]??x[3]??x[4])));
 for(const m of batchText.matchAll(/(?:^|[,，。；;])(?:本場|全場|合計|總共有?|共有?|總計)?(?:收到|收了|收|提交)?(?:的)?(?:書面)?(?:代理|委託書)(?:總共|共|是|有|：|:)?(\d{1,4})(?:張|份)(?!\d)/g))paper.add(Number(m[1]));
 for(const holders of distributed)paper.add(holders);
 const colloquialPaper=n.match(/(?:能代的紙本|可代理的紙本)(?:有|共)(\d{1,4})(?:張|份)/);
 if(!paper.size&&colloquialPaper)paper.add(Number(colloquialPaper[1]));
 if(continued&&paper.size===0&&Number.isInteger(prior.submitted))paper.add(prior.submitted);
 if(!paper.size&&/代理上限/.test(t)){
  const named=n.match(/(\d{1,4})(?:份|張)(?:都|各|均|且|的|由|已|確認|是){0,5}(?:合格|不同.{0,4}合格|各不同的合格|由各不同的合格)[^，,。；;]{0,14}(?:代表|受託|不同人|簽收|持有|拿)/);
  if(named)paper.add(Number(named[1]));
 }
 // An explicit two-sheet duplicate is a feature of the reported batch, not a second batch total.
 const duplicate=/(?:同1(?:個|位|人|名)|1(?:位|個)?(?:受託)?(?:人|代表))(?:持有|持|帶|收|拿|同時拿|一次拿)2(?:張|份)|2(?:張|份)(?:都|由|是)?同1(?:個|位|名|人)|(?:同1(?:個|位|名)?(?:受託人|人|代表))(?:有|拿|持有)2(?:張|份)/.test(n);
 if(duplicate&&paper.size===2&&paper.has(2))paper.delete(2);
 if(!head.size&&paper.size===1&&/(?:還沒說|沒提供|不清楚|不知道).{0,7}(?:本人|親自).{0,5}(?:出席|到)|本人出席幾人/.test(t)){
  return {direct:true,guarded:true,category:'商業同業公會｜大會代理與出席',title:'先算本人出席，再核書面代理',summary:'每位合格受託代表只能代理一位，全場上限是親自出席人數的一半，遇小數不進位。還缺這場會員大會親自出席的人數；請只補這個數字。',steps:[['先後順序','依受託代表簽到順序，在上限內核列有效書面代理。超額不算代理，但受託人本人的出席仍計。']],refs:[l('商業團體法','D0050100',19),l('商業團體法施行細則','D0050101',16)],actions:[phone],questionState:{focus:'guild-proxy-request-personal-count'}};
 }
 if(head.size!==1||paper.size!==1)return null;
 const [att]=head,[submitted]=paper;
 if(!Number.isInteger(att)||!Number.isInteger(submitted)||att<0||submitted<0)return null;
 const cap=Math.floor(att/2);
 const nonRep=/(?:非代表|不是(?:這家|本會|公會|會員)?代表).{0,8}(?:會計|同事|員工)|(?:會計|同事|員工).{0,8}(?:非|不是)(?:本會|公會|會員)?代表/.test(n);
 const independentInvalid=duplicate&&nonRep&&/另(?:外)?有|另1(?:份|張|人)|還有/.test(n)&&/(?:會計|同事|員工).{0,10}(?:拿|持|帶)1(?:張|份)/.test(n);
 const ascertainedRest=/其餘(?:都|均|每份)?(?:已確認|確定)?(?:有效|合格|合法)|(?:已|已經|都)?確認其餘(?:都|均)?(?:有效|合格|合法)/.test(n);
 let remaining=submitted;
 if(duplicate&&submitted>=2)remaining--;
 if(independentInvalid&&remaining>=1)remaining--;
 const admissible=Math.min(cap,remaining);
 const certain=(!duplicate&&!nonRep&&/(?:都|均|皆|全數)(?:已確認)?(?:合格|有效|合法)|(?:有效|合格|合法)(?:的)?(?:書面)?(?:委託|代理)|(?:不同|各自|各人).{0,10}(?:合格|有效)|(?:合格|有效).{0,12}不同/.test(n))||independentInvalid&&ascertainedRest;
 const sum='親自出席 '+att+' 人，全場代理上限 '+cap+' 份。'+(certain?'按題述核對有效資格後，最多認列 '+admissible+' 份，出席合計 '+(att+admissible)+' 人。':'按所提供的張數及已知的排除情形，最多認列 '+admissible+' 份，出席合計最多 '+(att+admissible)+' 人；須逐份確認資格和書面效力，不能當成已核定的實到數。');
 const steps=[['先核資格，再依受託人簽到順序','不能親自出席的會員代表，可書面委託同一公會另一位合格會員代表。每位受託代表最多代理一位；先確認委託與受託身分、書面及委託人未親到，再依受託代表簽到先後認列至本人出席半數；超額代理不計，但不扣受託代表本人。']];
 if(submitted>cap&&/最後|簽到在後|晚到/.test(t)&&!duplicate&&!nonRep)steps.push(['只扣末位超額代理，不扣本人','若這批 '+submitted+' 份原本都合格，前 '+cap+' 份依受託代表簽到順序認列；其餘代理無效。受託代表本人有有效簽到，仍算本人出席。']);
 if(duplicate)steps.push(['同一人持兩份','不能兩份都算；先確認哪一份可有效認列，不逕把兩張都算或依同一人兩張的順序決定。']);
 if(nonRep)steps.push(['會計、員工若不是合格會員代表','不能只憑工作身分代為出席或投票，該份不計。']);
 if(independentInvalid)steps.push(['先扣這兩張，再套總上限','同一人第二張和另外非代表持有的一張不能計。'+(ascertainedRest?'按題述其餘皆有效，從 '+submitted+' 份先排除 2 份，再與 '+cap+' 份總上限比較。':'其餘委託仍須逐份核對。')]);
 if(board)steps.push(['另一場理事會或監事會','理事、監事應本人出席，不能把上午會員代表大會委託書帶過去代簽、代投或算出席。']);
 return {direct:true,guarded:true,category:'商業同業公會｜大會代理與出席',title:'書面代理先審資格，再加到本人出席',summary:sum,steps,refs:[l('商業團體法','D0050100',19),{...l('商業團體法施行細則','D0050101',16),source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'},...(board?[l('商業團體法施行細則','D0050101',29)]:[])],actions:[phone],commercialProxyHeadcountContext:{scope:'commercial-assembly-proxy',submitted},questionState:{focus:'guild-proxy-headcount'}};
}
function commercialProxyMeetingDelivery(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是在問|不是問|不是|不問|非|並非)(?:商業同業公會)?(?:的)?(?:會員代表大會|會員大會|理事會|監事會)/g,'');
 if(t.length>255||!/商業同業公會/.test(t)||/商業同業公會聯合會|商業會|協會|工業|合作社|候補|罷免|改選|遞補|改派|授權書印鑑|財產|修章|章程|報備|欠費|實施停權|數額|公司解散|(?:不是|並非)商業同業公會/.test(t))return null;
 const board=/理事會|監事會/.test(t);
 const assembly=/會員(?:代表)?大會/.test(t)||/\d{1,4}名?位?代表/.test(t)&&/親自到|親到/.test(t)&&/份委託|份書面/.test(t);
 if(!(board||assembly)||!/代理|代簽|委託|代席|代出席|代舉手|代(?:去|投|開)|幫他|替他|託|受託|不在場/.test(t))return null;
 const attendance=t.match(/(?:親自(?:出席|到場|來|到)|親到|本人到場|親自到)(?:有|改成|為|了|只有|共)?(\d{1,4})/);
 const p=t.match(/(\d{1,4})份(?:書面)?(?:有效|合格|合法)?委託|(?:收到|另有|合格委託|書面委託|書面合格)(\d{1,4})份/);
 const count=attendance?Number(attendance[1]):null, slips=p?Number(p[1]??p[2]):null;
 const cap=count!==null?Math.floor(count/2):null;
 const mixed=board&&assembly;
 const needsMeeting=mixed&&/沒(?:有)?講|不確定是|不知道是|哪種會/.test(t);
 const askEstimate=assembly&&cap!==null&&/上限|算|最多|幾份|多少|出席/.test(t);
 const boardText='不能代理。理事、監事要親自出席各自的會議。書面委託也不能代簽、代舉手、代投票或把未到者算入出席。';
 const assembleText='只有會員（代表）大會的合格代表，不能親自到時，才可書面請同一公會另一位合格會員代表代理。每位受託代表只代理一位；代理人數最多是親自出席的半數，不是全體代表總數的一半。以受託代表簽到先後核算，超額部分的代理無效，不影響受託代表本人的出席。';
 const numbers=askEstimate?(count+' 人親自出席，代理最多 '+cap+' 份。'+(slips===null?'':slips>cap?'題述 '+slips+' 份若其餘資格均合法，最多 '+cap+' 份可計，依受託人簽到先後扣除超額。':'題述 '+slips+' 份在總量上限內；確認各位書面委託及每人僅受託一份後，可納入計算。')):'';
 const steps=[...(board?[['理事會／監事會：本人出席',boardText]]:[]),...(assembly?[['會員（代表）大會：書面、每人一份及總量上限',assembleText],...(numbers?[['只算這一場大會',numbers]]:[])]:[])];
 return {direct:true,guarded:true,category:'商業同業公會｜會議代理',title:mixed?'理事會不得代理，會員大會另依法計':'先分是哪一種會議',summary:needsMeeting?'先確認是哪一種會議：理事會、監事會不得代理；只有會員（代表）大會的合格代表可依規定書面委託。你問的是哪一種？':mixed?'理事會、監事會不得代理；會員（代表）大會則可在法定條件下書面委託。'+numbers:board?boardText:numbers||assembleText,steps,refs:[{title:'商業團體法第19條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050100'},{title:'商業團體法施行細則第16、29條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050101'}],actions:[phone],questionState:{focus:'cross-explicit-answer-gate'}};
}

function commercialAnnualRoster(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'').replace(/(?:不是|並非)問理事改選報備(?=[,，;；。]|$)/g,'');
 if(!/商業同業公會/.test(t)||!/年度(?:會員|代表)?大會|每年.{0,8}大會|年度會員（代表）大會/.test(t)||
    !/總清查|會籍清查|會籍.{0,8}清點|會員和代表.{0,9}名單.{0,10}清點|(?:會員|會籍).{0,10}名冊.{0,10}送(?:縣府|主管機關)/.test(t)||
    /商業會|商業總會|工業|職業工會|合作社|一般協會|社會團體|甲.*乙|乙.*甲|兩個公會|臨時大會|臨時會員大會|查閱|公開|個資|除名|簽到代理/.test(t))return null;
 const dispatch=/改派|續派/.test(t),notice=/大會通知|開會通知|通知會員|普通通知/.test(t);
 const law=n=>l('商業團體法施行細則','D0050101',n);
 return {direct:true,guarded:true,questionState:{focus:'cross-explicit-answer-gate'},category:'商業同業公會｜年度會籍清查',title:'年度大會前一個月清查，十五日前報名冊',
 summary:'商業同業公會應在年度會員大會一個月前辦會籍總清查，校正會員及會員代表名冊；在開會十五日前，把名冊報團體主管機關備查。',
 steps:[['平時也要更新會籍','依商業團體法施行細則第13條，平時有入退會或代表異動就應登記，年度大會前的一個月是總清查，不是平時異動才開始登記的日期。縣級商業同業公會的團體主管機關是縣政府。'],
 ...(dispatch?[['詢問是否改派是另一件事','第14條：公會於會員大會一個月前書面詢問，會員公司於開會二十日前以書面聲明是否改派，逾期不聲明視為續派。已依法改派的資格另按商業團體法第16條確認。']]:[]),
 ...(dispatch||notice?[['召集開會的通知與報名冊是不同文件','商業團體法第28條：普通會員大會原則在開會十五日前通知；送出名冊給縣政府不能代替發開會通知給會員。']]:[])],
 refs:[law(13),...(dispatch?[law(14),l('商業團體法','D0050100',16)]:[]),...(dispatch||notice?[l('商業團體法','D0050100',28)]:[])],actions:[phone]};
}

function commercialResidenceCaps(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:問|在問)?(?:商業同業公會的)?(?:理事長|普通會員代表)(?=[,，;；。]|$)/g,'');
 if(!/商業同業公會/.test(raw)||/(?:不是|並非)商業同業公會/.test(raw)||!/國籍/.test(t)||!/住所/.test(t)||
    /商業會|商業總會|工業|職業工會|合作社|一般協會|社會團體|另(?:一|個)公會|甲.*乙|乙.*甲|代理|監護|連任|罷免|破產/.test(t))return null;
 const num='([0-9]{1,2}|[一二三四五六七八九十兩]{1,3})';
 const unit='(?:名|位|個|席|人)';
 const int=s=>{if(/^\d+$/.test(s))return +s;const d=x=>'零一二三四五六七八九'.indexOf(x==='兩'?'二':x);if(s.includes('十')){const [a,b]=s.split('十');return (a?d(a):1)*10+(b?d(b):0);}return d(s);};
 function group(role){
  const total=t.match(new RegExp('(?<!常務)'+role+'(?!長)(?:整組|組|總共|共|應有|有|計|名額為)?'+num+unit))||
    t.match(new RegExp(num+unit+'(?:現任|有效)?'+role+'(?!長)'));
  if(!total)return null;
  const tail=t.slice(total.index+total[0].length).split(role==='理事'?/(?:另|[；;])|(?:[，,]監事)/:/(?:另|[；;])|(?:[，,]理事長)/)[0].slice(0,90);
  if(/不確定|不知道|未確認/.test(tail))return null;
  const yes=tail.match(new RegExp('(?:只有|僅|有|其中|中|[，,])'+num+unit+'(?:是本國籍(?:而且|且|又)(?:也)?在國內有住所|同時|皆|都|兩條件|符合)'))||
    tail.match(new RegExp('(?:兩項|兩個)都符合的人'+num+unit));
  if(!yes)return null;
  const count=int(total[1]), n=int(yes[1]);if(count<1||count>39||n<1||n>count)return null;
  const min=Math.ceil(count*2/3);return {role,count,n,min};
 }
 const info=['理事','監事'].map(group).filter(Boolean);
 const chair=/理事長/.test(t)&&/(?:確定|確實|實際)?(?:沒有|無|未有)(?:在)?(?:中華民國)?(?:國內|境內|台灣|臺灣)(?:的)?住所/.test(t)&&!/不清楚|不確定|還不知道/.test(t);
 if(!info.length&&!chair)return null;
 const summary=info.map(({role,count,n,min})=>role+count+'席，至少'+min+'人同時具備兩項條件；'+n+'人'+(n<min?'未達，還差'+(min-n)+'人':'已達這項比例')+'。').join(' ')+(chair?' 理事長有國籍但確定沒有境內住所，不符合這一條的資格。':'');
 const board=info.find(z=>z.role==='理事'),aud=info.find(z=>z.role==='監事');
 const aside=board&&aud&&aud.count>Math.floor(board.count/3)?[['還有另一條席次限制','這組監事總席次超過理事總席次三分之一；即使身份比例符合，也不表示整體組成合法。']]:[];
 return {direct:true,guarded:true,category:'商業同業公會｜國籍與住所資格',questionState:{focus:'cross-explicit-answer-gate'},title:'國籍和住所要同一人都符合，各組分開算',summary,
 steps:[['每組分開、不能互補','理事、監事、常務理事、常務監事各以自身名額核算至少三分之二，同一人必須同時具有中華民國國籍與境內住所。理事長則本人須具備這兩項。'],
 ['不把這條直接套給普通會員代表','普通會員代表另核商業團體法第16、17條所定資格；只算這裡的國籍及住所條件，仍應核對其他選任、名額與有效程序。'],...aside],
 refs:[l('商業團體法','D0050100',16),l('商業團體法','D0050100',17),l('商業團體法','D0050100',20),l('商業團體法','D0050100',22)],actions:[phone]};
}

function commercialTermCaps(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'')
  .replace(/(?:不是|並非)(?:在)?(?:問)?(?:理事長已做幾屆|理事長|監事)(?=[,，;；。]|$)/g,'');
 if(!/商業同業公會|我們同業公會/.test(t)||/商業會|商業總會|工業|職業工會|合作社|一般協會|社會團體|甲.*乙|乙.*甲|另(?:一|個)公會|修章|辭職|解任|罷免|停權|首次理事會|第一次理事會/.test(t)||
    !/章程/.test(t)||!/連任|續任|繼續當|繼續做/.test(t))return null;
 const int=s=>{if(/^\d{1,2}$/.test(s))return +s;const digit=x=>'零一二三四五六七八九'.indexOf(x==='兩'?'二':x);
   if(s.includes('十')){const [a,b]=s.split('十');return (a?digit(a):1)*10+(b?digit(b):0);}return digit(s);};
 const number='([0-9]{1,2}|[一二三四五六七八九十兩]{1,3})';
 function tally(role){
  const prefix=t.match(new RegExp(role+'(?:的)?章程(?:席數|人數|名額)?[,，:：]?由(?:[0-9]{1,2}|[一二三四五六七八九十兩]{1,3})(?:席|名|個|人)改成'+number+'(?:席|名|個|人)'))||t.match(new RegExp('章程.{0,12}?'+role+'(?:的)?(?:人數|席數|名額)?(?:由|為|有|改成|規定)?'+number+'(?:席|名|個|人)'))||
    t.match(new RegExp('章程.{0,12}?'+number+'(?:名|席|個|人)'+role))||
    (role==='監事'&&/章程.{0,14}理事/.test(t)?t.match(new RegExp(number+'(?:名|席|個|人)監事')):null);
  if(!prefix)return null;
  const count=int(prefix[1]);if(count<1||count>39)return null;
  const attempt=t.match(new RegExp(number+'(?:名|個|位|人)?(?:是)?(?:原來的|上屆|現任)?'+role+'(?:要|想|欲)?(?:在換屆時)?(?:連選)?(?:連任|續任|繼續當|繼續做)'))||
    t.match(new RegExp(role+'(?:現任|原任)?'+number+'人(?:得票高)?(?:也)?(?:想|擬|要)(?:連選)?(?:連任|續任)'));
  const n=attempt?int(attempt[1]):null, max=Math.floor(count/2);
  return {role,count,max,n};
 }
 const info=['理事','監事'].map(tally).filter(Boolean);
 if(!info.length)return null;
 const chair=/理事長.{0,15}(?:已|曾).{0,8}連任(?:過)?(?:一|1)次/.test(t);
 const render=({role,count,max,n})=>role+'章程有'+count+'席，最多'+max+'席可由現任連選連任'+(n!=null?'；'+n+'人'+(n>max?'超過上限':'就這項人數上限而言可以'):'')+'。';
 const summary=info.map(render).join(' ')+(chair?' 理事長已連任一次，不能再連續當同一職。':'');
 return {direct:true,guarded:true,category:'商業同業公會｜理監事續任席次',title:'理事、監事的續任席次分開算',summary,
 steps:[['按章程席次，不按出席人數','商業團體法第23條與施行細則第18條，理事和監事分別計算，連選連任不得超過各自章程席次的一半。單數不能往上進位；依法按各自得票多寡決定。'],['和理事長連任分開','理監事法定任期為三年。理事長連任以一次為限，不把理事長的屆數限制當成理事或監事席次。這裡只算連任人數，仍須符合候選資格並依程序選舉。']],
 refs:[l('商業團體法','D0050100',23),l('商業團體法施行細則','D0050101',18)],actions:[phone]};
}

function commercialAdmissionNotice(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'')
  .replace(/(?:不是|並非)(?:已加入後)?(?:沒繳|未繳)?(?:欠繳)?會費(?=[,，;；。]|$)|(?:不是|並非)欠費(?=[,，;；。]|$)/g,'');
 if(!/商業同業公會/.test(t)||!/公司|行號|我們店/.test(t)||!/(?:該|應|依法).{0,12}(?:加入|入會|該加)|(?:還沒|從沒|未曾|未).{0,8}(?:加入|入會)|初次.*限期入會/.test(t)||
    !/第一(?:封|次)|初次|首封|書面|寄公文|第二(?:封|次|階段)|報主管機關|開罰|罰鍰/.test(t)||
    /甲.*乙|乙.*甲|另一(?:家|份)|兩家|商業會|商業總會|工業|職業工會|合作社|一般協會|欠費|欠繳|停權|罷免|分公司|多種業別|團體會員/.test(t))return null;
 const shortFirst=/(?:第一(?:封|次)|初次|首封|書面|寄公文).{0,18}?(?:只限|只給|只寫|只讓(?:我|公司|店家)|給|限|期限為|限期為)(?:我|公司|店家|在|於|的期限|入會期限)?(?:短短)?(?<![0-9十])(?:(?:兩|二|2|一|1|半)(?:個)?月|(?:六十|60|三十|30)天)/.test(t);
 const expired=/第一(?:封|次).{0,26}(?:確給|確實給|已給|至少|滿)?(?:3|三)(?:個)?月.{0,12}(?:已|也已|已經)(?:期滿|屆滿|逾期)/.test(t)&&!shortFirst;
 const shortSecond=/(?:縣府|主管機關|第二(?:次|封|階段)).{0,17}(?:給|限|說|只).{0,6}(?:1|一|2|二|兩)(?:個)?月/.test(t);
 const summary=shortFirst?'不夠。公會第一次書面通知至少要給三個月。只給一、兩個月或六十天，不能把這次到期當成已完成第一階段，也不能逕行裁罰。':expired?'可以先報主管機關。第一次書面通知已依法給足至少三個月且確已屆滿、仍未入會時，才進第二階段，主管機關另通知在三個月內入會。':'要分兩階段：公會先以書面通知至少三個月；這一期合法屆滿仍未入會，公會才報請主管機關，由主管機關另通知在三個月內入會。';
 return {direct:true,guarded:true,category:'商業同業公會｜未入會通知與裁罰',title:'首次書面通知與主管機關再通知分開',summary,steps:[
  ['先確認這是應入會而未入會的公司、行號','開業後原則一個月內加入相符公會是原有義務（商業團體法第12條），不是第一次書面通知的期限。第一次依施行細則第42條不得少於三個月；通知不足時應先核對並依法辦理，不從原不足的期限到期往下算。'],
  ['主管機關第二階段另給三個月',shortSecond?'這題第二次也不能只給一、兩個月。主管機關須依第63條再通知三個月內入會，不能把公會已給的時間併算。':'第一階段確認合法屆期仍未入會，才把書面通知及送達、屆期資料報團體主管機關；第二階段由主管機關通知三個月內入會。'],
  ['公會不能自己開罰','只有主管機關的第二次期限也屆滿，公司、行號仍未入會，才由主管機關依法裁罰新臺幣1,500元至10,000元。不要把未入會和已入會會員欠繳會費的停權程序混用。']
 ],refs:[l('商業團體法','D0050100',12),l('商業團體法','D0050100',63),l('商業團體法施行細則','D0050101',42)],actions:[phone]};
}

function commercialRepresentativeBankruptcy(input,prior=false){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'').replace(/(?:不是|並非)(?:會員)?公司(?:破產|倒閉)(?=[,，;；。]|$)/g,'');
 const full=/商業(?:同業)?公會|(?:我們|這個|縣的)同業公會/.test(t);
 const follow=prior&&/^(?:同一(?:情況|題))?(?:只)?(?:更正|補充)[：:]?/.test(t)&&/破產|復權/.test(t);
 if((!full&&!follow)||/商業會|商業總會|工業|職業工會|合作社|一般協會|章程|理事會召集|另一家公司|甲.*乙|乙.*甲|兩位|兩家|監護宣告|褫奪公權|刑事/.test(t)||
    (!follow&&(!/破產/.test(t)||!/會員代表|公司代表|當代表|代表資格|公司派的那位/.test(t)))||
    /公司(?:本身|本身已)?(?:已被宣告|被宣告|已聲請|宣告)?破產|公司.{0,7}不能清償/.test(t))return null;
 const unsure=/不確定|聽說|還沒確認|不知道|未確認/.test(t);
 const active=/破產.{0,18}(?:尚未復權|未復權|沒復權|還沒(?:復權|拿回權利))|尚未復權.{0,10}破產/.test(t);
 const restored=/(?:已(?:獲|正式|經|依法)*|法院.{0,8}准予)復權/.test(t)&&!active;
 const none=/(?:只有|只|僅|只是)(?:向法院)?(?:提出)?聲請.{0,25}破產|法院.{0,10}(?:尚未|還沒|沒有)(?:依法)?宣告/.test(t);
 const state=unsure?'unknown':none?'none':restored?'restored':active?'active':'unknown';
 const role='不能繼續當代表或投票。法院已宣告這位代表個人破產、尚未復權，影響的是他的代表資格，不是公司會籍。';
 const summary={active:role,restored:'已依法復權，這項失格原因消失。符合其他代表資格時，公司可以重新派任；原理事或監事席次不會自動恢復。',none:'不會。只有提出破產聲請、法院尚未宣告，不會因這項聲請失去代表資格。仍須符合其他代表資格。',unknown:'要先確認法院是否已宣告這位代表個人破產，以及是否已復權。不要只憑傳聞停掉代表權，也不必提供姓名或裁定案號。'}[state];
 const steps=[['只影響個人，不直接取消公司會籍','《商業團體法》第17條第1項第4款看的是個人是否受破產宣告且未復權。不是公司退會或團體解散。'],
   ...(state==='active'?[['怎麼另派及備查','公會查明後，提報理事會註銷該代表資格、通知會員公司另派合格代表，並報主管機關備查。若該代表兼任理事或監事，依法應即解任，由同職候補依次遞補。']]:[])];
 const choices=state==='unknown'?[['已宣告、尚未復權','商業同業公會的會員代表已由法院宣告個人破產、尚未復權，他可繼續當代表嗎？'],['只聲請、法院未宣告','商業同業公會會員代表只有向法院聲請個人破產，法院尚未宣告。還可當會員代表嗎？'],['法院已准復權','商業同業公會會員代表曾受法院破產宣告，法院已准予復權，公司可重新派任嗎？']].map(([label,question])=>({label,question})):undefined;
 const law=n=>l('商業團體法','D0050100',n);
 return {direct:true,guarded:true,category:'商業同業公會｜代表個人破產與復權',title:'個人破產是否影響代表資格，要看宣告及復權',summary,steps,choices,choiceHeading:choices?'目前屬於哪一種情況？':undefined,refs:[law(16),law(17),law(25),l('商業團體法施行細則','D0050101',15),l('商業團體法施行細則','D0050101',20)],actions:[phone]};
}

function commercialRepresentativeGuardianship(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:問|在問)?(?:一般|普通)?(?:協會|社會團體|工業同業公會|職業工會)(?=[,，;；。]|$)/g,'');
 const petitionPlain=/(?:只是|僅|只)(?:有人|家人|家屬)?(?:已經?|曾|有|先)?(?:向|送)?(?:法院)?(?:提出|送|遞)?(?:聲請|申請)(?:監護(?:宣告)?)?|(?:還在|仍在|尚在)聲請中/.test(t)&&/(?:監護|監護宣告)/.test(t);
 const noCourtPlain=petitionPlain&&/法院.{0,12}(?:還沒|尚未|沒有|未)(?:作成|判|裁定|宣告)|尚未宣告監護|不是法院已經宣告|目前還在聲請|還在聲請中/.test(t);
 const hasDecisionPlain=/受法院監護宣告(?:仍)?有效|法院(?:已(?:經)?|確實)?裁定(?:宣告)?監護(?!聲請)|法院(?:已(?:經)?|正式|確實)?(?:作成|為)?(?:監護宣告|宣告監護).{0,16}(?:沒|無|未|尚未)撤銷/.test(t.replace(/(?:不是|並非)法院(?:已經?|正式)?宣告(?:監護)?/g,''));
 const explicitGuild=/商業(?:同業)?公會/.test(t)||/同業公會/.test(t)&&/(?:行號|本店|店家|公司)/.test(t);
 const oralRole=/公司(?:所)?(?:派去|派到|派往|指派).{0,8}公會.{0,5}出席/.test(t);
 const explicitRepresentative=oralRole||/(?:行號|本店|店家|我們公司).{0,32}(?:派去|派到|派往|派的)|我.{0,6}代表.{0,18}(?:公司|行號)|公司會員(?:的)?代表|公司.{0,32}代表/.test(t);
 if(!explicitGuild||/商業會|工業(?:同業)?公會|職業工會|醫師公會|合作社|一般協會|社會團體|商業總會|甲.*乙|乙.*甲|兩家各|兩位|輔助宣告|褫奪公權|破產|起訴|刑事|判刑/.test(t)||
    !(petitionPlain||hasDecisionPlain||/(?:監護宣告|宣告監護|聲請監護|監護聲請|申請監護|被聲請.{0,10}法院.{0,6}(?:還沒|尚未)裁定)/.test(t))||!(explicitRepresentative||/會員代表|公司代表|代表公司|當代表|公司派來|公司.{0,32}代表|代表.{0,19}資格/.test(t))||
    !/代表|投票|另派|換人/.test(t)&&!(oralRole&&/資格|出席|換掉/.test(t)))return null;
 const unsure=/不確定|聽說|不知道|還沒確認|未確認|有人說/.test(t);
 const pendingStated=/(?:聲請|申請).{0,10}監護|監護(?:宣告)?聲請/.test(t)&&/(?:法院|法官).{0,9}(?:還沒|尚未|沒有|未)(?:判(?:下來|決)?|宣告|下(?:宣告|裁定)|作成(?:裁定|監護宣告)|裁定)|(?:不是|並非)法院(?:已(?:經)?|正式)?宣告.{0,11}(?:只是|僅)|(?:法院|法官)(?:連)?(?:裁定|宣告)(?:都|也)?(?:還沒|尚未|沒有)/.test(t);
 const noOrder=pendingStated||noCourtPlain||/法院.{0,14}(?:還沒|尚未|未曾|尚無|沒有)(?:作成|裁定|為|下)?監護宣告|只(?:是|有|遞了)?(?:有人|家人|家屬)?(?:向法院)?聲請(?:了)?監護|只有聲請|僅有聲請|監護聲請.{0,12}(?:還沒|尚未|沒有)(?:裁定|判|宣告)|聲請監護.{0,18}(?:還沒|尚未|沒有)(?:作成|裁定|判|宣告)|只是被聲請.{0,12}(?:尚未|還沒|沒有)(?:裁定|判)/.test(t);
 const active=hasDecisionPlain||/(?:監護宣告|宣告監護).{0,16}(?:尚未|沒有|未曾|還沒|未)撤銷|監護宣告中|監護宣告仍(?:在|生效)|未撤銷的監護宣告/.test(t);
 const revoked=/(?:法院|原監護宣告|監護宣告).{0,10}(?:已依法|已正式|已經|已|確定)撤銷|撤銷原監護宣告/.test(t)&&!active;
 const reappointed=/依法重新派定|已(?:經)?正式重新(?:派任|指派)|依法重新指派/.test(t);
 const affirmedCorrection=active&&/(?:更正|現在|後來).{0,30}(?:正式|有效|依法).{0,10}(?:宣告|監護)|不是(?:只有|只是)聲請/.test(t);
 const state=unsure?'unknown':revoked?'revoked':affirmedCorrection||active&&!noOrder?'active':noOrder&&!active?'none':'unknown';
 const summary={
  active:'不能。個人的監護宣告仍有效且未撤銷，不能繼續當商業同業公會的會員代表，也不能用該身分投票。公司須另派合格代表，但不因這件事讓公司退會。',
  revoked:reappointed?'法院已撤銷監護宣告，且公司依法重新派定，符合其他資格後可以擔任會員代表；原理事席不會自動恢復。':'法院依法撤銷監護宣告後，這一款失格原因已消失；仍要確認其他資格與公司正式派任，不會自動恢復原代表或原理事席。',
  none:'僅有人聲請而法院尚未作成監護宣告，不能只因這一點刪除代表資格、拒絕其投票或要求公司退會。原代表若同時是理事或監事，也不因只有聲請而解任；仍核對其他資格。',
  unknown:'先確認法院是否作成監護宣告，以及宣告是否仍有效、尚未撤銷。不確定時不能只依傳聞取消投票資格。無須提供姓名、裁定案號或完整文件。'
 }[state];
 const law=n=>l('商業團體法','D0050100',n);
 const steps=[
  ...(/貼|上傳|傳.{0,5}裁定書/.test(t)?[['不要在這裡貼文件','請不要在小屏或公開群組貼完整裁定書、案號、姓名或其他個資。若需向公會查證，走正式管道並只提供必要資料。']]:[]),
  ['代表與公司會員分開','代表是個人，會員是公司或行號。第17條第1項第3款限制的是受監護宣告尚未撤銷的人，不是直接註銷會員公司會籍。'],
  ['查實仍有效才辦資格異動','公會查明後提報理事會註銷代表資格、通知會員公司另派並報主管機關備查。代表若同時是理事或監事，依第25條即解任，依施行細則由同職候補依次遞補。'],
  ...(state==='revoked'?[['有重新派任，不等於恢復原席','回到第16條成年及職務、正式派任等資格，也須不具其他失格事由。新派任的代表可依第18條行使代表權；原理監事席仍按選任及出缺程序，不會自動回復。']]:[])
 ];
 const choiceHeading=state==='unknown'?'目前確認到的是哪一種？':undefined;
 const choices=state==='unknown'?[
  {label:'監護宣告仍有效、未撤銷',question:'商業同業公會公司代表的監護宣告仍生效沒有撤銷，可以投票嗎？'},
  {label:'法院尚未作成監護宣告',question:'商業同業公會的公司代表只有聲請，法院尚未作成監護宣告，可以投票嗎？'},
  {label:'法院已撤銷監護宣告',question:'商業同業公會公司代表，法院已撤銷原監護宣告，可以投票嗎？'}
 ]:undefined;
 return {direct:true,guarded:((state==='active'&&/受法院監護宣告(?:仍)?有效/.test(t))||(state==='none'&&pendingStated))&&!/決算|會費|資產|財產|章程|罷免|理事長|大會通知|選舉異議|召集|法人|補助|成立|分公司|勸募|出席門檻|如何算|分母|幾票|停權|委託/.test(t),category:'商業同業公會｜代表資格與監護宣告',title:'監護宣告要看目前是否仍有效',summary,steps,choiceHeading,choices,refs:[law(16),law(17),law(18),law(25),l('商業團體法施行細則','D0050101',15),l('商業團體法施行細則','D0050101',20)],actions:[phone]};
}


function commercialRepresentativeJudgment(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:問|在問)?(?:一般|普通)?(?:協會|社會團體|工業同業公會|商業同業公會|商業公會)(?=[,，;；。]|$)/g,'').replace(/(?:沒有|並未|未)被褫奪公權/g,'');
 if(!/商業(?:同業)?公會/.test(t)||/縣商業會|工業(?:同業)?公會|醫師公會|職業工會|合作社|一般協會|社會團體|甲.{0,100}乙|兩家各|兩位.{0,10}(?:代表|員工)|(?:有|受到)監護宣告|(?:已遭|被)褫奪公權/.test(t)||
 !/代表|派來|派任/.test(t)||!/判決|定讞|被起訴|刑事案件|法院.{0,12}(?:審|確定)|刑罰/.test(t)||
 !/資格|失格|投票|表決|出席|當代表|代表公司|刪代表|補派|另派/.test(t))return null;
 const noFinal=/(?:還沒|沒有|尚未|未|還未)(?:有(?:罪)?|判決|有罪判決){0,2}(?:確定|定讞)|判決(?:尚|還)?(?:未|沒有|沒)(?:確定|定讞)|(?:案件|刑事案件).{0,10}(?:還在|仍在|正在)審理/.test(t);
 const noExec=/(?:還沒|沒有|尚未|未|沒|不)(?:在|開始)?執行|已(?:經)?執行完畢|不在執行中/.test(t);
 const final=/判決(?:已(?:經)?|業已|確已)?確定|已(?:經)?定讞/.test(t)&&!noFinal;
 const unsure=/(?:是否|不知道|不確定|聽說|有人說).{0,12}(?:判決.{0,4}確定|在執行|執行中|定讞)|判決(?:已)?確定(?:了)?嗎/.test(t);
 const running=/(?:正在|目前在|目前正在|仍在|現正|正在服刑|確實在|現已在)(?:刑罰)?執行|(?:正在|目前|仍在)服刑|執行中/.test(t)&&!noExec;
 const only=/(?:僅|只)(?:因|是|有)?(?:被)?起訴|案件.{0,10}(?:還在|仍在|正在)審理/.test(t);
 const extra=/(?:另派|改派|派定後)/.test(t);
 const note=final&&running&&!unsure?'依你說的，判決已確定且正在執行，不能繼續擔任商業同業公會的會員代表；會員公司應另派合格代表。':
  noFinal||noExec||only?'僅被起訴、案件尚未確定，或沒有正在執行的事實，不等於符合這項限制。若你提到的是這些情形且沒有其他失格，不得只憑這一件事刪除代表或認定不能投票。':
  '請先確認刑事判決是否已確定，以及現在是否正在執行；兩項都符合，才適用第17條這一款。無須提供姓名、案號或完整判決。';
 const law=n=>l('商業團體法','D0050100',n),rule=l('商業團體法施行細則','D0050101',15);
 return {direct:true,category:'商業同業公會｜代表資格與刑事程序',title:'起訴不等於判決確定且執行',summary:note,
  steps:[['這一款要兩項同時成立','第17條第1項第1款要「犯罪經判決確定，在執行中」。另有尚未復權的褫奪公權、未撤銷的監護宣告、破產尚未復權等不同款項，不能把其中一款的答案當作所有資格都符合。'],
  ['若已查實失格，核代表而非直接刪公司會籍','公會查實後提報理事會註銷代表資格，通知會員公司另派並報主管機關備查；這與註銷公司會籍是兩件事。若兼任理事、監事，喪失代表資格後依第25條即解任，缺額由同職候補依序遞補。'],
  ...(extra?[['改派和刑事資格分開','公司依法可依業務需要改派；新代表依法派定後，原代表才因改派喪失該席的代表資格與票權。同一席不重複計算。']]:[])],refs:[law(16),law(17),law(18),law(25),rule],actions:[phone]};
}
function commercialRepresentativeAge(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非)(?:問|在問)?(?:普通|一般)?(?:協會|社會團體|工業(?:同業)?公會|商業同業公會|商業公會|縣商業會)(?=[,，;；。]|$)/g,'');
 if(!/商業(?:同業)?公會/.test(t)||/商業會|工業(?:同業)?公會|醫師公會|職業工會|合作社|一般協會|社會團體|甲.{0,100}乙|全國商業總會|公司改派.{0,12}(?:舊|原).{0,6}(?:理事|監事)|舊代表|原代表|理事長|召集人|監護宣告|破產|褫奪公權|判刑|停權|委託|代理|未成年人.{0,8}成立/.test(t)||
    !/(?:代表|代表去|派.{0,10}(?:開|投))/.test(t)||!/公司|行號|老闆|僱主/.test(t)||
    !/年齡|成年|(?:\d{1,2}|[一二三四五六七八九十]{1,3})歲|(?:沒滿|未滿|剛滿|已滿)(?:18|十八)|少年[仔人]/.test(t))return null;
 const ages=[...t.matchAll(/((?<!\d)\d{1,3}|十七|十八|十九|二十|十六|十五)歲/g)].map(m=>({n:({'十五':15,'十六':16,'十七':17,'十八':18,'十九':19,'二十':20}[m[1]]??Number(m[1])),i:m.index}));
 const agesKnown=ages.filter(m=>!/未滿|還沒滿|不滿|不到/.test(t.slice(Math.max(0,m.i-4),m.i)));
 const under=agesKnown.some(m=>m.n<18)||/未成年|未滿(?:18|十八)|還沒滿(?:18|十八)|不滿(?:18|十八)|不到(?:18|十八)/.test(t);
 const adult=agesKnown.some(m=>m.n>=18)||/(?:已|年|剛|滿了)(?:成年|18歲|十八歲)|成年(?:的)?(?:現任|職員|員工|經理|負責人)/.test(t.replace(/未成年/g,''));
 const both=under&&adult;
 const noEmployment=/不是(?:該公司(?:的)?)?現任(?:員工|職員)|已(?:經)?離職|只(?:是)?外聘顧問|只(?:是)?外包/.test(t)&&!/正式派任為(?:經理|負責人)|另是(?:經理|負責人)/.test(t);
 const summary=noEmployment?'若已不是這家公司的現任職員，也不是其負責人或經理人，單憑成年或是外聘顧問，不能擔任這家公司的代表。':both?'未滿18歲不能擔任商業同業公會的會員代表。已滿18歲的現任職員，若符合資格並經公司正式派任，可以代表公司。兩人不是自己變成會員。':
 under?'不能。商業同業公會的會員代表須已成年；未滿18歲，即使在公司正式上班，也不能以該公司的會員代表身分投票。':
 adult?'已滿18歲的現任職員可以在符合資格、且依法正式派任後代表公司；不必一定是經理或負責人。合法派任後，依代表身分每人一權。':
 '商業同業公會的公司會員可正式派成年負責人、經理人或現任職員。先確認是否已滿18歲及是否依法派定，不必提供完整出生日期或證號。';
 const law=n=>l('商業團體法','D0050100',n);
 return {direct:true,category:'商業同業公會｜代表資格',title:'商業同業公會代表須已滿18歲',summary,steps:[
  ['確認成年及正式派任','依商業團體法第16條和民法第12條，代表須已滿18歲，且是該公司、行號的負責人、經理人或現任職員；仍核第17條的失格情形及公會有效名冊。未確認時先請公會按已知資訊查核，不把工作身分當成成年。'],
  ['代表與會員不是同一身分','會員是公司或行號，員工不因此自行入會。正式派任、符合資格的代表有表決、選舉、被選舉及罷免權，每一代表一權。會費級距可能影響公司能派幾位，不增加某位代表的票數。']
 ],refs:[law(12),law(16),law(17),law(18),l('民法','B0000001',12)],actions:[phone]};
}
function electionMonitorPay(input){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>260||/選務中心|選委會|議員|村里長|立委|總統|公司|管委會|合作社|公會|工會|農會|漁會|職業團體|工業會/.test(t.replace(/(?:不是|並非)(?:商業同業)?公會/g,'')))return null;
 if(!/監票(?:員|人)?|發票員|唱票(?:員|人)?|記票員/.test(t)||!/酬[勞金]|津貼|車馬費|交通費|費用|工讀費|出席費|薪水|給錢|領錢|領費|發費|補助款|報帳|核銷|報酬/.test(t))return null;
 const explicit=/協會|社會團體|人民團體/.test(t);
 const qualification=/非會員|不是會員|外人|候選人|同時當|兼.{0,5}監票|監票.{0,8}兼|誰.{0,6}當/.test(t);
 const subsidy=/補助|政府的錢|縣府給的/.test(t);
 const f=n=>l('社會團體財務處理辦法','D0050097',n);
 const pth={title:'屏東縣政府對民間團體補助經費作業要點（官方公示）',source:'https://ptc.familyedu.moe.gov.tw/fileRename.aspx?fid=40994&kid=2&site_id=19&uid=3454'};
 const steps=[
  ['監票工作與酬勞是兩件事','人民團體選舉罷免辦法第8條要求辦理選舉時確定監票、發票、唱票及記票等人員，但沒有規定監票員必須領費或一律不能領，也沒有訂全縣統一金額。監票是會議選務，不等於擔任理事或監事。'],
  ...(qualification?[['人選先核團體的選務安排','第8條沒有對一般協會的非會員監票資格另訂一律的限制；先看本會章程、合法選務規則及會議安排。不要把幫忙監票當成享有會員投票權；為避免爭議，宜由沒有直接利害關係、能獨立監票的人擔任。']]:[]),
  ['若要支出，先確認誰可核決及用哪筆經費','用本會自籌款，也要先核對章程、事前核准的預算、用途及有權核決的程序；沒有核定不要只憑口頭承諾發放。交通費是否實支實付、能否另發酬勞，按你們適用的規則，並保留核決與真實憑證，不把同一筆重複列支。'],
  ...(subsidy?[['補助款不能直接拿來發','先對照核定函、計畫、支出項目與核銷規定；未核准選務費、交通費或未把這場活動列在補助範圍，不要先用補助款付再要求核銷。若適用屏東縣通案要點，會員（代表）大會等例行會務一般不列為該通案補助，另有專案以實際核定為準。']]:[])
 ];
 return {direct:true,guarded:true,category:'協會選務｜監票與費用',title:'監票員不一定要給酬勞，先看合法預算和用途',summary:(explicit?'':'如果你問的是一般協會改選，')+'法規沒有規定監票員一定要領酬勞，也沒有統一金額。要不要支給，要先核對本會的核決、預算和經費來源。',steps,refs:[e(8),f(11),f(15),f(20),...(subsidy?[pth]:[])],questionState:{focus:'verified-election-monitor-pay'},actions:[phone]};
}
function conflictingMeetings(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const guildNames={'商業同業公會會員代表大會':'commercial-assembly','商業同業公會理事會':'commercial-board','其他公會會員代表大會':'other-assembly','公會理事會':'other-board','其他公會或還沒確認':'unknown'};
 const associationNames={'協會理事會':'board','協會會員(代表)大會':'assembly','協會會議還沒確認':'unknown'};
 const selected=/^兩場會議撞期:([^;]+);([^;]+)$/.exec(raw);
 const selector=selected&&Object.hasOwn(guildNames,selected[1])&&Object.hasOwn(associationNames,selected[2])?[null,guildNames[selected[1]],null,associationNames[selected[2]]]:null;
 const option=(label,key,aff)=>({label,question:'兩場會議撞期：'+Object.keys(guildNames).find(k=>guildNames[k]===key)+'；'+Object.keys(associationNames).find(k=>associationNames[k]===aff)});
 const corrected=raw.replace(/(?:不是|並非)(?:會員代表大會|會員大會|理事會|商業同業公會|工業同業公會|職業工會)(?=[,，。；;]|$)/g,'');
 const parts=corrected.split(/[，,。;；]/);
 const dual=/(?:社區發展協會|協會)/.test(corrected)&&/(?:公會|工會)/.test(corrected);
 const collision=/撞期|撞到|撞在一起|同時間|同時開|同一天同一個時間|兩場.{0,8}同時/.test(corrected);
 const follow=/補充|更正|說錯|兩場|兩邊|兩個|分別|各自/.test(corrected)&&/委託|請假|出席|缺席|分別.{0,5}處理|紀錄|代打|代替|請人代/.test(corrected);
 if(!selector&&(!dual||(!collision&&(!follow||!/理事會|會員(?:代表)?大會/.test(corrected)))||raw.length>230))return null;
 const aff=selector?.[3]|| (parts.some(x=>/協會(?:(?!公會|工會|大會).){0,13}理事會/.test(x))?'board':parts.some(x=>/協會(?:(?!公會|工會|理事會).){0,13}會員(?:代表)?大會/.test(x))?'assembly':'unknown');
 const guildOrg=selector?(selector[1].startsWith('commercial')?'commercial':'unknown'):/商業同業公會|商業公會/.test(corrected)?'commercial':'unknown';
 const guildMeet=selector?(selector[1].endsWith('assembly')?'assembly':selector[1].endsWith('board')?'board':'unknown'):
  parts.some(x=>/(?:公會|工會).{0,10}(?:會員(?:代表)?大會|代表大會)/.test(x))?'assembly':
  parts.some(x=>/(?:公會|工會).{0,10}理事會/.test(x))||/(?:公會|工會).{0,7}那場是理事會/.test(corrected)?'board':'unknown';
 const association=aff;
 const b=n=>l('商業團體法','D0050100',n);
 const guildAssembly=['商業同業公會會員代表大會','本人不能到時，可書面委託同一公會另一位合格會員代表。每位代表最多代理一人，全場代理數不得超過親自出席人數的一半；不是會員代表的同事或另一個團體的會員，不能因此代出席。'];
 const guildBoard=['公會理事會','會員代表不會因此取得理事席位。先看你是否以該公會理事身分接到通知；不要把商業同業公會會員代表大會的委託書拿來代替理事出席。'];
 const associationBoard=['協會理事會','你如果是以理事身分開理事會，要由本人出席，不得委託。不能到就先依團體程序請假、留存紀錄，不可請人代簽到。連續兩次無故缺席才依法視同辭職，不是任何兩次請假都一律算作辭職。'];
 const associationAssembly=['協會會員（代表）大會','先確認你也是這一場有出席資格的會員或會員代表。不能親到時，可書面委託同一協會另一位有資格的會員或會員代表，每人最多代理一人；協會理事身分不能借給別人。'];
 const steps=[...(association==='unknown'?[associationBoard,associationAssembly]:[association==='board'?associationBoard:associationAssembly]),
  ...(guildMeet==='board'?[guildBoard]:guildMeet==='assembly'&&guildOrg==='commercial'?[guildAssembly]:guildOrg==='commercial'?[guildAssembly,guildBoard]:[['公會這場先核對通知','先看公會全名和會議名稱。商業同業公會、工業同業公會及工會可能適用不同規定；只有會員代表身分，不能先當作有理事資格或兩場都可委託。']]),
  ['今天可以先這樣做','把兩張通知的會議名稱和你的身分各自對一下，分別提早告知承辦人。確認可委託才交正確的書面委託，不能委託的就依程序請假；各場分別記錄實際出席、合法代理或缺席，不要代簽。']];
 let choices=[],choiceHeading='';
 if(!selector&&guildOrg==='unknown'&&guildMeet!=='board'&&!/工業同業公會|職業工會|工會/.test(corrected)){
   choiceHeading='公會這一場的通知寫的是哪一種？';
   choices=[option('商業同業公會會員代表大會','commercial-assembly',aff),option('公會理事會','other-board',aff),option('其他公會或還不確定','unknown',aff)];
 }else if(!selector&&guildOrg==='commercial'&&guildMeet==='unknown'){
   choiceHeading='商業同業公會這一場是哪種會議？';
   choices=[option('公會會員代表大會','commercial-assembly',aff),option('公會理事會','commercial-board',aff)];
 }else if(association==='unknown'&&(!selector||selector[1]!=='unknown')){
   const key=guildOrg==='commercial'?(guildMeet==='board'?'commercial-board':'commercial-assembly'):(guildMeet==='board'?'other-board':'other-assembly');
   if(guildMeet!=='unknown'){
    choiceHeading='協會這一場的通知寫的是哪一種？';
    choices=[option('協會理事會',key,'board'),option('協會會員（代表）大會',key,'assembly')];

   }
 }
 return {direct:true,guarded:true,category:'協會與公會｜兩場會議撞期',title:'不必先選哪邊優先，先分哪場可以委託',summary:'沒有通用規則規定一定要先去哪一場。兩個團體、兩種身分要分開看；理事會與會員（代表）大會的出席及委託規定不同。',steps,choices,choiceHeading,refs:[p(31),p(42),...(guildOrg==='commercial'?[b(19)]:[])],questionState:{focus:'dual-meetings-attendance'},actions:[phone]};
}
function rotatingChair(raw){
 const t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>220||/信用合作社|合作社|商業公會|公會|工會|農會|漁會|公司|董事長|管委會|基金會|會議罷免|抽籤|猜拳|擲筊/.test(t.replace(/不是理事長或董事長|不是董事長/g,'')))return null;
 const activityOnly=/(?:不是|並非)(?:在問|當|要當)?理事長|活動.{0,6}主持|主持.{0,6}活動/.test(t)&&/活動.{0,6}主持|主持.{0,6}活動|主持人/.test(t)&&/輪流|輪值|每場|不是理事長/.test(t);
 if(!activityOnly&&(!/理事長/.test(t)||!/輪流|輪值|輪著|每週換|每月.{0,6}換|排班當/.test(t)))return null;
 const vac=/(?:已|經).{0,12}准辭|(?:理事長|理事會).{0,5}准辭|辭職.{0,12}(?:准了|通過|核准)|確定出缺|已經出缺/.test(t)&&!/尚未|還沒准|未准/.test(t);
 const leave=!vac&&/請假|暫時|出國|因故不克|不能出席|還在任|還在/.test(t);
 const short=vac&&/(?:剩(?:下|餘)?|只剩|任期剩).{0,4}(?:[1-5一二兩三四五])個?月/.test(t);
 const title=activityOnly?'活動輪流主持，不等於輪流擔任理事長':vac?'理事長已出缺，依任期補選或推代理':leave?'請假不是出缺，不宜排班輪流當理事長':'理事長須依程序選任，不能排班輪流當';
 const summary=activityOnly?'一般活動的主持可按分工，不會只因活動換主持人就要向縣府辦理事長異動。這和法定會議的召集、主席身分，以及代表團體對外簽署是三件事。':short?'剩餘任期不足六個月，依規定可以推一人代理，但不能排班輪流以理事長名義簽署。':leave?'理事長仍在任，請假不會自動出缺。不能把其他理事輪流排成理事長；需要代理某項會務時，先依章程及合法授權辦理。':vac?'有正式出缺時，依出缺日期和剩餘任期辦補選或推代理，不能由理事私下約好輪流當理事長。':'如果你問的是一般協會，不可以用輪流排班代替選任理事長。臨時代理會務或輪流主持一般活動，不等於換了理事長。';
 const steps=activityOnly?[
  ['活動分工和法定會議分開','一般活動可依分工安排主持；會員大會、理事會等法定會議的召集與主持仍要看法規、章程與合法代理程序。主持活動不是使用團體印鑑或代表簽約的授權。'],
  ['什麼情況要報','只有主持活動、人事分工不改法定章程或名冊，不按理事長變更處理。立案團體負責人等資料確實有異動時，依人民團體法第54條報原主管機關核備。']
 ]:[
  ['正式理事長只依法選任','依人民團體法第17條，有常務理事，由理事就常務理事中互選一人；未設常務理事，由理事互選一人。另查有效章程及依法核准的特別選任方式。'],
  ...(!vac?[['僅請假：先核對代理範圍','先查章程規定由誰代召集、能代多久，以及對外文件是否另有合法授權。不要用請假把對外代表權默認交給各個值班理事；也不要把只是代主持當成理事長換人。']]:[]),
  ['真正出缺才辦補選或一人代理','依人民團體選舉罷免辦法第17條，原則上出缺日起一個月內補選。所遺任期不足六個月，得在一個月內依章程或由常務理事互推一人代理，沒設常務理事才由理事互推一人。剛好六個月不算不足；先核對出缺何時生效。'],
  ['可以先查的資料','拿現行章程、原選任紀錄、請假或准辭紀錄，確認要代召集、主持活動或對外簽署哪一件。正式立案名冊異動依第54條報核備；不要先用未確認的理事長名義行文。']
 ];
 return {direct:true,guarded:true,category:'協會｜理事長、代理與活動主持',title,summary,steps,refs:[p(17),e(17),e(27),g(13),p(54)],questionState:{focus:'cross-chair-rotation-authority'},actions:[phone]};
}
// Resolve the stated status before asking for eligibility again or using the
// generic “yes, if a member” answer for a known nonmember.
function plainAssociationProxyIdentity(t){
 if(!/一般協會|普通協會|一般社會團體/.test(t)||!/會員(?:代表)?大會/.test(t))return null;
 if(/公會|商業會|工會|合作社|法院法人|監事會|理事會|選舉罷免|候選人|改期|原通知|議程變更|欠費|停權|退會|跨會|補選|改選|選舉|職業團體/.test(t))return null;
 if(!/委託書|書面委託|(?:簽|寫)的紙/.test(t)||!/可以|可否|能否|能不能|能不|可不|嗎|代投|投票|表決/.test(t))return null;
 const unsure=/不確定|不知道|未確認|是否是會員|不清楚|可能是會員|(?:我|本人|委託人)(?:才)?(?:不是|並非|還不是|沒有入會|還沒入會)|不是非會員|並非非會員/.test(t);
 if(unsure)return null;
 const non=/(?:非|不是|並非|還不是)(?:同一(?:個)?協會|本會|本協會|這個協會|該協會)?(?:的)?(?:正式)?會員|(?:沒|未)(?:有)?入會|(?:還沒|沒|未)(?:有)?加入(?:這個|本會|這間|這一家|同一個)?(?:一般|普通)?協會/.test(t);
 const yes=!non&&/(?:同一|本|這個)(?:個)?協會[^,。;!?]{0,12}(?:合格|具有資格|正式)(?:的)?會員|(?:同一|本)協會(?:有表決權|合法|具資格)的?會員/.test(t);
 if(!non&&(!yes||!/(?:只|僅)(?:收|受|接受|拿|有)[^,。;!?]{0,10}(?:一|1)(?:份|張)(?:書面)?委託/.test(t)||/[二兩2](?:張|份)|撤回|重複/.test(t)))return null;
 return {direct:true,guarded:true,category:'一般協會｜大會書面委託',title:'先看受託人是不是同一協會的合格會員',
  summary:non?'不可以。你說的受託人不是這個協會的會員，即使有你簽的書面委託書，也不能代理你在會員大會投票或表決。':'可以。依你所述，受託者是同一協會的合格會員、只受這一份有效書面委託，可依會議程序代理你投票。',
  steps:[['門檻是同一團體的合格會員','不能親自出席的會員可書面委託同一團體的合格會員，會員代表大會則核相應會員代表資格；每位受託人最多代理一人。'+(non?'若需要代理，改請符合資格且沒受別人委託的本會會員。':'開會時交由會務核對資格、委託書及出席紀錄。')]],
  refs:[p(42)],questionState:{focus:'association-member-proxy-identity'},actions:[phone]};
}
function associationOneProxyTally(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>175)return null;
 const identity=plainAssociationProxyIdentity(raw);if(identity)return identity;
 const t=raw.replace(/(?:也)?(?:不是|並非)(?:要問|在問)?(?:理監事會議|理監事會|理事會|監事會|商業同業公會|商業公會|縣商業會|商業會|公會)(?=[，,。；;：:]|也不是|$)/g,'');
 if(!/協會|社會團體|社團法人/.test(t)||!/(?:會員(?:[(（]?代表[)）]?)?大會|協會(?:要)?(?:召)?開大會)/.test(t))return null;
 if(/理事會|監事會|理監事會|公會|商業會|工會|合作社|農會|漁會|授權書|委託貸款|財團法人|會議紀錄|通知期限|罷免|章程|贊助會員|雙重會籍|哪(?:一)?(?:張|份)先|優先/.test(t))return null;
 const two=/(?:[2二兩]|三|[3-9])(?:張|份)(?:書面)?(?:的)?委託|(?:[2二兩]|三|[3-9])(?:張|份).{0,12}(?:都|一起|能否|可否|可不可以).{0,6}(?:收|計|算)|(?:代|代理)[2二兩](?:位|個|名|人)/.test(t);
 const one=/同一(?:個|位|名|人)|一人|一位受託|都託我|都委託我|都(?:書面)?託同一/.test(t);
 if(!two||!one)return null;
 return {direct:true,guarded:true,category:'一般協會｜會員（代表）大會的書面委託',title:'同一人不能同時代兩位',summary:'不能把兩份都算進去。同一位會員或會員代表最多只能代理一位。',steps:[
  ['先確認有合格的書面委託','不能親自出席者，應書面委託同一協會有相應資格的其他會員或會員代表。已收到兩份時，先由會務人員在簽到時核對委託人、受託人及書面文件，最多只計一份有效代理，不要兩份都計入出席或投票。']
 ],refs:[p(42)],questionState:{focus:'association-single-proxy-tally'},actions:[phone]};
}
function route(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 let vr0=null;
 try{const vr=typeof root.verifiedRoundAnswer==='function'?root.verifiedRoundAnswer(raw,{}):null;vr0=vr;if(vr&&vr.questionState&&vr.questionState.focus==='cross-1202r51')return null;}catch(e){} /* 交叉巡檢第51輪：理事長出缺副理事長代理、監事配偶當會計、大會臨時動議改選理事長，讓給已核對的直接答案 */
 const selector=/[;；]理事長流程確認:(term|vacancy)$/.exec(raw);
 const t=raw.replace(/[;；]理事長流程確認:(?:term|vacancy)$/,'').replace(/(?:^|[，,。;；])(?:前面說錯|我剛說錯|更正)?[，,]?(?:不是|並非)(?:在問|要問)?(?:一般|普通)?(?:協會|合作社|社會團體)(?=$|[，,。;；])/g,'');
 /* 理解u49：已有核對過的具體直接答案（例：理事長換人要報什麼、要不要換印章、想換掉＝罷免、過世補選），就讓給它；只有單純問「理事長任期到了／要換人怎麼選」才由本模組先分屆期或出缺 */
 if(!selector&&!vr0){try{const nq=typeof root.normalizeQuestion==='function'?root.normalizeQuestion(raw):'';if(nq&&nq!==raw)vr0=root.verifiedRoundAnswer(nq,{});}catch(e){}}
 if(!selector&&vr0&&vr0.title&&!/^(?:我們|本會)?(?:的)?(?:協會)?(?:的)?理事長(?:任期)?(?:到了|滿了|快到了|快滿了|屆滿了?)?[，,]?(?:要換人了?|要改選了?)?[，,]?(?:要|該)?(?:怎麼|如何)(?:改選|選|辦|換|處理|做|進行)(?:呢|嗎)?[？?]?$/.test(t))return null;
 if(!t||t.length>285||/信用合作社|信合社|商業同業公會|工業會|公會|工會|農會|漁會|公司|校友基金會|財團法人|銀行|印鑑|契約|帳戶|罷免|網路投票|通訊選舉|生病|請假|解散/.test(t))return null;
 if(/不交|不移交|沒交接|沒有交接|不肯交|拒交|拒絕移交|扣著|扣住|不還|存摺/.test(t))return null; // 交叉r46：舊理事長不交存摺是移交問題，交給移交答案
 if(/會址|會所|辦公室地址/.test(t))return null;
 if(/沒有?人.{0,4}(?:要|想|願意|肯)?.{0,3}(?:當|接|做|選)/.test(t)&&!/大會/.test(t))return null; // 2026-12-23：「改選沒有人要出來選理事長」問的是沒人願意當，交給專門的答案
 if(/總幹事|秘書長|工作人員|會務人員|員工|職員|幹事|會計|出納/.test(t)&&!/選舉|投票|參選|候選/.test(t))return null; // 巡檢r311：理事長換人時總幹事要不要跟著換、要不要重新聘，是工作人員題，交給 round-fixes patrol311／patrolR228
 if(/電子投票|電子選票|電子選舉|線上投票|網路投票|選務|監票|唱票|計票|投票所|投開票/.test(t))return null; // 理解u48：「理事長說今年改選要用電子投票」「改選時理事長可以當選務主任嗎」問的是投票方式、選務分工，不是理事長換人流程
 if(/(?:補報|還沒報|沒報|未報|晚報|才報|才要報|報縣府|報備|備查|核備)/.test(t)&&/(?:罰|處分|會怎樣|會怎麼樣|後果|期限|多久)/.test(t))return null; // 理解u49：改選後還沒報、補報會不會被罰，是報備期限題，交給「改選後30日內報縣府」
 if(/證書|證明書/.test(t))return null; // 理解u45：「改選完要報縣府嗎？理事長證書怎麼申請」是當選證明書與報備，不是理事長換人流程
 if(/LINE|line|Line|群組|臉書|粉專|粉絲專頁|社群/.test(t)&&/管理員|管理者|管理權|版主|群主/.test(t))return null; // 待處理佇列1202 #258：LINE群組管理員不是改選流程題，交給 round-fixes queue1202
 if(/(?:沒|不|未|還沒|遲遲沒|一直沒|都不|都沒)(?:有)?(?:辦|去|要)?改選|逾期(?:未|沒)?改選|繼續(?:蓋章|發文|做|當|執行|用印|簽)/.test(t))return null; // 理解u44：任期到了卻沒改選，是逾期未改選題，交給既有答案
 if(/抽籤|抽鬮|擲筊|跋桮|猜拳|輪流當|輪值|輪著當/.test(t))return null; // 理解u44：用抽籤或輪流決定理事長，不是改選流程題 // r305：理事長換人會址要不要改，交給會址答案
 const renew=/理事長.{0,12}(?:改選|換人|重選|重新選)|(?:改選|換人|重選|重新選|誰選|誰投票選).{0,10}(?:理事長|理事會主席)|理事長.{0,10}(?:要換|換掉|任期快滿)/.test(t);
 const noConvene=/(?:不|沒|未|拒絕|遲未|不肯|一直不|都沒有)(?:肯|願|想|去|召集|召開|辦|開){0,4}(?:召開會議|會員(?:代表)?大會|社員大會|會員會議)|(?:會員(?:代表)?大會|社員大會).{0,12}(?:不|沒|未|拒絕|不肯)(?:召集|召開|開會|開)|(?:不|拒絕)(?:依法)?召開.{0,3}(?:大會|會議)/.test(t);
 const association=/協會|社會團體|人民團體/.test(t), coop=/合作社|社員大會/.test(t);
 if(coop){
  if(association||!noConvene||!/(?:主席|理事會)/.test(t)||!/(?:改選|重選|怎麼選|誰.{0,4}選|自行|自己辦|自己召集)/.test(t))return null;
  return {direct:true,guarded:true,category:'普通合作社｜開社員大會與選主席',title:'請求開社員大會和改選理事會主席，要分開辦',summary:'理事會不開社員大會，社員不能直接自行宣布開會。理事會主席則由理事互選，不由社員大會直接選主席。',steps:[
   ['社員可以書面請求','全體社員四分之一以上，書面寫明提議事項與理由交理事會。自提出後 10 日內理事會沒發召集通知，社員得先呈報主管機關，再依規定自行召集；不是請求後 10 日內就得開完。監事執行監查職務認為必要時，也有獨立召集權。'],
   ['分開看誰選理事和主席','由社員大會選任理事；理事會主席由理事互選。自行召集仍須依法提前七日以書面通知社員。']
  ],refs:[c(32),c(39),c(46),c(47),c(53)],actions:[phone],questionState:{focus:'compound'}};
 }
 if(!/理事長/.test(t)||(!renew&&!noConvene&&!selector))return null;
 if(/理事會|監事會/.test(t)&&!/會員(?:代表)?大會|會員會議/.test(t)&&!renew)return null;
 if(/(?:不是|並非)(?:要|問)?(?:換屆|改選)/.test(t)&&!selector)return null;
 if(!association&&!selector&&t.length>105)return null;
 const term=selector?.[1]==='term'||/(?:任期|這屆|本屆).{0,7}(?:屆滿|到期|快滿|快到|將滿|要滿|結束|到了|滿了|已滿)|屆期改選|換屆/.test(t);
 const vacancy=selector?.[1]==='vacancy'||/(?:任期中|還沒滿|出缺|准辭|辭了|辭職|請辭)/.test(t);
 if(term&&vacancy)return null;
 const introductory=association?'':'如果你問的是一般協會，';
 const unregistered=/(?:沒(?:有)?|還沒|未完成|未辦|尚未|不曾).{0,7}(?:法院)?法人登記|只有.{0,8}立案|僅(?:辦|有)?立案|不是社團法人/.test(t);
 const incorporated=!unregistered&&/(?:已(?:經)?(?:辦|完成|有|經)?|完成|辦過|有辦).{0,7}(?:法院)?法人登記|社團法人/.test(t);
 const memberSteps=incorporated?[legalRefused]:unregistered?[refused]:[refused,legalRefused];
 const memberRefs=incorporated?[civilMeeting,ministryMeeting]:unregistered?[p(25),p(32),g(15)]:[p(25),p(32),g(15),civilMeeting,ministryMeeting];
 let next=incorporated?'已有法院法人登記：十分之一以上會員可以先寫清楚要開會的目的與理由，再向理事提出；對方收到後一個月內仍不召集，原請求人可向法院聲請許可。':unregistered?'僅立案、還沒辦法院法人登記：會員可達五分之一書面連署，先寄給理事長並留回執，仍不能依法開會時再找主管機關。':'會員可以先查團體有沒有法院法人登記，再著手準備書面請求。僅立案的協會是五分之一門檻；已辦法院法人登記的社團是十分之一，逾期走的程序也不同。';

 const roll=Number(t.match(/(\d+)(?:個|位|名|人)?(?:有效)?(?:會員|社員)(?!有資格提出)/)?.[1]??0);
 const supporters=Number(t.match(/(\d+)(?:人|位|名|個)(?:會員)?(?:已|都|想|要|願意|準備|能|可以)?(?:共同)?(?:提出|請求|連署|簽|要求|申請)/)?.[1]??0);
 if((incorporated||unregistered)&&roll>0&&supporters>0&&supporters<=roll&&!/約|大概|少說|估計/.test(t)){
  const need=Math.ceil(roll/(incorporated?10:5));
  next='如果這 '+supporters+' 位都是有效會員、名冊共 '+roll+' 位，這項書面請求至少需要 '+need+' 位；你提供的人數'+(supporters>=need?'已達門檻。':'尚未達門檻。')+next;
 }
 if(noConvene&&!renew&&!selector){
  return {direct:true,guarded:true,category:'協會｜理事長未召開會員大會',title:'理事長一直不開會員大會，可以先依法請求召開',summary:next,steps:memberSteps,refs:memberRefs,actions:[phone],questionState:{focus:'compound'}};
 }
 if(noConvene&&term){
  return {direct:true,guarded:true,category:'協會｜不開會員大會與屆期改選',title:'先處理大會召集，再依程序改選理監事與理事長',summary:next+' 大會選理監事，理事長原則上由理事互選。',steps:[...memberSteps,dated],refs:[p(17),...memberRefs,e(21)],actions:[phone],questionState:{focus:'compound'}};
 }
 if(term||vacancy){
  return {direct:true,guarded:true,category:'協會｜理事長改選',title:term?'任期屆滿：大會先選理監事，再由理事互選理事長':'只遇理事長出缺，不等於整屆改選',summary:introductory+(term?'先依任期屆滿的改選程序召開會員（代表）大會，再由理事依規定選出理事長。':'要先確認理事長已出缺，再依程序處理剩餘任期，不用為了換理事長直接重選整屆。'),steps:[term?dated:absent,...(noConvene?memberSteps:[])],refs:term?[p(17),p(25),e(21)]:[p(17),e(17),e(27)],actions:[phone],questionState:{focus:'compound'}};
 }
 return {direct:true,guarded:true,category:'協會｜先分屆期改選或任期中出缺',title:'理事長要換人，先分任期是不是到期',summary:introductory+'任期到了，通常先由會員大會選理監事，再由理事選理事長；若是任期中出缺，先確認出缺，只辦需要的補選或代理。',steps:noConvene?memberSteps:[],choiceHeading:'你們遇到哪一種？',choices:[{label:'任期快滿，要整屆改選',question:t+'；理事長流程確認:term'},{label:'任期還沒滿，理事長已出缺',question:t+'；理事長流程確認:vacancy'}],refs:[p(17),e(17),e(21),...(noConvene?memberRefs:[])],actions:[phone],questionState:{focus:'compound'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,rotatingChair,conflictingMeetings,electionMonitorPay,commercialDuesEnforcement,oralCommercialArrears,commercialMemberClosure,commercialBoardResignationVote,commercialDisputedMembership,commercialRepresentativeAge,commercialRepresentativeJudgment,commercialRepresentativeGuardianship,commercialOwnBusinessStop,commercialGuildFormation,commercialReassignmentNotice,commercialOfficerRecall,commercialChangedTrade,commercialRepresentativeBankruptcy,commercialAdmissionNotice,commercialTermCaps,commercialResidenceCaps,commercialAnnualRoster,associationDirectorResignationDenominator,commercialFederationCommonAction,commercialFirstBoardClocks,commercialAssemblyNoticeDelivery,commercialAssemblyNoticePlain,commercialProxyMeetingDelivery,associationOneProxyTally,commercialProxyHeadcount,commercialAssemblyAndCountyRepresentative};return;}
root.verifiedAssociationDirectorResignationDenominator=associationDirectorResignationDenominator;
root.verifiedCommercialFederationCommonAction=commercialFederationCommonAction;
root.verifiedCommercialFirstBoardClocks=commercialFirstBoardClocks;
root.verifiedCommercialAssemblyNoticeDelivery=commercialAssemblyNoticeDelivery;
root.verifiedCommercialAssemblyNoticePlain=commercialAssemblyNoticePlain;
root.verifiedCommercialProxyMeetingDelivery=commercialProxyMeetingDelivery;
root.verifiedCommercialProxyHeadcount=commercialProxyHeadcount;
root.verifiedCommercialAssemblyAndCountyRepresentative=commercialAssemblyAndCountyRepresentative;
root.verifiedAssociationOneProxyTally=associationOneProxyTally;
root.verifiedCommercialAnnualRoster=commercialAnnualRoster;
root.verifiedCommercialResidenceCaps=commercialResidenceCaps;
root.verifiedCommercialTermCaps=commercialTermCaps;
root.verifiedCommercialAdmissionNotice=commercialAdmissionNotice;
root.verifiedCommercialRepresentativeBankruptcy=commercialRepresentativeBankruptcy;
root.verifiedCommercialChangedTrade=commercialChangedTrade;
root.verifiedCommercialOfficerRecall=commercialOfficerRecall;
root.verifiedCommercialReassignmentNotice=commercialReassignmentNotice;
root.verifiedCommercialGuildFormation=commercialGuildFormation;
root.verifiedCommercialOwnBusinessStop=commercialOwnBusinessStop;
root.verifiedCommercialRepresentativeGuardianship=commercialRepresentativeGuardianship;
root.verifiedCommercialRepresentativeJudgment=commercialRepresentativeJudgment;
root.verifiedCommercialRepresentativeAge=commercialRepresentativeAge;
root.verifiedCommercialBoardResignationVote=commercialBoardResignationVote;
root.verifiedCommercialDisputedMembership=commercialDisputedMembership;
root.verifiedCommercialMemberClosure=commercialMemberClosure;
root.verifiedExplicitCommercialArrears=input=>{const exact=oralCommercialArrears(input);if(exact)return exact;const t=String(input??'').normalize('NFKC').replace(/\s/g,'');if(!/商業(?:同業)?公會/.test(t)||/商業會|商業總會|兩場|兩邊|甲|乙|另外|同時還|不是商業(?:同業)?公會|借(?:場|會館|教室)|賣|出售|法人登記|罷免|修章/.test(t)||!/出席|投票|表決|委託|受託|算人頭|分母|名冊/.test(t))return null;return commercialDuesEnforcement(t,true);};
root.verifiedChairPlainLanguage=input=>commercialDuesEnforcement(input)||electionMonitorPay(input)||conflictingMeetings(input)||rotatingChair(String(input??''))||route(input);
})(typeof window!=='undefined'?window:globalThis);

