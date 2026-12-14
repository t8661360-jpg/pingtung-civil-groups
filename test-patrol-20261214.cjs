// 每日巡檢 2026-12-14：協會買東西要不要比價、記帳頻率
const t=require('node:test'),a=require('node:assert/strict');
const {verifiedRoundAnswer}=require('./round-fixes.js');
const title=q=>(verifiedRoundAnswer(q)||{}).title||'';
t('purchase price comparison',()=>{
 for(const q of ['協會買東西要不要比價','社團買設備需要貨比三家嗎','協會採購要找三家廠商報價嗎','我們協會買電腦一定要比價嗎'])a.match(title(q),/協會買東西要不要比價/,q);
 for(const q of ['補助款買東西要比價嗎','合作社買東西要比價嗎'])a.doesNotMatch(title(q),/協會買東西要不要比價/,q);
});
t('bookkeeping frequency',()=>{
 for(const q of ['現金收支要每天記帳嗎','協會要每天記帳嗎','社團的帳多久要記一次','協會記帳可以一個月記一次嗎'])a.match(title(q),/法規沒有規定每天記/,q);
 for(const q of ['改選完多久要做帳','捐款要記帳嗎','帳簿要保存幾年'])a.doesNotMatch(title(q),/法規沒有規定每天記/,q);
});
