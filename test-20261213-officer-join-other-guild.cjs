// 2026-12-13 使用者回報：「常務監事未經理事會同意，擅自加入其他商業同業公會」被答成理事會決議門檻（人民團體法第29條）
const t=require('node:test'),a=require('node:assert/strict');
const {verifiedRoundAnswer}=require('./round-fixes.js');
const title=q=>(verifiedRoundAnswer(q)||{}).title||'';
t('officer joining another commercial guild gets the guild-membership answer',()=>{
 for(const q of ['常務監事未經理事會同意，擅自加入其他商業同業公會','常務監事可以加入其他公會嗎','我們公會的理事沒經過理事會同意就去加入別的同業公會，可以嗎'])
  a.match(title(q),/另外加入其他商業同業公會/,q);
});
t('conditional consent is not a board-threshold question',()=>{
 for(const q of ['常務監事未經理事會同意，擅自加入其他商業同業公會','理事長沒經過理事會同意就自己跟廠商簽約'])
  a.doesNotMatch(title(q),/過半數出席才能開/,q);
 a.match(title('理事會要幾個人出席才能開'),/過半數出席才能開/);
});
t('scope stays narrow',()=>{
 for(const q of ['會員可以同時加入別的公會嗎','工會理事可以當協會理事嗎'])a.doesNotMatch(title(q),/另外加入其他商業同業公會/,q);
});
