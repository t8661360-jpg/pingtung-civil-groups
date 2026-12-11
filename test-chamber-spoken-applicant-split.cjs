'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const {route}=require('./commercial-chamber-join');
test('negated shop mention does not become the applicant',()=>{
 const a=route('我講的是整個公會要進縣商會，不是某家店要入公會。整個公會要不要去辦？');
 assert.match(a.summary,/公會本身.*所在地.*團體會員/);
 assert.match(a.steps[0][1],/不能直接套.*公司罰鍰/);
});
test('spoken pair: company with existing match and guild itself',()=>{
 const a=route('一家有對口公會的公司和一個屏東的商業同業公會，各自要加哪裡？不是問他們的員工加誰。');
 assert.match(a.summary,/公會本身.*商業會.*實際開業後一個月內.*相符公會/);
});
test('spoken mixed case covers enforcement, distinct memberships, and direct seats',()=>{
 const a=route('我們這邊同時有屏東縣商業會跟各業同業公會。公會本身要加入誰、沒加由誰報請限期、會不會用罰公司的錢；另一家已領證但沒有對口公會的公司要加入誰、派普通行政員還是經理人出席、可派幾人？');
 const lines=a.steps.flat().join(' ');
 assert.match(lines,/直接加入所在地縣.*商業會/);
 assert.match(lines,/由商業會報請.*限期入會.*不能直接套/);
 assert.match(lines,/只派一人.*負責人或經理人/);
});
test('corrected existing match uses real opening not question or licensing date',()=>{
 const a=route('同一家公司我更正，有對口商業同業公會，不是沒有。而且開業才三週，現在要進縣商會還是對口公會，從哪天算期限？');
 assert.match(a.summary,/應加入所在地的對口.*實際開業後一個月/);
 assert.equal(route('換題：一般協會的會員欠會費九個月有警告，可以照商業團體法直接停權嗎？'),null);
});
