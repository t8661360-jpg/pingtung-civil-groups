const a=require('node:assert/strict'),f=require('./pingtung-grant-applicant-and-stages').grantBalance,fs=require('node:fs');
for(const q of ['更正，不是公開勸募，是屏東縣府核給的活動補助，混在同帳戶但分開記了。物資價格降了，可不可以把沒用完的款移到講師費、留下明年、還是要繳回？我需要找哪個單位？','協會用縣府活動補助買材料，原計畫說買兩批，剩款想買設備，不用續辦也不留明年。能直接改用途、結案自己留餘額、再把收據給全體社員嗎？','縣府活動的核定補助剩餘，能用在明年別的活動嗎？','補充：之前已撥屏東縣政府的補助款，結案有餘額，哪個單位收繳回款？']){
 const r=f(q);a.equal(r.direct,true,q);a.match(r.summary,/原核定補助機關/);a.doesNotMatch(r.summary,/不用上繳/);a.match(r.steps.flat().join(' '),/不假定能抵別場活動/);
}
for(const q of ['屏東協會公開勸募結案剩款，要繳回或改用途嗎？','換題，協會只收到指定用途的私人捐款，餘額可不可以改買設備？','不是屏東，是高雄市政府核定補助剩下的款能留嗎？','屏東縣府核給的租屋補助剩下能不能留用？','屏東縣府新補助開放申請，一般協會要送哪？'])a.equal(f(q),null,q);
const h=fs.readFileSync('index.html','utf8');a.match(h,/verifiedPingtungGrantBalance\?\.\(q\)/);a.match(h,/pingtung-grant-applicant-and-stages\.js\?v=20261130-grant-balance/);
