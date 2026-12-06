const {test}=require('node:test'),a=require('node:assert/strict');
const {countyCommerceRepresentatives:f}=require('./local-commercial-guild-enrolment.js');
const flat=x=>[x.summary,...x.steps.flat()].join('\n');
test('direct county member sending ordinary employees is not employment',()=>{
 const x=f('我們公司當地沒同業公會，已是屏東縣商業會的公司會員。老闆不去，想派兩個員工，兩個都不是經理，可以嗎？');
 a.match(flat(x),/只能派一位負責人或經理人[\s\S]*不能只憑員工身分/);
});
test('two levels use different eligibility and one fact correction keeps three guild seats',()=>{
 const q='兩個團體：屏東某商業同業公會的公司會員派符合章程席次的一位現任職員；屏東縣商業會的公司直接會員也派一位現任職員。二人都不是負責人或經理人，各能不能當會員代表？';
 const x=f(q);a.match(flat(x),/現任職員[\s\S]*每名合格代表各有一權/);
 const y=f('更正，只改屏東縣商業會那個公司，不派兩名，一名就好，而且改派公司的經理人；另一個商業同業公會是原本三位現任職員。兩邊各能否當會員代表、幾個有效席？',x.localGuildContext);
 a.match(flat(y),/派一位具資格的公司經理人可以[\s\S]*三位現任職員都已成年且符合其他資格，可派三人，各自有一票/);
});
test('company seat cap does not apply to group membership',()=>{
 const x=f('屏東縣商業會公司直接會員想派二名經理人，團體會員依章程派三名也只限一名嗎？');
 a.match(flat(x),/不能同時派兩人[\s\S]*不能套直接公司會員的一人限制/);
});
test('new question, other entities and negation remain distinct',()=>{
 const qs=['換一題，普通協會的公司會員能派經理人當代表嗎？','不是屏東縣商業會，是同業公會的公司會員，想派員工。','屏東縣商業會聘僱總幹事，公司能派經理人嗎？'];
 for(const q of qs)a.equal(f(q),null);
 const n=f('屏東縣商業會直接會員不是派一名經理人，是想派員工當代表。');
 a.doesNotMatch(n.summary,/公司經理人可以/);
});
