const test=require('node:test'),a=require('node:assert/strict');
const {corporateRemedy:f}=require('./meeting-objection-path');
const corrected='更正，不是理事會，是法院登記協會的會員大會。會議通知沒有提到那件事，我當場有說程序不對。現在要推翻表決是不是找法院，從哪天算？';
const primary='協會是法院登記的，通知沒有列要表決那件事，我在會員大會當場有反對。要走法院還是找縣府，收到會議紀錄才起算嗎，我應該留哪幾種證明？';
test('known court registration, notices and spoken correction go to civil procedure',()=>{
 for(const q of [primary,corrected,'咱們這個協會有去法院登記啦，開大會前通知沒說要表決那件事，我在現場就喊不同意。現在要翻案要去找誰，紀錄收到才開始算嗎？']){
  const r=f(q);a.match(r.summary,/決議日起三個月，不從取得會議紀錄起算/);a.match(r.summary,/向縣府反映不能代替/);a.match(JSON.stringify(r.steps),/原通知及收受證明/);
 }
});
test('explicit onsite objection correction and resolution content are separate',()=>{
 const before=f(corrected);
 const r=f('更正，我在現場其實沒有開口反對，是散會以後才講。其他都不變，這樣有影響嗎？',before.meetingObjectionContext);
 a.match(r.summary,/不能依民法第56條第1項請求撤銷/);a.match(r.summary,/內容本身是否違法無效/);
 a.match(f('我們是法院登記的社團法人，會員大會沒有按章程通知議案，我有出席但當場沒表示異議，回家後才反對。可否就召集程序請法院撤銷？').summary,/不能依民法第56條第1項/);
});
test('amendment counts and procedure stay separate; new type clears context',()=>{
 const r=f('法院登記協會現在全體仍是100人，會員大會有60個有效出席，改章程投44票。通知又完全沒列這一案，我在會議時確實有反對程序。章程票有沒有過、要幾票、法院與縣府各能做什麼、最晚多久？');
 a.match(JSON.stringify(r.steps),/60名出席至少要45票/);a.match(JSON.stringify(r.steps),/44票，未達/);
 for(const q of ['另外問普通合作社，社員大會通知沒列該案，我在場但未提出異議，可以撤銷嗎？','更正，我們不是協會，是合作社，我當場沒反對。','換題，協會在法院登記證書拿到了，什麼時候交縣府？','協會還沒去法院登記，會員大會通知沒寫議案、怎麼撤銷？']){
  a.equal(f(q,r.meetingObjectionContext),null,q);
 }
});
