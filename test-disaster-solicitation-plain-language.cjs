const assert=require('node:assert/strict');
const {unregisteredPublicRelief:answer}=require('./association-filing-two-checks');
const list=[
 ['只有縣府立案，社區協會理事會同意募救災款，可以直接用平常收補助的戶頭收嗎？',/如果是對外募救災款/],
 ['社區發展協會領過縣府補助、只有立案，現在要在社群募救災款，可直接放收補助的帳號嗎？理事會已經同意。',/不要先以本會名義公開募款/],
 ['一般協會只有縣府立案，理事會同意在網路募救災款，想沿用收補助的帳戶，可以嗎？還要報備哪個機關？',/不能用理事會決議取代許可/],
 ['有立案協會想在網路募救災款，主管機關還沒同意，理事會決議、補助帳戶、發票能先用嗎？',/未獲許可前/]
];
for(const [q,r] of list)assert.match(JSON.stringify(answer(q)??{}),r,q);
for(const q of ['協會不公開募款，只是村民主動送物資，如何記帳？','只有立案的協會收到救災活動補助，請問用團體戶核銷嗎？','只有立案的社區協會想只收會員捐的救災物資，不對外，帳務如何辦？','我們協會已取得募款許可，可以使用原勸募專戶接收救災捐款嗎？'])assert.equal(answer(q),null,q);

assert.match(answer('只有縣府立案，想在網路替災民募捐、沿用補助戶，已經開理事會還要去哪裡申請？').title,/不要先以本會名義公開募款/);
