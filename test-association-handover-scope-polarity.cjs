const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-handover-refusal').explicitTransfer;
const x=r=>r?.steps.flat().join('\n')??'';
t('an in-term chair election must not be treated as full re-election',()=>{
 for(const q of ['一般協會任期中只補選理事長，前任不交圖記，能用整屆改選的就任後15日判舊圖記失效嗎？','會的理事監事都原班人馬，只半途換會長，是一般協會啦，上一個會長拖著不把章拿出來，15天一到能不能把舊圖記當作失效？','不是要問全體換屆，普通協會只在原任期改選理事長，前任還沒交會印，請問能否適用整屆的十五日、原來的圖記能直接作廢嗎？','更正，不是新任拒絕收，是前任不願交，普通協會只有理事長任中補選、其他人沒改；會印可否視同失效、怎麼留證、誰監交比較合適、主管機關會不會直接補發？']){
  const r=f(q);a.match(r?.summary??'',/不能套用整屆改選的15日.*不能.*圖記作廢/);a.match(x(r),/保留交接通知.*拒交/);a.doesNotMatch(x(r),/可報請主管機關註銷/);
 }
});
t('reverse correction and known full election use actual assumption of office',()=>{
 for(const q of ['更正，同一個普通協會是整屆理監事已改選而且新任會長已正式就任，不是只有任中換理事長；交接期限、監交人現在如何算？','一般協會確實是整屆改選，新任已正式就職。前任只交印章沒交證書及財務，現在正要處理；請分別說期限與起算、列冊缺件、誰接收、誰監交、舊會印能不能直接作廢、什麼情況報原主管機關、名冊時點、可否把帳戶明細和簽名發到公開群組。']){
  const r=f(q);a.match(r?.summary??'',/正式就任起15日.*會同監交人/);a.match(x(r),/新任監事互推.*屆期/s);
 }
});
t('avoid other organizations, bank mandates, and unknown transition',()=>{
 a.equal(f('一般合作社任期中只換理事會主席，沒交圖記怎麼辦？'),null);
 a.equal(f('普通協會任期中換理事長，銀行的印鑑如何交接？'),null);
 a.equal(f('一般協會不確定是任期中還是整屆，換理事長後可否不交圖記？'),null);
 a.equal(f('普通協會整屆改選，下一次選舉要幾天前通知？'),null);
});
