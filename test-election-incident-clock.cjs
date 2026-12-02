const assert=require('node:assert/strict'),{route}=require('./election-incident-clock');
const q=["一般協會理事改選已投完，監票員發現記名簽到的人有兩位領了兩張選票，差一票才當選；當場還沒宣布結果，先宣布後補記錄可以嗎？","更正，不是兩個人多領，是其中一票從箱子掉出來，開票後才發現；主席不肯寫進紀錄，出席的人當天要怎麼留下異議，隔天沒出席的人晚上能不能再提？","換個問題，我們是普通合作社，不是協會，選理事時社員在場看到票數跟領票不一致，他沒有立即跟主席說，另有沒出席的人過了兩日想提出書面。監事會要求曝光所有簽到個資，候補已開始簽文件，也問七日內能不能重開。請分開說。","換一題，普通合作社不是協會，社員還未確定退社卻被刪掉選舉人名冊，他有出席選舉，等一星期再向主管機關寫信可以嗎？","補充，我那天其實沒到，是昨天開完會才聽說理事選舉結果有問題；我明天寄書面，算哪一天？","普通合作社選理事結束才發現票數與發放不合，我在現場沒找主席，現在才想抗議，還能用沒出席三天的規定嗎？","一般協會的理事會預算案差一票沒過，出席者可以請求撤銷決議嗎？","普通合作社的社員大會修章案有人棄權，對一般決議提異議要多快？","一般協會如果投票紙寫了兩個名字就一定廢票嗎？","信用合作社不是普通合作社，社員選舉結果有異議幾日？","協會會員名冊寄錯給廠商有1200筆資料，怎麼通報？","真正開了兩場不同團體的會，合作社和一般協會的選舉異議期限分別是多少？"];
const x=route(q[0]);assert.match(x.summary,/先當作沒有問題宣布.*當場核對/);
assert.match(route(q[1],x.ballotIssueContext).steps[1][1],/15 日內.*未出席者不能/);
assert.match(route(q[2]).summary,/當場.*未出席者在會議後 3 日/);
const y=route(q[3]);assert.match(y.summary,/不能改用未出席者/);
assert.match(route(q[4],y.ballotIssueContext).summary,/3 日.*郵戳.*不是從聽說/);
assert.match(route(q[5]).summary,/當場向主席/);
for(const z of q.slice(6))assert.equal(route(z,y.ballotIssueContext),null,z);
assert.equal(route('普通合作社非會議方式電子投票，選票數不合，想提異議。',y.ballotIssueContext),null);
console.log('on-site anomalies, objection clocks and related controls passed');
{
 const fee=require('./election-incident-clock').associationElectionFee;
 const eq=require('node:assert/strict');
 const issue=fee('社區發展協會要改選，可以跟會員收報名費當選舉經費嗎');
 eq.equal(issue.choices.length,3);
 eq.match(issue.summary,/如果不繳就不能登記、參選或投票/);
 const modes=issue.choices.map(x=>fee(x.question));
 eq.match(modes[0].title,/不要把繳費/);
 eq.match(modes[1].title,/自願捐款/);
 eq.match(modes[2].title,/既有預算/);
 eq.ok(modes.every(x=>x.choices===undefined));
 eq.match(fee('本協會理監事改選，先交兩千元保證金才能登記，落選轉成捐款，怎麼辦？').summary,/不應/);
 eq.match(fee('更正：一般協會不是不繳就不能參選，是自願捐選務費。').title,/自願捐款/);
 eq.equal(fee('不是一般協會，是商業同業公會的理監事改選，候選名單及參選費有不同限制嗎？'),null);
 eq.equal(fee('一般協會理監事換屆，不問報名費；已入會八個月，能不能參選理事？'),null);
 eq.equal(fee('協會幫小朋友辦活動收報名費，要誰報名？'),null);
}
