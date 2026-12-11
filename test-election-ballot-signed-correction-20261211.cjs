const assert=require('node:assert/strict')
const test=require('node:test')
const {route}=require('./election-ballot-sequence.js')
const partial='一般協會開票，不是整張抹掉，只有一格字糊，其他票意清楚。主席跟監票員怎麼判這一格、表決正反同數怎麼辦？若最後一席候選人同票，是不是也照剛才的正反同票辦？'
test('correction to signature rejects whole ballot rather than using stale partial validity',()=>{
 const a=route(partial)
 assert.match(a.steps.flat().join(' '),/正反同票.*有效/)
 const b=route('更正不是只有一格模糊，而是投票人在這張紙票上簽自己的名字，其餘你看到的事實不變，還能只算那格無效嗎？',a.ballotSequenceContext)
 assert.match(b.summary,/整張無效/)
 assert.match(b.steps.flat().join(' '),/第11款/)
 assert.match(route('一般協會開票，紙票上有投票人的簽名，還算有效嗎？').summary,/整張無效/)
})
test('missing signature does not become whole-ballot invalidity',()=>{
 const q='一般協會開票，投票人沒有在這張紙票上簽自己的名字，只有一格模糊，其餘票意清楚，整張無效嗎？'
 const b=route(q)
 assert.doesNotMatch(b.title,/簽名，整張無效/)
 assert.match(b.steps.flat().join(' '),/若只影響一格/)
 assert.equal(route('普通合作社開票，選票上有投票人的簽名，整張無效嗎？'),null)
})
test('two identical names are a ballot issue, not a same-name association',()=>{
 const a=route('不是工會，是一般協會改選。票上兩個同姓名的候選人，投票人只在名字下面註明區別，是否因此無效？兩個人最後得票一樣且其中一人當場不在，誰代抽籤；另一人想放棄當選，什麼時候要書面？')
 const s=a.steps.flat().join(' ')
 assert.match(s,/註.*無效/)
 assert.match(s,/主席或主持人代抽/)
 assert.match(s,/就任前書面放棄/)
})
