const test=require('node:test'),a=require('node:assert/strict'),{ordinaryAssemblyNoticeOrganization:f}=require('./association-notice-dispatch-delivery.js');
const questions=['我們是普通合作社，理事會自己要開平常的社員大會，開會前幾天要通知？口頭講就可以嗎？','不是社員要求，也不是臨時會，普通合作社的社員大會由理事會發通知，至少早幾日、要留書面嗎？','普通合作社理事會要叫大家來開社員大會，要先幾天發書面邀請，邀請裡面要列議題嗎？'];
test('cooperative board convening is not a request for self-convening',()=>{for(const q of questions){const r=f(q);a.match(r?.summary??'',/七日前以書面.*召集事由和提議事項/,q);a.doesNotMatch(r.summary,/四分之一|自行召集/);}});
test('association question with negated cooperative gets 15 days rather than 7',()=>a.match(f('換題，我們是一般協會，不是合作社，要開會員大會，通知最晚至少提前幾天？')?.summary??'',/十五日前通知/));
test('does not override emergencies, explicit petitions, different groups or date math',()=>{for(const q of [questions[0]+'要用2027年5月20日計算期限。','普通合作社社員提出書面連署要求理事會召集臨時社員大會，要提前幾天發通知？','一般協會不是合作社，因緊急事故今天臨時會員大會通知怎麼送？','信用合作社理事會召集社員代表大會，要幾日前發通知？'])a.equal(f(q),null,q);});
