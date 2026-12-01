/* 第302輪（稅務）：報說錯字、所得稅幾月報、理事長幫協會報稅、比賽摸彩獎金扣繳、年終獎金規則不搶得獎獎金、義賣營業稅、租金扣繳不被租約模組搶答、報名費營業稅標題、協會名下房屋稅標題 */
const r=require('./round-fixes.js'); const assert=require('assert');
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const must=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(x&&(x.title+x.summary).includes(kw),'應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
const not=(qs,kw)=>{for(const q of qs){const x=ans(q);assert(!(x&&(x.title+x.summary).includes(kw)),'不應含「'+kw+'」：'+q+' => '+(x&&x.title))}};
assert(r.normalizeQuestion('協會要報說嗎').includes('報稅'));
assert(r.normalizeQuestion('協會要報税嗎').includes('報稅'));
assert(!r.normalizeQuestion('協會報說明書要附什麼').includes('報稅'));
must(['協會要報說嗎','協會要報税嗎','社團要報說馬'],'協會每年要辦所得稅結算申報');
/* 幾月報 */
must(['協會所得稅幾月報','協會所得稅什麼時候報','協會結算申報期限是幾號','社團所得稅何時要申報','協會的所得稅哪個月報'],'協會所得稅結算申報在每年5月1日到5月31日');
not(['協會所得稅逾期怎麼辦','協會扣繳憑單什麼時候報'],'協會所得稅結算申報在每年5月1日到5月31日');
/* 開頭直接回答 */
{const x=ans('協會忘記報稅怎麼辦');assert(/^請盡快向協會所在地的國稅局/.test(x.summary),x.summary.slice(0,30));}
{const x=ans('協會報稅期限是什麼時候');assert(/^協會常見的申報期限/.test(x.summary),x.summary.slice(0,30));}
{const x=ans('協會要報稅嗎');assert(/^要。/.test(x.summary));}
/* 理事長 */
must(['理事長要幫協會報稅嗎','理事長個人要負責協會的稅嗎','協會漏稅理事長要負責嗎','會長要替協會報稅嗎','協會的稅理事長自己要扛嗎','協會的稅誰負責報'],'協會的稅由協會本身申報');
not(['理事長的車馬費要扣稅嗎','理事長個人捐款可以抵稅嗎'],'協會的稅由協會本身申報');
/* 獎金扣繳 */
must(['協會比賽獎金要扣稅嗎','協會摸彩中獎要扣稅嗎','協會發獎金給得獎的人要扣稅嗎','我們辦比賽頒獎金要扣繳嗎','協會抽獎的獎品要不要扣稅','活動競賽獎金要繳稅嗎','協會發給得獎人的獎金要申報嗎扣稅嗎'],'按給付全額扣10%');
not(['協會年終獎金要扣稅嗎','員工獎金要扣稅嗎','統一發票中獎要扣稅嗎'],'按給付全額扣10%');
not(['協會發獎金給得獎的人要扣稅嗎','協會比賽獎金要扣稅嗎'],'年終獎金：聘僱的工作人員可以發');
/* 義賣 */
must(['協會義賣要繳稅嗎','協會義賣東西要繳所得稅嗎','協會辦義演收入要繳稅嗎'],'營業稅法第8條第1項第12款');
not(['協會賣東西要繳稅嗎'],'營業稅法第8條第1項第12款');
/* 房屋稅免徵要申報、扣繳憑單第二級罰鍰 */
must(['協會有房子要繳房屋稅嗎'],'開徵40日以前');
must(['扣繳憑單什麼時候要寄'],'4萬5,000元');
/* 租約模組不搶租金扣繳 */
const lease=require('./association-activity-lease.js');
const la=typeof lease==='function'?lease:lease.answer||lease.verifiedAssociationActivityLease||Object.values(lease).find(f=>typeof f==='function');
for(const q of ['協會付房租給房東要扣稅嗎','協會付租金給房東要扣繳嗎','協會租會址的房租要扣稅嗎'])assert.strictEqual(la(q),null,q);
assert(la('協會向房東承租活動場地，租約押金和扣繳要注意什麼'),'複合租約題仍由租約模組回答');
/* 報名費營業稅標題 */
const sp=require('./association-tax-registration-split.js');
const sf=sp.route||Object.values(sp).find(f=>typeof f==='function');
{const x=sf('協會辦活動收報名費要繳營業稅嗎');assert(x&&/營業稅/.test(x.title)&&!/扣繳統編/.test(x.title),x&&x.title);}
/* 協會名下房屋稅標題 */
const ht=require('./house-tax-referral.js');
{const x=ht.associationPropertyTax('協會名下的房子要繳房屋稅嗎');assert(x&&/原則要課/.test(x.title),x&&x.title);}
must(['協會稅要不要報','協會的稅要報嗎','社團稅要報嗎'],'協會每年要辦所得稅結算申報');
must(['協會稅什麼時候報','協會稅怎麼報啦'],'協會常見的申報期限');
assert.strictEqual(r.normalizeQuestion('營業稅要不要報'),'營業稅要不要報');
must(['協會義賣要繳稅嗎'],'協會義賣、義演的收入');
for(const q of ['協會付房租要扣二代健保補充保費嗎','協會付租金要扣補充保費嗎'])assert.strictEqual(la(q),null,q);
must(['會費可以改開成能抵稅的捐款收據嗎？','會費可以改開成捐款收據抵稅嗎','會員的會費可以開成捐款收據報稅嗎','會員繳的會費可以抵稅嗎'],'不要把會費改開成捐款收據');
must(['捐款給協會可以抵稅嗎'],'請洽國稅局');
not(['合作社把貨物或勞務供應給社員，收的錢都開捐款收據嗎？','合作社收社員的錢要開捐款收據嗎'],'協會可以接受捐款');
must(['協會可以接受捐款嗎'],'協會可以接受捐款');
console.log('r302 ok');
