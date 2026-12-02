(function(root){
'use strict';
const ref=(title,source)=>({title,source});
const national=ref('消防署：大型群聚活動出入、疏散與救援動線','https://www.nfa.gov.tw/cht/index.php?article_id=4754&code=list&flag=detail&ids=905');
const local=ref('屏東縣民間辦理大型群聚活動安全管理自治條例','https://www.nfa.gov.tw/cht/index.php?article_id=5357&code=list&flag=detail&ids=909');
const guide=ref('消防署：大型群聚活動安全管理及緊急應變指引','https://www.nfa.gov.tw/cht/index.php?article_id=13441&code=list&flag=detail&ids=23');
const distress=ref('高雄市活動安全指引：傷病通報119與現場疏散（安全參考）','https://outlaw.kcg.gov.tw/LawContent.aspx?id=GL001451');
const steps=[
 ['有人倒下或喘不過氣：從安全處立刻打119','說明活動地點、哪個出入口受阻、傷者大概人數和位置、有沒有呼吸困難，以及已確認可供救援進入的路。別等場主到場；若需要現場管制，通知主辦指揮及警消協調。'],
 ['主辦：暫停入場，避免人再擠進去','通知現場負責人及各入口工作人員，停止把人往擁擠處送。用清楚指示引導仍在安全處的人，不要讓兩邊人流對撞；保留救援路線，不能以停入場為由鎖住出口。'],
 ['只走已確認通暢的安全路線','不衝進人潮拉人、不逆著人流硬擠。不確定另一側通不通，先由在安全處的工作人員確認，不把人群往未知出口趕。若有人使用輪椅或需要照顧孩童，讓現場引導員提供可及路線及協助，並把滯留位置告訴119。'],
 ['先暫停活動，不趕著重開','聽從現場指揮與消防人員；只有傷者獲處置、動線恢復且現場安全已確認，才評估復辦。']
];
const blocked=['確保出口通暢，不讓人繼續往受阻處走','通知場館和主辦指定負責人，暫停該區放行；能安全移除阻擋物才移除，不能就用已確認通暢的安全路線分流，保留無障礙與救援動線。不要封閉仍可離開的出口。若已推擠壓迫、有人受困倒下或無法呼吸，先打119。'];
const planning=['事前確認人數、進出與分工','與場館核對核准容留人數及出口可用性；進出分流、控制入場與排隊、安排分時散場。攤位和設備不占疏散通道，安排可及路線給輪椅及需要協助的人。指定有權暫停入場和活動的人，事先定好報案、通訊和救援動線。'];
const cfg={direct:true,category:'場所安全｜人潮推擠與出入口',questionState:{focus:'cross-crowd-safety'}};
function answer(question){
 const raw=String(question??'').trim(),s=raw.normalize('NFKC').replace(/\s/g,'');
 if(!s||s.length>900)return null;
 const pick=s.match(/[；;]櫃檯人流確認:(crush|blocked|plan)$/)?.[1];
 const crowd=/(?<!個)人群(?!組|聊)|人潮|人擠人|推擠|踩踏|往前擠|越擠越多|擠進門|排隊.{0,8}(?:擠|動線)|入場上限|出入口被擋/.test(s);
 const obstruction=/(?:出口|出入口|疏散通道|逃生門|逃生通道).{0,14}(?:擋|堵|堆|佔|占|封住|不通)/.test(s);
 const harm=/(?:有人|小孩|長輩|民眾|志工)倒(?:了|下|地)|有人跌倒|(?:好幾|多|兩個)人跌倒|喘不過氣|不能呼吸|被擠傷|失去意識|被壓住|有人受困/.test(s);
 const danger=/人群.{0,8}往前擠|越擠越多|剛發生|現在.{0,10}人(?:群|擠|潮)|活動進行中|還在放人|跌倒|踩踏/.test(s);
 const planningAsk=/下個月|下週|演練|演習|事前|規劃|安全計畫|過幾天|備案/.test(s.replace(/不是(?:在)?(?:演練|演習)/g,''));
 const unclear=/先讓我選|先給我選|我分不清|我不確定.{0,12}(?:哪|是)/.test(s);
 const noHarm=/還沒(?:有)?人受傷|沒(?:有)?人受傷|不是已經有人倒地|沒人被擠傷/.test(s);
 if(!pick&&!(crowd||obstruction))return null;
 if(!pick&&/火災|正在失火|濃煙/.test(s)&&!/沒有失火|沒有火災|不是火災/.test(s)&&!(harm&&crowd))return null;
 const splitRisk=/(?:另有|另一(?:位|人|個)|但仍有).{0,12}(?:倒下|倒地|跌倒|喘不過氣|受困)/.test(s);
 const current=harm&&(!noHarm||splitRisk)&&!unclear&&(!planningAsk||danger&&!/萬一|如果|假設/.test(s));
 if(pick==='crush'||!pick&&current)return {...cfg,title:'推擠有人倒下或喘不過氣：先打119，暫停入場',summary:'從安全處打119，說明位置、出口是否受阻、傷者人數及能否呼吸。主辦立即暫停入場，別讓更多人往同一處擠。不要衝進人群拉人。',steps,refs:[guide,national,distress]};
 if(pick==='blocked'||!pick&&obstruction&&!planningAsk&&!unclear)return {...cfg,title:'出口被擋：先停止放人，維持可用的安全出口',summary:'已知沒有人受傷時，先通知主辦和場館停止往受阻區放人，不擠進去搬東西；確認其他安全出口及救援通道。若出現推擠受困或呼吸困難，從安全處打119。',steps:[blocked],refs:[guide,national,local]};
 if(pick==='plan'||!pick&&planningAsk&&!unclear)return {...cfg,title:'活動人流規劃：先核容留人數，再分流和分工',summary:'在事前安排可及的出入口和排隊、散場方式，確認由誰負責停放人與通報。即使還沒出事，也不讓攤位占用疏散通道。',steps:[planning,['是否要報備，不只看團體名稱','確認活動種類、規模及時長是否適用屏東自治條例，再向活動權責單位核對；不以合作社或協會身分當免辦理由，也不猜場館收容上限。']],refs:[guide,national,local]};
 return {...cfg,title:'先分人潮推擠、出口受阻或事前規劃',summary:'若有人倒下、受困或喘不過氣，先從安全處打119，不用等選單。主辦暫停人員往一處聚集，保留可安全離開的通道。',steps:[],refs:[guide,national],questionState:{focus:'cross-crowd-clarify'},choiceHeading:'目前是哪種狀況？',choices:[['crush','正在推擠，疑似有人受傷或不適'],['blocked','出口受阻，現場沒有人受傷'],['plan','只是一般排隊或事前規劃']].map(([k,label])=>({label,question:raw+'；櫃檯人流確認:'+k}))};
}
if(typeof module!=='undefined'&&module.exports){module.exports=answer;return;}
root.verifiedActivityCrowdSafety=answer;
})(typeof window!=='undefined'?window:globalThis);
