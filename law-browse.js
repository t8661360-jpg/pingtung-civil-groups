/* 相關法令頁：分層瀏覽（2026-12-14；2026-12-25 重新整理選項和法規分類）
   最上面是搜尋 → 選要看「法規條文、函釋、實務問答」哪一種 → 可以只看某一種團體 → 法規照性質分成五類、附一句說明 → 點開看條文。
   法規分類（CATS）是照法規本身分：人民團體基本法規、社會團體的財務和工作人員、合作社、職業團體各自的法律、遇到特定事情會用到的法規；
   「募款、志工、稅務、聘僱」不再當成一種團體類型。
   這裡只重新整理站內已收錄資料的分類和呈現方式：
   - 條文開頭取自 data/statutes.json.gz 的原文；每部法規的一句說明只寫該法規第1、2條所定的範圍。
   - 團體類型的說明沿用本站「業務辦理」頁已公布的文字，不新增法規內容。 */
(function(){
'use strict';
if(typeof renderLaw!=='function'||typeof knowledgeCard!=='function'||typeof STORE==='undefined')return;

/* ---------- 分類表 ---------- */
const DESC={
 '人民團體法':'最基本的一部：團體的種類、成立、會員、理事監事、開會、經費，和主管機關的監督',
 '人民團體選舉罷免辦法':'理事、監事、常務理事、常務監事、理事長和會員代表，怎麼選、怎麼罷免',
 '人民團體會務輔導辦法':'立案證書、會址、理監事人數、會籍名冊、開會通知和會議紀錄、改選前的移交、限期整理',
 '社會團體財務處理辦法':'會計、預算、決算、不動產和其他財務管理',
 '社會團體工作人員管理辦法':'協會聘僱、承辦會務和業務的工作人員（例如總幹事）',
 '合作社法':'合作社的設立、社員、社股、理事監事、社員大會、結餘分配、解散和清算',
 '合作社法施行細則':'合作社法的補充規定：主管機關、分部經營、社股、開會的主席等',
 '合作社選舉罷免辦法':'社員代表、理事、監事、理事會主席和監事會主席，怎麼選、怎麼罷免',
 '合作社財務報表及經費處理準則':'資產負債表等財務報表怎麼編、經費怎麼處理',
 '合作社監事監查規則':'監事怎麼分工、要監查哪些事項',
 '合作社決算報表查核辦法':'業務報告書、資產負債表、收支餘絀表、財產目錄等決算報表的查核',
 '合作社業務提供非社員使用辦法':'合作社的業務在什麼情形下可以提供給不是社員的人使用',
 '合作社組織編制及人事管理準則':'合作社的組織架構，和聘任職員的編制、任用與管理',
 '商業團體法':'商業會、商業同業公會的設立、會員、理事監事、會議和經費',
 '商業團體法施行細則':'商業團體法的補充規定',
 '工業團體法':'工業會、工業同業公會的設立、會員、理事監事、會議和經費',
 '工業團體法施行細則':'工業團體法的補充規定',
 '工商團體財務處理辦法':'工業團體、商業團體的財務處理',
 '工商團體會務工作人員管理辦法':'工商團體聘僱、承辦會務、業務、財務和人事的工作人員',
 '教育會法':'教育會的宗旨、任務、會員、組織和經費',
 '教育會法施行細則':'教育會法的補充規定',
 '教師法':'教師的權利義務；教師會的組織也規定在這部法律',
 '教師法施行細則':'教師法的補充規定',
 '工會法':'工會的組織、會員、理事監事、會議和財務',
 '工會法施行細則':'工會法的補充規定',
 '工會財務處理準則':'工會的財務處理',
 '醫事人員執業登記及繼續教育辦法':'醫師、藥師、護理師等醫事人員的執業登記和繼續教育',
 '公益勸募條例':'對外公開募款：哪些團體可以辦、要先申請許可、募到的錢怎麼用和公開',
 '公益勸募條例施行細則':'公益勸募條例的補充規定',
 '公益勸募許可辦法':'申請勸募許可要在活動開始幾日前提出、要附哪些文件',
 '志願服務法':'志工的召募、訓練、權利義務，和運用志工的單位要做的事',
 '志願服務證及服務紀錄冊管理辦法':'志願服務證和服務紀錄冊怎麼發、怎麼管理',
 '志願服務獎勵辦法':'服務績優志工的獎勵',
 '教育文化公益慈善機關或團體免納所得稅適用標準':'公益團體的所得，符合哪些條件可以免繳所得稅',
 '勞動基準法':'有聘僱員工時的工資、工時、休假、資遣和退休',
 '勞資爭議處理法':'和員工有爭議時的調解、仲裁和裁決',
 '政黨法':'政黨的設立、組織、財務和處分（主管機關是內政部）',
 '政治獻金法':'政治獻金的收受、申報和限制'
};
/* 專門職業：每一種職業一部法律，多半另有施行細則 */
const MED=['醫師','護理人員','藥師','助產人員','物理治療師','職能治療師','醫事檢驗師','醫事放射師','營養師','心理師','呼吸治療師','語言治療師','聽力師','牙體技術師','驗光人員'];
const OTHERPRO=['社會工作師','植物診療師'];
const pair=n=>[n+'法',n+'法施行細則'];
const BASE5=['人民團體法','人民團體選舉罷免辦法','人民團體會務輔導辦法','社會團體財務處理辦法','社會團體工作人員管理辦法'];
/* 法規分類：照法規本身的性質分成五類。types＝哪幾種團體會用到，用來做「只看某一種團體」的篩選 */
const CATS=[
 {id:'base',icon:'📘',name:'人民團體基本法規',sub:'協會、社區發展協會、職業團體都會用到',types:['social','community','pro'],
  sets:[{laws:['人民團體法','人民團體選舉罷免辦法','人民團體會務輔導辦法']}]},
 {id:'social',icon:'👥',name:'社會團體的財務和工作人員',sub:'協會、社團、社區發展協會',types:['social','community'],
  sets:[{laws:['社會團體財務處理辦法','社會團體工作人員管理辦法']}]},
 {id:'coop',icon:'🤝',name:'合作社',sub:'合作社依合作社法組織，不適用協會的人民團體法',types:['coop'],
  sets:[{laws:['合作社法','合作社法施行細則','合作社選舉罷免辦法','合作社財務報表及經費處理準則','合作社決算報表查核辦法','合作社監事監查規則','合作社業務提供非社員使用辦法','合作社組織編制及人事管理準則']}]},
 {id:'pro',icon:'💼',name:'職業團體各自的法律',sub:'商業會、工業會、各職業公會、教育會、工會',types:['pro'],
  sets:[
   {name:'商業會、商業同業公會',laws:['商業團體法','商業團體法施行細則','工商團體財務處理辦法','工商團體會務工作人員管理辦法']},
   {name:'工業會、工業同業公會',laws:['工業團體法','工業團體法施行細則','工商團體財務處理辦法','工商團體會務工作人員管理辦法']},
   {name:'醫事人員公會',fold:true,note:'醫師、護理師、藥師等各有一部法律，公會的規定寫在各該法律的「公會」章。',laws:MED.flatMap(pair).concat(['醫事人員執業登記及繼續教育辦法'])},
   {name:'社會工作師、植物診療師公會',fold:true,laws:OTHERPRO.flatMap(pair).concat(['植物診療師執業登記及繼續教育辦法'])},
   {name:'教育會、教師會',fold:true,laws:['教育會法','教育會法施行細則','教師法','教師法施行細則']},
   {name:'工會',fold:true,note:'工會依工會法辦理，主管機關是勞工主管機關，不是社會處。在屏東縣請洽屏東縣政府勞動暨青年發展處，電話 08-7558048。',laws:['工會法','工會法施行細則','工會財務處理準則']}
  ]},
 {id:'matter',icon:'🧩',name:'遇到這些事情會用到',sub:'對外募款、志工、所得稅、聘僱員工',types:['social','community','coop','pro'],
  sets:[
   {name:'對外公開募款',laws:['公益勸募條例','公益勸募條例施行細則','公益勸募許可辦法']},
   {name:'志工',laws:['志願服務法','志願服務證及服務紀錄冊管理辦法','志願服務獎勵辦法']},
   {name:'所得稅',laws:['教育文化公益慈善機關或團體免納所得稅適用標準']},
   {name:'聘僱員工',laws:['勞動基準法','勞資爭議處理法']},
   {name:'政黨與政治獻金',fold:true,laws:['政黨法','政治獻金法']}
  ]}
];
/* 團體類型：只用來篩選；open＝選了這一種時先展開哪幾類 */
const TYPES=[
 {id:'social',icon:'👥',name:'協會、社團',open:['base','social'],
  lead:'以公益為目的，由個人或團體組成的協會、學會等（人民團體法第39條）。最常查的是「人民團體基本法規」和「社會團體的財務和工作人員」這五部。'},
 {id:'community',icon:'🏘️',name:'社區發展協會',open:['base','social'],
  lead:'社區發展協會的申請設立、會員、會議、聘僱工作人員和會務、財務處理，適用人民團體法及相關規定（社區發展工作要點第17點），所以要看的法規和一般協會相同。',
  box:['cd2','cdorg']},
 {id:'coop',icon:'🤝',name:'合作社',open:['coop'],
  lead:'合作社依合作社法組織，不適用協會的人民團體法；主管機關在縣（市）是縣（市）政府（合作社法第2條之1）。'},
 {id:'pro',icon:'💼',name:'職業團體',open:['base','pro'],
  lead:'由同一行業的單位或同一職業的從業人員組成。各職業團體另有自己的法律；自己的法律有特別規定的，先適用那一部，沒有規定的才回到人民團體法（人民團體法第1條）。'}
];
/* 各專門職業的法律都有資格、執業和公會的規定（逐部核對過條文） */
MED.concat(OTHERPRO).forEach(n=>{DESC[n+'法']=n+'的資格、執業，和'+n+'公會的規定';DESC[n+'法施行細則']=n+'法的補充規定'});
DESC['植物診療師執業登記及繼續教育辦法']='植物診療師的執業登記和繼續教育';
const TYPE_BY_ID=Object.fromEntries(TYPES.map(t=>[t.id,t]));
/* 函釋的主題（用標題和別名判斷；一則可以屬於好幾個主題） */
const RTOPICS=[
 ['選舉與改選',/選舉|改選|選票|連記|當選|候選|補選|罷免|通訊|直選/],
 ['開會與決議',/會議|開會|出席|委託|決議|表決|召集|紀錄|流會|大會/],
 ['會員與會費',/會員|入會|退會|出會|除名|會費|會籍|停權/],
 ['理事、監事、理事長',/理事|監事|理事長|常務|任期|連任|辭職|解任|遞補/],
 ['章程與名稱',/章程|名稱|宗旨|任務|會址|分級|分支/],
 ['財務與財產',/財務|經費|預算|決算|財產|基金|捐|補助|收費/],
 ['成立、解散與監督',/籌組|成立|立案|發起|解散|清算|限期整理|廢止|撤銷|法人/]
];
/* 實務問答的主題（用資料的分類欄判斷） */
const PTHEMES=[
 ['成立與登記',/一般成立|法人登記|統編|開戶|會址變更|團體類型分流|名冊與窗口|籌組與登記|法源與成立|設立文件/],
 ['開會與紀錄',/會議紀錄|會議委託|拒不召集|會員委託會務修章|會務選務常見/],
 ['選舉、改選、罷免',/改選|直選|罷免|選務|選票/],
 ['財務與財產',/財務|財報|財產|採購|資產|會計/],
 ['稅務與捐贈',/稅/],
 ['對外募款',/勸募/],
 ['聘僱、勞健保、志工',/聘僱|勞健保|勞資|志工/],
 ['解散與清算',/解散|清算/],
 ['補助',/補助|魅力社區/],
 ['社員與股金',/社員|股金|非社員/],
 ['商工與職業團體',/商業|工業|工會|公會/]
];
const HIDDEN_CATS=['範例教學','辦理機關聯絡','國稅轄區','對話與基本概念','進階聯絡'];
const TOPIC_WORDS=['改選','會議','委託','財務','解散','會費','任期','名稱'];
const KIND_LABEL={law:'法規條文',official:'函釋',practice:'實務問答',all:'全部'};

/* ---------- 資料整理 ---------- */
function lawOf(row){
 const t=String(row.title||'').normalize('NFKC').replace(/^【[^】]*】/,'');
 const m=t.match(/^(.*?)第\s*([0-9]+(?:-[0-9]+)?)\s*條(?:之\s*([0-9]+))?/);
 if(!m||!m[1].trim())return {law:'其他法規',no:'',part:''};
 const part=(t.match(/第\s*([0-9]+)\s*部分共\s*([0-9]+)\s*部分/)||[]);
 return {law:m[1].trim(),no:m[2]+(m[3]?'-'+m[3]:''),part:part[1]?part[1]+'/'+part[2]:''};
}
const noKey=no=>{const p=String(no).split('-');return (Number(p[0])||0)*1000+(Number(p[1])||0)};
const isCoop=r=>/合作社|合作農場/.test(String(r.title||'')+String(r.cat||''));
function kindOf(r){return r.cat==='逐條法規白話導讀'?'law':r.cat==='正式函釋索引'?'official':'practice'}
let cache=null;
function model(){
 const rows=STORE.kn.rows;
 if(cache&&cache.n===rows.length&&cache.first===rows[0])return cache;
 const laws=new Map();const lawScope=new Map();
 for(const c of CATS)for(const s of c.sets)for(const n of s.laws){if(!lawScope.has(n))lawScope.set(n,new Set());c.types.forEach(t=>lawScope.get(n).add(t))}
 const list=[];
 for(const r of rows){
  if(HIDDEN_CATS.includes(r.cat))continue;
  const kind=kindOf(r);let scopes;let info=null;
  if(kind==='law'){info=lawOf(r);if(!laws.has(info.law))laws.set(info.law,[]);laws.get(info.law).push({row:r,no:info.no,part:info.part});scopes=lawScope.get(info.law)||new Set(['other'])}
  else if(isCoop(r))scopes=new Set(['coop']);
  else if(kind==='official')scopes=new Set(['social','community','pro']); /* 人民團體的函釋：各類人民團體都可能適用，不硬分 */
  else{const c=String(r.cat||'');
   if(/社區發展協會|魅力社區/.test(c))scopes=new Set(['community']);
   else if(/商業工業團體|工會|職業公會|公會/.test(c))scopes=new Set(['pro']);
   else if(/公益勸募|聘僱勞健保志工|稅務捐贈免稅|勞資糾紛|免稅申報|補助經費|國際團體/.test(c))scopes=new Set(['common','social','community']);
   else scopes=new Set(['social','community']);}
  list.push({row:r,kind,scopes,info,hay:null});
 }
 for(const arr of laws.values())arr.sort((a,b)=>noKey(a.no)-noKey(b.no)||String(a.part).localeCompare(String(b.part)));
 const placed=new Set(lawScope.keys());
 const others=[...laws.keys()].filter(n=>!placed.has(n)).sort((a,b)=>a.localeCompare(b,'zh-Hant'));
 cache={n:rows.length,first:rows[0],laws,list,others};
 return cache;
}
function hay(item){if(item.hay==null){const r=item.row;item.hay=norm(String(r.title||'')+String(r.text||'')+String(r.source||'')+String(r.alias||'')+String(r.no||''))}return item.hay}
function inScope(item,type){return type==='all'||item.scopes.has(type)}
const rk=r=>{const m=String(r.rdate||'').split('-');return m.length===3?Number(m[0])*10000+Number(m[1])*100+Number(m[2]):0};
function topicOfRuling(r){const s=String(r.title||'')+' '+String(r.alias||'');const hit=RTOPICS.filter(([,re])=>re.test(s)).map(([n])=>n);return hit.length?hit:['其他']}
function themeOfPractice(r){const c=String(r.cat||'');const hit=PTHEMES.find(([,re])=>re.test(c));return hit?hit[0]:'其他'}

/* ---------- 條文 ---------- */
function originalOf(row){try{return typeof statuteFor==='function'?statuteFor(row):null}catch(e){return null}}
function gist(row){
 const o=originalOf(row);
 let s=o&&o.text?String(o.text):'';
 if(!s){s=String(row.text||'').replace(/^\[[^\]]*\]\s*/,'').replace(/^【[^】]*】/,'').split(/辦理提醒[:：]/)[0]}
 s=s.replace(/\s+/g,' ').trim();
 return s.length>46?s.slice(0,45)+'…':s;
}
function artCard(lawName,a,i){
 const g=gist(a.row);const gone=/^[（(]刪除[）)]$/.test(g);
 return `<details class="plain-card lb-art${gone?' lb-gone':''}" data-law="${esc(lawName)}" data-no="${esc(a.no)}" data-i="${i}"><summary><b>第 ${esc(String(a.no).replace('-',' 條之 '))}${/-/.test(String(a.no))?'':' 條'}</b>${a.part?`<i>${esc(a.part)}</i>`:''}<span>${esc(gone?'這一條已經刪除':g)}</span></summary><div class="plain-content"></div></details>`;
}
function fillArt(el,row){
 const box=el.querySelector('.plain-content');if(!box||el.dataset.loaded)return;
 const tmp=document.createElement('div');tmp.innerHTML=knowledgeCard(row);
 const inner=tmp.querySelector('.plain-card > .plain-content');
 box.innerHTML=inner?inner.innerHTML:tmp.innerHTML;
 const orig=box.querySelector('details.statute-original');if(orig)orig.open=true; /* 原文直接攤開，和白話說明對照著看 */
 el.dataset.loaded='1';
}
function lawBlock(name,m,opts){
 const arts=m.laws.get(name);if(!arts||!arts.length)return '';
 const live=new Set(arts.filter(a=>!/^[（(]刪除[）)]$/.test(gist(a.row))).map(a=>a.no)).size; /* 同一條分成兩段說明的只算一條 */
 const d=DESC[name]||(/施行細則$/.test(name)?name.replace(/施行細則$/,'')+'的補充規定':'');
 return `<details class="law-group lb-law" data-law-name="${esc(name)}"${opts&&opts.open?' open':''}><summary><b>${esc(name)}</b>${d?`<span class="lb-desc">${esc(d)}</span>`:''}<small>${live} 條</small></summary><div class="law-group-content"></div></details>`;
}
function fillLaw(el,m){
 if(el.dataset.loaded)return;const name=el.dataset.lawName;const arts=m.laws.get(name)||[];
 const first=arts[0]&&originalOf(arts[0].row);
 const meta=first?`<p class="lb-lawmeta">${esc(first.modified||'')}${first.modified?'｜':''}<a href="${esc(String(first.source||arts[0].row.source||'#'))}" target="_blank" rel="noopener">全國法規資料庫全文 ↗</a></p>`:'';
 const many=arts.length>12;
 el.querySelector('.law-group-content').innerHTML=meta+(many?`<div class="field lb-artfilter"><label>在這部法規裡找</label><input type="search" placeholder="輸入字詞，例如：出席、三分之二、30日" data-artfilter></div>`:'')+`<div class="lb-arts">${arts.map((a,i)=>artCard(name,a,i)).join('')}</div><p class="lb-none" hidden>這部法規裡沒有條文提到這個字詞。</p>`;
 el.dataset.loaded='1';
}

/* ---------- 畫面 ---------- */
const st={type:'all',kind:'law',topic:'',q:'',limit:20,lastCat:null};
function typeFromSite(){
 if(typeof lawCat==='string'&&lawCat!==st.lastCat){st.lastCat=lawCat;
  if(lawCat==='合作社'){st.type='coop';st.kind='law'}
  else if(lawCat==='函釋與問答'){st.kind='official'}
  else if(lawCat==='社區發展'){st.type='community';st.kind='law'}
 }
}
function counts(m,type,q){
 const c={law:0,official:0,practice:0};
 for(const it of m.list){if(!inScope(it,type))continue;if(q&&!hay(it).includes(q))continue;c[it.kind]++}
 c.all=c.law+c.official+c.practice;return c;
}
function lawsOfType(t,m){const seen=new Set();for(const c of CATS)if(c.types.includes(t.id))for(const s of c.sets)for(const n of s.laws)if(m.laws.has(n))seen.add(n);return seen.size}

renderLaw=function(){
 const tabs=$('#lawtabs');if(tabs)tabs.innerHTML='';
 typeFromSite();
 const body=$('#lawbody');
 body.innerHTML=`<div class="panel lawbrowse">
  <h2>找法規、函釋和實務問答</h2>
  <div class="field lb-search"><label for="law-query">輸入關鍵字、法規名稱、條號或文號</label><div class="lb-qrow"><input id="law-query" type="search" placeholder="例如：改選、委託、人民團體法第8條" autocomplete="off"><button class="btn ghost" type="button" id="law-clear" hidden>清除</button></div></div>
  <div class="row lb-chips lb-words" id="lb-words"><span class="lb-chiplabel">常找的字：</span>${TOPIC_WORDS.map(s=>`<button class="btn ghost" type="button" data-law-topic="${s}">${s}</button>`).join('')}</div>
  <p class="lb-label" id="lb-kind-label">要看哪一種資料？</p>
  <div class="kindtabs" role="tablist" aria-labelledby="lb-kind-label">${['law','official','practice','all'].map(k=>`<button class="kindtab" type="button" role="tab" data-law-kind="${k}" aria-selected="false">${KIND_LABEL[k]} <small data-kind-count="${k}"${k==='official'?' id="official-count"':''}></small></button>`).join('')}</div>
  <p class="kindhint" id="law-kindhint"></p>
  <p class="lb-label lb-label2" id="lb-type-label">只看某一種團體：</p>
  <div class="lb-typechips" role="radiogroup" aria-labelledby="lb-type-label"><button type="button" class="lb-tchip" role="radio" data-law-scope="all" aria-checked="false">全部</button>${TYPES.map(t=>`<button type="button" class="lb-tchip" role="radio" data-law-scope="${t.id}" aria-checked="false"><i aria-hidden="true">${t.icon}</i>${esc(t.name)}</button>`).join('')}</div>
  <p class="lb-typelead" id="lb-typelead" hidden></p>
  <div id="lb-box"></div>
  <div class="row lb-chips" id="lb-chips"></div>
  <p id="law-count" aria-live="polite"></p>
  <div id="law-results"></div>
  <button class="btn ghost" id="law-more" hidden>再顯示 20 筆</button>
  <div class="sec" id="official-law-links"></div>
 </div>`;
 $('#law-query').value=st.q;
 const KH={law:'法規的條文原文和白話說明。先點分類，再點法規名稱展開，就能看每一條。',official:'主管機關對具體問題的正式解釋，依發文日期由新到舊排列，每一則都附文號和原文連結。',practice:'承辦實務上常被問到的問題與說明。',all:'法規條文、函釋和實務問答一起找，函釋排在前面。'};
 const results=$('#law-results');

 function draw(){
  const m=model();const q=norm(st.q.trim());
  if(!q&&st.kind==='all')st.kind='law';
  const c=counts(m,st.type,q);
  body.querySelectorAll('[data-law-scope]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.lawScope===st.type)));
  const T=TYPE_BY_ID[st.type];
  $('#lb-typelead').textContent=T?T.lead:'';$('#lb-typelead').hidden=!T;
  $('#lb-box').innerHTML=T&&T.box&&typeof lawBox==='function'?lawBox(T.box):'';
  body.querySelectorAll('[data-law-kind]').forEach(b=>{const k=b.dataset.lawKind;b.setAttribute('aria-selected',String(k===st.kind));b.hidden=k==='all'&&!q;
   const el=b.querySelector('[data-kind-count]');
   el.textContent=k==='law'&&!q?(T?lawsOfType(T,m)+' 部':m.laws.size+' 部'):k==='official'?(c.official?c.official+' 則':'0 則'):c[k]+' 筆'});
  $('#law-kindhint').textContent=KH[st.kind]||'';
  $('#law-clear').hidden=!q;
  $('#law-more').hidden=true;

  /* 主題小標籤：依資料種類不同 */
  const chipBox=$('#lb-chips');
  let chips=[];
  if(st.kind==='official'){const pool=m.list.filter(it=>it.kind==='official'&&inScope(it,st.type)&&(!q||hay(it).includes(q)));const cnt={};pool.forEach(it=>topicOfRuling(it.row).forEach(n=>cnt[n]=(cnt[n]||0)+1));chips=RTOPICS.map(([n])=>n).concat(['其他']).filter(n=>cnt[n]).map(n=>[n,cnt[n]])}
  else if(st.kind==='practice'){const pool=m.list.filter(it=>it.kind==='practice'&&inScope(it,st.type)&&(!q||hay(it).includes(q)));const cnt={};pool.forEach(it=>{const n=themeOfPractice(it.row);cnt[n]=(cnt[n]||0)+1});chips=PTHEMES.map(([n])=>n).concat(['其他']).filter(n=>cnt[n]).map(n=>[n,cnt[n]])}
  if(chips.length&&!chips.some(([n])=>n===st.topic))st.topic='';
  if(st.kind==='law'||st.kind==='all'){st.topic='';chipBox.innerHTML=''}
  else chipBox.innerHTML=chips.length?`<span class="lb-chiplabel">依主題看：</span><button class="btn ghost lb-chip" type="button" data-lb-topic="" aria-pressed="${st.topic===''}">全部</button>`+chips.map(([n,k])=>`<button class="btn ghost lb-chip" type="button" data-lb-topic="${esc(n)}" aria-pressed="${st.topic===n}">${esc(n)} <small>${k}</small></button>`).join(''):'';

  const scopeName=T?`「${T.name}」`:'全部團體';
  const elsewhere=()=>{if(st.type==='all'||!q)return '';const all=counts(m,'all',q);const extra=all.all-c.all;return extra>0?`<p class="lb-else">其他團體類型還有 ${extra} 筆符合「${esc(st.q.trim())}」的資料。<button class="btn ghost" type="button" data-law-scope="all">改找全部團體</button></p>`:''};

  /* 一、沒有關鍵字、看法規：目錄 */
  if(st.kind==='law'&&!q){
   const cats=CATS.filter(c=>!T||c.types.includes(T.id)),openSet=new Set(T?T.open:['base']);
   let html='';let shown=0;const seenAll=new Set();
   cats.forEach(c=>{
    let inner='';const mine=new Set();
    c.sets.forEach(s=>{
     const names=s.laws.filter(n=>m.laws.has(n));if(!names.length)return;
     names.forEach(n=>{mine.add(n);seenAll.add(n)});
     const part=(s.note?`<p class="lb-note">${esc(s.note)}</p>`:'')+names.map(n=>lawBlock(n,m,{open:false})).join('');
     if(s.fold)inner+=`<details class="lb-fold"><summary><b>${esc(s.name)}</b><small>${names.length} 部</small></summary>${part}</details>`;
     else inner+=`<section class="lb-set">${s.name?`<h4>${esc(s.name)}</h4>`:''}${part}</section>`;
    });
    if(!mine.size)return;shown++;
    html+=`<details class="lb-cat" data-cat="${c.id}"${openSet.has(c.id)?' open':''}><summary><i aria-hidden="true">${c.icon}</i><span><b>${esc(c.name)}</b><em>${esc(c.sub)}</em></span><small>${mine.size} 部</small></summary><div class="lb-catbody">${inner}</div></details>`;
   });
   if(!T&&m.others.length){html+=`<details class="lb-cat" data-cat="other"><summary><i aria-hidden="true">📎</i><span><b>其他法規</b><em>站內另外收錄的法規</em></span><small>${m.others.length} 部</small></summary><div class="lb-catbody"><section class="lb-set">${m.others.map(n=>lawBlock(n,m)).join('')}</section></div></details>`;shown++}
   $('#law-count').textContent=T?`${scopeName}會用到的法規共 ${seenAll.size} 部，分成 ${shown} 類。點分類展開，再點法規名稱看每一條。`:`站內收錄 ${m.laws.size} 部法規，分成 ${shown} 類。點分類展開，再點法規名稱看每一條。`;
   results.innerHTML=html||'<p>這個類型目前沒有收錄法規條文。</p>';
   links();return;
  }
  /* 二、有關鍵字、看全部：依資料種類分三段 */
  if(st.kind==='all'){
   const pick=k=>m.list.filter(it=>it.kind===k&&inScope(it,st.type)&&hay(it).includes(q));
   const off=pick('official').sort((a,b)=>rk(b.row)-rk(a.row)),pra=pick('practice'),law=pick('law');
   const seg=(k,arr,unit)=>arr.length?`<h3 class="lb-kindhead">${KIND_LABEL[k]} <small>${arr.length} ${unit}</small></h3>`+arr.slice(0,6).map(it=>knowledgeCard(it.row)).join('')+(arr.length>6?`<p><button class="btn ghost" type="button" data-law-kind-go="${k}">看全部 ${arr.length} ${unit}${KIND_LABEL[k]}</button></p>`:''):'';
   $('#law-count').textContent=c.all?`在${scopeName}找到 ${c.all} 筆和「${st.q.trim()}」有關的資料：函釋 ${off.length} 則、實務問答 ${pra.length} 筆、法規條文 ${law.length} 條。`:`在${scopeName}找不到和「${st.q.trim()}」有關的資料。`;
   results.innerHTML=(seg('official',off,'則')+seg('practice',pra,'筆')+seg('law',law,'條')||'<p>可以換一個比較短的字詞再找，例如把「理事長連任限制」改成「連任」。</p>')+elsewhere();
   links();return;
  }
  /* 三、單一種類的清單 */
  let items=m.list.filter(it=>it.kind===st.kind&&inScope(it,st.type)&&(!q||hay(it).includes(q)));
  if(st.kind==='official'){if(st.topic)items=items.filter(it=>topicOfRuling(it.row).includes(st.topic));items.sort((a,b)=>rk(b.row)-rk(a.row))}
  if(st.kind==='practice'&&st.topic)items=items.filter(it=>themeOfPractice(it.row)===st.topic);
  if(st.kind==='law'){ /* 有關鍵字的條文：依法規分組 */
   const groups=new Map();items.forEach(it=>{const n=it.info.law;if(!groups.has(n))groups.set(n,[]);groups.get(n).push(it)});
   const order=[...groups.keys()].sort((a,b)=>groups.get(b).length-groups.get(a).length);
   $('#law-count').textContent=items.length?`在${scopeName}找到 ${items.length} 條提到「${st.q.trim()}」的條文，分在 ${order.length} 部法規。`:`${scopeName}的法規條文裡找不到「${st.q.trim()}」。`;
   results.innerHTML=order.map(n=>`<h3 class="lb-kindhead">${esc(n)} <small>${groups.get(n).length} 條</small></h3>`+groups.get(n).sort((a,b)=>noKey(a.info.no)-noKey(b.info.no)).slice(0,8).map(it=>knowledgeCard(it.row)).join('')+(groups.get(n).length>8?`<p class="lb-note">這部法規還有 ${groups.get(n).length-8} 條符合，可以再加一個字詞縮小範圍。</p>`:'')).join('')+elsewhere()||'<p>可以換一個比較短的字詞再找。</p>';
   links();return;
  }
  const unit=st.kind==='official'?'則':'筆';
  $('#law-count').textContent=`找到 ${items.length} ${unit}${KIND_LABEL[st.kind]}${st.topic?'（'+st.topic+'）':''}，顯示前 ${Math.min(st.limit,items.length)} ${unit}`;
  results.innerHTML=items.slice(0,st.limit).map(it=>knowledgeCard(it.row)).join('')||(st.kind==='official'?'<p>本站在這個分類還沒有收錄符合的正式函釋，不代表沒有相關的法規或函釋。可以改看「法規條文」或「實務問答」，或從下方的官方資料庫查原函。</p>':'<p>目前沒有符合的資料。可以減少關鍵字，或從下方的官方資料庫查詢。</p>');
  if(!items.length)results.insertAdjacentHTML('beforeend',elsewhere());
  $('#law-more').hidden=items.length<=st.limit;
  links();
 }
 function links(){
  $('#official-law-links').innerHTML=st.type==='coop'
   ?'<h3>官方查詢</h3><p><a target="_blank" rel="noopener" href="https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050112">合作社法全文</a>　<a target="_blank" rel="noopener" href="https://cooptw.moi.gov.tw/News.aspx?n=7480&sms=12296">合作事業解釋令彙編</a></p><p>函釋是主管機關對具體問題的解釋。請核對文號、日期及案件條件；本站實務說明與正式原函會分別標示。</p>'
   :'<h3>官方查詢</h3><p><a target="_blank" rel="noopener" href="https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050091">人民團體法全文</a>　<a target="_blank" rel="noopener" href="https://www.moi.gov.tw/News.aspx?n=14119&sms=12360">社會團體解釋令彙編</a>　<a target="_blank" rel="noopener" href="https://www.moi.gov.tw/News.aspx?n=14143&sms=12360">職業團體解釋令彙編</a></p>';
 }

 /* ---------- 事件 ---------- */
 let typing=0;
 $('#law-query').addEventListener('input',e=>{const had=!!st.q.trim();st.q=e.target.value;st.limit=20;if(st.q.trim()&&!had)st.kind='all';clearTimeout(typing);typing=setTimeout(draw,140)});
 $('#law-clear').onclick=()=>{st.q='';$('#law-query').value='';st.limit=20;st.kind='law';draw();$('#law-query').focus()};
 $('#law-more').onclick=()=>{st.limit+=20;draw()};
 body.addEventListener('click',e=>{
  const sc=e.target.closest('[data-law-scope]');if(sc){st.type=sc.dataset.lawScope;st.topic='';st.limit=20;draw();return}
  const kd=e.target.closest('[data-law-kind]');if(kd){st.kind=kd.dataset.lawKind;st.topic='';st.limit=20;draw();return}
  const go=e.target.closest('[data-law-kind-go]');if(go){st.kind=go.dataset.lawKindGo;st.topic='';st.limit=20;draw();const top=$('#law-count');if(top&&top.scrollIntoView)top.scrollIntoView({block:'start',behavior:'smooth'});return}
  const tw=e.target.closest('[data-law-topic]');if(tw){st.q=tw.dataset.lawTopic;$('#law-query').value=st.q;st.kind='all';st.limit=20;draw();return}
  const tp=e.target.closest('[data-lb-topic]');if(tp){st.topic=tp.dataset.lbTopic;st.limit=20;draw();return}
 });
 /* 展開時才放內容：一部法規幾十條，不一次全畫 */
 results.addEventListener('toggle',e=>{
  const el=e.target;if(!el||!el.matches||!el.open)return;
  const m=model();
  if(el.matches('.lb-law')){fillLaw(el,m);return}
  if(el.matches('.lb-art')){const arts=m.laws.get(el.dataset.law)||[];const a=arts[Number(el.dataset.i)];if(a)fillArt(el,a.row)}
 },true);
 results.addEventListener('input',e=>{
  const inp=e.target.closest&&e.target.closest('[data-artfilter]');if(!inp)return;
  const box=inp.closest('.law-group-content');const w=norm(inp.value.trim());const m=model();
  const name=inp.closest('.lb-law').dataset.lawName;const arts=m.laws.get(name)||[];let shown=0;
  box.querySelectorAll('.lb-art').forEach(el=>{const a=arts[Number(el.dataset.i)];const o=a&&originalOf(a.row);const text=a?norm(String(o&&o.text||'')+String(a.row.text||'')):'';const ok=!w||text.includes(w);el.hidden=!ok;if(ok)shown++});
  const none=box.querySelector('.lb-none');if(none)none.hidden=shown>0;
 });
 draw();
};

/* ---------- 樣式 ---------- */
const css=document.createElement('style');
css.textContent=`
.lawbrowse .lb-label{margin:22px 0 10px;font-weight:700;font-size:1.05rem}
.lb-types{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.lb-type{font:inherit;color:inherit;text-align:left;display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;padding:12px 14px;border-radius:16px;border:2px solid var(--line);background:var(--surface);cursor:pointer;min-height:64px}
.lb-type i{font-style:normal;font-size:1.5rem;grid-row:span 2;line-height:1}
.lb-type b{font-weight:700;line-height:1.35}
.lb-type small{color:var(--muted);font-size:.84rem;line-height:1.4}
.lb-type:hover{border-color:var(--sun)}
.lb-type[aria-checked=true]{border-color:var(--primary);background:var(--soft2);box-shadow:inset 0 0 0 1px var(--primary)}
.lb-type[aria-checked=true] b{color:var(--primary)}
.lb-type:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.lb-typelead{margin:14px 0 0;color:var(--muted);max-width:70ch}
.lawbrowse #lb-box:not(:empty){margin-top:12px}
.lawbrowse .kindtabs{margin-top:0}
.lawbrowse .kindtab[hidden]{display:none}
.lb-search{margin-top:8px}
.lb-qrow{display:flex;gap:8px}
.lb-qrow input{flex:1;min-width:0}
.lb-chips{align-items:center;margin-top:10px;gap:8px}
.lb-chiplabel{color:var(--muted);font-size:.92rem}
.lb-chips .btn{padding:6px 14px;min-height:38px}
.lb-chip small{opacity:.7;font-weight:400}
.lb-chip[aria-pressed=true]{background:var(--primary);color:var(--primary-ink);border-color:var(--primary)}
.lawbrowse #law-count{margin:18px 0 6px;font-weight:700}
.lb-typehead{margin:26px 0 4px;font-size:1.15rem}
.lawbrowse .lb-search{margin-top:4px}.lawbrowse .lb-search label{font-weight:700;font-size:1.02rem}
.lawbrowse .lb-label2{margin:14px 0 6px;font-size:.95rem;color:var(--muted);font-weight:500}
.lb-typechips{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.lb-typechips::-webkit-scrollbar{display:none}
.lb-tchip{flex:none;display:inline-flex;align-items:center;gap:6px;font:inherit;color:var(--ink);border:1.5px solid var(--line);background:var(--surface);border-radius:999px;padding:5px 14px;min-height:40px;cursor:pointer;white-space:nowrap}
.lb-tchip i{font-style:normal}.lb-tchip:hover{border-color:var(--primary)}
.lb-tchip[aria-checked=true]{border-color:var(--primary);background:var(--primary);color:var(--primary-ink);font-weight:700}
.lb-tchip:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.lb-cat{border:1.5px solid var(--line);border-radius:18px;background:var(--surface);margin:12px 0;overflow:hidden}
.lb-cat>summary{list-style:none;cursor:pointer;display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:13px 14px;background:var(--soft2)}
.lb-cat>summary::-webkit-details-marker{display:none}
.lb-cat>summary i{font-style:normal;font-size:1.5rem;line-height:1}
.lb-cat>summary span{display:flex;flex-direction:column;min-width:0}.lb-cat>summary b{font-size:1.08rem;line-height:1.4}.lb-cat>summary em{font-style:normal;color:var(--muted);font-size:.86rem;line-height:1.5}
.lb-cat>summary small{color:var(--primary-t,var(--primary));font-weight:700;white-space:nowrap}
.lb-cat>summary small::after{content:"";display:inline-block;width:8px;height:8px;border-right:2.5px solid currentColor;border-bottom:2.5px solid currentColor;transform:rotate(45deg);margin:0 2px 3px 10px;transition:transform .2s}
.lb-cat[open]>summary small::after{transform:rotate(-135deg);margin-bottom:-3px}
.lb-cat>summary:focus-visible{outline:3px solid var(--sun);outline-offset:-3px}
.lb-catbody{padding:2px 12px 12px}.lb-catbody .lb-set:first-child h4{margin-top:12px}
@media(max-width:640px){.lb-words{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:4px}.lb-words::-webkit-scrollbar{display:none}.lb-words>*{flex:none}.lawbrowse .kindtabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.lawbrowse .kindtab{padding-inline:6px;text-align:center}.lawbrowse .kindtab small{display:block}.lb-catbody{padding:2px 8px 10px}}
.lb-set h4{margin:18px 0 0;font-size:1rem;color:var(--muted);font-weight:700}
.lb-note{margin:8px 0 0;color:var(--muted);font-size:.95rem;max-width:70ch}
.lb-fold{margin:12px 0;border:1px dashed var(--line);border-radius:14px;padding:0 12px}
.lb-fold>summary{cursor:pointer;padding:14px 4px;display:flex;gap:10px;align-items:baseline}
.lb-fold>summary small{color:var(--muted)}
.lb-fold[open]{padding-bottom:10px}
.lb-law>summary{display:grid;grid-template-columns:1fr auto;column-gap:12px;row-gap:2px;align-items:baseline;padding:14px 16px}
.lb-law>summary b{font-weight:700}
.lb-law>summary .lb-desc{grid-column:1;color:var(--muted);font-weight:400;font-size:.93rem;line-height:1.55}
.lb-law>summary small{grid-column:2;grid-row:1;margin:0;white-space:nowrap}
.lb-law[open]>summary{border-bottom:1px solid var(--line)}
.lb-lawmeta{margin:12px 2px 4px;color:var(--muted);font-size:.9rem}
.lb-artfilter{margin:10px 0 4px;max-width:420px}
.lb-art{margin:8px 0}
.lb-art>summary{display:grid;grid-template-columns:5.2em 1fr;column-gap:10px;align-items:baseline;padding:12px 14px;font-weight:400;line-height:1.6}
.lb-art>summary b{font-weight:700;white-space:nowrap}
.lb-art>summary i{font-style:normal;color:var(--muted);font-size:.85rem;grid-column:1}
.lb-art>summary span{color:var(--muted);grid-column:2;grid-row:1;overflow-wrap:anywhere}
.lb-art[open]>summary span{display:none}
.lb-art.lb-gone>summary{opacity:.55}
.lb-art .plain-content{padding-top:4px}
.lb-kindhead{margin:24px 0 2px;font-size:1.08rem}
.lb-kindhead small{color:var(--muted);font-weight:400;font-size:.9rem}
.lb-else{margin:18px 0 0;padding:12px 14px;border-radius:12px;background:var(--soft2)}
.lb-else .btn{margin-left:8px}
#law-query::-webkit-search-cancel-button{display:none}
@media(max-width:900px){.lb-types{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.lb-law .law-group-content{padding:0 8px 10px}.lb-art .plain-content{padding:0 10px 12px}.lb-fold{padding:0 6px}}
@media(max-width:520px){.lb-type{padding:10px 10px;column-gap:8px;min-height:58px}.lb-type i{font-size:1.25rem}.lb-type small{display:none}.lb-art>summary{grid-template-columns:4.6em 1fr;padding:11px 12px}.lb-law>summary{padding:13px 12px}.lb-qrow .btn{padding-inline:12px}}
`;
document.head.append(css);
})();
