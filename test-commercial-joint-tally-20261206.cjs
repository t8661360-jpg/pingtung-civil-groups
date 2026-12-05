const {test}=require('node:test'),a=require('node:assert/strict'),{commercialJointTally:r}=require('./association-meeting-record-scope.js');
test('公會聯席個別過半，先成會再判票',()=>{
 const common='屏東縣商業同業公會理監事聯席會議，理事9人監事5人，理事6人出席監事3人出席，理事4票同意監事1票同意，會議成立嗎、決議通過了嗎？';
 const x=r(common);a.match(x.summary,/成會.*沒有通過.*監事/);
 a.deepEqual(x.meetingRecordsScopeContext.numbers,[{理事:9,監事:5},{理事:6,監事:3},{理事:4,監事:1}]);
 for(const q of ['我們做生意的同業公會聯席會，理事九個來六個，監事五個來三個，理事四個點頭監事一個點頭，這樣有過嗎？','我們同業做生意的商業同業公會，理事九個、監事五個，來六個理事三個監事，理事有四個點頭、監事只一個說好，聯席這樣有過嗎？','屏東商業同業公會聯席會議9理事5監事，到6和3，兩組分別贊成4票和1票，大會之前有授權買新會館，現在能簽約嗎？'])a.match(r(q)?.summary??'',/沒有通過/,q);
 a.match(r('屏東縣商業同業公會有9理事5監事，聯席理事6監事2到，能開嗎？若監事兩個都同意有沒有決議？候補可以充監事出席嗎？')?.summary??'',/^未達成會/);
 a.match(r('更正，同一商業同業公會聯席監事3位出席，其中2位同意而不是1位。其他人數票數沒變，能通過嗎？',x.meetingRecordsScopeContext)?.summary??'',/表決的數字都達標/);
 a.match(r(common.replace('監事1票同意',''))?.summary??'',/只需補監事/);
 const change=r('更正，監事4位出席。',x.meetingRecordsScopeContext);a.match(change?.summary??'',/只需補理事與監事/);
 for(const q of [common.replace('商業同業公會','一般協會'),common.replace('商業同業公會','工業同業公會'),'屏東縣商業會設定會館抵押','購置會館不是設定抵押','屏東縣商業同業公會理監事聯席，總額理事9監事5，理事12人出席監事3人出席，算幾票？','另問合作社社員大會可否書面代理',common.replace('4票','8票')])a.equal(r(q),null,q);
});
