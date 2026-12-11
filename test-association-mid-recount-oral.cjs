const {test}=require('node:test'),a=require('node:assert/strict'),{liveAssemblyMotion:r}=require('./association-live-quorum-recount.js');
const cases=[["A","一般協會會員大會一開始100名應出席人有60位簽到，後來有人離開。出席人員提議清查在場人數，主席應直接點人還是先把動議付表決？清查只剩50人要散會嗎？"],["B","我們協會開大會，本來一百人有六十個簽到，散掉一些人後，有到場的人喊要點名。主席要先讓大家表決嗎？清出來剛好五十個，是不是還能繼續？"],["C","一般協會大會，應到一百，剛才說重點是有六十人簽到，更正：現在表決清查動議已過，實際當場重新點完只有五十人，主席還能以原始簽到人數先把議案投完嗎？"],["D","一般協會會員大會應出席100人，簽到62，會中正式清點剩50人。主席是否要散會、表決還能不能繼續？會議紀錄要記哪個人數和離開後的情形？"],["E","一樣是一般協會會員大會，應出席一百、原本簽到六十，依法表決後重點名不是五十而是五十一個，單看成會門檻這樣可以繼續嗎？"]];
const str=x=>[x.summary,...x.steps.flat()].join(' ');
test('oral recount distinguishes 50 from 51, only after approval',()=>{
 const answers=cases.map(x=>r(x[1])); for(const x of answers)a.ok(x);
 for(const z of [0,1])a.match(str(answers[z]),/表決.*至少 51.*50 人.*散會/);
 for(const z of [2,3])a.match(answers[z].summary,/50 人.*51 人.*宣布散會/);
 a.match(answers[4].summary,/51 人.*51 人.*繼續/);
 const after=r('櫃檯確認清點狀態:confirmed',answers[0].associationQuorumRecount);
 a.match(after.summary,/應到 100 人不用重說/);
 a.match(r('現在清點剩五十人，原應到一百，怎麼處理？',after.associationQuorumRecount).summary,/50 人.*宣布散會/);
 a.doesNotMatch(str(r('一般協會會員大會一百人應到，私下點名剩五十人，沒有正式清點，可宣布散會嗎？')),/主席應立即宣布散會/);
 a.equal(r('合作社社員大會應到100人，會中正式清點剩50人，可以繼續嗎？'),null);
});
