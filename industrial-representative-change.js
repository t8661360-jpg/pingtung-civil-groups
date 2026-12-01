(function(root){
'use strict';
const ref=(n,rule=false)=>({title:(rule?'工業團體法施行細則':'工業團體法')+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+ (rule?'D0050104':'D0050103')+'&flno='+n});
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s+/g,'');
 if(!raw||raw.length>320||/^(?:換題|換一題|換個問題|另問|新題|另外一題)/.test(raw))return null;
 const t=raw.replace(/(?:不是|不是問|不問|並非)(?:要問)?(?:一般)?(?:商業(?:同業)?公會|工業(?:同業)?公會|工業會)(?=$|[,，。；;:：、!?！？]|而是)/g,'');
 const industry=/工業同業公會|工業公會/.test(t);
 const other=/商業(?:同業)?公會|職業(?:公會|團體)|工商(?:團體|業公會)|工業會|全國.{0,8}聯合會|社會團體|社區發展協會|合作社/.test(t);
 const staffingOnly=/(?:不換|沒有換|沒換|沒有改派|不是改派|並未更換|沒有更換)代表.{0,9}(?:改派|更換|換了)(?:監票|唱票|發票|記票|行政|工作)/.test(t);
 if(industry&&!other&&staffingOnly&&/投票|表決|出席|理事|監事/.test(t))return {direct:true,
   category:'工業同業公會｜選務人員與代表資格',title:'換監票員，不等於換會員代表',
   summary:'只是更換監票或其他選務人員，不會因此取消原會員代表資格。會員大會能否投票，要查他是不是該次名冊上的有效會員代表；只有理事職稱，不能單獨證明大會表決權。',
   steps:[['分開核對代表和選務工作','依工業團體法第18條，表決權屬合資格會員代表，每人一權。若他實際還負責該次選務，是否適合兼任另查此次選務規則，不把工作人員名單當成代表名冊。']],
   refs:[ref(18),ref(16,true)],questionState:{focus:'cross-industrial-guild-representative',domain:'industrial-guild-representative'}};
 const formerPerson=/原來那(?:位|個|人)|原本那(?:位|個|人)|舊的那(?:位|個|人)|原先那(?:位|個|人)|(?:他|這人)原本/.test(t);
 const implicitChange=/工廠(?:已經|正式|已|剛|原先|上週|昨天){0,3}(?:改派|換人|換掉)(?=$|後|了|[,.!?;:，。；：！？])/.test(t)&&formerPerson&&
   /理事|監事|投票|表決|委託|代理|出席/.test(t)&&!/改派(?:監票|唱票|發票|記票|清點|行政|工作|陪同)|不換代表|沒有改派代表/.test(t);
 const change=(/改派|撤換|換掉|換人|新舊.{0,4}(?:代表|兩人)|原代表|舊代表/.test(t)&&/代表|同一(?:家)?工廠/.test(t))||implicitChange;
 const equivalent=/^同一家工廠.{0,9}(?:新舊|兩人)/.test(t);
 const related=change&&/理事|監事|投票|表決|委託|代理|出席|人票|資格|名冊|續派/.test(t);
 const follow=!!prior&&(equivalent||/^(?:那|所以|補充|更正|舊的|原來|假如|如果)/.test(t))&&
   /代表|工廠|舊委託|代理|會費|改章程|修章|投票|表決|人票|理事|名冊/.test(t);
 if(other||/不換代表.{0,8}改派(?:監票|唱票|發票|記票|行政|工作)|(?:沒有|並未)更換代表.{0,8}改派(?:監票|唱票|發票|記票|行政|工作)/.test(t)||!(industry&&related||follow))return null;
 const proxy=/代理|委託/.test(t), charter=/改章程|改.{0,4}章程|修章|章程.{0,5}改/.test(t), fee=/會費|增繳/.test(t);
 const unclear=/還沒齊|還不齊|未齊|沒收到|沒有書面|口頭|還沒.{0,5}改派|不確定|沒更新/.test(t);
 const steps=[
  ['先看工廠書面改派與本次有效名冊','工業同業公會會員是工廠；同一工廠可有多個合法代表席次，但同一被替換席次不能將新舊兩人各算一次。工廠改派須書面通知公會。核對新代表是成年且為工廠負責人、經理人或現任職員等資格，並查該次大會續派／改派及名冊期限。每一合資格代表有一個表決權。'],
  ['原代表若已失去代表資格，所任理監事應解任','依工業團體法第25條，喪失會員代表資格的理事或監事應即解任，缺額由候補依次遞補。僅有人口頭說已撤換或資料未齊時，先核實是否已依法生效，不逕認新任已取得、也不讓新舊對同一席各投一次。']
 ];
 if(unclear)steps.push(['資料未齊，請公會先查','將書面通知、收件情形、本次大會的有效代表名冊及該席原核定人選交會務人員核對；不用在對話貼名冊或證號。未查清前，不把有爭議的席次預算成一張或兩張有效票。']);
 if(proxy)steps.push(['舊代表或舊委託不能直接算票','依第19條，不能親自出席大會的合資格代表，只能委託其他合資格代表；每人最多代理一人，代理總數不得超過親自出席人數的一半。依本次會議及選務核對委託是否有效，原代表已失資格就不能再以該資格取得或委託票。']);
 if(charter)steps.push(['修章有特別門檻','第29條要求全體有資格會員代表至少三分之二出席，且出席代表至少三分之二同意。一般議案和修章不同；修章應依正式議程與會議通知辦理。沒有有效名冊和實際人票數，不能說已達標。']);
 if(fee)steps.push(['調會費先看是修章還是特定增繳','第33條規定入會費金額及常年會費計算標準須在章程訂明，常年會費按月繳納。購置會所、增加設備或辦展覽等可依法報主管機關核准後酌增；如果改的是章程標準，先完成合法修章與應辦程序、確認生效日，不先試收新額。']);
 return {direct:true,category:'工業同業公會｜代表、表決與會費',title:'工業同業公會先確認哪一位是有效代表',
  summary:unclear?'先核對工廠的書面改派和公會有效名冊。資料未齊，不能把同一席的新舊兩人都算出席、投票。':'這是工業同業公會。同一代表席次經有效改派後，只算新代表一人；原代表若因此失去代表資格，也不能繼續擔任原理事或監事。',
  steps,refs:[ref(15),ref(16),ref(18),ref(25),ref(14,true),ref(15,true),ref(16,true),...(proxy?[ref(19)]:[]),...(charter?[ref(28),ref(29)]:[]),...(fee?[ref(33)]:[])],
  industrialRepresentativeContext:{org:'industrial-guild'},questionState:{focus:'cross-industrial-guild-representative',domain:'industrial-guild-representative'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedIndustrialRepresentative=route;
})(typeof window==='object'?window:globalThis);
