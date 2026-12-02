'use strict';
const assert=require('node:assert/strict');
const r=require('./association-filing-two-checks').unregisteredPublicRelief;
const a=r('我們是一般縣級社會團體，未辦法院法人登記，想在臉書貼匯款連結請民眾捐款救災，已有原來的被動捐贈與物資收據，能先募、用舊帳、公開名冊嗎？');
assert.match(a.summary,/不要先在.*公開/);
assert.match(JSON.stringify(a.steps),/21日前申請.*仍須取得許可/);
assert.match(JSON.stringify(a.steps),/受贈、志工代墊採買與許可勸募收入分開/);
assert.match(r('更正，不是普通合作社，是只有立案的一般協會，想公開募款救災，可不可以先用會費帳戶？').summary,/不是公益勸募條例第5條/);
assert.equal(r('協會只有立案，不是公開勸募，只收企業主動送來的救災物資'),null);
assert.equal(r('我們是公益性社團法人已有許可，公開向民眾募集救災物資需變更嗎'),null);
assert.equal(r('公立學校公開救災募款要不要申請？'),null);
assert.equal(r('換一題，佳冬鄉文化類團體有幾個？'),null);

assert.match(r('那我們能不能改成上網轉貼合法團體的救災捐款資訊，不用自己的帳戶？').summary,/不要代收/);
