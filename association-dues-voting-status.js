(function(root){
'use strict';
const law=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const po=n=>law('人民團體法','D0050091',n);
const ref=(title,id)=>({title,source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s='+id});
function route(question){
 const raw=String(question??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>550)return null;
 const pick=/;櫃檯確認欠費團體:(assoc|biz)$/.exec(t)?.[1];
 const q=t.replace(/(?:不是|並非|非屬|不是指|剛才說的不是)(?:一般(?:的)?|商業(?:同業)?|職業|工業)?(?:公會|合作社|協會|社會團體)(?=[$，,。；;、！!？?]|$)/g,'');
 if(/信用合作社|信合社|合作社|農會|漁會|工會|工業(?:同業)?公會|職業(?:同業)?公會|職業團體/.test(q))return null;
 /* 理解把關1130-11：公會和協會放在一起比（「公會欠費可以停權嗎，協會也可以嗎」），這則只講一般協會，交給「要先分清團體」那一則 */
 if(!pick&&/公會/.test(q)&&/協會|社團|社會團體/.test(q)&&/(?:協會|社團|社會團體|公會).{0,6}(?:也|一樣|同樣|呢)|(?:跟|和|與|或|還是).{0,4}(?:協會|社團|公會)|有什麼不同|有沒有不同|差別|差在哪/.test(q))return null;
 const implied=/商業(?:同業)?公會|商業團體/.test(q)&&/(?:連續|已經)?[0-9一二三四五六七八九十]+個?月.{0,5}(?:沒繳|未繳)/.test(q);
 const dues=implied||/欠繳(?:的)?(?:常年)?會費|沒(?:有)?繳(?:了)?(?:常年)?會費|未繳(?:常年)?會費|會費.{0,9}(?:欠|沒繳|未繳|繳清|補繳|漏繳|延繳|分期|緩繳)|欠.{0,9}會費|補繳(?:欠繳的)?會費|繳清(?:欠繳的)?會費/.test(q)||(/會費/.test(q)&&/欠[了繳]*[0-9一二三四五六七八九十幾].{0,6}(?:期|個月|年)/.test(q));
 const vote=/停權|復權|投票|表決|唱票|選舉|改選|除名|開除|退會|不寄|不用通知|應出席|可出席|不得出席|出席人數|會員資格/.test(q);
 if(!dues||!vote)return null;
 if(/解散|清算|財產處分|補助款|捐款|退還會費|法院|死亡|選票保管|LINEPay/i.test(q))return null;
 if(/(退會|退出|退社|被除名|被開除)(?:了|之後|以後|後|前|的人|的會員)/.test(q)&&!/停權|復權|投票|表決|選舉|改選|除名|開除/.test(q))return null; /* 第266輪：退會後（前）欠的會費不是欠費停權 */
 if(/(退會|退出|退社)/.test(q)&&/(可以|能不能|能否|可不可以|還能|還可以|行不行|行嗎|可否|能)[^，。]{0,3}(退會|退出|退社)|(想|要|打算|準備)(退會|退出|退社)|(退會|退出|退社)(前|時)?(要|需要|得|必須|一定要)(先)?(繳清|補繳|繳完|把)/.test(q)&&!/停權|復權|投票|表決|選舉|改選|除名|開除/.test(q))return null; /* 第269輪：欠會費能不能退會，是退會問題不是欠費停權 */
 if(/(除名|開除|被踢|被退).{0,16}(再入會|重新入會|再加入|重新加入|再申請入會|重新申請入會|復會)/.test(q))return null; /* 理解把關1130-6：除名後能不能再入會，不是欠費停權 */
 const isBiz=/商業同業公會|商業公會|商業團體|商業會/.test(q);
 const isAssoc=/協會|社會團體|人民團體|社團法人/.test(q);
 const kind=pick||(isBiz&&!isAssoc?'biz':isAssoc&&!isBiz?'assoc':null);
 const common={direct:true,questionState:{focus:'cross-dues-voting-status',domain:'association-dues-voting-status'},actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
 const biz=law('商業團體法','D0050100',64), appeal={title:'內政部：商業同業公會欠繳會費、停權與補繳後的復權',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219668&sms=12360'};
 /* 第296輪：沒提到公會、商業團體，只問「會費沒繳可以停權嗎」，本櫃檯預設一般協會，交給 round-fixes「人民團體法沒有停權明文，看章程」直答，不反問團體種類 */
 if(!kind&&!/公會|商業/.test(q)&&/停權/.test(q)&&!/投票|表決|選舉|改選|除名|開除|通知|出席|復權|補繳|繳清/.test(q))return null;
 if(!kind)return {...common,category:'會費｜先確認團體',title:'欠會費能不能停權，要先分清團體',summary:'欠會費與已經依法停權或除名是不同的事。一般協會與商業公會規則不一樣，先選你的團體，之前提到的欠費與投票問題會保留。',steps:[['先不要直接取消通知或投票','如果是工會、合作社、工業或專業公會，不套下面兩項，請直接說團體類型。']],choiceHeading:'你問的是哪一類團體？',choices:[['一般協會／社會團體','assoc'],['商業同業公會','biz']].map(([label,key])=>({label,question:raw+'；櫃檯確認欠費團體:'+key}))};
 if(kind==='biz'){
  const paid=/已.{0,5}繳清|(?:就|已|全)繳清|補繳完|已補繳|全部補繳/.test(q);
  const monthsText=/(?:欠繳|欠|沒繳|未繳|連續)(?:會費)?([0-9]+|[一二三四五六七八九十])個?月/.exec(q)?.[1];
  const han='一二三四五六七八九十';
  const months=monthsText===undefined?undefined:han.includes(monthsText)?han.indexOf(monthsText)+1:Number(monthsText);
  const steps=[['滿三、六、九個月不是同一件事','欠繳滿 3 個月先勸告；滿 6 個月且勸告後仍未履行才警告；滿 9 個月、經警告仍不履行才停權。停權才涉及不得參加各種會議等權益，不可把催繳或警告當成停權。']];
  if(paid||/繳清|補繳|復權/.test(q))steps.push(['補繳和復權要看原本有沒有合法停權','尚未停權且已繳清，先核對收據、所繳期間及是否仍有欠款，不以已不存在的欠款直接停權。如果原本已合法停權，依內政部函示，欠費繳清後應即提報理事會撤銷停權、准予復權並報主管機關備查。要參加這一場投票，現在就請公會核對復權處理與本次名冊；不能預先保證一定能投。']);
  return {...common,category:'商業同業公會｜會費及會員權利',title:'商業公會欠費分三階段；已繳清與已停權要分開',summary:months!==undefined&&months<9?'如果實際只欠會費 '+months+' 個月，未到第 64 條的停權門檻。'+(paid?'如果此前已繳清，先查收據和目前紀錄，不直接取消投票權。':'先查此前是否有合法處分，不直接取消投票權。'):'不能只因欠會費就取消投票權；先核對欠了多久、是否依序勸告和警告，以及是否已繳清。',steps,refs:[biz,appeal]};
 }
 const knownSilent=/章程.{0,6}(?:沒寫|沒有|未訂|未規定)|章程沒有停權條款/.test(q);
 const steps=[
 ['先看有效章程、欠費紀錄及處理程序','一般協會沒有一個通用的「欠幾期就除名或停權」門檻，不套商業公會三、六、九個月。章程如有催繳、停權或出會規定，要先核對欠款、是否到期、有無依規定通知及實際效力；章程沒有依據，不逕用欠費取消會員權利。'],
 ['除名不是催繳，也不能由理事會直接決定','若要用除名處理，違反法令、章程或大會決議須達到危害團體且情節重大；會員大會須有應出席會員過半數出席、出席三分之二以上同意。章程若另有合法退會條款，其條件及會員退會意思須另查，不把單純欠費自動當成除名。'],
 ['要不要通知、怎麼算人數，分開判斷','會員資格仍有效，不因欠費或臨時不來就省略大會通知；一般依第 26 條於開會十五日前通知，緊急臨時會議另有例外。理事會於大會十五日前依法審定應出席名冊及權利限制；臨時缺席的人不是實到，但不能只因不來就從應出席人數扣掉。若有合法退會、喪失資格或已生效的停權，先按有效章程及名冊核對權利、通知和計算，不由現場臨時改名冊。']
 ];
 if(/補繳|繳清|復權/.test(q))steps.push(['已補繳就先核對這次的資格','保留收據，請承辦會務者核對繳清期間、是否已有處分及章程對復權的規定，確認本次可否投票；一般協會不套商業同業公會的撤銷程序。']);
 return {...common,category:'一般協會｜欠費、除名及大會通知',title:'協會不能只看欠幾期就除名或取消通知',summary:knownSilent?'章程沒有停權依據，不能因欠會費就不寄大會通知；只要會員資格還有效，仍按規通知。':'欠費不會自動除名；會員臨時不來，也不等於能從應出席名冊扣掉。先分清楚欠費處理與大會出席。',steps,refs:[...[12,14,15,16,26,27].map(po),law('人民團體會務輔導辦法','D0020094',10),ref('內政部：章程中的退會條件與法定除名的區別',256721)]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedDuesVotingStatus=route;
})(typeof window!=='undefined'?window:globalThis);
