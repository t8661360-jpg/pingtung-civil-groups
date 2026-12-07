const assert=require('node:assert/strict');
const test=require('node:test');
const {liveAssemblyMotion:ask}=require('./association-live-quorum-recount.js');
const corpus=[
 '一般協會會員大會100名應出席，清查動議已正式表決通過，主事者剛依法數清現場還在場的會員，只剩50名。是不是要停下來不能再投？',
 '一百個本來要出席，我們這是一般協會的大會喔。當場照程序有投票准了清點，重新把在場的人數完，剩五十。這樣要散還是能再議？',
 '還在場五十位不是私下看一看而已，是當場表決同意清查又依法清查完的數。一般協會會員大會全體100，預算能繼續投嗎？',
 '一般協會的會員大會本來應到100人，投票前有人提清點、動議有通過，正式清完是50個。主席想硬投預算，請問要不要當場散會、預算能不能今天投、正式紀錄何時要送？'
];
test('different positive spoken descriptions identify the same officially counted 50 at 100',()=>{
 for(const q of corpus)assert.match(ask(q).summary,/50 人.*未達 51 人.*宣布散會/);
 assert.match(JSON.stringify(ask(corpus[3]).steps),/實際閉會後30日內/);
});
test('51 is a controlled factual contrast; same-round correction keeps meeting and threshold',()=>{
 const x=ask(corpus[2]);
 const y=ask('更正剛才算錯了，依法清點的有效在場是51個，不是50；應到與議案一樣。一般預算同意26，還能投、通過沒有？',x.associationQuorumRecount);
 assert.match(y.summary,/有 51 人.*成會門檻/);
 assert.match(JSON.stringify(y.steps),/26 票達到這個票數門檻/);
 const z=ask('不是五十一個，會場依法清點的結果更正為只剩五十人，剛剛那個普通預算其實還沒表決。這樣是要散會嗎？紀錄還是要送嗎？',y.associationQuorumRecount);
 assert.match(z.summary,/50 人.*宣布散會/);
 assert.match(JSON.stringify(z.steps),/實際閉會後30日內/);
 assert.equal(ask('另外問一般合作社社員大會決算後怎麼報備？',z.associationQuorumRecount),null);
});
test('pending motion, pending official recount, private estimate and hypotheticals do not assert quorum',()=>{
 for(const q of [
  '一般協會會員大會應到100。有人說過清查動議但主席還沒有交付表決，有人私下估只剩50，請問要現在散會嗎？',
  '一般協會會員大會應到100，清查動議已通過但是還沒清點，私下看只剩50個，是否要散會？',
  '一般協會會員大會應到100名，清點動議有通過，依法已點完，但我不知道清點數，只記得議案只剩五個，現在要散會嗎？',
  '一般協會會員大會應到100人，想依法清點，當下好像只剩50人，現在得散會嗎？',
  '一般協會會員大會應到100人，假設依法清點只剩50人，現在確切的人數未知，這樣會怎樣？',
 ])assert.doesNotMatch(ask(q)?.title??'',/^依法清點不足|^依法清點達標/);
 const wait=ask('一般協會會員大會應到100人，清查動議有通過但還沒清點，私下看像50，現在能直接認定散會嗎？');
 assert.match(wait.summary,/已通過.*還沒正式清點.*不把私下估計當成正式清查結果/);
 assert.equal(wait.choices,undefined);
 const m=ask('我是一般協會會員大會，主席已主持並經現場投票通過清查，清查也辦完，但我只知道全體100人。有哪些數字真的還要確認才知道要不要散會？');
 assert.match(JSON.stringify(m.steps),/只確認沒有的數字.*不必重報已知的應到100人/);
});

{
 const {liveAssemblyMotion:motion}=require('./association-live-quorum-recount');
 const assert=require('node:assert/strict');
 const q='一般協會應到40，先有27人報到；會中清查動議已通過，點名只20。主席能不能繼續普通案、要記哪兩個時間的數字、會員大會紀錄什麼時候報？';
 const first=motion(q);
 assert.equal(first.associationQuorumRecount.current,20);
 assert.match(first.summary,/未達 21 人.*不能再表決/);
 const follow=motion('更正，重新點名是21人在場，不是20，40應到及動議通過都沒變。普通的同意不同意二選一表決，11人同意，能不能繼續、票有沒有過？',first.associationQuorumRecount);
 assert.match(follow.summary,/21 人.*達 21 人/);
 assert.match(follow.steps.flat().join(' '),/11 票達到這個票數門檻/);
 const invalid=motion(q.replace('清查動議已通過','清查動議尚未表決').replace('點名只20','私下點名只20'));
 assert.doesNotMatch(invalid?.summary||'',/依法清點後只有 20 人/);
}

{
 const {liveAssemblyMotion:motion}=require('./association-live-quorum-recount');
 const assert=require('node:assert/strict');
 const prior={liveAssembly:true,state:'confirmed',total:40,current:20};
 const a=motion('更正，我只是私下重新點名是21人在場，主席還沒有正式重數。原本的正式數字沒有改。可以說原案通過嗎？',prior);
 assert.doesNotMatch(a?.summary||'',/依法清點後有 21 人/);
}
