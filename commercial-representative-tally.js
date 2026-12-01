(function(root){
'use strict';
const law=(n,rule=false)=>({title:(rule?'商業團體法施行細則':'商業團體法')+'第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D005010'+(rule?'1':'0')+'&flno='+n});
const group=/商業(?:同業)?公會|商業團體/;
const reset=/^(?:另案|另問|換一題|換題|新題|重問|換個問題)/;
const due=/欠費|欠繳|催繳|停權|補繳|勸告|警告/;
const replacement=/改派|派定|原代表|舊代表|新代表|舊人|新人|換掉|換代表/;
const proxy=/委託|代理|代投|替他投/;
const count=/出席|應到|親到|要算|怎麼算|算人|算誰|表決|投票|扣票|扣掉|門檻|名冊|名額|不算這席|成會|簽到|沒來/;
const memberAssembly=/會員(?:代表)?大會|代表大會/;
const board=/(?:理事會|監事會|理監事聯席|理監事會)/;
const shutdown=/廢業|永久停業|遷出.{0,5}(?:組織|區域)|停業滿一年/;
function route(q,prior){
 const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!raw||raw.length>355)return null;
 const pick=raw.match(/^櫃檯確認商業代表:(new|old|unsure)$/)?.[1];
 if(pick&&!prior)return null;
 if(pick){const ans={new:'商業同業公會新代表已正式派定，原代表還在名冊，應到、投票及書面代理怎麼算？',old:'商業同業公會新代表尚未派定，原代表不能親到，應到與代理怎麼算？',unsure:'商業同業公會代表是否正式改派還不確定，應到及投票怎麼算？'}[pick];const result=route(ans,null);if(result){delete result.choices;delete result.choiceHeading;}return result;}
 if(/(?:不是|並非|非屬)(?:商業(?:同業)?公會|商業團體)|工業公會|工業同業公會|職業工會|工會|醫師公會|記帳士公會|協會|社會團體|合作社/.test(raw))return null;
 if(board.test(raw)&&(!memberAssembly.test(raw)||/(?:不是|並非)會員.{0,4}大會/.test(raw)))return null;
 const initial=group.test(raw), d=due.test(raw), r=replacement.test(raw), p=proxy.test(raw), c=count.test(raw), x=shutdown.test(raw);
 const follow=!reset.test(raw)&&!!prior&&/^(?:那|如果|更正|補充|再問|其實|後來)/.test(raw)&&(d||r||p||x)&&c;
 if(!initial&&!follow||!c||!(d||r&&(p||/投票|表決|出席|簽到|扣票/.test(raw))||x&&p))return null;
 const hasVote=/已(?:經)?(?:投了|投票|去投)|直接去投|選票已投入/.test(raw);
 const incomplete=/改派中|還沒派定|尚未派定|沒說.{0,10}(?:新代表|舊代表)|還不確定/.test(raw);
 const confirmed=!incomplete&&/(?:已|正式|後來).{0,12}(?:派定|換掉|改派)|換掉的舊人|被正式換掉|新代表已派定/.test(raw);
 const unsuspended=/(?:還沒|不是|尚未|沒有|並未|未受|未遭)(?:已經|正式)?(?:停權|受停權|處分)|未停權|補繳清|(?:只|才|欠費|欠繳).{0,4}(?:五|5)(?:個)?月|沒(?:有|找到).{0,4}(?:正式)?警告/.test(raw);
 const special=/章程(?:變更|修正)|修章|財產(?:的)?處分|清算|解職|會員.{0,4}處分/.test(raw);
 const n=raw.match(/(?:應到|全體|有)(\d{1,5})(?:位|席|人)/);
 const self=raw.match(/(?:本人|親到|親自出席)(\d{1,5})(?:位|席|人)/);
 const total=n?Number(n[1]):0, present=self?Number(self[1]):0;
 const title='商業同業公會：先核代表資格，再算出席、委託和表決（含欠費停權）';
 const summary=x?'公司確已廢業、遷出公會組織區域或受永久停業處分時，依法應退會；名冊未更新或拿委託書，不會補回代表資格。這和欠費停權不同。':confirmed?'正式派定新代表後，該席的舊代表不能再算出席或投票，也不能拿別人的委託書當資格。只更換這個席位的人，不是讓公司退會。':unsuspended?'只要沒有依法有效停權，也沒有其他喪失資格的事由，不能單憑欠費或警告先扣除該代表席。':incomplete?'光看「人沒來」還不能算。要先確認該席當時是哪位有效代表、以及是否有合格的書面委託。'+(/尚未派定|還沒派定/.test(raw)?'既然還沒派定，原代表如仍有資格，仍是應到；本人未到而無合法代理，才不算實到。':''):'先以有效代表名冊核對應到，別把欠費、換代表、本人不到場或拿委託書當成同一件事。';
 const steps=[
 ['應到名冊看有效資格','公司已正式派定新代表，舊代表立即失去該席代表資格；只在辦理中，不先當成已生效。同一改派席不重複計。核對公會名冊、公司派定文件、停權文件與生效情形，不只看現場誰在簽到簿上。'],
 ['欠費不等於停權','欠滿 3 個月先勸告；滿 6 個月經勸告仍不繳才警告；滿 9 個月經警告仍未繳才依程序停權。計算應到總數，扣的是已依法有效停權會員所派的代表，不能只憑欠費、催繳或找不到警告資料先剔除。'],
 ['親到及代理分開算','只計有資格的親自出席者。本人不能到，須書面委託同一公會另一名有資格的會員代表；每人最多代一人，全場最多是合格親到人數的一半，超額照受託人簽到先後排除。這不適用理事會或監事會。'+(present?'若 '+present+' 位全部是合格親到，代理最多 '+Math.floor(present/2)+' 席；若其中有已失去資格的舊代表，要修正親到再重算。':'')],
 ['應到門檻和通過票數是兩道','一般議案須全體有效會員代表過半數出席，以及出席代表過半數同意；章程變更等第29條指定事項，出席與同意各用三分之二以上。'+(total?'若 '+total+' 席已是核對後的有效應到，'+(special?'至少 '+Math.ceil(total*2/3)+' 席有效出席，再按實際有效出席算三分之二同意。':'一般議案至少 '+(Math.floor(total/2)+1)+' 席有效出席，特殊議案至少 '+Math.ceil(total*2/3)+' 席；再按各自的門檻算同意。'):'')+'未達當項出席門檻，不把該案寫成已合法通過。']
 ];
 const refs=[law(16),law(18),law(19),law(29),law(64),law(16,true),law(27,true)];
 if(x){steps.unshift(['退會、註銷和停權不同','確認確是廢業、遷出區域或永久停業，再依第14條辦；若只是停業滿一年，另依第65條查證、提理事會通過並報備，不能混用。']);refs.push(law(14),law(65));}
 if(hasVote){steps.push(['有人已投票時先保全現場紀錄','核對資格生效時間、簽到、是否重複領票、異議與計票紀錄，請主席或選務承辦依議事與選務規定處理。舊代表無資格的票不能算成有效，但如已投不記名票，不能憑猜測抽出某張票或改結果。']);}
 return {direct:true,category:'商業同業公會｜代表資格與成會',title,summary,steps,refs,commercialRepresentativeTallyContext:{commerce:true},questionState:{focus:'compound'},actions:[{label:'聯絡承辦',view:'contact',sub:''}],...(incomplete&&!d&&!x&&!total&&!present&&/沒說|不確定|辦理中|改派中/.test(raw)?{choiceHeading:'公司有沒有正式派定新代表？',choices:[{label:'已正式派定',question:'櫃檯確認商業代表:new'},{label:'尚未派定',question:'櫃檯確認商業代表:old'},{label:'還不清楚',question:'櫃檯確認商業代表:unsure'}]}:{})};
}
if(typeof module==='object'&&module.exports)module.exports=route;else root.verifiedCommercialRepresentativeTally=route;
})(typeof window==='object'?window:globalThis);
