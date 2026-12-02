const a=require('node:assert/strict'), {route:r}=require('./expense-voucher-correction');const q=["一般協會有正式收據漏蓋章，補助是去年縣府的，已送核銷還沒撥款。自己蓋上就好，還是請原開立的人重出？","更正，這不是協會自己的收據，是店家開的有統編的統一發票。買受人寫錯成理事長，活動已辦，能先拿舊的去報嗎？","補助款核銷的發票抬頭寫錯，可以改嗎還是要重開？","協會核銷已送出去了，商家發票抬頭開成別人，能不能自己改？","自己團體開的縣府領款收據忘了蓋章，是否重寄核銷?","只有團體自行開的收據抬頭錯，不是統一發票，還沒送核銷。","沒有拿到店家支出發票，縣府補助核銷一定要發票嗎？","新會員拿公會的展覽報名收據能不能拿去抵公司稅？","協會收的捐贈、會費和補助款同一天進戶，會計用同一張傳票。","一般協會租場地自用，對外收據少蓋一個章但不需要報補助。"];
for(const i of [0,4]){const x=r(q[i]);a.ok(x,q[i]);a.match(x.title,/收據漏章/);a.match(x.summary,/原開立人/);}
for(const i of [1,3]){const x=r(q[i]);a.ok(x,q[i]);a.match(x.title,/另行開立/);a.ok(x.refs.some(f=>f.source.includes('flno=24')));}
{const x=r(q[2]);a.ok(x,q[2]);a.match(x.summary,/據類型/);a.match(x.summary,/另行開立/);}
a.ok(!r(q[5])||!/統一發票的買受人寫錯/.test(r(q[5]).title));
for(const i of [6,7,8,9]) a.equal(r(q[i]),null,q[i]);
console.log('Original issuer, mixed receipt correction and negative controls passed');

const qq=["一般協會補助核銷已交出去，但店家統一發票統編是理事長的公司，領款收據也沒章，縣府還沒撥款。哪個先補？","核銷已繳交，店家的發票抬頭寫的是負責人，另外一張協會領款收據漏用印，要先找誰？","商家統一發票的統一編號填錯，縣府補助還沒核銷，能自己改嗎？","一般協會的領款收據沒有蓋章，補助還沒送，可以找哪個開立人？","更正，不是統編錯，是店家給雙方各開了一張正式收據，都同一筆，另外活動退款有匯款紀錄。要保留哪一張、能直接抵下次會費嗎？","我不是來問核銷，店家統一發票統編是理事長的公司，想問公司所得稅。","補助擬送核銷，店家統一發票填的統編是協會自己的，領款收據也已蓋章，需要更正嗎？","已送補助、店家統一發票統編是理事長的公司，但其實公司的統編才正確，協會是代收文件；能直接改嗎？","補助款核銷的發票抬頭寫錯，可以改嗎還是要重開？","一般協會收到店家發票抬頭寫的是理事長另一家公司，只想核對是不是發票，不是要核銷。"];
for(const i of [0,1]){const a1=r(qq[i]);a.ok(a1,qq[i]);a.match(a1.steps.flat().join(' '),/領款收據漏章.*原補助機關/);a.ok(a1.refs.some(f=>f.source.includes('flno=24')));}
a.match(r(qq[0]).summary,/如果該公司不是正確買受人/);
a.doesNotMatch(r(qq[2]).steps.flat().join(' '),/領款收據漏章/);
for(const i of [4,5,6,9])a.equal(r(qq[i]),null,qq[i]);
