const assert=require('node:assert/strict')
const test=require('node:test')
const {route}=require('./commercial-closure-oral.js')
test('twelve months and unidentified industry guild are not general-association tax',()=>{
 const a=route('我們業界公會裡一間會員店暫停登記滿12個月還沒重新營業，會員資料能行政人員直接刪掉嗎？要開哪個會、要報哪裡？')
 assert.match(a.summary,/若是商業同業公會.*理事會通過.*發證機關/)
 assert.match(a.steps.flat().join(' '),/確認是商業同業公會/)
})
test('isolated resumption correction keeps scope and does not invent a new member',()=>{
 const a=route('不是公司永久停業，是商業同業公會的一家會員暫停營業剛滿一年、公會查明仍沒復業。還要大會通過嗎？還是理事會通過，註銷後再送哪裡？')
 const b=route('更正，當時已在停滿一年前辦好復業，其他都沒變。還能用停業滿一年這條註銷嗎？',a.commercialClosureOralContext)
 assert.match(b.summary,/不能依第65條註銷/)
 assert.equal(route('換題，普通協會不是商業同業公會，停業會籍怎麼辦？',a.commercialClosureOralContext),null)
})
test('owed dues and no resumption belong to different companies',()=>{
 const a=route('商業同業公會有兩家公司：甲正式暫停營業滿一年未復業，乙沒有停業、只是欠會費滿九個月且已被警告仍不繳。兩家是都註銷會籍嗎？甲批准和報送誰，乙是停權還是註銷？')
 assert.match(a.steps[0][1],/查明.*理事會通過.*發證機關/)
 assert.match(a.steps[1][1],/警告仍未履行才停權/)
})
