(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const rule={title:'商業團體法施行細則第42條：第一次書面通知期限',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=42'};
const moi={title:'內政部函釋：沒有同業公會時，加入所屬地區商業會及通知程序',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219420'};
const labels={local:'屏東有相符的商業同業公會',none:'屏東沒有相符的商業同業公會'};
const command='櫃檯確認屏東商業入會:';
const trueLocal=/(?:屏東(?:縣)?|本縣|當地|當區|本地|縣內)[^，。；？！]{0,8}(?:已有|(?<!沒有)(?<!無)(?<!有沒)(?<!沒)有(?:成立|相符|對應|該業|商業同業公會|符合)|各有)/;
const trueNone=/(?:屏東(?:縣)?|本縣|當地|當區|本地|縣內).{0,10}(?:沒有|還沒|尚未|未成立|找不到|無).{0,16}(?:該業|相符|對應|該行業|同業)?(?:商業同業公會|同業公會|公會)|(?:沒有|還沒|尚未|未成立|無).{0,15}(?:成立)?(?:該業|相符|對應)(?:的)?(?:商業同業公會|同業公會)/;
// Chapter V's commerce associations are not the same legal actor as a trade guild.
function countyCommerceDues(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>350||/停權|欠費|裁罰|欠繳|清算|公益勸募|罷免|個資|工業(?:同業)?公會|全國商業總會|直轄市商業會|省商業會|合作社/.test(q))return null;
 const t=q.replace(/(?:不是|並非)(?:一般)?(?:協會|社會團體|(?:商業)?同業公會|縣商業會)(?=$|[,，。;；!?]|而是)/g,'');
 const county=/(?:屏東縣|(?:本|各)?縣(?:[（(]市[）)])?)(?:的)?商業會/.test(t);
 const guild=/商業同業公會|同業公會|自己行業公會|公司繳(?:它自己行業的?)?公會/.test(t);
 const follow=prior?.scope==='county-commerce-dues'&&/^更正/.test(q)&&!/(?:換題|另問|新一題)/.test(q);
 if(!(county&&guild||follow)||!/(?:會費|繳費|費額|收費|繳一筆|級距)/.test(t))return null;
 // Case-specific amendment arithmetic only in a clearly labelled second (guild) case.
 const newDues=/先收|調整|改(?:常年)?會費|新常年會費|收費議案|章程變更/.test(t);
 const bothCases=/甲.{0,12}縣商業會.*乙.{0,6}(?:商業)?同業公會/.test(t);
 let nums=null;
 if(newDues&&bothCases){
  const sec=t.slice(t.search(/乙.{0,6}(?:商業)?同業公會/));
  const qn=sec.match(/(?:總共|應到|全體)?(\d{1,4})(?:位|名|人)?(?:會員)?代表/);
  const an=sec.match(/(?:親到|實到|只到|到場(?:有)?)(\d{1,4})(?:位|名|人)?/);
  const yn=sec.match(/(\d{1,4})票(?:贊成|同意|通過)/);
  if(qn&&an&&yn&&+an[1]<=+qn[1]&&+yn[1]<=+an[1]&&+qn[1]>0&&!/代理|委託|停權|離席/.test(sec))nums={total:+qn[1],at:+an[1],yes:+yn[1]};
 }
 if(!nums&&follow&&newDues&&/乙.{0,18}(?:不變|照舊|沒改)/.test(t)&&!/\d|另(?:有|算)/.test(t))nums=prior.nums;
 if(newDues&&!nums)return null;
 const corp=/甲.{0,18}(?:公司|行號).{0,10}(?:,|。|不是團體會員|$)|(?:直接會員|個別會員)資格的(?:公司|行號)/.test(t);
 const lessons=[['縣商業會：團體會員與公司會員用不同基準',
  (corp?'你已更正甲是具直接會員資格的公司，不以團體會員方式計算。':'縣商業會的團體會員（例如屬於該縣商業會的各業公會），常年會費按該團體會員的常年會費十分之一至十分之二，在縣商業會章程中訂定。')+
  '縣商業會直接會員的公司、行號，所繳常年會費不得超過各團體會員繳納常年會費的最低金額，數額看縣商業會章程。直接會員每家派一位，由負責人或經理人充任；團體會員按其負擔的經費比例，在縣商業會章程中決定代表名額。'],
  ['商業同業公會：公司會費分級與其代表', '會員公司、行號的常年會費以資本額並參照營業額分級，由該同業公會章程定級數標準及繳納辦法；公司代表一至七人，按會費級距由該同業公會章程規定。兩組章程、會費及名冊各自核對，不互套。']];
 if(nums){
  const m=Math.ceil(nums.total*2/3), y=Math.ceil(nums.at*2/3), fail=nums.at<m||nums.yes<y;
  lessons.push(['乙的修章表決與實施',
    '理事會可以提案；調整章程的常年會費標準仍須會員代表大會議決。如果 '+nums.at+' 位是有效總出席，章程變更需有效 '+nums.total+' 位中的至少 '+m+' 位出席，並且出席者中至少 '+y+' 票同意。實際是 '+nums.at+' 位、'+nums.yes+' 票。'+(fail?'這案沒有通過法定門檻，不得把它當成已核定的新費額先收。':'按這組數字達兩道門檻；仍須核對通知、章程程序及主管機關要求，再依正式生效條件實施。')]);
 }
 return {direct:true,guarded:true,category:'商業團體｜常年會費與會員代表',title:'縣商業會、同業公會：各看自己的會費標準與章程',
  summary:'不能用同一張級距表。縣商業會要先分團體會員或直接會員公司；同業公會的公司常年會費按資本額並參照營業額分級。'+(nums&&nums.at<Math.ceil(nums.total*2/3)?'乙的出席不足，不能先收未通過的新會費。':''),
  steps:lessons,refs:[law(59),law(60),law(33),law(15),...(nums?[law(29)]:[])],
  questionState:{focus:'county-commerce-dues'},localGuildContext:{scope:'county-commerce-dues',nums}};
}
function countyCommerce(raw,prior){
 const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>320||/財產|出售|賣會館|借場地|會費|解散|欠費|罷免|會議通知|報備|開罰|裁罰|分公司|分店|兼營|工業會|職業工會|社員|合作社/.test(q))return null;
 const t=q.replace(/(?:不是|並非)(?:(?:屏東|本)?縣(?:[（(]市[）)])?商業會|全國商業總會)(?=$|[,，。;；!?])/g,'');
 const county=/(?:屏東縣|(?:本|各)?縣(?:[（(]市[）)])?)(?:的)?商業會/.test(t);
 const national=/全國商業總會/.test(t);
 if(/直轄市商業會|省商業會/.test(t)||county&&national)return null;
 const continued=prior?.scope==='county-commerce-membership'&&/^更正/.test(q)&&!/^更正.{0,10}(?:換題|另問)/.test(q);
 if(!(county||national||continued)||!/(?:加入|入會|直接入|會員|代表|公司|行號|老闆|負責人|投票)/.test(t))return null;
 const info=(title,summary,steps,refs,context)=>({direct:true,guarded:true,category:'商業團體｜會員與代表資格',title,summary,steps,refs,localGuildContext:context,questionState:{focus:'county-commerce-membership'}});
 const membershipAsk=/商業會的?會員(?:是否|是不是)?(?:是|包括|包含|有|由)|(?:店家|行號|公司|商號)自己.{0,8}直接入|直接(?:入會|加入|加(?:嗎|呢|[，,。?？]|$)|當|成為|入(?:那邊|(?:屏東)?縣商業會|嗎|[，,。?？]|$))/;
 if(!national&&!continued&&!membershipAsk.test(t)&&!/代表|公司(?:可不可以|能不能|能否|能|可|能不?能)?(?:自己)?派(?:一|1|幾)(?:位|名|個)|團體會員|個別會員/.test(t))return null;
 if(national){
  return info('全國商業總會的會員不是個別公司','不能拿縣商業會的第55條當成個別公司直接加入全國商業總會的依據。',[
   ['按全國總會的會員名單類型核對','商業團體法第58條列的是省（市）商業會、全國性各業商業同業公會及其全國性聯合會、全國性輸出業同業公會聯合會，以及未組織全國性聯合會的特定地區輸出業同業公會。公司有自己的公會，不因此直接取得全國總會會員或投票身分。'],
   ...(/(?:縣內|屏東).{0,12}商業同業公會/.test(t)?[['同題地方公會另外算','各業商業同業公會依第12條由符合條件的公司或行號加入，再由公司或行號指派會員代表。']]:[])
  ],[law(58),law(12)],{scope:'national-commerce-membership'});
 }
 // Read the factual clause, not a nearby affirmative "有登記" in a different clause.
 const scopes=t.split(/[，,。；;！？!?]/).filter(Boolean);
 const localMark=/(?:屏東|該縣|本縣|縣內|當地|所在地|本業|這一行|本行業|這種行業|這個業別|該業別|自己的公會|相符)/;
 const guildMark=/(?:商業)?同業公會|(?:該業|該行|本業|自己(?:行業)?的)公會/;
 const unknown=/(?:不確定|不知道|不清楚|沒查清|有沒有|是否有).{0,14}(?:同業)?公會/.test(t);
 const negative=/(?:沒(?=自己的公會)|沒有|尚無|沒有組|未(?:組|設|成立)|沒(?:組|設|成立|在(?:屏東|縣內|本縣|當地)(?:組|設|成立))|無)(?:[^，,。；;！？!?]{0,18})(?:商業同業公會|同業公會|相符公會|自己的公會)/;
 const positive=/(?:有(?:相符|對應|成立|設立|組織|該業|自己的|縣內|商業同業公會|本業|本業的)|已(?:經)?(?:加入|是|設有|有|成立)).{0,14}(?:同業公會|公會的會員|公會)/;
 let factual=scopes;
 if(/^更正/.test(t)&&scopes.some(c=>/^(?:現在|現已|更正後|實際上)/.test(c)&&guildMark.test(c))){
  factual=scopes.filter(c=>/^(?:現在|現已|更正後|實際上)/.test(c));
 }
 // In a paired correction, only the asserted half supplies the current local fact.
 if(factual.some(c=>/^(?:而是|其實|正確是|實際是)/.test(c)&&guildMark.test(c))&&factual.some(c=>/^(?:不是(?:說)?|並非|不是原來)/.test(c)&&guildMark.test(c))){
  factual=factual.filter(c=>!/^(?:不是(?:說)?|並非|不是原來)/.test(c));
 }
 const neg=factual.some(c=>localMark.test(c)&&negative.test(c));
 const pos=factual.some(c=>localMark.test(c)&&!negative.test(c)&&positive.test(c))
  ||factual.some(c=>/那個行業的縣內公會已經加/.test(c))
  ||factual.some(c=>/有相符的?屏東縣商業同業公會/.test(c)&&!negative.test(c));
 const status=unknown||neg&&pos?null:neg?'none':pos?'present':null;
 const many=/團體會員|派幾個|派幾位|幾席|代表(?:名額|人數)|(?:各|誰)出席代表|誰(?:是|派|當)代表|由誰/.test(q);
 const summary=status==='present'?'就這個已有相符縣內同業公會的業別，公司不因此成為縣商業會的個別會員，老闆也不能單靠這個身分代表公司去縣商業會投票。':status==='none'?'若公司或行號在縣內依法領照，且確認該業沒有縣內商業同業公會，可按縣商業會的公司、行號會員類別辦理；不是由老闆以個人身分入會。':'先分兩邊：各業商業同業公會的會員通常是依法加入的公司或行號；縣商業會則以縣內各業同業公會，以及無相應縣內同業公會的合格公司、行號為會員。';
 const steps=[
 ['縣商業會：會員資格與代表分開','商業團體法第55、60條：縣內商業同業公會是縣商業會的團體會員。團體會員依其負擔經費的比例，由該縣商業會章程規定代表名額；不是同業公會會員公司各派一位。公司、行號若具直接會員資格，每家限一位，由負責人或經理人充任。'],
 ['縣內商業同業公會：會員公司指派代表','依第12條，有相符地區及業別公會時，是公司或行號本身加入同業公會，並指派會員代表出席該公會。依第15條，每家公司、行號一至七人，按會費等級由該公會章程決定。成為該公會代表，不等於同時成為縣商業會代表。']
 ];
 if(many||!status)steps.push(['只在資料不足時核業別與章程','請確認實際業別、縣內是否有相符的同業公會、縣商業會的有效章程與團體會員經費分攤。沒有章程及各團體負擔比例，不猜某團體名額。']);
 return info('縣商業會與商業同業公會：誰是會員、誰當代表',summary,steps,[law(55),law(60),law(12),law(15)],{scope:'county-commerce-membership',status});
}
function route(raw, prior){
  const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
  if(!q||q.length>440)return null;
  const chosen=q.startsWith(command)?q.slice(command.length):null;
  const continuing=!/(?:換新題|換個案|另問|換題|換一題)/.test(q.slice(0,12))&&/^(?:更正|補充|那如果|那剛才|這家公司|這家行號)/.test(q);
  const carry=prior&&(chosen||continuing)?prior:null;
  if(chosen&&(!carry?.unknown||!labels[chosen]))return null;
  if(/分公司|分店|總公司|門市|外國公司|境外|工業(?:同業)?公會|工業會|職業工會|職業公會|醫師公會|合作社|社團法人|一般協會|社會團體|勞資爭議|選舉|罷免|退會|理監事|尚未開業|還沒開業|未辦登記|沒有登記|沒登記|無照/.test(q))return null;
  if(!chosen&&(!/(?:公司|行號|商號)/.test(q)&&!carry||!/屏東/.test(q)&&!carry||!/商業同業公會|同業公會|商業會|商業公會|該業公會/.test(q)||!/入會|加入|當會員|開罰|裁罰|罰鍰|沒入|會員是|(?:本縣|屏東).{0,5}有沒有成立該業公會/.test(q)))return null;
  const multi=/(?:兩家|二家|2家).{0,9}(?:公司|行號|業者)?|甲.{0,150}乙/.test(q);
  const businessMany=/(?:兩業|二業|2業|多業|兩個營業項目|二個營業項目|多項營業|至少加幾業)/.test(q)||Boolean(carry?.businessMany);
  const unknown=!chosen&&/(?:不知道|不確定|不清楚|尚未確認|還沒查).{0,14}(?:有沒有|是否|有無|存在|成立)/.test(q);
  const no=trueNone.test(q), yes=trueLocal.test(q);
  const site=chosen||(unknown?null:multi?(no&&yes?'both':null):no&&!yes?'none':yes&&!no?'local':carry?.site||null);
  const asksProcedure=/通知|通知書|開罰|裁罰|罰鍰|處罰|直接罰/.test(q)||Boolean(carry?.asksProcedure);
  const steps=[],refs=[law(12)];
  if(site==='none'||site==='both'){
    steps.push([site==='both'?'甲｜確認屏東沒有該業公會':'沒有該業公會，不是免入會','在屏東開業並依法登記的公司、行號，確認縣內沒有該業商業同業公會時，應在開業後一個月內加入屏東縣商業會。加入鄰縣公會不能取代這項義務。會員是公司或行號，不是員工；可持登記資料及實際業別請屏東縣政府社會處核對應加入哪個團體。']);
    refs.push(law(55),moi);
  }
  if(site==='local'||site==='both'){
    steps.push([site==='both'?'乙｜屏東有相符的公會':'有相符公會，加入本地公會','由公司或行號本身當會員，不是負責人或員工以個人身分代替。自開業後一個月內加入屏東相符的商業同業公會；另加入外縣市同業公會不能取代。'+(businessMany?'同時經營兩業以上，且沒有其他法律另作規定時，至少選擇一業加入對應公會。':'')]);
  }
  if(!site){
    steps.push(['先確認實際營業的業別，以及屏東有無相符公會','公司或行號而非員工，是應辦入會的對象。在屏東有相符的商業同業公會就加入當地該業公會；確認沒有該業公會時，依法登記的公司、行號加入屏東縣商業會。可帶公司或商業登記資料及實際營業項目，請屏東縣政府社會處核對。']);
    refs.push(law(55),moi);
  }
  if(asksProcedure){
    steps.push(['不是一逾期就罰，先後有兩道通知','若尚未收到第一次書面通知，不能因為開業已逾一個月就直接罰。由'+(site==='local'?'該商業同業公會':site==='none'?'屏東縣商業會':'應加入的商業同業公會或屏東縣商業會')+'先書面通知公司、行號，期限不得少於三個月；逾期仍未入會，才報請主管機關再通知於三個月內入會。第二段期限過後還沒入會，才由主管機關依法裁罰，不是公會對員工開罰。']);
    refs.push(law(63),rule);
  }
  const summary=site==='none'?'應加入屏東縣商業會，不是免入會，也不能以鄰縣同業公會代替。':site==='local'?'由公司或行號加入所在地的商業同業公會。':site==='both'?'兩家公司分開：沒有相符公會的甲加入屏東縣商業會；已有相符公會的乙加入屏東的商業同業公會。':'要先確認實際業別及屏東有無相符的商業同業公會，不用猜。';
  return {direct:true, guarded:true, title:'屏東公司、行號的商業團體入會',category:'商業團體｜入會對象與通知程序',summary,steps,refs,questionState:{focus:'compound'},localGuildContext:{site,unknown:!site,asksProcedure,businessMany},...(!site?{choiceHeading:'先選屏東是否已設有相符的公會',choices:Object.keys(labels).map(k=>({label:labels[k],question:command+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,countyCommerce,countyCommerceDues};return;}root.verifiedLocalCommercialGuildEnrolment=route;root.verifiedCountyCommerceMembership=countyCommerce;root.verifiedCountyCommerceDues=countyCommerceDues;
})(typeof window!=='undefined'?window:globalThis);
