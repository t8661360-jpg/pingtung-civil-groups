(function(root){
'use strict';
const l=(title,code,n)=>({title:title+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+code+'&flno='+n});
const law=n=>l('民法','B0000001',n), coop=n=>l('合作社法','D0050112',n), time=l('人民團體選舉罷免辦法','D0050093',21);
const options={before:'任期內簽，屆滿後才生效或付款',after:'任期屆滿後才新簽、續約或改條件',both:'舊約要履行，也有新約要簽'};
function route(q,past){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>440)return null;
 const pick=raw.match(/^櫃檯確認簽約時點:(before|after|both)$/)?.[1];
 const base=pick?past?.q:raw;if(!base)return null;
 const t=base.replace(/(?:不是|並非|不問|不涉及)(?:一般|普通|商業同業)?(?:協會|公司|合作社|公會|商業同業公會)(?=[，。！？、；:!?,]|$|而是)/g,'');
 if(/信用合作社|信合社|股東會|公司董事|農會|漁會|工會|政黨|管委會|不動產抵押|設定抵押|公益勸募/.test(t))return null;
 const isCoop=/合作社/.test(t), isGuild=/公會|工商團體/.test(t), isAssoc=/協會|社會團體/.test(t);
 if([isCoop,isGuild,isAssoc].filter(Boolean).length>1)return null;
 const follow=!pick&&!!past?.q&&/^(?:那|更正|如果|所以|補充)/.test(t)&&!/換題|另問|新題|退休金|退出會員|抵押/.test(t);
 const gov=/(?:任|會)期.{0,8}(?:屆滿|期滿|滿了|到期|過|前|後|已滿|到之前)|(?:已|還沒|沒|未|尚未|沒有)改選|延(?:後|期|長).{0,5}(?:改選|核准)|申請延期|換屆|任期(?:內|到)|舊任.{0,9}(?:交接|近屆滿)/.test(t);
 const deal=/契約|合[約同]|租[約金]|[簽續]約|(?<!繼)續簽|代簽|重簽|採購|付款|履約|簽.{0,6}(?:租|新約|採購)|房東|漲租/.test(t);
 const actor=/理事長|(?:理事會|監事會)主席|理事主席|舊任|前任|原任|新任|任期|換屆/.test(t);
 if(!deal||(!gov&&!follow)||(!actor&&!follow))return null;
 const org=isCoop?'coop':isGuild?'guild':isAssoc?'assoc':follow||pick?past?.org??null:null;
 const before=/任期.{0,8}(?:之前|前|內).{0,12}(?:已|就|才)?簽|在任(?:時|內).{0,8}簽|簽.{0,6}在任期內/.test(t);
 const onlyPay=/租金|原約履行|舊約照付|舊約.{0,9}(?:付款|到期|履行)|原本就.{0,6}付款/.test(t);
 const fresh=/新.{0,6}(?:租約|契約|合約)|簽新|續約|(?<!繼)續簽|重簽|漲租|加租|調高|換屆後.{0,16}簽|期(?:滿|屆滿|限到|後).{0,11}才簽|(?:屆滿|期滿|卸任)後.{0,12}簽/.test(t);
 const unclearSign=/簽過|他簽的|簽了|已簽/.test(t)&&!before&&!fresh&&!onlyPay;
 const stage=pick||(onlyPay&&fresh?'both':before?'before':fresh?'after':null);
 const needAsk=!stage&&!follow&&(unclearSign||(!onlyPay&&/有效|能簽|先簽|簽約/.test(t)));
 const refs=[law(27),law(31),law(107),law(169),law(170)],steps=[];
 const isPlain=org==='assoc'||org===null;
 const summary=/追認|事後承認/.test(t)&&!/不問追認/.test(t)?'不能只靠「事後追認」就當作原本程序沒問題。先分清是否只是內部授權限制、對外效力有無爭議，以及誰有權補作決議。':stage==='before'?'在任時有權簽的契約，不會只因約定的生效或付款日落在卸任後就失效；先看當初授權和約定的生效條件。':stage==='both'?'舊租金和新租約分開。團體原有合約不要只因換人就停付；新的承諾，先確認現在誰有權代表以及有無必要決議。':stage==='after'&&org==='coop'?'普通合作社先確認現在有權代表的人；前任尚未交接，不等於可以代表合作社續簽。':stage==='after'?'新簽、續約或加價，都先核對有權代表和內部決議；不是掛舊職稱、還沒交接或已申請延期，就可以簽。':'不能只憑理事長任期到了、沒改選，就判他簽的契約一定有效或一定無效。先分簽約日期、有無授權和舊約還是新承諾。';
 if(org==='coop'){
  steps.push(['普通合作社先查現任代表及章程','按合作社法第34條、章程與社員大會決議，確認由理事互推的有權代表；尚未交接、印章仍在前任手上，不會當然延長代表權。核對實際選任、授權與登記異動；不能把一般協會的改選延期規則直接套過來。']);refs.unshift(coop(34),coop(9));
 }else if(org==='guild'){
  steps.push(['工商團體先分改選過渡及實際代表','核對公會種類、適用規定、章程、改選決議與主管機關文件。不能把個別公會案件的過渡措施套給全部公會，也不能只憑未完成交接就認為舊任可簽新契約。']);
 }else if(isPlain){
  steps.push(['改選時程不等於簽約授權','人民團體的理事、監事原則在任期屆滿前一個月內改選；確有困難，可申請主管機關核准延長，最長三個月。已提出申請不是已核准；即使已核准延後改選，也要另查核准文件、章程、選任與該筆契約的決議，不視為概括授權。']);refs.unshift(time);
 }
 if(!stage||stage!=='after')steps.push(['先確認是否只是履行原本的契約','若團體本來就是契約當事人，且當初簽約有權、約定條件也已符合，更換理事長不會單獨讓舊約失效。由目前有權的人依原契約、憑證及預算辦理付款；不要因更換簽章而漏付，也不要用舊印鑑自行操作。']);
 if(stage!=='before')steps.push(['續約、調價與新簽約要重新核對權限','先把原契約、簽約日期、任期與改選資料、延期核准書、章程、授權決議、對方收到的通知及最新代表資料排成時間線。對照是自動延長，還是須另簽、調價或承諾新條件。未查清前不要代簽新約或自行承諾。']);
 steps.push(['對外是否生效，和內部有無違規要分開','已登記社團法人的董事代表權如果只是受到內部限制，依民法第27條不得用該限制對抗善意第三人；依法應登記事項未登記或變更未登記時，另查第31條。若涉及代理，還要分清本來有權但後來限縮或撤回、是否有可歸責於團體的授權外觀，以及實際完全無權。不能僅憑「房東或廠商沒收到通知」就認定善意或表見代理。']);
 if(!stage||stage!=='before'||/承認|追認|生效/.test(t))steps.push(['已簽且有爭議，保全契約後再處理','真正無權代理，原則未經團體有權機關依法承認，對團體不生效；可能另有善意第三人等例外。追認不能保證抹去內部程序或責任，也不是一律由大會追認就好。先確認有權作決議的機關，邀請相對人確認文件，交由法律專業判斷；不要單方認定有效或無效。']);
 return {direct:true,category:'會務｜任期、對外代表與契約',title:'先分簽約時間，再查授權與生效條件',summary,steps,refs,termContractContext:{q:base,org},questionState:{focus:'cross-term-contract'},...(needAsk?{choiceHeading:'這份契約是哪一種情況？',choices:Object.entries(options).map(([k,label])=>({label,question:'櫃檯確認簽約時點:'+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}
root.verifiedTermContract=route;
})(typeof window!=='undefined'?window:globalThis);
