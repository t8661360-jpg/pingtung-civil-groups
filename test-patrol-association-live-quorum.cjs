const a=require('node:assert/strict'),r=require('./association-live-quorum-recount.js');
const cases=[
 ['普通協會應到39人，有20個有效簽到，兩個人走了。會員要求現場清點，不是要修改簽到表；主席能不能只看開會時的簽到就繼續改章？',/清查會剩18人/],
 ['一般協會會員大會26人應到，親到13人再有一份合格代理，15分鐘後代理人離開才處理改章。如果會員提議查現在到底剩幾人，誰決定查、查完兩個門檻怎麼算？',/清查會剩12人/],
 ['我說的是一般協會的監事會，不是會員大會。3位監事一位離開、只剩2個自己在，有一位想讓朋友代投，還能表決嗎？',/至少須2人同意/],
 ['一般協會會員大會40人應到，23人簽到，有人離席，清查動議表決通過，清點後剩21人。現在要改章，至少幾票同意？',/至少須14票/],
 ['普通協會會員大會40人應到，清查結果只剩20人，已經有人離席，這樣還能開始投章程嗎？',/不足即不再表決/]];
for(const [q,p] of cases)a.match(JSON.stringify(r(q)),p,q);
const y=r(cases[0][0]);a.equal(y.choices.length,3);
for(const c of y.choices){a(r(c.question,y.associationQuorumRecount));a.equal(r(c.question),null);}
for(const w of ['一般協會理事會討論提款後有人走了','合作社社員大會20人應到，有人退席，要求點名','換一題：理事長生日可以核銷嗎？'])a.equal(r(w,y.associationQuorumRecount),null);
