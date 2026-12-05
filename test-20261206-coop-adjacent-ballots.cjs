const {test}=require('node:test');const assert=require('node:assert/strict');const answer=require('./cooperative-assembly-calendar').ordinaryCoopAssemblyTally;
test('Adjacent valid ballot counts are not interpreted as attendance',()=>{
 for(const [q,expected] of [
 ['普通合作社社員大會72名社員、40名出席21票同意普通案，有開成嗎、一般案能通過嗎？',/40 人出席至少需 21 票，已有 21 票/],
 ['普通合作社社員大會96名社員、50名出席26票同意一般議案，有成會嗎，這個議案通過了嗎？',/50 人出席至少需 26 票，已有 26 票/],
 ['普通合作社社員大會72名社員、40名有效出席20票同意一般案，通過嗎？',/有成會，但普通議案沒有通過.*40 人出席至少需 21 票同意，只有 20 票/],
 ['普通合作社社員大會106個社員、54名出席28票同意普通議案，開得成嗎、最少多少票、議案有過嗎？',/54 人出席至少需 28 票，已有 28 票/],
 ['普通合作社社員大會72名社員、36名出席36票同意一般案，算通過嗎？',/未成會.*37 人有效出席；36 人不夠/]
 ])assert.match(answer(q).summary,expected);
});
test('As before, allow clear colloquial or reversed counts',()=>{
 assert.match(answer('一間普通合作社有96個社員，50個人來、26個人按贊成。這是普通案，人數還差嗎、票要幾張、能過嗎？').summary,/50 人出席至少需 26 票，已有 26 票/);
 assert.match(answer('21票贊成、這次出席有40人，總社員72人。普通合作社的社員大會，不是修章，問一般議案是否通過。').summary,/40 人出席至少需 21 票，已有 21 票/);
});
test('Do not promote uncertain or impossible counts into a verified conclusion',()=>{
 for(const q of ['普通合作社社員大會72名社員、出席21票同意，普通案通過嗎？','普通合作社社員大會72名社員、40名出席41票同意，普通案通過嗎？','信用合作社社員大會72名社員、40名出席21票同意普通案，有過嗎？','普通合作社員代表大會72名社員、40名出席21票同意，有過嗎？','普通合作社社員大會72名社員、40名出席21票同意；其中有代理，人數這樣可以嗎？'])assert.equal(answer(q),null,q);
});
