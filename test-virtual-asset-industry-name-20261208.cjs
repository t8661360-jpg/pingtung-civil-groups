const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./virtual-asset-registration.js'),name=route.industryName;
test('formal / Taiwan oral / denial variants give the official name',()=>{
 for(const q of ['115年11月13日公告的商業團體業別調整中，虛擬通貨商業現在改稱什麼？','以前叫虛擬通貨商業的那個公會業別，現在官方換成啥名？','不是問要怎麼申請洗錢防制登記，我只問11月那份令改掉的公會業別叫什麼。原來是虛擬通貨商業。']){
  const r=name(q);a.match(r.summary,/虛擬通貨商業.*虛擬資產服務商業/);a.match(r.refs[0].source,/gazette.nat.gov.tw/);
 }
});
test('answers a multiple-intent question and follow-up, does not conflate notice and license',()=>{
 const r=name('以前的虛擬通貨商業現在公會業別全名叫啥？另外十二月三日公會轉發是不是另一個生效日，改名算不算已經拿到業務許可？');
 a.match(JSON.stringify(r),/11月13日/);a.match(JSON.stringify(r),/不會另外產生/);a.match(JSON.stringify(r),/未完成不得經營/);
 const follow=name('所以12月3日那個轉發是另一個生效日嗎？',r.virtualAssetRegistrationContext);
 a.match(JSON.stringify(follow),/不會另外產生/);
 a.equal(name('換題，12月3日通知是什麼時候生效？',r.virtualAssetRegistrationContext),null);
});
test('does not infer VASP from a name or steal ordinary registration or unrelated questions',()=>{
 const r=name('我不是問公會業別換名字，我是問光改了公司名稱，是不是就取得經營虛擬資產服務的許可？');
 a.match(r.summary,/^不會/);a.doesNotMatch(r.summary,/團體業別名稱/);
 const q='屏東公司替客戶保管虛擬資產，要洗錢防制登記嗎？';
 a.equal(name(q),null);a.ok(route(q));
 a.equal(name('一般協會章程改名，需要重新登記嗎？'),null);
});
