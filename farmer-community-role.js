(function(root){
'use strict';
const farm=n=>({title:'農會法第'+n+'條',source:'https://law.moa.gov.tw/LawContent.aspx?id=FL014814'});
const community={title:'社區發展工作要點第17點（現行）',source:'https://www.mohw.gov.tw/dl-95694-5dc346e5-6659-487b-9bb3-42e733c51da1.html'};
const unpaidRule={title:'社會團體財務處理辦法第19條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050097&flno=19'};
const key=/^櫃檯確認社區職務:(unpaid|paid|unknown)$/;
const labels={unpaid:'無給，只核實報銷',paid:'是有給職務',unknown:'不確定這筆錢的性質'};
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>260)return null;
 const sel=raw.match(key)?.[1];
 const answer=raw.match(/^(?:那|補充[:：，,]?)?(?:(?:社區那邊|協會那邊|那個職務)(?:是|會|沒有)?)?(無給|有給|只報銷|實報實銷|有薪|有薪水|有支薪|不支薪|沒有薪水|不確定)(?:的|而已|職務)?[。？?!！]?$/)?.[1];
 const choice=sel||(answer&&(/無給|報銷|不支薪|沒有薪水/.test(answer)?'unpaid':answer==='不確定'?'unknown':'paid'));
 const text=choice?(prior?.q||''):raw;
 if(!text||!/社區(?:發展)?協會|社區(?:那邊)?(?:的|叫我去當|找我當|想請我當)?(?:理事|監事|理事長)/.test(text)||!/農會|農事小組/.test(text)||!/兼|同時|能不能|可不可以|可以|也(?:是|當|有當)|兩(?:個|邊|頭)|重疊|哪一對|擇一|一起當|卡到|衝突|三個職務/.test(text))return null;
 if(/信用部|農保|選舉方式|選法|分區投票|會員人數|領票|選票|額度|法定期限|%|％|過半|借貸|融資|(?<!農事小組)(?:副)?村里長|(?:里長|村長|民意代表|縣議員)|土地買賣|承包|利害關係|利益衝突|標案|核銷|財務決算/.test(text))return null;
 const clean=text.replace(/(?:不是|並非|不是在問|不是要當|沒當|沒有當)(?:農會(?:的)?|農事小組(?:的)?)?(?:理事長|理監事|理事|監事|會員代表|(?:副)?組長|總幹事|員工|聘[、，,]?雇(?:人員)?)/g,'');
 const staff=/農會(?:的|那邊(?:是)?)?(?:總幹事|聘[、，,]?雇(?:人員)?|聘僱(?:人員)?|員工|職員|受雇|上班|工作)|在農會(?:裡)?(?:上班|工作)|農會領薪/.test(clean);
 const rep=/會員(?:大會)?代表|農會(?:那邊)?(?:的|當|是)?(?:一般)?代表/.test(clean);
 const group=/農事小組(?:的)?(?:副組長|組長)|小組(?:的)?副組長/.test(clean);
 const director=/農會(?:的|那邊(?:是)?)?(?:理事長|理監事|理事|監事)|在農會(?:是|當)(?:理事|監事)/.test(clean);
 if(!rep&&!staff&&!director)return null;
 const paid=choice==='paid'||(!choice&&/(?<!無)(?<!沒有)(?<!不是)(?<!並非)(?<!不)(?:固定(?:領|支)薪|有薪水|有薪(?:理事|監事|職務)|有給(?:理事|監事|職務)|支薪(?:理事|監事|職務))/.test(text));
 const unpaid=choice==='unpaid'||(!choice&&!paid&&/無給|不是有給職務|不支薪|沒有薪水|義務職|純(?:實報實銷|報銷)|只(?:有)?(?:實報實銷|報銷)/.test(text));
 const steps=[],refs=[community],hard=[];
 if(rep&&(group||staff)){
  hard.push('農會會員代表不能兼任'+(group&&staff?'農事小組組長、副組長或農會聘僱人員':group?'農事小組組長或副組長':'農會聘僱人員'));
  refs.push(farm(15));
 }else if(rep){
  steps.push(['社區理事與農會會員代表','第15條未把社區協會理事列為農會會員代表的禁止兼職。單是同時任兩職、任期重疊，不會因這一條就得擇一；仍應核對兩邊章程及本人實際職務、候選資格。']);
  refs.push(farm(15));
 }
 if(director){
  if(group||staff)hard.push('農會理事或監事不能兼任'+(group&&staff?'農事小組組長、副組長或農會聘僱人員':group?'農事小組組長或副組長':'農會聘僱人員'));
  steps.push(['農會理事、監事另有自己的限制','農會理事、監事本身是無給職。除農事小組的組長、副組長及農會聘僱人員外，第21條也限制與農會有競爭關係的團體或企業職務、事業。不能只因社區協會與農會是兩個團體，就認定有競爭或無競爭。']);
  refs.push(farm(21));
 }
 if(staff){
  if(paid)hard.push('農會專任人員不能兼任社區協會的有給職務');
  steps.push(['農會總幹事與聘僱人員看第27條',paid?'法律禁止農會總幹事或聘僱人員兼任其他公私團體的有給職務。你說的是社區職務有薪，這一組不能兼。':unpaid?'若社區職務確為無給，只有核實支出報銷，不因這一項就變成第27條禁止兼任的有給職務；仍要確認規章、章程及實際給付性質。':'法律禁止農會總幹事或聘僱人員兼任公私團體有給職務。請先釐清協會給的是職務報酬，還是憑證核實報銷；不能只靠「車馬費」「津貼」等名稱判斷。']);
  steps.push(['社區協會理事、監事本身依法是無給職','《社會團體財務處理辦法》第19條允許因執行職務需要依規定酌發出席費，或憑票證酌發交通費，並非可以給理事、監事固定職薪。若實際有固定薪資或另兼協會的有給職務，要核對聘任、給付紀錄及實際工作，請農會及協會各自的主管單位確認。']);
  refs.push(farm(27),unpaidRule);
 }
 steps.push(['兩邊各核對、各辦自己的名冊','先向農會確認正式的選任或聘僱身分、任期及章程，再用協會的章程、選任紀錄與現行報備名冊核對社區職務。若社區理事職務沒有異動，不因農會兼職一事就把協會名冊改掉；若實際依法解任、辭任、補選或改選，依兩邊各自的程序據實辦理，不互代或先自行改列。']);
 const ask=staff&&!paid&&!unpaid;
 return {direct:true,category:'社區協會與農會｜職務兼任',title:'社區協會與農會職務，分開判斷能否兼任',
 summary:hard.length?hard.join('；')+'。':staff?(unpaid?'社區職務若確為無給，並非第27條所禁止的有給兼職；仍要核對實際給付及規章。':'農會專任人員不能兼社區協會的有給職務。若還不確定社區職務是否有給，我先把判斷標準列出。'):director?'農會理事、監事不能兼任與農會有競爭關係的團體或企業職務。先查實際職務，不只看頭銜。':'一般的社區協會理事與農會會員代表，不會因任期重疊就依法必須擇一；仍要核對兩邊章程和資格。',
 steps,refs,communityFarmRoleContext:{q:text},questionState:{focus:'compound'},
 ...(ask?{choiceHeading:'社區協會的職務有支薪或職務報酬嗎？',choices:Object.entries(labels).map(([k,label])=>({label,question:'櫃檯確認社區職務:'+k}))}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedFarmerCommunityRole=route;
})(typeof window==='object'?window:globalThis);
