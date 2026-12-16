// 每日巡檢 2026-12-16：社造和社區發展協會的關係、職業工會跟職業公會、公會理監事由公司派代表、公會幫會員辦勞健保、公會會員是否限同業
const t=require('node:test'),a=require('node:assert/strict');
const {verifiedRoundAnswer,normalizeQuestion}=require('./round-fixes.js');
const title=q=>(verifiedRoundAnswer(normalizeQuestion(q))||{}).title||'';
t('shezao vs community association',()=>{
 for(const q of ['社造跟社區發展協會有什麼關係','社區營造跟社區發展協會有什麼不同','社造和社區協會是一樣的嗎','社區發展協會跟社造有關係嗎','社造跟社區協會差在哪'])a.match(title(q),/難倒小屏/,q);
 a.match(title('社造點要怎麼申請'),/社造/);
});
t('union vs guild with 職業',()=>{
 for(const q of ['職業工會跟職業公會一樣嗎','職業公會跟職業工會有差嗎','職業工會跟職業公會是同一種嗎','職業公會和職業工會差在哪','工會跟公會一樣嗎'])a.match(title(q),/工會和公會不一樣/,q);
});
t('guild officers from company reps',()=>{
 for(const q of ['公會的理監事可以由公司派代表嗎','公司可以派員工去當公會理事嗎','工廠可以派經理當工業會的理事嗎'])a.match(title(q),/會員代表/,q);
 a.match(title('公會理事可以委託別人出席嗎'),/不能委託/);
});
t('guild member insurance',()=>{
 for(const q of ['公會可以辦理會員的勞健保嗎','可以把勞保掛在公會嗎','公會可以幫會員加健保嗎','我是自營業者可以在公會保勞保嗎','公會能不能替會員代辦勞保'])a.match(title(q),/職業工會/,q);
 a.match(title('公會的員工要保勞保嗎'),/協會請員工要保勞保/);
});
t('guild member same trade',()=>{
 for(const q of ['職業公會的會員一定要是同業嗎','公會會員只能是同行嗎','加入公會要是同一個行業嗎'])a.match(title(q),/職業團體的會員資格/,q);
});
