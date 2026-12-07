const test=require('node:test'), assert=require('node:assert/strict');
const f=require('./stalled-board-meeting').confirmedFailures;
test('missed convening: Taiwanese paraphrases, negation, and two vs three',()=>{
 const cases=[
  '一般社會團體理事長無正當理由超過二個會次不召開定期理事會，依法應由誰解除什麼職務？',
  '普通協會，理事長連三場該開的理事會都沒發通知，也講不出理由。誰能把他理事長換掉，是不是連理事也沒了？',
  '不是每次有召集但流會喔。是一般協會理事長三次應開的理事會沒通知，沒有正當理由，應由誰處理他的理事長職務？',
  '一般協會理事長無故漏開三個應召開的理事會，主管機關可以解除他的職務嗎、是解除理事長還是連理事一起解、章程沒訂更密的話理事會至少多久開一次？'
 ];
 for (const q of cases) assert.match(f(q)?.summary??'',/由主管機關解除理事長職務並另行改選。.*不當然失去理事席次/);
 const r=f(cases[3]);assert.match(r.summary,/六個月/);
 assert.match(f('更正，不是三個，是剛好兩個會次沒有召開；其他條件都沒變。可以因為兩次就解除理事長嗎？',r.stalledBoardContext)?.summary??'',/剛好兩個會次還不符合/);
 const two='我們一般協會喔，理事長沒理由，該開的理事會漏開剛好兩次。這樣縣府就可以把他理事長解掉了嗎？理事會最少隔多久就得開？';
 const a=f(two);assert.match(a?.summary??'',/兩個會次還不符合.*六個月/);
 const b=f('同一個普通協會，剛說錯，不是沒開，是三次都有照規定發通知，但每次人不夠流會。可以拿沒召集會議的規定拔掉理事長嗎？縣府能指定誰召開？我們得先留下哪些資料？',a.stalledBoardContext);
 assert.match(b?.summary??'',/不能只憑流會解除理事長.*得指定一名理事/);
 assert.match(JSON.stringify(b.steps),/簽到或有效出席人數/);
 assert.equal(f('換一題：屏東商業同業公會理事會和監事會各多久開一次？',b.stalledBoardContext),null);
 assert.equal(f('更正，理事過半書面連署的臨時理事會，收件十五日沒開完；如何指定？',b.stalledBoardContext),null);
});
