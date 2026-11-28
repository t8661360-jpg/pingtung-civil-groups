(function(root){
'use strict';
const refs=[
 {title:'公職人員利益衝突迴避法第2、3、5、6、10、14條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0070008'},
 {title:'法務部廉政署｜事前揭露與事後公開表',source:'https://www.aac.moj.gov.tw/6398/6548/6598/6602/625859/'},
 {title:'法務部廉政署｜少額例外與年度加總',source:'https://www.aac.moj.gov.tw/6398/6548/6598/6600/1284980/post'}
];
const labels={grant:'政府補助的關係人揭露',tender:'政府採購或公告交易',private:'只有協會內部會費或私人往來'};
function route(q,p){
 const raw=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const reset=/^(?:換題|新題|另問)(?=$|[,:。，;!?、])/;
 if(reset.test(raw))p=null;
 const t=raw.replace(/^(?:換題|新題|另問)(?=$|[,:。，;!?、])[,.:。，;!?、]*/,'');
 if(!t||t.length>600)return null;
 const pick=t.match(/^櫃檯利衝確認:([a-z]+)$/)?.[1];
 if(pick&&(!p||!labels[pick]))return null;
 const grant=/補助|公開徵件/.test(t), tender=/採購|投標|招標|標租|標售/.test(t), internal=/會費|私人贊助|內部|向會員收費/.test(t);
 const official=/公職|公務員|公所人員|公所主管|機關.{0,12}(?:首長|主管)|縣府.{0,12}(?:主管|評審)|官員|政風|列管|我.{0,10}(?:服務|監督).{0,8}機關/.test(t);
 const relation=/配偶|親屬|親等|關係人|姊姊|姐姐|兄弟|親戚|家屬|本團體監事/.test(t);
 const explicit=/利衝|利益衝突|關係人.{0,12}揭露|揭露.{0,12}關係人/.test(t);
 const officialProcess=/迴避|揭露|評審|評分|經手|簽核|政風|監督機關|少額|公告/.test(t);
 const none=/沒有(?:任何)?政府(?:補助|採購)|非政府(?:補助|採購)|只(?:是|有).{0,18}(?:內部|會員).{0,8}會費|不涉及政府.{0,8}(?:補助|採購)/.test(t);
 const choice=/能.{0,9}選|讓我選|我還不知道是|不確定要選/.test(t);
 const follows=p&&/^(?:更正|補充|那|所以|其實|剛才)/.test(t)&&/(?:揭露|迴避|政風|利衝|少額|政務|公開徵件|申請時要填)/.test(t);
 if(!pick&&!follows&&!(explicit&&(grant||tender||official||internal||relation))&&!(officialProcess&&relation&&(official||grant||tender))&&!(choice&&grant&&tender&&internal))return null;
 const k=pick||(none&&internal?'private':choice&&grant&&tender?'index':grant&&tender?'both':grant?'grant':tender?'tender':follows&&p?.kind&&!['index','private'].includes(p.kind)?p.kind:'index');
 const title={grant:'政府補助：公職迴避與關係人揭露要分開',tender:'政府採購：先核對可交易例外，再填身分揭露',both:'政府補助、採購和協會內部費用，要各自判斷',private:'只有協會內部收會費，不是向機關申請補助或投標',index:'先分政府補助、政府採購，或只是協會內部收費'}[k];
 const summary={grant:'自己不簽核、不經手，也不會自動免除協會的揭露。先分對方是否為法律列管公職人員、協會是否是關係人，以及案件是否向他服務或監督的機關申請。',tender:'先確認這是否為公職人員服務或監督機關的交易、申請方是否為關係人，以及是否屬法定允許的公告程序。不要把「有公開消息」直接當作核准交易。',both:'先把政府補助與公告採購分案核對；個人迴避不能代替團體事前揭露，也不因此讓所有交易合法。純會員會費、私人贊助或印刷委託，要看實際相對人和補助條件，不混算。',private:'如果確實只有協會依章程向會員收費，沒有與該主管服務或監督的機關發生補助或交易，不用把這筆內部會費當成第14條的申請／投標揭露。',index:'三種程序不同。已涉及服務或監督機關、可能的關係人或評分，先保留資料並由原機關政風和業務承辦核對，不要先填成「沒有關係」。'}[k];
 const steps=[];
 if(['grant','tender','both'].includes(k)){
  steps.push(['先查職務和關係，不以頭銜猜測','第2條只列特定公職人員及依法代理期間的人，不是所有公務員或所有主管。配偶、共同生活家屬、二親等內親屬及其擔任負責人、理監事等相類職務的非營利法人、非法人團體或公司，可能是關係人；政府指派等例外另核對。']);
  steps.push(['公職人員知道有利益衝突，立即書面迴避','即使不簽字，仍參與評分、推薦或個案決定可能是在執行職務。適用第6、10條時應書面通知法定機關，停止參與該職務，由代理人接手。這與協會是否能申請、誰應揭露，是三件事。']);
  if(k!=='tender')steps.push(['公開徵件不等於一定可申請','同一服務或監督機關的補助原則上有禁止，先核對第14條但書。依法令公開公平的關係人補助、法定身分補助及經核定符合公共利益例外等，適用條件不同，由原核定機關確認。']);
  if(k!=='grant')steps.push(['公告採購和私人委託別混在一起','檢查該交易是否依法經公告或符合其他例外。協會自己向廠商採購與機關直接採購不同；另看補助條件、實際交易相對人，以及有無其他採購或關係人規則。']);
  steps.push(['符合應揭露情形：申請或投標時填，成立後由機關公開','第14條第2項的義務原則適用第1至3款例外，基於法定身分依法申請的補助除外。應在申請或投標文件據實填身分關係，成立後由機關主動公開；不要假定事後補表等於已履行。若考慮少額例外，先核對單筆與同一機關同一對象的年度累計，不把它當通用免填。']);
 }
 if(k==='private')steps.push(['內部會費照內部章程辦','會費的標準、決議與核備仍看人民團體法、團體章程及原主管機關程序。若同時申請政府補助、投標、或使用補助款委託關係人，應就那一筆另向政風與承辦核對，不把所有款項當同一案。']);
 return {direct:true,category:'協會補助與採購｜公職利益衝突',title,summary,steps,refs,questionState:{focus:'public-conflict-disclosure'},publicConflictContext:{kind:k},...(!pick&&k==='index'?{choiceHeading:'請選目前的交易或收費情況',choices:Object.entries(labels).map(([id,label])=>({label,question:'櫃檯利衝確認:'+id}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports={route};
else root.verifiedPublicConflictDisclosure=route;
})(typeof window==='object'?window:globalThis);
