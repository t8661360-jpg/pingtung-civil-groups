const assert=require('node:assert/strict'),test=require('node:test'),f=require('./requested-extraordinary-meeting').exactBoardPetitionCounts;
test('ten directors with five effective signatures does not begin the clock',()=>{
 for(const q of [
'我是一般協會，理事總共10人，只有5名理事書面連署要求開臨時理事會，理事長收到後有15日內開完的義務嗎？',
'我們這個普通協會十個理事，剛好五個人寫信要臨時開會，主席收到了，是不是十五天內就得開？',
'不是六個，只有五個簽，總共十個理事，是一般協會的臨時理事會；15天這條到期可以請縣府指定人嗎？',
'一般協會就這10名理事，只有5名有效簽名。信已雙掛號送到，能立刻啟動15天嗎，原本開會七天通知還算嗎，怎麼補才夠？',
 ])assert.match(f(q)?.summary??'',/在任 10 人、5 位.*所需的 6 位.*不能啟動15日/);
});
test('separate six eligible supervisors and three or four signatures',()=>{
 const q='普通協會共有6名監事，只有3名書面連署要開臨時監事會，召集人收到後要在15天內開完嗎？';
 assert.match(f(q)?.summary??'',/在任 6 人、3 位.*所需的 4 位.*不能啟動15日/);
 const y='更正，普通協會六位監事裡四個已經書面連署要求開臨時監事會，召集人今天收了，那要多久才開完、原則多久前通知？';
 assert.match(f(y)?.summary??'',/在任 6 人、4 位.*召集人.*15日內須開完.*7日/);
 const z='更正有一位早上也簽了，是我們一般協會總共10名理事有6名有效書面簽名，理事長已收到，法定多久開完、多久前通知？';
 assert.match(f(z)?.summary??'',/在任 10 人、6 位.*理事長.*15日內須開完.*7日/);
});
test('does not borrow members, signers or other organization as denominator',()=>{
 for(const q of [
 '一般協會只有五名理事書面連署要臨時理事會，什麼時候開？',
 '一般協會十人是會員，五名理事書面簽名要開臨時理事會，多久？',
 '普通合作社總共六個理事，五個人連署要求臨時理事會，期限？',
 '一般協會員工十名五位簽名要開臨時員工會議，十五天內要開嗎？',
 '一般協會有10位理事，5位請書面代理出席例行理事會，可以嗎？',
 ])assert.equal(f(q),null,q);
});

test('signers by themselves never supply an in-office total',()=>{
 const f=require('./requested-extraordinary-meeting').explicitAssociationPetitionClock;
 const res=f('一般協會有5名理事書面連署要求臨時理事會，理事長已收到，15日內要開完嗎？');
 assert.doesNotMatch(res?.summary??'',/在任 5 人的過半數/);
 assert.doesNotMatch(res?.summary??'',/5 人達人數門檻/);
});
