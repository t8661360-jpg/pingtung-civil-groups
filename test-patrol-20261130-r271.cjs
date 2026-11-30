/* 第271輪：工作人員——加勞保、聘人備查、資遣費、車馬費、列席理事會 */
const r=require('./round-fixes.js');
let bad=0;
const ans=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const chk=(qs,m)=>{for(const q of qs){const a=ans(q);if(!a||!a.direct||!String(a.title).includes(m)){bad++;console.log('✗',q,'=>',a&&a.title,a&&a.direct,'（應含',m,'）')}}};
const MINE=['協會請員工要保勞保','工作人員異動','總幹事可以領車馬費','列席理事會','協會資遣員工'];
const nt=(qs)=>{for(const q of qs){const a=ans(q);if(a&&MINE.some(m=>String(a.title).includes(m))){bad++;console.log('✗ 反例被誤吃',q,'=>',a.title)}}};
chk(['工作人員要不要加勞保','秘書長要不要保勞保','員工要不要加健保','協會請的會計要不要投勞保','總幹事需要加勞健保嗎','職員一定要保勞保嗎'],'勞保');
chk(['協會聘人要向誰備查','請總幹事要報備嗎','新進員工要報縣府嗎','聘職員要不要跟縣府說','協會請員工要通知誰'],'不要求報縣府'.slice(0,0)+'工作人員異動');
chk(['員工資遣費協會要付嗎','資遣費要由協會付嗎','資遣員工要不要付資遣費'],'資遣員工');
chk(['總幹事可以領車馬費嗎','總幹事有沒有交通費','員工可以發津貼嗎','秘書長能領出席費嗎'],'車馬費');
chk(['總幹事沒有理監事身分可以出席理事會嗎','總幹事可以列席理事會嗎','幹事可以參加理事會嗎','工作人員可以進去聽理事會開會嗎'],'列席理事會');
nt(['志工要不要保勞保','合作社員工要不要加勞保','理事要不要加勞保','理事可以領車馬費嗎','監事出席費可以領嗎','總幹事當選理事可以出席理事會嗎','理事長可以出席理事會嗎','請志工要報縣府嗎']);
if(bad){console.log('失敗',bad);throw new Error('r271')}console.log('r271 OK');
