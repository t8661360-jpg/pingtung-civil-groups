const assert=require('node:assert/strict');
const {electionHeadcountBeforeSigning:answer}=require('./association-filing-two-checks');
for(const q of ['協會應選九席，點票只有五位，沒有任何人就職後離任，當選的可以先代簽新補助嗎？','協會章程應選九席、點票只有五人，沒有一個人就職後離任。名冊已寄，能讓當選的人代簽新補助嗎？','協會應選9位，開票只有5人，這樣會怎樣？']){
 const a=answer(q);assert.ok(a,q);assert.equal(a.choices.length,2);assert.match(a.summary,/實際當選幾位、當天出席幾人/);
 const follow=answer(a.choices[0].question);assert.match(follow.title,/剛開票沒選足/);assert.match(answer(a.choices[1].question).summary,/單憑到場人數不能判定是否過半/);
 if(q.includes('代簽'))assert.match(a.summary,/先別請有疑義的人代簽/);
}
for(const q of ['更正，協會已選足，只有現任理事離任，候補不接怎麼辦？','合作社理事應選九席，點票只有五人，可以補嗎？','協會年會要選禮品，點票只有五人，怎麼算？'])assert.equal(answer(q),null);

assert.match(answer('協會應選九席，點票只有五人當選，沒有人就任後才離任，可以直接用候補嗎？').title,/剛開票沒選足/);

assert.equal(answer('一般協會理事章程要選十一人，點票僅有7位，沒有人當選後才辭，能由當選的人代簽新補助嗎？').choices.length,2);
