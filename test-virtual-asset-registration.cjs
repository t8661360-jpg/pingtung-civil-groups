'use strict';
const test=require('node:test'), check=require('node:assert/strict'), answer=require('./virtual-asset-registration.js');
const expect=(q,x,p)=>{const a=answer(q,p);check.ok(a);check.deepEqual(a.virtualAssetRegistrationContext.states,x);return a;};
test('service in Pingtung refers to FSC and nationwide guild, not county chamber',()=>{
const a=expect('在屏東營業、替他人保管虛擬資產的公司，要向哪裡登記、加入哪個公會？',{'你問的業務':'service'});
check.match(a.steps[0][1],/金管會.+中華民國虛擬通貨商業同業公會.+屏東縣商業會.+不能取代/);
check.deepEqual(a.refs.map(r=>r.source.split('flno=')[1]),['2','3','6']);
});
test('balanced fact patterns and negative software boundary',()=>{
expect('我收費幫客人保管比特幣，不是只賣記帳程式，那我是直接加屏東縣商業會就好嗎？',{'你問的業務':'service'});
expect('屏東甲公司只賣虛擬資產記帳軟體，不幫客戶轉帳或保管；乙公司收費替別人保管虛擬資產。誰要登記、誰要加入哪個公會，縣商業會能取代嗎？',{甲:'software',乙:'service'});
expect('甲屏東公司只賣記帳軟體，不替客戶交換、轉移或保管虛擬資產。乙有在收費替人保管比特幣。請分別說要不要按虛擬資產服務商登記跟入會。',{甲:'software',乙:'service'});
});
test('third party ambiguity, scoped correction, fresh unrelated case',()=>{
 const a=expect('甲只賣一般虛擬資產記帳軟體，不做交易、轉移或保管，乙對客收費做保管，丙不確定是交易平台還是一般程式。甲乙丙分開：誰適用金管會登記、誰要加入全國業同業公會、縣商業會能否代替、哪一個要先問經營內容？',{甲:'software',乙:'service',丙:'unknown'});
 expect('只更正乙也只賣一般軟體，不替客戶保管或移轉；甲和丙沒變。',{甲:'software',乙:'software',丙:'unknown'},a.virtualAssetRegistrationContext);
 check.equal(answer('換新題：一般協會的會員大會開完後何時報？',a.virtualAssetRegistrationContext),null);
 check.equal(answer('普通已登記的公司不涉虛擬資產，屏東已有該業商業同業公會；我要加入同業公會還是縣商業會？'),null);
});
test('keys and wallet tools cannot be mislabeled generic',()=>expect('我們只賣可以管私鑰的虛擬資產記帳軟體，要登記入會嗎？',{'你問的業務':'unknown'}));
test('general association mixed scope and personal investment pass through',()=>{
 check.equal(answer('一般協會臨時開會，加上我朋友買比特幣，兩件事都幫忙報登記。'),null);
 check.equal(answer('比特幣價格和金管會登記有沒有關係？'),null);
});
