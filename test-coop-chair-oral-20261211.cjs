const {test}=require('node:test'),a=require('node:assert/strict'),{oralChairProcedure:r}=require('./cooperative-chair-transition');
test('single absence does not trigger resignation or a manager appointment',()=>a.match(r('普通合作社理事長沒到，不是辭職，是理事會沒人主持，經理可以主持嗎？').summary,/理事互推.*經理不能/));
test('monitors act by majority after fifteen days and copy the competent authority',()=>{
 const x=r('我們合作社的監事共5位，3人有書面連署理由送到監事會主席並報縣府。15天到了他還沒開完。通知要不要副知？');
 a.match(x.summary,/至少3人.*3人達到.*監事共同署名召集/);
 a.match(JSON.stringify(x.steps),/雙掛號.*開會通知副知主管機關/);
});
test('assembly compares exact half with majority and excludes other entity types',()=>{
 const x=r('合作社理事會主席沒來、理事也推不出人。是正常社員大會，不是理事會。到場60人，30個同意某人主持可以嗎？31個呢？');
 a.match(x.summary,/至少要31人.*30人未達.*31人達到/);
 a.equal(r('信用合作社理事會主席沒來，社員大會理事也推不出人'),null);
 a.equal(r('普通合作社理事長送達書面辭職，理事會新主席怎麼選'),null);
});
