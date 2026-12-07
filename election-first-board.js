(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const a=n=>ref('人民團體選舉罷免辦法','D0050093',n), c=n=>ref('合作社選舉罷免辦法','D0050022',n);
const tags={assoc:'一般協會／社會團體',coop:'普通合作社'};
function count(x){if(!x)return -1;if(/^\d+$/.test(x))return +x;x=x.replace(/兩/g,'二');const num='零一二三四五六七八九';if(x.includes('十')){const [p,s]=x.split('十');return (p?num.indexOf(p):1)*10+(s?num.indexOf(s):0);}return num.indexOf(x);}
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>500)return null;
 const pick=raw.match(/^櫃檯確認改選首會:(assoc|coop)$/)?.[1];
 const t=(pick?prior?.q??'':raw).replace(/(?:不是|並非)(?:一般|普通)?(?:協會|社會團體|合作社)(?=[，。！？、；:!?,]|$|是|而是)/g,'');
 if(!t||/信用合作社|信合社|公會|工會|農會|漁會|管委會|股東|聯合社|直選理事長|理事長由會員直選|總辭|辭職|臨時動議|補選|罷免|提前改選|任期屆滿還沒改選/.test(t))return null;
 const noChair=/(?:不問|不是要?|不是在|不要|並非要?)(?:當天|隔天|現在)?(?:互選|推選|選)(?:新任?|理監事會)?(?:理事長|主席|召集人)/.test(t);
 if(noChair&&/而是|是開|是問|說明會/.test(t))return null;
 const co=/合作社|社員(?:代表)?大會/.test(t), as=/協會|社會團體|人民團體|會員(?:代表)?大會/.test(t);
 if(co&&as&&!/(?:拿|照|套|跟)(?:一般)?人民團體/.test(t))return null;
 const election=/(?:改選|選出|選完|當選|選了|投出).{0,14}(?:理事|監事|理監事)|(?:理事|監事|理監事).{0,8}(?:改選|選出|選完|當選)|(?:大會|散會|閉會).{0,6}(?:改選|剛選|選理事|選監事|選理監事)/.test(t);
 const first=/(?:第[一1]次|第一場|首場|第一屆第一場).{0,5}(?:理事會|監事會)|(?:互選|推選|選|推出)(?:新任?)?(?:理事長|監事會召集人|監事會主席|理事會主席|主席)|(?:剛改選|改選後|剛選完).{0,24}(?:理事會|監事會)|(?:同一天|當天|當日|隔天|同日|當晚|接著).{0,10}(?:開|召集)(?:理事會|監事會)/.test(t);
 const timing=/天|日|散會|閉會|當晚|通知|沒來|缺席|用印|人數|任期|生效|接著|同意|隔週|過半|只來|只到|開得成/.test(t);
 const follow=!pick&&!co&&!as&&prior?.group&&/^(那|所以|更正|其實|補充|原來|後來)/.test(t)&&timing&&/(?:通知|都同意|來[數0-9一二三四五六七八九十]|到[數0-9一二三四五六七八九十]|新任期|流會|理事長|用印|選主席)/.test(t)&&!/換題|另問|新題|一個月|聘用|勞保/.test(t);
 if(!pick&&!follow&&!(first&&timing&&(election||/(?:第[一1]次|首場)(?:理事會|監事會)/.test(t))))return null;
 const group=pick||(co?'coop':as?'assoc':follow?prior.group:null);
 const K='[0-9零一二兩三四五六七八九十]{1,3}';
 const missingNow=/(?:原通知|通知單|原本|大會通知).{0,10}(?:沒寫|漏寫|沒有列|沒列|沒一併|未列|未寫|只寫大會)|沒有在大會通知/.test(t)&&!/不是沒通知/.test(t);
 const newNotice=/不是沒通知|本來就有通知|通知.{0,10}(?:有列|有寫|一併寫|寫大會|寫了)/.test(t);
 const missing=missingNow||follow&&!newNotice&&prior.missing===true;
 const same=/當天|當日|當晚|同一天|同日|開完就|散會就|一散會|投完接著|大會.{0,8}接著/.test(t)||follow&&prior.same&&!/隔天|第[二三四五六七八九十0-9]+天|另外一天/.test(t);
 const consentFail=/沒同意|未同意|不同意|反對同日|沒答應/.test(t)&&!/不是沒同意/.test(t);
 const totalNow=count(t.match(new RegExp('('+K+')[名個位](?:新任)?理事'))?.[1]??t.match(new RegExp('理事(?:有|共|一共)?('+K+')[人位名]'))?.[1]??t.match(new RegExp('('+K+')[個人位名]都同意'))?.[1]);
 const total=totalNow>0?totalNow:follow?prior.total??-1:-1;
 const present=count(t.match(new RegExp('(?:只來|只有|只到|實到|到場|來了)('+K+')[個人位名]'))?.[1]??t.match(new RegExp('('+K+')[個人位名](?:理事)?(?:有到|出席|來了)'))?.[1]);
 const need=total>0?Math.floor(total/2)+1:0;
 const below=need>0&&present>=0&&present<need&&!/監事(?:會)?(?:只來|只有|只到|實到|到場)/.test(t);
 const quorum=below?'若應出席理事是 '+total+' 名，至少要 '+need+' 名；實到 '+present+' 名，不能成會，也不能把這次互選當成已完成。':'兩場各算各的應出席人員和實際出席；同意同日開會不等於有出席，也不等於投票。';
 const steps=[], refs=[];const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 let summary;
 if(!group){
  summary='改選後第一次開理事會、監事會的規則，要視團體類型。先確認您是哪一種，才不會把「開會期限」和「通知期限」混在一起。';
 }else if(group==='assoc'){
  summary=(below?quorum:same&&missing?'不能直接接著開：大會當天要加開改選後的第一次理事會或監事會，原本的大會通知就要一併寫明。':same&&consentFail?'先別在大會當天開。如果依法令或章程，不必出席大會也可能當選，就要有全體當選理事、監事同意，才可以使用同日例外。':same?'不是大會一散會就一定可以開。先查大會通知、有無需要全體同意，再看各場是否達成會門檻。':'通常從會員（代表）大會閉會後第 7 天起至第 15 天內，分開開第一次理事會和監事會。');
  add('先查原通知，再看同日例外','同日開會須在召開大會時一併通知。若法令或章程允許未出席大會的人當選，同日開會另須經全體當選理事、監事同意，不是只有出席者同意就好。'+(missing&&same?'這次原通知沒列，不能靠散會後補宣布取代。':''),a(12));
  add('同意、出席、選出職務是三件事',quorum+'依法由有權理事互選理事長；設常務理事者，原則上從常務理事中選。監事另外開監事會；例如常務監事有三人以上，由常務監事互推召集人。',a(20),ref('人民團體法','D0050091',17));
  add('重約首會，不要先把流會當作新任期','不能合法同日開會，就由原任理事長、監事會召集人依第 12 條在閉會後第 7 至第 15 天分別召集；無法依期開會，可報主管機關核准延長，逾期不召集另有法定召集方式。理監事任期由本屆第一次理事會實際依規召開日起算，不是大會選出日或送備查日；若未開成，不要以這次互選結果用印。主管機關已核准章程例外的國際性社會團體另依規定。',a(12),a(28));
 }else{
  summary='普通合作社不套用一般協會閉會後第 7 天起的規定。原任理事會主席與監事會主席，要在各自理監事選出後 15 日內分別召集互選會議。'+(below?quorum:'同日能不能排，要另外核對選舉公告、書面通知和各場出席，不能只看 15 日內。');
  add('先核對通知和召集','合作社選舉有選舉日 7 日前的公告、書面通知及報主管機關備查規定；這是事前通知，不是選出後等 7 天才開。不要臨時宣布就續開；要排在同日，先確認當次兩場選舉如何合法通知、章程與實際召集。逾期不召集，依法由得票最多的相應理事、監事召集。',c(6),c(18));
  add('各會各自算，不借人',quorum+'互選主席第一輪以得票超過出席人數半數者當選；無人過半，由得票最多及次多者再投。不能拿一般協會的同日同意或任期規則直接套算。',c(3),c(6));
 }
 return {direct:true,category:'改選｜第一次理事會與監事會',title:'改選後何時可以開第一次理事會、監事會？',summary,steps,refs,firstElectionBoardContext:{q:pick?prior.q:raw,group,same,missing,total},questionState:{focus:'cross-first-election-board'},...(!group?{choiceHeading:'您的團體是哪一種？',choices:Object.entries(tags).map(([k,label])=>({label,question:'櫃檯確認改選首會:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedFirstElectionBoard=route;
})(typeof window!=='undefined'?window:globalThis);
