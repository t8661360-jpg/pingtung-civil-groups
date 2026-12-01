(function(){
const P=n=>({title:'人民團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0050091'});
const MOI=()=>({title:'內政部108年5月3日台內團字第1080022434號函',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256745'});
function route(q){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(/合作社|社員|公會|職業團體|工會|財團法人|基金會|罷免|除名|解散|財產處分|賣房|選理事|改選|補選|委託|代理|代投|去世|過世|死亡|流會|改期|延期|調(?:高|整)?(?:入會|常年)?會費/.test(t))return null;
 if(!/(修章|修正章程|修改章程|改章程|變更章程|章程.{0,4}(修正|修改|變更|要改))/.test(t))return null;
 if(/理事會|監事會|理監事會/.test(t)&&!/(會員|代表).{0,8}大會/.test(t))return null;
 if(!/大會/.test(t)||!/協會|社會團體|人民團體|會員.{0,8}大會|代表大會/.test(t))return null;
 if(!/(臨時動議|臨時提案|臨時提議|現場.{0,6}(提|表決|投票|改)|當場.{0,6}(提|表決|投票|改)|現場加|當場加|補寄|補送|補發|沒列|未列)/.test(t))return null;
 const noticeNear=/通知.{0,10}(昨天|前天|今天|今早|剛發|才發)|(?:昨天|前天|今天|今早).{0,8}(?:發|寄|收到)通知/.test(t);
 const meetingNear=/明天|後天|下(?:個)?禮拜|下週|這週|這(?:個)?禮拜/.test(t);
 const short=/(?<![0-9一二兩三四五六七八九十])(?:[一二兩三四五六七八九1-9]|1[0-4]|十[一二三四]?)(?:天|日)前.{0,5}(?:才|剛)(?:發|寄|送)|通知.{0,8}(?:太晚|不滿|不到|不足)|(?:沒|沒有|未)(?:先|依法)?(?:發|寄|送|辦)通知|(?:不到|不足|不滿|少於)(?:十五|15)(?:天|日)/.test(t)||(noticeNear&&meetingNear);
 const extra=/補寄|補送|補發|對照表/.test(t);
 return{direct:true,category:'人民團體會務｜會員大會修章',title:short?'可提修章動議，但先確認大會本身合法召集':'原議程沒列修章，可以在合法召集的會員大會提臨時動議',
  summary:short?'先確認原大會通知合法。補寄修章議案不能補救通常應在15日前通知、但原通知本身太晚的問題。不能只因主席同意，就當作大會已合法召集。':extra?'如果原大會已依法通知，只補寄修章議案屬補充議程，不必重新起算原通知的15日；原通知本身程序有問題，不能靠補寄議案補救。':'可以提出。依內政部函釋，原通知沒列修章，不妨礙在合法召集的會員（會員代表）大會以臨時動議提出；但不能跳過議事程序直接宣布通過。',
  steps:[['先查通知與召集','會員（會員代表）大會原則應於15日前通知。緊急事故召集的臨時會議才適用例外，不要把例行大會逕當成緊急臨時會。'],['再核對有效出席與表決','依章程與議事規則處理提案、討論及表決；一般未辦法人登記的團體，須有全體會員（會員代表）過半數出席，並經出席人數三分之二以上同意。已辦社團法人登記者，另依民法第53條：出席過半且出席者四分之三以上同意，或全體社員三分之二以上書面同意；受設立許可者，還須主管機關許可。其他重大議案不能直接套用這則修章函釋。'],['修章資料可先補寄','建議盡早補送修正內容及對照表供會員審閱。函釋指出法規並未明定對照表一定要跟原開會通知一起寄出。']],
  statutes:[P(26),P(27),MOI(),{title:'民法第53條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?flno=53&pcode=B0000001'}],notes:[],actions:[{label:'聯絡承辦',view:'contact',sub:''}]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
if(typeof window!=='undefined')window.verifiedAssociationCharterFloorAmendment=route;
})();
