(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const nfa=ref('消防署：積淹水不要涉水或強行穿越','https://www.nfa.gov.tw/cht/index.php?article_id=10337&code=list&flag=detail&ids=21');
const emergency=ref('全民防災e點通：淹水警報與避難','https://bear.emic.gov.tw/MY2/topic/takeShelter/flood');
const basement=ref('鳳山區公所轉消防署：勿進淹水地下室','https://fsdo.kcg.gov.tw/News_Content.aspx?n=D07C871A0467CE41&s=7C3004F353967BDC&sms=954B3E2521E9F948');
const roads=ref('屏東縣防災平台：交通封阻資訊','https://pteoc.pthg.gov.tw/RoadsBlocked');
const refuge=ref('屏東縣防災平台：避難收容處所資料，是否開設另查公告','https://pteoc.pthg.gov.tw/Refuge');
const sms=ref('消防署：聽語障人士119簡訊報案','https://www.nfa.gov.tw/cht/index.php?code=list&ids=67');
const electricAid=ref('健保署：觸電先排除電源危害','https://www.nhi.gov.tw/ch/cp-2783-1eb08-2951-1.html');
const waterAid=ref('消防署：救溺應先從岸上求助與打119','https://www.nfa.gov.tw/cht/index.php?article_id=12297&code=list&flag=detail&ids=1468');
const cfg={direct:true,category:'場所安全｜豪雨與積淹水',questionState:{focus:'cross-flood-safety'}};
const stop=['停在乾燥安全處，別讓接駁穿越積水','不步行涉水、不開過積水路段或地下道，不繞封鎖線或闖不明小路。安排人在安全處等，原路不安全就不要折返；只用官方或現場人員已確認的替代路線。'];
const up=['從安全路線移往較高處','低窪處及地下室的人優先移到地勢較高、遠離水流和泡水設備的安全處；建築內如能安全使用樓梯，就往高樓層。不搭電梯、不下地下室拿東西或移車、不碰泡水電器、電箱或插頭。需要無障礙協助而不能安全移動時，告知119位置和需求，不硬搬人穿過水。'];
const call=['受困、受傷或水持續漲而無法安全撤離：先打119','從安全位置報地址、樓層或路段、受困人數、是否有人受傷與水勢；說清楚手機快沒電、可回聯方式與無障礙需求。依救援人員指示，不派志工入水救人。'];
const manage=['暫停進場、接駁及活動，先確認人員','通知場館、主辦、接駁司機及還在途中的參加者；讓已在安全處的人不要出發或穿越。開設避難點及道路開放看公所、縣府或救援現場公告；地圖有標點不等於已開放。安全穩定後才按活動約定、核定函或原承辦程序處理改期、退款或補助，不自行承諾。'];
const ready=['要不要延期應事前定條件','先查氣象及積淹水、道路警示，和場館確認安全出口、無障礙動線、用電隔離、接駁替代方案。依場館及主管機關指示定停辦判準；指定誰通知參加者、確認接駁、人員與里辦或公所聯繫。旅客不要因原已報名而冒險出發。'];
const neutral=['封閉地下停車場和受影響電梯','從安全位置通知場館、物業或管理室處理，讓未進去的人不要下樓取車、取物或嘗試復電。已知沒有人受困時先管制；若有人困在裡面、出不來或水繼續上漲危及人員，打119。'];
function route(x){
 const raw=String(x??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');if(!s||s.length>950)return null;
 const pick=s.match(/[;；]櫃檯淹水確認:(plan|closure|trapped)$/)?.[1];
 const t=s.replace(/(?:不是|並非|沒有)(?:已經|剛剛)?有人(?:已經)?(?:落水|溺水|受困|困住|受傷|觸電)/g,'').replace(/(?:沒(?:有)?人|沒有任何人)(?:困在|困住|受困|落水|溺水|受傷|觸電)/g,'');
 if(!pick&&/水管漏水|水龍頭漏水|水管破裂|廁所漏水/.test(t)&&!/(?:豪雨|暴雨|颱風|水位|水一直漲|水淹|地下室)/.test(t))return null;
 if(!pick&&/(改選|選舉|大會|理事會|監事會|理監事會|開會|會議).{0,14}(延期|改期|改天|順延|延後)/.test(t)&&!/受困|困住|水一直|水位|進水|灌進|接駁|撤離|地下|備案|活動/.test(t))return null; /* 理解把關1130-6：開會或改選遇雨要不要改期，是會務問題，不是場所安全 */
 const waters=/淹水|積水|積淹水|進水|淹進|水淹|水(?:開始|正在)?進來|水(?:一直|持續|越漲越高|快速|升高)|水灌|水.{0,5}灌進|水漫/.test(t);
 const floodSense=/(?:豪雨|暴雨|颱風|大雨|封路|地下道|地下室|地下停車場|低窪|道路|河道|水溝|接駁|場地|場館|會場|活動中心|路段|公所|水位)/.test(t);
 const concrete=/路.{0,8}(?:淹水|被水淹)|水一直漲|水位.{0,6}(?:升高|上漲)|淹上來|淹進來|淹到一樓|屋內淹水/.test(t);
 const uncertain=/我想選|先讓我選|給我選|先分開|想看選項|我分不清/.test(t);
 const alerted=/淹水警報|豪雨通知|豪雨警報|大雨備案|低窪.{0,18}備案|防汛|防淹水/.test(t);
 const plan=/下週|下個月|大雨備案|事前|演練|演習|尚未出發|不是正在淹水|目前還沒淹水|只收到.{0,6}(?:通知|警報)/.test(t.replace(/不是(?:在)?(?:演練|演習)/g,''));
 const active=/(?:現在|正在|剛剛|突然|已經|開始).{0,14}(?:淹水|進水|淹|積水|水|被困)|水一直漲|水一直上升|水位急升|水.{0,5}漲得|水.{0,5}灌進|被水淹|水(?:開始|正在)?進來/.test(t.replace(/不是正在淹水/g,''));
 const hurt=/有人(?:突然)?受傷|跌倒受傷|有人被困|有人受困|有人(?:困在|卡在)|困在.{0,18}(?:車|水|地下室|地下道|樓下)|(?:出不來|爬不出|無法撤離|受困|有人急需救援)/.test(t);
 const liveDrown=/(?:掉進|被沖走|正在溺水|正在水中|漂走|落水後).{0,18}(?:喘|抓|不動|無反應|失去意識|求救)|還在.{0,10}水裡|人被水沖走|有人落水/.test(t);
 const liveShock=/觸電.{0,12}(?:倒下|無反應|昏倒|倒地)|(?:摸|碰).{0,7}(?:電線|電箱|漏電|插座).{0,7}(?:倒下|無反應|昏倒|倒地)/.test(t);

 if(!pick&&!((waters&&(floodSense||concrete||liveShock||liveDrown))||alerted&&(plan||uncertain||floodSense)))return null;
 const ping=/屏東|(?:來義|滿州|東港|佳冬|林邊|新園|霧臺|九如)(?:鄉|鎮)/.test(t)&&!/(?:人在|我們在|位於)(?:高雄|臺東|台東|臺南|台南|臺北|台北)/.test(t);
 const txt=ping&&/聽語障|不能用語音|不便用語音|沒辦法講電話|請問簡訊/.test(t);
 const refs=[nfa,emergency,basement,...(ping?[roads,refuge]:[]),...(txt?[sms]:[])];
 const tt=txt?[['確實在屏東且無法用語音','屏東縣消防局簡訊0911-511-919，寫清楚地址、受困情形與聯絡方式。若旁人能打電話，請他直接打119。']]:[];
 if(!pick&&(liveShock||liveDrown)&&(!plan||active)&&(!uncertain||active&&!/可能|(?:還|或)是|只收到|如果|假設/.test(t))){
  const multiple=liveShock&&liveDrown;
  const rescueSteps=[...(liveShock?[['有疑似帶電的積水：先退開','不要靠近、接觸傷者或摸電箱、電線。不要踏入積水找開關，待專業人員確認無觸電風險後，才按119指示靠近。']]:[]),...(liveDrown?[['看到有人被沖走：在安全處報最後位置','說明人最後看見的位置、水流方向、可到達的地標，不下水、不走到可能坍塌的岸邊。若能在安全處拋出救生浮具才可嘗試，不靠近急流。']]:[]),['確認現場安全後才急救','告知接線員傷者是否有反應及正常呼吸；依119指示實施急救，可由旁人沿安全路線取AED。']];
  return {...cfg,title:multiple?'淹水且有人觸電或被沖走：在安全處打119':liveShock?'淹水疑似觸電倒下：不要碰人，先打119':'淹水有人被水沖走：岸上打119，不下水',summary:'立刻從安全處打119，說明水勢、' +(liveShock?'疑似帶電和傷者位置':'最後看見人的位置及水流方向') +'。不要涉水或靠近危險區。',steps:[call,...tt,...rescueSteps,stop,manage],refs:[...refs,...(liveShock?[electricAid]:[]),...(liveDrown?[waterAid]:[])]};
 }
 if(pick==='trapped'||!pick&&hurt&&(!uncertain||active&&!/可能|(?:還|或)是|只收到|如果|假設/.test(t))&&(!plan||active))return {...cfg,title:'淹水有人受困或無法撤離：立即打119',summary:'不要開車或涉水去接人。從安全處打119，說明受困位置、水勢與人數；人員能走安全路線才移到高處，不用電梯。',steps:[call,...tt,stop,up,manage],refs};
 if(!pick&&uncertain&&!active||!pick&&uncertain&&/只收到|還是|或者/.test(t))return {...cfg,title:'分清豪雨警報、積水封路和人員受困',summary:'若有人受困、受傷或水還在漲而沒有安全出口，從安全處立刻打119，不等選項。',steps:[],refs,choiceHeading:'目前是哪種情況？',choices:[['plan','只收到豪雨或淹水警報'],['closure','道路或地下室淹水，沒有人受困'],['trapped','有人受困、受傷或無法離開']].map(([k,label])=>({label,question:raw+'；櫃檯淹水確認:'+k}))};
 if(pick==='plan'||!pick&&plan&&!active)return {...cfg,title:'活動防豪雨：先定停辦和撤離方式',summary:'還沒淹水、要做活動備案時，先核官方警示與場地，再安排撤離、通知與停止接駁的條件。',steps:[ready,stop,manage],refs};
 return {...cfg,title:'水位上升或路被淹：停接駁，走安全路線往高處',summary:'先暫停進場與接駁，別開過淹水道路或地下道；先讓低處、受水勢威脅的人沿確認安全的路往高處走，已安全的人留在安全處，不下地下室、不搭電梯。若有人受困、受傷或不能安全撤離，從安全處打119。',steps:[stop,up,...(/地下室|地下停車場|水.{0,4}進來/.test(t)?[neutral]:[]),call,...tt,manage],refs};
}
if(typeof module==='object'&&module.exports)module.exports=route;
else root.verifiedActivityFloodSafety=route;
})(typeof window==='object'?window:globalThis);
