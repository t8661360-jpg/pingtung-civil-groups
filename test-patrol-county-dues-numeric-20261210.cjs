const test=require('node:test'),a=require('node:assert/strict'),{countyCommerceDues:f}=require('./local-commercial-guild-enrolment');
const q='縣商業會團體會員某公會自己的常年會費8萬元，章程15％，另有直接公司會員。團體會員應繳多少、如果全商業會最低的團體會員繳9000元，直接公司的上限是12000還是9000？';
test('apply separately guild percentage, direct company cap, and corrected percentage',()=>{
 const x=f(q);a.match(x.summary,/12,000.*最低團體會員繳 9,000 元/);
 a.match(f('更正，還是縣商業會團體會員那個公會，八萬沒改，章程比例不是15%，寫25%，可以嗎？',x.localGuildContext).summary,/不能訂 25%/);
 a.match(f('縣商業會向商業同業公會團體會員收常年會費，若該公會自己的常年會費是8萬元，章程能訂每年繳多少範圍？').summary,/8,000 至 16,000/);
 a.match(f('縣商業會團體會員的常年會費比例及按哪一筆算；直接公司上限取最高還是最低；另有商業同業公會收自己公司常年會費要以何分級、寫不寫章程，欠九個月沒有警告能停權嗎？').summary,/資本額.*沒有先經警告不能直接停權/);
 a.match(f('現在只問商業同業公會向公司會員收常年會費，不問縣商業會。是不是參照資本額和營業額分級、照章程收？').summary,/資本額.*不套縣商業會/);
 a.match(f('我們問的是縣商業會不是一般協會。底下的公會要繳多少、直接入會員的行號那份能比最低的團體會員還多嗎、規定應寫在哪？').summary,/10%至20%.*最低金額/);
 a.match(f('同一個人幫兩邊整理：縣商業會收團體會員的常年會費比例、直接公司會員的上限、商業同業公會收公司會費怎麼分級、停權前九個月要不要經勸告警告、停權會直接註銷會籍嗎？').summary,/最低金額.*資本額.*停權不等於註銷/);
 a.match(f('更正，不是縣商業會，是商業同業公會向自己的公司會員收常年會費。看資本額嗎、要不要參照營業額、要不要寫章程、是否直接照團體會員10到20％算？',x.localGuildContext).summary,/資本額.*不套縣商業會/);
 a.equal(f('一般協會的會員大會要不要改章程及收會費？'),null);
});
