const a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),w={};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'property-security-triage.js'),'utf8'),{window:w});
let p=null;
const ask=q=>{const r=w.verifiedOralPropertySequence(q,p);p=r?.propertySecurityContext;return r};
for(const q of [
'這不是商業同業公會，是一般協會，依登記確認為會的自有建物，會員六十位、到三十五位、二十四票贊成出售。法定成會與處分門檻各是多少？',
'我們就是一般社會團體，不是公會。這次要把會自己的房賣掉，六十會員來了三十五人，二十四個說同意。這次開會人夠不夠，票夠嗎？',
'三十五到場、二十四同意、全體六十；我們是普通協會，不是同業公會，會員大會在表決賣自己名下的房子。能成交前算一下已到最低開議和通過門檻嗎？']){
const r=ask(q);a.match(r.summary,/60人.*31人出席.*35人.*24票同意.*均達法定門檻/);a.ok(r.refs.some(x=>x.title.includes('人民團體法第27條')));a.ok(!r.refs.some(x=>x.title.includes('商業團體法')));}
const r=ask('更正，剛才其實是商業同業公會，不是普通協會，仍有六十會員代表、三十五出席、二十四票，出售不動產的成會門檻應是多少，現場人數夠不夠？');
a.match(r.summary,/60人.*40人出席.*35人.*未達成會門檻/);
a.ok(r.refs.some(x=>x.title.includes('商業團體法第29條')));
a.match(ask('換新題：一般協會短借別人場地開活動，不賣房，不設定他項權利，也不問財產移轉。是否要先看章程和預算的內部授權，能不能直接套出售條件？').summary,/短期借用.*不能套用/);
for(const q of ['一般協會只說應到60人，出售房屋獲24票，出席多少不確定，通過門檻是多少？','兩個不同團體甲是一般協會乙是商業同業公會，出席35人同意24票，各出售自有不動產的成會門檻？','普通合作社會員60人出席35人贊成24票，出售不動產有沒有過？','一般協會買賣理事長私人不動產，應到60人出席35人同意24票，能不能辦？']) a.equal(ask(q),null,q);
