const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-postponed-proxy');
test('協會改期要釐清日期限制，不套否定過的合作社',()=>{
 let v=route('一般協會，不是合作社。大會改日期，通知要不要重發、舊委託書寫了舊日期怎麼辦？');a.ok(v.explicitAssociationPostponedProxy);a.match(v.summary,/不使所有原委託書失效/);
 v=route('我問的是一般社團的會員大會，不是社員大會，已改日期，之前限原定日期那張委託書還能算嗎？');a.ok(v.explicitAssociationPostponedProxy);a.match(v.summary,/不能直接在新會期使用/);
 v=route('更正，是一般協會，不是合作社。大會改日期、章程修正能否臨時提、通知要不要重發、已給有日期的委託怎辦、會議沒開但是要先報縣府決議嗎？');a.ok(!v?.explicitAssociationPostponedProxy,'mixed case must not be swallowed by narrow dispatch');
 a.equal(route('更正，改問普通合作社，不是一般協會，社員大會改天開，那張指定舊日期的委託書還能直接拿來簽到嗎？'),null);
});
