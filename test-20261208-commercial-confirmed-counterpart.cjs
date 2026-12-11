const {test}=require('node:test');const a=require('node:assert/strict');
const {route}=require('./commercial-chamber-join.js');
const kind='商業團體｜確認業別的公司入會';
test('confirmed absence is not a search and found counterpart changes the answer',()=>{
 for(const q of ['另問，屏東新開的公司，查過確定沒有對口的商業同業公會，這家公司要加哪裡？','屏東這間公司已開業，已核對並確認縣內無相符的公會，該加入哪個？']){
  const r=route(q);a.equal(r.category,kind,q);a.match(r.summary,/直接加入屏東縣商業會/);a.match(r.summary,/已依法登記並在屏東實際開業/);
 }
 const r=route('屏東新開的公司，查過確定有對口的商業同業公會，這家公司要加哪裡？');a.equal(r.category,kind);a.match(r.summary,/實際開業後一個月內加入當地對口/);
});
test('no shortcut on missing facts, multiple actors or uncertain law',()=>{
 for(const q of ['屏東新開的公司，網路上查不到對口的商業同業公會，這家公司要加哪裡？','屏東新開公司，確定不是沒有對口的公會，要加哪裡？','屏東公司還沒開業，查過確定沒有對口的商業同業公會，要加哪裡？','屏東新開的公司確認無對口公會要加哪裡？另外公會本身要不要入縣商業會？','屏東新開的分公司，確認無對口的商業同業公會，要加哪裡？','屏東新開的公司，確定無對口的公會但其實有相符的公會，這家公司要加哪裡？'])
  a.notEqual(route(q)?.category,kind,q);
});
