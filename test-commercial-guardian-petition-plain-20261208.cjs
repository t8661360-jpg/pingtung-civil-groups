'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const r=require('./chair-candid-questions').commercialRepresentativeGuardianship;
test('未裁定的民眾口語不等同已宣告',()=>{
 for(const q of ['尚未宣告監護，只是家人已向法院聲請。這位商業同業公會公司會員代表現在會因聲請失去資格嗎？','我原本代表屏東的公司去商業同業公會，家人只是送法院申請監護，法院還沒判。公會可不可以現在就把我代表資格取消？']) a.match(r(q).summary,/不能只因這一點刪除代表資格/);
});
test('法院已宣告仍有效時只影響代表，不影響公司',()=>{
 const q='屏東商業同業公會會員公司未停止營業，但代表受法院監護宣告有效，公司可改派嗎、原代表可再投票嗎、公司會籍有沒有一起取消？';
 a.match(r(q).summary,/不能用該身分投票.*公司須另派合格代表.*不因這件事讓公司退會/);
});
test('跨類型或只說是公會，不硬判本法',()=>{
 for(const q of ['職業工會有人被聲請監護，法院沒判，可以代表投票嗎？','我們是行號，有人原本派去公會，法院裁定監護，不能投票嗎？','縣商業會直接會員的代表受法院監護宣告有效，可以表決嗎？'])a.equal(r(q),null);
});
