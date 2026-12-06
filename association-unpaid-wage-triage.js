(function(root){
'use strict';
const law=(name,p,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const labor=(n)=>law('勞動基準法','N0030001',n);
const guide={title:'勞動部：勞動契約如何認定',source:'https://www.mol.gov.tw/1607/28162/28296/28340/28342/28344/'};
const channel={title:'勞動部：勞資爭議調解與勞動法令申訴',source:'https://www.mol.gov.tw/1607/28690/89680/nodelist'};
const pingtung={title:'屏東縣政府勞動暨青年發展處：勞資爭議調解',source:'https://www.pthg.gov.tw/planlab/ServicePage_1_3_5.html'};
const coopLaw=law('合作社法','D0050112',30);
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>340||/工資墊償基金|職災|法院強制執行|支付命令|資遣費|退休金|薪資扣繳|所得稅/.test(t))return null;
 if(/(?:沒有|未曾|不是)(?:實際)?(?:聘僱|受僱)|只(?:是|當).{0,8}(?:監事|理事|志工).{0,8}(?:搭車|交通費|開會)/.test(t)&&!/不是志工|確實受僱|實際受僱/.test(t))return null;
 const role=/(?:是|算)(?:員工|志工).{0,7}(?:志工|員工)|勞動關係|是否受僱|究竟.{0,9}(?:志工|員工)/.test(t)&&/排班|代班|固定|津貼|交通費|考勤|約定/.test(t);
 const org=/協會|社會團體|社區發展|合作社/.test(t)||/理事長|總幹事/.test(t)&&/志工|員工|行政|受僱|聘僱/.test(t);
 if(!org||/不是(?:一般)?協會.{0,12}(?:公司|工商行號)|我們是(?:公司|行號)|信用合作社|信合社|同業公會|事業工會/.test(t))return null;
 if(/是否受僱有爭議|有沒有勞動契約.{0,6}(?:諮詢|判斷)/.test(t)){
  return {direct:true,category:'人民團體用工｜勞動契約諮詢',title:'不確定是否受僱，可請工作地勞工窗口協助判斷',
   summary:'可向工作所在地的勞工主管機關或撥1955諮詢。保留約定、班表、代班核准、工作指示和每月給付款項資料，讓窗口按實際從屬性判斷，不靠「津貼」名稱定性。',
   refs:[labor(2),guide,channel],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 const wage=/薪水|薪資|工資|發薪|給薪|欠薪|追薪|月薪/.test(t);
 const overdue=/欠薪|追薪|拖欠|積欠|欠.{0,11}(?:薪|工資)|(?:沒|未|不)發薪|沒拿到.{0,6}(?:薪水|工資|薪資)|到了.{0,9}(?:沒|未)|(?:沒(?:有)?|未)(?:發|付|領|匯|拿|收到|入帳)|補助.{0,8}沒下來|等補助|尚未撥|沒有薪水/.test(t);
 const scope=/工作人員|員工|總幹事|幹事|行政|出納|受僱|聘|打卡|勞工|排班|欠薪|追薪|發薪|欠我.{0,6}(?:薪水|薪資|工資)/.test(t);
 const alternateSignature=/(?:副理事長|副會長).{0,18}(?:代簽|代蓋|代領)|(?:代簽|代蓋|代領).{0,18}(?:副理事長|副會長)/.test(t);
 if(!role&&(!wage||!overdue||!scope||alternateSignature))return null;
 const receipt=/簽收|已清償|簽已領|先簽|收據|私人帳戶|代付/.test(t);
 const capital=/合作社|社員/.test(t)&&/股金|股款/.test(t);
 const dissolution=/解散|清算/.test(t);
 const outside=/工作(?:地|所在地|地點)?(?:在|是)(?:高雄|台北|臺北|新北|台中|臺中|台南|臺南|宜蘭|花蓮|臺東|台東|桃園|新竹|基隆|彰化|南投|雲林|嘉義|澎湖|金門|連江)/.test(t);
 const first=['先看是否實際受僱，而不是比職稱','即使叫志工、無給職理事或交通津貼，還是要看實際指揮監督、排班、考勤、報酬與工作安排。偶爾能找人代班只是其中一項，還要看代班是否需經同意。真的是志工或無給職監事時，交通費核銷不是追薪。'];
 if(role&&(!wage||!overdue)){
  return {direct:true,category:'人民團體用工｜員工與志工',title:'固定給錢或能代班，都不能單獨決定是不是員工',
   summary:'先看實際工作方式：誰排班、誰指揮或考核、有沒有固定報酬、代班要不要核准。不是把薪水寫成交通津貼，就一定不是員工。',
   steps:[first],choiceHeading:'您比較接近哪個情況？',choices:[
    {label:'確實受僱，工資已到期未領',question:'我實際受僱在協會，工資已到給付日但沒有收到，如何申訴或調解？'},
    {label:'僅擔任無給職監事',question:'協會無給職監事出席會議可憑車票報交通費嗎？'},
    {label:'不確定有沒有勞動契約',question:'協會工作是否受僱有爭議，應向哪裡諮詢勞動契約判斷？'}
   ],refs:[labor(2),guide],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 }
 const pay=['到期的工資不能因補助還沒撥而扣住','如果是實際受僱，雇主應按約定或法定週期足額給付工資並提供明細。實際已到發薪日，不能因縣府補助未到、停止活動、內部簽核或改叫志工、無給職而片面延後。補助能否支應另看核定函，不是把追薪請求改向補助機關。'];
 const methods=['申訴與討回欠薪是兩條路','反映疑似違反勞基法，可向勞工主管機關或勞動檢查機構申訴；要和雇主處理欠薪的給付，可向勞務提供地的勞工主管機關申請勞資爭議調解。'+(outside?'您提到實際工作在別縣市，請向工作所在地的勞工局（處）辦理。':'在屏東工作，可找屏東縣政府勞動暨青年發展處；不是必須找補助承辦。')+'可先撥1955諮詢，不保證單靠申訴就收到工資。'];
 const docs=['把實際欠薪月份、金額和發薪日列出來','私下保留勞動契約或工作約定、排班出勤、薪資明細、匯款紀錄，以及書面催薪和雇主回覆。不要貼個人薪資、帳號或完整文件到公開欄。'];
 const extra=['沒有收到，不要先簽「已領」或「已清償」','如實確認已收到的金額及日期，不要為領補助而簽與事實不符的收據。別用私人帳戶代付同事，也不要把協會核銷與員工已領薪資混在一起。'];
 return {direct:true,category:'人民團體用工｜欠薪與勞資爭議',title:capital?'工資與社員股金分開處理':'受僱工資到期仍沒發：不用等補助，申訴與調解分開',
   summary:'實際受僱且工資已到約定發薪日，可先向雇主書面確認；補助沒到，不能當作延期發薪的理由。違反勞基法可向工作所在地勞工主管機關或勞檢機構申訴；想討回欠薪可另外申請勞資爭議調解。'+(receipt?'沒有收到工資，不要先簽已清償。':''),
   steps:[pay,methods,...(receipt?[extra]:[]),docs,...(/無給職|志工|津貼/.test(t)?[first]:[]),...(dissolution?[['協會解散與欠薪分開','擬解散或停辦活動不代表已清償，先向勞工窗口說明實際解散狀況與未付工資，必要時個別確認後續主張對象。']]:[]),...(capital?[['社員股金不是工資','如果另一筆是出社退股，按合作社法第30條及章程核對出社、年度財產、股金計算和確切請求。先向合作社確認，再向該社主管機關查詢；不能把股金與工資合成一筆，也不推定何時應退。']]:[])],
   refs:[labor(2),labor(22),labor(23),labor(74),law('勞資爭議處理法','N0020007',9),channel,...(outside?[]:[pingtung]),...(/無給職|志工|津貼/.test(t)?[guide]:[]),...(capital?[coopLaw]:[])],
   actions:[{label:'聯絡承辦',view:'contact',sub:''}],questionState:{focus:'compound'}};
}
const wageScope=/欠薪|欠工資|欠薪水|薪水|薪資|工資/;
const dissolutionScope=/解散|清算|關掉協會|關協會|(?:協會|理事長|理事會|會員).{0,20}(?:乾脆收掉|直接收掉|說.{0,3}收掉)|(?:乾脆|直接|自己)收掉/;
const wageActor=/總幹事|幹事|員工|受僱|勞工|工作人員|薪水未付|薪資未付|工資未付/;
const statusNeg=/未(?:經|辦|曾|向|有)?(?:向)?法院.{0,8}(?:登記|法人)|(?:沒有|並未|未曾|還沒|尚未|沒).{0,8}(?:法院(?:法人)?登記|法院(?:辦|完成|做).{0,8}(?:法人|登記)|向法院.{0,7}(?:登記|辦)|法人登記)|(?:只(?:有)?|僅(?:有)?)(?:在|向)?(?:縣府|主管機關)?立案|無法人登記|(?:還沒|沒|尚未|沒有)辦法院法人(?![，,。；;]嗎)/;
const statusPos=/法院(?:已|早已)?登記(?:為|成)社團法人|法院社團法人|法院登記的社團法人|(?:已經|已|辦妥|確實已|真的已).{0,7}(?:向?法院).{0,8}(?:法人|登記)|登記完成|法人登記已完成|法院(?:完成|辦妥).{0,6}(?:社團法人)?登記/;
function wageRegistration(s){
 const t=s.replace(/(?:不是|並非|不只是)(?:只有|僅有|只在|只|僅)(?:在|向)?(?:縣府|主管機關)?立案/g,'');
 if(/(?:不知道|不清楚|不確定|不記得|不明|未確認).{0,17}(?:法院|法人登記|登記成功)|有沒有.{0,9}法院登記/.test(t))return 'unknown';
 const a=statusNeg.test(t);
 const p=t.replace(/(?:沒有|沒|未經|還沒|尚未|並未|未曾|不是)(?:在|向)?法院[^，,。；;、]{0,20}(?:登記|法人)(?:為|成)?(?:社團法人)?/g,'').replace(/(?:沒|沒有|還沒|尚未)(?:完成|辦妥)法人登記/g,'');
 const b=statusPos.test(p);
 return a===b?'unknown':a?'filed':'court';
}
function wageAndDissolution(input,prior){
 let t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:另問|新題|新問題|換(?:新)?(?:一)?題|換個題|換個問題)[，,：:]*/;
 if(reset.test(t)){t=t.replace(reset,'');prior=null;}
 if(!t||t.length>495)return null;
 const held=prior?.wageAndDissolution?prior:null;
 const picked=t.match(/^櫃檯補充協會欠薪解散:(filed|court)(?::(甲|乙))?$/);
 let states,more=false;
 if(picked){
  const k=picked[2]||'one';if(!held?.states||held.states[k]!=='unknown')return null;
  states={...held.states,[k]:picked[1]};more=true;
 }else{
  const admitted=t.replace(/(?:不是|並非|不問)(?:商業同業公會|商業會|工會|合作社|信合社)(?=[,;、。!?]|$|而是)/g,'');
  if(/合作社|商業會|公會|工會|漁會|農會|管委會|退會|追討會費|工資墊償基金|資遣費如何算|復職|支付命令|強制執行|董事.{0,5}連帶|欠薪人有沒有個人責任/.test(admitted))return null;
  if(/(?:沒有|未曾|不是)(?:實際|真的)?(?:受僱|聘僱)|(?:已無|沒有任何|不欠)(?:積欠的)?(?:工資|薪水|薪資|欠薪)/.test(t))return null;
  const correction=t.match(/^(?:只更正|更正|只改|只補充|補充)[，,：:]?(?:只有)?(甲|乙)?/);
  if(correction&&held?.states&&/法人登記|法院.{0,12}(?:登記|法人)|(?:法院|縣府).{0,6}立案/.test(t)){
   const k=correction[1]||'one';if(!Object.hasOwn(held.states,k))return null;
   const fact=t.slice(correction[0].length).split(/[，,；;。](?:其他|其餘|甲|乙)/)[0];
   const value=wageRegistration(fact);
   if(value==='unknown'&&!/不知道|不確定|不清楚|未確認|還未知/.test(fact))return null;
   states={...held.states,[k]:value};more=true;
  }else{
   if(!/協會|(?:一般|普通)社會團體/.test(admitted)||!wageScope.test(t)||(!wageActor.test(t)&&!(held&&/^(?:這次|更正|只更正|補充)/.test(t))))return null;
   if(!dissolutionScope.test(t)&&!(held&&/這次|更正|補充/.test(t)&&/表決|(?:總會|會員).{0,10}同意|一起清/.test(t)&&/法院|法人/.test(t)))return null;
   if(!/欠|積欠|拖欠|沒.{0,12}(?:發|付|拿|領)|不出|還沒付|未.{0,6}(?:發|付)|不到.{0,4}發薪/.test(t))return null;
   const m=[...t.matchAll(/(?:^|[；;。，,、：:]|與|和)(甲|乙)(?=(?:是|為|這間|協會|普通|以|有|沒|一般|只|已|還|也|同樣|又|未|尚|不))/g)];
   const named={};for(const [i,x] of m.entries()){
    const k=x[1];if(Object.hasOwn(named,k))continue;
    const facts=t.slice(x.index+x[0].length,m[i+1]?.index??t.length).split(/[。；;]/)[0];
    named[k]=wageRegistration(facts);
   }
   states=Object.hasOwn(named,'甲')&&Object.hasOwn(named,'乙')?named:{one:wageRegistration(t)};
  }
 }
 const assoc=n=>law('人民團體法','D0050091',n),civil=n=>law('民法','B0000001',n);
 const ordinaryVote='依人民團體法第27條，會員（會員代表）大會須過半數出席，並有出席者三分之二以上同意解散，不是理事長或理事會可自行宣布。';
 const courtGuide='人民團體的會務解散決議先核對人民團體法第27條：過半數出席、出席者三分之二以上同意。再分開確認法院的法人解散登記；民法第57條及法院公開申辦指引另有全體社員三分之二以上的要求，不能把出席者當全體。實際送件前，以登記法院的要求、適用特別法及章程核對，不只靠出席三分之二推定法院一定受理。';
 const courtClear='法人解散後，在清算範圍內仍存續；由清算人依法清償債務並受法院監督。由章程、決議或法律決定清算人；依章程或總會決議解散時，董事應於十五日內報告法院。資產確實不足清償時，請向法院或法律專業人員確認破產與清算程序。';
 const filedClear='清算依章程或大會決議；章程沒規定或會員大會不能召開，由理事長或依章程的代理人擔任清算人。無法產生清算人時，由主管機關選任並準用民法清算規定。';
 const steps=[
  ['先列出積欠的工資，不等解散才處理','總幹事如果實際受僱、工資已到期，協會應足額給付。把各月應付與實付、帳戶餘額、應收款及其他債務分開列明，保留契約、出勤、薪資明細及付款紀錄。受僱者可向勞務提供地的勞工主管機關申請勞資爭議調解或詢問欠薪申訴。'],
  ['自願解散及處理欠薪是兩件事','協會自行解散要依法由會員或會員代表大會決議，不是理事長或理事會單方面宣布，也不是帳戶沒錢就算已破產。不要先把錢或資產分掉、轉名或關戶；清算要列入尚未支付的工資，由清算程序依法處理。']
 ];
 const keys=Object.keys(states);
 for(const k of keys){
  const type=states[k],tag=k==='one'?'':k+'｜';
  if(type==='court')steps.push([tag+'已向法院登記：表決與法人清算分開看',courtGuide+' '+courtClear]);
  else if(type==='filed')steps.push([tag+'只有主管機關立案：先按章程或大會決議辦理',ordinaryVote+' '+filedClear+' 帶大會決議及資產債務清冊向原立案主管機關確認。']);
  else steps.push([tag+'確認法院法人登記，欠薪債務不受影響',ordinaryVote+' 沒有法院法人登記時，清算先依章程或大會決議；如有法院登記，另確認民法第57條的全體社員門檻與法院申辦資料，再由清算人清理債務。']);
 }
 steps.push(['不要把所有工資順位講成一樣','雇主實際歇業、清算或宣告破產時，勞基法第28條對一定範圍的工資債權設有受償順序。是否能領回、金額及其他債權順位，要按事實和程序確認。']);
 const court=Object.values(states).includes('court'),unknown=keys.filter(k=>states[k]==='unknown'),single=unknown.length===1?unknown[0]:null;
 const refs=[labor(22),labor(23),labor(28),assoc(27),assoc(59),law('人民團體會務輔導辦法','D0020094',27),...(court||unknown.length?[civil(38),civil(40),civil(42),civil(57),{title:'法務部函：人民團體解散程序先核對人民團體法',source:'https://mojlaw.moj.gov.tw/LawContentExShow.aspx?etype=etype5&id=FE348483&kw=&type=E'},{title:'地方法院法人解散登記申辦指引（士林地院示例）',source:'https://sld.judicial.gov.tw/tw/dl-17945-2ea191c6617d42ee877d10f35a851306.html#page=14'}]:[]),law('勞資爭議處理法','N0020007',9)];
 const suffix=single&&single!=='one'?':'+single:'';
 return {direct:true,guarded:true,category:'一般協會｜欠薪與解散清算',title:'協會不能用解散免掉欠薪',
  summary:(more?'只更新你更正或確認的團體；其餘條件不變。':'')+'不能只因沒錢就由理事長或理事會宣布解散，也不能把解散當成清償。實際受僱、已到期的工資仍是協會的債務；要保留證明、另依合法解散及清算程序處理。',
  steps,refs,wageAndDissolutionContext:{wageAndDissolution:true,states},
  ...(single?{choiceHeading:single==='one'?'協會有沒有向法院登記為社團法人？':'只確認'+single+'是否已向法院登記',choices:[{label:'只有縣府立案，沒有法院法人登記',question:'櫃檯補充協會欠薪解散:filed'+suffix},{label:'已向法院登記為社團法人',question:'櫃檯補充協會欠薪解散:court'+suffix}]}:{}),questionState:{focus:'compound'}};
}

if(typeof module!=='undefined'&&module.exports){module.exports={route,wageAndDissolution};return;}
root.verifiedAssociationWageDissolution=wageAndDissolution;
root.verifiedAssociationUnpaidWageTriage=route;
})(typeof window!=='undefined'?window:globalThis);
