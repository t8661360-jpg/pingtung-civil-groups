(function(root){
'use strict';
const norm=v=>String(v??'').normalize('NFKC').replace(/臺/g,'台').replace(/\s+/g,'');
const reset=/(?:^|[，,。；;!?？！])(?:我說|現在|我想|想先|再|先|那)?(?:換(?:個|一個)?(?:題目|問題)|換(?:一|個)?題|改問|另外問|另問|新(?:的)?(?:問題|題目)|新題|另一(?:個)?(?:問題|題目))(?=[:：,，;；。!?？！]|(?:我)?(?:想查|要查|想問|要問|請問)|$)[:：,，;；。!?？！]*/g;
const quant=/有多少|有幾(?:個|家|間|筆)?|幾(?:個|家|間|筆)|多少(?:個|家|間|筆)?|總數|總計|各有|團體數|社團數|有幾筆|數量|小計/;
const dword=/名冊|團體|協會|學會|宗教|慈善|體育|文化|社團|公會|合作社|老人會|社區發展|總數/;
const noName=/不用(?:查|找|列)?(?:團體)?(?:全名|特定名稱|具名資料)|(?:不是|不想|不要|不必)(?:要)?(?:找|查)(?:哪個|特定|團體)?(?:團體名稱|協會名稱|個別團體|特定(?:團體|協會)?|名稱)|只(?:想|要|需)(?:知道|看|查|給|列)?(?:存續|總數|數量|小計)|不用列(?:聯絡|人名|地址)|不要列(?:聯絡|人名|地址)/;
const artifact=/更新(?:日|日期|月份|到)|資料(?:是)?(?:截至|哪天|日期|更新|來源)|哪(?:天|一日|個月)的資料|截至|更新日|名冊日期|這份名冊更新/;
const correct=/^(?:前面(?:說錯了|不用了)[，,。；;]?)?(?:更正[，,:：]?|不是.{1,12}[，,]|前面說錯了)/;
const include=/包含.{0,8}已解散|含(?:有|了)?已解散|連.{0,5}解散.{0,6}(?:算|計|要)|解散也算/;
const onlyGone=/(?:只|僅|改)(?:要|看|算|計|列|問|查)?(?:已)?解散(?:的)?/;
const onlyLive=/(?:只|僅)(?:看|要|算|列|查|計)(?:仍在|還在|尚在|存續|運作|營運|未解散)|不(?:包含|包括|含有|含|計入|算)(?:已)?解散/;
const groupWord='(?:團體|協會|學會|社團|公會|合作社|老人會)';
const directGoneBefore=new RegExp('已解散(?:的)?[\\p{Script=Han}]{0,14}'+groupWord+'[，,：:]?(?:有幾|有多少|共有|一共有|總數|數量|各有|幾個|多少個|的有幾)','u');
const directGoneAfter=new RegExp('(?:'+groupWord+'[，,：:]?(?:中|裡|當中)?(?:有幾|有多少|其中有幾|其中有多少)(?:個|家|間|筆)?已解散|'+groupWord+'[，,：:]?(?:中|裡|當中|其中)?已解散(?:的)?(?:有幾|有多少|總數|數量|各有|共有)|(?:有幾|有多少|多少|幾)(?:個|家|間|筆)?已解散(?:的)?[\\p{Script=Han}]{0,14}'+groupWord+')','u');
const liveMention=/存續|還在運作|還在營運|是否還在/;
const notRegion=/不是(?:要查|查|問|只問)?(?:全縣|全部|屏東縣全部)/g;
// A lookup of public organizations is not a request for the organizations' members.
const excludedDirectorySubjects=/(?:不是|並非|不要|不想|不用|不必|也不|不)(?:要|拿|找|查|看|索取|問|提供|列|給我|下載|要拿|要查){0,3}(?:全縣(?:的)?|協會(?:的)?|各協會(?:的)?|團體(?:的)?)?(?:會員|社員)(?:的|個人)?(?:名冊|名簿|名單|資料|電話|清冊)?(?=$|[，,。；;!?？！、])/g;
const excludedCounty=/(?:不是|並非|不要|不想|不用|也不|不)(?:要|想|查|找|看|列|算|查詢){0,3}(?:全縣|全屏東|整個屏東縣)(?=$|[，,。；;!?？！、])/g;
// Recognize lists of fields explicitly excluded from a public organization lookup.
const privateMemberField='(?:(?:協會|合作社|各團體)(?:的)?(?:內部(?:的)?)?|內部(?:的)?|私人(?:的)?|個人(?:的)?)?(?:會員|社員)(?:的|個人)?(?:姓名|名冊|名簿|名單|清冊|清單|資料|個資|電話|地址|住址|手機)?';
const privateFields='(?:'+privateMemberField+'|(?:私人|個人|內部)(?:的)?(?:姓名|名冊|資料|個資|電話|手機|住址|地址)|姓名|電話|手機|住址|地址|聯絡資料|個資|全縣(?:的)?|整個屏東(?:縣)?|屏東全縣|全屏東(?:縣)?)';
const excludeFields='(?:'+privateFields+')(?:[、,，]|或(?:是)?|與|及|和)(?:'+privateFields+')';
const negativeFields=new RegExp('(?:^|[、,，。?!？！;；:：])(?:也)?(?:並非要|沒有問|沒有要|不需要|不想|不用|不必|不含|不擴到|不要|勿|不|未)(?:要|看|找|查|問|拿|列|放|提供|查詢|顯示|包含|包括|展示){0,3}(?:任何|任何的|全體|全部|一切)?(?:'+excludeFields+'|'+privateFields+')(?:(?:[、,，]|或(?:是)?|與|及|和)(?:'+privateFields+'))*(?=$|[、,，。?!？！;；:：])','g');
const suffixNegativeFields=new RegExp('(?:^|[、,，。?!？！;；:：])(?:任何|全體|全部)?(?:'+excludeFields+'|'+privateFields+')(?:(?:[、,，]|或(?:是)?|與|及|和)(?:'+privateFields+'))*(?:都不(?:要|用|必)|不(?:要|用)(?:列|放|提供))(?=$|[、,，。?!？！;；:：])','g');
function publicListClaim(input){
 let s=norm(input);
 if(!s||s.length>290)return null;
 s=s.replace(reset,'').replace(negativeFields,'，').replace(suffixNegativeFields,'，').replace(excludedDirectorySubjects,'').replace(excludedCounty,'');
 if(/會員|社員|個資|電話|手機|地址|聯絡方式|住址|簽到|選票|理監事|負責人|理事長|成立|申請|改選|解散|改名|補助|會費|章程|入會|退會|法院|公司|公所|報名|隱私|上網|張貼|外洩|停權/.test(s))return null;
 const categories=[['社區發展協會','t',/社區發展協會(?:名冊|清冊|名錄)?/],['學術文化團體','c',/(?:學術文化|學術|文化)(?:相關|類)?(?:團體|協會|學會)/]];
 const hits=categories.filter(x=>x[2].test(s));
 if(hits.length!==1||/團體數|社團數|只(?:想|要)?(?:看|查|算|知道)?(?:數量|總數)|先給數量|不用列|不要列/.test(s))return null;
 if(!/(?:哪些|哪幾個|有哪些|列.{0,9}(?:團體|協會|名單|清冊)|(?:公開|團體)(?:清冊|名簿|名錄|名冊|清單)|(?:找|查|看).{0,18}(?:名冊|清冊|名錄|清單)|名冊.{0,10}(?:入口|更新|在哪|哪裡|連結)|(?:找|查).{0,18}公開(?:的)?(?:社區發展協會|(?:學術文化|文化)(?:相關|類)?團體))/.test(s))return null;
 if(!/(?:查|找|看|列|哪些|哪幾個|名冊|名錄|清冊|清單)/.test(s))return null;
 return {s,filter:{name:hits[0][0],key:hits[0][1]}};
}
function query(input,towns,cats,prior){
 let raw=norm(input);
 if(prior?.kind==='region'&&prior.waitingForRegion){
  const bare=raw.replace(/^(?:我想查|我要查|請查|查|是)?(?:屏東縣)?/,'').replace(/[。!?？！]+$/,'');
  const picked=(towns||[]).find(x=>norm(x)===bare||(norm(x)!=='屏東市'&&norm(x).slice(0,-1)===bare));
  if(picked)raw=prior.s.replace(/[;；]名冊查詢確認:先選鄉鎮[。.]?$/,'')+'；'+norm(picked);
 }
 if(!raw||raw.length>490)return null;
 const localList=publicListClaim(raw);
 if(localList){
  const region=(towns||[]).filter(town=>{const f=norm(town),b=f.slice(0,-1);return localList.s.includes(f)||b!=='屏東'&&new RegExp(b+'(?!會|里|路|村|街|鄉公所|鎮公所)').test(localList.s);});
  if(region.length===1&&!/全縣|全屏東|整個屏東縣|比較|及各地/.test(localList.s))return {kind:'public-list',regions:region,filter:localList.filter};
 }
 let s=raw,resetFound=false;
 for(const m of raw.matchAll(reset)){const tail=raw.slice(m.index+m[0].length);if(tail){s=tail;resetFound=true;}}
 const force=/名冊查詢確認:(全縣|先選鄉鎮)/.exec(s)?.[1];
 const needsDates=artifact.test(s),negativeName=noName.test(s),correction=correct.test(s);
 const wantsSource=/名冊(?:的)?來源|來源連結|資料(?:的)?來源|哪一份(?:官方|縣府)?名冊|從哪(?:裡|邊).{0,7}(?:取|來|找|名冊)/.test(s);
 const wantsNames=/(?:有哪些|可以列(?:出|一下)|列出名稱|名單有誰)/.test(s)&&!/不是查所有社團名字|不用列|不要列/.test(s);
 const shiftCount=/^(?:那|所以|請|幫我)?(?:改成|換成|改為|改查|改看|改統計|換成只看|重算)?(?:只算|只統計|只計|改算|重算)(?=.{1,110})/.test(s);
 let relevant=s.replace(notRegion,'').replace(/(?:不是|並非|不查|不用查|不是問)(?:在|要)?(?:問|查|找)?(?:公司(?:營業)?登記|工商(?:營業)?登記|會員名冊|社員名冊|個人名單|特定團體|團體全名|哪個特定名稱)(?=$|[，,。；;、])/g,'');
 const replaceRegion=!resetFound&&!force&&prior?.kind==='count'&&/^(?:剛才|剛剛|前面|原先|把|更正|原本)/.test(s)&&/(?:改成|換成|改查|換查|改看)/.test(s);
 if(replaceRegion){
  const suffix=relevant.split(/改成|換成|改查|換查|改看/).at(-1);
  if((towns||[]).some(t=>norm(t)!=='屏東市'&&suffix.startsWith(norm(t).slice(0,-1))||suffix.startsWith(norm(t))))relevant=suffix;
 }
 const exactSubtitle=!resetFound&&!force&&prior?.kind==='count'&&/^(?:不是|不要|不算|只|改看|改算|改查|改為|更正)/.test(s)&&/地方(?:和|與|及)?分類|區域(?:和|與|及)?類別|同(?:樣|一個)?(?:地區|鄉鎮|地方)|(?:保留|其他|其餘).{0,7}(?:條件|鄉鎮|地區|地方|類別|分類).{0,4}(?:不變|照舊|一樣|不用改)|(?:看|算|查|改)(?:全部|所有)(?:名冊)?類別/.test(s)&&/存續|已解散|全部類別|所有類別/.test(s);
 const allFilters=/^(?:不要|不算).{0,24}(?:看|算|查|改)(?:全部|所有)(?:名冊)?類別|(?:改看|改算|改查)(?:全部|所有)(?:名冊)?類別/.test(s);
 const narrowSport=/(登山健走|登山健行|健走步道)(?:的|類(?:型)?)?(?:團體|協會|社團|學會)/.exec(relevant)?.[1];
 const locs=[],keys=(towns||[]).map(town=>[town,norm(town).slice(0,-1),norm(town)]).filter(([,base])=>base);
 let rejectedRegion=false;
 for(const [,base,full] of keys){
  const neg=new RegExp('(?:不是|不要|不查|不要算|不包括|排除)(?:問|找|查)?(?:屏東)?'+full+'(?=$|[，,。；;、])|(?:不是|不查|排除)(?:屏東)?'+base+'(?=$|[，,。；;、])|(?:屏東)?'+full+'(?:先)?(?:不要|不算|不用查|不列|排除)(?=$|[，,。；;、])','g');
  const negAlias=base!=='屏東'&&new RegExp('(?:^|[，,。；;、])(?:屏東)?'+base+'(?:先)?(?:不要|不算|不用查|不列|排除)(?=$|[，,。；;、])','g');
  const cleaned=relevant.replace(neg,'');
  const after=negAlias?cleaned.replace(negAlias,''):cleaned;
  if(after!==relevant)rejectedRegion=true;
  relevant=after;
 }
 for(const [town,base,full] of keys){
  let at=relevant.indexOf(full);
  if(at<0&&base!=='屏東'){
   const m=new RegExp(base+'(?!會|里|路|村|街|鄉公所|鎮公所|公司)').exec(relevant);if(m)at=m.index;
  }
  if(at>=0)locs.push([town,at]);
 }
 locs.sort((a,b)=>a[1]-b[1]);
 let regions=locs.map(x=>x[0]);
 const filters=[];
 const choices=cats||[];
 for(const [name,pattern] of choices){
  const re=new RegExp(pattern.source,pattern.flags.replace(/[gy]/g,''));
  const m=re.exec(relevant);if(m)filters.push({name,key:'c',at:m.index});
 }
 const communityType=/社區發展協會|社區發展組織|社區發展類(?:型)?/;
 const typeList=[['社區發展協會',communityType],['合作社',/一般合作社|普通合作社|合作社/],['社會團體',/社會團體/],['職業團體',/職業團體/]];
 for(const [name,pattern] of typeList){
  const m=pattern.exec(relevant);if(m&&!filters.some(f=>f.name.includes(name)))filters.push({name,key:'t',at:m.index});
 }
 filters.sort((a,b)=>a.at-b.at);
 const explicitCommunityAlias=/社區發展類(?:型)?/.test(relevant)&&filters.some(f=>f.key==='t'&&f.name==='社區發展協會')&&/存續|未解散|各有|幾(?:個|家|間|筆)|有多少|數量|總數/.test(relevant);
 const statusInput=regions.reduce((acc,town)=>acc.replaceAll(norm(town),''),s);
 const statusLive=onlyLive.test(statusInput),statusExtra=include.test(statusInput.replace(/不(?:包含|包括|含有|含|計入|算)(?:已)?解散/g,''));
 const statusBody=statusInput.replace(/(?:不是|不查|不要|並非)(?:要|看|算|計入|包括|查|問)?已解散(?:的)?[^，,。；;!?？！]{0,16}(?=[，,。；;!?？！]|$)/g,'');
 const goneInCount=!statusLive&&!statusExtra&&quant.test(relevant)&&
   (directGoneBefore.test(statusBody)||directGoneAfter.test(statusBody));
 const statusGone=onlyGone.test(statusInput)||goneInCount;
 const justStatus=!resetFound&&!force&&prior?.kind==='count'&&(statusLive||statusGone)&&
   /^(?:那|再|請|幫我)?(?:改成|換成|改為|改看|改查)?(?:只|僅)(?:想|要|看|算|查|列|計)?(?:只|僅)?(?:看|算|查|列|計)?(?:存續|未解散|已解散|解散|還在運作)(?:的)?[。?!？！]*$/.test(s);
 const separateCategory=filters.length>1&&/都算進去嗎|也(?:要|會)算進去嗎|一起算進去嗎|是否(?:也)?算進去/.test(s);
 const uncertainName=regions.length>0&&/(?:團體|協會)?(?:全名|名稱|名字).{0,10}(?:記不清|不記得|不確定|記錯)|記不清.{0,8}(?:全名|名字|名稱)/.test(s)&&/(?:兩地|哪個|可能|補什麼|要補|想查|找哪個|找的)/.test(s)&&!/改名|取名|重名|撞名|設立|籌組|立新|成立|命名|登記可用/.test(s);
 if(uncertainName&&!quant.test(s))return {kind:'need-name',regions};
 const explicitAll=/(?:全縣|整個屏東縣|屏東縣(?:全部|所有))/.test(relevant)||force==='全縣';
 const carry=!resetFound&&!force&&prior?.kind==='count'&&((correction&&regions.length===1&&/其他(?:條件)?一樣|其餘(?:條件)?不變|只想知道|總數|一共有/.test(s))||((replaceRegion||rejectedRegion)&&regions.length===1&&/一樣|相同|照舊|不變/.test(s))||exactSubtitle||justStatus||shiftCount&&regions.length===1);
 if(carry&&!regions.length&&!explicitAll)regions=[...prior.regions];
 const probe=locs.length?relevant.slice(locs.at(-1)[1]):relevant;
 const unsupported=(!filters.length&&!carry&&(regions.length||explicitAll)&&(resetFound||/存續|未解散|還在運作|總數|總計|團體數|小計|已解散/.test(relevant)))?
   /(?:鄉|鎮|市|全縣|整個屏東縣)(?:的|目前|登記的|已立案的)*(?:有(?:幾|多少)(?:個|家|間|筆)?|(?:多少|幾)(?:個|家|間|筆))?([\p{Script=Han}]{1,12}?類(?:型)?)(?=(?:民間)?(?:團體|協會|社團|學會)|存續|未解散|已解散|目前|[，,]|有|幾|多少)/u.exec(probe)?.[1]:'';
 const knownGeneric=/^(?:全|全部|所有|各|各種|各類|全部名冊|所有名冊|名冊|兩|三|四|五|這幾|這兩|這三)類(?:型)?$/;
 const unknownType=unsupported&&!knownGeneric.test(unsupported);
 const listTarget=filters.length||dword.test(relevant)||carry||unknownType||narrowSport;
 const standaloneShift=shiftCount&&(regions.length===1||explicitAll)&&filters.length>0;
 if(!(quant.test(relevant)||carry||force||standaloneShift)||!listTarget)return null;
 if(!regions.length&&!explicitAll&&!force&&!(negativeName||needsDates||(goneInCount&&filters.length===1))&&!/比較|各有|分開/.test(s))return null;
 if(/幾個人|幾位|多少人|多少錢|多少費用|多少預算|幾天|幾年|幾月|幾歲|幾次|幾成|比例|每個團體|(?:有多少|有幾|多少名|幾位)(?:個|位|名)?(?:會員|社員|理事|監事|工作人員)|(?:會員|社員|理事).{0,5}(?:有多少|總數|有幾個)|一個團體.{0,9}(?:要|最多|至少)/.test(relevant))return null;
 if(/解散(?:後|時).{0,12}(?:清算|財產|登記|報備)|(?:如何|怎麼)(?:辦理)?清算|成立(?:需要|要件)|申請(?:資料|補助|流程)|怎麼(?:解散|成立|報名|加入)|如何(?:解散|成立|報名)|會員人數|理事名額|改選要|會員資格|補助款|法人登記|討論預算|費用要|法院扣押|會費|名冊要報|會員大會|註冊流程|(?:改|變更|修)章程|怎麼報名|怎麼成立|要申請|需要資金|怎麼辦理/.test(relevant))return null;
 if(/「[^」]{2,40}」|『[^』]{2,40}』|重複|撞名|想取名|名稱是否可用/.test(relevant))return null;
 if(/(?:公司|工商)(?:營業)?登記|會員名冊|社員名冊/.test(relevant))return null;
 if(narrowSport&&regions.length&&quant.test(relevant))return {kind:'unsupported',name:narrowSport,regions,sport:true,scope:statusGone?'gone':statusExtra?'all':'live'};
 if(unknownType)return {kind:'unsupported',name:unsupported,regions};
 if(!standaloneShift&&!carry&&!force&&!resetFound&&!correction&&!negativeName&&!needsDates&&!statusLive&&!statusGone&&!statusExtra&&!explicitCommunityAlias&&regions.length<2&&filters.length<2&&!/只要|比較|各有|總數|小計|總計|團體數/.test(s))return null;
 if(carry&&allFilters){filters.length=0;filters.push({name:'全部名冊類別',key:'all'});}
 else if(!filters.length&&carry)filters.push(...prior.filters);
 if(!filters.length&&/文化/.test(s))return null; // no agreed type: don't silently count all
 if(!filters.length)filters.push({name:'全部名冊類別',key:'all'});
 if(regions.length>5||filters.length>4)return {kind:'narrow',regions,filters,scope:'live'};
 if(explicitAll&&!regions.length)regions=[''];
 const preserveScope=carry&&!statusLive&&!statusGone&&!statusExtra&&!liveMention.test(s)&&(/其他(?:條件)?一樣|其餘(?:條件)?不變/.test(s)||replaceRegion&&/一樣|照舊|不變/.test(s)||exactSubtitle||shiftCount)&&['live','gone','all','both'].includes(prior.scope);
 const scope=preserveScope?prior.scope:statusGone&&!statusExtra?'gone':statusExtra?(statusLive||liveMention.test(s)||/差別|分開|各有|也想|如果|話是/.test(s)?'both':'all'):'live';
 if(!regions.length)return {kind:'region',regions,filters,scope,s,needsDates,waitingForRegion:force==='先選鄉鎮'};
 const relation=/各(?:類|種)|兩類|三類|這(?:兩|三)類|類別.{0,8}各|分開.{0,8}(?:小計|算|統計)|(?:學術文化|文化)類.{0,8}(?:慈善|宗教|體育)類.{0,8}各/.test(relevant);
 if(regions.length>1&&filters.length>1){
  const chunks=relevant.split(/[，,。;；、]|和|與|跟|及/).filter(Boolean);
  const pairs=[];
  for(const c of chunks){
   const local=regions.filter(d=>c.includes(norm(d))||norm(d).slice(0,-1)!=='屏東'&&c.includes(norm(d).slice(0,-1)));
   const kinds=filters.filter(f=>f.key==='c'&&choices.some(([name,re])=>f.name===name&&new RegExp(re.source,re.flags.replace(/[gy]/g,'')).test(c))||f.key==='t'&&typeList.some(([name,re])=>f.name===name&&re.test(c)));
   if(local.length===1&&kinds.length===1)pairs.push([local[0],kinds[0]]);
  }
  if(!/每個鄉鎮|每個地方|每一地區|每地各算/.test(relevant)&&pairs.length===regions.length&&new Set(pairs.map(x=>x[0])).size===regions.length)return {kind:'count',regions,filters,pairs,scope,needsDates,wantsSource,wantsNames,separateCategory,refined:standaloneShift||shiftCount&&carry};
  if(!relation&&!/各有|各(?:幾|多少)|分開|比較/.test(relevant))return {kind:'narrow',regions,filters,scope};
 }
 return {kind:'count',regions,filters,scope,needsDates,wantsSource,wantsNames,separateCategory,refined:standaloneShift||shiftCount&&carry};
}
function response(input,plan,rows,meta){
 if(!plan)return null;
 const q=String(input??'').trim();
 const nav={label:'到團體查詢頁篩選',view:'search',sub:''};
 const out=(title,summary,steps=[],tail={})=>({direct:true,category:'團體查詢',title,summary,steps,actions:[nav],questionState:(plan.kind==='need-name'||plan.refined||plan.wantsSource||plan.wantsNames||plan.separateCategory)?{focus:'cross-directory-count-scope',domain:'directory-count-refinement'}:{focus:tail.choices?'clarify':'compound'},...tail});
 if(plan.kind==='unsupported'){const sportChoice=plan.sport&&plan.regions.length===1?{choiceHeading:'改查較大的名冊類別？',choices:[{label:'查看全部體育運動團體',question:plan.regions[0]+'體育運動團體有幾個？'+(plan.scope==='gone'?'只算已解散':plan.scope==='all'?'包含已解散':'只算存續')+'。'}]}:{};return out('團體名冊統計｜未找到這個獨立分類','「'+plan.name+'」不是這份名冊中小屏能獨立統計的類別，我不會把它算成 0，也不會改算全部。可到團體查詢頁以名稱關鍵字查找，或改用名冊中的正式類別，例如「體育運動團體」。',[],sportChoice);}
 if(plan.kind==='need-name')return out('團體名稱記不清，可用名稱片段和鄉鎮查','不用猜是不是公司，也不用給個人的姓名或電話。知道團體名稱裡兩三個字、可能的鄉鎮或團體類別，就可以到團體查詢頁縮小。'+(plan.regions.length?'您目前提供的是'+plan.regions.join('、')+'；可保留兩地一起查，也可只看其中一地。':''));
 if(plan.kind==='narrow')return out('團體名冊統計｜先確認要分開數哪幾組','您提到多個鄉鎮市和類別。可補充「每個鄉鎮各算兩類」，或指定各地要算的類別；我不把不同條件一起合算。');
 if(plan.kind==='region'){
  const chosen=/名冊查詢確認:先選鄉鎮/.test(norm(q));
  return out('團體名冊統計｜先確認地區','您要查全屏東縣，還是某一個鄉鎮市？選定後可依同一名冊列出數量和更新日期。',[],chosen?{}:{choiceHeading:'選擇要查的地區範圍',choices:[['查全屏東縣','全縣'],['我想補充鄉鎮市','先選鄉鎮']].map(([label,id])=>({label,question:q+'；名冊查詢確認：'+id+'。'}))});
 }
 if(plan.kind==='public-list'){
  const [town]=plan.regions, {key,name}=plan.filter, isCommunity=key==='t';
  const refs=[{title:isCommunity?'屏東縣社區發展協會（政府資料開放平臺）':'屏東縣人民團體名冊（政府資料開放平臺）',source:'https://data.gov.tw/dataset/'+(isCommunity?'140069':'142753')}];
  const sourceLine=(meta?.sources||[]).find(x=>typeof x==='string'&&(isCommunity?x.includes('社區發展協會名冊'):x.includes('社會處人民團體名冊匯出')));
  const actualDate=sourceLine?.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  const version=String(meta?.updatedAt||'').match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  const date=actualDate?'本站這一類的來源版本：'+actualDate+'。':version?'本站整合版本：'+version+'；未標示這一類的來源日期。':'本站目前未標示可核對的資料日期。';
  const title=town+'｜'+name+'公開團體名冊';
  if(!Array.isArray(rows)||!rows.some(x=>x[key]===name))return out(title,'目前無法從本站資料核對，不把缺資料當成零。可用下方官方名冊的鄉鎮欄，只篩選'+town+'。',[],{refs});
  const names=[...new Set(rows.filter(x=>x.d===town&&x[key]===name&&x.s!=='已解散').map(x=>String(x.n??'').trim()).filter(Boolean))];
  const summary=names.length?'只查'+town+'。本站這一版有 '+names.length+' 個符合類別、未標為已解散的團體。':'本站這一版沒有找到'+town+'符合的團體，不代表該地現在沒有；可再查官方資料。';
  return out(title,summary+' '+date+' 這是團體名錄，不是各團體會員名冊。',names.length?[[names.length>12?'符合條件的團體名稱（前12筆）':'符合條件的團體名稱',names.slice(0,12).join('、')]]:[],{refs,notes:['只列團體名稱、不列會員個資；資料可能和官方最新版本不同。']});
 }
 if(!Array.isArray(rows)||!rows.length)return out('團體名冊統計｜資料暫不可用','目前未能載入名冊，不把無法讀取誤報為零。可稍後再查，或到團體查詢頁確認。');
 const date=/^\d{4}-\d{2}-\d{2}/.exec(String(meta?.updatedAt??''))?.[0]??'';
 const provenance=date?'名冊更新：'+date+'（以下各項均採同一份名冊）。':'名冊沒有提供更新日期，不能當作今天的即時數量。';
 const stat=plan.scope==='gone'?'只計名冊標為已解散的團體。':plan.scope==='all'?'以下數量包含存續及名冊已標為解散的團體。':plan.scope==='both'?'分列存續、含已解散與差額。':'以下只計名冊未標示為已解散的團體。';
 const pairs=plan.pairs||plan.regions.flatMap(d=>plan.filters.map(f=>[d,f]));
 const unsupported=new Set(), summary=[], listed=[];
 for(const [d,f] of pairs){
  if(f.key!=='all'&&!rows.some(r=>r[f.key]===f.name)){unsupported.add(f.name);continue;}
  const rs=rows.filter(r=>(!d||r.d===d)&&(f.key==='all'||r[f.key]===f.name));
  const alive=rs.filter(r=>r.s!=='已解散').length,gone=rs.length-alive;
  const count=plan.scope==='all'?'含已解散 '+rs.length+' 個':plan.scope==='gone'?'已解散 '+gone+' 個':plan.scope==='both'?'存續 '+alive+' 個，含已解散 '+rs.length+' 個（相差 '+gone+' 個）':'存續 '+alive+' 個';
  summary.push([(d||'屏東縣')+'｜'+f.name,count]);
  if(plan.wantsNames&&pairs.length===1){
   const names=(plan.scope==='gone'?rs.filter(r=>r.s==='已解散'):plan.scope==='live'?rs.filter(r=>r.s!=='已解散'):rs).map(r=>String(r.n??'').trim()).filter(Boolean);
   if(names.length)listed.push(['符合條件的團體名稱'+(names.length>12?'（前12筆）':''),names.slice(0,12).join('、')]);
  }
 }
 const first=summary.length===1?summary[0][0]+'：'+summary[0][1]+'。\n\n':'';
 const sourceSteps=[];
 const sources=Array.isArray(meta?.sources)?meta.sources.map(String):[];
 const official=sources.some(s=>s.includes('社會處人民團體名冊匯出'));
 if(plan.wantsSource){
   const socialDate=sources.find(s=>s.includes('社會處人民團體名冊匯出'))?.match(/\d{4}-\d{2}-\d{2}/)?.[0];
   sourceSteps.push(['本次統計使用的資料',official?'本站整合名冊的來源包括屏東縣政府社會處人民團體名冊匯出'+(socialDate?'（'+socialDate+'）':'')+'；上面的日期是本站名冊版本。政府資料開放平臺可另行查閱縣府公開名冊；兩邊版本及欄位不一定相同。':'本版沒有可核對的來源名稱，不能把其他名冊當作這個數字的來源。']);
 }
 const distinct=plan.separateCategory?'只查其中一個類別時，不把另一類加進去；以下把您提到的類別分開計，不合算。\n\n':'';
 return out('團體名冊統計｜'+(plan.regions.length===1?(plan.regions[0]||'屏東縣'):'各鄉鎮市分開統計'),first+distinct+provenance+'\n\n'+stat,[...(summary.length>1?summary:[]),...listed,...sourceSteps],{
  ...(plan.wantsSource&&official?{refs:[{title:'屏東縣人民團體名冊（政府資料開放平臺，供對照）',source:'https://data.gov.tw/dataset/142753'}]}:{}),
  notes:['依本站名冊的鄉鎮市、類別與登記狀態統計；不代表即時營運狀況。',...(unsupported.size?['這份名冊沒有可核對的類別：'+[...unsupported].join('、')+'，不當成零。']:[])]
 });
}
if(typeof module==='object'&&module.exports)module.exports={query,response,publicListClaim};
else root.RegistryCountIntent={query,response,publicListClaim};
})(typeof window==='object'?window:globalThis);
