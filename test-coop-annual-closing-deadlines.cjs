const assert=require('node:assert/strict');
const {coopClosing}=require('./annual-finance-filing');
const q='我們是一般合作社，不是協會。社員大會還沒過決算，監事已經簽名，現在就先報可以嗎？多久前要把表給監事，報備一個月又從哪天開始？';
const a=coopClosing(q);
assert.match(a.summary,/還沒承認決算.*不能.*社員大會承認後一個月/);
assert.match(a.steps.flat().join(' '),/十日前送監事會.*七日前以書面.*三日前送還理事會.*不從監事簽名/);
assert.equal(a.refs.length,2);
assert.match(coopClosing('一般合作社年終決算要報主管機關，社員大會紀錄跟監事簽署審核的日期不同，七天、十天和一個月各算哪天？').summary,/社員大會承認後一個月/);
assert.match(coopClosing('一般合作社的年度結算要先給監事還是先通知社員？若已過了開會通知的日期還能怎麼做？').steps.flat().join(' '),/暫緩/);
assert.match(coopClosing('那大會昨天通過了，還是看監事會簽的那天嗎？',a.coopClosingContext).summary,/已正式承認.*不從監事簽署日算/);
assert.match(coopClosing('如果是臨時社員大會，還是要十天前送監事會嗎？',a.coopClosingContext).steps.flat().join(' '),/不是所有召集、審核和備查規則自動免除/);
for(const other of ['換個問題，佳冬鄉有幾個文化團體？','更正，是信用合作社。社員大會承認決算多久後報主管機關？','我們不是一般合作社，是社區發展協會；會員大會審決算用合作社的十天和一個月嗎？','合作社社員大會決算決議程序違法，多久能撤銷？','合作社的年度預算報主管機關要多久？','協會的理事會換人，年度決算要怎麼送主管機關？']){
 assert.equal(coopClosing(other,a.coopClosingContext),null,other);
}
const access=require('./annual-finance-filing').coopFinanceAccess;
const {equal,match,doesNotMatch}=require('node:assert/strict');
const txt=a=>[a.summary,...a.steps.flat()].join(' ');
const mixedFin=access('另問一般消費合作社，今年例行社員大會不是臨時會，理事會年末做了業務報告、資產負債、餘絀和財產清單，監事會前九日才收到，社員大會已承認。是不能以後補簽當原本按期、要由社還是理事長個人報哪裡、期限從哪天算、債權人在回函前能不能看、社員要順便查他人薪資可以嗎、退股能不能一起算？');
match(txt(mixedFin),/一個月內.*不用等主管機關回函.*不到十天.*補簽不能.*第37條.*薪資.*第30條/);
const readOnly=access('更正，我不需要今年報表或其他人的薪水，只想看去年的社員大會紀錄和章程；合作社網站可以直接貼社員的電話讓我核對嗎？',mixedFin.coopClosingContext);
match(txt(readOnly),/不因為能查法定文件.*電話/);
doesNotMatch(txt(readOnly),/一個月內/);
const unsure=access('換一個新題，我們是不確定一般合作社或信用合作社，朋友想查去年度財報是債權人、不是社員，各自可以直接去社裡看、不用等備查嗎？');
equal(unsure.choices.length,2);
match(txt(access(unsure.choices[0].question,unsure.coopClosingContext)),/不必為了申請查閱而等回函/);
doesNotMatch(access(unsure.choices[1].question,unsure.coopClosingContext).summary,/一個月/);
match(access('我們是信用合作社，不是一般合作社，財報要備查，債權人能不能看？').title,/專法/);
for(const q of ['更正，不是合作社，是一般協會，會員大會的年度決算決議要去協會或縣府查？','換題，一般消費合作社加工食品的營業稅幾日前申報？','理事收到年度報表要備查嗎？'])equal(access(q,mixedFin.coopClosingContext),null,q);
match(access('我們是信用合作社，不是一般合作社，週年財報要備查，我是債權人想查原始資料，要等回函嗎？').title,/專法/);
