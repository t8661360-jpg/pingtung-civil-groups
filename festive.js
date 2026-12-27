/* 佈景主題、四季與節日（2026-12-23 改版：四季自動更換、首頁有會動的櫃檯小舞台、全身人物和搭檔）
   - 佈景與節日只改外觀，不影響問答內容；設定存在使用者自己的瀏覽器。
   - 這個檔案決定「今天是什麼佈景」和整頁的顏色、吊飾、底部風景、背景飄落的小東西，還有「換佈景」面板；
     櫃檯小舞台在 stage.js，風景的圖在 stage-art.js，人物在 cast.js。
   - 沒有音樂和音效。系統設定「減少動態效果」或在面板關掉「動態效果」，畫面就停下來。
   - 網址加 ?look=佈景或節日代號 可以先看，不會改到設定。 */
(function(){
'use strict';
const root=document.documentElement;
const store={get(k,d){try{const v=localStorage.getItem('pt_'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('pt_'+k,v)}catch(e){}}};
const reduce=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),AUTO=navigator.webdriver===true;

/* ---------- 佈景主題 ---------- */
const THEMES={
 warm:{name:'暖陽橘',icon:'🧡',vars:null},
 ocean:{name:'海洋藍',icon:'🌊',vars:{bg:'#EEF7FB',surface:'#FFFFFF',soft:'#D9EEF7',soft2:'#E8F5FA',ink:'#17333F',muted:'#52707C',primary:'#0F7C99','primary-ink':'#FFFFFF',sun:'#F4B23A',line:'#C9E2EC'}},
 forest:{name:'森林綠',icon:'🌿',vars:{bg:'#F2F8F0',surface:'#FFFFFF',soft:'#DCEEDA',soft2:'#EAF5E8',ink:'#1F3324',muted:'#5A7260',primary:'#2F7D4F','primary-ink':'#FFFFFF',sun:'#E9A93A',line:'#CFE3CC'}},
 sakura:{name:'櫻花粉',icon:'🌸',vars:{bg:'#FFF4F6',surface:'#FFFFFF',soft:'#FFE0E7',soft2:'#FFECF0',ink:'#40222B',muted:'#80606A',primary:'#C8456B','primary-ink':'#FFFFFF',sun:'#F4B23A',line:'#F6D3DB'}},
 night:{name:'星空夜',icon:'🌙',dark:true,vars:{bg:'#12162B',surface:'#1C2140',soft:'#2A3160',soft2:'#232A52',ink:'#EEF0FF',muted:'#B3B9DD',primary:'#9DA8FF','primary-ink':'#12162B',sun:'#FFD66B',line:'#353D70'}}
};
/* ---------- 四季：平常日「跟著時節」時使用 ---------- */
const SEASON={
 spring:{name:'春天',note:'木棉花和飛行傘',icon:'🌺',vars:{bg:'#F5FAF1',surface:'#FFFFFF',soft:'#E2F0DA',soft2:'#EEF7E9',ink:'#24331F',muted:'#586B51',primary:'#3B773C','primary-ink':'#FFFFFF',sun:'#F2A64B',line:'#D2E4C8'}},
 summer:{name:'夏天',note:'小琉球的海',icon:'🌊',vars:THEMES.ocean.vars},
 autumn:{name:'秋天',note:'芒草和紙飛機',icon:'🍂',vars:{bg:'#FFF8EA',surface:'#FFFFFF',soft:'#FBE8C4',soft2:'#FDF1DA',ink:'#3A2A16',muted:'#75603F',primary:'#9C520D','primary-ink':'#FFFFFF',sun:'#E9A93A',line:'#F0DDB6'}},
 winter:{name:'冬天',note:'紅豆田和落山風',icon:'🫘',vars:{bg:'#FBF5F2',surface:'#FFFFFF',soft:'#F5E2DC',soft2:'#FAEDE8',ink:'#3A2422',muted:'#775C57',primary:'#97323F','primary-ink':'#FFFFFF',sun:'#E9B949',line:'#ECD4CB'}}
};
const seasonOf=m=>m>=3&&m<=5?'spring':m>=6&&m<=8?'summer':m>=9&&m<=11?'autumn':'winter';
/* 自己選佈景時，小屏穿哪一套 */
const THEME_FIT={warm:'uniform',ocean:'summer',forest:'spring',sakura:'spring',night:'winter'};
/* ---------- 節日 ---------- */
const FEST={
 newyear:{name:'新年',greet:'新年快樂',vars:{bg:'#FFF8E6',soft:'#FFEBB8',soft2:'#FFF3D1',primary:'#B8480F',sun:'#F4B23A',line:'#F3DFAE'}},
 lunarny:{name:'農曆春節',greet:'新春愉快，恭喜發財',vars:{bg:'#FFF3EC',soft:'#FFD9CC',soft2:'#FFE8DF',primary:'#C8102E',sun:'#F2B544',line:'#F5CBBB'}},
 lantern:{name:'元宵節',greet:'元宵節快樂',vars:{bg:'#FFF5E8',soft:'#FFE2BF',soft2:'#FFEED6',primary:'#C2410C',sun:'#F4B23A',line:'#F5D9B5'}},
 valentine:{name:'情人節',greet:'情人節快樂',vars:{bg:'#FFF2F5',soft:'#FFDCE5',soft2:'#FFE9EE',primary:'#C8325E',sun:'#F4B23A',line:'#F6CDD8'}},
 women:{name:'婦女節',greet:'婦女節快樂',vars:{bg:'#FBF3FB',soft:'#F0DCF2',soft2:'#F6E9F7',primary:'#9B3FA6',sun:'#F4B23A',line:'#E6CDE9'}},
 children:{name:'兒童節',greet:'兒童節快樂',vars:{bg:'#F1FAFF',soft:'#D6EFFB',soft2:'#E6F6FD',primary:'#0F7C99',sun:'#FFC83D',line:'#C5E5F2'}},
 mother:{name:'母親節',greet:'母親節快樂',vars:{bg:'#FFF4F4',soft:'#FFDDE0',soft2:'#FFEAEC',primary:'#C4455A',sun:'#F4B23A',line:'#F5CFD4'}},
 dragonboat:{name:'端午節',greet:'端午節安康',vars:{bg:'#F1F8EE',soft:'#D9EDD2',soft2:'#E7F4E2',primary:'#2F7D4F',sun:'#E9A93A',line:'#CBE3C3'}},
 father:{name:'父親節',greet:'父親節快樂',vars:{bg:'#F0F6FA',soft:'#D8E8F2',soft2:'#E6F0F7',primary:'#27668C',sun:'#F4B23A',line:'#C8DCE9'}},
 qixi:{name:'七夕',greet:'七夕快樂',dark:true,vars:{bg:'#161A33',surface:'#20264A',soft:'#303866',soft2:'#293058',ink:'#F1F0FF',muted:'#B9BCE0',primary:'#F3A0C2','primary-ink':'#1B1630',sun:'#FFD66B',line:'#3A4275'}},
 midautumn:{name:'中秋節',greet:'中秋節快樂',dark:true,vars:{bg:'#151A35',surface:'#1F2548',soft:'#2E3663',soft2:'#272E57',ink:'#F4F1E4',muted:'#C0BFA9',primary:'#F2C14E','primary-ink':'#1F1A08',sun:'#FFE08A',line:'#39416F'}},
 teacher:{name:'教師節',greet:'教師節快樂',vars:{bg:'#F5F7EF',soft:'#E3EAD0',soft2:'#EDF2E0',primary:'#5C7A1F',sun:'#E9A93A',line:'#D5DFBC'}},
 doubleten:{name:'國慶日',greet:'國慶日快樂',vars:{bg:'#F4F6FC',soft:'#DCE3F6',soft2:'#E9EDF9',primary:'#1F3F99',sun:'#E0312B',line:'#CBD4EE'}},
 halloween:{name:'萬聖節',greet:'萬聖節快樂，不給糖就搗蛋',dark:true,vars:{bg:'#1B1424',surface:'#281D35',soft:'#3A2A4D',soft2:'#312341',ink:'#F7ECDD',muted:'#C8B6CF',primary:'#FF8A2B','primary-ink':'#24120A',sun:'#FFC94D',line:'#46345A'}},
 socialwork:{name:'社工日',greet:'社工日快樂，謝謝每一位社工夥伴',vars:{bg:'#F1F8F6',soft:'#D5EBE5',soft2:'#E4F3EF',primary:'#1F7A6B',sun:'#F4B23A',line:'#C4E0D8'}},
 coopday:{name:'國際合作社節',greet:'國際合作社節快樂，大家一起合作更有力',vars:{bg:'#F6F4FB',soft:'#E3DDF3',soft2:'#EEEAF8',primary:'#5B3FA0',sun:'#F4B23A',line:'#D5CDEB'}},
 chongyang:{name:'重陽節',greet:'重陽節快樂，祝長輩們健康平安',vars:{bg:'#FFF9EA',soft:'#FBE9BD',soft2:'#FDF2D6',primary:'#A8620B',sun:'#E9A93A',line:'#F1DFAF'}},
 volunteer:{name:'國際志工日',greet:'國際志工日快樂，謝謝每一位志工',vars:{bg:'#FFF8EC',soft:'#FFE7BF',soft2:'#FFF0D6',primary:'#B8520F',sun:'#F4B23A',line:'#F5DDB0'}},
 dongzhi:{name:'冬至',greet:'冬至快樂，記得吃碗湯圓',vars:{bg:'#FFF6F3',soft:'#FADCD6',soft2:'#FCEAE6',primary:'#B03A48',sun:'#E9B949',line:'#F1CFC8'}},
 christmas:{name:'聖誕節',greet:'聖誕快樂',vars:{bg:'#F3F8F4',soft:'#DCEBDD',soft2:'#E8F2E9',primary:'#B3202C',sun:'#E9B949',line:'#CCE0CE'}}
};
const lunarFmt=(()=>{try{return new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric',timeZone:'Asia/Taipei'})}catch(e){return null}})();
function lunar(d){if(!lunarFmt)return null;try{const p=lunarFmt.formatToParts(d);const m=p.find(x=>x.type==='month').value,day=+p.find(x=>x.type==='day').value;if(/bis/.test(m))return null;return{m:parseInt(m,10),d:day}}catch(e){return null}}
function solar(d){const s=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric',weekday:'short'}).formatToParts(d);const g=t=>s.find(x=>x.type===t).value;return{y:+g('year'),m:+g('month'),d:+g('day'),w:g('weekday')}}
/* 春節（正月初一）的國曆日期。瀏覽器內建的農曆換算在 2027、2030 年的正月會差一天，所以春節和元宵改查這張表
   （2026-12-23 用 lunardate、sxtwl 兩套曆書核對一致；端午、七夕、中秋 2026–2040 年和瀏覽器換算結果相同）。 */
/* 冬至的國曆日期（12 月幾日）；2026-12-25 用 sxtwl 的節氣核對。重陽（農曆九月初九）2026–2040 年瀏覽器換算和 lunardate、sxtwl 一致 */
const DZ={2026:22,2027:22,2028:21,2029:21,2030:22,2031:22,2032:21,2033:21,2034:22,2035:22,2036:21,2037:21,2038:22,2039:22,2040:21};
const CNY={2026:'02-17',2027:'02-06',2028:'01-26',2029:'02-13',2030:'02-03',2031:'01-23',2032:'02-11',2033:'01-31',2034:'02-19',2035:'02-08',2036:'01-28',2037:'02-15',2038:'02-04',2039:'01-24',2040:'02-12'};
function festivalOn(date){
 const s=solar(date),l=lunar(date),nx=lunar(new Date(date.getTime()+864e5));
 const md=s.m*100+s.d;
 if(CNY[s.y]){const n=Math.round((Date.UTC(s.y,s.m-1,s.d)-Date.parse(s.y+'-'+CNY[s.y]+'T00:00:00Z'))/864e5);
  if(n>=-1&&n<=4)return'lunarny';  /* 除夕到初五 */
  if(n>=12&&n<=14)return'lantern'; /* 正月十三到十五 */
 }else if(l){
  if((l.m===1&&l.d<=5)||(nx&&nx.m===1&&nx.d===1))return'lunarny';
  if(l.m===1&&l.d>=13&&l.d<=15)return'lantern';
 }
 if(l){
  if(l.m===5&&l.d>=3&&l.d<=5)return'dragonboat';
  if(l.m===7&&l.d>=6&&l.d<=7)return'qixi';
  if(l.m===8&&l.d>=13&&l.d<=15)return'midautumn';
  if(l.m===9&&l.d>=8&&l.d<=9)return'chongyang'; /* 重陽和前一天 */
 }
 if(md===1231||md<=102)return'newyear';
 if(md>=212&&md<=214)return'valentine';
 if(md===308)return'women';
 if(md===402)return'socialwork'; /* 4 月 2 日社工日 */
 if(md>=401&&md<=404)return'children';
 if(s.m===5&&s.d>=6&&s.d<=14){ /* 五月第二個星期日及前兩天 */
  const dow=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(s.w);const toSun=(7-dow)%7;const sunDay=s.d+toSun;
  if(sunDay>=8&&sunDay<=14&&toSun<=2)return'mother';
 }
 { /* 國際合作社節：七月第一個星期六，前一天一起慶祝 */
  const sat=s.w==='Sat'&&s.m===7&&s.d<=7,fri=s.w==='Fri'&&((s.m===7&&s.d<=6)||md===630);
  if(sat||fri)return'coopday';
 }
 if(md>=806&&md<=808)return'father';
 if(md===928)return'teacher';
 if(md>=1009&&md<=1010)return'doubleten';
 if(md>=1025&&md<=1031)return'halloween';
 if(md>=1204&&md<=1205)return'volunteer'; /* 12 月 5 日國際志工日和前一天 */
 if(s.m===12){const dz=DZ[s.y]||(s.y%4>=2?22:21);if(s.d===dz||s.d===dz-1)return'dongzhi'} /* 冬至和前一天 */
 if(md>=1215&&md<=1225)return'christmas';
 return null;
}

/* ---------- 佈置：掛在頁面上方的吊飾、底部的風景、淡淡的底紋（全部是靜態圖，只有吊飾輕輕擺動） ---------- */
const S=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const uri=svg=>'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
/* 吊飾：原點是掛點 (0,0)，往下畫；c＝主色、d＝配色 */
const ORN={
 flag:(c)=>`<path d="M-15 0h30L0 30z" fill="${c}"/><path d="M-15 0h30" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`,
 lantern:(c,d)=>`<rect x="-7" y="0" width="14" height="5" rx="2" fill="${d}"/><ellipse cx="0" cy="20" rx="15" ry="16" fill="${c}"/><path d="M-7 6Q-12 20-7 34M0 5v30M7 6Q12 20 7 34" fill="none" stroke="rgba(0,0,0,.14)" stroke-width="1.4"/><rect x="-7" y="34" width="14" height="5" rx="2" fill="${d}"/><path d="M-3 39v10M0 39v13M3 39v10" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/>`,
 packet:(c,d)=>`<rect x="-11" y="0" width="22" height="32" rx="3" fill="${c}"/><path d="M-11 9Q0 17 11 9" fill="none" stroke="${d}" stroke-width="2"/><circle cx="0" cy="18" r="5" fill="${d}"/>`,
 cracker:(c,d)=>[0,1,2,3].map(k=>`<rect x="${k%2?2:-10}" y="${k*9}" width="8" height="13" rx="2" fill="${c}" transform="rotate(${k%2?18:-18} ${k%2?6:-6} ${k*9+6})"/>`).join('')+`<path d="M0 0v40" stroke="${d}" stroke-width="1.6"/><path d="M0 40l-4 8M0 40l4 8M0 40v9" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/>`,
 heart:(c)=>`<path d="M0 30C-22 16-16 0-7 0-2 0 0 4 0 6 0 4 2 0 7 0 16 0 22 16 0 30z" fill="${c}"/>`,
 flower:(c,d)=>[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-9" rx="6.5" ry="9" fill="${c}" transform="translate(0 16) rotate(${a})"/>`).join('')+`<circle cx="0" cy="16" r="5" fill="${d}"/>`,
 star:(c)=>`<path d="M0 0l5.3 10.6 11.7 1.7-8.5 8.3 2 11.7L0 26.8-10.5 32.3l2-11.7-8.5-8.3 11.7-1.7z" fill="${c}"/>`,
 moon:(c)=>`<path d="M3 1a16 16 0 1 0 14 26A13 13 0 0 1 3 1z" fill="${c}"/>`,
 leaf:(c,d)=>`<path d="M0 0C14 8 14 26 0 36-14 26-14 8 0 0z" fill="${c}"/><path d="M0 4v28" stroke="${d}" stroke-width="1.4"/>`,
 drop:(c)=>`<path d="M0 0C10 13 13 20 13 25A13 13 0 0 1-13 25C-13 20-10 13 0 0z" fill="${c}"/><path d="M-6 25a6 6 0 0 0 6 6" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2" stroke-linecap="round"/>`,
 shell:(c,d)=>`<path d="M0 30C-18 26-18 6 0 2 18 6 18 26 0 30z" fill="${c}"/><path d="M0 30V4M0 30L-9 8M0 30L9 8" stroke="${d}" stroke-width="1.3" fill="none"/>`,
 zongzi:(c,d)=>`<path d="M0 0L17 30H-17z" fill="${c}" stroke-linejoin="round"/><path d="M-12 21h24M-7 12h14" stroke="${d}" stroke-width="2"/>`,
 ball:(c,d)=>`<rect x="-4" y="0" width="8" height="5" rx="1.5" fill="${d}"/><circle cx="0" cy="19" r="14" fill="${c}"/><path d="M-13 15Q0 22 13 15" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.4"/>`,
 sock:(c,d)=>`<path d="M-7 0h14v20l8 6a7 7 0 0 1-4 12H-1a8 8 0 0 1-6-8z" fill="${c}"/><rect x="-9" y="0" width="18" height="8" rx="3" fill="${d}"/>`,
 flake:(c)=>[0,60,120].map(a=>`<path d="M0-14v28M-4-10l4 4 4-4M-4 10l4-4 4 4" transform="translate(0 16) rotate(${a})" stroke="${c}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`).join(''),
 pumpkin:(c,d)=>`<path d="M0 6v-6" stroke="${d}" stroke-width="3" stroke-linecap="round"/><ellipse cx="-8" cy="20" rx="9" ry="13" fill="${c}"/><ellipse cx="8" cy="20" rx="9" ry="13" fill="${c}"/><ellipse cx="0" cy="20" rx="8" ry="14" fill="${c}"/><path d="M-9 17l4-4 3 4zM9 17l-4-4-3 4zM-8 24q8 7 16 0" fill="${d}"/>`,
 mum:(c,d)=>[0,45,90,135,180,225,270,315].map(a=>`<ellipse cx="0" cy="-10" rx="4.4" ry="10" fill="${c}" transform="translate(0 17) rotate(${a})"/>`).join('')+`<circle cx="0" cy="17" r="5.5" fill="${d}"/>`,
 balloon:(c,d)=>`<ellipse cx="0" cy="16" rx="13" ry="16" fill="${c}"/><path d="M-3 32h6l-3-4z" fill="${c}"/><path d="M-6 9a8 8 0 0 1 4-4" stroke="rgba(255,255,255,.7)" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
 book:(c,d)=>`<path d="M-15 4Q-7 0 0 5 7 0 15 4V28Q7 24 0 29-7 24-15 28z" fill="${c}"/><path d="M0 5v24" stroke="${d}" stroke-width="1.6"/>`,
 tie:(c,d)=>`<path d="M-16 4l12 8-12 8zM16 4L4 12l12 8z" fill="${c}"/><rect x="-5" y="7" width="10" height="10" rx="2" fill="${d}"/>`,
 pomelo:(c,d)=>`<path d="M0 4C-5 4-8 10-13 16-20 25-16 36 0 36S20 25 13 16C8 10 5 4 0 4z" fill="${c}"/><path d="M0 5C-8-2-15 0-16 3-11 8-5 8 0 5z" fill="#6BAA49"/><path d="M-6 14C-9 19-10 24-8 29" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2.2" stroke-linecap="round"/>`,
 ghost:(c,d)=>`<path d="M-13 34C-15 14-12 0 0 0S15 14 13 34C10 31 8 31 6 35 4 31 2 31 0 35-2 31-4 31-6 35-8 31-10 31-13 34z" fill="#fff" opacity=".94"/><ellipse cx="-4.5" cy="13" rx="2.2" ry="3.2" fill="${d}"/><ellipse cx="4.5" cy="13" rx="2.2" ry="3.2" fill="${d}"/><ellipse cx="0" cy="20" rx="2.4" ry="2.8" fill="${d}"/>`,
 gift:(c,d)=>`<rect x="-13" y="8" width="26" height="22" rx="2" fill="${c}"/><rect x="-15" y="4" width="30" height="7" rx="2" fill="${c}"/><path d="M0 4v26" stroke="${d}" stroke-width="5"/><path d="M0 4C-8-4-12 4 0 4 12 4 8-4 0 4z" fill="${d}"/>`
};
/* 每個佈景掛哪些吊飾、用哪些顏色；scene＝底部風景，pat＝底紋 */
const DECOR={
 warm:{orn:['flag','flag','flag','star'],col:['#E8743B','#F4B23A','#5FA777','#3D8FB6','#D9534F'],scene:'hills',pat:'dots'},
 ocean:{orn:['shell','drop','flag','star'],col:['#0F7C99','#5BC0DE','#F4B23A','#F28B6B'],scene:'waves',pat:'wave'},
 forest:{orn:['leaf','leaf','flag','flower'],col:['#2F7D4F','#7DB86A','#E9A93A','#B5651D'],scene:'forest',pat:'leaf'},
 sakura:{orn:['flower','flower','lantern','flag'],col:['#F28BA8','#F7B7C8','#C8456B','#F4B23A'],scene:'sakura',pat:'petal'},
 night:{orn:['star','moon','star','ball'],col:['#FFD66B','#9DA8FF','#F3A0C2','#7FD1C7'],scene:'night',pat:'stars',lights:true},
 spring:{orn:['flower','leaf','flag','flower'],col:['#F28BA8','#7DB86A','#F2A64B','#5BC0DE'],scene:'forest',pat:'leaf'},
 summer:{orn:['shell','drop','flag','star'],col:['#0F7C99','#5BC0DE','#F4B23A','#F28B6B'],scene:'waves',pat:'wave'},
 autumn:{orn:['leaf','flag','leaf','star'],col:['#D98A2B','#B5651D','#E9A93A','#8FAE4B'],scene:'hills',pat:'leaf'},
 winter:{orn:['flag','heart','flag','star'],col:['#97323F','#E9B949','#C98A52','#3F7F8C'],scene:'hills',pat:'dots'},
 newyear:{orn:['balloon','flag','star','gift'],col:['#E8743B','#F4B23A','#3D8FB6','#C8456B','#5FA777'],scene:'hills',pat:'dots',lights:true},
 lunarny:{orn:['lantern','packet','cracker','lantern'],col:['#C8102E','#E23D3D','#D7262B'],acc:'#F2B544',scene:'street',pat:'cloud',lights:true},
 lantern:{orn:['lantern','lantern','star','lantern'],col:['#E0531F','#F4B23A','#D7262B','#F28B6B'],acc:'#F9D774',scene:'street',pat:'cloud',lights:true},
 valentine:{orn:['heart','heart','flower','gift'],col:['#E0527A','#F28BA8','#C8325E','#F7B7C8'],scene:'hills',pat:'heart'},
 women:{orn:['flower','flower','heart','flag'],col:['#B45BBF','#D99BE0','#F28BA8','#F4B23A'],scene:'sakura',pat:'petal'},
 children:{orn:['balloon','star','flag','gift','balloon'],col:['#FF6B6B','#FFC83D','#4DB6E5','#6BCB77','#A77BF3'],scene:'hills',pat:'dots'},
 mother:{orn:['flower','heart','flower','gift'],col:['#E0667A','#F4A6B0','#C4455A','#F4B23A'],scene:'sakura',pat:'petal'},
 dragonboat:{orn:['zongzi','leaf','zongzi','lantern'],col:['#3E8E5A','#6FAF5F','#2F7D4F','#C8102E'],acc:'#E9C46A',scene:'waves',pat:'wave'},
 father:{orn:['tie','star','flag','gift'],col:['#27668C','#4F8FB5','#F4B23A','#7A8FA6'],scene:'hills',pat:'dots'},
 qixi:{orn:['star','heart','moon','star'],col:['#FFD66B','#F3A0C2','#B9A7FF','#FFFFFF'],scene:'night',pat:'stars',lights:true},
 midautumn:{orn:['pomelo','lantern','moon','star'],col:['#D9C84A','#F2C14E','#FFE08A','#F0A04B'],acc:'#F2C14E',scene:'night',pat:'stars',moon:true,lights:true},
 teacher:{orn:['book','leaf','star','flag'],col:['#5C7A1F','#8FAE4B','#E9A93A','#B5651D'],scene:'forest',pat:'leaf'},
 doubleten:{orn:['flag','star','flag','ball'],col:['#1F3F99','#E0312B','#FFFFFF','#F4B23A'],scene:'hills',pat:'dots',lights:true},
 halloween:{orn:['pumpkin','ghost','pumpkin','star'],col:['#FF8A2B','#8E6BBF','#FFA94D','#FFC94D'],acc:'#3A2A4D',scene:'spooky',pat:'stars',lights:true},
 socialwork:{orn:['heart','flower','flag','star'],col:['#1F7A6B','#F28BA8','#F4B23A','#7FBFA8'],scene:'hills',pat:'heart'},
 coopday:{orn:['flag','balloon','flag','star','flag','balloon','flag'],col:['#E23D3D','#F28B30','#E0B020','#5FA777','#3D8FB6','#5B5FC7','#8E5BBF'],scene:'hills',pat:'dots'},
 chongyang:{orn:['mum','leaf','mum','lantern'],col:['#F2B23A','#B5651D','#E58A1F','#C2531A'],acc:'#E58A1F',scene:'hills',pat:'petal'},
 volunteer:{orn:['heart','flag','star','gift'],col:['#E8743B','#F4B23A','#3D8FB6','#5FA777'],scene:'hills',pat:'heart'},
 dongzhi:{orn:['ball','lantern','ball','star'],col:['#F28BA8','#C8102E','#E9B949','#B03A48'],acc:'#F2B544',scene:'hills',pat:'dots',lights:true},
 christmas:{orn:['ball','sock','flake','gift','ball'],col:['#B3202C','#2F7D4F','#E9B949','#3D8FB6'],acc:'#F3E3B0',scene:'snow',pat:'flake',lights:true}
};
let garland,scene,wall,decorKey='warm',lastW=0;
function decorOn(){return store.get('decor','on')==='on'}
function swayOn(){return store.get('fx',reduce?'off':'on')==='on'}
function cssv(n,d){const v=getComputedStyle(root).getPropertyValue('--'+n).trim();return v||d}
function drawGarland(){
 if(!garland)return;const D=DECOR[decorKey]||DECOR.warm;const W=Math.max(320,garland.clientWidth||innerWidth);lastW=W;
 const small=W<700,seg=small?86:124,k=small?.72:1,n=Math.max(3,Math.round(W/seg)),step=W/n,H=small?74:98;
 const rope=cssv('muted','#7B6355'),line=cssv('line','#E8D9C7');
 let d='M0 7',orn='',bulbs='';
 for(let i=0;i<n;i++){const x0=i*step,x1=x0+step,mx=x0+step/2;d+=` Q${mx.toFixed(1)} ${7+30*k} ${x1.toFixed(1)} 7`;
  const my=7+15*k,len=[10,22,6,16,12][i%5]*k,type=D.orn[i%D.orn.length],c=D.col[i%D.col.length],acc=D.acc||D.col[(i+1)%D.col.length];
  orn+=`<g class="orn${swayOn()?' sway':''}" style="transform-origin:${mx.toFixed(1)}px ${my.toFixed(1)}px;animation-duration:${5.5+(i%4)*.9}s;animation-delay:-${(i*1.3)%6}s"><path d="M${mx.toFixed(1)} ${my.toFixed(1)}v${len.toFixed(1)}" stroke="${rope}" stroke-width="1.3"/><g transform="translate(${mx.toFixed(1)} ${(my+len).toFixed(1)}) scale(${(k*(type==='flag'?1:.92)).toFixed(2)})">${ORN[type](c,acc)}</g></g>`;
  if(D.lights){const lx=x0+step*.25,rx=x0+step*.75,ly=7+11.2*k;[lx,rx].forEach((bx,j)=>{bulbs+=`<circle class="bulb${swayOn()?' glow':''}" cx="${bx.toFixed(1)}" cy="${(ly+3).toFixed(1)}" r="${(3.4*k).toFixed(1)}" fill="${D.col[(i+j+2)%D.col.length]}" style="animation-delay:-${((i*2+j)*.7)%4}s"/>`})}
 }
 let pins='';for(let i=0;i<=n;i++)pins+=`<circle cx="${(i*step).toFixed(1)}" cy="7" r="3.2" fill="${line}" stroke="${rope}" stroke-width="1"/>`;
 garland.style.height=H+'px';
 garland.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><path d="${d}" fill="none" stroke="${rope}" stroke-width="1.6" stroke-linecap="round"/>${bulbs}${orn}${pins}</svg>`;
}
/* 底部風景：和櫃檯小舞台同一套地景，橫向重複；電腦版再加一個慢慢經過的東西 */
const ART=()=>window.PTArt;
function sceneOf(key){const A=ART();if(!A)return null;const x=A.SCENE[key]||A.SCENE.warm;return x.ref?A.SCENE[x.ref]:x}
/* 舞台是夜景、但整頁是淺色時，頁面底部改用淺色的地景 */
const GROUND={christmas:[['mtn',['#C6DCE2','#BBD6C8']],['hills',['#CFE5D2','#AFD3B7','#92C3A1']]],newyear:[['mtn',['#EFDDB4','#EAD0A0']],['field',['#F2DCA6','#E5C988','#FAECC6']]],lunarny:[['mtn',['#F0C9BC','#EDBFA8']],['street']],lantern:[['mtn',['#F3D9B6','#EFCDA2']],['street']],doubleten:[['mtn',['#C6D1EC','#D6D8C2']],['grass']]};
function groundArt(key){const A=ART(),x=sceneOf(key);if(!x)return'none';return(GROUND[key]||x.tiles).filter(t=>!/^wave/.test(t[0])).map(t=>uri(A.S(400,200,A.TILE[t[0]](t[1])))).reverse().join(',')}
function passerArt(key){
 const A=ART(),x=sceneOf(key);if(!x)return null;const m=x.movers.find(v=>v[1]<90)||x.movers.find(v=>!/cloud/.test(v[0]));if(!m)return null;
 const a=A.MOVER[m[0]](m[5]||{});return{svg:A.S(a[0],a[1],a[2]),w:a[0]/a[1],high:m[1]>=90,back:!!(m[5]&&m[5].back)};
}
/* 整頁背景飄落的小東西：數量少、在文字後面，不擋閱讀 */
const LIGHT={snow:'snowT',snow2:'snowT',bubble:'',firefly:'',grain:'leaf2'};
function dropsHTML(key,dark){
 const A=ART(),x=sceneOf(key);if(!A||!x)return'';let ks=(x.fall||x.up||[]).map(k=>dark?k:(k in LIGHT?LIGHT[k]:k)).filter(Boolean);if(!ks.length)return'';
 const up=!x.fall,n=innerWidth<900?7:15;let h='';
 for(let i=0;i<n;i++){const k=ks[i%ks.length],t=(up?18:15)+Math.random()*12;h+=`<i class="${up?'up':''}" style="left:${((i+Math.random())*100/n).toFixed(1)}%;--s:${(.7+Math.random()*.6).toFixed(2)};--sx:${(Math.random()*70-30).toFixed(0)}px;animation-duration:${t.toFixed(1)}s;animation-delay:-${(Math.random()*t).toFixed(1)}s;background-image:${uri(A.FALL[k]).replace(/"/g,"'")}"></i>`}
 return h;
}
function patternArt(kind){
 const p=cssv('primary','#C2531A');const o='opacity=".06"';
 const P={dots:S(56,56,`<circle cx="10" cy="10" r="3" fill="${p}" ${o}/><circle cx="38" cy="38" r="3" fill="${p}" ${o}/>`),
  wave:S(80,40,`<path d="M0 20Q20 6 40 20T80 20" fill="none" stroke="${p}" stroke-width="2" ${o}/>`),
  leaf:S(72,72,`<path d="M14 8C24 12 24 26 14 32 4 26 4 12 14 8z" fill="${p}" ${o}/><path d="M50 40C60 44 60 58 50 64 40 58 40 44 50 40z" fill="${p}" ${o} transform="rotate(40 50 52)"/>`),
  petal:S(72,72,`<g fill="${p}" ${o}><ellipse cx="16" cy="16" rx="5" ry="8" transform="rotate(30 16 16)"/><ellipse cx="52" cy="48" rx="5" ry="8" transform="rotate(-40 52 48)"/></g>`),
  heart:S(72,72,`<g fill="${p}" ${o}><path d="M16 26C5 19 8 10 12.500 10 15 10 16 12 16 13 16 12 17 10 19.500 10 24 10 27 19 16 26z"/><path d="M52 60C41 53 44 44 48.500 44 51 44 52 46 52 47 52 46 53 44 55.500 44 60 44 63 53 52 60z"/></g>`),
  stars:S(120,120,`<g fill="${cssv('sun','#FFD66B')}" opacity=".5"><circle cx="14" cy="20" r="1.6"/><circle cx="70" cy="12" r="1.1"/><circle cx="100" cy="58" r="1.8"/><circle cx="40" cy="78" r="1.2"/><circle cx="84" cy="102" r="1.4"/></g>`),
  cloud:S(96,60,`<path d="M10 34q0-10 10-10 2-8 10-8t10 8q10 0 10 10z" fill="none" stroke="${p}" stroke-width="2" ${o}/>`),
  flake:S(80,80,`<g stroke="${p}" stroke-width="1.6" ${o}><path d="M20 8v24M9.600 14l20.800 12M9.600 26l20.800-12"/><path d="M60 48v24M49.600 54l20.800 12M49.600 66l20.800-12"/></g>`)};
 return P[kind]||P.dots;
}
let fall,passer;
function decorate(key,dark){
 decorKey=DECOR[key]?key:'warm';const D=DECOR[decorKey];
 if(!garland){
  const mk=id=>{const e=document.createElement('div');e.id=id;e.setAttribute('aria-hidden','true');return e};
  wall=mk('ptwall');scene=mk('ptscene');fall=mk('ptfall');passer=mk('ptpass');[fall,passer,scene,wall].forEach(e=>document.body.prepend(e));
  garland=mk('ptgarland');
  const main=document.querySelector('main');if(main)main.prepend(garland);else document.body.prepend(garland);
  let t=0;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(Math.abs((garland.clientWidth||innerWidth)-lastW)>24&&decorOn())drawGarland()},180)});
 }
 const on=decorOn();[garland,scene,wall,fall,passer].forEach(e=>{e.hidden=!on});if(!on)return;
 drawGarland();
 scene.style.backgroundImage=groundArt(decorKey);
 wall.style.backgroundImage=uri(patternArt(D.pat));
 const mv=swayOn()&&!AUTO;fall.innerHTML=mv?dropsHTML(decorKey,dark):'';
 const ps=mv&&innerWidth>=1000?passerArt(decorKey):null;passer.className=ps?(ps.high?'high':'')+(ps.back?' back':''):'';passer.innerHTML=ps?`<div style="width:${(ps.w*(ps.high?46:54)).toFixed(0)}px">${ps.svg}</div>`:'';
}

/* ---------- 套用 ---------- */
const VARS=['bg','surface','soft','soft2','ink','muted','primary','primary-ink','sun','line'];
const ses={get(k){try{return sessionStorage.getItem('pt_'+k)||''}catch(e){return''}},set(k,v){try{v?sessionStorage.setItem('pt_'+k,v):sessionStorage.removeItem('pt_'+k)}catch(e){}}};
let urlLook=(()=>{try{return new URLSearchParams(location.search).get('look')||''}catch(e){return''}})();
const known=k=>FEST[k]||SEASON[k]||THEMES[k];
/* 今天要用哪一個佈景、小屏穿哪一套。先後順序：正在試看的 > 自己選的 > 今天的節日 > 現在的季節 */
function decide(d){
 const now=d||new Date(),pref=store.get('theme','auto'),pv=ses.get('preview')||urlLook,fest=store.get('festauto','on')==='on'?festivalOn(now):null;
 const key=pv&&known(pv)?pv:pref!=='auto'&&THEMES[pref]?pref:fest||seasonOf(solar(now).m);
 let fit=FEST[key]||SEASON[key]?key:fest||THEME_FIT[key]||'uniform';const own=store.get('fit','auto');if(own!=='auto'&&window.PTCast&&PTCast.FIT[own])fit=own;
 return{key,fit,fest:FEST[key]?key:null,auto:!pv&&pref==='auto',today:fest,season:seasonOf(solar(now).m)};
}
let current={theme:'auto',fest:null,key:'warm',fit:'uniform'};
/* 主色文字放在淡色底上時，自動加深（深色佈景則調亮）到看得清楚的對比 4.6:1 */
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
function readable(c,bg){const to=lum(bg)>.4?0:255;for(let k=0;k<=.7;k+=.04){const h='#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-k)+to*k).toString(16).padStart(2,'0')).join('');const a=lum(h),b=lum(bg);if((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.6)return h}return c}
function apply(){
 const D=decide(),osDark=!!(window.matchMedia&&matchMedia('(prefers-color-scheme:dark)').matches);
 let conf=known(D.key);if(D.auto&&!D.fest&&osDark)conf={vars:null}; /* 平常日尊重手機的深色模式，只換風景 */
 VARS.forEach(v=>root.style.removeProperty('--'+v));root.style.removeProperty('--primary-t');
 if(conf.vars){root.style.setProperty('--primary-t',readable(conf.vars.primary,conf.vars.soft));Object.entries(conf.vars).forEach(([k,v])=>root.style.setProperty('--'+k,v));
  if(conf.dark){root.dataset.theme='dark'}else{root.dataset.theme='light';if(!conf.vars.surface){root.style.setProperty('--surface','#FFFFFF');root.style.setProperty('--ink','#3A281D');root.style.setProperty('--muted','#6E5648');root.style.setProperty('--primary-ink','#FFFFFF')}}
 }else delete root.dataset.theme;
 const dark=root.dataset.theme==='dark'||(!conf.vars&&osDark);
 decorate(D.key,dark);
 if(window.PTStage)window.PTStage.apply({scene:D.key,fit:D.fit,fest:D.fest||''});
 const changed=current.fest!==D.fest;current={theme:store.get('theme','auto'),fest:D.fest,key:D.key,fit:D.fit};
 if(D.fest&&changed&&typeof window.say==='function'){setTimeout(()=>{try{window.say(FEST[D.fest].greet+'！有問題直接問我就可以囉。')}catch(e){}},1300)}
 paint();
}

/* ---------- 換佈景面板 ---------- */
const ICON={newyear:'🎆',lunarny:'🧧',lantern:'🏮',valentine:'💝',women:'💜',children:'🎈',mother:'🌷',dragonboat:'🚣',father:'👔',qixi:'🌌',midautumn:'🥮',teacher:'📖',doubleten:'🎇',halloween:'🎃',christmas:'🎄',socialwork:'🤝',coopday:'🌈',chongyang:'🌼',volunteer:'💛',dongzhi:'🥣'};
/* 面板上照一年的先後排 */
const FORDER=['newyear','lunarny','lantern','valentine','women','socialwork','children','mother','dragonboat','coopday','father','qixi','midautumn','teacher','chongyang','doubleten','halloween','volunteer','dongzhi','christmas'].filter(k=>FEST[k]);Object.keys(FEST).forEach(k=>{if(!FORDER.includes(k))FORDER.push(k)});
let panel,fab;
function build(){
 fab=document.createElement('button');fab.type='button';fab.id='themefab';fab.setAttribute('aria-haspopup','dialog');fab.setAttribute('aria-expanded','false');fab.title='換佈景、換值班人員';fab.innerHTML='<span aria-hidden="true">🎨</span><span class="tf-l">換佈景</span>';
 panel=document.createElement('div');panel.id='themepanel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','換佈景和值班人員');panel.hidden=true;
 document.body.append(fab,panel);
 /* 首頁的按鈕放在櫃檯的說話框裡；其他頁面，手機放頁尾、電腦放左下角，都不會蓋到內容 */
 const mq=window.matchMedia&&matchMedia('(max-width:900px)'),foot=document.querySelector('footer'),talk=document.querySelector('.talkbox');
 const seat=()=>{const h=document.getElementById('v-home'),home=!!(talk&&h&&h.classList.contains('on')),ft=!home&&!!(mq&&mq.matches&&foot);(home?(talk.querySelector('.tb-tools')||talk):ft?foot:document.body).append(fab);fab.className=home?'intalk':ft?'infoot':''};
 seat();if(mq&&mq.addEventListener)mq.addEventListener('change',seat);addEventListener('hashchange',()=>setTimeout(()=>{seat();shut()},70));
 const shut=back=>{if(panel.hidden)return;panel.hidden=true;fab.setAttribute('aria-expanded','false');if(back)fab.focus()};
 fab.addEventListener('click',e=>{e.stopPropagation();if(!panel.hidden)return shut();panel.hidden=false;fab.setAttribute('aria-expanded','true');paint();panel.scrollTop=0;const f=panel.querySelector('.tclose');if(f)f.focus({preventScroll:true})});
 document.addEventListener('click',e=>{if(!panel.hidden&&e.target.isConnected&&!panel.contains(e.target)&&!fab.contains(e.target))shut()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')shut(true)});
 panel.addEventListener('click',e=>{
  const on=q=>e.target.closest(q);let t;
  if(on('.tclose'))return shut(true);
  if(t=on('[data-theme-pick]')){store.set('theme',t.dataset.themePick);ses.set('preview','');urlLook='';apply();return}
  if(t=on('[data-look]')){ses.set('preview',t.dataset.look);urlLook='';apply();return}
  if(t=on('[data-duty]')){const v=t.dataset.duty;store.set('duty2',v);if(window.PTStage){if(v==='random')PTStage.nextDuty();else PTStage.setDuty(v)}setTimeout(paint,60);return}
  if(t=on('[data-mate]')){store.set('mate2',t.dataset.mate);if(window.PTStage){PTStage.forget();if(t.dataset.mate==='always')PTStage.nextMate();else apply()}paint();return}
  if(t=on('[data-fit]')){let v=t.dataset.fit;if(v==='next'){const all=Object.keys(PTCast.FIT),i=all.indexOf(current.fit);v=all[(i+1)%all.length]}store.set('fit',v);apply();return}
  if(t=on('[data-toggle]')){const k=t.dataset.toggle,def=k==='fx'?(reduce?'off':'on'):k==='sfx'||k==='music'?'off':'on',now=store.get(k,def)==='on'?'off':'on';store.set(k,now);if(window.PTStage)PTStage.syncMotion();apply()}
 });
}
function paint(){
 if(!panel||panel.hidden)return;
 const D=decide(),pref=store.get('theme','auto'),mate=store.get('mate2','auto'),dutyPref=store.get('duty2','random'),dutyNow=window.PTStage?PTStage.duty:'ping',fit=store.get('fit','auto'),pv=!D.auto&&(ses.get('preview')||urlLook),on=k=>store.get(k,k==='fx'?(reduce?'off':'on'):k==='sfx'||k==='music'?'off':'on')==='on';
 const chip=(attr,id,icon,name,p)=>`<button type="button" class="tchip" data-${attr}="${id}" aria-pressed="${!!p}"><span aria-hidden="true">${icon}</span>${name}</button>`;
 const sw=(k,label)=>`<button type="button" class="tswitch" data-toggle="${k}" role="switch" aria-checked="${on(k)}"><span>${label}</span><i></i></button>`;
 const C=window.PTCast,autoName=(D.today?FEST[D.today]:SEASON[D.season]).name,top=panel.scrollTop;
 const face=id=>`<button type="button" class="tmate" data-mate="${id}" aria-pressed="${mate===id}"><span aria-hidden="true">${C.face(id)}</span><b>${C.WHO[id].name}</b></button>`;
 panel.innerHTML=`<div class="thead"><h2>換佈景和值班人員</h2><button type="button" class="tclose" aria-label="關閉">×</button></div>
 <div class="tchips">${chip('theme-pick','auto','🎉','跟著時節（'+autoName+'）',D.auto)}${Object.entries(THEMES).map(([id,t])=>chip('theme-pick',id,t.icon,t.name,!pv&&pref===id)).join('')}</div>
 <h3>四季和節日先看看</h3><div class="tchips">${Object.entries(SEASON).map(([id,t])=>chip('look',id,t.icon,t.name,pv===id)).join('')}${FORDER.map(id=>chip('look',id,ICON[id]||'🎉',FEST[id].name,pv===id)).join('')}</div>
 ${C?`<h3>今天誰值班</h3><div class="tmates"><button type="button" class="tmate" data-duty="random" aria-pressed="${dutyPref==='random'}"><span class="tdice" aria-hidden="true">🎲</span><b>每次隨機</b></button>${C.STAFF.map(id=>`<button type="button" class="tmate${dutyNow===id?' now':''}" data-duty="${id}" aria-pressed="${dutyPref===id}" title="${C.WHO[id].role}，${C.WHO[id].tag}"><span aria-hidden="true">${C.face(id)}</span><b>${C.WHO[id].name}</b></button>`).join('')}</div>
 <p class="tnote">十二位都是畫出來的虛擬人物，不是真的承辦人員；要找承辦人員請看「聯絡承辦」。</p>
 <h3>旁邊幫忙的同事</h3><div class="tchips">${chip('mate','auto','🎉','節日才出現',mate==='auto')}${chip('mate','always','🎲','每次都有',mate==='always')}${chip('mate','none','🙅','不用',mate==='none')}${C.STAFF.filter(id=>id!==dutyNow).map(id=>chip('mate',id,'🙂',C.WHO[id].name,mate===id)).join('')}</div>
 <h3>值班人員的衣服</h3><div class="tchips">${chip('fit','auto','🗓️','跟著佈景',fit==='auto')}${chip('fit','uniform','🧥','制服',fit==='uniform')}${chip('fit','next','👗','換下一套',fit!=='auto'&&fit!=='uniform')}</div>`:''}
 <div class="tsw">${sw('fx','動態效果')}${sw('decor','佈置裝飾（吊飾、風景）')}${sw('festauto','節日時自動換佈景')}${sw('sfx','音效（按鈕、答案出來的聲音）')}${sw('music','背景音樂（每個節日不一樣）')}</div>
 <p class="tnote">音效和音樂預設是關的，要自己打開才會有聲音；都是網頁當場合成的，沒有用任何現成的歌曲。</p>`;panel.scrollTop=top;
}
const css=document.createElement('style');css.textContent=`
#ptwall{position:fixed;inset:0;z-index:0;pointer-events:none;background-repeat:repeat}
#ptscene{position:fixed;left:0;right:0;bottom:0;height:150px;z-index:0;pointer-events:none;background-repeat:repeat-x;background-position:50% 100%;background-size:auto 210px;opacity:.42;-webkit-mask-image:linear-gradient(transparent,#000 46%);mask-image:linear-gradient(transparent,#000 46%)}
#ptpass{position:fixed;left:0;width:100%;bottom:10px;height:54px;z-index:0;pointer-events:none;opacity:.8;transform:translate3d(-30%,0,0)}
#ptpass.high{bottom:128px;height:46px}#ptpass svg{display:block;width:100%;height:auto}
#ptfall{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
#ptfall i{position:absolute;top:-24px;width:calc(16px*var(--s));height:calc(16px*var(--s));background-size:contain;background-repeat:no-repeat;opacity:0}
#ptgarland{position:relative;z-index:1;width:100%;overflow:hidden;pointer-events:none;margin-bottom:-18px;line-height:0}
#ptgarland svg{display:block;width:100%}
#ptgarland .orn.sway{animation:ptsway 6s ease-in-out infinite alternate}
#ptgarland .bulb.glow{animation:ptglow 4s ease-in-out infinite alternate}
@keyframes ptsway{from{transform:rotate(-2.2deg)}to{transform:rotate(2.2deg)}}
@keyframes ptglow{from{opacity:.55}to{opacity:1}}
main,footer{position:relative;z-index:1}
footer{margin-bottom:0}
@media (prefers-reduced-motion:no-preference){
.fx-on #ptfall i{animation:ptfall 20s linear infinite}.fx-on #ptfall i.up{animation-name:ptrise}
.fx-on #ptpass{animation:ptpass 84s 5s linear infinite both}.fx-on #ptpass.back{animation-name:ptpassb}
}
@keyframes ptfall{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}6%,88%{opacity:.85}100%{transform:translate3d(var(--sx),104vh,0) rotate(360deg);opacity:0}}
@keyframes ptrise{0%{transform:translate3d(0,102vh,0);opacity:0}12%,80%{opacity:.8}100%{transform:translate3d(var(--sx),4vh,0);opacity:0}}
@keyframes ptpass{0%{transform:translate3d(-22%,0,0)}62%,100%{transform:translate3d(104%,0,0)}}
@keyframes ptpassb{0%{transform:translate3d(104%,0,0)}62%,100%{transform:translate3d(-22%,0,0)}}
@media (max-width:700px){#ptscene{height:104px;background-size:auto 146px;opacity:.36}#ptgarland{margin-bottom:-10px}main:has(#v-home.on)>#ptgarland{display:none}}
#themefab{position:fixed;left:16px;bottom:16px;z-index:25;width:48px;height:48px;border-radius:50%;border:2px solid var(--line);background:var(--surface);box-shadow:var(--shadow);cursor:pointer;font-size:22px;line-height:1;display:grid;place-items:center}
#themefab:hover{border-color:var(--primary)}
#themefab .tf-l{position:absolute;left:-9999px}
#themefab.infoot{position:static;display:inline-flex;align-items:center;gap:8px;width:auto;height:auto;min-height:44px;border-radius:999px;padding:6px 16px;margin:0 24px 20px;font:inherit;font-size:.95rem;color:var(--ink);box-shadow:none}
#themefab.infoot .tf-l{position:static}
#themefab.intalk{position:static;flex:none;width:auto;min-width:52px;height:auto;min-height:48px;border-radius:14px;box-shadow:none;background:var(--soft2);padding:3px 8px;font-size:19px;gap:0;font-family:inherit;color:var(--ink)}
#themefab.intalk .tf-l{position:static;font-size:.72rem;line-height:1.3}
#themepanel{position:fixed;left:16px;bottom:74px;z-index:60;width:min(440px,calc(100vw - 32px));max-height:min(640px,calc(100vh - 110px));overflow:auto;overscroll-behavior:contain;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:18px;box-shadow:0 18px 50px -12px rgba(30,16,8,.45);padding:0 16px 14px}
.thead{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;background:var(--surface);margin:0 -16px 10px;padding:10px 8px 8px 16px;border-bottom:1px solid var(--line)}
#themepanel h2{font-size:1.08rem;margin:0}#themepanel h3{font-size:.92rem;margin:14px 0 8px;color:var(--muted)}
.tclose{width:44px;height:44px;border:0;border-radius:50%;background:none;color:inherit;font-size:24px;line-height:1;cursor:pointer}
.tmates{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}
.tmate{display:flex;flex-direction:column;align-items:center;gap:2px;border:1.5px solid var(--line);background:var(--soft2);color:var(--ink);border-radius:14px;padding:6px 4px;cursor:pointer;font-family:inherit;min-width:0}
.tmate span{width:46px;height:46px;border-radius:50%;overflow:hidden;background:var(--surface);display:grid;place-items:center}.tmate svg{width:46px;height:46px}.tmate .tdice{font-size:26px}
.tmate b{font-size:.84rem;font-weight:500}.tmate[aria-pressed="true"]{border-color:var(--primary);box-shadow:0 0 0 1.5px var(--primary)}
.tmate.now b::after{content:"・值班中";font-size:.72rem;color:var(--primary-t,var(--primary))}
.tnote{margin:-4px 0 12px;font-size:.82rem;color:var(--muted);line-height:1.6}
.tsw{margin-top:6px}
@media (max-width:640px){#themepanel{left:0;right:0;bottom:0;width:auto;max-height:78vh;border-radius:22px 22px 0 0;border-width:1px 0 0;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}}
.tchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.tchip{display:inline-flex;align-items:center;gap:5px;min-height:40px;border:1.5px solid var(--line);background:var(--soft2);color:var(--ink);border-radius:999px;padding:5px 12px;font-size:.9rem;cursor:pointer;font-family:inherit}
.tchip[aria-pressed="true"]{background:var(--primary);border-color:var(--primary);color:var(--primary-ink)}
.tswitch{display:flex;width:100%;justify-content:space-between;align-items:center;background:none;border:0;border-top:1px solid var(--line);padding:10px 2px;cursor:pointer;font-family:inherit;font-size:.95rem;color:var(--ink)}
.tswitch i{width:40px;height:22px;border-radius:999px;background:var(--line);position:relative;flex:none;transition:background .15s}
.tswitch i::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .15s}
.tswitch[aria-checked="true"] i{background:var(--primary)}
.tswitch[aria-checked="true"] i::after{left:20px}
@media (prefers-reduced-motion:reduce){.tswitch i,.tswitch i::after{transition:none}}
@media print{#ptwall,#ptscene,#ptfall,#ptpass,#ptgarland,#themefab,#themepanel{display:none!important}}
`;document.head.appendChild(css);
function init(){build();apply()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.PTFestive={festivalOn,seasonOf,decide,apply,FEST,THEMES,SEASON,DECOR};
})();
