(function(root){
'use strict';
const ref=(title,p)=>({title,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode='+p});
const commerce=ref('商業團體法第3、6、16、28、29、31條','D0050100');
const commerceRules=ref('商業團體法施行細則第13、14、23、25條','D0050101');
const industry=ref('工業團體法第3、5、28、29、31條','D0050103');
const industryRules=ref('工業團體法施行細則第14、16、26、30條','D0050104');
const common=ref('人民團體會務輔導辦法第10、12條','D0020094');
const people=ref('人民團體法第1、3、26、54條','D0050091');
const nurse=ref('護理人員法第48、51、53條','L0020166');
const doctor=ref('醫師法第34、38、39條','L0020001');
const commerceType=/商業(?:同業)?公會/;
const industryType=/工業(?:同業)?公會/;
const professional=/自由職業(?:公會|團體)|護理(?:師|人員)公會|醫師公會|社工師公會|社會工作師公會|物理治療師公會|藥師公會|會計師公會|律師公會|建築師公會|地政士公會/;
const guild=/公會|職業團體/;
const record=/紀錄|記錄|會議錄|會後.{0,12}(?:報|寄|送|分發)|開完.{0,12}(?:報|寄|送|分發)|幾份.{0,8}(?:報|寄|送)/;
const agenda=/通知|送達|議程|派員|列席|監選|指導|臨時(?:會員)?大會/;
const roster=/名冊|會籍|(?:(?:改派|續派)|會員代表.{0,4}(?:變更|更換))|(?:換|改)代表/;
const norm=s=>String(s??'').normalize('NFKC').replace(/\s/g,'');
const label={c:'商業同業公會',i:'工業同業公會',p:'自由職業公會（如醫師或護理師）'};
function parse(q,prior){
 const full=norm(q);if(!full||full.length>560)return null;
 const fresh=/^新題[：:]?/.test(full);
 const raw=full.replace(/^新題[：:]?/,'');
 const t=raw.replace(/(?:不是|並非|非屬|不是指|不問|不談)(?:一般|縣級|原來的)?(?:商業(?:同業)?公會|工業(?:同業)?公會|自由職業公會|社會團體|協會|合作社)/g,'');
 if(/工會|合作社|基金會|管委會|家長會|醫療紀錄|工作人員離職|報警|財產處分|清算人|公聽會/.test(t))return null;
 const c=commerceType.test(t), i=industryType.test(t), p=professional.test(t);
 const clarified=raw.match(/^確認公會類型:(商業同業公會|工業同業公會|自由職業公會)$/);
 const named=/護理(?:師|人員)公會/.test(t)?'nurse':/醫師公會/.test(t)?'doctor':(p&&t.match(professional)?.[0])||null;
 const unknown=/不(?:確定|知道).{0,10}(?:公會|職業)|只有(?:說)?(?:我們是|知道是)?公會|只知道是公會/.test(raw);
 const follow=!!prior&&!fresh&&!unknown&&(clarified||/^(?:更正|補充|確認|其實|不是|剛才|剛剛|現在只問|那|改成)/.test(raw)&&(c||i||p||record.test(t)));
 if(!follow&&!(guild.test(t)&&record.test(t)&&(/會議|大會|理事會|監事會|理監事|會後|開完|幾天|多少天/.test(t)||/紀錄要報|紀錄要送|記錄要報/.test(t))))return null;
 const prev=follow?prior:{};
 const orgs=[...(p?['p']:[]),...(c?['c']:[]),...(i?['i']:[])];
 if(!orgs.length)orgs.push(...(prev.orgs||[]));
 const onlyRecords=/只(?:想|要|是)?問.{0,20}(?:紀錄|記錄)|只(?:想|要|是)?問.{0,16}(?:理事會|監事會)|只問.{0,10}會後/.test(t);
 const negCharter=/沒(?:有)?(?:要|辦|改過)?改章程|沒(?:有)?修章|不是修章/.test(t);
 const charter=/修章|章程.{0,4}(?:變更|修改)|改(?:了|過)?章程/.test(t)&&!negCharter;
 const newType=orgs.length&&prev.orgs?.length&&orgs.join('')!==prev.orgs.join('');
 const keep=(re,k)=>!!(re.test(t)||!newType&&prev[k]);
 return {orgs,named:named||(!newType?prev.named:null),roster:!onlyRecords&&keep(roster,'roster'),agenda:!onlyRecords&&keep(agenda,'agenda'),
  charter:!onlyRecords&&!negCharter&&(charter||!newType&&!!prev.charter), election:!onlyRecords&&!/沒(?:有)?改選|無選舉|不改選/.test(t)&&keep(/改選|改遴|選理監事|監選|選舉/, 'election'),
  local:keep(/屏東|本縣|縣內|縣級|縣政府|縣府/,'local'), assembly:keep(/大會/,'assembly'),
  board:keep(/理事會|監事會|理監事會|理、監事會|理監事各/,'board'),record:keep(record,'record')};
}
function route(q,prev){
 const s=parse(q,prev);if(!s)return null;
 const refs=[],steps=[];
 const add=(title,body)=>steps.push([title,body]);
 const out=(title,summary,opts)=>({direct:true,category:'公會會議｜通知、名冊與會後紀錄',title,summary,steps,refs,guildRecordsContext:s,questionState:{focus:opts?'clarify':'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(opts?{choiceHeading:'您是哪一類公會？',choices:opts}: {})});
 if(!s.orgs.length){
  return out('先確認公會種類，再算會議紀錄期限','商業、工業和自由職業公會的規則不同。您已提到的會議種類會保留，不必重說；先對照立案證書上的全名，再選一類。',Object.entries(label).map(([k,v])=>({label:v,question:'確認公會類型:'+({c:'商業同業公會',i:'工業同業公會',p:'自由職業公會'})[k]})));
 }
 const clause=(k)=>{
  const com=k==='c';
  const name=label[k];
  refs.push(com?commerce:industry,com?commerceRules:industryRules);
  const site=com?'縣級商業同業公會的團體主管機關是縣政府，直轄市屬市政府，全國屬內政部。目的事業主管機關另依行業與組織層級核對；在屏東活動不代表兩份都送縣府。':'依工業團體法第5條，直轄市工業同業公會由該市政府主管，省、特定地區、全國工業同業公會由內政部主管；縣（市）工業會屬縣（市）政府，和工業同業公會不是同一種組織。目的事業主管機關另依行業與組織層級核對。';
  if(s.agenda)add(name+'｜會前通知、議程和派員', (s.assembly||!s.board?'會員大會原則在開會十五日前通知；因緊急事故召開臨時會員大會，通知實際送達且能適時到會時，才適用例外。不用提前十五日不等於不用通知，也不延後會後紀錄期限。':'這裡問的是理事會或監事會，不直接套用會員大會的十五日前通知。')+(com?' 會員大會通知及報請派員時，載明會議種類、時間、地點並附議程。一般會員大會得報請團體主管機關派員列席；議程涉及目的事業時也得報請目的事業主管機關派員。理事會、監事會必要時得準用。':' 依施行細則第26、30條，會員大會、理事會或監事會，應分別報請團體主管機關及目的事業主管機關派員指導或監選，發通知、報請派員時附議程；沒有選舉不等於可省掉報請指導。')+(s.election?' 有改選時把選舉議程、名冊及通知送達證明留存，另確認選務及當選異動文件；不能以是否實際有人列席推斷選舉效力。':''));
  if(s.roster)add(name+'｜會前名冊與會員代表改派',com?'每年大會一個月前辦會籍總清查並書面通知會員；會員應於大會二十日前書面聲明是否改派，逾期不聲明視為續派。大會十五日前將會員及會員代表名冊報主管機關備查。平時改派仍按適用程序辦理，即使不改選，年度清查也不要省略。':'年度大會一個月前辦會籍清查、書面通知會員；會員於大會二十日前書面聲明是否續派或改派，未聲明視為放棄續派或改派的權利。大會十五日前把會員及會員代表名冊報主管機關核備；平時改派也應書面告知公會。');
  add(name+'｜會後分送全體各會員並報兩種主管機關','會員（代表）大會、理事會、監事會，即使同一天開，也要各自製作紀錄。分別在各會議後'+(com?'十五日內（15 日）':'七日內（7 日）')+'分送各會員，不只寄當天出席的代表；並報團體主管機關及目的事業主管機關'+(com?'備查':'')+'。'+site+(com?' 其他會議的決議若影響會員權益，另通知相關會員。':' 依法須核辦或核備的決議，要另案辦理並於下次會議報告進度或結果。'));
  if(s.charter)add(name+'｜送紀錄不等於完成修章','修章需依'+(com?'商業':'工業')+'團體法第29條，由三分之二以上會員代表出席、出席代表三分之二以上同意。把修章決議、對照表及修正全文備妥，另向主管機關確認適用報件期限、程序和表件；不要把一般紀錄寄出當成修章已經備查或核可。');
 };
 if(s.orgs.includes('c'))clause('c');
 if(s.orgs.includes('i'))clause('i');
 if(s.orgs.includes('p')){
  refs.push(people,common);
  const n=s.named==='nurse',d=s.named==='doctor';
  if(n)refs.push(nurse);if(d)refs.push(doctor);
  add(n?'護理人員公會先看護理人員法及章程':d?'醫師公會先看醫師法及章程':'自由職業公會先確認專業別與特別法','不適用工業同業公會的會後七日或商業同業公會的會後十五日規定。'+(n?'依護理人員法第48、51、53條，會務由人民團體主管機關主管、專業另受衛生主管機關指導監督；章程應載各類會議規定。':d?'醫師公會有醫師法和章程要求，會務窗口與衛生目的事業窗口分開。':'不同專業有各自的法律；請補充是哪一種公會及立案層級，才確認例外或指定收件機關。')+'沒有其他優先特別規定時，依人民團體會務輔導辦法第12條，會員（代表）大會紀錄閉會後三十日內報主管機關備查；理事會、監事會及理監事聯席會議紀錄留存供會員查閱，依法需核辦或備查的決議另報，不等於一律寄全體會員。');
 }
 const multi=s.orgs.length>1;
 const type=s.orgs[0];
 const title=multi?'先分公會類型，再各自辦理紀錄':type==='c'?'商業同業公會：會後十五日內送紀錄':type==='i'?'工業同業公會：會後七日內送紀錄':'自由職業公會的紀錄先看專業別，不套工商公會期限';
 const summary=multi?(s.orgs.filter(k=>k!=='p').map(k=>k==='c'?'商業同業公會是會後十五日':'工業同業公會是會後七日').join('；')+(s.orgs.includes('p')?'；自由職業公會要看其行業法及章程':'')+'。不把會前通知、名冊和會後紀錄當成同一件事。'):type==='p'?'先辨明是會員大會或理事會、監事會，並核對專業法。工業同業公會的七日不能套用。':'這裡的期限從每一場會議結束後算。紀錄要分送各會員，也要報團體主管機關與目的事業主管機關；不是只寄出席者，也不是只報縣府。';
 return out(title,summary);
}
// Prefer explicit, corrected guild type only for meeting-record delivery, not all mixed questions.
const explicitGuildName='(?:商業(?:同業)?公會|工業(?:同業)?公會|縣市工業會|職業公會|自由職業公會|一般協會|社會團體|(?:信用)?合作社)';
const guildDenial=new RegExp('(?:不是指|不是|並非|不屬於|非屬|不談|不問)(?:一般|縣級)?'+explicitGuildName+'(?:(?:或是|或者|或|以及|及|也不是|和|、)'+explicitGuildName+')*|(?:和|跟|與)'+explicitGuildName+'(?:無關|沒有關係|沒關係)','g');
function correctedRecords(q){
 const raw=norm(q);
 if(!raw||raw.length>420||/選舉有效|罷免|除名|解散|清算|選票|財產處分|倒地|火災|急救|叫救護車|投票|出席門檻|修章|章程異動/.test(raw))return null;
 const t=raw.replace(guildDenial,'');
 if(raw===t||/職業公會|職業團體|工會|合作社|基金會|公寓大廈|管委會|社會團體|協會|縣市工業會|理監事聯席|理監事聯合會/.test(t))return null;
 const i=/工業同業公會/.test(t), c=/商業同業公會/.test(t);
 if(i===c||i&&/商業公會/.test(t)||c&&/工業公會/.test(t))return null;
 if(!/會員(?:代表)?大會|理事會|監事會|理、監事會/.test(t))return null;
 const sends=/分送|寄(?:全體|所有)?會員|(?:散會|閉會|會後|開完).{0,13}(?:幾天|幾日|七日|十五日|起算|要報|要寄|要送)|(?:紀錄|記錄).{0,18}(?:報|送|寄|分發|起算)|未出席.{0,5}寄|向(?:兩個|兩類)?主管機關報/.test(t);
 if(!sends||/^(?:比較|想比較)|比較兩種|兩種各自|各子團體|其他公會的呢/.test(t))return null;
 const a=route(t+'；會議紀錄分送與報送');
 if(!a||a.guildRecordsContext?.orgs?.[0]!== (i?'i':'c')||a.guildRecordsContext.orgs.length!==1)return null;
 a.steps.push(['兩場就分開算，不看主席簽核日','即使同一天開，理事會和監事會的會議紀錄仍分開製作，依各場實際會後起算'+(i?'七日':'十五日')+'；不是從主席簽核或整理完成才起算。分送是給各會員，不限已出席者；兩種主管機關都要報，先依立案層級和行業確認是哪個機關。']);
 a.questionState={focus:'cross-guild-record-scope-correction'};
 return a;
}
const chooseLaw=(title,pcode,flno)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+pcode+'&flno='+flno});
// A known closed assembly with an explicitly uncertain association/guild
// identity needs a conditional answer, not a guessed 15-day clock.
const assemblyScopeLabel={association:'一般協會／社會團體',commerce:'商業同業公會'};
const assemblyScopeText={association:'一般協會的會員（代表）大會紀錄，在實際閉會後30日內報主管機關備查。',commerce:'商業同業公會的會員（代表）大會紀錄，於實際會後15日內分送各會員，並報團體主管機關和目的事業主管機關備查。'};
const assemblyScopeAsk=k=>'確認是'+(k==='association'?'一般協會':'商業同業公會')+'：這場會員大會已閉會，只問紀錄報送期限。';
function uncertainClosedAssembly(q,prior){
 const t=norm(q);
 if(!t||t.length>300||/工業|職業公會|合作社|工會|商業會|選舉|罷免|財產處分|修章|票數|表決|名冊|縣府持有/.test(t))return null;
 const association=/(?:一般|普通)協會|(?:一般)?社會團體|協會/;
 const com=/商業(?:同業)?公會/;
 const clarify=/(?:不知道|不確定|尚未確認|還沒確認|未確認|不清楚|分不清)/;
 const certain=/^(?:更正|補充|我查到|已確認|確認是|確定是)/;
 const strip=t.replace(/(?:不是|並非)(?:商業(?:同業)?公會|(?:一般|普通)?協會|(?:一般)?社會團體)(?=[,、。;!?]|$)/g,'');
 const knownClosed=/(?:已(?:經|確實)?|確實已|今天已|昨天已)(?:正式)?(?:散會|閉會|開完|散場)|(?:大會|會議).{0,8}(?:散場|閉會|散會)了/;
 const denyClosed=/(?:還沒|尚未|沒有|沒|未確定)(?:真的|正式)?(?:開完|閉會|散會|散場)|只是休會|尚在休會|中場休息/;
 const memo=prior?.scopePending==='assembly-commerce-or-association';
 const asks=/(?:紀錄|記錄|會議錄)/.test(t)&&/(?:報|送|寄|幾日|幾天|多久|期限)/.test(t);
 const id=association.test(strip)===com.test(strip)?null:association.test(strip)?'association':'commerce';
 const sources=[chooseLaw('人民團體會務輔導辦法第12條：閉會後三十日','D0020094',12),chooseLaw('商業團體法施行細則第25條：會後十五日及分送','D0050101',25)];
 const base={direct:true,guarded:true,category:'會議紀錄｜確認團體與報送期限',actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-guild-record-organization-selector'}};
 const confirmedChoice=Object.keys(assemblyScopeLabel).find(k=>t===norm(assemblyScopeLabel[k])||t===norm(assemblyScopeAsk(k)));
 if(memo&&id&&!clarify.test(t)&&(confirmedChoice||certain.test(t))&&!denyClosed.test(t)&&!/另問|另外|換題|理事會|監事會/.test(t)){
   return {...base,title:'依已確認的立案類型辦理',summary:assemblyScopeText[id],refs:[sources[id==='association'?0:1]],steps:[['保留同一場已閉會的大會','從實際閉會起算，不是從寫好紀錄或主席簽字才算。如另有決議須個別報核，另按適用法令辦理。']]};
 }
 if(!clarify.test(t)||!association.test(t)||!com.test(t)||!/(?:還是|或是|或|可能)/.test(t)||!/大會/.test(t)||!knownClosed.test(t)||denyClosed.test(t)||!asks||/比較|各自的規則|兩場|大會和理事會|大會跟理事會|大會及理事會/.test(t))return null;
 return {...base,title:'兩種團體期限不同，先看立案證書',summary:'這場會員（代表）大會已閉會。'+assemblyScopeText.association+assemblyScopeText.commerce,steps:[['只需確認團體類型','看立案證書上的正式類型，再選一個。你已說大會閉會，不用重說。']],choiceHeading:'立案證書寫的是哪一類？',choices:Object.keys(assemblyScopeLabel).map(k=>({label:assemblyScopeLabel[k],question:assemblyScopeAsk(k)})),refs:sources,guildRecordsContext:{scopePending:'assembly-commerce-or-association'}};
}
function uncertainRecordScope(q,prior){
 const assembly=uncertainClosedAssembly(q,prior);if(assembly)return assembly;
 const t=norm(q);if(!t||t.length>340||/急救|救護車|投票|選舉|代理|罷免|修章|解散|財產處分|合作社|商業公會|商業同業公會|職業公會/.test(t))return null;
 const pick=t.match(/^會議紀錄確認團體:(association|industry)$/);
 const follow=/^(?:補充|更正|改一下|查到|確認|是|原來)/.test(t)&&/(?:已確認|確定是|登記是|是|為)(?:一般協會|普通協會|一般社會團體|工業同業公會)/.test(t);
 const clarified=pick?.[1]||(follow&&prior?.scopePending&&!/(?:不確定|不知道|還沒查)/.test(t)?(/工業同業公會/.test(t)&&!/不是工業同業公會/.test(t)?'industry':/一般協會|普通協會|一般社會團體/.test(t)?'association':null):null);
 if(clarified&&prior?.scopePending){
  const label=prior.meetings;
  if(clarified==='industry'){
   const a=route('工業同業公會'+label+'會議紀錄何時分送各會員、報送主管機關？');
   if(!a)return null;
   a.summary='工業同業公會應在各場會議結束後七日內分送各會員，並報團體主管機關和目的事業主管機關；簽章較晚不改起算。';
   a.steps.push(['您已確認問的是'+label,'即使同一天也各自做紀錄，從各自實際會後算七日，不只寄出席的人。若要閱覽，先向團體說明哪一場與哪項決議，不必拿未遮蔽附件。']);
   a.questionState={focus:'cross-guild-record-organization-selector'};
   return a;
  }
  return {direct:true,category:'一般協會｜會議紀錄',title:label+'紀錄留協會供會員查閱，並非一律要報',summary:'向協會預約查閱'+label+'紀錄，不必等縣府回函。理事會、監事會紀錄不一律在七日或三十日內送縣府；應依法報核的決議才另附文件辦理。',steps:[['各場各留紀錄','即使同日召開，仍按各場會議的出缺席和決議留存，現任會員或會員代表可向協會約查。若是會員（會員代表）大會紀錄，才有閉會後三十日內報主管機關備查的規定。'],['拍攝和查閱不是同一件事','可指出會議日期或議案，請協會提供必要範圍，不必把第三人簽名或聯絡資料一併取得。']],refs:[chooseLaw('人民團體會務輔導辦法第12條：留存、查閱與報送','D0020094',12)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-guild-record-organization-selector'},guildRecordsContext:null};
 }
 if(!/(?:不確定|不知道|還沒確認|尚未確認|分不清).{0,15}(?:工業(?:同業)?公會|(?:一般|普通)協會|一般社會團體)/.test(t)||!/工業(?:同業)?公會/.test(t)||!/(?:一般|普通)協會|一般社會團體/.test(t)||!/(?:還是|或是|或)/.test(t))return null;
 if(/比較|兩邊各自|兩種都問|各自的規定|兩類都/.test(t))return null;
 const separateBoards=/理監事.{0,4}(?:分開|各自|各開)/.test(t);
 const chair=separateBoards||/理事會/.test(t), supervisor=separateBoards||/監事會/.test(t);
 if(!(chair||supervisor)||/理監事聯席|會員(?:代表)?大會/.test(t)||!/紀錄|記錄|紀要/.test(t)||!/送|報|起算|幾天|幾日|期限|簽章|查閱/.test(t))return null;
 const meetings=chair&&supervisor?'理事會與監事會':chair?'理事會':'監事會';
 return {direct:true,category:'會議紀錄｜先確認團體類型',title:'先看立案名稱，兩類團體的報送期限不同',summary:'已知道您在問'+meetings+'紀錄，不用重說。先核對立案證書上的正式名稱：一般協會的理事會、監事會紀錄通常留會內，依法應報核的決議另辦；工業同業公會則有各場會後七日的分送及報送規定。',choiceHeading:'請選擇立案證書上的團體類型',choices:[{label:'一般協會／社會團體',question:'會議紀錄確認團體:association'},{label:'工業同業公會',question:'會議紀錄確認團體:industry'}],refs:[chooseLaw('人民團體會務輔導辦法第12條：查閱與報送','D0020094',12),chooseLaw('工業團體法施行細則第30條：會後七日','D0050104',30)],actions:[{label:'聯絡承辦',view:'contact',sub:''}],guildRecordsContext:{scopePending:true,meetings},questionState:{focus:'cross-guild-record-organization-selector'}};
}
function industrialJointRecords(q,prior){
 const t=norm(q);if(!t||t.length>390||/急救|事故通報|家暴|工會|合作社|基金會|縣(?:市)?工業會|選舉罷免|未成年人/.test(t))return null;
 const clean=t.replace(/(?:不是|並非|排除|不問)(?:商業(?:同業)?公會|(?:一般|普通)協會)/g,'');
 if(/商業公會|商業同業公會|職業公會|協會/.test(clean)||/(?:不是|並非|不開|不問|只問的不是)(?:真正的|這次的)?(?:理事監事|理監事)?聯席(?:會議|會)?/.test(clean))return null;
 const industryKnown=/工業同業公會/.test(clean)&&!/(?:不確定|不知道|還沒確認|不曉得).{0,14}工業同業公會|(?:不是|並非)工業同業公會/.test(clean);
 const follow=prior?.orgs?.length===1&&prior.orgs[0]==='i'&&/^(?:更正|改一下|補充|剛才|那|其實)/.test(clean)&&!/換.{0,7}(?:題|案|問題)|另外一個/.test(clean);
 if(!industryKnown&&!follow)return null;
 if(!/理[、及與]?監事.{0,11}聯席|理事監事.{0,9}聯席|只.{0,4}(?:開|是).{0,5}(?:一場|一次)?聯席|(?:一場|一次)聯席/.test(clean)&&!(follow&&prior?.joint&&/聯席.{0,6}(?:紀錄|記錄|報送|分送)/.test(clean)))return null;
 if(!/紀錄|記錄|送件|報送|分送|送會員|七日|七天|起算|期限|主持|主席/.test(clean))return null;
 const s=[
 ['先留一份聯席紀錄，分列理事與監事兩欄','依工業團體法施行細則第32條，共同議事須理事、監事各過半數出席；決議亦須出席理事、出席監事各過半數同意。兩邊人數與票數不能合併，也不能把一次聯席寫成兩場各自召開的會議。'],
 ['七日不要直接套給聯席','施行細則第30條明列會員大會、理事會、監事會的會後七日分送及報送，沒有直接列聯席。先查章程、實際議案及原團體與目的事業主管機關要求；法定須核辦或核備的議案另外備件，不把這條理解成聯席一定免報。'],
 ['召集核定與會議主席是兩件事','先按章程、議事規則核對誰召集、主持、如何代理及簽署。內政部就個別工業法準用的礦業公會案曾說聯席須經理事長核定，不由會務人員自行發通知；這不等於可據此推定每個聯席案的實際主持人。']
 ];
 return {direct:true,category:'工業同業公會｜理監事聯席紀錄',title:'一場理監事聯席，不能直接套用各別會議的七日規定',summary:'先保留這一場聯席的紀錄。理事與監事的出席、同意票都要各自計算；分送、報送及主持請依聯席的實際議案、章程及主管機關要求確認。',steps:s,refs:[chooseLaw('工業團體法施行細則第30條：一般三種會議紀錄','D0050104',30),chooseLaw('工業團體法施行細則第32條：聯席分開核計','D0050104',32),{title:'內政部89內中社字8918705號：會後七日的列舉',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219697'},{title:'內政部73台內社字249995號：礦業公會準用案件',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219739'}],actions:[{label:'聯絡承辦',view:'contact',sub:''}],guildRecordsContext:{orgs:['i'],joint:true},questionState:{focus:'cross-industrial-guild-joint-records'}};
}
const industryQuorumSources=[ref('工業團體法第5、19、20、25、29、31、32條','D0050103'),ref('工業團體法施行細則第26、29、30、32條','D0050104')];
const num='([0-9]{1,3}|[零一二兩三四五六七八九十]{1,3})';
function numeral(x){
 if(!x)return null;
 if(/^\d+$/.test(x))return Number(x);
 const digit=s=>'零一二三四五六七八九'.indexOf(s==='兩'?'二':s);
 if(!x.includes('十'))return x.length===1&&digit(x)>=0?digit(x):null;
 const [a,b]=x.split('十');const aa=a?digit(a):1,bb=b?digit(b):0;return aa>=0&&bb>=0?aa*10+bb:null;
}
function industrialAssemblyAgenda(t,prior,follow){
 const own=/工業(?:同業)?公會|工業會|工業總會/.test(t);
 const blocked=/商業(?:同業)?公會|職業(?:同業)?公會|合作社|協會|工會|農會|漁會/.test(t)||/不是工業|不確定.{0,8}工業/.test(t);
 if(blocked||/委託|代理|雙重代表/.test(t)||!own&&!(follow&&prior?.assembly))return null;
 const kind=industryType.test(t)?'guild':/工業會|工業總會/.test(t)?'federation':prior?.kind||'guild';
 const assembly=/會員(?:代表)?大會|會員代表|全體代表/.test(t);
 if(!assembly&&/理事會|監事會|聯席/.test(t))return null;
 const positive=t.replace(/(?:不是|不問|沒有要|不打算)(?:要)?(?:改章程|修章|買會館|賣會館|加收展覽費|改選理事長|處分會員)/g,'');
 const has=(re)=>re.test(positive);
 const f={
  charter:has(/章程.{0,7}(?:修|改|變更)|(?:修正|修訂|修改|更改|變更|改)章程|修章/)&&!has(/(?:不問|不改|不修|沒有要改|不是要改)(?:章程|修章)/),
  member:has(/處分.{0,12}(?:會員|代表)|(?:欠費|欠繳|會員|代表).{0,10}(?:處分|除名|停權)|除名|停權/),
  officer:has(/罷免.{0,6}(?:理事|監事)|(?:理事|監事).{0,6}(?:解職|罷免|撤免)/),
  liquidation:has(/清算/), property:has(/(?:買|購|售|賣|處分|轉讓|抵押).{0,8}(?:會所|會館|不動產|房地|土地)|(?:會所|會館|不動產).{0,8}(?:出售|購置|移轉|抵押)/),
  extra:has(/(?:加收|另收|增收|籌|收).{0,9}(?:展覽|設備費|會館費)|(?:展覽|設備).{0,8}(?:加收|加費|怎麼收)/),
  dues:has(/(?:調高|調整|提高|增加|改定).{0,8}(?:常年)?會費/),
  election:has(/換.{0,4}理事長|(?:改選|選).{0,6}理事長|理事長.{0,5}(?:改選|怎麼選)/),
  staff:has(/(?:撤免|解任|任免|開除|換).{0,9}(?:會務人員|工作人員|總幹事)|(?:會務人員|工作人員|總幹事).{0,7}(?:解任|任免|撤免)/),
  records:record.test(t)};
 const newAgenda=Object.entries(f).some(([key,value])=>key!=='records'&&value);
 const flags=newAgenda?f:follow&&prior?.assembly?{...prior.flags,records:f.records||prior.flags.records}:null;
 if(!flags||!Object.values(flags).some(Boolean)||!assembly&&!has(/票|出席|贊成|同意|門檻|表決|贊同/)&&!follow)return null;
 const count='([0-9]{1,6}|[零〇一二兩三四五六七八九十百千]{1,8})', u='(?:位|名|人|個|席|票)?';
 const parse=v=>{
  if(!v)return null;if(/^[0-9]+$/.test(v))return Number(v);
  const d=c=>'零一二三四五六七八九'.indexOf(c==='兩'?'二':c==='〇'?'零':c);
  const rank={'十':10,'百':100,'千':1000};
  let n=0,p=null,last=Infinity;
  for(const c of v){if(c in rank){if(rank[c]>=last||p===0)return null;last=rank[c];n+=(p??1)*rank[c];p=null;}else {if(p!==null&&p!==0)return null;p=d(c);}}
  return n+(p??0);
 };
 const pick=(...patterns)=>{for(const p of patterns){const v=parse(t.match(new RegExp(p))?.[1]);if(v!==null)return v;}return null;};
 const total=pick('(?:全體(?:會員代表|代表)?|總共(?:會員代表|代表)?|會員代表總數|會員代表)(?:有|共)?'+count+u,count+u+'(?:會員代表|代表)');
 const present=pick('(?:實到|到場|出席)(?:人數|共|有|是)?'+count+u,count+u+'(?:親自出席|出席|到場|來了?|到了?)');
 const yes=pick(count+u+'(?:投票|都|投)?(?:同意|贊成)','(?:同意|贊成)(?:票數|有|共)?'+count+u);
 const keep=follow&&prior?.assembly&&!/另一場|下次|重開|改問/.test(t);
 const a=total??(keep?prior.total:null), b=present??(keep?prior.present:null), c=yes??(keep?prior.yes:null);
 const sources=[chooseLaw('工業團體法第29條：大會兩種法定門檻','D0050103',29)];
 const steps=[];
 const special=flags.charter||flags.member||flags.officer||flags.liquidation;
 const hasCounts=[a,b,c].every(Number.isInteger)&&a>0&&b>0&&b<=a&&c>=0&&c<=b&&!/大概|約有|不確定.{0,6}(?:出席|同意|贊成)/.test(t);
 const ordP=hasCounts?Math.floor(a/2)+1:null,ordY=hasCounts?Math.floor(b/2)+1:null,specP=hasCounts?Math.ceil(a*2/3):null,specY=hasCounts?Math.ceil(b*2/3):null;
 let summary='不能用一組同意票把不同議案全部算通過。先分一般議案、特別決議與須另外辦理的程序。';
 if(hasCounts){
  const out='全體 '+a+' 位，實到 '+b+' 位，'+c+' 票同意。';
  if(special&&b<specP)summary=out+'特別決議至少 '+specP+' 位代表出席，這場未達門檻，同意票再多也不能通過特別議案。';
  else if(special&&c<specY)summary=out+'特別決議至少需 '+specY+' 票同意，本案同意票不足。';
  else if(special)summary=out+'達到特別決議的人數門檻，但仍須核對每項議案的召集、公告與實際表決，不能用一項結果套到其他案。';
  else summary=out+(b<ordP||c<ordY?'未達一般議案的出席或同意門檻。':'達到一般議案的人數門檻，但仍須確認適用程序與各案實際票數。');
  steps.push(['一般議案與特別決議分開算','第29條一般議案至少 '+ordP+' 位出席，按 '+b+' 位有效出席至少 '+ordY+' 票同意；這組人數'+(b<ordP||c<ordY?'不足。':'達一般門檻，不代表未個別表決的議案已通過。')+' 特別決議至少 '+specP+' 位出席；出席門檻先過，再算出席者三分之二的同意。']);
 }else steps.push(['先查實際出席及各案票數','依第29條，一般案須全體代表過半出席、出席代表過半同意；修章、會員及代表處分、理監事解職、清算決議及選派清算人，須全體代表三分之二以上出席、出席代表三分之二以上同意。請核對全體、有效出席、該案贊成三個數字。']);
 if(special)steps.push(['這些是特別決議事項',[flags.charter?'修改章程':null,flags.member?'會員或代表處分':null,flags.officer?'理監事解職':null,flags.liquidation?'清算與清算人選派':null].filter(Boolean).join('、')+'。請按每一案各自核票，並記錄原議程及結果。']);
 if(kind==='federation')sources.push(chooseLaw('工業團體法第58條：工業會準用第二章規定','D0050103',58));
 if(flags.member){
  steps.push(['欠會費不等於可以直接除名','依第60條先核對欠費期間及先前處理：滿三個月勸告；滿六個月且勸告後未履行，警告；滿九個月且警告後仍未履行，才到停權程序。停權不是直接除名；會員處分另核大會決議，不自行刪名改表決分母。']);
  sources.push(chooseLaw('工業團體法第60條：欠費處分','D0050103',60));
 }
 if(flags.property){steps.push(['買賣會館另有大會決議和備查','依工商團體財務處理辦法第16條，不動產購置、出售、移轉或設定權利，須經會員（代表）大會通過後才辦，並報主管機關備查。不硬套一般協會或商業同業公會的條文，也不要把修章票當成會館決議。']);sources.push(chooseLaw('工商團體財務處理辦法第16條：不動產','D0050106',16));}
 if(flags.extra||flags.dues){
  steps.push(['常年會費、設備／展覽加費與事業費分開',kind==='federation'?'工業會先依第55條，按團體會員、混合會員或僅有工廠會員核對會費；僅有工廠會員時依第33條第1、2款。若屬依法須核准的設備或展覽加費，不以本次票數代替核准；不要把不同費目混成一筆。':'依第33條，常年會費依章程；費率改到章程要先合法修章。購置會所、設備或展覽而酌增費用，要經主管機關核准；事業費另按第36條辦大會決議與核准，不因一般案達票就直接收。']);
  sources.push(chooseLaw(kind==='federation'?'工業團體法第55條：工業會會費':'工業團體法第33條：工業同業公會會費','D0050103',kind==='federation'?55:33));
  if(kind==='guild')sources.push(chooseLaw('工業團體法第36條：事業費','D0050103',36));
 }
 if(flags.election){steps.push(['理事長不是大會用同一票選出','會員代表在大會選理事、監事；理事依規定從常務理事中選理事長，未置常務理事時從理事中選。已在任者如涉及罷免或解職，要另按適用程序。']);sources.push(chooseLaw(kind==='federation'?'工業團體法第57條：工業會選任':'工業團體法第20條：工業同業公會選任','D0050103',kind==='federation'?57:20));}
 if(flags.staff){steps.push(['會務工作人員不是理監事','依法由理事長提報理事會通過任免並報主管機關核備，另核章程及用人規定。不能把工作人員任免算作大會的理監事解職票。']);sources.push(chooseLaw('工業團體法第26條：會務工作人員','D0050103',26));}
 if(flags.records){steps.push(['紀錄照實分項，不把沒通過寫成通過','工業團體法施行細則第30條明列工業同業公會會員大會會後七日內分送會員，同時報團體與目的事業主管機關。'+(kind==='federation'?'證書載為工業會者，按準用規定向兩主管窗口確認報送。':'')+'各案照實記出席、程序及票數，不用報送代替核准。']);sources.push(chooseLaw('工業團體法施行細則第30條：會後七日','D0050104',30));}
 return {direct:true,category:'工業團體｜大會議案與票數',title:'工業團體會員大會：各議案分開算',summary,steps,refs:sources,industrialVoteContext:{assembly:true,kind,flags,total:a,present:b,yes:c},questionState:{focus:'industrial-assembly-agenda'}};
}
function industrialProxyAssembly(t,prior,follow){
 const normalized=t.replace(/^(?:再換個問題|另問|另題)[,：:]?/,'');
 const own=/工業(?:同業)?公會/.test(normalized);
 const same=!!prior?.proxyAssembly&&follow&&!/(?:另一場|下次|重開|重新開|換題|另問|另題)/.test(t);
 if(!own&&!same||/不是工業|商業(?:同業)?公會|職業(?:同業)?公會|合作社|協會|工會|理事會|監事會|聯席|罷免|選票|選舉|雙重代表|兩家工廠|抵押|不動產/.test(normalized))return null;
 const proxy=/委託|代理/.test(normalized);
 const charter=/修章|改章程|修訂章程|修改章程|修正章程/.test(normalized.replace(/(?:不問|不是|不是要|沒有要)(?:修章|改章程|修訂章程|修改章程|修正章程)/g,''));
 const ordinary=/普通(?:議案|案|工作報告)|一般(?:議案|案)|工作報告|一般事項|普通事項/.test(normalized);
 const records=/紀錄|記錄|分送|幾天要寄/.test(normalized);
 if(!(proxy||same)||!(charter||ordinary||same&&!/^(?:另案|新題)/.test(normalized)))return null;
 const unit='(?:位|名|人|個|席)?', V=num+unit;
 const read=(...rs)=>{for(const r of rs){const found=normalized.match(new RegExp(r));if(found){const n=numeral(found[1]);if(Number.isInteger(n))return n;}}return null;};
 const total=read('(?:名冊(?:是|有|共)?|(?:全體|總共)(?:代表)?(?:有|共|是)?|代表總數(?:有|是)?|有)'+V+'(?:位|名|人|個)?(?:會員)?代表','(?:名冊(?:是|有|共)?|(?:有效|應出席)(?:全體|會員)?代表(?:有|共|是)?)'+V,V+'(?:會員)?代表');
 const personal=read(V+'(?:親自(?:來|出席|到)|本人(?:到|出席)|位?親到)', '(?:親自(?:來|出席|到)|實到)'+V);
 const suspended=read(V+'(?:是|由|為)?(?:受)?停權會員(?:所)?派');
 const nomProxy=read(num+'(?:張|份|人|位)(?:書面)?(?:不同代表的)?(?:(?:已確定|已確認|確定)?有效的?|合格的?)?(?:委託|代理)');
 const votes=read('(?:贊成|同意|投)'+num+'票',num+'(?:票)?(?:贊成|同意)',num+'票(?:過|算過)');
 const ordinaryVotes=ordinary&&charter?read('(?:普通|一般)(?:案|議案|事項)(?:投|贊成|同意)?'+num+'票'):votes;
 const charterVotes=ordinary&&charter?read('修章(?:案)?(?:投|贊成|同意)'+num+'票','修章(?:案)?'+num+'票(?:贊成|同意)'):votes;
 const previous=same?prior:{};
 const a=total??previous.roster??null, b=personal??previous.personal??null;
 let s=suspended??(total===null?(previous.suspended??null):null);
 const alreadyAdjusted=/(?:已(?:經)?扣(?:除|掉)|已排除|扣完後|有效(?:全體|應出席)?代表|未含|不含).{0,14}(?:停權|代表)|扣掉停權後/.test(normalized);
 if(alreadyAdjusted)s=0;
 const vPre=num+'(?:張|份|人|位)(?:書面)?(?:不同代表的)?(?:已確定|已確認|確定)?(?:有效|合格)(?:的)?(?:委託|代理)';
 const vPost=num+'(?:張|份|人|位)(?:書面)?(?:委託|代理)(?:皆|均|都|已核|確認|已確認)?(?:有效|合格)';
 const validProxy=read(vPre,vPost);
 let p=validProxy??nomProxy??previous.proxyCount??null;
 const proof=validProxy!==null||nomProxy===null&&previous.proof===true;
 const oneInvalid=normalized.match(new RegExp(num+'(?:張|份)(?:其實|後來|被查出)?(?:不合格|無效)'));
 if(same&&proof&&oneInvalid&&validProxy===null&&p!==null)p-=numeral(oneInvalid[1]);
 if(a===null||b===null||a<1||b>a||p===null||p<0)return null;
 const limit=Math.floor(b/2), eligible=a-(s??0), verified=proof&&p<=limit&&eligible>=b+p&&!/不確定|待查|未確認|還沒確認|重複代理|同一人拿/.test(normalized);
 if(eligible<1||eligible<b||/大約|大概|大致/.test(normalized)||s===null&&/停權.{0,8}(?:代表|會員)(?:數|人數)?/.test(normalized))return null;
 const statedPresent=read('(?:有效出席|算入委託後出席)(?:有|共|是)?'+V);
 if(verified&&statedPresent!==null&&statedPresent!==b+p)return null;
 const present=verified?b+p:null, ordinaryMin=Math.floor(eligible/2)+1, charterMin=Math.ceil(2*eligible/3);
 const dy=present===null?null:Math.floor(present/2)+1, sy=present===null?null:Math.ceil(2*present/3);
 const ordinaryAsked=ordinary||same&&!charter&&previous.ordinary, charterAsked=charter||same&&!ordinary&&previous.charter;
 const source=(title,code,n)=>chooseLaw(title,code,n);
 const refs=[source('工業團體法第19條：代理限制','D0050103',19),source('工業團體法第29條：一般與修章門檻','D0050103',29)];
 const steps=[['先核對全體代表與有效代理',(s>0?'名冊 '+a+' 位，扣除受停權處分會員所派的 '+s+' 位，法定分母 '+eligible+' 位。':'以題述 '+eligible+' 位全體應出席代表為基準。')+'每位親自出席代表至多代理一人，代理總數不得超過親自出席人數的一半；'+b+' 位本人到，代理總上限 '+limit+' 位。'+(verified?'本題 '+p+' 份已核有效，合計 '+present+' 位出席。':'目前不能把 '+p+' 張委託全數算有效；'+(p>limit?'已超過代理總量上限，':'')+'只需再確認實際有效、符合一人一份限制的委託數。')]];
 if(s>0)refs.push(source('工業團體法施行細則第34條：出席分母','D0050104',34));
 if(ordinaryAsked)steps.push(['普通議案','至少 '+ordinaryMin+' 位出席。'+(verified?(present<ordinaryMin?'這次出席不足，不能表決通過。':'按 '+present+' 位出席，至少 '+dy+' 票同意。'+(ordinaryVotes!==null?(ordinaryVotes<=present?'題述 '+ordinaryVotes+' 票'+(ordinaryVotes>=dy?'達人數門檻。':'未達同意門檻。'):'同意票大於有效出席，先核對計票。'):'各案同意票分開算。')):'確定有效出席後，再以出席者過半數算同意票。')]);
 if(charterAsked)steps.push(['修章是特別決議','至少 '+charterMin+' 位出席。'+(verified?(present<charterMin?'現在只有 '+present+' 位，出席不足；同意票再多也不能通過修章。':'按 '+present+' 位出席，至少 '+sy+' 票同意。'+(charterVotes!==null?(charterVotes<=present?'題述 '+charterVotes+' 票'+(charterVotes>=sy?'達人數門檻。':'未達同意門檻。'):'同意票大於有效出席，先核對計票。'):'請看修章案自己的同意票。')):'確定有效出席達門檻後，還要出席代表三分之二以上同意。')]);
 if(records||same&&previous.records){steps.push(['會議紀錄另辦','會後 7 日內分送各會員，不只寄出席者，同時報團體主管機關和目的事業主管機關。紀錄據實分載各案出席及表決結果，不用會後群組補票取代當時表決。']);refs.push(source('工業團體法施行細則第30條：會議紀錄','D0050104',30));}
 const summary=verified?'這場有效出席 '+present+' 位。'+(ordinaryAsked?'普通案出席門檻 '+ordinaryMin+' 位。':'')+(charterAsked?'修章出席門檻 '+charterMin+' 位，'+(present<charterMin?'這次未達。':'這次達到出席門檻，還要看同意票。'):''):'先不要把委託張數當成有效出席。已知 '+b+' 位親自到場，委託上限 '+limit+' 位。';
 return {direct:true,category:'工業同業公會｜大會與代理',title:'有效代理、出席與同意票分開算',summary,steps,refs,questionState:{focus:'industrial-proxy-assembly'},industrialVoteContext:{assembly:true,proxyAssembly:true,ordinary:ordinaryAsked,charter:charterAsked,records:records||previous.records,roster:a,suspended:s,personal:b,proxyCount:p,proof:verified}};
}
function industryBoardVotes(q,prior){
 const raw=norm(q);if(!raw||raw.length>390)return null;
 const reset=/^(?:換題|換一題|換新題|換個問題|新題|新問題)[,，:：]*/;
 const fresh=reset.test(raw); if(fresh)prior=null;
 const denJoint=/(?:不是|並非|非屬|非|不開|不問)(?:[這那]次)?(?:理[、及與]?監事|理事監事)?聯席(?:會議|會)?/g;
 const t=raw.replace(reset,'')
    .replace(/(?:不是|並非|不問|不談)(?:一般|全體|普通|正式)?(?:會員代表大會|會員大會|商業(?:同業)?公會|社會團體|協會|理事會|監事會)/g,'')
    .replace(denJoint,'');
 const assemblyFollow=!!prior?.assembly&&!fresh&&/^(?:補充|更正|剛才|剛剛|那|其實)/.test(t);
 const proxyAssembly=industrialProxyAssembly(t,prior,assemblyFollow);
 if(proxyAssembly)return proxyAssembly;
 const assemblyAgenda=industrialAssemblyAgenda(t,prior?.proxyAssembly?null:prior,assemblyFollow&&!prior?.proxyAssembly);
 if(assemblyAgenda)return assemblyAgenda;

 if(/合作社|商業(?:同業)?公會|職業公會|工會|農會|漁會|社區發展協會/.test(t))return null;
 const intent=/辭職|寄.{0,8}(?:票|表決)|(?:表決|選)票.{0,6}寄|代(?:投|簽|表決)|委託|門檻|(?:成會|表決|出席|同意|贊成|可開|人數|合算|夠不夠)/.test(t);
 const explicit=industryType.test(t);
 const follow=!!prior&&!fresh&&/^(?:補充|更正|剛剛|剛才|那|其實)/.test(t)&&intent&&!/公會|協會|會員.{0,3}大會|另一場|下次|改天|重新召開/.test(t);
 if((!explicit&&!follow)||!intent)return null;
 if(/會員(?:代表)?大會/.test(t)){
   if(!explicit||/理事會|監事會|聯席/.test(t)||!/委託|代理/.test(t)||!/出席|票數|成會|票怎麼算/.test(t)||/選舉|罷免|雙重代表|兩家工廠/.test(t))return null;
   const n=numeral(t.match(new RegExp(num+'(?:位|名|人|個)(?:會員代表|代表)?(?:親自到|本人到|親自出席|在場)'))?.[1]);
   const p=numeral(t.match(new RegExp(num+'(?:份|張|位|人)(?:書面)?(?:委託|代理)'))?.[1]);
   if(n===null||p===null||n<=0)return null;
   const max=Math.floor(n/2);
   const double=/兩(?:人|位|張|份)|二(?:人|位|張|份)|2(?:人|位|張|份)/.test(t);
   return {direct:true,category:'工業同業公會｜會員大會委託',
    title:'工業同業公會會員大會：先核對每位代理及總量',
    summary:n+' 位會員代表親自到場，依法代理總上限 '+max+' 人；題述 '+p+' 份委託'+(p>max?'已超過總量上限。':'未超過總量上限，但不代表全部有效。'),
    steps:[['每位代表只能代理一人','同一位代表不能同時代理兩位缺席者；應先依文件及選務程序核對有效委託，不直接把多出的那份計入。'+(double?'題述有同一人受兩份，不可兩份都算。':'')],
           ['用有效代理和全體應出席代表重算','親自出席加上有效代理，再核對全體應出席代表基準及議案種類，不能只用 '+n+' 位親到和 '+p+' 份紙就判定成會、有效票數或議案通過。一般議案與工業團體法第29條特別議案門檻不同。']],
    refs:industryQuorumSources,industrialVoteContext:null,questionState:{focus:'compound'}};
 }
 const joint=/聯席/.test(t);
 if(!joint&&/理事會/.test(t)&&/監事會/.test(t))return null;
 const mon=/監事會/.test(t)&&!/理事會/.test(t);
 const dir=/理事會/.test(t);
 const notCombined=raw.replace(denJoint,'')!==raw;
 const board=joint?'joint':mon?'monitor':dir||notCombined&&/理事/.test(t)?'director':follow?prior.board:null;
 if(!board)return null;
 const role=board==='monitor'?'監事':'理事';
 const unit='(?:人|位|名|席|個)';
 const pick=(rx)=>numeral(t.match(new RegExp(rx))?.[1]);
 const total=(r)=>pick('(?:現任|在任|共有|總計|總共|章定|全體)(?:'+r+')?(?:有)?'+num+unit+'(?:'+r+')?')
   ??pick(num+unit+r+'(?:有|共)'+num+unit+'(?:到場|出席|親到)')
   ??pick(num+unit+r+'(?:到|到場|有到)'+num+unit);
 const explicitTotal=(r)=>board==='joint'?pick(num+unit+r+'(?:到|有|中)'+num+unit):total(r);
 const live=(r)=>numeral(t.match(new RegExp(num+unit+r+'(?:到場|到|有|中)'+num+unit))?.[2])
   ??(board==='joint'?null:pick(num+unit+'(?:'+r+')?(?:親自到|親到|到場|在場|出席|現場)'))
   ??(board==='joint'?null:pick('現場(?:有)?'+num+unit+'(?:'+r+')'));
 const main=board==='joint'?null:explicitTotal(role)??(follow?prior.main:null);
 const present=board==='joint'?null:live(role)??(follow?prior.present:null);
 const resign=/辭職/.test(t)&&!/並非辭職|不是辭職|非辭職|不談辭職/.test(t);
 const resignKnown=resign||follow&&prior.resign&&!/一般(?:提案|議案)|普通議案/.test(t);
 const yes=pick(num+unit+'(?:人)?(?:同意|贊成)')??(follow?prior.yes:null);
 const major=/章程變更|修章|解散|清算|罷免|選舉|解職|核備.*選任/.test(t)&&!/不是選舉|不涉及選舉/.test(t);
 const steps=[['本場會議和會員大會的委託規則不同','理事、監事各自親自出席，不能以他人代理、郵寄表決票或候補列席補足出席或同意。會員代表大會的委託規則只適用該場大會。']];
 let title,summary;
 if(board==='joint'){
   title='工業同業公會理監事聯席：兩邊分開計算門檻';
   summary='不能把理事和監事合算，也不能用寄票或候補列席補人數。兩邊各自要過半數出席，也各自要過半數同意。';
   const r=explicitTotal('理事'),m=explicitTotal('監事'),rl=live('理事'),ml=live('監事');
   if(r>0&&m>0&&rl!==null&&ml!==null&&rl<=r&&ml<=m){
      const rm=Math.floor(r/2)+1,mm=Math.floor(m/2)+1;
      const note=m*3>r?'題述監事數也高於題述理事數的三分之一；法定上限按章程的正式理事名額核對，先確認是否把候補、缺額或不同身分混算。':'';
      steps.push(['分開核對每邊',note+'若在任與有效出席資料如下無誤，'+r+' 位理事需 '+rm+' 位，實到 '+rl+' 位；'+m+' 位監事需 '+mm+' 位，實到 '+ml+' 位。'+(rl<rm||ml<mm?'其中一邊未達門檻，不得以聯席會作成決議，不必先算同意票。':'兩邊分別達到出席門檻；仍要分開看票數，理事至少 '+(Math.floor(rl/2)+1)+' 票，監事至少 '+(Math.floor(ml/2)+1)+' 票。')]);
   }
 }else{
   title='工業同業公會'+(board==='monitor'?'監事會':'理事會')+'：普通議案與辭職門檻不同';
   summary=resignKnown?'理事或監事辭職由各該會議處理，須過半數出席、出席人數至少三分之二同意。':'本會過半數有效出席才成會，一般議案須出席人數過半數同意；理監事辭職另須至少三分之二同意。';
   if(main>0&&present!==null&&present<=main){
     const min=Math.floor(main/2)+1, votes=resignKnown?Math.ceil(present*2/3):Math.floor(present/2)+1;
     const validVotes=yes!==null&&yes<=present;
     steps.push(['用當屆在任與有效出席計算','若 '+main+' 位'+role+'均在任，至少 '+min+' 位有效出席；題述 '+present+' 位親到。'+(present<min?'未達出席門檻，不能作成決議。':major?'已達普通會議的出席門檻，但另核查該議案是否應由其他會議或特別規則處理。':(resignKnown?'辭職案':'普通議案')+'至少須 '+votes+' 票同意。'+(validVotes?'題述 '+yes+' 票，'+(yes>=votes?'達到同意票門檻。':'沒有達到同意票門檻。'):''))]);
   }else steps.push(['沒有在任與有效出席總數，不猜是否成會','請先核對各該會的在任總數和有效出席數，再以當下出席數核對票數。']);
   if(resignKnown)steps.push(['書面辭職與通過決議不同','不能只因辭職人已送書面或當日缺席，就把辭職認定通過；依法有效決議及出缺後，再處理候補遞補與主管機關文件。']);
 }
 if(record.test(t)||/縣府|報送|主管機關/.test(t))steps.push(['紀錄不能補足法定人數','如實記載出缺席、未成會或未通過結果，不把它寫成已通過。施行細則第30條明列會員大會、理事會與監事會的紀錄會後七日內分送會員並報團體及目的事業主管機關。'+(joint?'本題是聯席會，不直接把第30條的列舉當作聯席專屬期限，應向兩類主管窗口確認。':'')+'先核對立案層級，不憑開會在屏東就只報縣府。']);
 return {direct:true,category:'工業同業公會｜出席與議決',title,summary,steps,refs:industryQuorumSources,industrialVoteContext:{board,main,present,resign:resignKnown,yes},questionState:{focus:'compound'}};
}

// Answer this paired intent before the general classifier separates the guilds.
function representationAndRecords(q,prior){
 const pendingAssembly=uncertainClosedAssembly(q,prior);if(pendingAssembly)return pendingAssembly;
 const raw=norm(q);
 if(!raw||raw.length>390||/^(?:新題|換題|換個問題|另問)/.test(raw))return null;
 const t=raw.replace(/(?:不是|並非|不屬於|不是問|不問)(?:屬於|一般)?(?:商業(?:同業)?公會|工業(?:同業)?公會|工業會|一般協會|協會|合作社)(?=$|[，,。；;、：:?!？！]|而是|是)/g,'');
 const c=commerceType.test(t),i=industryType.test(t);
 const minutes=record.test(t), representative=/改派|續派|換(?:會員)?代表|換人|新(?:員工|代表)|舊代表|原代表/.test(t);
 const timing=/一個月|(?:20|二十)[天日]|(?:沒|未|沒有|未曾|逾期不)(?:寫|聲明|申報|回|說|辦)|逾期|多久前|期限|到期/.test(t);
 const follow=!!prior?.representationAndRecords&&/^(?:更正|確認|其實|不是|補充|那)/.test(raw)&&minutes&&/(?:7|七|15|十五)[天日]|重新派|沒(?:有)?寫|沒回/.test(t);
 if(c===i||/工會|合作社|聯合會|自由職業公會|選票重算|申請入會|辭職|罷免|改選|解散|修章|改章程|會費|代理上限/.test(t)||!minutes||!(representative&&timing||follow))return null;
 const absence=/(?:沒|未)(?:有|曾)?(?:寫|回|聲明|申報|說)|逾期不(?:聲明|回覆)/.test(t);
 const days=c?'十五日':'七日';
 const result=c?'如已依法通知、原代表資格沒有消失，逾期沒有書面聲明是否改派，視為續派。':'如已依法通知、屆期沒有書面聲明，視為放棄續派或改派的權利，不是原代表自動續任。';
 const steps=[
  ['會前：書面通知、回覆及確認名冊','公會應在大會一個月前書面通知所屬會員；會員應在大會二十日前書面聲明'+(c?'是否改派':'是否續派或改派')+'。保留通知、回覆與收件日期，並核對本次有效名冊。'+result],
  ['有改派時核對代表資格','代表須成年，且為'+(c?'會員公司或行號':'該會員工廠')+'的負責人、經理人或現任職員。新進員工若已到職並符合資格，可按書面程序改派；尚未到職或代表資格／通知有爭議，先由公會查證，不逕發選票、算出席或套用舊代理。'],
  ['會後：紀錄不是只寄出席者','會員大會、理事會或監事會的紀錄在各場會後'+days+'內分送各會員，並報團體主管機關及目的事業主管機關。不把各會員和當天出席的代表混為一談。']
 ];
 if(/電話|個資|公開|群組/.test(t))steps.push(['報送及分送不等於公開個資','只按法定對象及必要範圍提供。沒有另有合法依據，不把整張名冊或電話貼到群組。']);
 return {direct:true,category:'公會會務｜代表續派與紀錄',title:(c?'商業':'工業')+'同業公會：先核對代表，再分開算紀錄期限',summary:(absence||follow?result+' ':'')+'會議紀錄在會後'+days+'內分送各會員並報兩類主管機關。',steps,refs:[c?commerce:industry,c?commerceRules:industryRules,...(/電話|個資|公開|群組/.test(t)?[ref('個人資料保護法第5、19、20條','I0050021')]:[])],guildRecordsContext:{representationAndRecords:true,orgs:[c?'c':'i']},questionState:{focus:'guild-representation-and-records'}};
}
// A commercial assembly's notification, adjournment and signature are distinct.
// Keep the two commercial bodies separate even when this is a board, not an assembly.
function chamberBoardRecords(raw,prior){
 const q=norm(raw);if(!q||q.length>340||/一般協會|社會團體|職業公會|工業|合作社|股東會|全國商業總會|聯合會|會員(?:代表)?大會|表決|出席人數|親到|幾票|處分會產|修章|改選|委託|罷免|決算|召集通知/.test(q))return null;
 if(!/理事會|監事會/.test(q)||!(/紀錄|記錄/.test(q)||/都已散會|都已開完/.test(q)&&/分送/.test(q)&&/報/.test(q))||!/報|備查|分送|給誰|十五|三十|多久|幾天|起算|開始算/.test(q))return null;
 const t=q.replace(/(?:不是|並非)(?:只問|單一行業)?(?:某個)?商業同業公會(?=[，,。；;]|是|而是|$)/g,'').replace(/(?:不是|並非)單一行業公會(?=[，,。；;]|是|而是|$)/g,'');
 const c=/(?:縣(?:[（(]?市[）)]?)?|市)商業會/.test(t);
 const g=/商業同業公會/.test(t);
 if(!c)return null;
 const follow=/^(?:只)?更正/.test(t)&&prior?.scope==='chamber-board-records';
 const groups=[...(g||follow&&prior.groups.includes('guild')?['guild']:[]),'chamber'];
 const closed=/都已散會|都已結束|都已開完/.test(t);
 const pending=/(?:縣(?:[（(]?市[）)]?)?|市)商業會.{0,10}(?:尚未|還沒|沒有)(?:召開|開會|開完|散會)/.test(t);
 const guildEnded=/商業同業公會.{0,16}(?:已散會|已結束|已開完)/.test(t)||follow&&prior.guildEnded;
 const states={chamber:pending?'pending':closed?'ended':null,guild:guildEnded||closed?'ended':null};
 const labels={chamber:'縣市商業會',guild:'商業同業公會'};
 const process='會議紀錄自實際會議結束後十五日內分送各會員（不限出席者），並報團體主管機關及目的事業主管機關備查。縣級團體的團體主管機關是縣政府；目的事業主管機關要按業務及其管轄確認。';
 const ongoing='還沒開完，會後十五日尚未起算；完成後才開始。';
 const steps=groups.map(k=>[labels[k]+'｜這一場的紀錄',(states[k]==='pending'?ongoing+' ':states[k]==='ended'?'這一場已結束，從它自己的會後開始計算。 ':'')+process]);
 const summary=(groups.length>1?'這是兩個團體，各按自己的實際會議結束日分開算。 ':'')+(pending?'縣市商業會這一場'+ongoing+(states.guild==='ended'?' 同業公會那一場已結束，其十五日照常起算。':''):'縣市商業會適用十五日，不是三十日。 '+process);
 return {direct:true,guarded:true,category:'商業團體｜理事會與監事會紀錄',title:'依各場會後十五日分送與備查',summary,steps,refs:[chooseLaw('商業團體法施行細則第25條：紀錄分送與備查','D0050101',25),chooseLaw('商業團體法施行細則第41條：商業會準用','D0050101',41),chooseLaw('商業團體法第6條：主管機關','D0050100',6)],commercialAssemblyClocksContext:{scope:'chamber-board-records',groups,guildEnded:states.guild==='ended'},questionState:{focus:'commercial-board-records'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}

function commercialAssemblyClocks(q, prior){
 const board=chamberBoardRecords(q,prior);if(board)return board;
 const raw=norm(q);if(!raw||raw.length>480)return null;
 const t=raw.replace(/(?:不是|並非|不問|不談|不套|不要把它當)(?:一般|普通)?(?:協會|社會團體)(?=$|[，,。;；、]|而是)/g,'')
  .replace(/(?:做同業的|同行的)商業公會/g,'商業同業公會');
 if(/協會|社會團體|工業|職業公會|合作社|工會|聯合會|全國商業總會|理監事聯席|理事會|監事會|年度決算|財務報表|收支決算|罷免|票數|租借|抵押|保存期限/.test(t))return null;
 const guild=/商業同業公會/.test(t)&&!/(?:不是|並非|不問)商業同業公會/.test(t), county=/(?:縣(?:市)?|市)商業會/.test(t)&&!/(?:不是|並非|不問)(?:縣(?:市)?|市)商業會/.test(t);
 const named=[...(guild?['guild']:[]),...(county?['county']:[])];
 const isCorrection=/^(?:只更正|更正|補充更正|修正)(?:[：:,，]|乙|甲)/.test(t)&&!/^換/.test(t);
 const hasAssembly=/會員(?:代表)?大會|會員\(代表\)大會|(?:定期|臨時)大會/.test(t);
 const hasRecords=/(?:會議|大會|會後)(?:的)?(?:紀錄|記錄|會議錄)|紀錄.{0,20}(?:幾天|多久|起算|給誰|交誰|送|備查)|(?:閉會|散會|開完).{0,20}(?:紀錄|記錄|送給|分送各會員)/.test(t);
 const notHeld=/(?:還沒|尚未|根本沒|沒有)(?:正式)?(?:開會|召開|開完|閉會|散會)|(?:只|僅)(?:有|是)?(?:簽好|簽|寫好)(?:會議)?議程/.test(t);
 const stageCorrection=isCorrection&&named.length===1&&notHeld&&/(?:會後)?(?:十五|15)(?:天|日)|起算/.test(t);
 const ordinary=/定期/.test(t)&&!/不是定期|非定期/.test(t);
 const genericDeadline=/(?:期限|幾天|幾日|多久|起算|第(?:幾|15)天|十五日|十五天|15日|15天|每場)/.test(t);
 const asksClock=genericDeadline||/(?:給|送|報).{0,9}(?:會員|機關)|(?:會員|機關).{0,9}(?:分送|備查)/.test(t);
 if(!named.length||!stageCorrection&&(!hasAssembly||!hasRecords||!asksClock))return null;
 if(/委託|代理/.test(t)&&!/(?:只有|沒)[^，,。；;]{0,12}(?:紀錄|簽章)/.test(t))return null;
 // Do not infer which entity ended a meeting without a fact about it.
 const sameMeetingCorrection=stageCorrection&&prior?.scope==='commercial-assembly-clocks'&&prior.groups?.includes(named[0]);
 const groups=sameMeetingCorrection?[...prior.groups]:named;
 const label=k=>k==='guild'?'商業同業公會':'縣市商業會';
 const titles=groups.map(label).join('與');
 const closed=/都(?:已經?|已)?(?:開完|閉會|散會)|兩場.{0,9}(?:都|皆)(?:已)?(?:開完|散會|閉會)|確定.{0,7}(?:開完|閉會)/.test(t);
 const states=sameMeetingCorrection?{...prior.states}:{};
 if(closed&&!notHeld)for(const k of groups)states[k]='ended';
 if(stageCorrection||notHeld&&groups.length===1)states[named[0]]='pending';
 const preNeg=/只問會後|不是(?:問)?會前通知|不問會前|不談會前|不要把.{0,13}期限當成.{0,12}事前通知/.test(t);
 const asksPre=!preNeg&&!stageCorrection&&/(?:會前|事前|提前|派員|列席|到場是可選|日(?:前|通知)|緊急|通知要寫|幾天通知)/.test(t);
 const rules=ref('商業團體法施行細則第23、25、41條：通知內容、會後紀錄及商業會準用','D0050101');
 const act=ref('商業團體法第28、62條：大會通知、派員列席與商業會準用','D0050100');
 const refs=[rules,...(asksPre?[act]:[])];
 const base='會議紀錄從實際會議結束後算十五日，不從主席補簽、蓋章或整理完成才起算；各場各算。';
 const holders='分送各會員，不只發給到場者；另報團體主管機關與目的事業主管機關備查。目的事業主管機關依行業和管轄另核，不假定兩份都送同一單位。';
 const pending=k=>label(k)+'還沒開會，會後十五日尚未起算。議程簽好不是閉會，也不是補簽會議紀錄。';
 const steps=[];
 if(asksPre)steps.push(['會前通知與請派員',titles+'的會員（代表）大會通常要於開會十五日前通知。通知及報請派員時寫明種類、時間、地點並附議程。得報請團體主管機關派員列席，不是一律必請。'+(ordinary&&!/緊急/.test(t)?'':'確有緊急事故召集臨時大會、通知已送達且可適時到會，才可不受十五日限制；沒有固定前一日下限，不等於可以不送達。')]);
 for(const k of groups)steps.push([label(k)+'｜會後紀錄',states[k]==='pending'?pending(k)+' 開完才照一般規則：'+base+holders:base+holders]);
 if(/出席名單.{0,9}(?:變|不清楚)|不要自己猜/.test(t))steps.push(['沒有資料就不判斷代表異動','是否有改派、出席或會籍異動，需另核對實際名冊與紀錄，不影響上述會議紀錄的起算規則。']);
 const lead=states[named[0]]==='pending'?pending(named[0])+(sameMeetingCorrection&&groups.length>1?' 另一個團體的時間不變，照它自己的實際閉會起算。':''):(asksPre?'會前通知與會後紀錄是兩個不同的十五日。 ':'')+titles+'：'+base+' '+holders;
 return {direct:true,guarded:true,category:'商業團體｜會員大會通知與會後紀錄',title:'分開會前通知、實際閉會與會後報送',summary:lead,steps,refs,commercialAssemblyClocksContext:{scope:'commercial-assembly-clocks',groups,states},questionState:{focus:'commercial-assembly-minutes-notice'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module==='object'&&module.exports)module.exports={route,commercialAssemblyClocks,representationAndRecords,industryBoardVotes,correctedRecords,uncertainRecordScope,industrialJointRecords};
else {root.verifiedGuildMeetingRecords=route;root.verifiedCommercialAssemblyClocks=commercialAssemblyClocks;root.verifiedGuildRepresentationAndRecords=representationAndRecords;root.verifiedGuildRecordsCorrection=correctedRecords;root.verifiedUncertainGuildRecordScope=uncertainRecordScope;root.verifiedIndustrialJointRecords=industrialJointRecords;root.verifiedIndustrialBoardVotes=industryBoardVotes;}
})(typeof window==='object'?window:globalThis);
