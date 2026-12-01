(function(root){
'use strict';
const make=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const a=n=>make('人民團體選舉罷免辦法','D0050093',n),c=n=>make('合作社選舉罷免辦法','D0050022',n);
function route(input,last){
 const raw=String(input??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>520)return null;
 const t=raw.replace(/(?:不是|並非|而非)(?:一般|普通)?(?:協會|社會團體|合作社)(?=$|[，,、。；;]|是)/g,'');
 if(/信用合作社|信合社|農會|漁會|公會|工會|罷免|通訊選舉|電子投票|線上選舉|取消授權連結/.test(t))return null;
 const co=/合作社|社員大會/.test(t), as=/協會|社會團體/.test(t);
 if(co&&as)return null;
 const follow=!!last?.group&&!co&&!as&&!/換(?:個|一)?(?:新)?(?:問題|題)|另問|新題/.test(t)&&/^(?:更正|補充|那|如果|所以|其實)/.test(t)&&/異議|抗議|不服|書面|主席.{0,6}不|沒到|出席/.test(t)&&/票|選舉|開票|投票|箱子/.test(t);
 if(!co&&!as&&!follow)return null;
 const group=co?'coop':as?'assoc':last.group;
 const election=/選舉|改選|選(?:理事|監事|社員代表)|選票|開票|投票/.test(t);
 const issue=/領.{0,6}(?:兩張|二張|2張|多一張)|多領|選票.{0,10}(?:不符|不合|對不上|少了一張|多一張|掉|遺失)|票數.{0,12}(?:不一致|不符|不合|對不上)|箱子.{0,7}掉|(?:名冊|名單).{0,7}(?:刪|劃掉)|(?:刪掉|劃掉).{0,7}(?:名冊|名單)|漏發選票/.test(t);
 const directAsk=/異議|抗議|不服|不肯.{0,7}(?:記|寫)|還能.{0,7}提|先宣布|後補記錄|想提出書面|要書面提出|向主管機關寫信|當場.{0,15}反映/.test(t);
 if(!follow&&!(election&&issue&&directAsk))return null;
 const before=/(?:還沒|尚未|還未|未)(?:正式)?宣布(?:結果)?|先宣布.{0,9}(?:補|再)/.test(t);
 const personallyAttended=/(?:我.{0,5}(?:在場|現場|出席)|他有出席|社員在場|當時有到場)/.test(t);
 const personallyAbsent=/(?:我|本人).{0,8}(?:沒出席|未出席|沒到|不在場)|我那天.{0,6}未到/.test(t);
 const both=/(?:另有|另位|另一個|還有|隔天).{0,12}(?:沒出席|未出席)|(?:有出席|出席的人|在場).{0,34}(?:未出席|沒出席)/.test(t);
 const steps=[], refs=[], add=(h,body,...x)=>{steps.push([h,body]);for(const v of x)if(!refs.some(z=>z.source===v.source))refs.push(v);};
 let summary,title;
 if(group==='assoc'){
  title='協會現場選舉：先核選票，再留存異議';
  summary=before?'不宜明知領票或票數有疑義，先當作沒有問題宣布、再補記。請主席及監票人員當場核對，將異常和實際處理如實記下；不能事後靠改紀錄把票數補平。':'先保全選票、領票或舉證紀錄；如果在場，當場向主席或主持人反映，也可依規定在宣布結果起 15 日內書面向協會提出。';
  add('還未宣布時先核對，不用補造紀錄','由主席及監票人員核對名冊、領票數、票箱及開票結果，記下何時發現、實際票數、在場各方意見與處理經過。正常程序是當場開票、宣布，不自行補發或銷毀選票，也不先認定選舉當然無效。宣布後依法驗簽、包封保管。',a(5),a(25),a(26));
  add('參加選舉的人怎麼提異議','出席參加的會員或代表有異議，可當場向主席或主持人提出，或自結果宣布之日起 15 日內書面向協會提出。主席不記時保留當場反映、送件及收件證明。協會收到書面異議後 15 日內查明並書面回覆；仍有爭議可依法尋求救濟。未出席者不能直接當作適用這個出席者的程序，也不套合作社的 3 日。',a(25));
 }else{
  title='合作社現場選舉：出席與未出席，異議途徑不同';
  summary=personallyAbsent&&!both?'未出席的選舉人或被選舉人，應在會議後 3 日內書面向主管機關提出；郵寄看郵戳。不是從聽說結果或完成報備時重算。':personallyAttended&&!both?'已出席的選舉人或被選舉人，對主席宣布的結果應當場向主席提出；不是等一星期，也不能改用未出席者的 3 日規定。':'對主席宣布的現場選舉結果有異議，出席的選舉人或被選舉人應當場向主席提出；未出席者在會議後 3 日內書面向主管機關提出，郵寄以郵戳為準。';
  add('期限從會議算，不從報備或聽說算','出席者不能事後改用未出席者的期限；未出席者不要只寄給合作社。對選舉結果於會議後才由出席者提出，或未出席者逾期提出，依第 37 條不予受理。若當場曾反映或受阻，保留相關證明請承辦釐清，不先保證受理。',c(37));
  add('留原始憑證，另核是否有權遞補','先保留名冊資格、領票、選票、原始計票和會議紀錄，不曝光整份簽到個資。異議不等於自動重選；7 日通知和候補遞補另有適用條件，不表示 7 日內必須重開、或候補可立即簽文件。',c(7),c(36),c(37));
 }
 return {direct:true,guarded:true,category:'會務｜現場選舉異議',title,summary,steps,refs,ballotIssueContext:{group},questionState:{focus:'verified-ballot-issue-clock'}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedBallotIssueClock=route;
})(typeof window!=='undefined'?window:globalThis);
