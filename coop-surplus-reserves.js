(function(root){
'use strict';
const ref=(p,n,title)=>({title,source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode='+p+'&flno='+n});
const coop=[23,24,25].map(n=>ref('D0050112',n,'合作社法第'+n+'條'));
const bank=[23,24].map(n=>ref('G0380058',n,'信用合作社法第'+n+'條'));
const fmt=n=>n.toLocaleString('zh-TW',{maximumFractionDigits:4});
const value=(s,u)=>s==='一百'?1000000:Number(s)*(u==='萬'?10000:1);
function route(q){
  const t=String(q||'').normalize('NFKC').replace(/\s/g,'');
  if(!t||t.length>330||/退社|解散|非社員|未入社的人|股款|抵銷|欠繳|違約|招標|募款|捐款|補助|社區|公會|協會/.test(t))return null;
  const topic=/公積|公益|留給社裡/.test(t);
  const unclear=/不(?:知|確定)(?:道)?(?:它)?(?:是)?(?:不是|否|哪種)?(?:信用合作社|信合社)/.test(t);
  const m=t.match(/(?:淨剩|才剩|剩(?:下|餘)?|手上還有|還有)(?:新臺幣)?(?:(一百)萬|(\d+(?:\.\d+)?)(萬|元))/);
  if(topic&&unclear&&/合作社/.test(t)){
    const supplied=m?value(m[1]||m[2],m[3]):null;
    const amountInfo=Number.isFinite(supplied)&&supplied>=0?'；你提供的餘額是 '+fmt(supplied)+' 元，仍需核對用哪種基數':'';
    const preserved=Number.isFinite(supplied)&&supplied>=0?'，剩'+supplied+'元':'';
    return {direct:true,guarded:true,category:'合作社｜公積提撥分流',title:'先確認合作社種類，暫不套用單一比例',summary:'一般合作社與信用合作社的提列順序和比例不同'+amountInfo+'。先確認是哪一種，不用提供姓名或帳號。',steps:[['一般合作社','彌補短絀、依法付息後，原則依剩餘金額提至少10%公積、5%公益。'],['信用合作社','稅後盈餘先補累積虧損，再原則提至少40%法定公積，之後才分配股息。']],refs:[coop[0],bank[0]],choiceHeading:'是哪一種合作社？',choices:[{label:'一般合作社',question:'一般合作社結餘'+preserved+'，還沒確認股息付了沒，至少提多少公積和公益？'},{label:'信用合作社',question:'信用合作社盈餘'+preserved+'，法定盈餘公積與公益金怎麼提？'}]};
  }
  const sector=t.replace(/不是(?:一家)?信用合作社|不是(?:一般|普通)合作社/g,'');
  if(/(?:一般|普通)合作社/.test(sector)&&/信用合作社|信合社/.test(sector)&&!(/^(?:信用合作社|信合社)/.test(sector)&&/(?:還是|或)(?:適用|依)?(?:一般|普通)合作社規則[？?。]?$/.test(sector)))return null;
  if(/信用合作社|信合社/.test(t.replace(/不是(?:一家)?信用合作社/g,''))&&/法定(?:盈餘)?公積/.test(t)&&/盈餘|結餘/.test(t))
   return {direct:true,guarded:true,category:'信用合作社｜盈餘提撥',title:'不適用一般合作社的百分之十',summary:'信用合作社通常先用稅後盈餘彌補累積虧損，再從餘額提列至少 40% 為法定盈餘公積。',steps:[['何時可自行決定','公積超過股金總額十倍、且符合資本適足要求時，才能自定提列比率，最低仍是 15%。'],['公益金另算','依序提列公積、分配股息後，從餘額提列 5% 公益金。']],refs:bank};
  if(!/(?:一般|普通)合作社/.test(t)||/不是(?:一般|普通)合作社|每股|(?<!確)認股|週轉|買設備|買房|放銀行/.test(t))return null;
  if(topic&&/公積/.test(t)&&/發給社員|分給社員|分給社友/.test(t)&&/超額|超過|五成|[0-9]%/.test(t)){
    const warn=/身分證|存摺|證號|帳號/.test(t)?'請不要貼存摺、完整證號或帳號。只需要公積與股金的金額或比例。':'';
    return {direct:true,guarded:true,category:'一般合作社｜公積用途',title:'公積不能分給社員',summary:'不可以。公積就算超過總股金一半，也不能把超額發給社員。'+warn,steps:[['五成只關係到社務運用','超過股金總額五成的部分，須經社員大會議決，才可用於本社業務；這也不是降低年度提撥的兩倍門檻。']],refs:[coop[0],coop[2]]};
  }
  if(topic&&/公益金/.test(t)&&/草案/.test(t)&&/尚未|還沒|未公布|未生效/.test(t)&&/水電|營運/.test(t)){
    return {direct:true,guarded:true,category:'一般合作社｜公益金用途',title:'未生效草案不能當成現行法',summary:'不能按尚未生效的草案，把公益金挪去付一般營運水電。',steps:[['現行公益金用途','限社會福利、公益事業及合作事業教育訓練與宣導。普通營運支出請另按年度預算及法定用途處理。']],refs:[coop[0]]};
  }
  if(!topic||!/提|至少|最少|幾萬|留|算(?:兩筆|多少)/.test(t))return null;
  const known=/補.{0,12}(?:虧|短絀|損失)|補完以前的坑/.test(t)&&/息.{0,6}(?:給了|付了|給清)|付.{0,6}息/.test(t);
  const correctedNet=!known&&/^更正/.test(t)&&/不是信用合作社/.test(t)&&/已付息/.test(t)&&/淨剩/.test(t);
  const a=m&&(known||correctedNet)?value(m[1]||m[2],m[3]):null;
  const total=a>0&&Number.isFinite(a)?a:null;
  const negativeTwo=/未超過|沒超過|沒有超過|尚未超過|剛好|恰好|不超過/.test(t.match(/公積[^，,。；;]{0,30}(?:兩倍|二倍)/)?.[0]||'');
  const over=/公積[^，,。；;]{0,12}(?:已|確定)?超過[^，,。；;]{0,10}(?:兩倍|二倍)/.test(t)&&!negativeTwo;
  const amount=t.match(/公積(?:金)?(?:只)?提(\d+(?:\.\d+)?)(萬|元)/);
  const proposed=amount?value(amount[1],amount[2]):null;
  const predict=negativeTwo?'':'公積超過股金總額兩倍時，才可自定該年度公積提列數。';
  let summary=over?'公積已超過股金總額兩倍，不一定要按 10%；該年度公積數可由合作社依法自定。':'原則上公積至少 10%，公益至少 5%。';
  if(total!==null)summary+=(over?'公益金仍至少 ':'按已補虧、付息後的 '+fmt(total)+' 元計，公積至少 '+fmt(total/10)+' 元，公益至少 ')+fmt(total/20)+' 元。';
  if(!over&&negativeTwo&&total!==null&&proposed!==null&&proposed<total/10)summary+='公積只提 '+fmt(proposed)+' 元不足。';
  if(correctedNet)summary+='以上以淨額已扣除累積短絀為前提；若還未扣除，要先補足再算。';
  if(!known&&!correctedNet&&m)summary+='須確認所報金額已扣除累積短絀和依法應付股息，不能用未扣除的金額直接換算。';
  const steps=[];
  if(predict&&!over)steps.push(['公積最低提列的例外',predict+'剛好兩倍不算超過。']);
  steps.push(['公益金不得拿來支應一般營運','公益金列資產負債表的負債，只能用於社會福利、公益事業及合作事業教育訓練與宣導。']);
  steps.push(['餘額不按股數分','依法提撥（適用人員酬勞上限 10%）後，依法可分的餘額按社員交易額比例；大會若決議不分，可充社員增認股金或撥為公積金。已提公積不可由社員請求分配。']);
  return {direct:true,guarded:true,category:'一般合作社｜結餘提撥',title:'先核對結餘基數，再分公積、公益金',summary,steps,refs:coop};
}
if(typeof module!=='undefined')module.exports={route};
if(root)root.verifiedCoopSurplusReserves=route;
})(typeof window!=='undefined'?window:null);
