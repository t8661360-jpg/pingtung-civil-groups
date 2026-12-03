const test=require('node:test'),a=require('node:assert/strict'),{dualFiling:r}=require('./association-records-and-term');
const q='我們一般協會，四月底的會員大會散會了，後來理事到五月八日才互推新的理事長；大會紀錄跟理事長名冊函送，是以五月八日一起算還是分兩次、各由誰收？';
const f='更正，我們已向法院登記為社團法人，不是只有縣府立案。四月底散會、五月八日才選任新負責人，原先法院也登記了理事長，能等到公文回來再換銀行印鑑嗎，先後怎麼排？';
test('一般會務已有實際閉會及異動時間，不倒算開會日',()=>{
 const x=r(q);a.match(x?.summary,/閉會後30日內備查.*異動日起30日內核備/);
 a.doesNotMatch(x.summary,/開會15日/);
 a.match(r("一般協會上週大會已結束，昨天理事選新理事長，名冊逾期的日子會跟大會紀錄一樣嗎？章程完全沒變。")?.summary,/異動日起30日內/);
});
test('追問法院與銀行，仍保留雙時點，不誤攔其他業務',()=>{
 const prior=r(q).associationDisclosureRecordContext,y=r(f,prior);
 a.ok(y.associationDisclosureRecordContext.legal);a.match(y.steps.flat().join(' '),/原登記法院.*往來銀行/);
 for(const t of ['商業同業公會會員大會散會，選出新理事長，紀錄與名冊報縣府何時算？','我已是協會會員，想看會址的會員大會紀錄，不必等回函？','換個問題，協會要改登記會址，理事長名冊也有地址，怎麼報？','我們一般協會想問理事長領章與銀行開戶，是否要等法院？'])a.equal(r(t,prior),null,t);
});
