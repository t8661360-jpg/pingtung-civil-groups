/* 公會「加入商業會」的問題：主體是公會，不是公司、行號入公會。依商業團體法第55、63、67條原文。 */
(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
function route(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>80||!/(?:商業(?:同業)?公會|同業公會)/.test(t)||!/商業會(?!員)|商業會會員/.test(t))return null;
 if(!/(?:加入|入會|不入|沒入|未入).{0,8}商業會|商業會.{0,4}(?:加入|入會)/.test(t))return null;
 if(/工業|工會|合作社|公司|行號|商號|直接|沒有.{0,6}公會|無.{0,6}公會|未組織|退出|退會|代表|理事|監事|選舉|會費|經費|幾人|幾位|名額/.test(t))return null;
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
