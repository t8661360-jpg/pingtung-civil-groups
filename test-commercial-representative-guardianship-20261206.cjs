const a=require('node:assert/strict'),{commercialRepresentativeGuardianship:r}=require('./chair-candid-questions');
const active='屏東縣商業同業公會的會員公司，派一位已成年的現任經理當代表，但他受法院監護宣告，目前還沒撤銷。能代表公司投票嗎？';
const x=r(active);a.match(x.summary,/不能.*不能用該身分投票.*不因這件事讓公司退會/);a.match(x.steps[1][1],/理事會註銷代表資格.*另派.*備查.*候補/);
a.match(r('屏東商業同業公會，公司派來開會那位現在還在監護宣告中。人原本又當公會理事，是要換人還是把公司退會？理事席誰補？').summary,/不能繼續/);
a.match(r('不是一般協會，是商業同業公會；那位公司的現任職員，監護宣告沒有撤銷，目前仍生效，這樣還能繼續當會員代表嗎？可以投票嗎？').summary,/也不能用該身分投票/);
a.match(r('只更正這位商業同業公會的公司代表：法院已撤銷原監護宣告，他是成年的現任經理，公司之後已依法重新派定。能再當代表嗎？原本的理事席會自己回來嗎？').summary,/可以擔任會員代表.*原理事席不會自動恢復/);
a.match(r('屏東縣商業同業公會的公司代表，法院還沒作成監護宣告，家人只有聲請；是不是可以因此刪除資格？').summary,/不能只因這一點/);
const unclear=r('我們商業同業公會公司代表聽說有監護宣告，但不確定法院裁定或有沒有撤銷。可以直接不讓投票嗎？');
a.match(unclear.summary,/不能只依傳聞/);a.equal(unclear.choices.length,3);
[ /不能繼續/, /不能只因這一點/, /這一款失格原因已消失/ ].forEach((expected,i)=>a.match(r(unclear.choices[i].question).summary,expected));
for(const q of ['一般協會社員受監護宣告未撤銷能投票嗎？','屏東縣商業會公司代表監護宣告未撤銷，可以投票嗎？','商業同業公會的公司代表只被起訴、尚未定讞可以投票嗎？','商業同業公會甲會員公司代表監護宣告未撤銷，乙公司員工17歲，各能當代表嗎？'])a.equal(r(q),null);

