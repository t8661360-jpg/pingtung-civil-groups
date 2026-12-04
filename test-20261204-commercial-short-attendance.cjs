const {test}=require('node:test'),a=require('node:assert/strict'),{proxyRoute:r}=require('./meeting-proxy-by-organization');
const q='商業同業公會30會員代表親到16份書面委託，最多能認15嗎、會議紀錄多久送、目的事業主管機關要收嗎？';
test('adjacent numbers: the following proxy quantity never becomes personal attendance',()=>{
 const x=r(q);a.match(x.summary,/30 人親自出席.*上限 15 人/);
 a.match(JSON.stringify(x.steps),/會議後15日內分送各會員.*目的事業主管機關/);
 a.match(JSON.stringify(r('商業同業公會30位會員代表親到，16份書面委託，記錄簽到和會議多久報？').steps),/會議後15日/);
 a.match(r(q.replace('30會員代表親到16','30位會員代表親到，16')).summary,/30 人親自出席.*上限 15 人/);
 a.match(r('商業公會會員代表大會親到30人，16份書面委託都可以算嗎？').summary,/30 人親自出席.*上限 15 人/);
});
test('actual correction versus unrelated organization or impossible combined total',()=>{
 const x=r(q);
 a.match(r('更正，30是全部簽到，含16代理不是30位本人；親赴者多少、代理上限、報會議紀錄誰收？',x.meetingProxyByOrgContext).summary,/親自出席 14 人.*上限 7 人/);
 a.match(r('更正，10裡面已含16份代理，不是10位本人；代理上限？',x.meetingProxyByOrgContext).summary,/數字對不起來/);
 a.equal(r(q.replace('商業同業公會','工業同業公會')),null);
});
