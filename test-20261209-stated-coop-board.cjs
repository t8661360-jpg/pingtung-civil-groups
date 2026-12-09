const test=require('node:test'),a=require('node:assert/strict');
const {statedCoopBoard:r}=require('./meeting-separate-quorum');
test('ordinary coop quorum parses clear, oral and reordered counts with article 53',()=>{
 for(const q of ['一般合作社理事會，理事共5人，實際出席2人，可以開會嗎？','普通合作社董事那邊說五個理事只來兩位，這個理事會開得成嗎？','只有兩位到，不是五位都到，總共五位理事，普通合作社的理事會有成會嗎？']){
 let x=r(q);a.match(x.summary,/至少 3 人出席；實際 2 人，不能成會/);a.match(x.refs[0].title,/53/);
 }
});
test('observer does not fill a seat; affirmative correction uses the existing denominator',()=>{
 const x=r('普通合作社理事會5位只來2位，但有1位監事旁聽；可以算到3個開會嗎？如果先做紀錄，能寫成決議已通過嗎？');
 a.match(x.summary,/實際 2 人/);const y=r('更正，沒有監事補位，是實際有3位理事親自來，其他都不變。這樣可以開嗎？普通提議2票贊成夠不夠？',x.meetingSeparateQuorumContext);
 a.match(y.summary,/實際 3 人/);a.match(y.summary,/2 票達同意門檻/);
});
test('different meeting and uncertain counts do not inherit ordinary board context',()=>{
 const p={boardRole:'理事',boardTotal:5};
 for(const q of ['換題，一般協會理事會5位只來2位。可以開會嗎？','信用合作社理事會5位只來2位。可以開會嗎？','一般合作社理事會，今天出席2人，可以開會嗎？','更正，監事會實際有3名到場，可以開會嗎？','更正，合作社社務會實際有3名到場，可以開會嗎？'])a.equal(r(q,p),null);
});
