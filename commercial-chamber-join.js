/* 公會「加入商業會」的問題：主體是公會，不是公司、行號入公會。依商業團體法第55、63、67條原文。 */
(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const rules=n=>({title:'商業團體法施行細則第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno='+n});
const hasGuild=/(?:商業(?:同業)?公會|同業公會)/;
const hasChamber=/(?:商業會(?!員)|商業會會員)/;
const actorCompany=/(?:公司|行號|商號|店家)/;
const joining=/(?:加入|入會|團體會員|直接會員|未加入|沒參加)/;
const guildMembership=['公會本身：加入縣（市）商業會','縣（市）商業同業公會是縣（市）商業會的團體會員。公會依法應入會而未入會，由商業會報請團體主管機關通知限期入會；逾三個月仍不入會，依第63條第2項及第67條由主管機關依法處分。不能直接套第63條第1項的公司罰鍰。'];
function mixed(t){
 if(!hasGuild.test(t)||!actorCompany.test(t)||!joining.test(t))return null;
 const companyRole=/(?:公司|行號|商號)(?:本身|一方|這邊|的情況|會員)?[^。；;!?！？]{0,22}(?:有相符|有對應|沒有相符|沒有對應|無相符|已開業|業別)|(?:有相符|有對應|沒有相符|沒有對應|無相符)公會的(?:公司|行號|商號)|一個是.{0,12}(?:公司|行號|商號)|一(?:家|間).{0,12}(?:公司|行號|商號)|(?:公司|行號|商號)與公會/.test(t);
 const guildRole=/公會(?:本身|自身|自己)|(?:商業(?:同業)?公會|同業公會)(?:還是|尚|仍|一直)?(?:沒|未|沒有|尚未|未曾|不)(?:加入|入會).{0,10}(?:商業會|各自應加入的團體)/.test(t);
 if(!companyRole||!guildRole||!/(?:兩|各|分別|另一|一個是)/.test(t))return null;
 const companySections=t.split(/[。；;!?！？]/).filter(s=>actorCompany.test(s)||/^(?:本縣|屏東縣|縣內)(?:已有|確有|確實沒有|確無)(?:相符|對應)/.test(s));
 const missing=companySections.some(s=>/(?:確(?:認|實))?(?:沒有|沒有任何|無|找不到)(?:相符|對應|適合)的?(?:商業同業|同業|商業)?公會/.test(s)&&!/(?:不是|不等於|不代表).{0,5}(?:沒有|無)(?:相符|對應)/.test(s));
 const existing=companySections.some(s=>/(?:已有|有|確有|已有依法設立的)(?:相符|對應)的?(?:商業同業|同業|商業)?公會/.test(s.replace(/(?:沒有|無)(?:相符|對應)的?(?:商業同業|同業|商業)?公會/g,'')));
 const member=missing&&!existing?'若該公司在縣內依法登記並已營業，且確無相符公會，依第55條第2款屬縣（市）商業會的直接會員類別。':existing&&!missing?'若該公司在縣內依法登記並營業，且已有相符公會，依第12條應於開業後一個月內加入所在地的相符同業公會。':'公司是否有相符同業公會仍不清楚：有的按第12條加入相符公會；縣內依法登記且沒有相符公會者依第55條第2款確認商業會直接會員資格。';
 const steps=[['公司、行號：依有無相符公會分流',member+'若經確認依法應加入卻未加入，由應加入的商業團體先書面通知至少三個月；若仍未入會，報請主管機關另通知於三個月內入會，再逾期仍未入會，才由主管機關依第63條第1項處新臺幣1,500元至10,000元罰鍰。'],guildMembership];
 return {direct:true,guarded:true,category:'商業團體｜兩種入會與未入會程序',title:'公司與公會的加入對象、通知和後果分開',
 summary:member+' 公會本身加入縣（市）商業會；未依法入會適用團體程序，不套公司的罰鍰。',steps,docs:[],laws:[],refs:[law(12),law(55),law(63),law(67),rules(42)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}
function route(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>240||/工業|工會|合作社|(?:普通|一般)協會|全國商業總會|直轄市|高雄市|台北市|臺北市|成立第二|籌組|成立公會|退出|退會|代表|理事|監事|選舉|會費|經費|幾人|幾位|名額/.test(raw))return null;
 const t=raw.replace(/(?:^|[，,。；;])(?:不是|並非|不)(?:在)?問(?:店家|公司|行號|商號)(?:怎麼入會|要不要入會|加入公會)?(?:啦|喔)?[，,。；;]/g,'');
 const pair=mixed(t);if(pair)return pair;
 if(t.length>110||!hasGuild.test(t)||!hasChamber.test(t))return null;
 if(!/(?:加入|入會|不入|沒入|未入|加(?=(?:屏東縣|本縣|縣(?:市)?)商業會)).{0,10}商業會|商業會.{0,6}(?:加入|入會)|(?:本身|自己|自身).{0,12}(?:成為|是).{0,8}(?:縣(?:市)?商業會).{0,8}(?:團體)?會員/.test(t))return null;
 if(actorCompany.test(t)||/直接|沒有.{0,6}公會|無.{0,6}公會|未組織/.test(t))return null;
 const penalty=/罰|處分|後果|會怎/.test(t);
 return {direct:true,guarded:true,category:'商業團體｜公會加入商業會',
  title:penalty?'公會沒加入商業會：有處分程序，但不是直接罰錢':'商業同業公會要依法加入商業會，不加入有處分程序',
  summary:(penalty?'有處分，但不是直接罰錢。':'要。')+'公會依法應加入商業會卻沒加入時，由商業會報請主管機關通知限期入會；超過三個月仍不入會，依商業團體法第67條處分（第63條第2項）。',
  steps:[['第67條的處分','警告、撤銷決議、停止業務之一部或全部、撤免理事監事、整理、解散。實際採哪一種由主管機關依法決定。'],
   ['不要和公司、行號的罰鍰搞混','新臺幣一千五百元以上一萬元以下罰鍰，是第63條第1項對不依法入會的公司、行號所定，不是對公會。'],
   ['加入哪一個商業會','縣（市）商業同業公會是縣（市）商業會的會員（第55條）；直轄市及全國層級另依第57、58條。個案請洽縣府社會處承辦人員，縣府總機 08-7320415。']],
  docs:[],laws:[],refs:[law(55),law(63),law(67)],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''},{label:'回到常見問題',view:'home',sub:''}]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
if(typeof renderAnswer==='function'){const prev=renderAnswer;renderAnswer=function(q,a){return prev(q,route(q)||a)}}
})(typeof window!=='undefined'?window:globalThis);
