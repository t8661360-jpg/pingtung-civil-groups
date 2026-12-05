const a=require('node:assert/strict');
const liq=require('./cooperative-liquidation-residue.js').route;
const exit=require('./cooperative-stock-exit.js').route;
const q='普通保證責任合作社，去年年底同意一個人書面退社，也退還一部分股金。舊債他還負責嗎、兩年怎麼算、若出社後第五個月解散他還算不算社員、到底按哪年的資產算股金、章程能否另訂、股金能不能直接抵他欠的貸款、合作社不是信用合作社所以要不要套定期退股期限？';
for(const s of ['所以','因此','喔所以','而且']){
 const question=q.replace('信用合作社所以','信用合作社'+s);
 a.doesNotMatch(liq(question)?.title??'',/信用合作社/);
 const ans=exit(question);
 a.match(ans.steps.flat().join(' '),/六個月內解散/);
 a.match(ans.steps.flat().join(' '),/兩年/);
 a.match(ans.steps.flat().join(' '),/不得|不能直接拿已繳/);
}
a.match(liq('本來以為不是信用合作社，其實已確定為信用合作社，所以這個信用合作社解散後要怎麼辦理股金和公益金？').title,/信用合作社/);
a.match(liq('我們是一般合作社，不是信用合作社因此想問解散、股金和公益金分配。').category,/一般合作社/);
console.log('ordinary exit, actual credit and ordinary dissolution controls PASS');
