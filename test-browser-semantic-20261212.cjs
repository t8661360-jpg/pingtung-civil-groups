const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('fs');
const B=require('./browser-semantic.js');
const vocab=B.vocabFrom(fs.readFileSync(__dirname+'/models/bge-small-zh-v1.5/vocab.txt','utf8'));
test('tokenizer follows the model tokenizer: CJK one char each, punctuation split, [CLS]/[SEP]',()=>{
 const ids=B.tokenize('理事長可以連任嗎？',vocab);
 a.equal(ids[0],vocab.get('[CLS]'));a.equal(ids[ids.length-1],vocab.get('[SEP]'));
 a.deepEqual(ids.slice(1,-1),[...'理事長可以連任嗎？'].map(c=>vocab.get(c)));
 a.deepEqual(B.basicTokens('LINE群組OK嗎'),['LINE','群','組','OK','嗎']);
 a.ok(B.tokenize('會'.repeat(400),vocab).length<=128);
});
test('index file matches its question list (512-d int8 vectors + per-row scale)',()=>{
 const meta=JSON.parse(fs.readFileSync(__dirname+'/data/semantic-index.json','utf8'));
 const bin=fs.readFileSync(__dirname+'/data/semantic-index.bin');
 a.equal(meta.dim,512);a.equal(bin.length,meta.questions.length*(4+512));
 const bank=new Set(require('./data/keyword-questions.json').questions);
 const covered=meta.questions.filter(q=>bank.has(q)).length;
 a.ok(covered>=bank.size*0.9,'索引和題庫差太多，請重跑 scripts/build-semantic-index.mjs');
});
// 假的向量：同一個詞回傳同一個方向，不同詞互相垂直；用來測詞語把關的規則本身
const dirs=new Map();const fake=async t=>{if(!dirs.has(t)){const v=new Float32Array(512);v[dirs.size%512]=1;dirs.set(t,v);}return dirs.get(t);};
test('words the candidate never mentions block a direct answer',async()=>{
 a.ok(B.missingWords('監事可以帶律師去查帳嗎','監事可以查帳嗎').includes('律師'));
 a.equal((await B.wordCheck('監事可以帶律師去查帳嗎','監事可以查帳嗎',fake)).ok,false);
 a.equal((await B.wordCheck('會員大會可以不在會址開嗎','會員大會開會地點可以不在會址嗎',fake)).ok,true);
});
test('opposite actions and comparison questions are not matched to plain questions',async()=>{
 a.equal((await B.wordCheck('協會沒錢聘總幹事怎麼辦','協會要解聘總幹事怎麼辦',fake)).why,'polar');
 a.equal((await B.wordCheck('合作社跟協會解散後剩餘財產的處理一樣嗎','合作社和協會解散後剩餘財產怎麼處理',fake)).why,'compare');
 a.equal((await B.wordCheck('協會要換理事長怎麼辦','協會沒人要接理事長怎麼辦',fake)).why,'negation');
 a.notEqual((await B.wordCheck('理事長能不能去參選村長','協會的理事長可以出來選村長嗎',fake)).why,'negation'); // 「能不能」是問法，不算否定
});
test('when the closest compatible question fails the word check, do not fall back to a lower one',async()=>{
 const top=[{q:'協會沒人要接理事長怎麼辦',s:0.89},{q:'理事長換人怎麼辦理',s:0.88}];
 a.equal(await B.choose('協會要換理事長怎麼辦',top,fake,()=>true),null);
});
test('choose: needs the similarity threshold, skips multi-part and short questions and bank questions',async()=>{
 const top=[{q:'協會可以買房子當會所嗎',s:0.95}];
 a.equal((await B.choose('協會可以買房子當會所嗎',top,fake)),null);
 a.equal((await B.choose('協會想買房子，可以當會所嗎',top,fake)),null);
 a.equal((await B.choose('買房子',top,fake)),null);
 a.equal((await B.choose('協會可以買房子當會所的嗎',[{q:'協會可以買房子當會所嗎',s:B.MIN-0.01}],fake)),null);
 a.equal((await B.choose('協會可以買房子當會所的嗎',top,fake)).q,'協會可以買房子當會所嗎');
 a.equal((await B.choose('協會可以買房子當會所的嗎',top,fake,()=>false)),null);
});
