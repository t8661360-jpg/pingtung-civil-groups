const a=require('node:assert/strict');
const {route}=require('./association-charter-counted-consent');
const cases=['我們社團法人已經法院登記，會員107人有56人到，修章只拿41票，夠不夠？群組事後回覆能補嗎？','我們協會已向法院登記法人，會員106人有54個來，修章同意40票，能不能算過、能不能加兩個沒到場的群組留言、要去哪邊送？'];
const flat=r=>[r.summary,...r.steps].flat().join(' ');
let i=0;
for(const q of cases){
 const r=route(q), numbers=i++?[106,54,40,41]:[107,56,41,42];
 a.deepEqual([r.charterConsentContext.total,r.charterConsentContext.attended,r.charterConsentContext.yes],numbers.slice(0,3));
 a.match(flat(r),new RegExp('至少 '+numbers[3]+' 票同意.*'+numbers[2]+' 票，未達'));
 a.match(flat(r),/缺席者的事後留言不能補進本次票數/);
 const same=route('不是法院登記，而是只向縣府立案，剛才修章'+numbers[2]+'票還算不夠嗎、會議紀錄幾日內送？',r.charterConsentContext);
 a.equal(same.charterConsentContext.status,'filed');
 a.match(flat(same),new RegExp('全體 '+numbers[0]+' 人.*至少 '+Math.ceil(numbers[1]*2/3)+' 票同意.*達同意票門檻'));
 a.match(flat(same),/閉會後30日/);
 a.equal(route('換一題，普通合作社的社員大會可以改章嗎？',r.charterConsentContext),null);
 const unwritten=route('補充，這一場不算，我想問全體獨立書面同意，若只有60份夠嗎？',r.charterConsentContext);
 a.equal(unwritten.charterConsentContext.attended,null);
 a.equal(unwritten.charterConsentContext.yes,null);
}
const unclear=route('我們不知道有沒有向法院做過法人登記，會員107人、56出席38票贊成，修章能算過嗎？');
a.equal(unclear.choices.length,3);
const picked=route(unclear.choices[0].question,unclear.charterConsentContext);
a.match(flat(picked),/全體 107 人.*實到 56 人.*38 票/);
