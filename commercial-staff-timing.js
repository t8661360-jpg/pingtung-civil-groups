(function(root){
'use strict';
const ref={title:'工商團體會務工作人員管理辦法第2、7、9、10條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=D0050107'};
const org=/商業(?:同業)?公會|(?:屏東縣|縣|縣市|直轄市)商業會/g;
const family=/配偶|親屬|親等|另一半|太太|先生|老婆|老公|親戚|血親|姻親/;
const covered=/配偶|另一半|太太|先生|老婆|老公|[一二三123]親等(?:以內)?/;
const job=/會務|總幹事|秘書長|秘書|聘用|聘任|聘了|聘僱|任職/;
const current=/理事|監事|總幹事|秘書長/;
const before=/任職前|就任前|上任前|原已聘|先.{0,12}(?:聘|在.{0,9}任職).{0,30}(?:才|之後|後來)|當上.{0,8}之前已聘|先前.{0,10}(?:聘|在職)/;
const after=/新聘|想聘|要聘|原來沒.{0,12}任職|上任後.{0,10}(?:聘|找)/;
const noFamily=/不是(?:要)?新聘親屬|不問親屬|不是問親屬|不涉及親屬/;
const side=/兼任.{0,18}(?:另.{0,8}(?:公會|工商團體|商業會)|其他工商團體)|(?:另一|其他).{0,12}(?:工商團體|商業會|商業同業公會).{0,12}(?:兼任|兼職)|兼任.{0,10}(?:工商團體|同業公會)/;
const noSide=/不(?:打算|會|問|需要)?兼任|沒有兼任/;
const label={guild:'商業同業公會',chamber:'商業會'};
function scan(s,kind){
  const relative=!noFamily.test(s)&&family.test(s)&&current.test(s)&&job.test(s);
  const sideWork=side.test(s)&&!noSide.test(s);
  if(!relative&&!sideWork)return null;
  return {kind, relative, side:sideWork, known:covered.test(s), timing:before.test(s)?'before':after.test(s)?'after':''};
}
function route(q,prev){
  const raw=String(q??'').normalize('NFKC').replace(/\s/g,'');
  if(!raw||raw.length>530)return null;
  const t=raw.replace(/(?:不是|不問|並非|不談)(?:一般)?(?:社會團體|協會|合作社|商業同業公會|縣商業會)/g,'');
  if(/信用合作社|合作社|一般協會|社會團體|工業同業公會|工會|薪水多少|政府補助|開會通知/.test(t))return null;
  const matches=[...t.matchAll(org)];
  const correction=/^(?:更正|只更正|前半更正|後半更正)/.test(raw);
  let cases=[];
  if(correction&&prev?.length&&/(?:前半|後半)/.test(t)){
    const i=/後半/.test(t)?prev.length-1:0;
    const first=t.split(/(?:；|。)(?=[^]*?(?:那邊不變|仍不變))/)[0];const edit=scan(first,prev[i].kind);
    if(edit){cases=prev.map((a,j)=>i!==j?a:{...edit,side:noSide.test(first)?false:edit.side||a.side});}
  }
  if(!cases.length&&matches.length){
    for(let i=0;i<matches.length;i++){
      const hit=matches[i],kind=/商業會$/.test(hit[0])?'chamber':'guild';
      const s=matches.length===1?t:t.slice(hit.index,matches[i+1]?.index??t.length);
      const one=scan(s,kind);if(one)cases.push(one);
    }
  }
  if(!cases.length)return null;
  const display=correction&&/只問/.test(t)&&cases.length>1?[cases[/後半/.test(t)?cases.length-1:0]]:cases;
  const steps=display.map(o=>{
    const f=[];
    if(o.relative){
      if(o.timing==='before')f.push('可依原聘僱繼續任職：若同一聘用關係早於該親屬就任，符合第7條第6款例外，不必只因現在是親屬而離職。改聘新職或另立契約須另核。');
      else if(!o.known)f.push('先確認是否為配偶或三親等內的血親、姻親；只說是親屬，還不能判定是否受限制。');
      else if(o.timing==='after')f.push('不能新聘這位配偶或法定親屬。現任理事、監事或秘書長（總幹事）的配偶及三親等內血親、姻親受禁聘限制；理事會通過不能破例。');
      else f.push('只差聘用先後：親屬已先就任才新聘，不可以；如果同一聘僱早於親屬就任，不因這項親屬限制就必須離職。');
    }
    if(o.side)f.push('會務工作原則專任。確有必要兼任其他工商團體職務，須經理事會同意，不能只口頭告訴理事長；另按兼職的職稱，準用第7至12條的聘僱資格及程序。');
    return [label[o.kind],f.join('')];
  });
  return {direct:true,category:'商業團體｜會務聘僱與兼任',title:display.every(x=>!x.relative)?'兼任另一工商團體職務須經理事會同意':'先聘後就任和新聘親屬，不是同一情況',summary:steps.map(([name,line])=>name+'：'+line).join('\n'),steps,refs:[ref],questionState:{focus:'cross-commercial-staff-timing',domain:'commercial-staff-timing'},commercialStaffTimingContext:cases};
}
if(typeof module==='object'&&module.exports)module.exports={route};else root.verifiedCommercialStaffTiming=route;
})(typeof window==='object'?window:globalThis);
