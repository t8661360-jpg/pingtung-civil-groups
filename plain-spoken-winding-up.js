(function(root){
'use strict';
const l=(title,p,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const civil=n=>l('民法','B0000001',n), assocLaw=n=>l('人民團體法','D0050091',n), chamberLaw=n=>l('商業團體法','D0050100',n);
const aid=l('人民團體會務輔導辦法','D0020094',27);
const act={label:'聯絡承辦',view:'contact',sub:''};
function route(x){
 const q=String(x??'').normalize('NFKC').replace(/\s/g,'');
 if(!q||q.length>400)return null;
 const sel=q.match(/[;；]清算口語確認:(formal|pause)$/)?.[1];
 const t=q.replace(/[;；]清算口語確認:(?:formal|pause)$/,'').replace(/(?:^|[,。;])(?:不是|並非)(?:一般|普通)?(?:協會|社會團體|合作社)(?=$|[,。;])/g,'');
 const assoc=/協會|社會團體|社團法人/.test(t);
 const chamber=/商業同業公會/.test(t);
 if((assoc&&chamber)||/合作社|財團法人|工業(?:同業)?公會|醫師公會|工會|農會|漁會|股東會|分公司/.test(t))return null;
 const plain=/收攤|要散(?:了|掉)|散掉了|散夥了|準備散|不想(?:做|經營)了|不做了|要關掉|要收掉|不再辦了/.test(t);
 const ended=/解散|已(?:經)?(?:開始|進行)?清算|清算完(?:畢)?/.test(t)&&!/不是(?:要)?解散|並非(?:要)?解散|沒有解散|尚未解散|沒解散/.test(t);
 const paused=/只(?:是)?(?:暫停|停辦)|暫停辦|還會復辦|停.{0,8}(?:月|年).{0,8}復(?:辦|業)|不解散|並非(?:要)?解散|不是(?:要)?解散/.test(t);
 const assets=/器材|設備|冷氣|椅子|財物|財產|會費|補助款|補助設備|剩下的錢|賸餘|庫存|款項/.test(t);
 const spending=/(?:拿|用|花|動用).{0,14}(?:春酒|聚餐|尾牙|慶功宴)|(?:春酒|聚餐|尾牙|慶功宴).{0,10}(?:支出|用錢|報帳)/.test(t);
 const lending=/(?:設備|器材|財物).{0,12}(?:借給|借隔壁|借用)|(?:先借|暫時借).{0,8}(?:協會|團體|隔壁)/.test(t);
 const dest=/分給|平分|分掉|分一分|送給|捐給|拿回|拿走|帶回家|帶走|發給|給.{0,5}(?:會員|理事|公所|公益|協會)|(?:誰|怎麼|如何)(?:拿|分|領|管理|處理)|照(?:股|出資|會費)|公益團體/.test(t)||(spending&&(plain||ended||paused||!!sel))||lending;
 if((!assoc&&!chamber)||!assets||!dest||(!plain&&!ended&&!paused&&!sel)||/只有問.{0,5}(?:幾個人|票數)|人數(?:不足|不夠)|選清算人而已|不問財產|法院宣告破產/.test(t))return null;
 if((!plain&&!paused&&!sel&&!chamber)||/\d+\s*(?:人|票).{0,10}(?:出席|表決)|(?:出席|表決).{0,10}\d+\s*(?:人|票)|出席門檻|誰召集|何時(?:登記|報備)|會員(?:公司|行號).{0,10}(?:停業|歇業|休業)/.test(t))return null;
 const noReg=/只(?:是|有)?(?:縣府)?立案|未(?:辦|完成|經)?(?:法院)?法人登記|還沒(?:辦)?(?:法院)?法人登記|沒辦法人登記/.test(t);
 const reg=!noReg&&/社團法人|已(?:在法院|向法院|辦|完成|經){0,3}登記(?:法人)?|已.{0,6}法人登記/.test(t);
 const steps=[],refs=[];const add=(h,b,...r)=>{steps.push([h,b]);refs.push(...r)};
 if(sel==='pause'||paused||(!ended&&!sel)){
   add('先確認是否已經正式解散','只是暫停活動、停辦一段時間，團體財產仍屬團體。先留財產清單和相關憑證，按章程及補助條件保管；不要先把器材送給個人，也不要把停辦當清算。',...(!chamber?[assocLaw(59)]:[]));
 }
 if(spending){
  if(sel==='pause'||paused)add('團體還在，先核會務用途及預算','停辦也不會把剩餘款變成可自由支出的錢。聚餐如果不符合章程目的、合法預算或有權決議，不能先花再補紀錄。政府補助、指定捐款及會費的適用條件不同，不把未准的餐費寫成其他支出。');
  else add('沒有先清債，不要拿剩下的錢辦春酒','如果已正式解散，清算期間只處理結束團體所需的事。先依法列清冊、結清應付款與用途受限制的款，再處理真正餘產；單純聚餐不是可以先挪用存款的清算程序。若尚未正式解散，先確認現況及是否有權合法決議。',civil(40),aid);
 }
 if(lending&&(sel==='pause'||paused))add('先看設備是誰的、能不能借','借來的設備先查權利人同意與原借用條件，補助購置設備則查核定函、保管、用途、地點及移借限制。自有器材也要確認章程及有權核決，若依法可以借，留借用人、清單、期間、保管責任與歸還紀錄。不因停辦或鄰近團體需要就當成可任意出借。',l('社會團體財務處理辦法','D0050097',4));
 if(sel!=='pause'&&!paused){
  add('先盤點，再清債','請依法有權的清算人先列團體財產、借來的物品、應收款及應付債務。已捐給團體的器材不是會員可自取的東西；借用物與真實墊款要依原證明分開處理。債務清償之前，不把器材或款項先分掉。',civil(40));
  if(chamber){
   add('商業同業公會有自己法定的賸餘歸屬','由會員大會選派清算人；無法選派，可向管轄地方法院聲請指定。清算賸餘依法歸重行組織的商業同業公會；若因會員不足法定數額而解散，才依規定歸其加入的直轄市或縣（市）商業會。不是按出資、會費或持股分給各家。',chamberLaw(39));
  }else{
   if(!reg)add('只有縣府立案的協會','先按章程及會員大會決議辦解散與清算。不能由會員或理監事自行領走；程序、清算人及可接收對象，由原主管機關依個案文件確認，不把「章程沒寫」當成可直送公所。',aid,assocLaw(59));
   if(!noReg)add('已辦法院法人登記的協會','清債後先依特別法、章程或有效的會員大會決議處理；都沒有依據時，才歸法人住所所在地的地方自治團體，不是任選一個公所。以公益為目的的法人，即使表決通過也不得把賸餘給會員個人或營利團體。捐給另一個公益團體也要符合章程、決議及限制。',civil(44));
  }
  if(/補助/.test(t))add('補助設備另列','核對原核定計畫、設備清冊、用途限制與是否要核准移轉或繳回。把自己買的物品和補助財產分開，先問原補助機關能否移交再處理。');
 }
 const clarify=!sel&&!ended&&!paused;
 return {direct:true,guarded:true,category:chamber?'商業同業公會｜解散與財產':'協會｜停辦、解散與財產',title:'先別把器材或錢分掉：暫停和解散走不同程序',summary:spending&&sel!=='pause'&&!paused?'不要先拿剩下的錢辦春酒。先確認是真的解散還是暫停；如已解散，該清的債、限定用途和清算程序優先。':sel==='pause'||paused?'暫停活動不等於解散。先留著財產、核對章程和原用途，不要直接分給會員或送人。':chamber?'商業同業公會不能照出資分賸餘。若要正式解散，先依規定選清算人、清償債務，再查法定接收對象。':'不要把器材先分給會員或理監事。先盤點是團體所有、借用還是補助買的；只有正式解散才走清算，清債後再看誰依法可以接收。',steps,refs,actions:[act],questionState:{focus:'compound'},...(clarify?{choiceHeading:'現在是正式要解散，還是只暫停活動？',choices:[{label:'要正式解散或已決議',question:t+'；清算口語確認:formal'},{label:'只暫停活動，仍會存在',question:t+'；清算口語確認:pause'}]}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedPlainSpokenWindingUp=route;
})(typeof window!=='undefined'?window:globalThis);

