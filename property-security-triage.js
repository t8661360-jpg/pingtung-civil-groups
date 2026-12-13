(function(root){
'use strict';
const law=(title,code,no)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+no});
const auth={vote:law('人民團體法第27條：財產處分決議','D0050091',27),land:law('社會團體財務處理辦法第13條：不動產處分','D0050097',13),registration:law('民法第758條：不動產物權登記','B0000001',758),guarantee:law('民法第739條：保證契約','B0000001',739),proxy:law('民法第106條：代表或代理的利益衝突','B0000001',106),conflict:law('民法第52條：社團社員自身利害的表決','B0000001',52),coop:law('合作社法第34條：依章程與社員大會決議執行及代表','D0050112',34),coopOfficer:law('合作社法第39條：監事的監查與代表權','D0050112',39),finance:{title:'合作社財務報表及經費處理準則第2、5、7條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050114'},grant:{title:'屏東縣政府對民間團體補助經費作業要點',source:'https://portal.ptc.edu.tw/bulletin/view.php?sn=B114003910'}};
const land=['大會與地政各有一步','一般協會的房地買賣、轉讓或設定抵押，依社會團體財務處理辦法第13條，原則先由會員（代表）大會通過。依人民團體法第27條，應有會員（代表）過半數出席、出席者三分之二以上同意。特殊需要時，須有大會事前授權，經理事會及監事會或理監事聯席會議通過，再提大會追認；不是單一監事簽名或先做再補。依民法第758條，抵押等不動產物權設定另須書面及登記，登記不能補足內部授權。'];
const grant=['有補助，先核對原核定文件','把核定函、補助契約、核銷與補助財產登錄一併核對。若有用途、處分或設定擔保限制，先依約定向原補助機關確認；不能憑「有補助」就說一律可抵押或一律禁止，也不能把一般立案或名冊核備當成同意。'];
const fn=(title,summary,steps,refs,kind)=>({direct:true,category:'團體財產｜借款、保證與抵押',title,summary,steps,refs,questionState:{focus:'cross-property-security'},propertySecurityContext:typeof kind==='string'?{kind}:kind});
const tradeLaw=law('工商團體財務處理辦法第16條：購置與處分不動產','D0050106',16);
const guildVote=law('商業團體法第29條：財產處分的出席與同意','D0050100',29);
function propertyVote(t,prior,raw){
 // Only split an explicit short borrowing question after the sale calculation.
 const tail=t.match(/[?？。;；](?:另外|還有)(?:想|要|如果)?(?:向|跟|和)別人借(?:一|1)天(?:場地|會議室)[,，]?(?:也|要|還|算|是否|這樣|用|比照|適用|出售|的|規定|門檻|嗎|[?？。]){0,25}$/);
 if(tail){
  const saleResult=propertyVote(t.slice(0,tail.index),prior,raw);
  if(saleResult?.propertySecurityContext?.exactPropertyVote){
   return {...saleResult,title:saleResult.title+'；短借另一處另算',steps:[...saleResult.steps,
    ['另一件事：單純借用別人的場地','只借一天，不是在處分本團體名下不動產，不套這題出售的門檻。先核對使用同意、費用及章程或預算內的授權。']]};
  }
  return null;
 }
 const fixed=t.match(/;櫃檯確認財產事項:(sell|borrow)$/)?.[1];
 const clean=t.replace(/;櫃檯確認財產事項:(?:sell|borrow)$/,'');
 const carried=prior?.kind==='property-vote'&&/^(不是|更正|剛才|那|補充)/.test(clean)&&!/換題|新問題|另外一題/.test(clean);
 const word=clean.replace(/(?:不是|並非|而非)(?:在問|要問)?(?:屏東)?縣(?:市)?商業會(?=[，、。！？；,:;!?]|$)/g,'').replace(/(?:不是|並非|而非|非)(?:本地|一般|普通)?(?:商業同業公會|工業同業公會|其他同業公會|同業公會|社會團體|協會|公會)(?=[，、。！？；,:;!?]|而是|要出售|要賣|$)/g,'');
 const found=[[/商業同業公會/,'commerce'],[/工業同業公會/,'industry'],[/(?:一般|普通)協會|一般社會團體|(?:我們|本會|這家)是協會/,'association']].filter(([re])=>re.test(word));
 if(found.length>1||/(?:兩|二|2)個(?:不同)?團體|(?:一|1)個是.{1,100}(?:另一|另1)個|甲.{0,100}乙/.test(word))return null;
 const type=found[0]?.[1]??(/社會團體|協會/.test(word)?'association':carried?prior.type:null);
 if(!type||/理事長私人|個人名下|借名|合作社|工會|農會|訴訟|清算|政府資訊公開/.test(word))return null;
 const statusWords=word.replace(/(?:不是|並非)(?:社團)?法人(?:也|且)?(?:不是公會)?|(?:未|尚未|沒有|沒)(?:向|在)?法院(?:完成|辦理|辦)?(?:(?:社團)?法人)?登記/g,'');
 if(type==='association'&&(/(?:法院.{0,8}(?:登記|法人)|(?:社團)?法人登記|社團法人)/.test(statusWords)||/(?:不確定|不知道|不清楚|不曉得).{0,16}(?:法院|法人登記|社團法人)|(?:有沒有|是否)(?:向|在)?法院.{0,5}(?:登記|法人)/.test(word)))return null;
 if(!/房子|會所|會館|不動產|廠房|土地|房屋|房地|自有建物|會議室|場地|把會自己的房/.test(word)&&!carried)return null;
 // A specifically rejected mortgage is not the transaction being voted on.
 const transaction=word.replace(/^(?:(?:我)?更正[，,:：]?)?(?:不是|並非)(?:要)?(?:把|將)?(?:公會的?|自有的?)?(?:會館|會所|房屋|房地|不動產)?(?:拿去|設定)?抵押[，,、](?=是|而是)/,'').replace(/(?:原本|上次|之前|上一題)(?:的)?出售(?:題|案)/g,'').replace(/(?:不是要?|並非要?|不打算|沒有要|不)(?:賣掉|出售|賣房|賣|抵押|借人家(?:的)?|借用|設定(?:他項權利|抵押權))/g,'').replace(/(?:套用?|適用|比照)出售(?:的不動產)?(?:的)?(?:條件|門檻|規定|流程)/g,'');
 if(type==='commerce'&&/縣(?:市)?商業會|直轄市商業會|兩(?:個|案|邊)|另一邊|另一個團體/.test(word))return null;
 const oralOwnedSale=type==='association'&&/(?:賣|出售)(?:協會|我們(?:會裡)?|本會|自己的|自己)(?:的|自有的)?(?:會館|會所|房地|房屋|不動產)|(?:出售|賣)(?:會館|會所)(?=[，,。；;、!?！？]|$)/.test(transaction)&&!/沒(?:有)?要賣|不賣|沒打算賣|只想借|不出售/.test(word);
 const sale=fixed==='sell'||fixed!=='borrow'&&(oralOwnedSale||type==='commerce'&&/賣(?:自己(?:的)?(?:公會|本會)?(?:的)?|公會(?:的)?|本會(?:的)?)?(?:會館|會所)/.test(transaction)||/賣掉|出售|賣房|賣自己的(?:會館|會所|房地|房屋|土地)|處分土地|房賣掉|賣(?:自己的|我們|本會|會裡)?(?:的)?自有(?:會館|會所|房地|房屋|不動產|土地)|賣(?:商業同業公會|工業同業公會|一般協會)?(?:自己|協會|本會)(?:本來|原本)?(?:名下|持有|所有)的(?:會館|會所|房地|房子|土地)/.test(transaction));
 const mortgage=/抵押|設定他項權利/.test(transaction);
 const borrowing=fixed==='borrow'||fixed!=='sell'&&/(?:借用|借一下|短借|借人家的|借別人的|(?:向|跟|和)(?:別人|另一個團體|其他團體)借)[^，。;；?？]{0,12}(?:場地|會議室)/.test(transaction);
 const N='([0-9]{1,5}|[零〇一二兩三四五六七八九十百千]{1,9})';
 const ch={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100,千:1000};
 const n=(p)=>{const x=cleanCount.match(new RegExp(p))?.[1];if(x==null)return null;if(/^\d+$/.test(x))return +x;if(!/[十百千]/.test(x))return x.length===1?ch[x]:null;let a=0,b=0,last=10000;for(const c of x){const z=ch[c];if(z>=10){if(z>=last)return null;last=z;a+=(b||1)*z;b=0;}else b=z;}return a+b;};
 const reuse=carried&&prior.numericVote&&/^(?:更正|不是)/.test(clean)&&/其餘(?:條件|數字)(?:都)?不變|其他(?:數字|人數).{0,16}(?:一樣|不變|照舊)/.test(clean)&&!/[0-9]|變成.{0,5}(?:人|票)/.test(clean);
 // A leading denial is not attendance evidence; if no replacement follows, keep attendance unknown.
 const eventNumber='[0-9零〇一二兩三四五六七八九十百千]+';
 const tallyWord='(?:親自(?:出席|到場|到)|(?:有效)?(?:出席|到場|實到)|現場(?:有)?來)';
 const negatedAttendance=new RegExp('^(?:(?:我)?更正[，,：:]?)?(?:不是(?:說|指|講)?|並非)(?:說|指|講)?(?:有)?(?:'+tallyWord+'(?:有|是)?'+eventNumber+'(?:人|位|名)?|'+eventNumber+'(?:人|位|名)'+tallyWord+')[。；，,;、]');
 const cleanCount=type==='commerce'?word.replace(negatedAttendance,''):word;
 const slash=type==='commerce'&&prior?.type==='commerce'&&prior?.exactPropertyVote&&!/^(?:另問|另外問|換題|換個問題|換新題)/.test(clean)?clean.match(/(?:^|[^0-9])([0-9]{1,5})[/／]([0-9]{1,5})[/／]([0-9]{1,5})(?![0-9])/):null;
 const restated=slash&&[prior.numericVote?.eligible,prior.numericVote?.present,prior.numericVote?.yes].every((v,i)=>v===Number(slash[i+1]))?prior.numericVote:null;
 const eligible=(type==='commerce'?(n(N+'(?:個|位|名|人)(?:會員)?代表')??n('全體(?:有效)?(?:會員代表|代表)?'+N+'(?=[，,。；;、])')):null)??n('(?:應到|全體(?:有效)?(?:會員(?:代表)?|代表)?|全會(?:有效)?(?:會員(?:代表)?)?|總共|共有|總數(?:是|為)?)(?:有)?'+N+'(?:個|位|名|人|[,，。；;、])')??n('(?:有效)?會員(?:代表)?'+N+'(?:個|位|名|人)')??n(N+'(?:個|位|名)?(?:有效|合格)?會員(?:代表)?')??(oralOwnedSale?(n('(?:我們|本會)(?:一般|普通)?協會[，,]?'+N+'(?:個|位|名)?人(?=[，,。；;、])')??n('(?:^|[，,。；;、])'+N+'(?:位|名)?人(?:中)?有(?='+eventNumber+'人(?:到|來|出席))')):null)??n('會員代表應算'+N+'(?:個|位|名|人)')??(reuse?prior.numericVote.eligible:null)??restated?.eligible??null;
 const present=n('(?:實到|實際到|到場(?:的有)?|(?<!應)(?<!要)(?<!預)(?:實際)?到|來了|來|出席(?:人數)?)(?:為|是|有)?'+N+'(?:個|位|名|人|[,，。；;、])')??(type==='commerce'?n('有效(?:出席|到場|實到)(?:有|為|是)?'+N+'(?:個|位|名|人|[,，。；;、])')??n(N+'(?:人|個|位|名)?有效(?:到場|出席|實到|到(?=[，,。;；、!?！？]|$))'):null)??n(N+'(?:人|個|位|名)?(?:到場|出席|有來|到(?=[，,。;；、!?！？]|$))')??(reuse?prior.numericVote.present:null)??restated?.present??null;
 const yes=(type==='commerce'?(n('(?:同意票|贊成票)(?:改成|改為|有|為|是)?'+N+'(?:票|張)')??n('(?:同意|贊成)(?:賣|出售)(?:公會|本會)?會館(?:的)?(?:只有|共有|有|是)?'+N+'(?:票|張|個|位|人)')):null)??n(N+'(?:人|票|個|位|名)(?:的)?(?:說好|點頭|(?:說)?(?:同意|贊成|贊同))')??n('(?:同意|贊成)(?:票數|的有)?'+N+'(?:人|票)')??n('[、，,；;]'+N+'(?:同意|贊成)(?=[、，,；;。！？!?]|$)')??(reuse?prior.numericVote.yes:null)??restated?.yes??null;
 const provenSingle=/(?:兩|二|2)(?:張|份)(?:委託書?)?(?:由)?同一(?:位|名)?(?:受託人|會員|人)(?:拿|受託|代理)?[，,、]?(?:且|但|其中|只|僅)(?:只|僅)?(?:確認)?(?:一|1)(?:張|份)(?:已|確認)?有效/;
 if(type==='association'&&sale&&!mortgage&&provenSingle.test(word)&&!/未確認|其餘|還有.{0,5}份|法院登記|社團法人/.test(word)){
  const U='([零〇一二兩三四五六七八九十百0-9]{1,6})', map={零:0,〇:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,百:100};
  const get=k=>{const x=word.match(new RegExp(k))?.[1];if(!x)return null;if(/^\d+$/.test(x))return +x;let n=0,v=0;for(const c of x){const z=map[c];if(z>=10){n+=(v||1)*z;v=0;}else v=z;}return n+v;};
  const T=get('(?:有效名冊|名冊|應到)(?:有|是|共)?'+U), A=get('(?:親到|親自到場)(?:有|是)?'+U)??get(U+'(?:位|人|個)?親到'), Y=get('(?:同意|贊成)(?:有|是)?'+U+'票')??get(U+'(?:票|人)(?:贊成|同意)');
  if(T>0&&A!==null&&Y!==null&&A+1<=T&&Y<=A+1){
   const at=A+1, min=Math.floor(T/2)+1, need=Math.ceil(at*2/3);
   const summary='本人到'+A+'人，加一份確認有效委託，共'+at+'人。名冊'+T+'人至少需要'+min+'人。'+(at<min?'這場未達成會門檻，不可把這次票當成通過。':'若其餘出席均有效，數字上成會。出售案至少需要'+need+'票同意；實得'+Y+'票。'+(Y<need?'還差'+(need-Y)+'票，不能當成通過。':'達數字門檻，仍須核對通知、章程及議事程序。'));
   return {...fn('一般協會賣會館：有效代理與同意票分開算',summary,[['同一人只代一人','先在紀錄載明有效代理、實際出席與本案同意數，不能事後補票。']], [auth.vote,auth.land,law('人民團體法第42條：書面代理','D0050091',42)],{kind:'property-vote',type,oralOwned:true}),guarded:true};
  }
 }
 const quorumKnown=!/(?:不是|不是以|改成).{0,6}[0-9０-９一二兩三四五六七八九十百千]+(?:人|票).{0,7}(?:是|改成)/.test(type==='commerce'?cleanCount.replace(/(?:同意票|贊成票)(?:改成|改為)[0-9零〇一二兩三四五六七八九十百千]+(?:票|張)/g,''):word)&&[eligible,present].every(Number.isInteger)&&eligible>0&&present>=0&&present<=eligible&&!/委託|代理|停權|中途離席|利害關係|無效票|住家地址個資|應計分母不明/.test(word);
 const valid=quorumKnown&&Number.isInteger(yes)&&yes>=0&&yes<=present;
 const keep={kind:'property-vote',type,exactPropertyVote:quorumKnown&&sale&&!mortgage&&(type==='association'||type==='commerce'),numericVote:quorumKnown&&sale&&!mortgage&&!borrowing?{eligible,present,yes:valid?yes:null}:null};
 const answer=(title,summary,steps,refs)=>({...fn(title,summary,steps,refs,keep),guarded:true});
 const consider=borrowing||oralOwnedSale&&/夠不夠|算過|點頭|贊成|同意/.test(word)||/大會|表決|票|簽約|先簽|理事|監事|決議|議決|能賣嗎|能算|處分辦|授權|成會|開議|(?:出售|開會|通過)門檻|報.*(?:縣府|主管機關)/.test(word);
 if(!consider&&!fixed)return null;
 const pickNeeded=sale&&borrowing&&/(?:還)?(?:不確定|沒決定|不知道)(?:是|到底)?(?:要)?(?:出售|賣掉|要賣).{0,10}還是.{0,10}借/.test(word);
 if(!fixed&&(!sale&&!mortgage&&!borrowing&&/(?:不確定|不知道|還沒弄清).{0,16}(?:要怎麼|怎麼處理|要辦什麼|怎麼辦)/.test(word)||pickNeeded)){
  const result=answer('先確認是借用場地還是出售自有房地','短期借用別人的空間，不等於處分自己團體的不動產；兩者的程序不同。',[],[type==='association'?auth.land:tradeLaw]);
  result.choiceHeading='你們要辦的是哪一種？';
  result.choices=[['短期借用別人的場地','borrow'],['出售團體自己的房地','sell']].map(([label,id])=>({label,question:raw+'；櫃檯確認財產事項:'+id}));
  return result;
 }
 if(borrowing&&!sale&&!mortgage&&!/補助|他項權利|個資|變更會址/.test(transaction))return answer('短期借用場地，不是出售團體財產','如果只是短期借用他人的會議室，不能套用出售自己房地的表決門檻。',[['先確認場地使用','確認場地所有人同意、借用日期、費用、押金或損害責任，以及團體章程或預算要求的內部授權；有費用就留憑證。']],[type==='association'?auth.land:tradeLaw]);
 if(sale&&!mortgage&&(quorumKnown||fixed==='sell')&&(type==='association'||type==='commerce')){
  const trade=type==='commerce', min=trade?Math.ceil(eligible*2/3):Math.floor(eligible/2)+1, votes=Math.ceil(present*2/3);
  const passed=valid&&present>=min&&yes>=votes;
  const asksMinutes=trade&&/紀錄.{0,17}(?:多久|何時|幾[天日]|十五日|15日|分送|機關|送哪|要報|仍需送|還是要報|要送)/.test(word);
  const head=valid?('應到'+eligible+'人，至少'+min+'人出席；實到'+present+'人，至少要'+votes+'票同意。現在'+yes+'票，'+(passed?'出席和票數均達法定門檻。':'本案未通過，不能依這次表決簽約。')):quorumKnown?('應到'+eligible+'人，至少'+min+'人出席；實到'+present+'人，'+(present<min?'未達成會門檻，不能認定出售案已通過。':'已達出席門檻；若要試算出售案是否通過，還需要確定有效贊成票數。')):'先由會員（代表）大會有效決議，還不能只憑理事長或理監事決定就簽約。';
  return answer(trade?'商業同業公會出售房地：分開核對出席與票數':'一般協會出售房地：分開核對出席與票數',head,[
   ['以上按題述人數均有效計算',trade?'財產處分須全體會員代表三分之二以上出席、出席代表三分之二以上同意。':'須全體合格會員（代表）過半數出席、出席者三分之二以上同意。'],
   ['有效決議後再處理',trade?'不能先出售再追認；特殊購置的例外不適用出售。有效決議後，仍須核對議案、章程及代表簽署權限，再辦理並報團體主管機關備查；實際機關依公會層級而定。':'若沒有有效通過，不得把未過案當作授權。依法另列議案、重新召集及表決；僅在有特殊需要、會員大會事前有效授權且依法經理監事程序時，才可能走追認途徑。'],
   ['按實況留會議紀錄','分別記載標的、出席、同意票和有無通過，不把不足的票補寫為同意。'],
   ...(asksMinutes?[['會議紀錄依實際結果另辦','依商業團體法施行細則第25條，從會議結束後十五日內分送各會員並報團體主管機關及目的事業主管機關備查。即使這筆出售沒通過仍要照實作成紀錄；不把紀錄備查當成財產處分已通過。']]:[])
  ],trade?[guildVote,tradeLaw,...(asksMinutes?[law('商業團體法施行細則第25條：會後紀錄','D0050101',25)]:[])]:[auth.vote,auth.land]);
 }
 if(mortgage&&!sale&&type==='industry')return answer('工業同業公會拿自有房地抵押：先經會員大會','設定抵押不是單純借場地，也不是購置。理監事口頭同意不夠，不能先設定再補大會。',[['大會通過後再辦並備查','把標的與擔保條件列入會員（代表）大會議案，依法通過後才能處理，並報團體主管機關備查。特殊購置例外不適用於抵押。'],['紀錄和地政文件分開留','會議紀錄如實寫出席、票數與決議；另外核對簽署權、書面設定及地政登記。實際附件與主管機關依公會層級確認。']],[tradeLaw,auth.registration]);
 if(mortgage&&!sale&&type==='association'&&carried)return answer('改成設定抵押，原出售票不能沿用','不能照舊簽。即使同一個房地，原來表決出售的票不能當作已同意設定抵押。',[['抵押要另外列議案','原則先取得會員（代表）大會對本次抵押的有效決議；特殊需要也要先有針對本案的大會授權及合法理監事決議，不能先做再補。'],['紀錄分開，地政另外辦','留下本次標的、抵押條件、出席與本案的表決紀錄，不抄用出售票數。另核對書面設定、授權及地政登記。'],...(/補助/.test(word)?[grant]:[])],[auth.land,auth.registration,...(/補助/.test(word)?[auth.grant]:[])]);
 return null;
}
function propertyDeal(t,prior,raw){
 const pick=t.match(/;櫃檯確認不動產授權:(yes|no)$/)?.[1];
 const b=t.replace(/;櫃檯確認不動產授權:[a-z]+$/,'').replace(/(?:不是|並非|不談)(?:一般)?(?:社會團體|協會|合作社|商業同業公會|工業同業公會)/g,'');
 if(/信用合作社|信合社|合作社|農會|漁會|工會|公寓大廈|解散|清算|理事長私人|理事長個人|借名|創辦人.{0,7}名下|寄存送達/.test(b))return null;
 const guild=/商業同業公會|工業同業公會|工商團體/.test(b);
 const association=/協會|社會團體|社團法人/.test(b);
 if((guild&&association)||(/公會/.test(b)&&!guild))return null;
 const continuing=prior?.kind==='association-land'&&!guild&&!/換個問題|換一題|另問/.test(t)&&/^(?:補充|更正|那|所以|另外)/.test(t);
 const actual=b.replace(/(?:不是(?:要)?|沒(?:有)?(?:打算|要)?|並非(?:要)?|不要|未打算)(?:出售|賣掉|賣|轉讓|出租|抵押)(?:會館|會所|房子|土地)?/g,'');
 const property=/不動產|會館|會所|土地|房地|店面|房屋|房間|把地過戶/.test(b);
 const noSale=/(?:不是(?:要)?|沒(?:有)?(?:打算|要)?|並非(?:要)?|不要)(?:出售|賣掉|賣|轉讓)/.test(b);
 const sell=/出售|賣掉|想賣|要賣|買賣契約|轉讓|過戶給買家|處分土地/.test(actual)||continuing&&!noSale&&prior.sale;
 const buy=/購置|買下|買入|想買|要買/.test(actual);
 const lease=/出租/.test(actual);
 const mortgage=/抵押|設定他項權利/.test(actual);
 const funding=/補助|核定函|補助契約/.test(actual)&&!/(?:沒有|沒用|不涉及)補助/.test(actual);
 const procedural=/授權|追認|通過|決議|簽(?:約|名)|理事會|監事會|大會|備查|分開寫/.test(b);
 if(!procedural||!property&&!continuing)return null;
 if(guild&&(buy||sell)){
  const steps=[
   ...(buy?[['購置：一般程序和特殊需要分開','原則由會員（代表）大會先通過。若購置確有特殊需要，會員（代表）大會得先授權理監事聯席會議，經聯席會議通過後才能處理，買入後再報大會追認並報主管機關備查。只有大會授權、沒有聯席會決議，不能直接買。']]:[]),
   ...(sell?[['出售、轉讓或設定他項權利：不要套購置例外','把要出售的舊會館另提會員（代表）大會，通過後才處理並報主管機關備查。特殊需要先由聯席會議處理的例外只適用購置，不能先賣再追認。']]:[])
  ];
  return fn('工商公會買賣會館：購置特例不能拿來出售','購置與出售請分案。依工商團體財務處理辦法第16條，只有符合特殊需要的購置能走事前授權聯席會、事後追認的例外；出售不是。',steps,[tradeLaw],'guild-land');
 }
 if(!(association||continuing)||!sell&&!(lease&&mortgage))return null;
 const splitLease=['一般出租不等同設定抵押','普通出租先核對章程、內部授權、房屋所有權、租期與契約條件，不只因同一標的就視為已許可抵押。若另設定地上權等他項權利，也不是此處的一般租賃。請把兩種權限、議案、決議與文件分開寫清楚。'];
 const saleSteps=[
  ['先看大會授權是否涵蓋這次交易','社會團體財務處理辦法第13條：出售、轉讓或設定他項權利，原則是會員（代表）大會先通過才能處理。有特殊需要且大會已事前授權這案時，仍須由理事會及監事會或理監事聯席會議合法通過，再提報大會追認，不能把一般或過往的籠統同意當成這筆已核准。'],
  ['一位監事簽名，不是監事會決議','先查授權範圍，再依章程及適用規則把本筆交易列明於通知及議程，依法補足應有會議與決議，留存每次通知、議案、出席、票數和紀錄。若尚未簽，不先簽再追認；若已簽，保留文件請法律專業看權限及對外效力，不自行宣告有效或無效。']
 ];
 if(sell){
  const response=fn('一般協會出售不動產：不能只靠理事會或一名監事',pick==='yes'?'有大會事前授權，還要核對是否確屬特殊需要、這筆交易是否在授權內，以及理事會與監事會或聯席會是否已合法通過。尚未完成前不要簽。':pick==='no'?'還沒有大會授權或決議，請先提會員（代表）大會。只有理事會決議，不能先代表協會賣不動產。':'先不要簽。出售通常要會員（代表）大會先通過；若是特殊需要，也須先有大會授權並經完整理監事決議程序，才可處理及事後追認。',[...saleSteps,...(lease||/出租/.test(b)?[splitLease]:[]),...(funding?[grant]:[])],[auth.land,auth.vote,...(funding?[auth.grant]:[])],{kind:'association-land',sale:true});
  if(!pick&&/(?:還)?(?:不知道|不確定|尚不清楚).{0,14}(?:是否)?大會.{0,9}授權/.test(b)){response.choiceHeading='大會有沒有事前授權處理這一筆？';response.choices=[['大會已授權這筆交易','yes'],['還沒有大會授權','no']].map(([label,key])=>({label,question:raw+'；櫃檯確認不動產授權:'+key}));}
  return response;
 }
 return fn('一般協會出租和抵押：不是同一種授權','同一間會館也要分開處理。一般出租先查章程和租約授權；設定抵押須先履行不動產議決程序，再辦書面與地政登記。',[splitLease,land,['借款與租約分別留好文件','各自留章程、會議通知、議案、決議、租約和抵押借款文件。正式核對借款人、借款用途、抵押範圍及還款安排，不把租約簽署權當作抵押權。'],...(funding?[grant]:[])],[auth.land,auth.vote,auth.registration,...(funding?[auth.grant]:[])],{kind:'association-land',sale:false});
}
// Association mortgages: a signed approval for an individual case is not a venue move or unsecured loan.
function associationMortgageAuthorization(raw,prior){
 const t=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>295||/商業會|商業(?:同業)?公會|工業|公會|工會|合作社|信用合作社|基金會|清算|私人|借名|拍賣|外洩|解散|出租出售|[0-9]票|已(?:經)?簽約/.test(t))return null;
 const follow=prior?.kind==='association-mortgage-authorization'&&/^(?:(?:同一案|原案)?更正|只改|我更正|補充|那如果)/.test(t)&&!/換題|另問/.test(t);
 if(!follow&&!/(?:一般|普通|我們(?:這個|這間)?|這(?:個|間)|本)(?:立案)?(?:協會|社會團體)/.test(t))return null;
 const clean=t.replace(/(?:不是|並非|不問)(?:單純)?(?:借錢|借款|要賣|出售|賣會館|設定抵押)(?=[,。;]|也|而是)/g,'');
 if(/(?:要|想|擬|打算)(?:出售|賣掉|轉讓)|不(?:辦|做|設定|要)(?:抵押|他項權利)|不用(?:房地|會所)抵押/.test(clean))return null;
 const landMarked=/(?:會館|會所|房地|不動產|土地|自有房屋|自有房子|自己的房子|房屋|房子)/.test(clean);
 const mortgage=/(?:設定|登記|登)?抵押|(?:會館|會所|房地|房子|房屋).{0,13}(?:抵給|押給|押到)銀行|(?:跟|和|給)銀行抵一下/.test(clean);
 if(!follow&&(!landMarked||!mortgage)||follow&&!mortgage)return null;
 const arena='(?:會員(?:代表)?大會|大會)';
 const uncertainAuthorization=/(?:不確定|不知道|尚不清楚|未查證|尚待確認).{0,14}(?:大會.{0,8}授權|有無授權|有沒有授權)|大會.{0,8}(?:授權範圍|有無授權).{0,9}(?:尚未確認|不清楚|不確定)/.test(clean);
 const noAuth=!uncertainAuthorization&&(
   new RegExp('(?:沒有|還沒|尚未|未(?:曾)?|無)(?:事前)?(?:經|取得|經過)?'+arena+'(?:的)?(?:事前)?(?:有效|明確|具體)?授權').test(clean)||
   new RegExp(arena+'[^。；;!?！？]{0,8}(?:從未|還沒|尚未|沒有|沒|未曾|不曾|不曾給|未)(?:[^。；;!?！？]{0,18})(?:授權|准過|准許|同意過)').test(clean)||
   /沒(?:有)?先(?:讓|請)(?:會員(?:代表)?大會|大會).{0,15}(?:授權|准過|准許)|(?:不曾|未曾)(?:給過|取得).{0,12}大會.{0,6}授權/.test(clean));
 const authYes=!noAuth&&!uncertainAuthorization&&/(?:會員(?:代表)?大會|大會).{0,27}(?:明確授權|具體授權|事前授權|已授權|曾針對這一案明確授權)/.test(clean);
 const specials=/(?:確有|確實有|真的有|明確有|本案有)(?:(?:特殊|特別)需要|急需)/.test(clean)&&!/(?:沒有|無|不是|待確認|不確定)(?:(?:特殊|特別)需要|急需)/.test(clean);
 const withoutMonitor=/(?:監事會|監事那邊).{0,4}(?:未過|沒過|沒通過|未通過|不同意)/.test(clean);
 const notBoth=/(?:未|沒|沒有|尚未)(?:經|依法|合法|分別|各自){0,4}(?:表決|決議|通過)|(?:未|沒有)(?:合法)?聯席|(?:只|僅).{0,6}(?:一名|一位|一個)監事|不確定.{0,12}(?:通過|表決)/.test(clean);
 const yesBoards=!withoutMonitor&&!notBoth&&/(?:理事會.{0,8}(?:過了|同意|通過).{0,8}監事會.{0,8}(?:同意|通過|過了)|理監事.{0,10}(?:依法|合法|分別).{0,9}(?:表決通過|正式通過|都通過|通過)|(?:依法|合法)理監事聯席會議.{0,10}(?:已(?:經)?)?(?:同意|通過)|理事會(?:及|與|跟|和)監事會(?:各自|分別)(?:已)?(?:依規定|依法|合法)(?:通過|正式通過)|兩會各(?:自|別)?(?:已)?依法通過)/.test(clean);
 if(!noAuth&&!authYes&&!withoutMonitor&&!uncertainAuthorization)return null;
 const shortVenue=/(?:借給|借用|借別的|借他人|短借).{0,12}(?:一天|一日|一場)|(?:開會空間|會議場地|場地).{0,8}(?:借給|借用)/.test(clean)||!!(follow&&prior.shortVenue);
 const summary=noAuth?'不能只憑理事和監事同意先抵押。這筆不動產抵押沒有大會事前授權，應先由會員（代表）大會依法通過。':
  withoutMonitor?'不能只憑理事會同意先設定。監事會未通過時，不能當成理事會和監事會都已通過；有大會授權也要把該走的決議程序辦完。':
  authYes&&specials&&yesBoards?'可以依這件抵押的有效授權處理，不必再先開一場大會；辦理後仍須提會員（代表）大會追認。':
  uncertainAuthorization?'先不要設定。先確認大會是否對本案有效授權、是否有特殊需要，以及理事會及監事會或理監事聯席會議是否已依法通過；無授權就先由大會通過。':'有大會授權不等於已能設定抵押；仍先核對特殊需要，以及理事會和監事會分別通過或合法理監事聯席會議通過。條件成立，才處理並提報大會追認。';
 const s=[land,['把借款與設定抵押分開','抵押是以房地設定物權，不能當成普通借款或單純更換會址。借款本身的權限、借款人、用途、預算與合約另按章程及文件核對。']];
 if(/貸款.{0,9}(?:已核准|核下來|核准).{0,13}(?:等於|就是|算不算).{0,8}(?:抵押|設定)/.test(clean))s.push(['貸款核准不等於抵押完成','銀行核准貸款不等於協會已授權或地政已完成抵押權設定；辦理書面設定並經不動產登記，才是另一個程序。']);
 if(shortVenue)s.push(['短期外借會議空間是另一件事','若只是借用一天，沒有移轉所有權或設定不動產物權，不用套抵押的表決和登記程序；仍依章程、場地使用條件及內部授權辦理。']);
 return {...fn('一般協會會館抵押：大會授權與追認怎麼分',summary,s,[auth.land,auth.vote,auth.registration],{kind:'association-mortgage-authorization',shortVenue}),guarded:true};
}
// A purchased venue is not the same question as routine reporting or a meeting quorum.
function commercialPurchaseOrder(input){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>240)return null;
 const t=raw.replace(/(?:不是|並非|不問)(?:在問|要問|要|想)?(?:出售|賣|抵押|一般協會)(?:喔|啦)?(?=[，,。;；]|而是)/g,'');
 if(/工商團體以外|工業|職業|公會聯合會|商業總會|合作社|工會|農會|漁會|基金會|協會|社會團體|公司自己|補助|清算|賣|出售|移轉|轉讓|抵押|投票|票數|出席|會議紀錄.{0,7}(?:幾天|何時|期限)|另問|分別/.test(t))return null;
 const actors=t.replace(/(?:不是|並非)(?:在問)?(?:商業同業公會|縣(?:市)?商業會|市商業會)(?=[，,。;；]|而是)/g,'');
 const guild=/商業同業公會/.test(actors), chamber=/縣(?:市)?商業會|市商業會/.test(actors);
 if(guild===chamber)return null;
 if(!/(?:購置|購買|買(?:下|入|新|了)?)(?:自有|新的|一處)?(?:會館|會所|不動產|房屋|房子|土地|辦公處所)/.test(t)||!/追認|備查|報備|聯席|先授權|事前授權/.test(t))return null;
 const past=/先(?:購買|買|購置).{0,20}(?:才|後來|事後|之後).{0,12}追認|已(?:經)?買.{0,21}(?:才|事後).{0,10}追認/.test(t);
 const no=/未(?:經|取得|先)|沒(?:有)?(?:先|事先|事前)?(?:授權|經大會|取得.{0,8}授權)|大會.{0,13}(?:沒|未)(?:事先|先)?授權/.test(t);
 const yes=/(?:大會|代表大會).{0,8}(?:先|事前|已經|有效)?授權|先(?:拿到|取得).{0,10}大會授權/.test(t)&&!no;
 const primary='購置不動產須報主管機關備查。原則是會員（代表）大會先通過，才能處理。';
 const exception='有特殊需要時，須有大會事前授權、理監事聯席會議合法通過，才可先處理；購置後仍要提大會追認並報主管機關備查。';
 let summary=primary+' '+exception;
 if(past)summary='要，追認不能取代向主管機關備查。'+exception+'如果買入前沒有大會決議，也不符合上面例外，事後追認不代表程序已補正；請把實際的時間順序及文件交主管機關確認後續。';
 else if(no)summary=primary+' 沒有會員（代表）大會事前授權，不能只由理監事聯席會議先買再追認。'+exception;
 else if(yes)summary=exception+'有授權不等於可以直接買，仍要核對特殊需要、授權範圍與聯席決議。';
 return {direct:true,guarded:true,category:(guild?'商業同業公會':'縣市商業會')+'｜不動產購置',title:'購置會館：事前決議、追認與備查分開',summary,
 steps:[['把各項決議日期排開','查會員（代表）大會決議、授權範圍、聯席會議紀錄及實際買入日期。若已簽約或過戶，不先下交易有效或無效的結論；簽約權限、地政登記及團體備查是不同的事。']],
 refs:[{title:'工商團體財務處理辦法第16條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050106&flno=16'}],questionState:{focus:'commercial-purchase-order'}};
}

function commercialPropertyMortgage(input,prior){
 const association=associationMortgageAuthorization(input,prior);if(association)return association;
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>250)return null;
 const t=raw.replace(/(?:不是|並非)(?:在問|要問)?(?:一般協會|社會團體|普通合作社)(?=[，,。；;：:]|而是)/g,'');
 if(/工業|職業|合作社|農會|漁會|基金會|協會|社會團體|私人|個人名下|解散|清算|補助|查帳|個資|借名|強制執行|拍賣|票數|出席|[0-9]票|(?<!不)代簽|(?:投票|退會|會籍)/.test(t))return null;
 const guild=/商業同業公會/.test(t)&&!/(?:不是|並非)商業同業公會/.test(t);
 const commerce=/縣商業會|縣市商業會|市商業會|我們是商業會|本商業會|商業會要|商業會只/.test(t);
 const follow=prior?.kind==='commercial-property-mortgage'&&/^(?:更正|我更正|剛才說錯|補充|不是|那如果)/.test(t)&&!/另問|換題|另外一題/.test(t);
 if(!(guild||commerce||follow)||/商業同業公會聯合會|商業總會/.test(t))return null;
 const prop=/自有(?:的)?館|辦公室|辦公處所|會館|會所|不動產|房屋|房子|房產|土地|建物|賣場|這棟|會議室|場地|房地/.test(t);
 if(!prop&&!follow)return null;
 const venue=/(?:借用|借來|外借|借別人|借隔壁|借[^，,。；;]{0,9}(?:的)?會議室).{0,14}(?:場地|會館|會議室|一天|開會|辦會)|(?:借別人|借隔壁|短租|短借|借用)(?:的)?(?:場地|會館|會議室)|(?:外部|外面的|別人的|隔壁的)(?:場地|會議室)(?:借來|借用)|借(?:用)?(?:場地|會議室)(?:來)?(?:辦會|開會|一天)/.test(t);
 const negatedMortgage=/(?:沒有|沒|並非|不是|不打算)(?:要|拿|用|把|將|設定|打算|準備){0,3}(?:自己|本會|公會|自有)?(?:的)?(?:房子|房產|不動產|會館|會所)?(?:去|來|設定|辦|拿去|作)?(?:抵押|[押壓]給銀行)|(?:不是|不)(?:買[、，,]|賣[、，,]|轉讓[、，,]?|或){1,4}抵押/.test(t);
 const negatedBuy=/(?:不是|並非|沒有|沒打算|不打算)(?:真的|要|準備|想)?(?:購置|購買|買)/.test(t);
 const buy=!negatedBuy&&/購置|購買|買下|買入|買新|想買|要買|買會館|買一處/.test(t);
 const mortgageText=t.replace(/(?:不是|並非|不問|不打算)[^，,。；;]{0,22}(?:設定他項權利|抵押|[押壓]給銀行)(?=[，,。；;]|$)/g,'');
 const officeGuarantee=/(?:辦公室|辦公處所|會館|會所|不動產).{0,13}(?:拿去|拿給|向|給)?銀行(?:作保|做擔保|擔保貸款)/.test(mortgageText)&&/自己|自有|本會|名下/.test(t);
 const mortgage=(!negatedMortgage||mortgageText!==t)&&(/抵押|設定(?:他項權利|擔保)|[押壓]給銀行|拿.{0,10}[押壓](?:給|向)銀行/.test(mortgageText)||officeGuarantee);
 const rules=/大會|聯席|追認|代表(?:點頭|同意|先過|先同意)|會員(?:點頭|同意)|先辦|先做|先處理|先簽|先點頭|理事長.{0,7}簽|如何|怎麼|可以|行嗎|報備|備查|第16條/.test(t);
 if(!rules&&!(venue&&(follow||negatedMortgage)))return null;
 if(!mortgage&&!(venue&&(follow||negatedMortgage||/只(?:是|把)|另(?:外)?借/.test(t)))&&!(buy&&(follow||commerce)&&/特殊需要|特別需要|確有需要/.test(t)))return null;
 if(/出售|賣掉|轉讓/.test(t)&&!(venue&&negatedMortgage))return null;
 const kind=guild&&commerce?'商業團體':guild?'商業同業公會':commerce?'縣市商業會':prior.type;
 const steps=[];
 if(mortgage)steps.push(['設定抵押｜先通過再處理','本團體會員（代表）大會須先就這筆抵押正式通過，才能設定，並報團體主管機關備查。不能用大會概括授權加理監事聯席通過取代，也不能先抵押再追認；特殊程序只適用於符合條件的不動產購置。另依規定核對簽署權及地政登記。']);
 if(buy)steps.push(['購置｜特殊需要才可走授權程序','一般由會員（代表）大會先通過，處理後報主管機關備查。有特殊需要的購置才可先取得本團體大會授權、經合法理監事聯席會議通過後處理，買入後再提大會追認及報主管機關備查。沒有先授權或沒有合法聯席決議，不得先買。']);
 if(venue)steps.push(['借用別人的場地｜另查使用約定','僅短期借場地開會，不取得、移轉不動產，也不設定他項權利，這件事不套第16條的不動產議決、備查程序。另核對場地主同意、使用約定與團體內部授權；有費用則依章程、預算與憑證辦理。']);
 if(guild&&commerce)steps.push(['兩個團體的決議不能互用','商業同業公會與縣市商業會應各自按本身交易及權限辦理；不能拿一方的大會或聯席決議替另一方。']);
 const refs=[{...tradeLaw,source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050106'},...(mortgage?[auth.registration]:[])];
 const summary=mortgage?'不能先抵押再追認。這筆抵押應先經本團體會員（代表）大會通過，再辦理並報主管機關備查。'+(buy?'購置要分開看。':'')+(venue?'只借用外部場地也要分開看。':''):buy?'確有特殊需要的購置，且本團體大會已有效授權、理監事聯席也合法通過，才可以依授權辦理。買入後仍須提大會追認並報主管機關備查。':'如果只是借用別人的場地開會，沒有設定抵押或其他不動產交易，不適用第16條的議決及備查程序。';
 return {...fn(kind+'｜購置、抵押與借用分開',summary,steps,refs,{kind:'commercial-property-mortgage',type:kind}),guarded:true};
}
function commercialVenue(q,prior){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>345)return null;
 const clean=t.replace(/(?:不是|而非|並非)(?:在問|要問)?(?:一般協會|職業工會|職業公會|工業同業公會)(?=[,，。;；、]|而是)/g,'');
 const inherited=prior?.kind==='commercial-venue'&&/^(?:同一(?:個)?公會|這(?:個|家)公會|再補充|更正|我更正|那)/.test(clean)&&!/換題|另問|另外一題|換個問題/.test(clean);
 const explicit=/商業同業公會|同業做生意的公會/.test(clean)&&!/(?:不是|並非)商業同業公會/.test(clean);
 if(!(explicit||inherited)||/工業同業公會|職業(?:工會|公會)|合作社|工會|基金會|解散|清算|私人名下|個人名下|租用他人|想買|要買|購置.*(?:追認|也要|還要)|抵押|讓與擔保/.test(clean))return null;
 const place=/會館|不動產|自有(?:房地|房屋)|名下(?:房地|房屋|土地)|會所/.test(clean);
 if(!place&&!inherited)return null;
 const notSale=/(?:不是(?:要)?|並非(?:要)?|不打算|沒有要|未要)(?:先)?(?:賣(?:掉)?|出售|過戶)/.test(clean);
 const transaction=clean.replace(/(?:不是(?:要)?|並非(?:要)?|不打算|沒有要|未要)(?:先)?(?:賣(?:掉)?|出售|過戶)/g,'').replace(/(?:一定要用|要套用|能否套用|是否用|不用|等同|算)出售(?:的)?(?:門檻|流程|規定)/g,'');
 const sale=/出售|賣掉|想賣|要賣|會館賣|直接賣|賣會館|能賣|可以賣|同意就能賣/.test(transaction)||inherited&&!notSale&&prior.sale&&/補助|會費|異議|門檻/.test(clean);
 const loan=/(?:借給|借出|借(?:用)?(?:自己|名下|自有).{0,8}(?:會館|會所)|借(?:用)?(?:會館|會所)(?:給|一晚|一天)|借.{0,10}(?:給|用一晚|用一天)|短期.{0,4}借用)/.test(transaction)&&!/(?:不是|不)(?:要)?借(?!.*(?:一晚|一天|給))/.test(transaction);
 const common=(title,summary,steps,refs,mode)=>({...fn(title,summary,steps,refs,{kind:'commercial-venue',sale:mode}),guarded:true,category:'商業同業公會｜會館使用與出售'});
 if(loan&&!sale){
  return common('短期借用會館，不直接套出售門檻','如果只是短期讓友會使用、不移轉所有權也不設定他項權利，不能只因是會館就套用不動產出售的雙重三分之二。不能僅憑理事長口頭同意就認定有權。',[['先查用途、權限及紀錄','核對公會章程、產權或使用契約、內部授權與場地使用辦法；留下時段、用途、費用、責任和點交紀錄。收清潔費也留收款及入帳憑證。若有補助或其他用途限制，先查原核定條件。']],[law('商業團體法第21條：依大會決議及章程執行職務','D0050100',21),tradeLaw],false);
 }
 if(!sale||!/大會|理事長|理事會|表決|票|先簽|直接賣|過戶|主管機關|補助/.test(clean))return null;
 const n=p=>{const x=clean.match(p)?.[1];return x==null?null:Number(x);};
 const total=n(/(?:全體會員代表|會員代表總數|應到|應計會員代表)(?:共|有|為|是)?(\d{1,5})(?!\d)/)??n(/(?:全體|名冊|應到)(?:共|有|為|是)?(\d{1,5})(?:人|位|名|個)/)??n(/(\d{1,5})(?:名|位|個)應計會員代表/);
 const at=n(/(?:實到|出席(?:人數)?)(?:有|為|是)?(\d{1,5})(?!\d)/)??n(/(\d{1,5})(?:人|位|名|個)(?:有效出席|實到|到場|出席|到(?=[,，。;；]))/);
 const yes=n(/(\d{1,5})(?:票|人)(?:同意|贊成)/)??n(/(?:同意|贊成)(?:有|為|是)?(\d{1,5})(?:票|人)/);
 const countOK=total>0&&at!==null&&at<=total&&!/委託|代理|停權|無效票|中途離席|迴避/.test(clean);
 const quorum=countOK?Math.ceil(total*2/3):null;
 const digits=countOK?('按題述有效人數，'+total+'位會員代表至少'+quorum+'位出席，實到'+at+'位。'+(at<quorum?'出席不足，這次不能通過，也不能依這次表決先簽約、過戶。':yes!==null&&yes<=at?'出席達標，出席者至少'+Math.ceil(at*2/3)+'票同意；現有'+yes+'票，'+(yes>=Math.ceil(at*2/3)?'數字上達標，仍須確認其他程序合法。':'同意票不足，不可依這次表決先簽約。'):'出席數達標；請再核對有效同意票，至少要'+Math.ceil(at*2/3)+'票。')):'不能只由理事長或理事會決定，也不能先出售再追認。';
 const funding=/(?:補助|核定函)/.test(clean)&&!/(?:沒有|不用|並無)補助/.test(clean);
 const steps=[
  ['兩個三分之二分開算','財產處分先要全體應計會員代表三分之二以上出席，另要出席代表三分之二以上同意；不是用全體代表同時當兩個分母。有委託、停權、離席或迴避時，先核實相應資格和有效人數。'],
  ['有效大會決議後再處理並報備','把出售標的、產權、議案、出席和票數據實留存；依法取得大會決議並核對代表簽署權限後才處理，並報管轄該公會的主管機關備查。地方或全國層級不同時，不先猜機關；不動產的過戶另走地政程序。第16條事前授權再追認的特例只限特殊需要的購置，不包括出售。'],
  ...(funding?[['補助購置需另核對原條件','大會同意不能代替原補助核定條件。核對核定函、契約、用途、權利及財產清冊，於出售前向原補助機關確認有無禁止、同意或返還要求；未確認前先不簽。']]:[]),
  ...(/會費|戶籍|價款/.test(clean)?[['價款和會員個資分開','價款、會費及交易費用各按憑證記帳，不直接用價款沖成已繳會費。價款和會議資料是否提供先核對閱覽資格及用途，不提供無關會員的戶籍或其他個人資料。']]:[])
 ];
 return common('商業同業公會出售會館：先算出席，再算同意',digits,steps,[guildVote,tradeLaw,...(funding?[auth.grant]:[])],true);
}
// Parse amounts inside each agenda item. A sale vote is never a charter vote.
function associationSeparateAgendaCounts(input,prior){
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>275||/信用合作社|合作社|工會|公會|罷免|除名|解散|選舉|同姓名|代理出席|委託書|贈與|讓售|涉訟|典權|設定地上權/.test(t))return null;
 const convert=x=>{
  if(/^[0-9]+$/.test(x))return +x;
  const digits='零一二三四五六七八九';
  if(x==='兩')return 2;
  if(x.includes('十')){const [a,b]=x.split('十');return (a?digits.indexOf(a):1)*10+(b?digits.indexOf(b):0);}
  return digits.indexOf(x);
 };
 const n='(?:[0-9]{1,4}|[一二三四五六七八九]?十[一二三四五六七八九]?|[一二三四五六七八九兩])';
 const safe=/(?:一般|普通|我們).{0,8}協會|協會自己的/.test(t);
 const corrections=/^(?:換題|換個問題|換一題)/;
 const compact=t.replace(/(?:沒有要|不是|非|不)(?:要)?(?:賣|出售|買賣|抵押)(?:或抵押)?(?:自己(?:的)?(?:會產|會館|房產)|自有(?:會產|會館|房產)|(?:協會)?會館)?/g,'').replace(/沒有設定抵押/g,'');
 const asksLease=/租(?:一間|用)?(?:別人的|他人的?|別家)?(?:短期)?(?:活動)?教室|只(?:是|想|要)?租別人的/.test(t);
 const leaseSubstance=compact.replace(/(?:是否|可否|要不要|還要|要)?(?:直接)?(?:套(?:用)?|照)(?:賣會館|賣不動產|出售不動產|財產處分)(?:用)?(?:三分之二|的?(?:表決)?門檻)?/g,'');
 if(safe&&asksLease&&/不是|僅租|沒有要賣|只(?:是|要)?租|不買賣/.test(t)&&!/出售|賣會館|財產處分|抵押/.test(leaseSubstance)&&!/表決|票|買下|轉讓|掛名|已出售/.test(leaseSubstance)){
  return {...fn('租他人的教室，不直接套出售不動產的門檻','不用直接套。只是短期租別人的教室辦活動，不等同協會出售自有不動產。先查章程、預算和租約簽署權限，不因「場地」兩字就套三分之二。',[],[auth.vote,auth.land],{kind:'ordinary-lease-only'}),guarded:true};
 }
 const countText=t.replace(new RegExp('(?:不是|並非|不等於|原先說|先前說)(?:合法|有效|實際)?(?:出席|到場)?(?:的有|有)?'+n+'(?:名|位|人|個人|個)?','g'),'');
 const hit=countText.match(new RegExp('(?:合法出席|有效出席|實際出席|有效到場|實際到場|依法出席|算出席|出席)(?:的有|有)?('+n+')(?:名|位|人|個人|個)|('+n+')(?:名|位|人|個人|個)(?:算出席|合法出席|有效出席|實際出席|有效到場|出席)'));
 const old=prior?.kind==='association-separated-agenda'&&!corrections.test(t)?prior:null;
 const follow=!!old&&/^(?:我)?更正[,，]/.test(t)&&/(?:只改|只把|出售會館的同意票|出售案的同意票)/.test(t)&&/(?:會館|出售案)/.test(t)&&!/如果|假設|可能|不確定|(?:沒|未)出席/.test(t);
 if(!safe&&!follow)return null;
 if(/如果|假設|比如說|還不確定.{0,5}(?:實到|出席)|應該有.{0,8}(?:人出席|同意)|兩個團體|另個協會/.test(t.replace(/如果只是同場另一案的例行活動/g,'例行工作計畫')))return null;
 const present=hit?convert(hit[1]??hit[2]):follow&&/出席.{0,12}不變|出席沒變/.test(t)?old.present:null;
 if(!Number.isInteger(present)||present<1||present>9999)return null;
 const sum=clause=>{
  const a=clause.match(new RegExp('(?:贊成的?|同意的?|投贊成的|投同意的?|贊成票(?:改成|就是|是)?|同意票(?:其實是|改成|為|是)?|同意人數)(?:有|為)?('+n+')(?:票|張|名|個人|人|位)?|('+n+')(?:票|張|個人|人|位)(?:答應|贊成|投同意|同意|通過)'));
  if(a&&!/不是.{0,6}(?:贊成|同意)|(?:不確定|不知道|未確認).{0,6}(?:同意|贊成)/.test(clause))return convert(a[1]??a[2]);
  if(/反對|棄權|廢票|未表決|沒有表決|不是|不知道|不確定|尚未確認|(?:投票|總)票數/.test(clause))return null;
  const b=clause.match(new RegExp('('+n+')票(?=$|[，,。？！?!；;])'));return b?convert(b[1]):null;
 };
 const rx={sale:/(?:賣|出售|處分)(?:掉)?(?:協會)?(?:自己(?:的|那間|那棟)?|自有)?(?:的)?(?:會館|房屋)|(?:自有|自己(?:的|那間|那棟)?)(?:的)?(?:會館|房屋)要(?:賣|出售)|出售(?:的|這一)?(?:案|提案)|會館出售|出售會館|會館要賣/,ordinary:/(?:例行活動|(?:年度|例行|普通|一般)?(?:工作|活動)(?:案|計畫))(?!.*[不未]是一般案)/,charter:/修章|(?:改|修改|變更)(?:章程)|章程(?:修訂|修改|變更|[0-9]+票)/};
 const pieces=t.split(/[,，。；;：:？！?!、]/).filter(Boolean);
 const a={sale:null,ordinary:null,charter:null};const activeTypes=new Set();let current=null;
 for(const c of pieces){
  if(/(?:沒有要|不|不是)(?:賣|出售|買賣)|有沒有法院|已向法院|法人登記未確認/.test(c)&&!/(?:否定問題)/.test(c))continue;
  const types=Object.entries(rx).filter(([k,x])=>x.test(c)).map(([k])=>k);
  if(types.length>1){current=null;continue;}
  if(types.length){current=types[0];activeTypes.add(current);}
  if(!current||/出席.+不變|(?:昨天|實際).{0,5}閉會|(?:另案|其他).{0,8}不改/.test(c)&&!types.length)continue;
  const val=sum(c);
  if(Number.isInteger(val)&&val>=0&&val<=present&&(!follow||current==='sale')&&a[current]===null)a[current]=val;
 }
 if(follow&&a.sale===null)for(const c of pieces){if(/會館|出售/.test(c)&&/改成|同意|贊成/.test(c)){const k=sum(c);if(k!==null&&k<=present){a.sale=k;break;}}}
 if(!activeTypes.has('sale')&&!follow||a.sale===null)return null;
 if(!/是否|有達|達到|夠|差|過|門檻|幾票|怎麼分|各自|分開|判斷.{0,12}同意票/.test(t))return null;
 const wantNotes=/紀錄|報備|備查/.test(t), closure=/(?:尚未|還沒|沒有|並未|未)(?:實際)?(?:閉會|散會|召開)|下週才開/.test(t)?'no':/(?:已(?:經)?|確實|昨天|昨晚)(?:正式)?(?:閉會|散會)/.test(t)?'yes':null;
 const threshold=Math.ceil(present*2/3);const plain=Math.floor(present/2)+1;const court=Math.ceil(present*3/4);
 const refs=[auth.vote,auth.land];
 const steps=[['同意票達標，不等於程序已有效','以題述有效出席人數試算，還要依應出席人數、適用章程、召集、議程及程序核對。出售自有不動產原則應先經有效的大會決議。']];
 if(!follow&&a.ordinary!==null)steps.push(['例行工作或活動計畫另外算','如果它是普通議案，至少'+plain+'票同意；'+a.ordinary+'票'+(a.ordinary>=plain?'達到':'未達')+'普通議案的同意票門檻，不與出售票數相加。']);
 if(!follow&&a.charter!==null){
  const noCourt=/(?:只有|僅有|只有縣府)立案|(?:未|沒有)(?:辦過|辦理|辦|向)?(?:法院)?法人登記/.test(t)&&!/不確定|未確認|還沒查/.test(t);
  const yesCourt=/(?:已經|已)(?:向法院)?(?:辦理|辦)?(?:法院)?法人登記|法院已登記/.test(t)&&!/不確定|未確認|還沒查/.test(t);
  const votes= '這案題述是'+a.charter+'票，不是出售案的票。';
  steps.push(['修章獨立判斷',votes+(noCourt?'僅主管機關立案，依人民團體法至少'+threshold+'票。':yesCourt?'法院登記的社團法人，以全體社員大會表決時計至少'+court+'票；書面同意另按全體社員算。':'若僅主管機關立案至少'+threshold+'票；法院登記且以全體社員大會表決時計至少'+court+'票。請只確認是否有法院法人登記，以及是全體社員大會還是代表制。')]);refs.push(law('民法第53條：社團法人修章','B0000001',53));
 }
 if(!follow&&asksLease)steps.push(['租用他人的短期教室分開看','只是租別人的教室，不等於出售、轉讓或抵押協會自有不動產；核對章程、預算和租賃授權。']);
 if(!follow&&/(?:決算|去年的帳|去年帳|年度帳).{0,6}(?:未表決|沒表決|沒過|未通過)/.test(t))steps.push(['決算如實記錄','未表決或未通過的決算不能寫成已通過，其他各案也按各自有效結果記錄。']);
 if(!follow&&wantNotes){steps.push(['會議紀錄從實際閉會算',closure==='no'?'這次未閉會；30日尚未起算。':closure==='yes'?'已閉會，應自實際閉會後30日內報主管機關備查，不用等另案通過。':'交代是否已實際閉會，會員（代表）大會才從實際閉會後30日算。']);refs.push(law('人民團體會務輔導辦法第12條：紀錄與備查','D0020094',12));}
 return {...fn('會館出售：按本案同意票判斷','按'+present+'位有效出席，出售自有會館的同意票至少'+threshold+'票。'+a.sale+'票'+(a.sale>=threshold?'達同意票數門檻，仍要確認依法成會及程序。':'未達這一案的同意票門檻。')+(follow?'其他議案的票不因此改變。':''),steps,refs,{kind:'association-separated-agenda',present}),guarded:true};
}
function associationKnownVote(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!/^(?:我們是)?(?:一般|普通)協會/.test(raw)||raw.length>180||/法人|公會|合作社|代理|委託|停權|離席|補助|抵押|未有|不確定|可能|不清楚/.test(raw))return null;
 const t=raw.replace(/不是義賣品/g,'');
 const sale=/(?:賣|出售)(?:協會)?(?:自有|自己那間)?會館|(?:協會)?自己那間會館要賣|自己名下的會館(?=[,，。])/.test(t);
 const ordinary=/普通活動案/.test(t), noClose=/(?:尚未|還沒)閉會/.test(t)&&/紀錄.{0,8}報備/.test(t);
 if(!sale||!/通過嗎|過了沒|夠不夠|過嗎/.test(t)||/簽約|租賃|借用|授權|章程|宣告|溯及|罷免|選舉/.test(t))return null;
 if((/另外|另問|兩案|兩個|也是|普通案|紀錄/.test(t)&&!(ordinary&&noClose))||(!ordinary&&noClose))return null;
 const attendance=t.match(/(?:有效出席|出席算)([0-9]{1,4})(?:位|人)|([0-9]{1,4})(?:位|個人)(?:有效出席|算出席)/);
 const yes=t.match(/([0-9]{1,4})(?:票|位|張)(?:同意|點頭)|(?:點頭|投同意)([0-9]{1,4})(?:張|票|位)/);
 if(!attendance||!yes)return null;
 const a=Number(attendance[1]??attendance[2]),y=Number(yes[1]??yes[2]);
 if(!a||y>a)return null;
 const need=Math.ceil(a*2/3), standard=Math.floor(a/2)+1;
 const ordinaryYes=ordinary?t.match(/普通活動案(?:也是|同樣有|有)?([0-9]{1,4})票/):null;
 if(ordinary&&(!ordinaryYes||+ordinaryYes[1]>a))return null;
 const steps=[['成會與票數是兩關','還要確認本次有應出席會員或代表過半數出席，並核對章程及程序。達同意票數不等於已依法通過。']];
 if(ordinary){const y2=+ordinaryYes[1];
  steps.push(['普通活動案另算','一般決議須出席者過半數同意。現在按'+a+'位出席，至少'+standard+'票；'+y2+'票'+(y2>=standard?'達到':'未達')+'一般案同意票門檻。']);
  steps.push(['這場還沒閉會，紀錄備查未起算','會員（代表）大會紀錄依實際閉會後30日內報主管機關備查，各案結果照實記載。']);
 }
 return {...fn('會館處分：按有效出席人數試算同意票','有效出席'+a+'位，處分會館需出席者三分之二以上同意，至少'+need+'票。'+y+'票'+(y<need?'不夠，未達處分門檻。':'達同意票數門檻，仍要確認依法成會及程序。'),steps,[auth.vote,auth.land,...(ordinary?[law('人民團體會務輔導辦法第12條：紀錄與備查','D0020094',12)]:[])],{kind:'association-known-attendance-sale',present:a}),guarded:true};
}
function route(q,prior){
 const split=associationSeparateAgendaCounts(q,prior);if(split)return split;
 const bounded=associationKnownVote(q);if(bounded)return bounded;
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>480)return null;
 if(/(?:向|跟)(?:屏東縣政府|縣府|公所|主管機關|政府).{0,12}(?:查|調閱|申請.{0,8}(?:文件|資料|憑證)|索取).{0,24}(?:核銷|文件|資料|報表|單據)|政府資訊公開/.test(t)&&!/不是.{0,5}(?:向|跟)(?:縣府|公所).{0,4}(?:查|調閱)/.test(t))return null;
 const vote=propertyVote(t,prior,raw);if(vote)return vote;
 const deal=propertyDeal(t,prior,raw);if(deal)return deal;
 const b=t.replace(/(?:不是|並非)(?:在問|要問)?(?:一般)?(?:協會或信用合作社|協會或信合社|信用合作社|信合社|社會團體|協會|合作社)(?=[,、;。是而])/g,'');
 if(/信用合作社|信合社/.test(b)&&/理事(?:長)?|負責人|授信職員/.test(b)&&/借款|貸款|房貸|抵押/.test(b)&&/簽|代表|核准|授信|放款|誰辦/.test(b)){
  const pick=b.match(/;授信人確認:(inside|outside)$/)?.[1];
  const inside=pick==='inside'||/(?:向|跟|找)(?:自己的?信合社|本信用合作社|本社)(?:辦|申請)?(?:借|貸|房貸|授信)|(?:本信用合作社|本社)(?:要|想|可)?(?:放款|貸款|提供授信)給(?:本社)?理事/.test(b);
  const outside=pick==='outside'||/(?:其他|別家|另一家|外部)(?:銀行|信用合作社|信合社).{0,9}(?:借|房貸|貸款)/.test(b);
  const result=fn('信用合作社的理事借款：先辨認誰放款',inside?'若本人向自己任職的信用合作社借款，先按利害關係人授信審查，不能由借款理事自己決定或替金融機構簽。':outside?'若理事個人只向其他金融機構借、原任職信合社不是借款、作保或抵押的一方，先由承貸機構依自己的授權辦理，不把它當成本社對理事放款。':'請先確認是任職的信合社放款，還是外部金融機構放款，兩者不能套用一般合作社借款規則。',[
   ['本社對關係人授信不是一般合作社的借款','信用合作社法第37條準用銀行法第32、33條等規定。涉及本社負責人或利害關係人時，須核對擔保及不得有較優惠條件等規範；達法定門檻需依特別程序。個案請由信合社的授信、法遵和監督程序查授信者、借款人與有權簽署職位，不依理事頭銜或章程單獨推定。']
  ],[{title:'金管會：信用合作社法第37條',source:'https://law.fsc.gov.tw/LawContent.aspx?id=FL006436'},law('銀行法第33條：關係人擔保授信','G0380001',33),{title:'信用合作社準用銀行法第33條的授權辦法',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380235'}],'credit');
  if(!inside&&!outside){
   result.choiceHeading='這筆是由哪一家放款？';
   result.choices=[['由理事任職的信合社放款','inside'],['理事向其他金融機構借款','outside']].map(([label,k])=>({label,question:raw.replace(/[;；]授信人確認:[a-z]+$/,'')+'；授信人確認:'+k}));
  }
  return result;
 }
 if(/信用合作社|信合社|農會|漁會|工會|公會|公寓大廈|解散|清算/.test(b))return null;
 const assoc=/協會|社會團體|社團法人/.test(b);
 const cooperative=/合作社|社員大會/.test(b)&&(/合作社|本社|社方/.test(b));
 const continuing=prior&&/^(?:那|更正|我更正|補充|上面|前面)/.test(b)&&!/另問|換一題|換個題|新問題/.test(b);
 const officialProperty=/房地|房屋|房子|不動產|土地|會館|會所|地政|場地尾款|會址/.test(b);
 const mortgage=/抵押|設定擔保|房貸/.test(b);
 const loan=/貸款|借款|借錢|借入|借出|轉借|貸給|轉貸|再融資|尾款|債務|舊貸/.test(b);
 const guarantee=/保證人|連帶保證|保人|作保|擔保他/.test(b);
 const officerLoan=/(?:理事長|主席|理事)(?:自己|本人的?|個人的?|私人).{0,9}(?:銀行|房貸|借款|貸款|簽)|(?:理事長|主席|理事)(?:的)?(?:個人|私人).{0,7}(?:貸|借)|(?:私人|個人)(?:的)?(?:貸款|房貸|借款)|(?:轉借|借給|貸給|轉貸給)(?:本社|那位|該名|該|本會)?理事(?:本人)?/.test(b);
 const noOfficer=/(?:不|沒有|沒)(?:要|會|再|會再)?(?:把錢)?(?:轉借|借給|貸給|轉貸給)(?:該|本社)?理事|只(?:有|是)(?:社方|本社|合作社)(?:自己)?(?:的)?契約/.test(b);
 const subsidy=(/補助/.test(b)||continuing&&prior?.kind==='coop'&&prior?.subsidy)&&!/不涉及補助|沒有補助|沒用補助/.test(b);
 const soleOfficer=/只有.{0,13}(?:理事長|主席|理事).{0,5}(?:個人簽|私人簽|自己簽)|(?:理事長|主席)自己.{0,7}(?:貸款|借款).{0,9}(?:當成|算|列).{0,9}(?:協會|團體)/.test(b)&&/(?:沒有|沒有做|不是|未曾)(?:協會|團體).{0,5}(?:保證|作保)/.test(b);
 if((cooperative||continuing&&prior?.kind==='coop')&&loan&&(officerLoan||noOfficer||/個人交易|兩份契約/.test(b))){
  const related=officerLoan&&!noOfficer;
  return fn(related?'合作社借款與轉借理事：兩份契約分別確認代表':'只有合作社自己的借款：先查正常的代表及決議',
   related?'銀行借給合作社，和合作社再借給理事本人，是兩份契約。確認兩筆各自可以辦、由誰決定、由誰簽，不能讓同一名借款理事代合作社簽自己的借款。':'照你更正的事實，若借款只供合作社自己使用，且銀行契約不是與理事本人訂立，就不因理事兼主席而套用第39條的理事本人交易。',
   [['銀行貸款由哪一方簽','合作社法第34條：理事依法律、章程和社員大會決議執行，由互推的一人或數人對外代表。先核對章程、借款及抵押的金額與決議權限、實際登記或授權；不直接套一般協會財務辦法。沒有章程及決議，不能判定要不要另經社員大會。'],
   ...(related?[['另外轉借本社理事本人：監事才代表合作社','合作社法第39條第1項第4款適用於合作社與該理事本人訂約；監事代表合作社這一方。先釐清轉借是否符合社務目的與適用規定、由誰核准，利害理事不要參與決定自己的條件，也不要替合作社簽；監事知情不是同意。']]:[]),
   ...(mortgage?[['設定新抵押與清掉舊擔保分開','查登記謄本、舊貸清償與塗銷文件，和銀行確認新貸、權利順位與設定時間。依民法第758條，不動產物權的法律行為須書面和登記；是否清掉舊貸也要分開確認。']]:[]),
   ['本金、利息與費用留原始憑證',related?'將銀行借款與可能的轉借應收分開，利息及銀行費用按實際契約、憑證和歸屬年度處理；不要帳上只列淨額。記帳不能代替核准私人轉借。':'以社方借款與實際場地價款的文件分別留憑證，利息、費用依合作社會計基礎及歸屬年度處理。'],
   ...(subsidy?[grant]:[])],[auth.coop,...(related?[auth.coopOfficer]:[]),auth.finance,...(mortgage?[auth.registration]:[]),...(subsidy?[auth.grant]:[])],{kind:'coop',subsidy:!!subsidy});
 }
 if(!assoc&&!continuing)return null;
 if(!cooperative&&soleOfficer&&loan){
  return fn('理事長個人債務，不因協會收到或更新名冊就變成會債','按你說的情況，借款只由理事長個人簽、協會未作保，不能單憑他是理事長或縣府收件，把個人債務列為協會債務。',[
   ['先核對契約上有哪些人承擔義務','核對借款人、共同借款人、保證人與抵押人，是否另簽保證、承擔或有其他約定；縣府名冊不是借款文件。不要為還私人債務先用協會帳戶或印章。若銀行已主張團體有責任，保留文件並向法律專業確認。']
  ],[auth.guarantee,auth.registration],'association');
 }
 const thirdTitle=officialProperty&&/(?:登記|謄本|名義).{0,12}(?:創辦人|前任|個人|私人|本人)|(?:創辦人|前任|理事長|別人).{0,9}(?:名下|名義)/.test(b)&&/過戶|移轉|轉讓|登記給/.test(b);
 if(!cooperative&&thirdTitle&&mortgage){
  return fn('會館在個人名下：先查所有權及補助，不要過戶給新任後再抵押','協會出錢或曾受補助，不等於謄本上的所有權已移到協會。沒有查明前，先不要過戶、抵押或替任何一方簽字。',[
   ['先查謄本和出資、登記的關係','查最新登記所有權與抵押、買賣契約、出資及使用紀錄，是否另有借名、返還或其他約定。登記變更不是改選交接；理事會的同意或縣府核備，不會自行移轉登記，也不會把協會資金變成新任私人財產。必要時由法律或地政專業確認誰有權辦。'],
   ['先釐清產權，才談協會大會','確認為協會財產時，處分及抵押才按社會團體財務處理辦法第13條與人民團體法第27條辦大會程序。即使有大會決議，也不能單獨代替所有權人依法簽署、取得權利或登記。'],
   ...(subsidy?[grant]:[]),
   ['不要用職稱判誰還款','借款人、保證人和提供房地抵押的人可能不同，須逐份核對契約與登記，協會沒有授權不得拿印章或帳戶代私人借貸。']
  ],[auth.registration,auth.land,auth.vote,auth.guarantee,...(subsidy?[auth.grant]:[])],'association');
 }
 if(!cooperative&&guarantee&&officerLoan){
  const notMortgage=/不抵押|未抵押|沒有抵押|不設定抵押/.test(b)&&!/若|如果|假如|也要/.test(b);
  return fn('理事長私人借款：協會作保不是協會自己借錢','先不要蓋章。即使不抵押會產，團體簽保證仍可能在借款人不還時承擔清償責任；理事會同意或有縣府核備文件，都不能單獨證明能辦。',[
   ['先辨認銀行文件上的角色','依民法第739條，保證是對債權人承擔債務人不履行時代為履行的契約。把私人借款人、協會保證人、抵押所有權人和誰代表協會分開。應先確認章程目的、適用的法律、完整授權和是否損及團體利益，不直接判保證有效。'],
   ['先處理利益衝突，再決定由誰簽','不要讓個人借款的理事長同時代表協會處理自己的保證。依民法第106條所涉自己代理或雙方代理及實際契約逐件核對；已登記的社團法人，涉及自身利害關係而可能使社團受損的會員，民法第52條第4項不得表決或代理表決。用章程、合法決議及有權代表文件核實，不能只拿立案或理事名冊核備。'],
   ...(!notMortgage&&mortgage?[land]:[]),...(subsidy?[grant]:[])
  ],[auth.guarantee,auth.proxy,auth.conflict,...(!notMortgage&&mortgage?[auth.land,auth.vote,auth.registration]:[]),...(subsidy?[auth.grant]:[])],'association');
 }
 if(!cooperative&&assoc&&officialProperty&&mortgage&&loan&&/(?:大會|監事|理事會).{0,14}(?:沒|未|通過|同意|簽名|能|要)|送地政|先簽/.test(b)&&!/不抵押|未設定且不會設定|沒有抵押/.test(b)){
  return fn('協會房地抵押：先查大會決議及授權，再送地政','不要僅憑理事會通過或監事簽名，先代表協會簽抵押或辦地政設定。',[
   land,['借款契約也看授權','再分開核對實際借款人、借款用途、章程授權、預算及還款安排；大會同意抵押不代表所有借款或擔保條件都已獲准。'],...(subsidy?[grant]:[])
  ],[auth.land,auth.vote,auth.registration,...(subsidy?[auth.grant]:[])],'association');
 }
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={commercialPurchaseOrder,associationSeparateAgendaCounts,route,commercialVenue,commercialPropertyMortgage};return;}
root.verifiedCommercialPropertyMortgage=commercialPropertyMortgage;
root.verifiedCommercialPurchaseOrder=commercialPurchaseOrder;
root.verifiedAssociationSeparateAgendaCounts=associationSeparateAgendaCounts;root.verifiedPropertySecurityTriage=route;
root.verifiedCommercialVenueDisposition=commercialVenue;
root.verifiedOralPropertySequence=(q,prior)=>{
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>210||/除名|修章|清算|信用合作社|要我把|公開|個資/.test(t))return null;
 const r=propertyVote(t,prior,String(q??''));
 return r?.propertySecurityContext?.oralOwned||r?.propertySecurityContext?.exactPropertyVote||r?.title==='短期借用場地，不是出售團體財產'||r?.title==='先確認是借用場地還是出售自有房地'||(prior?.oralOwned&&/^(?:更正|不是|補充|那)/.test(t)&&r?.title==='改成設定抵押，原出售票不能沿用')?r:null;
};
})(typeof window!=='undefined'?window:globalThis);
