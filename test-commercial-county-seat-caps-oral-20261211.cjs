const assert=require('node:assert/strict')
const test=require('node:test')
const {route}=require('./commercial-county-board-seat-caps.js')
test('colloquial positions, not a formation question',()=>{
 const a=route('我們縣商業會五十個代表，理事要二十七個、監事九個，這樣有超標嗎？')
 assert.match(a.summary,/理事最多25席.*擬設理事27席，超過上限.*監事最多也只有8席/)
})
test('both groups get explicitly shared slate without swapping offices, and each company sends one',()=>{
 const a=route('縣商業會五十個代表、縣內的商業同業公會也是五十個代表，兩邊都想搞二十七席理事九席監事，哪邊可以？縣商業會裡兩家無同業公會直接入會的公司能各派兩人嗎？')
 assert.match(a.steps[0][1],/理事最多25席.*擬設理事27席.*監事最多也只有8席.*每家只能派一位/)
 assert.match(a.steps[1][1],/理事最多21席.*擬設理事27席.*監事最多也只有7席/)
 assert.doesNotMatch(a.summary,/擬設理事9席/)
})
test('control and missing denominator',()=>{
 assert.equal(route('一般協會，不是縣商業會，五十個會員，理事要二十七個、監事九個可以嗎？'),null)
 assert.match(route('縣商業會想設24席理事8席監事，代表總數還沒確認，這樣可以嗎？').summary,/請補這個團體的全體有效會員代表總人數/)
})
