(function(root){
'use strict';
const num='([0-9一二兩三四五六七八九十]{1,3})', unit='(?:位|名|人|個(?:人)?)';
const read=(q,patterns)=>{for(const pattern of patterns){const m=q.match(new RegExp(pattern));if(!m)continue;const x=m[1];if(/^\d+$/.test(x))return +x;const digit=c=>({一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}[c]||0);if(x.includes('十')){const [a,b]=x.split('十');return (a?digit(a):1)*10+digit(b);}return digit(x);}return null;};
const assoc=/(?:一般|普通)(?:協會|社會團體|社團)|(?:咱|我們的?)協會/;
const exclude=/工會|公會|商業會|工業會|合作社|社區發展協會|財團法人|法人登記|監察人|聯席|監事會召集人(?:辭|請辭)|常務監事(?:辭|請辭)|辭理事|理事長|罷免|除名|解散|個資|決算|各場|兩(?:個|家)團體|補選理事|扣除特定席次|利害關係/;
const law=(name,p,n)=>({title:name+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
function proceduralResignation(q){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非|不問)(?:要|在問|要問)?(?:罷免)?理事長(?:要下台|下台|請辭|辭職)?(?=[,;、。!?]|而|$)/g,'').replace(/(?:不是|並非)(?:商業同業公會|商業公會|工會|公會)(?=[,;、。!?]|而|$)/g,'');
 if(t.length>405||!/(?:協會|社會團體)/.test(t)||!/監事/.test(t)||/工會|公會|商業會|工業會|合作社|社區發展協會|財團法人|法人登記|監察人|罷免|除名|解散|總辭|監事會召集人|常務監事|理事任期|補選理事/.test(t))return null;
 const formal=/自(?:願|請)|自己.{0,12}(?:不做|辭|寫)|書面.{0,7}(?:辭|請辭)|辭呈|辭職書/;
 const hasVol=formal.test(t)&&/辭職|辭任|辭呈|請辭|不做/.test(t)&&!/(?:我|他|本人|監事)(?:也)?(?:沒有|沒|未|並未)(?:主動|自願|自請)(?:提)?辭職/.test(t);
 const absence=/(?:連續|連著|連兩次)[二兩2]?(?:次)?(?:都)?(?:無故|沒有正當理由).{0,10}(?:缺席|沒到|不來|未到|未出席)|連續[二兩2]次.{0,9}(?:缺席|沒到|不來|未到|未出席)/.test(t)&&!/不是連續|並非連續/.test(t);
 const properLeave=/(?:正當理由|合法).{0,6}請假|請假.{0,8}正當理由/.test(t);
 if(!hasVol&&!absence&&!properLeave)return null;
 if(/(?:全體|現任|在任|實到|應出席|同意|贊成)[0-9一二兩三四五六七八九十]+(?:位|名|人|票)|[0-9一二兩三四五六七八九十]+(?:位|名|人|票)(?:親自出席|出席|到場|同意|贊成)/.test(t))return null;
 if(/理事(?:另|也|甲|乙|自己).{0,9}(?:辭職|不做)|一位理事.{0,9}自請辭職/.test(t))return null;
 const steps=[];
 if(hasVol)steps.push(['主動請辭','監事以書面提出辭職。光是會長簽收、批示，或理事會同意，都不能代替監事會決議；依法經監事會決議准辭後解任，於會員（代表）大會報告。']);
 if(absence||properLeave)steps.push(['視同辭職是另一種情形',properLeave?'其中一次有正當理由請假，就不符合連續兩次無故缺席；不能只憑這兩次缺席把監事當成辭職。':'先用開會通知、出缺席和請假紀錄查明，確實連續兩次無故缺席才符合視同辭職；有請假的情況先核對是否具正當理由，依法仍須由監事會決議後解任。']);
 steps.push(['真的出缺才遞補、再報異動','候補監事依序遞補；尚未正式遞補，不能當監事簽到或表決。選任職員簡歷冊或負責人名冊如實際異動，依法於異動後30日內報主管機關核備；這不是把每一場監事會紀錄一律套大會的30日。']);
 const summary=(hasVol?'會長簽收辭呈不等於解任；監事提出書面辭職，須經監事會決議准辭。':'')+(properLeave?' 有正當理由請假的那次不能算無故缺席。':absence?' 連續兩次無故缺席與自願書面辭職是兩件事，依法視同辭職後也要由監事會決議。':'');
 return {direct:true,guarded:true,title:'監事辭職要由監事會決議，候補不能先投票',category:'一般協會｜監事請辭與遞補',summary:summary.trim(),steps,
 refs:[law('人民團體法','D0050091',23),law('人民團體法','D0050091',31),law('人民團體法','D0050091',54),law('人民團體會務輔導辦法','D0020094',9),law('人民團體選舉罷免辦法','D0050093',27)],questionState:{focus:'compound'}};
}

function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/个/g,'個').replace(/\s/g,'');
 const t=raw.replace(/(?:不是|並非|不問)(?:要問|在問)?(?:理事長|理事)(?=也不是|也並非|[，,;、。!?]|而是|$)/g,'').replace(/(?:不是|並非|不問)(?:要問)?(?:商業同業公會|商業公會|同業公會|工業同業公會|公會)(?=[,;、。!?]|而是|$)/g,'');
 if(!t||t.length>290||exclude.test(t))return null;
 const totalReply=prior?.group==='ordinary-supervisor-resignation'&&prior.total===null&&/^(?:補充[:：,]?)?(?:現在|目前|現任|在任|應出席|全部|總共|監事){1,4}(?:總數|總共|一共|共有|有|是|為)?[0-9一二兩三四五六七八九十]{1,3}(?:位|名|人|個)(?:監事|在任)?[。.!！]?$/.test(t);
 const follow=prior?.group==='ordinary-supervisor-resignation'&&/^(?:同樣|同一|更正|補充|剛才)/.test(t)&&!/另(?:一|問)|換(?:新|一|個)?題|不同團體/.test(t);
 const carry=follow&&/其他照舊|同一|同樣|不變|只更正|只改/.test(t);
 if(/(?:多名|多位|好幾個|兩名|兩位|兩個|二名|二位|全體|全數|全部)監事(?:都|同時|一同|集體|書面)?(?:辭|請辭)|監事(?:集體|總)?總辭/.test(t))return null;
 const act=/監事/.test(t)&&/(?:辭職|辭呈|請辭|辭任|准辭|不做(?:了)?)/.test(t);
 const voting=/到[場會齊了]|到[1-9一二兩三四五六七八九十]|成會|實到|只來|只見|出席|按訊息|群組|表決|解任|准辭|投票/.test(t);
 if(!(assoc.test(t)&&act&&voting||follow&&voting||totalReply))return null;
 const headcount=t.replace(/(?:這|其中|只有|僅有|僅)?(?:一|1)(?:名|位|個|人)監事(?!會召集人)(?=(?:本人|已經|已|要|想|提出|交了|遞了|書面|寫了){0,3}(?:辭|請辭)|不做)/g,'').replace(/(?:准|准予|同意|處理(?:其中)?|其中)(?:這|一|1)(?:名|位|個|人)監事/g,'');
 const missingTotal=/(?:不清楚|不知道|沒有說|沒說|未說|不確定)(?:現在|本屆|正式|在任|監事|應出席|目前|出席|全部|的){0,5}(?:總數|總共有幾|有幾|幾位)|(?:監事|在任).{0,5}總數(?:不清楚|不確定|不知道|未說|未知)/.test(t);
 const total=(missingTotal?null:read(headcount,['(?:全體|全部|合計|總共|在任|現任|應出席|現在|目前)(?:監事|在任|總數){0,3}(?:共|合計|共有|總數|仍有|仍|有|是|為)?'+num+unit,'(?:^|[，,;、。!?])'+num+unit+'(?:在任|現任)(?=監事|實到|只來|親自|[，,;、。!?]|$)','監事(?:總共|一共|總數|共有|有|本屆|共|現任)?'+num+unit,'(?:全體|全部|共有|總共|在任|現任|法定|應出席)?'+num+unit+'(?:在任|現任)?監事(?!會召集人)'])??(carry?prior.total:null));
 const present=read(t,['(?:親自到(?:了)?|當日實到|當天實到|實到|只來|只到|到場(?:了)?|(?:實際)?出席(?:有|是)?)'+num+unit+'(?=[,;、。!?]|$|親自|另|當中|其中|都|且|'+num+'(?:票|人|位|名))',num+unit+'(?:親自|實際)?(?:出席|實到|到場|有到|來(?:了)?|到(?:了)?)(?=[,;、。!?]|$|但|還|一|有|另|口|投|只|他)','(?:只來|來了|就來|只到|只有|實到|親自出席(?:了)?|到場(?:了)?|(?:實際)?出席(?:有|是)?)'+num+unit+'(?=[,;、。!?]|$|親自|到|實到|出席|另)'])??(totalReply||carry&&!/少了|人數更正|改成|變成/.test(t)?prior.present:null);
 const yes=(totalReply?prior.yes:null)??read(t,[num+'票(?:有效)?(?:同意|贊成)','(?:當中|其中)?'+num+unit+'(?:在會議上|現場|在場|有效|投票|表決|投|都|明確){0,4}(?:同意|贊成)','(?:同意票|贊成票|有效同意票)(?:有|是|為)?'+num+'(?:票|人|位)']);
 const msg=/群組|訊息|留言|代投|代理|委託/.test(t);
 if(present===null||present<0||(total!==null&&(total<1||present>total)))return null;
 const min=total===null?null:Math.floor(total/2)+1,need=Math.floor(present/2)+1,passed=min!==null&&present>=min;
 const written=/書面|辭職書|辭呈/.test(t)||!!((totalReply||carry)&&prior.written);
 const special=/(?:章程|特別).{0,12}(?:三分之二|另定|迴避|利益衝突)/.test(t)&&!/沒有.{0,6}特別/.test(t);
 let summary=min===null?'目前只確認 '+present+' 人合法出席；監事會要過半數出席。先確認這一場應出席的監事總數，才能判斷是否成會。':!passed?'應出席監事 '+total+' 人，至少 '+min+' 人出席；實到 '+present+' 人，不成會，不能決議准辭。若無其他出缺事由，候補也不能先接。':'應出席監事 '+total+' 人，至少 '+min+' 人出席；實到 '+present+' 人，已達成會門檻。';
 const invalidYes=yes!==null&&yes>present;
 if(passed)summary+=special?' 有提到章程門檻，仍應核對實際條文及有權表決人數。':yes===null||msg||invalidYes?' 以一般決議算，'+present+' 人出席至少需 '+need+' 位有效同意；還要核對會議上合法同意的票數。':' 一般決議至少 '+need+' 票；'+yes+' 位有效同意'+(yes>=need?(written?'已達一般准辭門檻。':'已達一般表決門檻，仍須確認本人已書面請辭。'):'尚未達一般表決門檻。');
 const steps=[
 ['先分清出席和投票','監事應親自出席，不得委託他人代理。'+(msg?'訊息留言、按讚或由人代投，不能補成這場監事會的出席或表決。':'以合法出席及會中有效表決紀錄為準。')+' 若章程允許並依法召開視訊會議，依法參與視訊與事後用訊息表態不同。'],
 ['沒有依法准辭，不先填補職缺','監事書面請辭須由監事會依法決議准辭；不是理事會准，也不是書面送到就立即出缺。沒有其他出缺事由時，候補只列席，不算正式出席或表決。'],
 ['出缺後再遞補和報告','依法出缺後，由同職候補依序遞補，並於會員（代表）大會報告。職員名冊實際異動後，應按規定在30日內報主管機關核備。']
 ];
 return {direct:true,category:'一般協會｜監事會准辭與成會',title:'先判斷成會，再看監事能不能准辭',summary,steps,refs:[law('人民團體法','D0050091',29),law('人民團體法','D0050091',31),law('人民團體法','D0050091',23),law('人民團體會務輔導辦法','D0020094',9),law('人民團體選舉罷免辦法','D0050093',27),law('人民團體會務輔導辦法','D0020094',12),law('人民團體法','D0050091',54)],associationSupervisorVoteContext:{group:'ordinary-supervisor-resignation',total,present,written,yes:msg?null:yes}};
}
if(typeof module!=='undefined'&&module.exports){module.exports=route;module.exports.proceduralResignation=proceduralResignation;return;}
root.verifiedAssociationSupervisorResignationVote=route;
root.verifiedAssociationSupervisorProcedure=proceduralResignation;
})(typeof window!=='undefined'?window:globalThis);
