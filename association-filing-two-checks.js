(function(root){
'use strict';
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const p=n=>law('人民團體法','D0050091',n), e=n=>law('人民團體選舉罷免辦法','D0050093',n), m=n=>law('民法','B0000001',n);
const court={title:'司法院｜如何辦理社團法人登記',source:'https://www.judicial.gov.tw/tw/cp-1358-2734-9a89f-1.html'};
const contact={label:'聯絡承辦',view:'contact',sub:''};
const a=(category,title,summary,steps,refs)=>({direct:true,guarded:true,category,title,summary,steps,refs,actions:[contact],questionState:{focus:'compound'}});
function route(input){
 const international=root.verifiedFederationFiling?.(arguments[0]);if(international)return international;
 const t=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>390||/信用合作社|信合社|合作社|公會|工會|農會|漁會|財團法人|宗教財團|公司董事|校友基金會/.test(t))return null;
 const assoc=/協會|社會團體|人民團體|甲會|乙會/.test(t);
 const reported=/報縣府|報主管機關|報社會處|報備|通報|核備|名冊.{0,8}(?:要|再|先)?(?:報|送)|三十天內.{0,5}報|30天內.{0,5}報/.test(t);
 const two=/(?:兩個|兩間|兩邊|兩會|兩家|二個|各自|另一(?:個|間)?|別的)(?:[^。？！?；;]{0,6})(?:協會|社團|團體|都要|都得|要不要|理事長)|甲(?:協會|會).{0,45}乙(?:協會|會)|原(?:本)?協會.{0,40}新協會|(?:兼任|身兼).{0,15}(?:理事長|理事)/.test(t);
 const elected=/當選|被.{0,8}選(?:為|當)?理事長|選上|推為|推我|升成|兼任|同時當|當上|又當|又做/.test(t);
 const onlyPlanning=/還沒(?:選|當選|就任)|只是想|打算.{0,3}(?:兼任|參選)|可不可以參選/.test(t);
 const certainResign=/理事會.{0,6}(?:還沒|尚未|未)准辭|(?:尚未|還沒|未)准辭/.test(t);
 if(assoc&&two&&reported&&/理事長|理事|監事/.test(t)&&certainResign&&/只是列席|只列席|列席幫忙/.test(t)){
  return a('協會｜辭職與名冊報備','先看哪個協會真的有職務異動','原協會理事會若還沒通過理事的辭職，別先當成已出缺或把候補報成現任。另一個協會若只是請你列席，沒有當選或任職，也沒有這項名冊異動。',
   [['先處理辭職及候補','由本人書面辭職、理事會依法決議後，保留決議及依法遞補或補選證明；有實際異動的協會在異動後 30 日內報自己的主管機關核備。要附的文件請依原受理機關書表。']], [p(23),p(54),e(17),e(27)]);
 }
 if(assoc&&two&&reported&&elected&&/理事長/.test(t)&&!/不是(?:我)?(?:又)?當(?:選)?理事長|只(?:是)?列席|辭了|要辭|辭職|請辭|出缺|罷免|承接契約|用印|銀行/.test(t)){
  return a('協會｜兼任與名冊報備','哪個協會的職務有變動，就由哪個協會報',
   onlyPlanning?'如果還沒當選、沒有實際名冊異動，不會只因預計兼任就先報兩邊。等職務確定變動再由該協會辦。':'不用因為同一個人兼任就兩邊都報。新選你為理事長的協會，負責人名冊有異動，應在異動後 30 日內報自己的主管機關核備；原本協會的職務和名冊沒變，不因兼任自動多報一次。',
   [['各自核對資料','先對照兩會的章程、選任紀錄及職務生效日。原會如另外有人離任、職務或名冊有變，按該會實際異動報備。章程另有限制或特殊組織，不直接套一般協會。']], [p(12),p(54)]);
 }
 const reg=/法院.{0,13}(?:社團法人|法人登記)|(?:社團法人|法人設立).{0,8}(?:登記|設立|一起辦)|登記成(?:社團)?法人/.test(t);
 const existing=/已(?:經)?(?:有|拿到|領到|核准)?(?:縣府)?立案|立案證書|立案證明|已成立的協會/.test(t);
 const asked=/會員(?:代表)?大會|大會紀錄|決議|一個人簽|理事長簽|全體理事|理事出國|先.{0,7}(?:修章|改名)|法院辦完/.test(t);
 if(!assoc||!reg||!existing||!asked||/已(?:經)?(?:是|辦完|完成)社團法人|撤銷|解散|改選|換址|過戶|買賣/.test(t))return null;
 const rename=/改(?:會名|名稱|全名|名)|名稱(?:變更|一起)|修章.{0,5}(?:改名|未送)|改名.{0,15}(?:修章|縣府)/.test(t);
 const steps=[
  ['先看你們自己的章程','已立案不必只為法人登記重開成立大會。法律沒有規定所有已立案協會都要再為登記另開一次會員大會；但章程若要求大會決議，或同時要修章，先依章程和法定程序辦。舊紀錄能否當證明，要看它實際決議的事項、效力，以及法院要求。'],
  ...(rename?[['名稱還沒核備，不要把新名稱當成已生效','改名涉及章程時，先依法召開會員（代表）大會決議修章，並在異動後 30 日內報主管機關核備；申請法院登記前核對章程、核備文件和名稱一致。已立案但還不是法人，原則上是法院的設立申請；能否同時受理或須補文件，先核對管轄法院要求。']]:[]),
  ['準備法院聲請文件','依司法院指引，由全體現任理事簽名或蓋章並加蓋法人印信，不能只由理事長代簽。先備章程、主管機關許可或立案相關文件、現任理監事產生與資格證明、願任同意書、名冊、財產目錄及證明。遇理事出國或舊紀錄缺漏，向主事務所所在地的地方法院登記處確認可接受的簽章方式和附件。'],
  ['法院登記完成後','在完成登記後 30 日內，把登記證書影本送原主管機關備查。']
 ];
 return a('協會｜立案後申請法院法人登記','要不要先有會員大會決議，要分章程與法院文件','已立案的協會可以另向法院辦理法人設立登記。先看章程及是否同時修章，不用一律重開成立大會；法院需要的聲請附件和簽章則另外準備。',steps,[p(11),p(12),...(rename?[p(27),p(54)]:[]),m(30),m(46),m(48),court]);
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationFilingTwoChecks=route;
})(typeof window!=='undefined'?window:globalThis);

