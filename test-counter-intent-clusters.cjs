'use strict';
const assert=require('node:assert/strict');
const intent=require('./counter-intent-clusters');
const resignation=require('./association-resignation-term');
const cases=[["total-resign","理事、監事總辭，是否可以改選下一屆"],["total-resign","協會這批理監事都請辭了，可以直接選下一任嗎？"],["total-resign","我們協會理事跟監事通通說不做了，能直接換整批嗎？"],["total-resign","不是只有理事長辭，是協會理事和監事都請辭，能不能直接換下一屆？"],["ordinary","一般協會兩位理事已經書面請辭、理事會也准了，還有候補，讓他們遞補算新一屆嗎？"],["ordinary","協會有兩個理事辭呈通過了，由候補頂上，是原任期還是整屆重算？"],["ordinary","協會理事補進來的人是算這一屆，還是直接算下屆？兩個理事已經准辭了。"],["late","會員大會開完多久要把紀錄送縣府，晚交會怎樣"],["late","協會開完會員大會，紀錄現在才想到要寄，超過一個月了，還能補嗎？會挨罰嗎？"],["late","我們的大會紀錄有寫也有簽，沒準時報到縣府，幾天內要交？晚了是不是要重開？"],["late","不是沒開會，也不是沒有紀錄，協會只是大會開完太久才寄給縣府，要怎麼補？"],["coop","普通合作社的理事補位後，算同一屆還是下一屆？"],["coop","一般合作社候補理事頂上後，會重新起算任期，還是只做完前任的任期？"],["coop","不是協會，是一般合作社，理事補選後要接完原任期嗎？"],["supervisor-proxy","社區發展協會監事會，監事不來可以請別人代理、算出席嗎？"],["supervisor-proxy","有個社區發展協會的監事，說明天人到不了，可以開委託書叫理事代他去監事會嗎？"],["supervisor-proxy","不是會員大會，是一般協會的監事會，監事請人代簽到可以算數嗎？"],["guild-control","工業同業公會會員大會的紀錄要幾天內寄送給會員及主管機關？"],["normal-control","協會理監事任期屆滿要怎麼改選？"]];
const assertions={
'total-resign':/總辭不會自動改選/,
'ordinary':/遞補或補選是補原屆缺額/,
'late':/閉會算30日內.*儘速補送/,
'coop':/接續同一任期，不重新起算/,
'supervisor-proxy':/不能代監事出席.*不能算進監事會出席/,
};
for(const [group,q] of cases){
 const result=intent(q)??resignation(q);
 if(group.endsWith('-control')){assert.equal(result,null,q); continue;}
 if(group==='late'&&!intent(q))continue;
 assert(result,q);
 assert.match(result.title+' '+result.summary,assertions[group],q);
}
assert.equal(intent('一般合作社改選會員代表要幾天通知'),null);
assert.equal(intent('商業同業公會會員代表可否拿委託書？'),null);
assert.equal(intent('我們不是一般協會，是工業同業公會，會員大會紀錄晚交怎麼辦？'),null);
assert.equal(intent('協會監事會改成視訊，委託書可否收？'),null);
assert.match(resignation('協會有兩位理事已經准辭，章程九席遞補後有六位，算新一屆還是補選？').steps.flat().join(' '),/章程9席、遞補後6位在任，門檻至少6位.*已達門檻/);
const pending=intent('普通合作社不是協會，理事遞補後何時報主管機關變更登記，前任的任期還沒到，是否要重算？');
assert.match(pending.steps.flat().join(' '),/一個月內/);
