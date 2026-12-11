const test=require('node:test'),assert=require('node:assert/strict'),{existingGrantDocument:f}=require('./record-access-triage.js');
test('an old approval letter, not an application for new funding',()=>{
 for(const q of [
 '我是一般民眾，不是協會會員。縣府職權內持有某協會的補助核定公文，我想依政府資訊公開法申請，機關受理後幾日要決定？',
 '我不是那個協會的人，縣府手上有當時核准補助的那張函，想跟縣府要來看，收件之後幾天要回？',
 '不是要申請新補助，是想向已經持有補助核定公文的縣府看既有公文。縣府受理後多久要決定？'
 ]){const a=f(q);assert.match(a.summary,/向持有/);assert.match(JSON.stringify(a.steps),/受理後15日.*最多再延15日/);}
});
test('the association copy does not become government-held after correcting the holder',()=>{
 const original=f('跟縣府拿早就存著的補助核准書，該找誰，何時回我？');
 const a=f('更正，縣府不確定有沒有那份，是協會自己說它有副本。還能向協會走同一種政府資訊申請嗎？',original.govRecordsContext);
 assert.match(a.summary,/不能用同一個政府資訊公開程序/);
});
test('mixed request still protects privacy and separates disclosable records',()=>{
 const a=f('一般民眾想向縣府申請已持有的補助核定公文，也想一次拿到沒有遮的全體會員私人住址與簽名。請分開回答，公文可以申請嗎、受理多久要決定、個資沒有遮也能直接交嗎？');
 assert.match(JSON.stringify(a.steps),/可分離.*簽名/);
});
test('negative controls: no existing document or independent pending case',()=>{
 for(const q of ['今年第一次申請縣府活動補助，收件多久回？','要看協會自己手上的會議紀錄，不是補助公文。','更正，縣府不確定有沒有那份，是協會自己說它有副本。還能向協會走同一種政府資訊申請嗎？'])assert.equal(f(q),null);
});
