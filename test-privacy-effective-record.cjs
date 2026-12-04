const t=require('node:test'),a=require('node:assert/strict'),{routeAmendmentVersion:f}=require('./privacy-incident-guidance');
const q='更正，我問的是民國114年11月11日公布的個資法第12條，公布當日是生效嗎？一般協會不慎把表寄錯，現在怎麼先處理？';
const qq='我是一般協會，在籍會員可以查理事會紀錄嗎？我聽說個資法修正草案通過就可以把完整簽名電話貼會員群組，這兩件能一起嗎？';
t('published is not in force and mishap steps use the effective law',()=>{const r=f(q);a.match(r.summary,/撤回或停用連結.*行政院另定.*公布當日不是生效日/);a.match(JSON.stringify(r.steps),/查明後要以適當方式通知受影響.*和向主管機關通報是兩件事/);a.match(JSON.stringify(r.refs),/LawOldVer/);a.doesNotMatch(r.summary+JSON.stringify(r.steps),/一律72小時/);});
t('member access is separate from posting personal details',()=>{const r=f(qq);a.match(r.summary,/不要.*完整個資貼到群組/);a.match(JSON.stringify(r.steps),/在籍會員可向協會約看.*不要把完整簽名、電話/);});
t('plain and unrelated articles or simple policy continue to other routes',()=>{for(const x of ['個資法第12條原文','個資法第20條當前施行嗎？','人民團體會務輔導辦法第12條現行法能查閱嗎？有關個資法','普通合作社的社員名單誤寄，個資法怎麼處置？','個人資料保護法第27條最新修正生效了嗎？'])a.equal(f(x),null,x);a.match(f(q.replace('不慎把表寄錯，現在怎麼先處理','還沒寄出，沒有誤寄')).summary,/公布當日不是生效日/);});
