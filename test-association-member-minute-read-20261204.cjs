const {test}=require('node:test'),a=require('node:assert/strict'),{plainMinuteRequest:r}=require('./association-record-disclosure');
test('會員口語查閱既存理監事會紀錄，不誤分為會員大會旁聽',()=>{
 const b=r('我們這次是一般協會理事會，不是會員大會，身為會員可以先請協會讓我看決議嗎？');
 a.match(b?.summary,/現任會員可向協會約查依法留存的理事會紀錄/);
 const m=r('我一般協會還在籍，監事會不是會員大會，我想翻一下那次會議紀錄能找協會嗎？');
 a.match(m?.summary,/可向協會約查依法留存的監事會紀錄/);
 a.equal(r('更正，我已退會，只想看自己的會費資料，其他會員的紀錄不用',b.associationDisclosureRecordContext),null);
 for(const q of ['商業同業公會會員想看理事會紀錄能找公會嗎？','一般協會我是會員能看理事會決議、可否事後補簽選票嗎？'])a.equal(r(q),null,q);
});
