(function(root){
'use strict';
const ref=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const act=n=>ref('個人資料保護法','I0050021',n), rule=n=>ref('合作及人民團體類個資安全維護管理辦法','D0020085',n);
const old12={title:'個資法第12條：已施行條文與修正對照',source:'https://www.pdpc.gov.tw/News_Html/100/'};
const tags={yes:'已經外流／誤寄',no:'尚未送出／仍在規劃'};
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>620)return null;
 const pick=raw.match(/^櫃檯確認名冊事故:(yes|no)$/)?.[1];
 if(pick&&!prior?.ask)return null;
 const t=pick?prior?.q??'':raw;
 if(!t||/信用合作社|信合社|銀行客服|報案紀錄查詢|軟體漏洞|如何入侵|帳號被盜/.test(t))return null;
 const wrongTarget=/(?:(?:寄|送|傳|發)(?:到)?錯(?:了|的)?)(?:地址|信箱|收件人|郵件|對象|群組)|(?:寄|送|傳|發)[^,。?!;]{0,13}(?:至|到)錯(?:的)?(?:地址|信箱|收件人|群組)|(?:地址|信箱|收件人)填錯|(?:收件人|郵件地址)搞錯/.test(t);
 const crossed=wrongTarget&&/(?:已|實際|確實|剛才|剛剛|真的).{0,8}(?:寄出|寄了|發出|送出|傳給|寄到)|(?:寄|送|傳|發).{0,10}(?:外部|外人|陌生人|不相干|未授權|無關廠商)/.test(t);
 const cooperativeRoster=/社員(?:名(?:冊|單|簿)|表)|社員.{0,8}(?:住址|地址|電話|手機)/.test(t);
 const local=/協會|社會團體|地方人民團體|一般合作社|普通合作社|合作社|人民團體|職業團體|商業(?:同業)?公會/.test(t)||(cooperativeRoster&&crossed);

 const people=/名(?:冊|單|簿)|個資|個人資料|會員.{0,8}(?:資料|地址|電話|手機|住址|戶籍)|社員.{0,6}(?:資料|電話)|社員表|捐款明細|欠費名單/.test(t);
 const falseEvent=/^(?:更正|補充|其實)?[：:,，]?(?:還)?沒(?:有)?(?:寄出去|寄出|傳出|公開|外洩)|(?:並未|尚未|根本沒|不是已經)(?:寄出|傳出|公開|外洩)|只是.{0,10}(?:打算|規劃|要求開放|想開放)|未對外開放|沒有真的外流|(?:寄出前|送出前|還沒寄).{0,8}(?:攔下|攔截|發現|更正)|(?:尚未|仍未|還沒)寄出|(?:沒有|未讓)未授權者(?:取得|存取)/.test(t);
 const policyQuestion=clause=>/(?:(?:外洩|外流|洩漏|個資事故).{0,13}(?:真的|實際|確實|一定要|發生才|後才|後要|要不要|多久|什麼時候|幾筆|達幾筆)|(?:是不是|是否|請問|如果|假如|萬一|要是|沒有|未發生).{0,16}(?:外洩|外流|個資事故)).{0,15}(?:通報|通知)|(?:何時|什麼情況|什麼時候|怎樣|要怎麼|幾筆|是否).{0,10}(?:通報|通知).{0,12}(?:外洩|外流|個資事故)/.test(clause);
 const clauses=t.split(/[。！？?！;；,，]/).filter(Boolean);
 const neutralClauses=clauses.filter(policyQuestion);
 const policy=neutralClauses.length>0;
 const incidentText=clauses.filter(c=>!policyQuestion(c)||/^(?:(?:補充|更正|其實)[:：]?)?(?:本會|我們|本社|我們的會員資料|名冊)?(?:昨晚|今早|剛剛|昨天|確定|實際)?已(?:經)?/.test(c)).join('，');
 const happened=/誤寄|誤傳|誤.{0,10}(?:寄|發|傳|貼|給)|寄錯|傳錯|失手|外洩|外流|洩漏|已.{0,10}(?:貼到|貼在|傳到|寄給|公開)|被人看到|被陌生人下載/.test(incidentText)||crossed;
 const unsure=/不知道.{0,10}(?:外流|外洩|寄出|公開)|不確定.{0,12}(?:寄出|外流|公開|外洩|有人下載)|可能已.{0,8}(?:看|寄|公開|外流)|查不到.{0,10}誰看過/.test(t)||wrongTarget&&/(?:收件者|收件人|地址).{0,12}(?:是不是|是否|能不能)(?:已|有)?授權|(?:還不清楚|不確定).{0,15}(?:已寄出|寄出了|有權收件)/.test(t);
 const follow=!pick&&!!prior?.mode&&/^(?:更正|補充|那|如果|所以|其實)/.test(t)&&!/換題|新題|另問|預算/.test(t)&&/(?:筆|外洩|外流|誤寄|寄出|傳出|安全維護|通報|通知|分享|連結)/.test(t);
 if(!pick&&!follow&&!(local&&people&&(happened||policy||unsure||falseEvent&&/分享|連結|下載|公開|雲端/.test(t))))return null;
 if(!pick&&!happened&&!policy&&!unsure&&!falseEvent&&!follow)return null;
 const mode=pick||(falseEvent?'no':unsure?'ask':happened?'yes':policy?'policy':follow?prior.mode:'ask');
 const refs=[],steps=[];const add=(h,b,...xs)=>{steps.push([h,b]);for(const x of xs)if(!refs.some(y=>y.source===x.source))refs.push(x);};
 const countText=t.replace(/(?:不是|並非|不是有|並不是)(?:整整)?[0-9][0-9,，]*筆/g,'');
 const seen=[...new Set(Array.from(countText.matchAll(/(?:^|[^0-9])([0-9]{1,3}(?:[,，][0-9]{3})+|[0-9]{1,7})筆/g),x=>Number(x[1].replace(/[,，]/g,''))))];
 const count=seen.length===1?seen[0]:NaN;
 const known=Number.isFinite(count)&&!/不知道|不確定|可能|約|估計|大概|暫估|不到|以上|以下|多於|少於|超過|至少|[0-9](?:至|到|～|~|–|-)[0-9]/.test(countText);
 let summary;
 if(mode==='yes'||mode==='ask'){
  summary=mode==='ask'?'先收回公開連結或停止繼續寄送，留好時間及資料範圍。要分清檔案已讓未授權的人取得／可存取，還是根本沒對外開放。':'先阻止資料繼續流出去：立即關閉公開連結或取消分享，請誤收的人停止使用、轉傳，並確認如何安全刪除或返還。保留必要紀錄，不要為了留證再傳整份名冊。';
  add('留證據、查明後通知當事人','記下發現時間、錯寄對象、公開期間、涉及欄位、可確認的瀏覽或下載與受影響筆數，並限權存放。若違反個資法致資料受到侵害，依已施行的個資法第 12 條查明後，以當事人可知悉的方式通知，說明發生什麼、已做的補救和諮詢聯絡方式。只讓受託廠商自行刪檔，不等於團體已完成查明、通知或必要通報。未確認前不要把個人姓名、電話或欠費細目再次公開。',old12,ref('個人資料保護法施行細則','I0050022',22),rule(8));
  add('當事人通知和機關通報分開','適用這套人民團體、合作社安全維護規定時，達 1,000 筆以上，須從發現起 72 小時內書面通報其主管機關。'+(known&&count>=1000?'您提供的 '+count+' 筆已達這個門檻。':known&&count<1000?'以您確認的 '+count+' 筆，未達這一條的 1,000 筆門檻，但仍要查明、依適用規定通知當事人。':'筆數還沒確定就立即清點；不要等事情處理完才開始算時間。')+(/\d+份|[一二三四五六七八九十兩]+份|這幾份/.test(t)?'檔案或信件的份數不是個資筆數，每份可能含很多人的資料；請按實際受影響的內容核對，不要拿份數推定沒有達到門檻。':'')+'也要核特別行業規定、契約或安全維護計畫；不要把報警當成已完成主管機關通報。',rule(2),rule(8));
  if(/會計師|查帳|更正|刪除|媒體|存檔|出納/.test(t))add('依法查帳和個人請求另處理','有委任的會計師也只在約定與法定查帳需要內接觸，不能沿用公開連結。更正、刪除請求核法定依據，把依法須保存的會計憑證或事故證據限權留存；對外說明只報事件與措施，別再次公開名單。',act(4),act(5),act(11),act(20),ref('個人資料保護法施行細則','I0050022',8));
 }else if(mode==='policy'){
  summary='只是詢問規定，或確定沒有發生個資事故，不會啟動第 8 條的通報時限。但事故不只指外洩，也包括竊取、竄改、毀損或滅失；若有跡象，先查權限、寄件與存取紀錄，不要等別人證明已下載才開始查。';
  add('何時通報主管機關、何時通知當事人','適用這項內政部辦法且發生達 1,000 筆以上的個資事故，應在發現後 72 小時內書面通報主管機關，不是等調查完才起算。通知當事人是另一件事：依已施行的個資法第 12 條，違反個資法致個資遭受侵害者，查明後應適當通知；不是低於 1,000 筆就不用通知。',rule(2),rule(3),rule(8),old12);
 }else{
  summary='如果確實尚未寄出或讓未獲授權者存取，先不要公開或開啟全檔下載；先分清楚哪些資料讓誰依法查閱，不把事前規劃當已發生的外洩。';
  if(/選舉|大會|名冊/.test(t)&&!/普通合作社|一般合作社|社員/.test(t))add('選舉名冊的查閱不是全部資料公開','一般人民團體依法應供會員閱覽的選舉名冊有姓名、聯絡電話及地址；身分證影本、簽名、欠費資料不是因此一併開放。可以限定到有權閱覽者、期限及必要欄位，保留必要的查閱紀錄，不以全面下載代替依法閱覽。',ref('人民團體選舉罷免辦法','D0050093',5),act(5),act(20));
  add('如果一度可公開，要回頭查','確認連結是否曾對外開放或被未授權者使用；若已外流就改按事故處理，不能只因現在已關就認定沒發生。',rule(8),old12);
 }
 if(/協會|社會團體/.test(t)&&/監事.{0,12}(?:要|查|調|看)|(?:給|供)監事/.test(t)&&/名單|名冊|名簿/.test(t)){
  add('協會監事查核：按職務及必要範圍提供','若是財務查核，依法由監事會辦理。先請監事會指明要查的事項和必要欄位，採受控閱覽或提供必要資料；不因是內部監事就把整份個資檔交出去。',ref('社會團體財務處理辦法','D0050097',22),act(5),act(20));
 }
 if(/政府|公所|縣府|主管機關/.test(t)&&/公開.{0,12}(?:受益|受助|補助|名單)|(?:受益|受助)人名單.{0,12}公開/.test(t)){
  add('民眾向政府申請：由持有資料的機關審查','不是由協會直接提供整份名單。機關依法審查隱私與法定例外，能分離的部分應分離提供；可從不含個資的統計或遮蔽後仍可公開的資料開始，不把身分證字號、住址或銀行資料一併公開。',{title:'政府資訊公開法第18條',source:'https://mojlaw.moj.gov.tw/LawContentExtent.aspx?LSID=FL037987&LawNo=18'});
 }
 const p=pick?prior.q:t;
 return {direct:true,category:'個資｜資料外流與事故處理',title:mode==='policy'?'個資事故：何時通報、何時通知':mode==='no'?'個資尚未外流：先處理權限與查閱範圍':mode==='ask'?'個資可能外流：先確認是否發生事故':'會員資料誤寄或外流，先阻止繼續擴散',summary,steps,refs,dataIncidentContext:{mode,ask:mode==='ask',q:p},questionState:{focus:'cross-data-incident'},...(mode==='ask'?{choiceHeading:'目前確定是哪一種情況？',choices:Object.entries(tags).map(([k,label])=>({label,question:'櫃檯確認名冊事故:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedMeetingDataIncident=route;
})(typeof window!=='undefined'?window:globalThis);
