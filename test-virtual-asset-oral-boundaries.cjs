const {test}=require('node:test'),assert=require('node:assert/strict'),v=require('./virtual-asset-registration.js');
function correct(q,states,prior){const x=v(q,prior);assert.ok(x,q);assert.deepEqual(x.virtualAssetRegistrationContext.states,states);return x}
test('代客、客戶名詞在前、同義稱呼和反對「只賣」',()=>{
 for(const q of ['我在屏東代客保管比特幣，有收費，要去哪裡做洗錢防制登記、加入哪個公會？','我們是做客人加密貨幣託管的，不是只賣記帳軟體。那是金管會登記還是加屏東縣商業會就能開業？','就是幫客人把加密資產保管好，我是做這個收費的，不是只賣記帳軟體，需加入全國公會還是地方的商業會？','換題：我在屏東做的是代客保管虛擬資產，不是只賣一般記帳軟體，要向哪裡登記及加哪個公會？']){
  const a=correct(q,{'你問的業務':'service'});assert.match(a.steps[0][1],/金管會.+中華民國虛擬通貨商業同業公會.+不能取代/);assert.deepEqual(a.refs.map(x=>x.source.split('flno=')[1]),['2','3','6']);
 }
});
test('否定代客、自用、假設及相關錢包科技不是已確定提供服務',()=>{
 correct('我不是從事代客保管比特幣，只賣一般記帳軟體，要當虛擬資產服務商登記嗎？',{'你問的業務':'software'});
 correct('不做代客保管虛擬資產，我只賣普通報表軟體，要加入公會嗎？',{'你問的業務':'software'});
 correct('我只保管自己的比特幣，沒有替客人保管。要當虛擬資產服務商登記嗎？',{'你問的業務':'unknown'});
 correct('如果我們打算提供代客託管加密貨幣的服務，未確定是否從事，要向誰登記？',{'你問的業務':'unknown'});
 correct('我們只賣記帳軟體但也提供私鑰管理錢包工具，需按虛擬資產服務商登記嗎？',{'你問的業務':'unknown'});
});
test('三方需要保留乙以或乙代、區分問句尾巴、只更正乙',()=>{
 const a=correct('甲不替他人控制金鑰只賣普通會計軟體；乙以代客保管虛擬資產為業，不是只賣軟體；丙還不知道是否實際提供保管還是只賣工具。請答甲、乙、丙身分、登記機關、公會、縣商業會可否取代、丙只缺哪個資訊？',{甲:'software',乙:'service',丙:'unknown'});
 const b=correct('只更正乙現在也只賣一般會計軟體，沒有代客保管。甲丙不變，重新分三家。',{甲:'software',乙:'software',丙:'unknown'},a.virtualAssetRegistrationContext);
 assert.match(b.summary,/只更新/);
 correct('乙代客託管比特幣收費；甲只賣虛擬資產的普通報表軟體；丙自稱錢包工具業，客戶實際掌控金鑰的資訊不明。比較甲乙丙的定性、登記主管機關、全國公會。',{乙:'service',甲:'software',丙:'unknown'});
 assert.equal(v('新題：普通公司不涉虛擬資產，屏東已有其業商業同業公會，要加入嗎？',b.virtualAssetRegistrationContext),null);
});
