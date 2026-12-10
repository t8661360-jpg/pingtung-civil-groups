const {test}=require('node:test'),a=require('node:assert/strict'),{countyCommerceDues:f}=require('./local-commercial-guild-enrolment.js');
const [A,B,C,D,E,F] = ["縣商業會向團體會員收常年會費，公會自己常年會費40萬，按商業團體法能收幾到幾？", "我們這個同業公會一年的常年會費有四十萬，縣商業會來收團體會費，抓多少才合法？不是問我們向店家如何收。", "分兩種問：縣商業會的團體會員公會常年會費40萬，縣商業會能收多少；直接會員店家另繳8萬，但最低團體會員只繳6萬，8萬可嗎？", "分開回答：縣商業會對同業公會團體會員（本會常年會費40萬）19%夠嗎，對直接會員公司8萬但最低團體會員6萬行嗎，又或者我們同業公會自己向公司收的入會費是每年繳嗎、常年會費用同一個縣商業會的百分比嗎？", "更正：縣商業會向直接會員公司收6萬元，最低團體會員還是6萬，其餘不變。", "換一題：一般協會章程訂的常年會費是否也得繳十分之一給縣商業會？我們不是商業同業公會。"];
const content=r=>r.steps.flat().join(' ');
test('自有40萬口語及明問算四至八萬元',()=>{for(const q of [A,B]) a.match(content(f(q)),/40,000 元 至 80,000 元/);});
test('直會員金額不得高於6萬，團體比例另算',()=>{a.match(content(f(C)),/不能收 80,000 元/);const d=content(f(D));a.match(d,/76,000 元/);a.match(d,/不能收 80,000 元/);a.match(d,/入會費只在入會時繳一次/);});
test('更正只改公司額、一般協會拒絕套用',()=>{a.match(content(f(E,f(D).localGuildContext)),/60,000 元 未超過 60,000 元/);a.match(content(f(F)),/一般協會向自身會員收費/);});
test('沒有金額基礎不算，其他層級及不同問題不劫持',()=>{a.doesNotMatch(content(f(A.replace('40萬','多少還不知道'))),/40,000|80,000/);a.equal(f(A.replace('縣商業會','直轄市商業會')),null);});
