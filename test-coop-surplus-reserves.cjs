const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./coop-surplus-reserves');
const core='一般合作社已彌補歷年短絀並付完股息後淨剩100萬，';
test('同義口語與混問要直接代算、按交易額及公益用途',()=>{for(const q of [core+'公積跟公益至少提幾萬？社員想按股分，公益金能不能當一般營運用？','我們一般合作社補完以前的坑、股息也給了，手上還有一百萬，留給社裡跟拿去做公益，那兩筆最少要留幾萬？']){const x=route(q);a.match(x.summary,/100,000 元.*50,000 元/);a.match(JSON.stringify(x.steps),/交易額/);}});
test('更正淨額，超過兩倍才例外，剛好兩倍不算',()=>{const x=route('不是毛額，是'+core+'公積金沒超過股本兩倍，公積提9萬元可嗎？');a.match(x.summary,/90,000 元不足/);const y=route(core+'公積金已超過股金總額兩倍，公積提9萬元、公益提5萬元還要提10%嗎？');a.match(y.summary,/可由合作社依法自定.*50,000 元/);a.doesNotMatch(route(core+'公積金剛好兩倍，至少提多少？').summary,/依法自定/);});
test('資本專用條款、缺基數與路由反例',()=>{a.match(route('再問另一間信用合作社，盈餘的法定公積也是直接提百分之十嗎？').summary,/40%/);a.match(route('一般合作社結餘剩100萬，公積及公益最少留多少？').summary,/須確認/);a.equal(route('一般合作社公積金可不可以買設備？'),null);a.equal(route('一般協會常年會費入帳'),null);});
test('信合社問是否套一般規則不是雙主語分配案',()=>{a.match(route('信用合作社的法定盈餘公積為40%還是一般合作社規則？').summary,/40%/);a.equal(route('普通合作社盈餘公積會提多少，信用合作社法定盈餘公積又是多少？'),null);});

test('未定一般或信合不可擅判，提供保留金額的選項',()=>{const x=route('合作社補完虧損後還有100萬，要留幾成公積和公益？我不知道它是不是信用合作社，也不知道股息付了沒。');a.equal(x.choices.length,2);a.match(x.summary,/1,000,000/);a.match(route(x.choices[0].question).summary,/須確認/);a.match(route(x.choices[1].question).summary,/40%/);});
test('公積比例與個人認購無關，先提醒勿貼資料',()=>{const q='我想貼社員存摺跟完整身分證來確認公積金用途；我是一般合作社，公積已經是股金的75%，社員大會可以把超額全部發給社員嗎？';a.match(route(q).summary,/不能.*不要貼/);a.equal(require('./coop-share-amount').route(q),null);});
test('類型更正與草案不生效',()=>{a.match(route('更正：不是信用合作社，是一般合作社，已付息而且淨剩100萬；公積沒超過股金兩倍。可以直接算兩筆嗎？').summary,/100,000.*50,000.*短絀為前提/);a.match(route('如果新草案說以後公益金可直接填補一般營運，目前還沒公布，我們一般合作社可先從公益金撥去當水電費嗎？').summary,/不能/);});
