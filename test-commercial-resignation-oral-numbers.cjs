const {test}=require('node:test'),a=require('node:assert/strict'),{commercialBoardResignationVote:r}=require('./chair-candid-questions');
test('ordinary guild director resignation: count oral qualified incumbents and actual arrivals',()=>{
 const x=r('屏東商業同業公會9名有效理事，有5名親自出席討論普通理事辭職，3人同意。能成會、辭職通過嗎、候補能立即遞補嗎？');
 a.match(x.summary,/在任 9 名理事，出席 5 名.*至少 4 票，3 票未達/);
 const y=r('普通理事請辭，商業同業公會9名在任理事，親自來5位，4票同意；這不是會員大會。開會下限、同意下限、能否准辭？');
 a.match(y.summary,/出席 5 名.*至少 4 票，4 票達到/);
 const q=r('屏東商業同業公會9名現任理事，親自來4位，3票同意一般理事辭職。能成會嗎？');
 a.match(q.summary,/只到 4 名，這場出席未達/);
 a.match(JSON.stringify(x.steps),/依法確認准辭解任後，才依第25條/);
 for(const z of ['一般協會9名有效理事，5位親自出席，3票同意一般理事辭職','商業同業公會9名在任理事，親自來5位，4票同意理事長辭職','商業同業公會9名有效理事，會員代表大會5名出席，有3票同意罷免'])a.equal(r(z),null,z);
});
