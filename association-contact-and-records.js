(function(root){
'use strict';
const law=(p,n,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const ref=(n)=>law('I0050021',n,'個人資料保護法第'+n+'條');
const minutesRef=law('D0020094',12,'人民團體會務輔導辦法第12條：會議紀錄');
const association=/一般(?:協會|人民團體|社會團體)|普通(?:協會|人民團體|社會團體)|協會會員|我們協會/;
const blocked=/公會|工會|合作社|基金會|勞資|外洩|外流|已(?:經)?公開|已上網|舉報|通報|選舉名冊|簽到表已|帳冊|銀行|決算|法院|政黨|醫療|病歷|採購|改選|罷免|政府資訊公開法|聲請閱卷|我的證號是|手機是09[0-9]{8}/;
const own=/自己|本人|我的|我[^。；！？]{0,5}(?:那筆|聯絡|電話|手機|資料)|我自己的/;
const contact=/電話|手機(?:號碼)?|(?:住|地)址|聯絡(?:方式|資料)|個資|個人資料/;
const read=/(?:查(?:閱|看|詢)?|閱覽|看(?:一下)?|確認|核對|取(?:得)?(?:副本|複本))/;
const fix=/(?:更正|改正|更新|修改|補正|改(?:成|我|住|地|自|本|那|回)|(?:住址|地址).{0,10}(?:要改|改成))/;
const third=/別人|其他會員|他人|全體會員|所有會員|全份名冊|整份(?:電話|名冊|聯絡資料|簽到表)/;
const removeThird=/(?:不是|並非|不想|不要|不向)(?:向|找|要|查(?:看|閱)?|縣府|調|拿|要看|協會|的是|會員){0,7}(?:第三人|別人|其他會員|整份(?:名冊|簽到表)|其他資料|別人資料)(?:的)?(?:資料|電話|地址|名單|聯絡資料)?/g;
const noticeOwn=/不(?:是|要|用)向縣府|不是要縣府|不是(?:要|向)政府/;
const assm=/會員(?:(?:（會員代表）|\(會員代表\)|代表))?大會|(?:前次|前一場|上一場|上次|已閉會的)大會|(?:上次|前次|前一場|上一場|昨天).{0,10}大會/;
const board=/理事會|監事會|理監事聯席/;
const rec=/紀錄|記錄/;
const filing=/報備|備查|報(?:主管機關|縣府)|報縣府|紀錄.{0,13}(?:報|何時送|多久送|幾日|幾天)|(?:閉會|散會).{0,14}(?:報|多久|幾日|幾天)/;
function actorFlags(t){
 const m=t.replace(removeThird,'').replace(/(?:不|沒有|並非|不是)(?:要|用|想|再)?(?:更正|修改|改正)(?:手機(?:號碼)?|電話|地址|住址|資料)?(?=>|[,，、；;。]|$)/g,'');
 const chunks=m.split(/[，,、；;。！？!?]/).filter(Boolean);
 let rd=false, fx=false;
 // A first-person subject may carry across its own contact fields, not over explicit third-party clauses.
 for(const c of chunks){
  if(!contact.test(c)||third.test(c)||rec.test(c)&&!own.test(c))continue;
  if(read.test(c)&&!/(?:不要|沒要|不想)(?:再)?(?:看|查|閱覽)/.test(c))rd=true;
  if(fix.test(c)&&!/(?:不|沒有|不是)(?:要|想|再)?(?:更正|改正|修改)/.test(c))fx=true;
 }
 return {rd,fx};
}
function route(input,prior){
 const t=String(input??'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>500||blocked.test(t))return null;
 const reset=/^(?:換題|另問|換新問題|換個問題)/.test(t);
 const continuation=!reset&&/^(?:更正|只更正|補充)/.test(t)&&prior?.scope==='own-contact-and-records';
 const without=t.replace(removeThird,'').replace(/(?:不|不是)向縣府(?:那邊)?(?:申請|要|調|查)?/g,'');
 if(!continuation&&(!association.test(t)||/(?:向|跟|請)縣府.{0,10}(?:調閱|查閱|申請資料)/.test(without)&&!noticeOwn.test(t)))return null;
 if(/(?:不確定|不知道|還不清楚).{0,17}(?:誰持有|哪邊持有|協會或縣府|縣府還是協會)/.test(t))return null;
 const definiteOwn=own.test(without);
 const individual=definiteOwn?actorFlags(t):{rd:false,fx:false};
 const wantsRecords=rec.test(t);
 const a=assm.test(t)&&wantsRecords;
 const b=board.test(t)&&wantsRecords;
 const wantsInspection=wantsRecords&&/(?:看|閱覽|查).{0,19}(?:大會|理事會|會議)(?:的)?(?:紀錄|記錄)|(?:紀錄|記錄).{0,19}(?:可否閱覽|可以查|能不能查|能否查|可不可以看|可查閱)|(?:紀錄|記錄).{0,10}是否都可以查/.test(t);
 const context={
  scope:'own-contact-and-records',
  rd:individual.rd||!!(continuation&&prior.rd&&!/(?:不想|不要|沒有要)(?:閱覽|查|看)/.test(t)),
  fx:individual.fx||!!(continuation&&prior.fx&&!/(?:地址|住址).{0,8}(?:不用|不要|不想)(?:改|更正)|(?:不用|不要|不想)(?:更正|改)(?:我的|本人|自己的)?(?:住址|地址)/.test(t)),
  assembly:a||!!(continuation&&prior.assembly), board:b||!!(continuation&&prior.board),
  filing:filing.test(t)&&wantsRecords||!!(continuation&&prior.filing),
  inspect:wantsInspection||!!(continuation&&prior.inspect),
  protect:(third.test(without)&&/公開|上網|整份|無遮蔽|拿|索取|電話|地址/.test(without)||/(?:聯絡(?:資料|方式)|電話|地址|簽到表).{0,10}(?:整份公開|公布|上網)|(?:整份公開|公開|上網).{0,12}(?:聯絡(?:資料|方式)|電話|地址|簽到表)/.test(without))||!!(continuation&&prior.protect&&!/不要其他會員|不拿他人/.test(t))
 };
 const both=context.rd&&context.fx;
 const recordScope=context.assembly||context.board;
 const mixing=recordScope&&(context.rd||context.fx||context.protect||context.inspect&&context.filing&&context.board);
 if(!both&&!mixing)return null;
 const sections=[];
 if(context.rd)sections.push(['查閱本人的電話或個資','向實際持有資料的協會正式提出。協會受理後 15 日內作成准駁決定；必要時最多延長 15 日，須以書面通知原因。有法定不提供例外時須另核對。']);
 if(context.fx)sections.push(['更正本人的地址或個資','向持有該筆資料的協會說明錯誤並適當釋明。受理後 30 日內作成准駁決定；必要時最多延長 30 日，須以書面通知原因，不是保證在期限內直接改正。']);
 if(recordScope&&context.inspect)sections.push(['會議紀錄是會員查閱權','會員或會員代表可向其協會依法閱覽留存的會議紀錄。查閱不等於可取走無遮蔽的他人聯絡資料、簽名或整本簽到表，亦不等於可以對外公開。']);
 if(recordScope&&context.protect)sections.push(['不要把他人聯絡資料整份公開','單有會員查閱權，不表示可以把姓名、電話、地址、簽名或有身分資訊的完整簽到表上網、任意轉傳或全部交付。依目的範圍提供必要欄位，能不露出的遮蔽；依法應供內部閱覽的內容仍依規定提供，不把遮蔽當成一概拒絕。']);
 if(recordScope&&context.filing){
  if(context.assembly)sections.push(['團體的前次會員（會員代表）大會紀錄','獨立從實際閉會後起算，30 日內報團體主管機關備查；不從會員提出查閱/更正的那天算。']);
  if(context.board)sections.push(['理事會、監事會或聯席會議紀錄','原則自行留存並依法供會員（會員代表）查閱，不套會員大會的 30 日例行報備；個別決議依法另須主管機關或目的事業主管機關核辦時，另附相關文件依規定辦理。']);
 }
 if(context.rd||context.fx)sections.push(['不在這裡貼個資','請用協會正式聯絡管道私下核對身分；不要把完整電話、地址、證件或名冊貼在小屏或公開群組。']);
 if(sections.length<2)return null;
 return {direct:true,guarded:true,category:'一般協會｜本人資料與會議紀錄',title:'本人資料期限與團體紀錄分開算',summary:sections.map(x=>x.join('：')).join(' '),steps:sections,refs:[...(context.rd?[ref(10)]:[]),...(context.fx?[ref(11)]:[]),...(context.rd||context.fx?[ref(3),ref(13)]:[]),...(recordScope?[minutesRef]:[])],ownContactAndRecordsContext:context,questionState:{focus:'own-contact-and-records'}};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedAssociationContactAndRecords=route;
})(typeof window==='undefined'?globalThis:window);
