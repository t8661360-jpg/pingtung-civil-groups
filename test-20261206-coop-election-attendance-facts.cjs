const test=require('node:test'), assert=require('node:assert/strict'),{route:r}=require('./election-incident-clock');
test('沒到、有到、否定的陳述優先於引用另一條程序',()=>{
 for(const q of ['我沒到普通合作社社員大會，主席當場公布理事選舉結果。我有異議，要幾日內、書面交給誰、用郵寄看郵戳還是送達日？','社員大會那天我根本沒到，普通合作社開出票的名單我不認，想書面寄。寄給誰，幾天，郵戳算嗎？','普通合作社社員大會主席剛公布監事選舉結果，我是沒去現場的社員，不是當場有到的選舉人，要找哪個機關、幾日內書面？']){
  const a=r(q);assert.equal(a.ballotIssueContext.attendance,'no');assert.match(a.summary,/三日內.*書面.*主管機關.*郵戳/);
 }
 const a=r('普通合作社社員大會現場選理事，我是選舉人、我沒出席。不服主席宣布的結果，期限和收件人是哪個？');
 const b=r('更正：剛剛同一個普通合作社的選舉結果，其實我有出席，只是沒當場向主席反映。還能不能改用未出席者的三日？',a.ballotIssueContext);
 assert.equal(b.ballotIssueContext.attendance,'yes');assert.match(b.summary,/不能用未出席者的三日.*應當場向主席.*會後才提出不予受理/);
 const c=r('補充，我沒有去，跟前一句更正為真的缺席，可以幾天內書面提出選舉結果異議？',b.ballotIssueContext);
 assert.equal(c.ballotIssueContext.attendance,'no');assert.match(c.summary,/三日內.*郵戳/);
});
test('未提供出席，保留原案及兩條可選途徑',()=>{
 const a=r('換題，普通合作社社員大會現場公布理事選舉結果，我不服，但沒有說是否出席。請分兩種程序。');
 assert.equal(a.ballotIssueContext.attendance,'unknown');assert.match(a.summary,/當場向會議主席.*會議後三日內.*郵戳/);
 assert.equal(a.choices.length,2);
 assert.equal(r(a.choices[0].question,a.ballotIssueContext).ballotIssueContext.attendance,'yes');
 assert.equal(r(a.choices[1].question,a.ballotIssueContext).ballotIssueContext.attendance,'no');
 assert.equal(r('櫃檯確認合作社選舉在場:yes'),null);
});
test('混問分開期限；非選舉一般決議不是要提三日',()=>{
 const a=r('新案，普通合作社同場有兩件事：我沒有出席，對主席宣布的監事選舉結果不服；另有普通議案的決議程序涉嫌違法，決議方法也有問題。請分清兩種各向誰、期限起算、需要書面嗎、選舉用郵戳或送達，以及可以用同一個程序處理兩案嗎？');
 assert.match(a.summary,/兩件事分開.*三日內.*決議後一個月內以書面向該管主管機關請求撤銷/);
 const b=r('新案一般合作社不是在問選舉，我沒有出席社員大會，普通議案決議方法違法，可以幾日內向誰書面請求撤銷？');
 assert.match(b.summary,/決議後一個月內.*主管機關/);
 for(const q of ['信用合作社的理事選舉結果異議，沒有到可以幾天內書面？','普通合作社通訊選舉結果不服，想用書面申訴','一般協會不是合作社，我已出席現場選舉，結果不服想寫信幾天內？'])assert.equal(r(q),null,q);
});
