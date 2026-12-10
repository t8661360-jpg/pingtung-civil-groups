(function(root){
'use strict';
const ref=(n)=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const refs=[12,13,16,55,60].map(ref);
const factory=['工廠與門市不是二選一','工廠設有門市部時，依第13條就相關商業身分視同公司、行號。既有工業同業公會會籍不取代依法另有的商業入會義務；仍核對實際營業主體、登記、區域和業別，不把門市當成員工本人或未經查證的獨立分公司。'];
const has=['確有相符者：加入所在地同業公會','由依法登記並經營該業的公司、行號辦理；依第12條原則自開業後一個月內加入所在地該業商業同業公會。商業同業公會代表可為成年負責人、經理人或該公司現任職員，與縣商業會的條件不同。'];
const no=['確認沒有相符者：縣商業會直接會員','縣內有登記證照且確認無相符縣內同業公會者，依第55條走縣商業會的直接會員路線；第60條每家公司、行號僅一位代表，由負責人或經理人充任，不能只因是一般員工就代表。'];
const unsure=['網路沒查到，不等於確實沒有','帶公司、行號的登記及實際營業項目，向縣府社會處核對公會的業別與區域；在有無相符尚未確認前，不直接判第二家公司免入會或改入縣商業會。'];
function make(title,summary,steps,state,links=refs){return {direct:true,guarded:true,category:'商業團體｜門市與入會',title,summary,steps,refs:links,factoryGuildEntryState:state};}
function route(q,prev){
 const t=String(q||'').normalize('NFKC').replace(/\s+/g,'');
 if(!t||t.length>315||/停業|退會|退費|欠費|停權|選理事|罷免|公開勸募|罰鍰|財產|同業公會聯合會|直轄市/.test(t))return null;
 if(/商業同業公會本身/.test(t)&&/要不要加入|是否(?:應|要)?加入|需要入會/.test(t)&&/(?:屏東)?縣商業會/.test(t)&&!/公司(?:也|同時)|另外還要/.test(t))
   return make('本縣各業商業同業公會是縣商業會的團體會員','是。問題的主詞是商業同業公會本身，依第55條是縣商業會的團體會員，不是在問公司或行號加入同業公會。',[['代表由團體會員選派','團體會員按其負擔經費的比例，依縣商業會章程分配代表名額，再由團體會員選派。'] ],null,[ref(55),ref(60)]);
 const after=prev?.factoryKnownAndMaybe&&/^更正/.test(t)&&/第二家/.test(t)&&/第一家/.test(t)&&/(?:而是|是|[，,：:]|^)主管機關(?:已|正式)?確認(?:縣內|當地)?(?:確實)?(?:沒有|無)相符(?:的)?公會/.test(t)&&!/換題|另問|不確定/.test(t);
 if(after)return make('第一家加入同業公會，第二家走縣商業會','第一家相符公會仍存在，依法辦同業公會入會；第二家既已確認縣內無相符公會，符合登記資格時由公司直接加入縣商業會。',[factory,has,no],null);
 const f=/工廠/.test(t)&&/門市|開店對客人|賣東西|零售店/.test(t),entry=/商業同業公會|商業公會|縣商業會/.test(t)&&/入會|加入|另外處理|視同|哪個公會|派員工/.test(t);
 if(!f||!entry)return null;
 const dual=/另一家|第二家|兩家/.test(t), unknown=/只(?:有)?網路查不到|只在(?:網路|網站)查不到|只有網站查不到|沒有查到|尚未確認/.test(t);
 const absent=/確認.{0,7}沒(?:有|這)|確認.{0,7}無|確定沒有相符/.test(t);
 const found=/有(?:對應|相符|該行|這行).{0,10}(?:公會|商業)|有這行商業公會/.test(t);
 if(dual&&found&&unknown)return make('一家已確認有公會，另一家還待查','第一家按相符公會入會；第二家只是網路查不到，先別當成沒有。',[factory,has,unsure,no],{factoryKnownAndMaybe:true});
 if(dual&&found&&absent)return make('有相符公會與確定沒有，分兩條路','第一家公司向相符的商業同業公會入會；確認沒有相符公會的另一家，符合登記資格時走縣商業會。',[factory,has,no],null);
 if(!dual&&found&&!unknown&&!absent)return make('工廠有門市部，工業公會會籍不取代商業入會','門市部視同商業公司、行號；所在地有相符商業同業公會的，應另按實際經營的商業業別依法處理。',[factory,has],null);
 return null;
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedFactoryGuildEntry=route;
})(typeof window!=='undefined'?window:null);
