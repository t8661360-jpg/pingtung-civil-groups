// 每日巡檢 2026-12-13：志工訓練差別、志工隊備案、運用單位年度函報、大會一年開兩次、商工兩種公會代表一起問
const t=require('node:test'),a=require('node:assert/strict');
const {verifiedRoundAnswer}=require('./round-fixes.js');
const title=q=>(verifiedRoundAnswer(q)||{}).title||'';
t('training difference',()=>{
 for(const q of ['志工基礎訓練跟特殊訓練差在哪','基礎訓練和特殊訓練有什麼不一樣','志工特殊訓練和基礎訓練哪裡不同'])a.match(title(q),/基礎訓練和特殊訓練的差別/,q);
 a.doesNotMatch(title('志工基礎訓練要去哪裡上'),/的差別/);
});
t('volunteer filing',()=>{
 for(const q of ['社區發展協會要成立志工隊要報縣府嗎','成立志工隊要不要報縣府','運用志工的單位一年要報什麼資料給主管機關','協會運用志工每年要報什麼'])a.match(title(q),/備案|志願服務計畫要報/,q);
 a.match(title('志工名冊要送縣府嗎'),/志工名冊不是送縣府/);
});
t('assembly twice a year',()=>{
 for(const q of ['章程規定會員大會一年開兩次可以嗎','協會一年可以開兩次會員大會嗎','會員代表大會一年開兩次合法嗎'])a.match(title(q),/第二次要用臨時會議召開/,q);
 for(const q of ['合作社社員大會一年可以開兩次嗎','理事會一年開兩次可以嗎','會員大會一年要開幾次'])a.doesNotMatch(title(q),/第二次要用臨時會議召開/,q);
});
t('commerce and industry guilds asked together',()=>{
 a.doesNotMatch(title('商業公會跟工業會的會員代表怎麼產生，可以同一個人嗎'),/商業同業公會的會員代表大會/);
 a.match(title('商業同業公會的會員代表怎麼產生'),/商業同業公會的會員代表大會/);
});
