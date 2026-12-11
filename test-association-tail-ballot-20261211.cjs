const test=require('node:test'), a=require('node:assert/strict'),{routeTail:r}=require('./election-ballot-sequence');
const d='一般協會改選五個理事，有人一口氣畫六個、有一張是只一個名字糊掉其他沒問題、最後一席兩個分數一樣且有一個沒來。這三件分開怎麼做，散會前的紙票怎麼留？';
const body=x=>JSON.stringify(x.steps);
test('ties and invalid ballot are separate',()=>{const x=r(d);a.match(body(x),/六位不同候選人.*整張無效/);a.match(body(x),/全體監票員/);a.match(body(x),/代抽/);a.match(body(x),/包封/);});
test('correct prior ballot without forgetting last-seat facts',()=>{const x=r('我更正，剛剛那張不是畫六個，是在同一個人名字寫兩遍且總共沒有超過五個，另外那張糊掉的認定表決剛好平手。兩張各怎麼算？最後一席沒到場的處理還是一樣嗎？',r(d).ballotSequenceContext);a.match(body(x),/只計一票/);a.match(body(x),/平手時該選舉票有效/);a.match(body(x),/代抽/);a.doesNotMatch(body(x),/整張無效/);});
test('no association inference or leakage',()=>{for(const q of ['合作社選理事，最後一席票數一樣，紙票呢？','換題：一般協會會員大會幾天前通知？','一般協會理事會無故缺席怎麼算？','最後一席票數一樣，誰抽籤？','一般協會改選，一張紙票模糊，正反意見同票怎麼算？']) a.equal(r(q,r(d).ballotSequenceContext),null,q);});
