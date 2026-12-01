(function(root){
'use strict';
const units='零一二三四五六七八九';
const digits='[0-9零〇一二兩三四五六七八九十]{1,3}';
function value(x){
 if(!x)return null;if(/^\d+$/.test(x))return +x;
 x=x.replaceAll('兩','二').replaceAll('〇','零');
 if(x.includes('十')){const [a,b]=x.split('十');return (a?units.indexOf(a):1)*10+(b?units.indexOf(b):0);}
 return x.length===1?units.indexOf(x):null;
}
const law=(name,code,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
function chairVote(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>185||/合作社|社員|信合社|農會|漁會|工會|公會|公司|股東|管委會|區分所有權|罷免/.test(t))return null;
 if(/選.{0,3}常務(?:理事|監事)|常務(?:理事|監事).{0,2}選舉/.test(t)&&/同票|平手|票數(?:相等|一樣|相同)/.test(t))return null; /* 交叉巡檢第14輪：選常務理事同票交給 round-fixes 的抽籤答案（選罷辦法§15） */
 if(!/理事長|主席|會長/.test(t)&&/(?:理監事|理事|監事)(?:選舉|改選)|選(?:理事|監事)/.test(t)&&/同票|平手|票數(?:相等|一樣|相同)/.test(t))return null; /* 交叉巡檢第21輪：理監事（非理事長）選舉同票交給 round-fixes 的抽籤答案（選罷辦法§15） */
 const chair=/主席|理事長/.test(t), board=/理事會|理監事聯席/.test(t);
 const tie=/可否同數|同票|平手|票數(?:相等|一樣|相同)|(?:同意|贊成)票.{0,8}(?:一樣|相同)|[0-9一二兩三四五六七八九十]+票(?:比|對)[0-9一二兩三四五六七八九十]+票|[0-9一二兩三四五六七八九十]+票(?:同意|贊成)[^。]{0,8}(?:反對|不同意)/.test(t);
 const wants=/不投|沒投|要投|投一票|投票權|再投|補投|表決權|同數時誰決定|平手怎麼辦|票怎麼算/.test(t);
 const election=/互選理事長|改選理事長|選舉理事長|選理事長|(?:理事|監事)選舉/.test(t);
 const ordinary=/一般議案|一般提案|普通議案|決議|支出|表決案/.test(t);
 const meetings={title:'內政部《會議規範》第19、58條',source:'https://ws.moi.gov.tw/001/Upload/OldFile/civil_law_file/%E6%9C%83%E8%AD%B0%E8%A6%8F%E7%AF%84.pdf'};
 const adoption={title:'內政部：團體議事規則與採用《會議規範》',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256736'};
 const hierarchy={title:'內政部：《人民團體法》第29條優先於《會議規範》',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256686&sms=12360'};
 const electionSource=law('人民團體選舉罷免辦法','D0050093',15);
 const elec=['選舉理事長同票不是一般議案平手','依人民團體選舉罷免辦法第15條，選舉同票採抽籤，不是由主席補投一票。當選人不在場，或唱名三次仍不抽籤，才由會議主席或主持人代為抽定。'];
 if(election&&tie&&!ordinary)return {direct:true,category:'人民團體選舉',title:'理事長選舉同票：抽籤，不由主席補投',summary:'互選理事長同票時，按選舉規定抽籤，不是一般議案的表決規則。',steps:[elec],refs:[electionSource,law('人民團體法','D0050091',17)]};
 if(!chair||!(board||ordinary||(tie&&/已(?:經)?(?:投|算在)|再投|加投/.test(t)))||(!tie&&!wants))return null;
 const already=/(?:已經|已|先).{0,5}(?:投了|投票|算在(?:同意|贊成|反對)票|投(?:同意|贊成|反對))/.test(t);
 const absent=/(?:還|尚)?(?:沒|未)投|不投票|不參與表決/.test(t)&&!already;
 const present=value(t.match(new RegExp('理事會(?:開會)?('+digits+')人出席|('+digits+')人(?:實際)?出席'))?.slice(1).find(Boolean));
 const total=value(t.match(new RegExp('(?:共|總共|有)?('+digits+')名(?:現任)?理事'))?.[1]);
 const votes=t.match(new RegExp('('+digits+')票(?:贊成|同意)[，,、]?('+digits+')票(?:反對|不同意)'))||t.match(new RegExp('('+digits+')票(?:比|對)('+digits+')票'));
 const yes=votes?value(votes[1]):null,no=votes?value(votes[2]):null;
 const needed=present?Math.floor(present/2)+1:null;
 const sample=present&&yes!==null&&yes===no&&yes>0&&yes+no<=present&&(!total||present<=total)?[
  '用您提供的票數看',
  (total&&present<=Math.floor(total/2)?'本例只出席'+present+'人，連理事過半數的出席門檻都沒到，不能作成決議。':'按一般二選一議案的過半門檻，出席'+present+'人至少需'+needed+'票同意；目前'+yes+'票同意、'+no+'票反對，沒有過半。'+(absent&&yes+no<present?'若主席有權投且適用規則准許其投票，加一票後是'+(yes+1)+'票'+(yes+1>=needed?'，才達過半。':'，仍未達過半。'):''))]:null;
 return {direct:true,category:'人民團體會務說明',questionState:{focus:'compound'},
 title:already?'理事長已投票，不能再投第二票破平手':'理事會一般議案：主席是否投票與同票門檻分開看',
 summary:already?'不能。已投過一票的主席，不得再因平手加投第二票；仍以合法票數與適用門檻判定。':'平手不等於通過，主席也不必然有決定票。先看章程或採用的議事規則，且最後仍須符合《人民團體法》第29條的出席及同意門檻。',
 steps:[
  ['主席不投票與同數的處理','若團體已有效採用內政部《會議規範》，第19條原則上主席不參與表決。一般議案可否同數時，尚未投票且具投票資格的主席，可依該規範投同意一票，或不投；若不投，依第58條為否決。這不是每個協會自動適用的規則，也不是第二票的權利。'],
  ['法律門檻不能用議事規則取代','人民團體法第29條要求理事過半數出席，再依議案適用出席人數過半數或較多數的同意規則。同意與反對平手不能直接算通過；適用過半時，即使依規則加了一票，還是要重新確認同意票是否超過實際出席人數半數。有特別法定門檻則從其規定。'],
  ...(sample?[sample]:[]),
  ...(election?[elec]:[])
 ],refs:[law('人民團體法','D0050091',29),meetings,adoption,hierarchy,...(election?[electionSource]:[])]};
}
function tieDispatch(q){
 const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
 if(t.length>260||/合作社|社員|信合社|農會|漁會|工會|公會|公司|股東|管委會|區分所有權|罷免|公職選舉/.test(t))return null;
 if(!/同票|平手|同數|票(?:數)?(?:相等|一樣|相同)|(?:一半|半數)贊成.{0,5}(?:一半|半數)反對/.test(t))return null;
 const qNo=t.replace(/(?:還)?不是(?:在|要|投)?(?:選舉|選理事長|選會長|選理監事|選理事|選監事|議案(?:表決)?|提案(?:表決)?)/g,'').replace(/(?:不|沒有)是(?:互選|改選)理事長/g,'');
 const grouped=/協會|社會團體|人民團體/.test(t);
 const marker=t.match(/^確認協會同票類型[:：](board|motion|assembly|chair)$/)?.[1];
 const ordinary=marker==='board'||/理事會|監事會/.test(qNo)&&/不是(?:在)?選舉|(?:例行|一般|普通).{0,5}(?:理事會|監事會|議案|提案)|(?:案子|議案|提案|決議).{0,7}(?:通過|算過)|(?:一半|半數)贊成/.test(t)&&!/互選理事長|選舉理事長|大會.{0,9}選理/.test(qNo);
 const assemblyMotion=marker==='motion'||/會員(?:代表)?大會/.test(qNo)&&/不是(?:在)?選舉|一般議案|普通議案|(?:案子|議案|提案).{0,7}(?:通過|算過)|(?:一半|半數)贊成/.test(t)&&!/選理事|選監事|選理監事/.test(qNo);
 const votedAssembly=marker==='assembly'||/(?:先選|只選|在選)(?:理監事|理事(?!長)|監事)|(?:會員(?:代表)?大會|會員大會).{0,15}(?:理監事|選理事(?!長)|選監事|最後一席)|(?:候補(?:理事|監事)|理事(?:候選人|剩一席)).{0,14}(?:同票|票數)/.test(qNo);
 const electedChair=marker==='chair'||/(?:互選|選舉|改選)理事長/.test(qNo)&&/離場|離席|不想當|放棄|不參選|唱票/.test(t);
 const data=(title,summary,steps,refs,extra={})=>({direct:true,title,summary,steps,refs,category:'協會會務｜同票分流',questionState:{focus:'cross-association-tie',domain:'association-tie-dispatch'},...extra});
 const el=law('人民團體選舉罷免辦法','D0050093',15),rec=law('人民團體會務輔導辦法','D0020094',12),quorum=law('人民團體選舉罷免辦法','D0050093',20);
 if(assemblyMotion&&!votedAssembly&&!electedChair)return data('會員大會一般議案平票：不算通過','一般議案贊成、反對各半，不是選人，不能靠抽籤決定，也沒有較多數。',[
 ['先核大會出席，再看通過門檻','依人民團體法第27條，一般協會會員（代表）大會原則要過半數出席，決議採出席者過半或較多數；如修章、除名、罷免、處分財產、解散等法定重大事項，另依特別門檻。把實際出席與表決結果如實記錄。']
 ],[law('人民團體法','D0050091',27),rec]);
 if(ordinary&&!electedChair&&!votedAssembly)return data('理監事會一般議案平票：不能算通過，也不抽籤','贊成、反對各半，沒有超過半數，也沒有比較多，不算通過。這是對議案表決，不是選人。',[
 ['先看出席，再看票數','依人民團體法第29條，理事會或監事會要有過半數出席，再依議案採出席人數過半數或較多數；另有特別門檻從其規定。把出席及票數記入會議紀錄。'],
 ['主席不能投第二票','若主席是有表決權的出席人而且還未投票，先查團體有效採用的議事規則，再按實際票數重算。主席已投就不能再投；不因採會議規範而降低法律門檻。']
 ],[law('人民團體法','D0050091',29),rec,{title:'內政部函：人民團體法第29條優先',source:'https://www.moi.gov.tw/News_Content.aspx?n=14119&s=256686&sms=12360'}]);
 if(votedAssembly&&!electedChair)return data('會員大會選理監事同票：先核票，確認同票才抽籤','這是在選理監事，不是互選理事長。確認最後一席確實同票後抽籤，不能交理事會另選，也不因同票就重投。',[
 ['唱票或登錄有疑義，先核原票','由會議主席及選務人員核對開票結果並記錄更正和異議。確認有效票仍同票才抽；當事人不在場，或在場唱名三次仍不抽，由會議主席或主持人代抽。'],
 ['把當選和候補順序記清楚','依應選名額及有效得票排序。紀錄載明職稱、票數、同票名次、代抽及抽籤結果；依選務保存規則留存選票。']
 ],[el,rec]);
 if(electedChair&&!votedAssembly)return data('互選理事長同票：釐清出席和放棄當選，再抽籤','先確認會議和票數有效。真正同票才抽籤；有人選前說不想當，或有人中途離開，都不等於另一人直接當選。',[
 ['離席與出席人數','保留簽到和紀錄。依法有人提出清查、現場多數通過並清點後，若已低於法定成會人數，主席應即宣布散會，不能以抽籤取代法定出席門檻。'],
 ['誰主持、誰負責監票','先核對這次理事會由誰依法或依章程召集、主持，以及依法選定的選務人員，不要因候選人離席就臨時指定他人取代整套程序。不要把召集、主持、監票與代抽當成同一個身分。'],
 ['同票及就任前放棄','符合選舉程序且確實同票時，依第15條抽籤；不在場或唱名三次仍不抽時，由會議主席或主持人代抽。當選人可以當場放棄，也可在就任前書面提出。不要把選前口頭意向當成當選後的正式放棄。']
 ],[law('人民團體法','D0050091',17),law('人民團體選舉罷免辦法','D0050093',12),el,quorum]);
 if(grouped&&(/票數一樣|同票|平手/.test(t))&&!/選(?:舉|理事長|理監事|理事|監事)|理事會|監事會|議案|提案|候補|罷免/.test(qNo)){
  return data('協會遇到同票：先分選舉或議案','選人與決定一件事，平票的處理不一樣。',[],[el,law('人民團體法','D0050091',29)],{choiceHeading:'這次同票發生在哪個場合？',choices:[
  {label:'理監事會的普通議案',question:'確認協會同票類型:board'},
  {label:'會員大會的一般議案',question:'確認協會同票類型:motion'},
  {label:'會員大會選理監事',question:'確認協會同票類型:assembly'},
  {label:'理事會互選理事長',question:'確認協會同票類型:chair'}
  ]});
 }
 return null;
}
function chairQuorum(q,held){
 const entered=String(q||'').normalize('NFKC').replace(/\s/g,'');
 const negativeChair=/(?:並非|不是|並不是|不在|沒有(?:在|要)?|沒(?:有)?要|不打算|非)(?:要|在|進行|打算|辦理)?(?:互選|推選|改選|選出|選舉|選|推)(?:新任|新一屆|新任的)?理事長/;
 const negativeChairGlobal=new RegExp(negativeChair.source,'g');
 const follow=held&&!negativeChair.test(entered)&&entered.length<=72&&!/換(?:一|別)|另一(?:件|題)|會員(?:代表)?大會|監事(?:會)?(?:辭職|辭任)|聯席/.test(entered)&&
  /^(?:(?:那|如果|所以|更正|補充|我是說|我想問)|只有)/.test(entered)&&
  /遞補|旁聽|列席|本人到|過半|湊|協會|出席|委託|印鑑/.test(entered);
 const t=follow?held+'；'+entered:entered;
 if(t.length>300||/合作社|社員|信合社|農會|漁會|工會|公會|公司|股東|管委會|區分所有權|罷免|聯席會/.test(t))return null;
 const base=t.replace(/(?:不是|並非|不在|不要)(?:要|在)?(?:選會員代表|選理事(?!長)|會員(?:代表)?大會)/g,'').replace(negativeChairGlobal,'');
 const wantsChair=/(?:互選|推選|改選|選出|選舉|選|推)(?:新任|新一屆|新任的)?理事長/.test(base);
 if(negativeChair.test(entered)&&!wantsChair&&/(?:一般|我們)協會|社會團體|一般理事會/.test(entered)&&/理事會/.test(entered)&&/委託|代理|代投/.test(entered)&&/到|成會|表決|出席/.test(entered)){
  const n='('+digits+')', u='(?:位|人|個|名)';
  const members=entered.match(new RegExp('理事(?:會|共|有)?'+n+u+'(?:有|只有|僅)?(?:本人|親自)?(?:到(?:了)?'+n+u+'|'+n+u+'(?:本人|親自)?(?:到|來|出席))'))
   ||entered.match(new RegExp(n+u+'(?:現任|在任)?理事[，,]?(?:只有|只|有)?'+n+u+'(?:本人|親自)?(?:到|來|出席)'));
  const all=members?value(members[1]):null, seen=members?value(members[2]||members[3]):null;
  const sound=all>0&&seen>=0&&seen!==null&&seen<=all;
  const math=sound?' 如果應出席理事是'+all+'位，至少要'+(Math.floor(all/2)+1)+'位本人出席；你給的'+seen+'位'+(seen*2<=all?'沒有過半，不能表決或記成通過。':'達人數門檻，但仍要核合法通知及票數。'):' 先確認依法應出席的理事總數與實到人數；未超過半數，不能表決或寫成通過。';
  return {direct:true,category:'協會會務｜理事會成會與代理',title:'一般理事會：理事過半數親到才能表決，不能以代理湊人',
   summary:'既然這場不是選理事長，就按一般理事會程序。理事不能委託他人代出席或代投；委託書不能加到出席人數。'+math,
   steps:[['先核本人出席，再算決議','按合法的在任名冊與本人簽到查成會。若不成會，據實記錄並依程序另行召集，不把未表決事項寫成通過。成會後，再依章程或適用法令核對該議案需要的票數。']],
   refs:[law('人民團體法','D0050091',29),law('人民團體法','D0050091',31),law('人民團體會務輔導辦法','D0020094',16)],questionState:{focus:'cross-association-board-non-election'}};
 }
 const board=/理事會|(?:新任|新|當選)理事.{0,10}(?:推|選)理事長|理事當選.{0,9}(?:位|名|人)(?:來|到)|理事.{0,9}(?:親自|本人|出席|旁聽|沒到|只到)/.test(base);
 if(!wantsChair||!board||!/候補理事|候補.{0,6}(?:算|旁聽|列席|遞補)|監事.{0,14}(?:算|湊|投|列席|旁聽|主持)|委託|代投|過半|成會|出席門檻|出席.{0,5}(?:夠|人數)|理事.{0,12}(?:到|出席).{0,5}[0-9一二兩三四五六七八九十]/.test(base))return null;
 const n='('+digits+')';
 const total=value(base.match(new RegExp('(?:理事共有|理事共|理事有|理事)'+n+'(?:個|位|名|人)'))?.[1]
  ||base.match(new RegExp(n+'(?:個|位|名|人)(?:現任)?理事(?:當選|[，,：:。])'))?.[1]);
 const actual=value((base.match(new RegExp(n+'(?:人|位|個|名)(?:現任)?理事(?:本人|親自)?(?:出席|到場|到[，,。；]|來[，,。；])'))
  ||base.match(new RegExp('理事(?:共有|共|有)?'+digits+'(?:人|位|個|名)(?:當選)?(?:只|才|實際)?(?:到|來|出席)(?:了)?'+n+'(?:人|位|個|名)'))
  ||base.match(new RegExp(digits+'(?:人|位|個|名)(?:現任)?理事(?:當選)?[，,]?(?:只有|僅有|才有)'+n+'(?:人|位|個|名)(?:理事)?(?:本人|親自)?(?:來|出席|到)')))?.[1]);
 const rosterUnclear=/缺額|缺一|出缺|辭職|辭任/.test(base);
 const shortOf=total>0&&actual>0&&actual<=Math.floor(total/2)&&!rosterUnclear;
 const first=/大會.{0,16}(?:才|剛|已)?選完|第(?:一|1)次理事會|第(?:一|1)場|理監事改選後|大會.{0,15}(?:過兩天|兩天後|閉會)/.test(base);
 const tie=/同票|平手|(?:票數|得票)(?:一樣|相同)/.test(base);
 const bank=/銀行|印鑑|印章|換章|領款/.test(base);
 const note=total>0&&actual>0&&actual<=total&&!rosterUnclear?' 若依法確認應出席理事是'+total+'人，至少要'+(Math.floor(total/2)+1)+'位理事親自出席；目前'+actual+'人'+(shortOf?'沒有過半，不能選。':'人數達門檻，仍須核對召集和選舉程序。'):' 應出席理事人數不明或有缺額時，先核對章程、在任名冊及遞補是否生效，不先算已成會。';
 return {direct:true,category:'協會會務｜理事會選理事長',questionState:{focus:'cross-association-chair-quorum'},associationChairQuorumContext:t.length<=220?t:null,
  title:'選理事長：理事要親自出席且過半，不能借票湊人數',
  summary:'這是理事會選理事長，不是會員大會選理監事。理事不能委託代投；列席的監事和未依法遞補的候補理事，都不算理事會的出席人數，也不能以列席身分投票。'+note,
  steps:[
   ['先核對出席，再投票','先分開登記有資格的理事及旁聽者。理事和監事依法定額、為奇數；如果名冊或缺額有疑問，別把章程名額、現任及候補直接加總。未達成會門檻不要投票或寫成已通過，如實記下到場人數和未成會的情況。'],
   ['誰能選理事長','由理事投票。有常務理事時，在常務理事中選舉；沒有常務理事時，由理事互選。主持原會議不會因此取得投票權。'],
   ...(first?[['改選後第一次理事會','原則在會員大會閉會後第七天到第十五天分別召開理事會、監事會。大會當日開會有事先通知等條件及限制，不能套到閉會後兩天。時限內不能召開，向主管機關申請核准延長，不宜自行等到月底再補。']]:[]),
   ...(tie?[['真正同票才抽籤','先確認成會和有效選票，仍同票才依選舉規定抽籤，不是給舊理事長多投一票。']]:[]),
   ...(bank?[['銀行印鑑等合法選出再辦','未合法選出並確認代表權、交接與銀行要求的文件前，不能用未成會或未通過的選舉結果去換印鑑或辦帳戶異動。']]:[])
  ],
  refs:[law('人民團體法','D0050091',17),law('人民團體法','D0050091',29),law('人民團體法','D0050091',31),law('人民團體選舉罷免辦法','D0050093',20),law('人民團體會務輔導辦法','D0020094',9),law('人民團體會務輔導辦法','D0020094',12),...(first?[law('人民團體選舉罷免辦法','D0050093',12)]:[]),...(tie?[law('人民團體選舉罷免辦法','D0050093',15)]:[])]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={chairVote,tieDispatch,chairQuorum};return;}
root.verifiedAssociationChairVote=chairVote;
root.verifiedAssociationChairQuorum=chairQuorum;
root.verifiedAssociationTieDispatch=tieDispatch;
})(typeof window!=='undefined'?window:globalThis);
