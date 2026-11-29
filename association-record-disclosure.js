(function(root){
'use strict';
const ref=(title,pcode,n)=>({title,source:'https://law.moj.gov.tw/LawClass/'+(n?'LawSingle':'LawAll')+'.aspx?pcode='+pcode+(n?'&flno='+n:'')});
const pd=n=>ref('個人資料保護法第'+n+'條','I0050021',n), mt=n=>ref('人民團體會務輔導辦法第'+n+'條','D0020094',n);
const actions=[{label:'聯絡承辦',view:'contact',sub:''}];
function route(q,prior=false){
 const raw=String(q??'').trim(),t=raw.normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>600||/公益勸募|捐款人名冊|受助者|核銷|信合社|信用合作社|公會|工會|農會|漁會|政黨|公職選舉/.test(t)||/合作社|社員/.test(t))return null;
 const pick=/;櫃檯確認會務送件:(minutes|election|formation)$/.exec(t)?.[1];
 const changed=prior&&/^(?:更正|補充|不是)/.test(t)&&/備查|送主管機關|送縣府/.test(t);
 if(!/協會|人民團體|社會團體|社團法人/.test(t)&&!(/會員大會/.test(t)&&/理事長|一般會員/.test(t))&&!changed&&!pick)return null;
 const roster=/名冊|會員清冊|會員名單|會員.{0,6}(?:聯絡資料|手機|電話|地址|住址)|會籍/.test(t);
 const records=/簽到[表單簿冊]|委託書|代理書|選票|選舉票|會議錄影|大會錄影|會議紀錄/.test(t);
 const filing=changed||!!pick||/送.{0,5}(?:主管機關|縣府)|(?:主管機關|縣府).{0,11}(?:備查|要.{0,5}送)|依法.{0,5}備查/.test(t);
 const privateData=/電話|手機|住址|地址|聯絡資料|聯絡方式|個資|身分證|簽名/.test(t);
 const web=/上網|網頁|網站|臉書|facebook|網路|公開|外傳|群組/i.test(t);
 const ad=/(?:推銷|行銷|打電話賣|發廣告|打廣告|商家匯出|商家.{0,8}(?:手機|電話))/.test(t);
 const deniedWeb=/(?:不是要|不是想|不會|不用|不會再|沒要|不打算)(?:放在|放到|拿去|對外)?(?:網站|公開|上網)|單純.{0,10}備查/.test(t);
 const onlyFiling=filing&&(!!pick||changed||deniedWeb)&&!/還想|還要.*上網/.test(t);
 const ballot=/選票|選舉票/.test(t), video=/錄影|拍照.{0,9}同意|同意拍照|同意拍攝/.test(t);
 const helpers=/志工.{0,12}(?:拿回家|聯絡|處理|匯出)/.test(t);
 if(!changed&&!pick&&!(roster||records)&&!((filing||ad)&&privateData))return null;
 if(!changed&&!pick&&!( (ad&&(roster||privateData)) || (web&&records&&(ballot||video||helpers)) || (filing&&privateData&&deniedWeb)))return null;
 if(/外流|外洩|洩漏|已經貼上|已經公開/.test(t)&&!ad&&!onlyFiling)return null;
 const steps=[],refs=[pd(5)];
 const common={direct:true,category:'協會會務｜會員資料使用',questionState:{focus:'cross-association-record-disclosure',domain:'association-record-disclosure'},actions,trackAssociationDisclosure:true};
 const filingType=pick||(/成立立案|成立大會|申請立案/.test(t)?'formation':/改選|換屆|當選/.test(t)?'election':/會議紀錄|大會紀錄/.test(t)?'minutes':'');
 if(filing){
  refs.push(mt(12));
  if(filingType==='formation'){steps.push(['成立立案','成立大會後 30 日內，依人民團體法第10條檢具章程、會員名冊及選任職員簡歷冊，向主管機關申請立案；應送欄位依正式表件確認。']);refs.push(ref('人民團體法第10條','D0050091',10));}
  else if(filingType==='election'){steps.push(['改選備查','先分會議紀錄、選舉結果、當選人資料與全體會員名冊，依實際案由、縣府來函及正式表件核對應附的資料和欄位。大會紀錄閉會後 30 日內送主管機關備查。']);}
  else{steps.push(['會員大會會議紀錄','大會紀錄應載開會日期、出缺席情形和決議等，閉會後 30 日內報主管機關備查。這條沒有一律要求另附全體會員手機、住址；如有其他依據或承辦正式要求，再確認必要附件。']);}
  steps.push(['用正式管道交必要資料','依法或依正式來文須填的欄位，不自行刪除；沒有要求的全員手機、住址或原件，不整包多附。對欄位不確定，先以文件名稱向承辦確認。送機關不等於對外公開，不把原檔貼給小屏。']);
 }
 if(!onlyFiling){
  if(roster||records){
   steps.push(['會內查核和對外公開不同','會員可按規定查閱應出席名冊及會議紀錄，不代表可下載全員資料或轉貼。想確認有沒有過半，可先向協會核對應出席、實際出席和符合規定的委託人數，以及紀錄中的決議，不必把電話、住址、簽名或委託書公開。']);
   refs.push(mt(10),mt(12));
  }
  if(ballot){steps.push(['選舉結果和原始選票分開','一般協會依法採無記名方式選舉；可以按規定宣布選舉結果，不公布哪位會員投誰。開票後紙本選票應包封保管，不為公開透明而拆封拍照上網。']);refs.push(...[4,25,26].map(n=>ref('人民團體選舉罷免辦法第'+n+'條','D0050093',n)));}
  if(video)steps.push(['拍攝不等於同意公開','若原先只同意拍照或錄影，不代表同意上網或任由他人下載。未另確認有合法依據且有必要前，不上傳可辨識的錄影；對外說明可改用不辨識個人的摘要。']);
  if(ad){steps.push(['不直接把開會用的聯絡資料給商家','原本為聯絡會務收的電話、住址，不可僅依原用途交商家推銷。用途外利用須先有個資法上的依據，例如當事人同意，且限必要範圍。合法行銷也要在第一次提供拒絕方式並負擔所需費用；收到拒絕，行銷方就應停止。']);refs.push(pd(19),pd(20));}
  if(helpers)steps.push(['志工只接觸工作所需資料','依協會授權、在指定且可控的管道處理需要的欄位；不要私自帶回整份名冊、複製到私人設備或轉給別人。']);
  if(/更正|改地址|自己的.{0,8}(?:電話|住址)|地址.{0,8}有錯/.test(t)){steps.push(['要改自己的電話或住址','向持有資料的協會請求更正，按正式且安全的方式核對本人及需要改的欄位。拒絕商家行銷和更正協會資料可以分別提出，不用把個資貼到小屏。']);refs.push(pd(3),pd(11));}
 }
 const choices=onlyFiling&&!filingType?{choiceHeading:'這次是要送哪一類文件？',choices:[['大會會議紀錄','minutes'],['改選備查文件','election'],['成立立案文件','formation']].map(([label,id])=>({label,question:raw+'；櫃檯確認會務送件:'+id}))}:{};
 return {...common,title:onlyFiling?'協會正式送件，不等於對外公開':'協會會員資料：查閱、送件、對外公開和行銷是不同用途',
 summary:onlyFiling?'不必因為送備查就把全員手機和住址整包交出去。先確認要送哪一類文件，再對照應附欄位。':'先別公開可辨識的紀錄或把會員資料交商家。要核對會務，優先用法定閱覽或不辨識個人的統計；有送件、選票或行銷問題，再依下面分開處理。',steps,refs:[...new Map(refs.map(x=>[x.title,x])).values()],...choices};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedAssociationRecordDisclosure=route;
})(typeof window!=='undefined'?window:globalThis);
