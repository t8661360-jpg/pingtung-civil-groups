(function(root){
'use strict';
const heading='理事、監事連續兩次無故缺席，視同辭職，由候補遞補';
const heading2='理事、監事連續兩次無故缺席：視同辭職，由候補依次遞補'; /* 2026-12-25：另一條規則的同一題；問到「沒請假就算嗎」時，也用下面核對過的說法 */
const interpretation={title:'內政部台（79）內社字第779204號函：無故缺席的認定',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=220159'};
function clarify(answer,q){
 if(answer&&answer.title===heading2&&q&&/請假|沒請|未請|忘了請|來不及請/.test(String(q)))answer={...answer,title:heading};
 if(!answer||answer.title!==heading)return answer;
 /* 2026-12-25：只問「連續沒來開會會怎樣」的，先講規定，再講「無故」怎麼認定（內容和下面那一段相同，只是順序不同） */
 if(q&&!/請假|沒請|未請|忘了請|來不及|算不算|算是|就(?:算|是|要|會)|一定|住院|生病|出國|有事|正當|理由/.test(String(q)))return {...answer,
  summary:'連續二次無故缺席理事會（監事會）的，視同辭職，由候補理事、候補監事依次遞補（人民團體法第31條）。理事、監事要親自出席，不能委託別人代理。\n\n要注意兩件事：\n• 「無故」才算：未事先請假不等於無故缺席；有沒有合法原因或正當理由，要由團體依議定的處理原則和實際情形判斷（內政部台（79）內社字第779204號函），有正當理由的缺席不能算進去。\n• 不是自動生效：視同辭職也要分別經理事會或監事會決議通過後解任，缺額由候補依次遞補（人民團體會務輔導辦法第9條第3項）；選任職員名冊有異動，要在三十日內報主管機關核備（人民團體法第54條）。',
  statutes:[...(answer.statutes||[]),interpretation]};
 return {...answer,
  summary:'不一定。未事先請假不等於無故缺席；有沒有合法原因或正當理由，要由團體依議定的處理原則和實際情形判斷（內政部台（79）內社字第779204號函）。例如突發住院而來不及請假，可儘快補具說明，請團體先查明兩次缺席的原因，不宜只憑沒有請假就認定辭職。\n\n依人民團體法第31條，理事、監事須親自出席理事會、監事會，不得委託代理；只有連續二次無故缺席才視同辭職，不能把有正當理由的缺席算進去。依人民團體會務輔導辦法第9條第3項，視同辭職也須分別經理事會或監事會決議通過後解任，缺額由候補依次遞補。選任職員名冊有異動，應於三十日內報主管機關核備（人民團體法第54條）。',
  statutes:[...(answer.statutes||[]),interpretation]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={clarify};return;}
const before=root.verifiedRoundAnswer;
if(typeof before==='function')root.verifiedRoundAnswer=function(q,ctx){return clarify(before.call(this,q,ctx),q);};
})(typeof window!=='undefined'?window:globalThis);
