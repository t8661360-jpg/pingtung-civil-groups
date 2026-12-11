const test=require('node:test'),a=require('node:assert/strict'),{statedCoopBoard:r}=require('./meeting-separate-quorum');
test('合作社理監事會分開扣除包含在場內的列席者',()=>{
 const x=r('普通合作社，理事會，理事共有6位，出席4人，其中1位是列席的會務人員，不是理事，這樣開得成嗎？');
 a.match(x.summary,/實際 3 人，不能成會/);
 const y=r('普通合作社理事會理事共有六位，出席4人，另外1位會務人員列席，3票贊成，成會嗎？');
 a.match(y.summary,/實際 4 人.*3 票達同意門檻/);
 a.match(r('普通合作社監事會，監事共有五位，出席3人，其中1位是列席，成會嗎？').summary,/實際 2 人，不能成會/);
 a.match(r('更正，實際出席4人，其中1位只是來列席的，不是理事，成會嗎？',y.meetingSeparateQuorumContext).summary,/實際 3 人，不能成會/);
});
test('無法分辨誰有資格只問實到成員，不能借用上一場',()=>{
 const x=r('普通合作社理事會理事共有六位，出席4人，但不清楚有沒有包含列席，成會嗎？');
 a.match(x.summary,/至少 4 位.*請只補.*不含列席/);
 a.equal(r('換一題，一般協會理事會共有9位、5位到場，成會嗎？',x.meetingSeparateQuorumContext),null);
 a.equal(r('普通合作社理事會和監事會有兩場，出席四人，成會嗎？'),null);
});
