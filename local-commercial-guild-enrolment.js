(function(root){
'use strict';
const law=n=>({title:'商業團體法第'+n+'條',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050100&flno='+n});
const rule={title:'商業團體法施行細則第42條：第一次書面通知期限',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050101&flno=42'};
const moi={title:'內政部函釋：沒有同業公會時，加入所屬地區商業會及通知程序',source:'https://www.moi.gov.tw/News_Content.aspx?n=14143&s=219420'};
const labels={local:'屏東有相符的商業同業公會',none:'屏東沒有相符的商業同業公會'};
const command='櫃檯確認屏東商業入會:';
const trueLocal=/(?:屏東(?:縣)?|本縣|當地|當區|本地|縣內)[^，。；？！]{0,8}(?:已有|(?<!沒有)(?<!無)(?<!有沒)(?<!沒)有(?:成立|相符|對應|該業|商業同業公會|符合)|各有)/;
const trueNone=/(?:屏東(?:縣)?|本縣|當地|當區|本地|縣內).{0,10}(?:沒有|還沒|尚未|未成立|找不到|無).{0,16}(?:該業|相符|對應|該行業|同業)?(?:商業同業公會|同業公會|公會)|(?:沒有|還沒|尚未|未成立|無).{0,15}(?:成立)?(?:該業|相符|對應)(?:的)?(?:商業同業公會|同業公會)/;
function route(raw, prior){
  const q=String(raw??'').normalize('NFKC').replace(/\s/g,'');
  if(!q||q.length>440)return null;
  const chosen=q.startsWith(command)?q.slice(command.length):null;
  const continuing=!/(?:換新題|換個案|另問|換題|換一題)/.test(q.slice(0,12))&&/^(?:更正|補充|那如果|那剛才|這家公司|這家行號)/.test(q);
  const carry=prior&&(chosen||continuing)?prior:null;
  if(chosen&&(!carry?.unknown||!labels[chosen]))return null;
  if(/分公司|分店|總公司|門市|外國公司|境外|工業(?:同業)?公會|工業會|職業工會|職業公會|醫師公會|合作社|社團法人|一般協會|社會團體|勞資爭議|選舉|罷免|退會|理監事|尚未開業|還沒開業|未辦登記|沒有登記|沒登記|無照/.test(q))return null;
  if(!chosen&&(!/(?:公司|行號|商號)/.test(q)&&!carry||!/屏東/.test(q)&&!carry||!/商業同業公會|同業公會|商業會|商業公會|該業公會/.test(q)||!/入會|加入|當會員|開罰|裁罰|罰鍰|沒入|會員是|(?:本縣|屏東).{0,5}有沒有成立該業公會/.test(q)))return null;
  const multi=/(?:兩家|二家|2家).{0,9}(?:公司|行號|業者)?|甲.{0,150}乙/.test(q);
  const businessMany=/(?:兩業|二業|2業|多業|兩個營業項目|二個營業項目|多項營業|至少加幾業)/.test(q)||Boolean(carry?.businessMany);
  const unknown=!chosen&&/(?:不知道|不確定|不清楚|尚未確認|還沒查).{0,14}(?:有沒有|是否|有無|存在|成立)/.test(q);
  const no=trueNone.test(q), yes=trueLocal.test(q);
  const site=chosen||(unknown?null:multi?(no&&yes?'both':null):no&&!yes?'none':yes&&!no?'local':carry?.site||null);
  const asksProcedure=/通知|通知書|開罰|裁罰|罰鍰|處罰|直接罰/.test(q)||Boolean(carry?.asksProcedure);
  const steps=[],refs=[law(12)];
  if(site==='none'||site==='both'){
    steps.push([site==='both'?'甲｜確認屏東沒有該業公會':'沒有該業公會，不是免入會','在屏東開業並依法登記的公司、行號，確認縣內沒有該業商業同業公會時，應在開業後一個月內加入屏東縣商業會。加入鄰縣公會不能取代這項義務。會員是公司或行號，不是員工；可持登記資料及實際業別請屏東縣政府社會處核對應加入哪個團體。']);
    refs.push(law(55),moi);
  }
  if(site==='local'||site==='both'){
    steps.push([site==='both'?'乙｜屏東有相符的公會':'有相符公會，加入本地公會','由公司或行號本身當會員，不是負責人或員工以個人身分代替。自開業後一個月內加入屏東相符的商業同業公會；另加入外縣市同業公會不能取代。'+(businessMany?'同時經營兩業以上，且沒有其他法律另作規定時，至少選擇一業加入對應公會。':'')]);
  }
  if(!site){
    steps.push(['先確認實際營業的業別，以及屏東有無相符公會','公司或行號而非員工，是應辦入會的對象。在屏東有相符的商業同業公會就加入當地該業公會；確認沒有該業公會時，依法登記的公司、行號加入屏東縣商業會。可帶公司或商業登記資料及實際營業項目，請屏東縣政府社會處核對。']);
    refs.push(law(55),moi);
  }
  if(asksProcedure){
    steps.push(['不是一逾期就罰，先後有兩道通知','若尚未收到第一次書面通知，不能因為開業已逾一個月就直接罰。由'+(site==='local'?'該商業同業公會':site==='none'?'屏東縣商業會':'應加入的商業同業公會或屏東縣商業會')+'先書面通知公司、行號，期限不得少於三個月；逾期仍未入會，才報請主管機關再通知於三個月內入會。第二段期限過後還沒入會，才由主管機關依法裁罰，不是公會對員工開罰。']);
    refs.push(law(63),rule);
  }
  const summary=site==='none'?'應加入屏東縣商業會，不是免入會，也不能以鄰縣同業公會代替。':site==='local'?'由公司或行號加入所在地的商業同業公會。':site==='both'?'兩家公司分開：沒有相符公會的甲加入屏東縣商業會；已有相符公會的乙加入屏東的商業同業公會。':'要先確認實際業別及屏東有無相符的商業同業公會，不用猜。';
  return {direct:true, guarded:true, title:'屏東公司、行號的商業團體入會',category:'商業團體｜入會對象與通知程序',summary,steps,refs,questionState:{focus:'compound'},localGuildContext:{site,unknown:!site,asksProcedure,businessMany},...(!site?{choiceHeading:'先選屏東是否已設有相符的公會',choices:Object.keys(labels).map(k=>({label:labels[k],question:command+k}))}:{})};
}
if(typeof module!=='undefined'&&module.exports){module.exports={route};return;}root.verifiedLocalCommercialGuildEnrolment=route;
})(typeof window!=='undefined'?window:globalThis);
