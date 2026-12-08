'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const {explicitPrivateContactSplit: route} = require('./association-own-contact-priority.js');

test('dropping the copy does not leave a 15-day answer', () => {
  for (const prefix of ['我不需要電話副本了','我不用再申請本人的手機影本','我不再拿我的電話複製本','我不需要一般協會的本人個資副本了']) {
    const a = route('更正，'+prefix+'，只想更正協會手上的本人電話。多久要回我？');
    assert.match(a.summary,/30 日/);
    assert.doesNotMatch(a.summary,/15 日/);
  }
});

test('two active requests keep both deadlines', () => {
  const a = route('我想向協會拿本人聯絡資料副本，也想更正本人的電話，多久回覆？');
  assert.match(a.summary,/15 日.*30 日/);
});

test('copy plus minutes are distinct and negative correction is not a request', () => {
  const a = route('新問題：我想查協會大會紀錄，也要自己的電話資料副本，不需要改電話，多久決定？');
  assert.match(a.summary,/15 日.*紀錄/);
  assert.doesNotMatch(a.summary,/30 日/);
});

test('unrelated holders, other-person data and missing context stay out of the dedicated route', () => {
  for (const q of ['那一份電話資料副本幾天給我','幫我更正合作社社員的手機，幾天回','我想拿別的會員電話資料副本，協會幾天回？']) assert.equal(route(q),null);
});

test('a denied other-person request does not become an actual correction', () => {
  const a = route('更正，不是替別人拿資料，也不是要改電話，只想拿我自己在一般協會的電話資料副本，期限是多久？');
  assert.match(a.summary,/15 日/);
  assert.doesNotMatch(a.summary,/30 日/);
});
