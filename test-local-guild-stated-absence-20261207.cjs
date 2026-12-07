'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./local-commercial-guild-enrolment');
const tests=[["c","不是本縣有對應同業公會：是屏東對應的商業同業公會沒成立。公司實際已在屏東營業，原來要入會的對象要改成哪個？"],["c2","不是本縣有相符同業公會，屏東相符的商業同業公會尚未成立；公司已登記開業，應加入哪個會？"],["c3","不是屏東有對應同業公會：本縣對應的同業公會沒成立。已開業的屏東公司加入誰？"],["a","在屏東合法登記並實際開業的公司，業別已確認在屏東沒有相符商業同業公會，不能免入會對嗎？應加入哪個組織？"],["e","在屏東合法登記並實際開業的公司，業別已確認在屏東已有相符商業同業公會，不能免入會對嗎？應加入哪個組織？"],["u","公司在屏東合法登記且已開業，但不確定屏東有沒有成立相符的商業同業公會，該加入誰？"],["d","換一題：屏東有登記已開業的公司，有相符的商業同業公會，應加入哪個組織？"]];
for(const key of ['c','c2','c3','a','e','u','d']){
 const query=tests.find(([id])=>id===key)[1];
 test('公司／行號入會前提 '+key,()=>{
  const x=route(query);
  assert.ok(x);
  assert.match(x.summary,(key==='u'||key==='d')?/先確認/:key==='e'?/加入所在地的商業同業公會/:/^應加入屏東縣商業會/);
 });
}
