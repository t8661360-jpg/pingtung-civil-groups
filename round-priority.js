/* 2026-12-12 全站檢查逐題校正：
   幾個較新的「先分情況」分流模組，會搶在已逐題核對過的具體答案之前回答，
   結果使用者問得很明確（例如「鉛筆圈選票算有效嗎」「補助款要放在協會帳戶嗎」），卻只拿到一張分流說明。
   這裡的做法：使用者第一次問（不是在分流選單上點選後續）時，若逐題校正規則已有明確答案，
   這些分流模組先讓出，交給後面的流程用那則具體答案。分流模組本身的內容不變。 */
(function(root){
'use strict';
const YIELDING=[
  'verifiedAssociationBranchFormation','verifiedMeetingKindNoticeReview','verifiedAssociationTermConvocation',
  'verifiedCooperativeLiquidationResidue','verifiedFounderEligibility','verifiedAssociationPermitStatus',
  'verifiedPingtungGrantApplicantAndPayee','verifiedMeetingProxyScope','verifiedBallotSequence',
  'verifiedAssociationRevocationWinddown','verifiedOfficerEligibilityAndElections','verifiedVillageOfficeAndAssociation',
  'verifiedOrdinaryAnnualAccounts','verifiedInternationalClubMembership','verifiedAssociationExpenseMeals',
  'verifiedAssociationMeetingRecordAudit','verifiedVolunteerTeamGovernance'
];
/* 點選分流選單後送出的內部字句（例如「櫃檯確認…:」「核對…:」）一律交回分流模組處理 */
const FOLLOW=/櫃檯|核對|確認[^，,。？?]{0,8}[:：]|[:：][a-z]+$/i;
function specificRound(q){
  if(typeof root.verifiedRoundAnswer!=='function')return null;
  let r=null;try{r=root.verifiedRoundAnswer(q,{});}catch(e){return null}
  if(!r||typeof r!=='object')return null;
  const t=String(r.title||'');
  if(!t||/難倒|是不是要問|請選擇/.test(t))return null;
  return r;
}
function specificFrom(names,q){
  for(const n of names){
    if(n==='verifiedRoundAnswer'){if(specificRound(q))return true;continue}
    const g=root[n];if(typeof g!=='function')continue;
    let r=null;try{r=g(q,null);}catch(e){r=null}
    if(r&&typeof r==='object'&&r.title&&!/難倒|是不是要問|請選擇/.test(String(r.title)))return true;
  }
  return false;
}
/* 這兩個模組另外也讓給「一題多問」與「補齊題」的具體答案（例如理事長出國、理事監事同時出缺、公會改派代表） */
const EXTRA={
  verifiedAssociationChairVacancyRole:['verifiedPriorityCompound','verifiedCatchupFinal','verifiedMixedQuestionAnswer','verifiedRoundAnswer'],
  verifiedCommercialChamberActorSeats:['verifiedMixedQuestionAnswer','verifiedRoundAnswer'],
  /* 2026-12-12 全站檢查：團體會員改派代表又問候補順位，「一題多問」答案兩件都答到 */
  verifiedAssociationCorporateMemberOfficers:['verifiedMixedQuestionAnswer']
};
/* 有些分流模組本身答得比逐題規則完整，只在特定問法才讓出（2026-12-12 全站檢查比對後訂） */
const ONLY_IF={
  verifiedAssociationPermitStatus:(q,r)=>/訴願|不服|救濟/.test(String(r&&r.title||''))||/不服|訴願|救濟/.test(q),
  verifiedCooperativeLiquidationResidue:q=>/股息|股利|利息/.test(q),
  verifiedAssociationRevocationWinddown:q=>/法院|公告|聲報|報告/.test(q),
  verifiedAssociationBranchFormation:q=>/會費|出席|大會|表決|開會/.test(q)&&!/立案|帳/.test(q),
  verifiedAssociationCorporateMemberOfficers:q=>/候補|順位|跳過|遞補/.test(q)
};
/* 2026-12-12 全站檢查：前一題留下的分流情境（held）不該讓「完整的新問題」也跳過逐題答案。
   例如先問合作社清算期限，再問「股金的利息有上限嗎？一般合作社清算結束多久內呈報清算報告？」，
   第二題是完整的新問題，卻因為前一題的情境被清算模組接走，只答到一半。
   只有看起來像接續前一題的短句（那…、剛才…、補充…，或很短的一句）才保留情境。 */
const CONT=/^(?:那|那這|那如果|那要是|剛才|剛剛|我說的|補充|還有|另外|然後|所以|如果是|如果)/;
const freshQuestion=s=>{const t=String(s||'').replace(/\s/g,'');return t.length>=14&&!CONT.test(t)};
function wrap(name){
  const f=root[name];
  if(typeof f!=='function'||f.__roundPriority)return;
  const from=EXTRA[name]||['verifiedRoundAnswer'];
  const w=function(q,held,...rest){
    const s0=String(q||'');
    if((held==null||freshQuestion(s0))&&!FOLLOW.test(s0)&&specificFrom(from,s0)){
      const only=ONLY_IF[name];
      if(!only||only(s0,specificRound(s0)))return null;
    }
    return f.call(this,q,held,...rest);
  };
  Object.assign(w,f);w.__roundPriority=true;w.__original=f;
  root[name]=w;
}
YIELDING.push(...Object.keys(EXTRA));
YIELDING.forEach(wrap);
root.__roundPriorityList=YIELDING.slice();
})(typeof window!=='undefined'?window:globalThis);
