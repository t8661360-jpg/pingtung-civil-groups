const a=require('node:assert/strict'),{verifiedDonationSequence:r}=require('./in-kind-donation-distinction.js');
const proxy=require('./association-proxy-arrival.js');
const q='協會把民眾主動送來的物資全部免費轉贈，年度所得稅一定要列收入嗎？需要公益勸募許可嗎？';
const first=r(q);
a.match(first.summary,/不用為這筆/);
a.match(r('我們不是合作社，是一般協會，居民自己拿衣物來，免費發給急難家庭，這一批要列收入還是要申請許可？').summary,/不用為這筆/);
a.match(JSON.stringify(first.steps),/第11條第4項/);
a.match(JSON.stringify(r('我們是依法立案但沒辦社團法人登記的協會。鄰居自己送尿布、我們沒發文募集，直接送給急難家庭，能不算收入嗎？要開什麼憑證？').steps),/不當然是法定勸募團體/);
const sold=r('更正，是公益性社團法人；我們先在公開社群貼文請大家寄罐頭，收到後大部分免費轉贈，另外少量賣給一般民眾，勸募可以直接當作民眾主動捐嗎？賣掉的可不可以一樣不列收入？');
a.match(sold.summary,/公開呼籲/);a.match(sold.summary,/賣掉的部分/);
a.match(r('不是要做公開徵信，我只想確認救助家庭身分和轉贈數量有無證明，能不能把整本名冊放上網站讓捐贈者自己查？').summary,/不要把受助家庭的整本名冊/);
const x=r('我們協會收到一批物資要免費轉贈，所得稅怎麼列，還要先申請公益勸募許可嗎？');
a.equal(x.choices.length,3);
for(const c of x.choices){a(r(c.question,x.inKindDonationSequence));a.equal(r(c.question),null);}
a.match(r(x.choices[2].question,x.inKindDonationSequence).steps[0][1],/只向本會會員/);
for(const t of ['合作社募物轉贈公益勸募許可怎麼申請','協會收到可疑捐款簡訊','新題：協會理事長可否連任？','協會把過期罐頭送出去有食安問題嗎？']) a.equal(r(t,first.inKindDonationSequence),null);
a.match(proxy('換一題：協會改選理事，朋友替我投票後我才趕到，已投進去，能不能再投？').summary,/不能讓委託人/);
