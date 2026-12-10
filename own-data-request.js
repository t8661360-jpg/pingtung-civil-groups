(function(root){
'use strict';
const law=n=>({title:'個人資料保護法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050021&flno='+n});
const impl={title:'個人資料保護法施行細則第19條：更正適當釋明',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=I0050022&flno=19'};
const keep={title:'社會團體財務處理辦法第21條：會計憑證保存',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=21'};
const report={title:'內政部指定合作及人民團體類非公務機關個資事故通報',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0020085'};
const coopAct=n=>({title:'合作社法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050112&flno='+n});
function ownCoopShares(q,last,priorIncident){
 const follow=/^(?:那|更正|補充|所以|如果|我說錯)/.test(q);
 if(/^(?:換題|換一題|換個問題|另問)|信用合作社|信合社|(?:不是|並非)(?:一般|普通)?合作社|(?<!不是)(?:協會|社會團體|公會)/.test(q))return null;
 const stated=/合作社|社員/.test(q);
 if(!stated&&!(follow&&(last?.coopShares||priorIncident?.coopIncident)))return null;
 const clauses=q.split(/[,，。；;！？!?]|不過|但是|然而/).filter(Boolean);
 const noSent=/(?:沒(?:有)?|尚未|未曾|並未)(?:把[^,，。；;]{1,12})?(?:寄出|發出|傳出|傳出去|誤傳|寄錯|公開|外洩|外流|貼出)/;
 if(clauses.some(c=>!noSent.test(c)&&/(?:已經|已|誤|被|不小心|真的|確定|有).{0,14}(?:傳錯|誤傳|寄錯|誤寄|外洩|外流|傳出去|貼到|公開群|被下載)|(?:外人|未授權者).{0,8}(?:收到|取得|下載|看見)|(?:撤回|刪文).{0,8}(?:連結|群組)/.test(c)))return null;
 if(priorIncident?.coopIncident&&!stated&&!clauses.some(c=>noSent.test(c))&&!last?.coopShares)return null;
 const unrelated=clauses.some(c=>!/(?:不是(?:要)?查|也不(?:要|查)|不要(?:看|查|抄)?|沒有要查|免附)/.test(c)&&/退還|領回|退股|退社|出社|清算|增資|抵銷|債權人|監事.{0,6}(?:查|審核)|原始憑證|整本|名冊全本/.test(c.replace(/(?:不想|不打算|沒有要|不需要|不是要|不考慮|不會|不必|不辦|不)(?:申請)?(?:退社|退股|出社)/g,'')));
 if(unrelated)return null;
 const ownShare=/(?:自己|本人|我的|我本人).{0,19}(?:股金|股款|社股|股數|繳款|幾股|繳了哪些款)|(?:股金|股款|社股|股數|名簿).{0,16}(?:自己的|我自己|本人|漏登我)|我(?:去年|到底|個人|以前)?繳(?:了)?(?:多少|幾筆).{0,8}(?:股金|股款|社股)?/.test(q);
 const proof=!!last?.coopShares&&follow&&/收據|匯款|證明/.test(q)&&/不見|遺失|沒有|補|怎麼/.test(q);
 if(!proof&&(!ownShare||!/(?:核對|確認|查|看|漏登|少記|更正|補正|有沒有記對|少一筆|填表)/.test(q)))return null;
 const corrected=clauses.some(c=>noSent.test(c));
 return {direct:true,guarded:true,title:'查自己的社股和已繳股款，不用先退社',category:'合作社｜本人股款查閱與更正',
 summary:proof?'收據不見，仍可先請合作社按你的身分、繳款時間與金額核對；有轉帳或扣款紀錄可作為協助核對的資料。':'請向合作社查閱社員名簿中你自己的認股日期、股數、已繳金額和繳款日期。有漏登就提出更正，不必申請退社或申請退還股金。'+(corrected?' 依你更正的情況，沒有把資料送出，不按已外洩處理。':''),
 steps:[['先請合作社核對你自己的紀錄','透過合作社的正式管道核對身分，註明想查的年度及欄位；有原收據或轉帳紀錄可出示，沒有也可以提供約略日期與金額請合作社先查。是否有固定表單，向該社確認。不要在公開群組貼證件或完整銀行資料。'],
 ['金額或筆數不對就另提出更正','說明哪筆、何時繳付及差異，請合作社核對名簿與帳務紀錄後補登或更正；留存收件紀錄，不要求直接重寫應予保存的原始憑證。'],
 ['自查與更正有不同的處理期限','如依個資法正式提出本人資料請求，查閱或提供複製本應於15日內作成准駁；更正或補充為30日。必要時可以依法延長並書面說明。']],
 refs:[coopAct(35),coopAct(37),law(3),law(10),law(11),law(13)],subjectAccessContext:{own:true,coopShares:true},questionState:{focus:'verified-own-coop-shares'}};
}
function ordinaryContact(q,last){
 const softened=q.replace(/(?:也)?(?:不是在問|不是問|不是要|不是|不用|不想|沒有要|不查|不看)(?:查(?:閱|詢)?|要|看|拿|問)?(?:別人的|其他人的|全體(?:會員)?(?:的)?)?(?:全體名冊|整份名冊|會員名冊|名冊|名單|會址|電話簿)/g,'');
 if(/^(?:換題|換個問題|換一題|另問|新問題)|公會|合作社|信合社|工會|社區發展協會|本會(?:的)?地址|搬會址|遷址|全體(?:會員)?(?:名冊|名單)|整(?:份|本|批).{0,8}(?:名冊|資料)|會議紀錄|股金|監事查帳|(?:縣府|公所|主管機關).{0,12}(?:持有|留存|公開|申請)/.test(softened))return null;
 const assoc=/協會|社會團體/.test(softened);
 const follow=last?.ordinaryPrivateContact&&/^(?:那|所以|更正|補充|如果|我只要|我只想)/.test(softened);
 if(!assoc&&!follow)return null;
 const field=/手機|電話|通訊(?:住址|地址)|郵寄(?:住址|地址)|聯絡(?:住址|地址|資料|資訊)|住址|地址|我的(?:個資|資料)|本人(?:個資|資料)/;
 const own=/(?:我自己的|我本人的|我的|本人(?:的)?|我自己(?:的)?|自己的|我個人(?:的)?)[^，。；？！]{0,13}(?:手機|電話|通訊|郵寄|聯絡|住址|地址|資料|個資)|(?:查|更正|修正)(?:一下)?我本人(?:的)?/.test(softened);
 if(!field.test(softened)||(!own&&!follow))return null;
 if(/會員的電話.{0,8}(?:群組|公開)|(?:已|剛|剛剛|不小心).{0,8}(?:外洩|誤寄|誤傳|外流)|遭外流|遭外洩/.test(softened))return null;
 const positive=softened.replace(/^(?:更正|補充)[，,：:]/,"").replace(/(?:不用|不想|不是要|沒(?:有)?要|不)(?:查(?:詢|閱|看)?|看|更正|改掉|修改|改)(?:原本的|原來的|舊的|自己的|我本人的|我自己的|我的|資料|電話|手機|地址|住址|[，。？！；])*?/g,'');
 const ask=!/(?:不查|不用看|不必查|不用查|不是要查|沒有要查)(?:原本|舊的|我的|自己的|本人|資料|[，。；]|$)/.test(softened)&&/(?:查|看|核對|確認|想知道|能查到|存的是|留的是|存成|留成|存哪|留哪|告訴我.{0,10}(?:電話|地址|手機)|有沒有填|申請.{0,4}(?:副本|複製本))/.test(positive);
 const fix=!/(?:不用|不是要|沒有要|不想)(?:改|更正)/.test(softened)&&/(?:改|更正|修正|補正|補充|更新|填錯|記錯|寫錯|登錯|有誤|錯的)/.test(positive);
 const timing=follow&&/幾天|多久|幾日|期限|等到|哪裡|去哪|找誰/.test(softened);
 if(!ask&&!fix&&!timing)return null;
 const read=ask||!fix&&timing&&last?.ask,edit=fix||!ask&&timing&&last?.fix;
 const summary=read&&edit?'請向保存資料的協會申請。查自己留存的電話或地址，以及更正錯誤資料，要分開提出；不必查整份會員名冊，也不是辦協會遷址。':read?'向保存資料的協會查你自己的資料即可，不用調整份名冊。受理後 15 日內作成准駁。':'請向保存資料的協會更正你的聯絡資料，不必先查整份名冊，也不是辦協會遷址。受理後 30 日內作成准駁。';
 return {direct:true,guarded:true,category:'一般協會｜本人聯絡資料',title:'向協會查閱或更正自己的聯絡資料',summary,steps:[
 ['找有權處理會員資料的會務窗口','以協會的正式聯絡方式提出，說明是哪一個欄位、要查原本資料或更正。可問能否當面核對身分；不要在小屏或會員群貼證件或其他會員資料。'],
 ...(read?[['查閱或拿複製本','按個資法提出本人資料請求，協會受理後應於15日內作成准駁；必要時最多再延15日，並書面說明。依法有不得提供的事由，才就個案處理。']]:[]),
 ...(edit?[['更正或補充','說明哪筆有誤並適當釋明，協會受理後應於30日內作成准駁；必要時最多再延30日，並書面說明。保留收件資料與答覆，不必等到換屆才能申請。']]:[])],
 refs:[law(3),law(10),law(11),law(13),impl],subjectAccessContext:{own:true,assoc:true,ordinaryPrivateContact:true,ask:!!read,fix:!!edit},questionState:{focus:'verified-own-contact-oral'}};
}
function route(input,last,priorIncident,priorMeetingIncident){
 const q=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>420)return null;
 const heldCoop=priorIncident?.coopIncident||priorIncident?.type==='coop'||(/(?:合作社|社員)/.test(priorMeetingIncident?.q||'')&&!/協會|信用合作社|信合社/.test(priorMeetingIncident?.q||''));
 const shares=ownCoopShares(q,last,heldCoop?{coopIncident:true}:null);if(shares)return shares;
 if(/(?:不是|不要|並非)(?:要)?(?:看|查閱|刪|刪除|更正)(?:我|他|本人)(?:自己|的)?(?:個人資料|個資|資料)/.test(q))return null;
 if(/已.{0,7}(?:外洩|外流|寄錯|誤寄|誤傳|傳給陌生人)|(?:誤寄|外洩|寄錯|外流|轉傳給外部)(?:給|到|了)|遭外洩|遭外流|被駭|資料被偷|[0-9]{3,}筆.{0,8}(?:廠商|誤寄|外洩)/.test(q))return null;
 const assoc=/協會|社會團體/.test(q),coop=/合作社|社員/.test(q),guild=/公會/.test(q);
 const personalContact=ordinaryContact(q,last);if(personalContact)return personalContact;
 if([assoc,coop,guild].filter(Boolean).length>1||/信用合作社|信合社|診所病歷|法院卷宗/.test(q))return null;
 const anon=/匿名財報|匿名.{0,6}(?:財務|決算|收支)|去識別.{0,8}(?:財報|財務)|沒有個資.{0,7}(?:財報|收支)|單純要求.{0,8}(?:財報|查閱)/.test(q);
 const stat=/72\s*小時|七十二小時|個資事故|通報/.test(q);
 if((assoc||coop||guild)&&anon&&stat&&/(?:只是|只想|想看|問能|要求|還沒寄)/.test(q)){
  return {direct:true,title:'申請查閱匿名財報，本身不是個資外洩',category:'會務與個資｜查閱或事故',summary:'單純提出查閱不含個資的財報，並不等於已發生個資事故，不因此啟動 72 小時通報。先確認財報是否真能防止辨識個人，以及申請人能依法或依章程查閱哪些內容。',steps:[['只有實際事故才走事故程序','如果日後發現個人資料已誤寄、外流或有其他安全事故，再依適用規則處置；不能把想查資料直接當成事故，也不把匿名報表和可識別的附表一起送出。']],refs:[law(5),law(20),report],subjectAccessContext:null,questionState:{focus:'verified-own-data'}};
 }
 const own=/(?:自[己已]|本人|我的|他的|她的|我個人|他個人|自己的|本人所)[^。？！?；;]{0,16}(?:個資|入會|姓名|名字|登記資料|資料|申請|紀錄|電話|住址|收據)|(?:名字|姓名|電話|門牌).{0,5}(?:印錯|打錯|登錯|寫錯|記錯)|(?:查詢|閱覽|查看|看|要).{0,12}(?:自己的|本人|我的|他的)(?:個人)?(?:個資|資料|入會|紀錄|申請)/.test(q);
 const intent=q.replace(/^(?:(?:換題|換一題|換個問題|另問|更正|補充|我說錯了)[：:，,。！!；;])+/,'')
  .replace(/(?:不是|不想|不要|不用|沒有要|沒要|不需要)(?:要|申請)?(?:更正|改(?:掉|資料|電話|個資|紀錄)?|補充|補正)(?:資料|個資|紀錄)?(?=[，,。；;!?！？]|$)/g,'')
  .replace(/(?:不要|沒有要|沒要|不想|不用)(?:查(?:閱|詢|看)?|閱覽|看)(?:別人|其他人|全體會員)(?:的)?(?:資料|電話|名冊)?(?=[，,。；;!?！？]|$)/g,'');
 const onlySelf=/(?:只(?:想|要|是要)?(?:申請)?(?:查(?:看|詢|閱)?|看)|(?:想|要|申請)(?:查(?:看|詢|閱)?|看))(?:一下|一下子|一查)?(?:我自己的|我自己|自己的|自己|我的|本人(?:的)?)(?:個資|個人資料|電話|聯絡資料|聯絡電話|住址|地址|姓名|名字)/.test(intent)
  &&!/(?:全體|全部|全份|整份|整本|整張|會員名冊|出席名冊|債權人|會議紀錄|財報|捐款|會計)/.test(intent);
 if(/(?:不要|不是要|沒有要|沒要|不是在|不用|不想|不必)(?:查(?:閱|詢|看)?|閱覽|看)(?:我?(?:的|本人|自己(?:的)?)|本人)(?:電話|個資|資料|聯絡資料|姓名|住址)/.test(intent))return null;
 const asks=/查閱|閱覽|查詢|看|影本|副本|複製|申請單/.test(intent)||onlySelf||own&&/(?:自己|本人|我的|我個人)/.test(intent)&&/(?:什麼方式|怎麼|如何|去哪|到哪).{0,4}查(?:看|詢|閱)?/.test(intent);
 const fix=/更正|印錯|打錯|登錯|寫錯|記錯|改掉|錯的|補充/.test(intent)||/(?:改成|申請|請求|要)(?:修改|改)(?:自己的|我的|本人)?(?:電話|資料|個資|住址)/.test(intent);
 const remove=/刪去|刪掉|刪除|刪檔|停止(?:利用|處理|蒐集)|原檔.{0,5}刪/.test(q);
 const follow=!!last?.own&&!assoc&&!coop&&!guild&&/^(?:所以|更正|那|如果|補充|其實)/.test(q)&&!/換題|換一題|另問|不是要看自己的/.test(q)&&own&&(asks||fix||remove);
 if(!(own&&(assoc||coop||guild||onlySelf)||follow)||!(asks||fix||remove))return null;
 const steps=[],refs=[law(3),law(13)];
 if(asks){steps.push(['查閱或拿本人資料的複製本','由保有資料的團體受理，先用安全管道確認申請人身分，只提供其本人資料。依法受理後 15 日內作成准駁決定；如有法定例外要具體核對，不以「退會」或「檔案已封存」作為一律拒絕理由。']);refs.push(law(10));}
 if(fix||remove){steps.push(['更正、補充或刪除要分開判斷','由保有資料的團體受理後 30 日內作成准駁決定，不必等到換屆。更正請用必要資料說明哪項內容有誤；核對後更正現行資料。刪除不是收到請求就一定刪：先核對原蒐集是否合法、目的是否消失、期限是否已滿、是否有保存義務或其他法定例外。依法須保存的原始紀錄可限制閱覽並留更正紀錄，不覆蓋或任意銷毀。']);refs.push(law(11),impl);}
 if((assoc||follow&&last.assoc)&&/會計|收據|帳|憑證/.test(q)){steps.push(['會計收據有另外的保存規定','一般社會團體的會計憑證通常從年度決算程序辦理終了後至少保存 10 年。紙本或檔案須保存，不等於可以公開或任意供其他人查閱。']);refs.push(keep);}
 steps.push(['有必要延長，要書面說明','查閱或製給複製本最多再延 15 日，更正、刪除等最多再延 30 日。請留收件資料，不要在公開聊天貼身分證影本或整份名冊。']);
 const summary=(asks&&(fix||remove)?'請求查閱自己的資料與請求更正或刪除是兩件事：受理後，查閱或取複製本是 15 日內作成准駁，更正或刪除是 30 日內。':asks?'您要查或拿複製本的是自己的資料。團體依規定受理後，應在 15 日內作成准駁決定。':'由保有資料的團體依法受理，更正或刪除的准駁期限是 30 日，不是當天一律改完或刪除。')+(stat?' 不是事故通報的 72 小時。':'');
 return {direct:true,title:'自己的個資：查閱與更正、刪除分開辦',summary,steps,refs,category:'會務與個資｜當事人請求',subjectAccessContext:{own:true,assoc:assoc||(follow&&last.assoc)},questionState:{focus:'verified-own-data'}};
}
// Data subject access and a membership contact list are different requests.
function distinguishAssociationContact(raw,last){
 const text=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 const q=text.replace(/^(?:(?:換題|另問|換個問題|新問題|更正|補充)[,。;:!?])+/,'');
 const follows=last?.thirdPartyRoster&&/^(?:那|如果|所以|補充)/.test(text)&&/遮|打碼|隱去|遮掉|遮住/.test(q)&&/給我|提供|拿|副本/.test(q);
 if(!q||q.length>320||!/協會|社會團體/.test(q)&&!follows||/合作社|公會|工會|選舉人名冊|投票名冊|縣府.{0,8}(?:持有|留存)|外洩|外流|誤傳|誤寄|寄錯|已經貼|已貼|已公開|不小心|死亡|戶籍|醫療|病歷/.test(q))return null;
 const list=/會員(?:的)?(?:名冊|名單)|全本名冊|聯絡名單|連絡名單|聯繫名單|整(?:份|本|批|套)(?:會員)?(?:名冊|名單|聯絡資料|連絡資料)|(?:其他|別的)會員.{0,9}(?:名冊|名單)/;
 const contact=/電話|手機|聯絡號碼|連絡號碼|住址|地址|住家|聯絡資料|連絡資料/;
 const negatedList=/(?:不是要|不是|不要|不用|不想|沒有要|沒要|不)(?:拿|看|查|索取|查閱|複製)?(?:整份|整本|全本)?(?:會員)?(?:名冊|名單)/g;
 const active=q.replace(negatedList,'').replace(/(?:不是|並非|沒有要|沒要|不查)(?:在|要)?(?:查閱|查|看|申請)?(?:我自己的|我本人的|我的|本人的|自己(?:的)?)(?:電話|手機|住址|地址|聯絡資料|資料)/g,'');
 const knownList=list.test(active)&&contact.test(active)&&/查|看|索取|給|傳|拿|分送|提供|複製|電子檔|下載|貼|公開/.test(active);
 if(knownList||follows){
  const mixed=/會員大會(?:的)?(?:紀錄|記錄)|會議紀錄/.test(active)&&/看|查|閱覽/.test(active);
  const steps=[];
  if(mixed)steps.push(['會員大會紀錄','現任會員可依人民團體會務輔導辦法第12條向協會查閱會議紀錄。依會議日期與議案請求；查閱權不等同任意下載或公開所有附件。']);
  steps.push(['先分依法查閱與交付副本','請向協會說明查閱目的和需要欄位，由協會核對申請人身分、適用依據及必要範圍。可依法查閱時，不等於可取得整份電子檔。電話、住址等欄位不需要就不要提供；如有法定查閱或揭示的欄位，依該規定處理，不能一律刪掉。']);
  steps.push(['不要把名冊轉貼到公開群','遮住住址也不代表其餘資料可不受限制提供。要看剩餘欄位能不能辨識、目的、法定依據與可接觸的人；沒有依據，不寄整份，不貼公網。不要把原始名冊貼在小屏。']);
  return {direct:true,category:'協會會務｜會員名冊與個資',title:mixed?'大會紀錄可以依法查閱，整份會員名冊不等於可下載':'會員身分不等於可索取全份電話與住址',summary:mixed?'大會紀錄先向協會依法查閱；會員名冊的查閱、交付副本和公開，要另外判斷，不能直接取得或上網分享全份。':follows?'可以請協會評估提供限於必要欄位的版本，但遮住住址不等於一定能交出整份名冊。':'不能只憑會員身分要求協會把其他會員的完整電話、住址電子檔交給你。若有法定查閱依據，按目的與必要範圍請協會安排。',steps,
   refs:[law(5),law(19),law(20),...(mixed?[{title:'人民團體會務輔導辦法第12條：查閱會議紀錄',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0020094&flno=12'}]:[])],subjectAccessContext:{thirdPartyRoster:true},questionState:{focus:'cross-association-contact-list-scope'}};
 }
 if((/本人|自己的|我的|我(?:會員)?資料裡/.test(active))&&contact.test(active)&&/查|看|核對|確認/.test(active)&&!/更正|改掉|修正|刪除|補上|其他會員|別人的|會議紀錄|交接|行銷/.test(active.replace(/(?:不是|不查|不要查|不是查)(?:查|要查)?(?:其他會員|別人)(?:的)?/g,''))){
  return {direct:true,category:'協會會務｜本人個資',title:'可以向協會申請查閱自己的聯絡資料',summary:'向持有你資料的協會提出，核對身分後申請本人電話等欄位，不必查整份會員名冊。',steps:[['只查本人留存的資料','說明要核對的欄位，以協會正式管道驗證身分；不要在小屏或公開群貼證件或電話。'],['正式請求的准駁期限','依個資法第3、10、13條，查閱或取得本人資料複製本，受理後15日內作成准駁，必要時最多再延15日並書面說明；依法有例外才另處理。']],refs:[law(3),law(10),law(13)],subjectAccessContext:{own:true,assoc:true,ordinaryPrivateContact:true,ask:true},questionState:{focus:'cross-association-own-contact-only'}};
 }
 return null;
}
function retentionErasure(input,prior){
 const q=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>230||/合作社|公會|工會|基金會|財團法人|醫院|病歷|外洩|誤傳|外流|事故|政府機關|縣府.{0,5}(?:持有|保存)|(?:整份|全體)名冊/.test(q))return null;
 const reset=/^(?:換題|換一題|換個問題|另問|新問題)/.test(q);
 const follow=!reset&&prior?.retentionErasure===true&&/^(?:更正|再更正|補充|那|所以)/.test(q)&&/憑證|法定期限|保存|仍有|期限/.test(q);
 const own=/(?:自己|本人|我的|我.{0,12}(?:電話|個資|手機)|我退)/.test(q);
 const assoc=/協會|社會團體/.test(q);
 const noRemove=/(?:不要求|不想|不用|不是要|沒有要)(?:申請)?(?:刪除|刪掉|停止)/.test(q);
 const asksCopy=/(?:副本|複製本)/.test(q)&&/(?:自己|本人|我的|我.{0,7}(?:拿|請求))/.test(q);
 const copy=asksCopy||!!(follow&&prior.copy);
 const intent=/(?:刪除|刪掉|停止處理|停止利用)/.test(q);
 const remove=!noRemove&&(intent||!!(follow&&prior.remove));
 const endedHere=/目的.{0,8}(?:消失|結束|已無|沒了)|(?:用途|活動).{0,12}(?:消失|結束|已無|沒了|不再需要)|已無.{0,8}用途|聯繫用途|留.{0,9}沒有必要/.test(q);
 const ended=endedHere||!!(follow&&prior.ended);
 const accounting=/年費.{0,8}憑證|會計憑證/.test(q)||!!(follow&&prior.accounting);
 const expired=accounting&&/(?:期限|年限).{0,10}(?:已|已經)(?:經)?屆滿/.test(q)&&!/尚未屆滿|還沒屆滿|沒有屆滿/.test(q);
 const copyClockOnly=copy&&!remove&&/(?:十五|15).{0,12}(?:准駁|寄出|寄到|寄達)|(?:副本|複製本).{0,12}(?:准駁|寄出|寄達)/.test(q);
 if(!follow&&!copyClockOnly&&!(assoc&&own&&remove&&ended))return null;
 const lines=[],steps=[],refs=[law(13)];
 if(copy){lines.push('查閱或申請自己的複製本：受理後15日內作成准駁決定，不是法定15日內一定寄達。必要時可再延最多15日，須書面通知原因。');refs.push(law(10));}
 if(remove){lines.push('請求刪除或停止處理、利用：受理後30日內作成准駁決定；必要時最多再延30日，須書面通知原因。');refs.push(law(11));}
 if(remove&&ended)steps.push(['已用不到的聯絡電話','原聯繫目的已消失，若沒有執行職務或業務所必需、也沒有當事人書面同意的例外，協會應刪除、停止處理或利用。向持有資料的協會用正式管道提出，不需在公開頁面貼電話或證件。']);
 if(accounting){
  steps.push(['會計憑證與活動電話分開',expired?'就更正後的條件，若已滿自年度決算程序辦理終了起至少十年的保存年限，且非永久保存或未結事項，並無其他有效延長或保存要求，須經監事會點驗後才得銷毀；不是一到期就自動刪。':'若仍有法定保存義務，依年度決算程序辦理終了起至少保存十年，永久或未結者除外；僅按保存目的所需使用，不因此保留獨立的活動電話，也不任意公開。']);refs.push(keep);
 }
 return {direct:true,category:'個資｜本人刪除與查閱',title:copy&&remove?'本人副本與刪除各有期限':remove?'自己的電話已無原用途：刪除請求30日內准駁':'申請本人複製本：15日是准駁期限',summary:lines.join('\n\n'),steps,refs,subjectAccessContext:{own:true,assoc:assoc||(follow&&prior.assoc),retentionErasure:true,copy,remove,ended,accounting},questionState:{focus:'cross-own-data-retention-erasure'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,distinguishAssociationContact,retentionErasure};return;}
root.verifiedSubjectDataRequest=route;
root.verifiedRetentionErasure=retentionErasure;
root.verifiedAssociationContactListScope=distinguishAssociationContact;
})(typeof window!=='undefined'?window:globalThis);
