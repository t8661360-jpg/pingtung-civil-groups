const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./commercial-convener-meetings.js');
const q='屏東縣商業會監事會的召集人無故漏開三個該開的監事會，縣內商業同業公會理事長則也無故漏開三個會次。兩邊各自哪個職務要處理？';
test('separate both explicitly unexcused third missed convenings',()=>{
 const z=r(q);a.match(z.steps[0][1],/無故未召集 3 個會次.*改推/);a.match(z.steps[1][1],/無故未召集 3 個會次.*另行改選.*不當然/);
});
test('cannot infer the second missed convening was unexcused',()=>{
 const z=r(q.replace('則也無故','則只'));a.match(z.steps[0][1],/改推監事會召集人/);a.match(z.steps[1][1],/還需確認這些是否無故/);a.doesNotMatch(z.steps[1][1],/應解除/);
});
