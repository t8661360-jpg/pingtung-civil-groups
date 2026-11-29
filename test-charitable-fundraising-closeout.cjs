const assert=require('node:assert/strict'),a=require('./charitable-fundraising-closeout');
const q=["我們協會有公益勸募許可，現在期限到了，能把還在網路的捐款連結繼續放著嗎，還要多久內公開明細？","是已核准的勸募案，不是自己捐物，募款買輪椅方案做到一半還有結餘，想改幫另一區長輩；可先改嗎、誰同意、帳要怎麼留？","先更正，不是沒募到錢，是匯入專戶後活動網站公開日期到了，外面還有人匯進來；應不應先關入口、到期後款項怎麼查、收據要怎麼處理、先向哪個機關說明？","我們是屏東公益性社團法人，已經拿募款許可，兩週前活動結束，後來核對才發現捐款名冊有完整姓名、電話、地址，另有延遲到帳跟剩餘金額。公告什麼、哪些要遮、何時報備、能不能改給別案、最後怎麼和原許可單位說明？","募款許可昨天就結束，網頁還可以刷卡，該先停還是算被動？","公益勸募目前還在使用計畫期間，不是完竣有賸餘；我們只想變更受益地區，捐贈人可否反對？","慈善勸募已到期不確定哪種：「當期捐款、晚入帳／到期後才刷卡／只刊登徵信」，先給選項好嗎？","換一題：一般協會要詢問會員大會通知，開會是115年12月26日。","我們公益勸募已到期，有一筆是期限內刷卡，週末後才撥入專戶，算不算到期後才募得？","一開始沒申請公益勸募許可，已貼 QR 碼收捐款，現在怎麼辦？","勸募許可還在有效期間，勸募期間還有六天就到期，能延長收款嗎？","我們合作社想公開社員名冊的電話，可以嗎？",{"q":"慈善勸募已到期不確定哪種：「當期捐款、晚入帳／到期後才刷卡／只刊登徵信」，先給選項好嗎？","choose":["期限內已捐，後來才入帳"]},{"q":"慈善勸募已到期不確定哪種：「當期捐款、晚入帳／到期後才刷卡／只刊登徵信」，先給選項好嗎？","choose":["到期之後才刷卡或匯款"]},{"q":"慈善勸募已到期不確定哪種：「當期捐款、晚入帳／到期後才刷卡／只刊登徵信」，先給選項好嗎？","choose":["只登徵信，不再收款"]}];
const first=a(q[0]);assert.match(first.summary,/關閉還能收新捐款的入口/);assert.match(JSON.stringify(first),/期滿翌日起30日內.*使用計畫執行完竣後30日內/);
for(const idx of [1,5]){const x=a(q[idx]);assert.match(x.title,/做到一半/);assert.match(JSON.stringify(x),/同意後7日內.*至少1個月異議期.*返還.*重行申請/);}
assert.match(JSON.stringify(a(q[2],first.fundCloseoutContext)),/原期內確實完成捐贈.*晚入帳.*第22條返還/);
assert.match(JSON.stringify(a(q[3])),/可用簡稱.*不要公開電話、地址.*3個月內/);
assert.match(a(q[4]).title,/期滿/);
const opts=a(q[6]).choices;assert.equal(opts.length,3);
assert.match(a(opts[0].question).summary,/不一定就是捐贈日/);assert.match(a(opts[1].question).summary,/依法返還/);assert.match(a(opts[2].question).summary,/不是繼續募款的許可/);
assert.match(JSON.stringify(a(q[8])),/交易或授權時間/);
for (const z of [q[7],...q.slice(9,12),'我們協會準備解散，公益勸募賸餘與一般捐款能不能一起移交？'])assert.equal(a(z,true),null,z);
console.log('Permitted fundraising closeout: expired link, settlement vs new donations, separate reports, beneficiary change, and choices');
