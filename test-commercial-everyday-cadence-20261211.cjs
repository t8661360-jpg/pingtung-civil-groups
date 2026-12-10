const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./commercial-meeting-frequency.js');
const [A,B,C,D,D1,E]=["屏東縣商業同業公會理事會至少多久開一次？", "我們做同一行的公會，理事平常隔多久碰一次開會，不是問會員大會。", "屏東商業同業公會和縣商業會分開問：兩邊多久開一次理事會、監事會、會員代表大會？", "我們是縣商業同業公會，不是普通協會，和縣商業會同一天開理事會。兩邊理監事會各隔多久，理事臨時不能到可不可以找人代，監事可不可以代，會議分開還是能聯席？", "改一下：只問縣商業會，理事本人不能來，還是可以找人代嗎？", "換個事情，這次一般社會團體協會，不是商業同業公會，理事會跟監事會多久至少一次？"];
const say=r=>r.steps.map(x=>x.join(' ')).join(' ');
test('口語否定大會，仍答理事會三月',()=>{a.match(say(f(B)),/理事會至少每 3 個月/);a.doesNotMatch(say(f(B)),/每年至少一次/);});
test('兩團體四種定期會議與兩種大會逐一對應',()=>{const r=f(C);a.equal(r.steps.length,2);for(const g of r.steps)a.match(g[1],/理事會、監事會各至少每 3 個月.*每年至少一次/);});
test('混問保留分會、不得代；更正只答縣商業會代理',()=>{const r=f(D);a.match(say(r),/不能把一場聯席當成兩場/);a.match(say(r),/理事、監事都要本人出席/);a.match(f(D1,r.commercialMeetingFrequencyContext).summary,/縣商業會/);});
test('換一般協會以六個月為準，不保留公會；缺種類不猜',()=>{a.match(say(f(E,f(D).commercialMeetingFrequencyContext)),/6 個月/);a.equal(f('不像其他團體，我們理事會要多久開一次？'),null);a.equal(f(D+'要幾票才過？'),null);});

test('明說兩種團體皆未確認，並列不選邊',()=>{const r=f('我們這個團體是一般協會還是商業公會我不確定，理事會多久一次？');a.match(say(r),/6 個月/);a.match(say(r),/3 個月/);a.match(say(r),/只要再確認一項/);});
