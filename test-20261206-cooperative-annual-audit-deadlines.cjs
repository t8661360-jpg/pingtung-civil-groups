const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./cooperative-annual-audit-deadlines');
test('written, spoken and corrected annual audit reports start at year end',()=>{
const cases=['普通合作社定期查帳報告已經由社員大會承認，依合作社帳目審查辦法何時要送給誰？','我們是一般合作社，社員開大會認了去年的查帳報告，這份要最慢什麼時候送縣府？是關帳後起算嗎？','不是問社員大會承認後要送的財務書類，是另外那份普通合作社的年度查帳報告。會後才送，法定是年底結束後三個月，還是承認後一個月？'];
for(const q of cases){const a=route(q);assert.match(a.summary,/業務年度終了後 3 個月.*原主管機關/);assert.doesNotMatch(a.summary,/1 個月/);assert.match(a.steps[0][1],/全體監事連署.*開會 3 日前.*社員大會或社員代表大會承認/);}
});
test('related written financial records have their own trigger and inspection is distinct',()=>{
const a=route('一般合作社年度查帳報告及合作社法第36條年度書類各多久送？另外主管機關實地抽查多少？');
assert.match(a.summary,/業務年度終了後 3 個月.*社員大會承認後 1 個月/);assert.match(a.steps[1][1],/總數至少十分之一/);
const b=route('普通合作社不是要問年度查帳報告，我只問合作社法第36條的業務報告和資產負債表等書類，社員大會承認後多久內報主管機關？');
assert.match(b.summary,/社員大會承認後 1 個月/);assert.doesNotMatch(b.summary,/3 個月/);
});
test('excludes credit cooperative, independent assessment, and requests just to inspect files',()=>{
for(const q of ['信用合作社年度查帳報告多久送','普通合作社考核85分是什麼等？','合作社我是債權人想查閱查帳報告找誰？','普通合作社社員要退社，查帳報告何時報？'])assert.equal(route(q),null);
});
