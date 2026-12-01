const a=require('node:assert/strict'),r=require('./house-tax-referral.js').associationPropertyTax;
const u=r('協會名下的房子要繳房屋稅嗎？');
a.match(u.summary,/通常要課/);a.equal(u.choices.length,2);
for(const c of u.choices){a(r(c.question,u.associationPropertyTaxContext));a.equal(r(c.question),null);}
a.match(r('協會名下的房子要繳房屋稅嗎？不是拿來當教會，是一樓租商家、樓上自己免費做社福。').summary,/出租營業部分不適用/);
a.match(r('不是社團法人，是屏東立案的公益協會。屋主把自己的房子借做據點，協會要不要繳房屋稅，可不可以拿協會立案證書就免？').summary,/所有權人負擔/);
const k=r('我們是非營利公益社團，有一間自有房子自己辦公，一間租商家，想問房屋稅能不能兩間都免、地價稅也會跟著免嗎？');a.match(k.summary,/不會跟著免/);
a.match(r('不是協會自己擁有，是理事長私人所有的房子免費借給協會辦公；其中一部分還住家，不知道現在誰負擔、公益社團有沒有減免、要去哪查、是否會因為立案自動改。',k.associationPropertyTaxContext).summary,/所有權人負擔/);
for(const s of ['這間寺廟房屋稅怎麼免','協會房子淹水想申請房屋稅減免','合作社自有辦公房要繳房屋稅嗎','換一題：協會房子賣掉的房地合一稅'])a.equal(r(s,k.associationPropertyTaxContext),null);
