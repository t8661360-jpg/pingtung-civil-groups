(function(root){
'use strict';
const menus={assoc:'一般協會／社會團體',coop:'普通合作社'};
const link=(coop,n)=>({title:(coop?'合作社選舉罷免辦法':'人民團體選舉罷免辦法')+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+(coop?'D0050022':'D0050093')+'&flno='+n});
const patterns={
cap:/(?:圈|寫|填|選票|連記|名額).{0,9}超(?:過|出)|超(?:過|出).{0,7}(?:名額|應選|連記)|(?:選|應選).{0,7}(?:席|名|人).{0,12}(?:寫|填|圈)了?/,
duplicate:/同一(?:個人|人|位|名|候選人).{0,9}(?:寫|填|圈).{0,5}(?:兩|二|2)次|重複.{0,6}(?:寫|填|圈)|(?:寫|填|圈).{0,5}(?:兩|二|2)次/,
partial:/塗改|模糊|圈錯|看不[出清]|部分(?:無效|寫錯)|(?:一|這|那)(?:個名字|格).{0,7}(?:無效|寫錯)|不是整張/,
sameName:/同名|名字一樣|姓名一樣/,
blank:/白票|空白|整張沒(?:畫|圈|寫)/,
pencil:/鉛筆|劃卡/,
tie:/同票|票.{0,4}(?:持平|相同|一樣)|(?:最後|末).{0,7}平手/,
dual:/(?:同時|也).{0,10}(?:當選|選上)|兩職|兩個職務|兼得/,
reserve:/候補.{0,10}(?:遞補|放棄|不接)|書面放棄|不接受當選/,
challenge:/異議|申訴|公告日期|爭議|宣布(?:的|結果|日期)|收到通知/,
seal:/拆(?:封|票|開)|封(?:口|存)|重算|票袋|包封/
};
function coopDeclinedElection(q){
 const t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>280)return null;
 const u=t.replace(/(?:不是|並非)(?:信用合作社|信用社|信合社)(?=[，。；,;]|$)/g,'');
 if(/信用合作社|信用社|信合社|農會|漁會|公會|工會|協會|罷免|附帶異議|有效票|選票|辭職|辭任|准辭|已就任|已任職|名次同票/.test(u))return null;
 if(!/(?:正式|普通|一般|有限責任)?合作社/.test(u))return null;
 if(!/當選|選上/.test(u)||!/不接受|不接|拒絕|放棄當選|不想接|沒答覆|未答覆|沒回覆|不回|未回覆/.test(u))return null;
 if(!/通知|書面|紙本|寫(?:信|函)|候補|遞補/.test(u))return null;
 const rawDay=u.match(/(?:收到|接到|收到了|接獲)(?:當選)?通知(?:之後|之日起|後)?第?([0-9一二兩三四五六七八九十]{1,3})(?:天|日)/)?.[1];
 const nums={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10};
 const day=nums[rawDay]??Number(rawDay);
 const written=/書面|紙本|寫(?:信|函)/.test(u)&&!/(?:沒|未|沒有)(?:用|以)?書面|只有口頭|只口頭/.test(u);
 const neverAnswered=/在此之前沒回覆|到期前沒回覆|期限內(?:没|沒|未|沒有)回覆|第一次.{0,8}(?:書面|拒絕)/.test(u);
 const clock='合作社須在當選人名單公告後七日內通知當選人；當選人不接受，須自接到通知之日起七日內書面答覆。這是兩個不同的起算點。';
 const standard='期限內未書面答覆，視為接受；依法表示不接受才由候補人依次遞補，不能當成就任後請辭。';
 let summary=clock+standard;
 if(day>0&&day<=7&&written)summary='依你說的，接到當選通知後第'+day+'天已書面答覆不接受，尚在七日期限內；由候補人依次遞補。';
 else if(day>7&&neverAnswered)summary='第'+day+'天才首次書面拒絕，按你說期限內沒有書面答覆，已視為接受；不能只靠這封逾期回覆直接讓候補遞補。';
 return {direct:true,category:'普通合作社｜不接受當選',title:'不接受當選：分開看通知與書面答覆兩個七日',summary,steps:[
  ['先看公告，再看本人接到通知的日期',clock],
  ['核對書面答覆與候補順序',standard+'請留存通知送達及書面回覆證明；若仍想卸任，另查實際階段的辭任程序。']
 ],refs:[link(true,36),link(true,51)],questionState:{focus:'coop-declined-election'}};
}
function route(q,prev){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>480)return null;
 const choice=raw.match(/^櫃檯確認選票團體:(assoc|coop)$/)?.[1];
 const base=choice?prev?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問|不涉及)(?:一般|普通)?(?:一般協會|協會|合作社|罷免|公會)(?=[，。,！!?？、；;:：]|$|[，、再而是])/g,'');
 if(/信用合作社|信合社|農會|漁會|工會|勞工公會|商業公會|職業公會|同業公會|工業會|公司股東|社區發展協會|管委會|理事會.{0,5}(?:互選|改選|選出)理事長|理事會主席|監事會主席|(?:罷免|議案).{0,5}(?:投票|票數|同票)/.test(t))return null;
 /* 每日巡檢 2026-12-17：只問選票寫錯名字、多寫字算不算無效，交給選票無效情形答案 */
 if(!choice&&!prev&&/(寫錯|錯字|多寫|寫的不對|寫得不對|名字.{0,4}不對|姓名.{0,4}不對)/.test(t)&&/(無效|廢票|有效|算嗎|還算|算不算)/.test(t)&&!/(異議|檢舉|證據|保全|法院|銷毀|保存|已經|開票後|結果|當選|重算|監票.{0,8}反映|主席.{0,6}(認定|說)|唱票)/.test(t)&&!/(圈了|圈選|超圈|上限|應選|連記)/.test(t))return null;
 const hasAssoc=/協會|社會團體/.test(t),hasCoop=/合作社/.test(t);
 if(hasAssoc&&hasCoop)return null;
 const flags=Object.fromEntries(Object.entries(patterns).map(([k,re])=>[k,re.test(t)]));
 const ballot=flags.cap||flags.duplicate||flags.partial||flags.sameName||flags.blank||flags.pencil;
 const setting=/選(?:[舉票前]|三|二|[0-9])|改選|選.{0,5}(?:理監事|理事|監事)|理事.{0,6}最後|最後.{0,6}席|選票|監票|開票|計票|唱票|投票/.test(t);
 const follow=!choice&&!!prev?.group&&/^(?:那|所以|如果|更正|補充)/.test(t)&&!/另問|換題|新題|會費|預算/.test(t)&&!hasAssoc&&!hasCoop;
 const group=choice||(hasCoop?'coop':hasAssoc?'assoc':follow?prev.group:null);
 // Only decide an ordinary association's single raw selection ballot here.
 // Keep mixed counting, objections and other organizations on their own routes.
 if(group==='assoc' && /選票|原票|一張.{0,8}圈|選.{0,10}(?:理事|監事)|(?:理事|監事).{0,8}(?:選舉|選票)|改選.{0,40}(?:票|一格|其餘)|這組.{0,8}上限/.test(t)
  && !/(?:乙|丙|丁)票|罷免|會費|修章|補助|決算|不具.{0,4}投票權|發錯票|蓋章|沒蓋|印錯|選務.{0,4}人員|候補|申訴|異議|公告日期|拆封|重算|[二兩2]次/.test(t) && (!/同票/.test(t) || /認定.{0,14}(?:正反|表決)|正反(?:意見)?同票/.test(t))){
  const N='([0-9一二兩三四五六七八九十]+)',unit='(?:個|位|名|席|格|人)';
  const num=(x)=>{
   if(/^\d+$/.test(x))return Number(x);
   const p={一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
   if(x.includes('十')){const [l,r]=x.split('十');return (p[l]||1)*10+(p[r]||0);}
   return p[x]||0;
  };
  const markRe=new RegExp('(?:圈(?:選)?|勾(?:選)?|畫|劃|填|寫|戳)(?:了|有|選了|寫了)?'+N+unit,'g');
  const capRe=new RegExp('(?:最多(?:可)?(?:圈(?:選)?|勾(?:選)?|填|選|戳|畫|劃)?|至多(?:可)?(?:圈(?:選)?|勾(?:選)?|填|選|戳|畫|劃)?|(?:可以|可|限|只能|只給|只准)(?:圈(?:選)?|勾(?:選)?|選|寫|戳|劃)?|(?:連記|合法|圈選|每張)?上限(?:是|為)?)'+N+unit,'g');
  const declared=t.split(/[，,。；;！？?!]/).filter(x=>!/(?:不是|並非|沒有)(?:只)?(?:圈|勾|畫|劃|多圈|超圈|超選)|不(?:知道|確定)|不清楚|忘了/.test(x)).join('，');
  const foundCaps=[...declared.matchAll(capRe)].map(m=>num(m[1]));
  const reported=declared.replace(capRe,'').replace(/(?:不知道|不確定|不清楚|忘了)[^，,。；;！？?!]*/g,'');
  const total=reported.match(new RegExp('(?:合計|合共|總共|共)'+N+unit+'(?:不同|候選人)'));
  const marks=total?num(total[1]):[...reported.matchAll(markRe)].map(m=>num(m[1])).at(-1);
  const unknown=(/(?:不(?:知道|確定)|不清楚|忘了).{0,22}(?:名額|應選|限制連記|上限|(?:最多|可以|能)圈|圈幾個)|(?:最高|最多|上限).{0,12}(?:不知道|不確定|不清楚)/.test(t))&&!foundCaps.length;
  const ordinary=declared.match(new RegExp('(?:應選(?:出)?|要選)'+N+unit+'(?:不同)?(?:理事|監事)?'));
  const known=foundCaps.at(-1)??(ordinary&&!/限制連記/.test(t)?num(ordinary[1]):0);
  const negativePosition=/(?:不是|並非|沒有)(?:只有|只|一格|有一格)?(?:有位置|位置|有圈選)?(?:模糊|看不[出清]|無法辨認|不能辨認)[^，,。；;！？?!]{0,8}/g;
  const factual=declared.replace(negativePosition,'');
  const unclear=/(?:一|這|那)格.{0,16}(?:模糊|無法辨認|不知是誰|看不[出清]|辨別不出)|位置(?:無法辨認|不能辨認|不明)|跨在兩個名字|看不出選誰|圈選位置.{0,6}不能辨識/.test(factual);
  const corrected=/(?:不是|並非|沒有|沒|未|不曾)(?:多圈|超圈|超選|圈過頭|超出|超額|超過.{0,5}上限)(?!了)/.test(t);
  const judgment=/(?:有效|無效|廢|超圈|算|認定|可不可以|判|要不要|怎麼計)/.test(t);
  const actual=unknown&&marks&&judgment?'unknown':known>0&&marks>known&&!unclear?'over':unclear&&judgment&&(corrected||(marks&&known>=marks))?'partial':'';
  if(actual){
   const docs=[link(false,4),link(false,10),link(false,11)];
   const common={direct:true,category:'一般協會｜理事監事選票',refs:docs,ballotSequenceContext:{q:base,group},questionState:{focus:'cross-ballot-sequence'}};
   if(actual==='unknown')return {...common,title:'先確認這次每張最多可圈幾人',summary:'只知道圈了'+marks+'位，還不能判定超圈或有效。先查本組依法適用的應選人數，或這次實際決定的限制連記上限。',steps:[['核對原選務規則','若確認圈了超過上限的不同候選人，是整張無效；沒超過也還要查原票是否有其他無效事由。保留原票，不先扣掉任何一格。']]};
   if(actual==='over')return {...common,title:'圈選超過上限，整張選票無效',summary:'這組上限是'+known+'人，原票圈了'+marks+'位。若為不同候選人，依法整張無效，不能只不算最後一個。',steps:[['如何認定','超圈適用第10條第1項第2款，不在第2項的部分無效範圍。核對原票與當場適用的額數；同一人重複寫不直接當不同候選人。']]};
   return {...common,title:'只有一格位置辨不出，不直接作廢整張',summary:'確認沒有超出圈選上限，而且只有一格看不出是誰時，由會議主席會同全體監票員當場認定。只屬部分無效時，其餘可辨認且合法的圈選仍可計。',steps:[['認定有爭議時','依第10條第1項第5款及第2項，由會議主席和全體監票員表決；若正反同票，該選舉票應為有效。不要由個別人直接改票或把清楚的格子一併作廢。']]};
  }
 }
 if(!ballot||(!setting&&!follow))return null;
 const refs=[], steps=[];
 const add=(title,body,...ns)=>{steps.push([title,body]);for(const n of ns)if(!refs.includes(n))refs.push(n);};
 const coop=group==='coop';
 const ask=group?null:'這次是在一般協會，還是普通合作社選理監事？';
 if(!group){
  add('先分整張無效還是只有一格有問題','先按該次選舉方式和應選名額看有沒有超額；部分塗改、模糊或難辨認，不一定要把整張丟掉。怎麼裁定有爭議的票，後續異議也有不同程序。');
 }else{
  if(flags.cap)add('寫超過應選或可連記名額，這張不算','例如限選三人卻寫四個不同的人，就是整張無效；若採限制連記，依現場依法決定的連記上限，不只看應選幾席。',coop?31:10);
  if(flags.duplicate)add('同一個人重複填寫，不會因此變兩票',coop?'合作社第32條特別規定：採限制連記、且連記人數沒超過名額時，同一人圈兩次只算一票。沒說採哪種投法時，先查這次有沒有用限制連記，不先認定有效。':'一般協會同一張票把同一被選舉人寫兩次，只計一票；另有超額等情形，仍須按票面無效的規定判斷。',coop?32:11);
  if(flags.partial)add('只一格有問題時，不直接作廢整張',coop?'能分開判斷的姓名不符、位置難辨、塗改或字跡模糊，只有該部分無效。認定有疑義由主席與監票員會商，不套用一般協會的爭議認定平手規則。':'姓名不符、位置難辨、塗改或字跡模糊，若只影響一格，由主席和全體監票員當場判該部分，其餘清楚的格子仍可計。對效力認定有爭議，由主席與全體監票員表決；正反同票時，該選舉票應為有效，不因認定平手直接判無效。',coop?31:10);
  const surface=[flags.blank?(coop?'完全空白是無效票；出席另外依報到或簽到紀錄核對。':'完全空白是無效票；開會或選舉是否達到出席人數，看簽到或報到，不是看有幾張有效票。'):'',flags.pencil?(coop?'用鉛筆圈寫無效。':'一般紙本用鉛筆圈寫無效，紙本電腦劃卡計票才有例外。'):'',flags.sameName?'真的有兩位同名被選舉人時，在姓名下加註用來區分，不會只因這個註記判無效。':''].filter(Boolean);
  if(surface.length)add('空白、鉛筆、同名加註分開看',surface.join(''),...(coop?[31]:flags.blank?[10,20]:[10]));
  if(flags.tie)add('確定有效票之後再處理最後一席或候補同票','先按有效得票排序；同一職位同票以抽籤定名次。未到場，或在場經唱名三次仍不抽，'+(coop?'由主席代抽。':'由主席或主持人代抽，不是直接挑一人。章程寫「票多者當選」不會取代同票抽籤規定。'),coop?33:15);
  if(flags.dual)add('同時當選理事和監事，與同一席平票是兩件事','同一人同時當選兩個正式職務，原則當場擇一；缺席或未能選定，保留兩職中得票較高者，得票一樣'+(coop?'由主席抽籤（依第15條方式選舉者另論）。':'才抽籤。')+'一個正式、一個候補時，以正式當選為準。',coop?35:16);
  if(flags.reserve)add('確認是放棄當選，還是候補放棄遞補',coop?'合作社應於公告後七日內通知當選人；當選人收到通知後七日內可書面表示不接受，未答覆視為接受。不接受時依序遞補。若是原候補本人不願遞補，先核對身分、所處階段及章程，不直接套用當選人的七日答覆。':'當選人可以當場放棄，或就任前書面放棄；已是候補而書面放棄遞補者，不保留候補身分。依合法同類候補順序處理；遞補後不足章程名額三分之二應補選足額，不等於整場重選。',...(coop?[36]:[15,17,19,27]));
  if(flags.seal)add('已宣布結果，不要自行拆票袋重算',coop?'會議主席與監票員將有效、無效票分別包封簽章，連同社員名冊及用餘票保存至任期屆滿，並將會議紀錄報主管機關備查。':'開票宣布後所有紙票包封、主席與監票員驗簽後保管；有爭議保全封存和開票紀錄，無爭訟才在本屆期滿且改選完後銷毀。',coop?29:26);
  if(flags.challenge)add('有異議，先確認是誰提出、哪天宣布',coop?'合作社出席的選舉人或被選舉人，針對宣布結果應當場向主席提出；未出席者會後三日內書面向主管機關提出，郵寄看郵戳。不能套協會的十五日。':'出席參加者可以當場向主席或主持人提出，或在現場結果宣布日起十五日內書面向團體提出，不等網頁公告日。團體收件後十五日內查明並書面答覆；仍有爭議可依法向法院提出。',coop?37:25);
 }
 const summary=!group?'先看是整張票無效，還是只有部分不算，再處理有效票和當選順序。團體不同，判票及異議程序也不同。':flags.partial&&follow?'如果只一格有問題，不能把其他清楚的格子一起作廢。'+(coop?'疑義由主席和監票員會商。':'認定有爭議且正反同票，該選舉票應為有效。'):'先按'+(coop?'普通合作社':'一般協會')+'的規則釐清哪些票或格子有效，再看順位、同票或其他後續問題。';
 return {direct:true,category:'選務｜從認定選票到宣布結果',title:'先判票、再計票，最後處理名次和異議',summary,steps,refs:refs.map(n=>link(coop,n)),ballotSequenceContext:{q:base,group},questionState:{focus:'cross-ballot-sequence'},...(ask?{choiceHeading:ask,choices:Object.entries(menus).map(([k,label])=>({label,question:'櫃檯確認選票團體:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route,coopDeclinedElection};return;}
root.verifiedBallotSequence=route;
root.verifiedCoopDeclinedElection=coopDeclinedElection;
})(typeof window!=='undefined'?window:globalThis);
