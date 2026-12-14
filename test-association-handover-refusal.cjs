const assert=require('node:assert/strict');
const r=require('./association-handover-refusal.js');
const original='新任理事長不肯接，舊理事長的移交清冊要給誰';
const generic=r(original);
assert.deepEqual(generic.choices.map(o=>o.label),['一般協會或社會團體','其他團體']);
assert.match(r(generic.choices[0].question).summary,/就任後15日/);
assert.match(r(generic.choices[1].question).summary,/請補充團體/);
const ambiguous='我們協會新理事長上任後第十六天仍不收清冊。監交人可以自己代收嗎？是不是印鑑和立案證書都能請縣府重新發？舊網銀帳號可以繼續給人用嗎？';
const a=r(ambiguous);
assert.match(a.summary,/已可能屆期/);
assert.equal(a.choices.length,2);
const b=r(a.choices[0].question), c=r(a.choices[1].question);
const ex=(x,...p)=>{for(const i of p) assert.match(JSON.stringify(x),i);};
ex(b,/依您提供的就任時間/,/屆期仍未完成/,/註銷並重新發給/,/不能只憑這個身分替新任理事長簽收/,/不代辦金融印鑑/,/不要共用舊任個人帳號/,/30日內/);
ex(c,/任期中只換/,/不足6個月/,/一個月內補選/,/不能直接套用整屆改選逾期失效/);
assert.doesNotMatch(c.summary,/已逾15日/);
ex(r('一般協會整屆改選，理事長上任才5天不肯接清冊，監事可代簽嗎？舊圖記失效了嗎？'),/就任後第5日/,/尚不能只因拒收就認定已逾期/,/尚未屆期/);
ex(r('圖記能不能先用？協會整屆改選，已就任16天，新任理事長不接、舊任無法點交，能由常務監事代收嗎？'),/依您提供的就任時間/,/原備查圖記失其效力/);
ex(r('前一任把銀行權限和存摺扣住，協會要換銀行的聯絡資料，縣府能幫我們改嗎？'),/原開戶機構/,/不代辦金融印鑑/);
ex(r('協會剩半年才改選，理事長臨時辭職換人，交接和重新刻章跟整屆改選一樣嗎？'),/剛好6個月不等於不足/);
ex(r('一般合作社原來的理事會主席不交接，跟監事交清冊適用人民團體15日嗎？'),/不直接套用協會的15日/,/不是移交清冊的期限/);
ex(r('協會借會員的私人存摺收會費，前理事長不交接，新理事長是不是換一下印鑑就能用？'),/私人帳戶不能只換印鑑/,/不要繼續用該戶收會費/);
for(const q of [
 '我們協會只換了理事長，在農會原有存款，印鑑要重做嗎？',
 '協會開會員大會，哪一天之前寄通知？',
 '會員名冊交接可以把個人身分證另複印嗎？',
 '信合社想換經理人，舊任扣住權限要交給誰？'
])assert.equal(r(q),null,q);
console.log('PASS chair handover, actual Issue 100 phrasing, timing, authority, financial security and jurisdiction');

const official=r.instrumentHandover;
ex(official('一般協會已改選理事長，原任不交立案證書和圖記；新任選出後幾天內要完成交接？'),/先確認是整屆理監事改選還是任期中只換理事長/,/正式就任起15日內/,/整屆理監事改選/);
ex(official('不是問什麼時候開第一次理事會，是一般協會新理事長選出後，舊的要幾天內交印鑑跟資料？'),/正式就任起15日內/);
ex(official('一般協會整屆改選，新理事長還沒正式就任，原任不交團體圖記，能不能貼會員電話名冊求協助？'),/這15日還沒有開始/,/不把會員電話/);
assert.equal(official('普通合作社新主席，舊任不交印章，交接要多久？'),null);
assert.equal(official('協會剛選出理事長，第一次理事會要何時開？'),null);
assert.equal(official('一般協會新任理事長到銀行辦印鑑卡，舊任不交印鑑'),null);
ex(official('我們協會換會長了，舊會長把印章證書留著不交，新的人當選起多久要交完？'),/正式就任起15日內/,/不從當選日/);
const refuseVerb=official('一般協會整屆改選新理事長還沒就任，舊的人不給立案證書和圖記，十五天已經在算嗎？');
ex(refuseVerb,/正式就任起15日/,/還沒有開始/);
const unsureTerm=official('我不確定是整屆改選還是只換了一位，一般協會舊任扣住證書和圖記，新任當選日已過十七天但不知道是否就任。可以拿常務監事名義先補發嗎？');
assert.deepEqual(unsureTerm.choices.map(o=>o.label),['整屆理監事改選','任期中只換理事長']);
assert.match(unsureTerm.summary,/先確認是整屆理監事改選還是任期中/);
assert.doesNotMatch(unsureTerm.summary,/已逾期|圖記失效/);
ex(official(unsureTerm.choices[0].question),/正式就任起15日/);
ex(official(unsureTerm.choices[1].question),/任期中只換/);
const lawVersion=official('一般協會整屆改選，舊任不給立案證書和圖記，新任理事長還沒就任，舊的督導各級人民團體實施辦法說從選出就算，是嗎？');
ex(lawVersion,/112年12月1日廢止/,/正式就任起15日/);
ex(official('不是任期中換人，是一般協會整屆改選理監事，新任還沒就任，舊人不給團體圖記，十五天開始算了嗎？'),/這15日還沒有開始/);

const filingAfter=r.explicitTransfer('屏東社區發展協會這次整屆改選，移交清冊交接後還要送縣府嗎？');
ex(filingAfter,/沒有規定交接清冊一律送縣府/,/原立案承辦確認/,/閉會後30日/);
const agencyProxy=r.explicitTransfer('我們協會已經整屆改選，但新理事長不肯收移交清冊，可以請縣府幫忙代收嗎？');
ex(agencyProxy,/不能把清冊交縣府就視為完成交接/,/拒收本身不等於辭職或出缺/);
const former=r('我們協會是舊任理事長不交清冊，不是新任不收，能怎麼處理？');
ex(former,/書面通知前任點交/);
assert.doesNotMatch(JSON.stringify(former.steps),/新任理事長不肯接/);
ex(r.explicitTransfer('我們是合作社，不是一般協會，理事主席改選交接也是十五天嗎？'),/不是移交清冊的期限/);
assert.equal(r.explicitTransfer('我們是信用合作社，不是一般協會，理事主席改選交接也是十五天嗎？'),null);

for(const q of ['理事長交接要不要辦交接典禮','改選後的交接典禮要請縣長來嗎','我們協會換屆一定得辦交接儀式嗎？'])
 ex(r.explicitTransfer(q),/沒有要求辦交接典禮/,/沒有規定必須邀請縣長/,/15日內/);
ex(r.explicitTransfer('交接時前任說帳冊被颱風泡爛了，怎麼辦，要報警嗎'),/未規定單純水災一律要報警/,/原立案承辦確認/,/至少保存十年/,/不補造原始憑證/);
for(const q of ['合作社理事會主席交接典禮一定要辦？','協會交接典禮又要問補助核銷','協會交接時帳冊泡爛，可向保險公司理賠嗎？'])
 assert.equal(r.explicitTransfer(q),null,q);

for(const q of ['協會跟合作社的圖記可以共用嗎','協會的印章跟合作社的印章可以用同一個嗎'])
 ex(r.explicitTransfer(q),/正式圖記應分開用/,/第10條/,/第19條/);
ex(r.explicitTransfer('理事長可以用協會的車接送家人嗎'),/不能只憑理事長身分/,/不能因為是理事長/,/監事會查核/);
ex(r.explicitTransfer('協會沒有法人登記，理事長可以用協會名義借錢嗎，還不出來誰負責'),/不代表契約當然無效/,/不能一律認定/,/有權機關的決議/);
for(const q of ['不是要問合作社，只問協會的銀行印鑑可不可以共用','協會有辦法人登記，理事長可以代表借錢嗎','合作社理事長可用車接送家人嗎'])
 assert.equal(r.explicitTransfer(q),null,q);

ex(r.explicitTransfer('協會跟合作社可以用同一個地址嗎，負責人可以同一個人嗎'),/地址和兼任應各按/,/場所權源/,/競爭關係/,/各自符合章程/);
ex(r.explicitTransfer('退休公務員可以當協會理事長嗎，要報備嗎'),/不因曾任公務員/,/30日內/,/不是禁止所有退休公務員/);
for(const q of ['我還沒退休，公務員可以當協會理事長嗎？','退休公務員可否當信用合作社理事長？','不是合作社，只問協會可以用同一個地址嗎，負責人可以同一個人嗎'])
 assert.equal(r.explicitTransfer(q),null,q);
