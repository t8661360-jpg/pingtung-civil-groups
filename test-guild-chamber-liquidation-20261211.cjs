const assert=require('node:assert/strict')
const test=require('node:test')
const route=require('./guild-liquidation-residue.js')
test('colloquial statutory membership shortage still means liquidation',()=>{
 const a=route('縣內這個商業同業公會是會員湊不滿法律要求才收掉，清完還有錢，是給會員分還是交縣商業會？')
 assert.match(a.summary,/會員不足法定數額.*歸它所加入/)
})
test('chamber stopping its project is not simultaneous dissolution',()=>{
 const a=route('同一個縣裡的商業同業公會會員不夠而依法解散；縣商業會不是解散、是想停止自己辦的一項事業。公會剩餘財產往哪走？商業會那項事業誰決定停，停了誰承擔合約義務？')
 assert.match(a.title,/分開/)
 assert.match(a.steps[0][1],/不能選派時.*向管轄的地方法院/)
 assert.match(a.steps[1][1],/代表大會決議.*不是理事會.*由該商業會承擔/)
})
test('same attendance changes conclusion when 26 votes become 27; do not guess missing votes',()=>{
 const q='縣商業會還在，縣內的商業同業公會因會員不足法定數額而解散。全體60位代表到40位有26人同意選清算人，夠不夠？選不了找誰、誰可以去聲請、賸餘給誰？縣商業會則只要停止一個自辦事業，理事會說停就可以嗎，停後義務誰扛？'
 assert.match(route(q).steps[0][1],/至少40位出席.*至少27票同意.*26票未達/)
 assert.match(route(q.replace('26人','27人')).steps[0][1],/27票達本項人數門檻/)
 assert.match(route(q.replace('全體60位代表到40位有26人同意選清算人','選派清算人')).steps[0][1],/請提供公會的全體代表數、出席數與同意數/)
 assert.equal(route('一般協會不是商業同業公會，大會不能開清算人誰當？'),null)
})
