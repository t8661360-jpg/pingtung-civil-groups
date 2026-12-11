/* Verified public guidance only. Never collects or submits incident records. */
(function(root){
'use strict';
const law='https://www.pdpc.gov.tw/News_Html/100/';
const act='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021';
const sector='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020085';
const care='https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0070060';
const ref=(title,source)=>({title,cat:'官方法規來源',source});
const rows=[['group','人民團體（含社區發展協會）'],['coop','合作社或儲蓄互助社'],['care','私立長照機構'],['other','其他或尚不確定']];
const version='個資法第27條目前仍有效：持有個資檔案的非公務機關須採取適當安全措施。114年11月11日公布的第27條刪除、第20-1條新增，以及第12、48條修正，施行日尚未確定，不能當現行規定。';
const notice='依現行個資法第12條，違反個資法造成個資受侵害者，查明後要以適當方式通知受影響的資料當事人；通知本人和向主管機關通報是兩件事。';
const fine='第48條不是「發生外洩就一定罰」：主管機關要依查明事實判斷違反的義務及裁罰要件，不能直接使用尚未施行的罰則。';
const contain='先關掉公開分享或撤回錯寄，請對方停止轉傳；要求受託商協助查明。保護並留存必要的發現時間、流向、權限與存取紀錄，不要先銷毀證據。不要把名冊、截圖或身分資料貼到群組、公開回報或傳給小屏／其他聊天機器人。';
const plan='人民團體及合作社保有會（社）員個資達5,000筆，要訂安維計畫及會（社）務終止後的處理方法。未達門檻不代表免除一般安全義務。原本未達而後來達門檻，從達門檻日起六個月內報主管機關備查。';
const report='屬內政部人民團體／合作社辦法的事故，受影響達1,000筆（含正好1,000筆），自發現後72小時內，依附件格式書面通報主管機關。這是受影響筆數，不是平時保有筆數。筆數還不清楚時先控制事故、查清範圍並儘速請主管機關確認，不要等到時限過後。';
function result(title,summary,steps,refs,extra){return {category:'個人資料保護',title,summary,steps,refs,notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'cross-privacy-incident',domain:'privacy-incident'},...extra}}
function routeSharing(q){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>820||/^(?:換一題|另問|新題)[：:]?/.test(t))return null;
 const pick=t.match(/;櫃檯資料分享確認:(staff|group|public)$/)?.[1];
 const neutral=t.replace(/[「『].{0,100}?[」』]/g,'');
 const hasInfo=/報名表|報到表|名冊|名單|姓名|手機|電話|照片|相片|過敏資訊|個資|證件|補助文件/.test(neutral);
 const access=/誰有連結|任何人.{0,12}(?:能|可|就能|都能|都可).{0,4}(?:看|讀|下載)|公開群|公開成果|公開網|持連結|公開分享|開成公開/.test(neutral);
 const event=neutral.replace(/(?:如果|萬一|假如|若)(?:已|真的|已經)?(?:錯傳|誤貼|誤公開|誤傳|外流|外洩).{0,12}(?:怎麼辦|怎麼做|如何處理)?/g,'');
 const mishap=/不小心|誤(?:貼|傳|寄|發|公開)|貼錯|傳錯|寄錯|錯傳|忘了.{0,6}(?:關|停用)|撤回|外洩|外流/.test(event);
 const posted=/貼到|放到|上傳|讓.{0,5}可看|已經給|已經發|網上|開啟|開成/.test(neutral);
 const sharingSurface=access||/報名表|報到表|(?:會員|家族|公開|聊天)群|相片|小孩照片|共用連結|分享權限|上傳|轉貼/.test(event);
 const accident=hasInfo&&(sharingSurface&&mishap||access&&posted||access&&/先關|拿掉|有沒有人下載|沒有限時停用/.test(neutral));
 const undecided=/(?:不清楚|不確定|還沒確認).{0,32}(?:封閉|公開|誤貼|可看)|(?:先|可以).{0,7}選了再答/.test(neutral)&&/承辦|會員群|分享/.test(neutral)&&/權限|連結|可看/.test(neutral);
 const closed=/不是公開事件|沒有公開|未公開|沒有外洩/.test(neutral)&&/授權.{0,6}承辦|承辦.{0,6}授權|具名承辦/.test(neutral)&&!/誤貼|誤傳|不小心|任何人.{0,8}(?:可看|能讀|都能)|貼到公開群/.test(neutral);
 const sensitive=/過敏資訊|過敏資料|飲食禁忌|用藥資訊/.test(neutral)&&hasInfo&&/整份|全部|里辦|志工.{0,5}轉貼|家族群|傳給/.test(neutral)&&/資料|要留|表|哪個目的|共用|錯傳/.test(neutral);
 if(!pick&&!accident&&!undecided&&!closed&&!sensitive)return null;
 const gov=ref('個資法第5、6、8、12、19、20、27條及生效狀態',act);
 const regs=ref('現行個資法施行細則第22條：通知方式及內容','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050022');
 const condition=ref('指定合作及人民團體安維辦法第2、8條：事故通報',sector);
 const shared={...result('','',[],[]),direct:true,questionState:{focus:'cross-privacy-sharing'}};
 const build=(title,summary,steps,refs,more={})=>({...shared,title,summary,steps,refs,...more});
 const pause=['先限制權限、再保留必要的調查紀錄','關閉「任何人有連結都可看」，改成具名授權，或撤下公開成果及群組附件；不必為保全證據繼續公開。記下最初發布、發現、調整與通知時間、原本與之後的權限、資料欄位、可能收件範圍和可取得的存取紀錄，由少數授權者保存。'];
 const affected=['查範圍並個別通知，不廣播整份名單',notice+' 把實際侵害情形及應變措施告知受影響者；未成年請核對可通知的家長或法定代理人。沒看到下載紀錄不能直接說沒人取得。可請平台、群組管理者或受託者協助下架及查紀錄；請收件人停止使用、轉傳，必要時請刪除，但不能只靠請人刪就當沒外流。'];
 const under=['承辦通報與通知當事人分開','先通知團體負責人。'+report+' 縣級團體查原立案縣府；若補助或委託計畫另有通報條件，也分開核對。不要把完整名單、身分證、電話、附件或連結貼到公開群或這個櫃檯。'];
 const future=['之後只分享業務必要的版本','原先只告知作活動聯絡，不等於同意公開兒少相片或家長電話；另有合法依據才考慮其他用途。承辦需要原件時，用指定安全管道交必要欄位；公開版與受限原件分開。換成具名、最少權限、有期限的連結並定期盤點。'];
 if(pick==='staff'||!pick&&closed)return build('只有具名承辦可讀，不要把名單貼群組','如果確實只開給獲授權且需要處理的承辦、沒有越權或轉傳，不用廣播整份名單，也不能僅因合法交件就認定為外洩。保留誰能查看的設定與交件紀錄；發現誤傳才轉入事故處理。',[future],[gov]);
 if(!pick&&undecided){
  const base=raw.replace(/[;；]櫃檯資料分享確認:[a-z]+$/i,'');
  return build('先確認誰能看到，不必貼出原始資料','如果不確定外部能不能看，先把分享縮到具名授權人，不要等選完才關閉。只有授權人看到、誤貼會員群、任何人持連結可讀，下一步不同。',[pause],[gov],{choiceHeading:'目前誰可存取？',choices:[['staff','只有授權承辦可讀'],['group','誤貼會員群'],['public','任何人持連結可讀']].map(([k,label])=>({label,question:base+'；櫃檯資料分享確認:'+k}))});
 }
 if(pick==='group'||pick==='public'||accident){
  const isGroup=pick==='group'||/誤(?:貼|發|傳).{0,9}(?:會員|家人|家族)?群/.test(neutral)&&!access;
  const title=isGroup?'名單誤貼群組：先撤回、停止轉傳並查影響':'報名資料誤公開：先撤下公開權限，再查影響';
  return build(title,isGroup?'先撤回訊息或附件，請群組管理者限制轉傳。撤回不代表所有副本都消失；查明誰可能讀到哪些資料，依法個別通知。':'先關掉可公開讀取的連結，改成只有指定人能看；若已發布成果，先撤下含個資的版本。保留必要紀錄，讓團體查明後依法通知，不用貼出整份名單。',[pause,affected,under,future],[gov,regs,condition]);
 }
 return build('共餐資料只給需要處理的人，不轉貼整份','先問里辦或受託人要資料做什麼、依據是什麼；只給必要的欄位，不能把整份過敏名單轉貼到家族群。若資料已經誤傳，先撤回、停用連結並查影響。',[
   ['先區分必要聯繫和新用途','安排飲食，只讓需要的人知道必要的餐點限制；核對法定任務、告知、同意與委託關係，不能用共餐聯繫的目的推定可對外共用。若資訊屬病歷、醫療等個資法第6條類別，還需確認有無法定例外。'],
   ['按目的及保存義務保管','授權要限人、限欄位，保留誰有權查閱的紀錄。用途消失後，核對法定或計畫保存義務，再停止不必要使用、刪除或去識別。'],['如果真的誤傳',contain+' '+notice]
 ],[gov,regs]);
}
const freeIncidentChoices={below:'已確認未滿1,000筆',over:'已確認達1,000筆',unknown:'筆數還不確定'};
function routeCoopIncident(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 const resets=/^(?:那我)?(?:改問別的|換個問題|換一題|換題|另外一題|另問|新題)[,。;:!?]?/;
 const reset=resets.test(raw);
 const t=raw.replace(resets,'');
 if(!t||t.length>800||/信用合作社|信用社|信合社|長照機構|工業同業公會|商業同業公會/.test(t))return null;
 const select=t.match(/^合作社個資筆數確認:(below|over|unknown)$/)?.[1];
 if(select&&(!prior?.coopIncident||reset))return null;
 const data=/社員(?:大會(?:的)?|聯絡)?(?:檔(?:案)?|文件|名冊|名單|資料)|個[人]?資[料]?|個資事故|個資事件/;
 const event=/誤寄|寄錯|發錯|寄給錯的人|寄給別社|錯寄|誤傳|錯傳|傳錯|貼錯|外洩|外流|洩漏|轉傳出去|轉了出去|個資事故|個資事件/;
 const noEvent=/沒有(?:傳|寄|外洩|發生|涉及)(?:任何|任何人|個人資料|社員資料|個資|名冊|檔案|個資事件)|沒傳(?:任何)?(?:個人資料|個資)|沒有外流|不是.{0,5}(?:外洩|個資事故)/.test(t)&&!/(?:但|卻|不過|後來).{0,25}(?:寄錯|誤寄|外流|誤傳)/.test(t);
 const positive=t.replace(/(?:不是|並非|不屬於)(?:一般|普通)?(?:社區發展協會|社區協會|協會|人民團體|合作社)(?=$|[,。;:!?]|而是)/g,'');
 const mixed=/(?:合作社.{0,7}(?:與|和|及|跟).{0,7}協會|協會.{0,7}(?:與|和|及|跟).{0,7}合作社).{0,8}(?:都|雙方|各自)/.test(positive);
 const ownsCoopData=/合作社/.test(positive)&&(/社員/.test(positive)||!/(?:協會|社會團體|人民團體).{0,35}(?:誤寄|寄錯|誤傳|外洩|外流).{0,22}合作社/.test(positive));
 const accounting=/決算|帳冊|帳簿|財務報表|收支報告|會計附件/.test(positive);
 const attached=/附(?:了|上|件|有)|夾(?:帶|在)|整(?:批|份)|包在|內有/.test(positive);
 const personal=/電話|手機|住址|地址|聯絡|通訊|借款明細|身分證|帳號|個資|風險清單/.test(positive);
 const sentToGroup=/寄給|發給|分享到|傳給|寄出|發出|貼出|貼到|上傳/.test(positive)&&/全體社員|所有社員|社員群|會員群|他人|不該看/.test(positive);
 const actualAccess=/已(?:經)?撤回|有人(?:已)?下載|有人打開|已(?:經)?被下載|收到了|不小心|誤附|外流|洩漏|誤寄|寄錯/.test(positive)&&!/(?:沒有|還未|尚未|並未)(?:外流|下載|寄出|發送|傳出)/.test(positive);
 const attachedBook=ownsCoopData&&!mixed&&accounting&&attached&&personal&&sentToGroup&&actualAccess&&!noEvent;
 const ordinary=ownsCoopData&&!mixed&&data.test(positive)&&event.test(positive)&&!noEvent||attachedBook;
 const follow=!reset&&!!prior?.coopIncident&&!noEvent&&
  /^(?:那|如果|所以|若|後來|補充|更正|我們|廠商|已經|我已|查到|只|剛|已查出)/.test(t)&&
  /連結|分享權限|分享停|撤回|誰刪|刪除|重發|查帳|原始帳|轉傳|寄錯|誤寄|筆|通知(?:他們|本人|誰|對方|當事人)?|找本人|通報|報縣府/.test(t)&&
  !/理事會|社員大會|選舉|開會|選務|投票|改選|捐款/.test(t)&&(!/決算/.test(t)||prior?.attachedBook&&/重發|個資|刪除|原始帳|查帳|附件|筆|通知/.test(t))&&
  !/^(?:那|所以|如果)?(?:我們)?(?:是|改問)一般協會/.test(t);
 if(!select&&!ordinary&&!follow)return null;
 const continuation=Boolean(select||follow&&!ordinary);
 const hasBook=attachedBook||Boolean(continuation&&prior?.attachedBook);
 const countText=hasBook?t.replace(/(?:平時|原本|平常|全社|系統)(?:就|總共|共|約)?(?:保有|存有|保存|有|共)?[^,。;!?]{0,12}?[一-鿿\d,]+筆/g,''):t;
 const counts=[...countText.matchAll(/([0-9][0-9,]{0,8}|一千[二兩]百|一千五百|一千|八百|六百)筆/g)].map(x=>({'一千二百':1200,'一千兩百':1200,'一千五百':1500,'一千':1000,'八百':800,'六百':600}[x[1]]??Number(x[1].replace(/,/g,''))));
 const uncertain=/還在清點|不知道.{0,20}筆|不確定.{0,22}筆|大約|估計|估有|可能(?:有)?[0-9一六八]|千筆還是一千人|(?:要看|怎麼算).{0,16}(?:筆|人)|(?:還是|或者).{0,6}筆/.test(t)||counts.length>1;
 const count=uncertain?null:counts.length===1?counts[0]:null;
 const fewer=/未滿|不到|低於|未達/.test(t)&&/(?:千|1000|1,000)筆/.test(countText)&&!uncertain;
 const openScope=typeof module!=='undefined'&&module.exports?require('./meeting-data-incident.js').incidentScopeStillOpen:root.verifiedIncidentScopeStillOpen;
 const scope=select||(openScope?.(t)&&(fewer||count!==null&&count<1000)?'unknown':!uncertain&&(count!==null||fewer)?(fewer||count<1000?'below':'over'):uncertain?'unknown':continuation?prior.scope:'unknown');
 const closed=/已.{0,8}(?:關|撤回|停掉|停用)|只.{0,4}關|關掉|關連結|按撤回/.test(t)||Boolean(continuation&&prior?.closed);
 const authority=/(?:屏東.{0,8}(?:立案|登記)|屏東縣政府(?:登記|立案))/.test(t)||Boolean(continuation&&prior?.authority);
 const cutoff=scope==='over'?'若已確認事故達1,000筆、且適用內政部安維辦法，應自發現後72小時內書面通報主管機關，不等廠商查完。':scope==='below'?'若已確認未滿1,000筆，未達這項安維辦法的書面通報門檻；不等於不用依法通知受影響的人，也要查有沒有其他適用義務。':'筆數不確定或可能達1,000筆，立即清點並向主管機關確認。適用安維辦法時，達1,000筆自發現後72小時內書面通報，不從廠商交紀錄那天算。';
 const intro=closed?'關連結或撤回信件只是止損，不代表其他副本消失，也不會免除後續通知。':'先限制存取，請錯收件者停止使用和轉傳，並由合作社與廠商保留必要紀錄。';
 const bookSteps=[
  ['原始帳和外寄附件分開處理','不要重發原PDF。立即把不必要附件撤下、撤權，請誤收者停止轉傳及移除非授權副本；合作社另由有權人員保存應依法留存的原始會計帳證和必要事故證據。有人請求刪除，依個資法第11條逐項核對是否應刪、停止利用或因法定及必要原因限權保存，不為了止損銷毀帳證，也不為保全讓公開副本一直留著。'],
  ['社員能依法查閱，不等於寄出完整附件','合作社法第35至37條規定的書類，社員與合作社債權人可依規查閱。核實身分和法定範圍，安排有權閱覽；另做不含多餘電話、住址或借款資料的分送版，不能因一份可以依法查閱就把其他附件整批發給所有人，也不要用不必要遮蔽妨礙法定查閱。先核對正確版本、用途、對象，再決定是否重發。']
 ];
 return {...result(hasBook?'合作社決算附件誤寄：先止擴，原始帳證和外寄副本分開':'合作社寄錯社員資料：先止損，再分開通知和通報',intro+' '+cutoff,[
  ['先去找誰、保留哪些證據','合作社立即通知內部負責人並督促受託廠商查明。請錯收及後續收件者停止存取、使用或轉傳，依事件處理程序協助移除非授權副本；由有權承辦留好發現時間、實際寄送與收件範圍、檔案欄位／版本、權限、存取及應變紀錄。不必重新傳送原檔來蒐證。'],
  ...(hasBook?bookSteps:[]),
  ['主管機關通報：看事故受影響的資料筆數',cutoff+' 門檻是這次事故受影響的資料筆數，不等於平時保存的筆數、寄送次數或直接用人數代算；有重複或轉傳期間不清楚時，記下計算依據向主管機關核對。'+(authority?'屏東縣級登記的合作社向屏東縣政府通報。':'縣級登記的合作社向登記的縣（市）政府；屏東縣級登記向屏東縣政府。不確定先查登記機關。')],
  ['當事人通知和通報分開，不公開名冊',notice+' 由合作社負責安排及時以適當方式告知受影響個人的事實與已採措施；也要與廠商分工。不把公開名冊、身分資料、帳號或原檔當成通知，不上傳到小屏。']
 ],[ref('個資會：現行個資法第12條及生效對照',law),ref('個資法施行細則第22條','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050022&flno=22'),ref('指定合作及人民團體安維辦法第2、3、8及20條',sector),...(hasBook?[ref('合作社法第35至37條：應備書類及查閱', 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112'),ref('個資法第11條：刪除或停止利用',act)]:[])]),direct:true,privacyIncidentContext:{type:'coop',coopIncident:true,scope,closed,authority,attachedBook:hasBook},
  ...(scope==='unknown'&&!select?{choiceHeading:'目前能確認受影響多少筆嗎？',choices:Object.entries(freeIncidentChoices).map(([key,label])=>({label,question:'合作社個資筆數確認:'+key}))}:{})};
}
function earlyCoopGroupDisclosure(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>800||!/普通合作社|一般合作社|我們合作社|本社/.test(t)||!/社員(?:大會(?:的)?)?(?:聯絡)?(?:名冊|名單|個資|資料)/.test(t))return null;
 const incident=/(?:錯傳|誤傳|誤貼|貼錯|傳錯|不小心(?:傳|貼)|將.{0,24}誤貼).{0,16}(?:外部|群組|外人|陌生人|非社員)/;
 const positive=t.replace(/(?:沒有|還沒|尚未|從未|未曾|不是)(?:真的|已經)?(?:錯傳|誤傳|誤貼|貼錯|傳錯|貼出|對外|傳到群組|寄出)/g,'');
 if(!incident.test(positive)||/如果|假設|假如|打算|還沒傳|尚未傳|未曾傳|只是準備|信合社|信用合作社/.test(positive))return null;
 const canonical=positive.replace(/不小心(?:傳|貼)|貼錯|傳錯|錯傳|誤貼/g,'誤傳');
 const a=routeCoopIncident(canonical);
 if(!a)return null;
 const fit=text=>text.replaceAll('並由合作社與廠商保留必要紀錄','並由合作社保留必要紀錄').replaceAll('並督促受託廠商查明','；如涉及受託廠商，再督促其配合查明').replaceAll('也要與廠商分工','若有受託廠商，另明確分工');
 return {...a,summary:fit(a.summary),steps:a.steps.map(([title,body])=>[title,fit(body)])};
}
function route(q,previous){
 const raw=String(q||'').normalize('NFKC').trim();
 const match=raw.match(/^個資事故類型確認[:：](group|coop|care|other)$/);
 const t=raw.replace(/[,，\s]/g,'');
 const explicit=/個人資料保護法|個資法/.test(t);
 const article=/(?:第|§|、|及|與)(?:12|27|48|20(?:-1|條之1|之一))(?![0-9-])|(?:第)?(?:十二|二十七|四十八)條|第二十條之一/.test(t);
 const directCitation=explicit&&article&&!/施行細則|第\s*\d+[項款]/.test(t);
 const info=/個資|個人資料|名[冊單]|社員資料|會員資料|長照資料|電話資料/.test(t);
 const incident=/外洩|洩漏|被竊|誤寄|寄錯|寄給陌生人|誤傳|被.{0,8}下載|有人下載|個資事故|個資事件|誤.{0,12}(?:公開|傳到)|名冊.{0,12}(?:外流|外洩)/.test(t);
 const follow=!!previous&&t.length<=40&&/^(?:如果|那|所以|若|後來|更正|補充|查出|已查出|超過|恰好|正好)/.test(t)&&/筆|要通報|要通知|貼到群組/.test(t)&&!/換題|另外一題|投票|選舉|改選|開會/.test(t);
 if(!match&&!directCitation&&!(info&&incident)&&!follow)return null;
 if(directCitation&&!incident&&!follow){
     return result('個資法：查現行條文，不把未施行版本當成現行',version,[[ '通知當事人',notice],['裁罰須核對事實',fine]],[ref('個資保護委員會籌備處：現行與未施行條文對照',law),ref('全國法規資料庫：生效狀態',act)]);
 }
 const pos=t.replace(/(?:並?不是|不屬於)(?:一家|一般|長照法人|人民團體|社區發展協會|協會|合作社|儲蓄互助社|私立(?:長照|日照)(?:機構)?)?/g,'').replace(/(?:用|照|套)(?:同樣的)?人民團體(?:的)?(?:門檻|規定)/g,'');
 const careOrg=/私立.{0,6}(?:日照|長照|住宿)|日照機構|日照中心|住宿式(?:長照|機構)|綜合式.{0,8}長照/.test(pos);
 const groupOrg=/協會|人民團體|社會團體|社團/.test(pos);
 const coopOrg=/合作社|儲蓄互助社/.test(pos);
 const type=match?match[1]:follow?previous.type:careOrg&&!groupOrg&&!coopOrg?'care':groupOrg&&!coopOrg&&!careOrg?'group':coopOrg&&!groupOrg&&!careOrg?'coop':'other';
 const county=follow||match?!!previous?.county:/縣立案|縣府立案|縣政府立案|縣級|屏東縣府.{0,8}立案/.test(t);
 const pth=follow||match?!!previous?.pth:county&&/屏東/.test(t);
 const residential=follow||match?!!previous?.residential:/住宿式|夜間住宿|設有住宿/.test(pos)&&!/不住宿|無住宿|沒有住宿|純日照|只做日照/.test(t);
 const ctx={type,county,pth,residential};
 const main=[ref('個資法現行及未施行條文對照：第12、27、48條',law)];
 const basic=[['先止損、保留紀錄',contain],['誰要被通知',notice],['查生效狀態再判斷',version],['是否裁罰',fine]];
 if(type==='group'||type==='coop'){
   const where=county?(pth?'這是屏東縣立案團體，請向屏東縣政府通報，縣府收到後副知中央。':'這是縣（市）立案團體，請向立案縣（市）政府通報；如在屏東立案，就是屏東縣政府。縣（市）政府收到後副知中央。'):'縣（市）層級請通報該縣（市）政府；全國層級請核對中央主管機關，不確定先查立案或登記機關。';
   const parser=typeof module!=='undefined'&&module.exports?require('./meeting-data-incident.js'):null;
   const state=(parser?.incidentRecordThreshold??root.verifiedIncidentRecordThreshold)?.(raw);
   const threshold=state?(parser?.reportingThresholdLine??root.verifiedReportingThresholdLine)?.(state):'';
   const head=state?.tier==='over'&&state.count===1000?'正好1,000筆也達門檻。':threshold?threshold+' 通報門檻不取代查明後依法通知。 ':'若這次事故確認不到1,000筆，就不到本辦法的書面通報門檻；仍須按事故查明後依法通知。';
   const summary=head+report+' 如依法需要通報：'+where;
   return result('名冊外洩：先止損，依受影響筆數判斷通報',summary,[basic[0],basic[1],['安全維護計畫',plan],['外包仍要監督並留紀錄','委託處理不等於把責任交出去。依辦法第18、20條，保留管理、使用及應變相關紀錄並監督受託者；適用第18條的軌跡、證據及紀錄通常至少五年，法令或契約另有規定者從其規定。'],...basic.slice(2)],[...main,ref('內政部指定合作及人民團體類安全維護管理辦法：第2、4、8、18、20條',sector)],{privacyIncidentContext:ctx});
 }
 if(type==='care'){
   return result('長照名單外洩：先查許可類型，不套用人民團體門檻',residential?'私立住宿式長照機構，或設有住宿式服務的私立綜合式長照機構，依其安維計畫實施辦法第10條於發現後72小時內通報地方主管機關並副知中央。':'純日間照顧不能直接套用人民團體的1,000筆門檻；私立長照安維辦法的72小時規定限住宿式或設有住宿式的綜合機構。若不確定是哪一類，立即向許可主管機關確認適用規定，不要等待筆數查清才聯繫。',basic,[...main,ref('私立長期照顧服務機構安維計畫實施辦法：第2、10條',care)],{privacyIncidentContext:ctx});
 }
 return result('先控制外洩，再按組織類型確認通報規定','現在可以先停用分享、保留事證並通知內部負責人；不要等待網站判斷才處理。通知誰及要不要通報，應分別核對，通報門檻不能跨用。',basic,main,{privacyIncidentContext:ctx,...(match?{}:{choiceHeading:'哪一類組織持有這些資料？',choices:rows.map(([id,label])=>({label,question:'個資事故類型確認:'+id}))})});
}
// Route specific incidents involving a wrongly addressed message or attachment
// before ordinary notice, fundraising, or election questions.
function routeWrongRecipient(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!raw||raw.length>860)return null;
 const t=raw.replace(/(?:不是|並非)(?:一般|普通)?(?:協會|社會團體|合作社)(?=$|[,、;。?!]|而是)/g,'');
 const scope=t.match(/(?:普通合作社|一般合作社|我們合作社|一般協會|普通協會|一般社會團體|社區發展協會|本協會)/)?.[0];
 if(!scope||/信用合作社|信合社|長照機構|商業公會|工業公會|(?:與|和|跟)(?:一般|普通)?(?:協會|合作社)無關/.test(t))return null;
 const coop=/合作社/.test(scope);
 const data=/(?:會|社)員(?:名冊|名單|個資|資料|聯絡清單|電話清單)|電話清單|姓名(?:及|和|、|與)?(?:住址|地址|電話|手機)|身分證(?:字號)?|個人資料|個資|(?:捐款|捐贈)收據.{0,28}(?:姓名|地址|住址|電話)|(?:姓名|住址|地址|電話).{0,15}(?:收據|附件)/;
 const event=/(?:會|社)員(?:資料|名冊|名單).{0,12}(?:寄錯了?|傳錯了?|誤寄|誤傳)|(?:誤寄|寄錯|錯寄|發錯|誤發|傳錯|誤傳)(?:附件|檔案|檔|人|對象|收件人|地址|郵件|信件|信|資料|名冊)|(?:誤寄|錯寄|寄|誤傳|傳)(?:了|出|出去|給|到)*(?:錯(?:的)?人|錯對象|別人|外部|不相干|不相關|陌生人|不該收到)|(?:附錯|誤附|夾錯).{0,19}(?:寄|發|送|轉傳)|(?:有人|收件人).{0,8}(?:下載|打開).{0,14}(?:寄錯|誤寄|錯寄)/;
 if(!data.test(t)||!event.test(t))return null;
 const knownActual=t.split(/[,;。?!]/).some(segment=>event.test(segment)&&!/尚未|還沒|還未|並未|沒有.{0,4}(?:寄|傳|發|送)|未曾|沒(?:有)?真的|差點|假如|假設|萬一|如果|若不小心|打算|擔心|準備/.test(segment));
 if(!knownActual)return null;
 const rest=t.replace(/(?:不是|並非)一?般?(?:協會|合作社)/g,'');
 if(/合作社.{0,6}(?:和|與|跟|及).{0,8}協會|協會.{0,6}(?:和|與|跟|及).{0,8}合作社/.test(rest))return null;
 const known=(coop?routeCoopIncident(t+'；本社社員資料已誤寄外部'):route(t+'；個資誤寄',null));
 const independentScope=known?.privacyIncidentContext?.type;
 if(independentScope&&independentScope!==(coop?'coop':'group'))return null;
 const parser=typeof module!=='undefined'&&module.exports?require('./meeting-data-incident.js'):null;
 const state=(parser?.incidentRecordThreshold??root.verifiedIncidentRecordThreshold)?.(t);
 const tier=coop?known?.privacyIncidentContext?.scope:state?.tier;
 const reportLine=tier==='over'?'已確認這次受影響達1,000筆；適用內政部安維辦法時，自發現後72小時內書面通報主管機關。':tier==='below'?'已確認受影響未滿1,000筆，未達這項辦法的事故書面通報門檻；仍應查明後依法通知當事人，也要核對其他適用規定。':'不要猜筆數或等下次開會。適用內政部安維辦法時，事故達1,000筆，自發現後72小時內書面通報主管機關。先立即清點並確認規定。';
 const receipt=/(?:捐款|捐贈)收據/.test(t);
 return {...result(coop?'合作社誤寄社員資料：先阻止轉傳':'協會誤寄含個資附件：先阻止轉傳',
  '現在先撤回或停權，請錯收者停止使用、不要再轉傳。不必等下一次開會，也不能只請對方刪除就當處理完。',[
  ['先止擴，再保管必要證據','如可撤回就先撤回，或撤銷連結權限；請錯收者停止使用與轉傳、依處理程序移除非授權副本，並請其確認。保留發現及寄送時間、錯收對象範圍、欄位、存取或轉傳情形、應變及聯繫紀錄，由有權的人保存。'+(receipt?'合法留存的捐款收據與原始帳證不要因事故銷毀；撤下的是誤寄副本。':'不要為了追查又把原始名冊寄一次。')],
  ['查清受影響者，再個別通知',notice+' 用適當方式告知受影響個人實際侵害情形和已採措施；不要等下次大會，不把姓名、電話、住址或整份名冊貼到群組公告，也不要上傳到本站。'],
  ['向主管機關通報是另一件事',reportLine+' 縣級團體以原立案或登記機關為準，在屏東縣立案或登記就向屏東縣政府核對。']
 ],[ref('現行個資法第12條及未施行修正對照',law),ref('個資法施行細則第22條：通知方式及內容','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050022&flno=22'),ref('指定合作及人民團體安維辦法第2、8條',sector)]),direct:true,privacyIncidentContext:known?.privacyIncidentContext??{type:coop?'coop':'group'}};
}
function routeWelfarePrivacy(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const welfare=/(?:社福|社會福利|申請福利|福利申請|福利補助|社會救助|急難救助|中低收入|低收入戶|身心障礙補助|身障補助|兒少扶助|兒童扶助|家訪紀錄|個案轉介)/;
 const risk=/(?:診斷|病歷|就醫|家訪|個案資料|個案名冊|孩子資料|未成年|小孩|姓名|手機|個資|身分證|證件|戶籍|存摺|帳戶|銀行|財產|相片|照片|文件|附件)/;
 const channel=/(?:這裡|這邊|本站|本網站|這個櫃[台臺檯]|數位櫃[台臺檯]|櫃[台臺檯]|小屏|聊天|後[端台臺]|機器人|AI|人工智慧|問題回報)/i;
 const share=/(?:上傳|輸入|貼(?:上|進|到)?|填(?:進|入)?|附(?:上|件)|傳(?:給|到|給)|提交|提供|丟|轉給|給AI|送出|直接辦)/i;
 if(!t||t.length>900||!welfare.test(t))return null;
 if(/(?:沒有要|不用|不想|不要|不打算)(?:上傳|傳資料|輸入個資).{0,12}只(?:問|想問|是問)(?:協會|公會|合作社|會員大會|理事會)/.test(t))return null;
 if(!(channel.test(t)&&((risk.test(t)&&share.test(t))||/(?:上傳|這裡.{0,5}申辦|直接辦|送給.{0,5}AI|交給.{0,5}後端)/i.test(t))))return null;
 return {direct:true,category:'社福申請｜個資安全',title:'社福申請資料，請不要上傳到小屏',
  summary:'不要在小屏、問題回報或聊天 AI 上傳個案資料。這裡是人民團體會務諮詢櫃檯，不受理個人社福申請，也不是社福文件的正式收件管道。',
  steps:[['哪些資料不要貼在這裡','包括姓名、電話、身分證或戶籍資料、診斷與病歷、家訪紀錄、兒少及家庭資料、可識別身分的照片、財產明細、存摺和帳號。不要在問題回報附原件，也不要轉給後端 AI。若只想詢問流程，只說福利項目，不提供個資或文件。'],
   ['去哪裡辦','已有轉介或承辦社工的，先向該社福單位確認受理機關和正式、安全的送件方式。不確定要找誰，可以撥衛福部 1957 福利諮詢專線；由專線協助查明對應福利項目及地方受理窗口。請只把必要文件交給正式受理單位。']],
  refs:[ref('衛福部1957福利諮詢及轉介','https://www.mohw.gov.tw/cp-2704-85382-1.html'),ref('個人資料保護法第6、19、20條',act)],
  questionState:{focus:'welfare-privacy-safety',domain:'privacy-incident'},notes:[],actions:[]};
}
function routeAmendmentVersion(q){
 const t=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>365||!/(?:個資法|個人資料保護法)/.test(t))return null;
 const namedRevision=/(?:民國)?114年11月11日|2025(?:年11月11日|[-/]11[-/]11)|個資法.{0,10}(?:最新|新修正|新法)|(?:最新|新修正|修正草案).{0,10}個資法/.test(t);
 const article12=/(?:個資法|個人資料保護法)(?:的|修正後|新版|新法|修正|條文){0,4}第?(?:12|十二)條/.test(t);
 const timing=/生效|施行|現行|何時上路|已(?:經)?上路|修正草案|公布.{0,6}(?:當天|當日|就)/.test(t);
 const draft=/草案/.test(t);
 const group=/一般協會|普通協會|一般社會團體|我是.{0,6}協會/.test(t)&&!/合作社|信用社|信合社|公會|工會|農會|漁會/.test(t);
 const sharing=/(?:貼|傳|放|分享|轉發).{0,9}(?:群組|社群|網路)|(?:群組|網路).{0,10}(?:完整|整份|電話|簽名|名冊)/.test(t)&&/名單|名冊|電話|簽名|地址|個資|個人資料/.test(t);
 const rawEvent=t.replace(/(?:沒有|並未|尚未|還沒|不是|並非)(?:真的)?(?:寄錯|誤寄|誤傳|外洩|洩漏|外流|寄出|傳出)/g,'');
 const incident=/寄錯|誤寄|錯寄|誤傳|誤發|外洩|洩漏|外流|不慎.{0,9}(?:寄錯|傳錯|發錯)/.test(rawEvent);
 if(!(article12&&timing||namedRevision&&timing&&/114年11月11日|2025(?:年11月11日|[-/]11[-/]11)/.test(t)&&!/第[0-9一二三四五六七八九十]+條/.test(t)||draft&&group&&sharing))return null;
 if(/第(?:51|27|20)[-之]/.test(t)&&!article12)return null;
 const status='截至民國115年12月4日官方資料：民國114年11月11日公布的個人資料保護法第12條修正，施行日期須由行政院另定，官方頁仍標示日期未定。公布當日不是生效日。之後以官方生效狀態為準。';
 const refs=[ref('全國法規資料庫：修正公告與生效狀態',act),ref('全國法規資料庫：修正前有效版本第12條','https://law.moj.gov.tw/LawClass/LawOldVer.aspx?pcode=I0050021')];
 const steps=[];
 if(group&&/查|看|翻|閱覽/.test(t)&&/(?:理事會|監事會|會員大會).{0,6}(?:紀錄|記錄)/.test(t)){
  steps.push(['會員可以向協會查閱會議紀錄','在籍會員可向協會約看依法留存的會議紀錄，說明要看哪次會議與哪項議案；單純約查不必等主管機關回函。']);
  refs.push(ref('人民團體會務輔導辦法第12條：會員查閱','https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'));
 }
 if(sharing)steps.push(['可查閱不代表可以把他人個資貼群組','不要把完整簽名、電話或可識別個人的附件整份轉傳。先核合法利用依據和必要範圍；要說明決議時，可用遮蔽無關欄位的版本。草案或尚未施行的修法不是公開個資的依據。']);
 if(incident){
  steps.push(['先撤回或停用分享權限，再查明範圍',contain]);
  steps.push(['通知當事人和通報主管機關分開',notice+' 通知內容可說明實際侵害及應變措施；團體應另核所屬行業、受影響範圍與是否有現行通報義務，不從未施行的新法猜期限。']);
  refs.push(ref('現行個資法施行細則第22條：通知對象及內容','https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050022'));
 }
 const summary=incident?'如果表格確實誤寄，先撤回或停用連結、請錯收者不要轉傳並保全必要紀錄。'+status:sharing?'不要因修正草案或查閱權，就把他人完整個資貼到群組。'+status:status;
 return {...result('個資法公布日不等於生效日',summary,steps,refs),direct:true};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,routeSharing,routeWelfarePrivacy,routeCoopIncident,routeWrongRecipient,earlyCoopGroupDisclosure,routeAmendmentVersion};return}
root.verifiedPrivacyAmendmentVersion=routeAmendmentVersion;
root.verifiedPrivacyIncidentGuidance=route;
root.verifiedCoopDataIncident=routeCoopIncident;
root.verifiedWrongRecipientIncident=routeWrongRecipient;
root.verifiedEarlyCoopGroupDisclosure=earlyCoopGroupDisclosure;
root.verifiedPrivacyInfoSharing=routeSharing;
root.verifiedWelfareApplicationPrivacy=routeWelfarePrivacy;
})(typeof window!=='undefined'?window:globalThis);
