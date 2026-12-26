/* 櫃檯人物（cast.js，2026-12-23；2026-12-25 改成七位都是人物、比例拉長、誰都可以當值班人員）
   全部是程式畫的原創人物，沒有使用任何既有角色、真實人物或機關標誌；名字是用屏東的地名和物產取的暱稱。
   - 每個人用同一副骨架（頭、身體、上臂、前臂、兩條腿），所以動作和節日服裝可以共用。頭身比例大約一比三。
   - 動作由最外層的 class 決定：wave 揮手、think 想一想、talk 說話、listen 記筆記、point 請看這裡、
     happy 開心、bow 鞠躬、clap 拍手、spin 轉圈、cheer 加油、stretch 伸懶腰、sip 喝口茶、walk 走路。
   - 服裝 fit＝季節或節日。值班的人（full）穿整套季節或節日服裝；在旁邊幫忙的同事穿自己的背心，只換帽子和小配件。
   - 這裡不放動物造型，也不放動物耳朵之類的配件。
   對外：PTCast.svg(人物, {fit, full, cls, id, label})、PTCast.face(人物)、PTCast.WHO、PTCast.STAFF、PTCast.CSS */
(function (root) {
'use strict';
let seq = 0;
const p = (d, f, x) => `<path d="${d}" fill="${f}"${x ? ' ' + x : ''}/>`;
const l = (d, s, w, x) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
const e = (x, y, rx, ry, f, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${a ? ' ' + a : ''}/>`;
const c = (x, y, r, f, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${a ? ' ' + a : ''}/>`;
const g = (cls, body, a) => `<g class="${cls}"${a ? ' ' + a : ''}>${body}</g>`;
const at = (x, y, s, r, body) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s && s !== 1 ? ` scale(${s})` : ''}">${body}</g>`;
const HS = .8, LEG = 36, VH = 340 + LEG, FOOT = 325 + LEG; /* 頭縮小的比例、腿加長的長度、整張圖的高、腳底的位置 */
const HEART = 'M0 9C-13 0-10-10-4.500-10-1.500-10 0-7.500 0-6.500 0-7.500 1.500-10 4.500-10 10-10 13 0 0 9Z';

/* ---------- 帽子與頭飾：原點＝頭頂中央，寬 100 等於一個頭寬，往上畫 ---------- */
const HAT = {
 flowerclip: k => at(34, 14, 1, 0, [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-9" rx="6.500" ry="8.500" fill="${k && k.a || '#F7A8B8'}" transform="rotate(${a})"/>`).join('') + c(0, 0, 5, k && k.b || '#F4B23A')) + at(48, 26, .7, 0, p('M0 0C10-8 20-4 22 6 12 10 4 8 0 0Z', '#6FAF5F')),
 straw: () => e(0, 8, 74, 14, '#E2B65C') + e(0, 5, 74, 12, '#F0CB7A') + p('M-38 6C-38-30-22-40 0-40S38-30 38 6C20 12-20 12-38 6Z', '#F0CB7A') + p('M-38 6C-38 0-37-6-36-10-16-3 16-3 36-10 37-6 38 0 38 6 20 12-20 12-38 6Z', '#D9534F') + l('M-22-28C-14-34-6-36 2-36', '#FBE3AE', 3),
 beanie: k => p('M-47 14C-50-28-26-42 0-42S50-28 47 14Z', k && k.a || '#A8454F') + p('M-50 8C-18 0 18 0 50 8L49 22C18 14-18 14-49 22Z', k && k.b || '#F3E3D3') + c(0, -45, 11, k && k.b || '#F3E3D3') + l('M-28-22L-24-4M-10-30L-8-6M10-30L8-6M28-22L24-4', 'rgba(255,255,255,.25)', 3),
 santa: () => p('M-48 12C-46-30-18-50 16-50 44-50 62-34 66-10 54-16 46-18 40-16 46-6 48 2 48 12Z', '#C9252F') + p('M16-50C40-48 58-34 66-10 54-16 46-18 40-16 36-28 28-40 16-50Z', '#A51A25') + c(66, -8, 11, '#fff') + `<rect x="-54" y="4" width="108" height="19" rx="9.500" fill="#fff"/>`,
 elf: () => p('M-46 12C-40-22-18-46 22-66 24-40 44-16 46 12Z', '#2F7D4F') + p('M22-66C24-40 44-16 46 12H22C20-16 18-40 22-66Z', '#256640') + c(24, -68, 8, '#F4C54A') + p('M-52 6L-40-4-30 7-20-5-10 7 0-5 10 7 20-5 30 7 40-4 52 6 48 20H-48Z', '#C9252F'),
 wreath: () => [...Array(12)].map((_, i) => { const a = Math.PI + Math.PI * i / 11; return c((Math.cos(a) * 48).toFixed(1), (Math.sin(a) * 26 + 14).toFixed(1), 8, i % 2 ? '#3E8E5A' : '#2F7D4F') + (i % 3 === 1 ? c((Math.cos(a) * 48).toFixed(1), (Math.sin(a) * 26 + 11).toFixed(1), 3.6, '#D7263D') : ''); }).join(''),
 lights: () => l('M-46 14C-30-8 30-8 46 14', '#2F7D4F', 4) + [-40, -20, 0, 20, 40].map((x, i) => `<circle class="blinkbulb" cx="${x}" cy="${(Math.pow(x / 46, 2) * 20 - 2).toFixed(1)}" r="5" fill="${['#F4C54A', '#D7263D', '#5BC0DE', '#F4C54A', '#D7263D'][i]}" style="animation-delay:-${i * .5}s"/>`).join(''),
 party: k => p('M0-62L30 10H-30Z', k && k.a || '#3D7FB6') + p('M-9-40L18-18 24-4-15-26Z', k && k.b || '#F4B23A') + p('M-21-12L6 10H-26Z', k && k.b || '#F4B23A') + c(0, -63, 8, '#DE5F72') + l('M-30 10C-14 15 14 15 30 10', '#fff', 5),
 cnycap: () => p('M-46 16C-48-26-24-38 0-38S48-26 46 16Z', '#B5121F') + p('M-50 8C-18 1 18 1 50 8L49 22C18 15-18 15-49 22Z', '#F2B544') + c(0, -40, 7, '#F2B544') + l('M0-34V2M-20-29C-26-14-28-4-28 5M20-29C26-14 28-4 28 5', '#8E0C17', 2.5) + c(0, 12, 6, '#D93A45'),
 plum: () => at(-32, 10, 1, 0, l('M0 8C10-2 22-6 38-4', '#6B4A2B', 3.5) + [[4, 2], [20, -6], [36, -2]].map(([x, y]) => at(x, y, 1, 0, [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="4.600" fill="#E2495B" transform="rotate(${a})"/>`).join('') + c(0, 0, 2.6, '#F9D774'))).join('')),
 hairpin: k => at(30, 4, 1, 14, l('M-6 14L8-20', '#D9A33C', 4) + p('M8-34L12-24 23-24 14-17 18-7 8-13-2-7 2-17-7-24 4-24Z', k && k.a || '#F9D774') + l('M10-6V10M16-8V6', '#D9A33C', 2) + c(10, 13, 3, '#DE5F72') + c(16, 9, 3, '#8E6BBF')),
 hearts: () => l('M-46 16C-34-10 34-10 46 16', '#DE5F72', 6) + l('M-18-4L-22-20M18-4L22-20', '#DE5F72', 3) + at(-24, -28, 1.15, -10, p(HEART, '#DE5F72')) + at(24, -28, 1.15, 10, p(HEART, '#F08394')),
 purpleflower: () => at(32, 14, 1.05, 0, [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="0" cy="-10" rx="5.500" ry="9" fill="#B77CC7" transform="rotate(${a})"/>`).join('') + c(0, 0, 5.5, '#F9D774')),
 propeller: () => p('M-46 14C-46-24-24-36 0-36S46-24 46 14Z', '#2D9CDB') + p('M-16-33C-24-16-24 0-22 13H22C24 0 24-16 16-33 6-37-6-37-16-33Z', '#FFC83D') + p('M-50 8C-18 1 18 1 50 8L48 20C18 13-18 13-48 20Z', '#EB5757') + l('M0-36V-46', '#6B5A4A', 4) + `<g class="prop"><path d="M0-48C-10-58-28-56-32-48-28-42-10-42 0-48Z" fill="#EB5757"/><path d="M0-48C10-38 28-40 32-48 28-54 10-54 0-48Z" fill="#6BCB77"/></g>`,
 carnation: () => at(32, 14, 1, 0, l('M0 4C2 14 8 18 14 20', '#5E9C6B', 3) + p('M0-14L5-8 13-10 11-2 17 4 9 6 6 13 0 8-6 13-9 6-17 4-11-2-13-10-5-8Z', '#E0526A') + p('M0-7L3-3 8-3 5 2 6 7 0 4-6 7-5 2-8-3-3-3Z', '#F08394')),
 zong: () => l('M-46 16C-32-6 32-6 46 16', '#2F7D4F', 8) + p('M0-34L24 8C12 14-12 14-24 8Z', '#5E9C3F') + p('M0-34L24 8C16 12 8 13 4 13Z', '#4A8232') + l('M-16-4C-6 0 6 0 16-4M-10-15C-4-12 4-12 10-15', '#F4E3B0', 3) + l('M0-34C4-42 10-44 16-42', '#F4E3B0', 2.5),
 pomelo: () => p('M-46 14C-48-22-26-38 0-38S48-22 46 14L36 6 26 15 14 5 0 15-14 5-26 15-36 6Z', '#C9D65A') + p('M0-38C26-38 48-22 46 14L36 6 26 15C30-6 22-28 0-38Z', '#AFC043') + l('M-24-22C-16-30-6-33 4-33', '#E6EE9A', 3.5) + l('M0-38C2-46 8-49 14-47', '#6E8B2F', 4) + p('M14-47C22-54 32-50 34-42 26-40 18-42 14-47Z', '#7FA83A'),
 gradcap: () => p('M-34 2V18C-18 28 18 28 34 18V2Z', '#3B3842') + p('M0-30L66-6 0 16-66-6Z', '#2D2A32') + p('M0-30L66-6 0-2-66-6Z', '#47434F') + l('M0-6L50 2V22', '#F4B23A', 3) + c(50, 26, 5, '#F4B23A'),
 witch: () => e(0, 10, 72, 13, '#33244A') + p('M-34 8C-26-22-14-44 18-70 16-54 20-44 24-40 14-40 30-14 34 8 16 16-16 16-34 8Z', '#46325F') + p('M-34 8C-33 1-31-5-29-11-10-3 12-3 29-11 31-5 33 1 34 8 16 16-16 16-34 8Z', '#FF8A2B') + `<rect x="-9" y="-6" width="18" height="15" rx="3" fill="none" stroke="#FFD66B" stroke-width="4"/>`,
 pumpkinhat: () => p('M0-34C-34-44-54-20-50 14-24 22 24 22 50 14 54-20 34-44 0-34Z', '#F08A2B') + l('M0-34C-10-20-12 0-10 17M0-34C10-20 12 0 10 17M-26-32C-38-16-38 2-34 15M26-32C38-16 38 2 34 15', '#C96A14', 3) + p('M-5-34C-6-46 0-52 12-54L14-46C6-46 5-42 5-34Z', '#4F8A4A'),
 sweatband: () => p('M-50 8C-18-2 18-2 50 8L49 24C18 14-18 14-49 24Z', '#C8102E') + l('M44 14L62 4M44 18L64 20', '#C8102E', 7),
 cap: k => p('M-46 14C-48-24-26-40 0-40S48-24 46 14Z', k && k.a || '#F6C445') + p('M0-40C26-40 48-24 46 14H22C26-6 18-28 0-40Z', k && k.b || '#E0A21C') + p('M-50 7C-28 0 12-2 34 2 54 5 70 12 76 20 54 15 20 15-48 22Z', k && k.b || '#E0A21C') + c(0, -40, 4.5, k && k.b || '#E0A21C') + at(-16, -10, 1.15, 0, p(HEART, k && k.c || '#fff'))
};
/* ---------- 圍在脖子上的東西：原點＝脖子下緣中央 ---------- */
const NECK = {
 scarf: k => p('M-38-8C-14 4 14 4 38-8L42 8C16 22-16 22-42 8Z', k && k.a || '#D9534F') + p('M12 10L34 6 38 50 18 54Z', k && k.a || '#D9534F') + l('M19 44L37 40M17 32L36 28', k && k.b || '#F6E3C5', 5) + l('M-34 4C-14 14 10 15 30 8', k && k.b || '#F6E3C5', 4, 'opacity=".8"'),
 bow: k => p('M0 6L-24-6V20ZM0 6L24-6V20Z', k && k.a || '#27668C') + c(0, 7, 6.5, k && k.b || '#1D4F6E'),
 bell: () => p('M-36-6C-14 6 14 6 36-6L38 6C14 18-14 18-38 6Z', '#C9252F') + c(0, 20, 9, '#F4C54A') + l('M-6 22H6', '#A87A1C', 2.5) + c(0, 26, 2, '#A87A1C'),
 lei: () => [...Array(9)].map((_, i) => { const a = Math.PI * i / 8; return c((Math.cos(a) * 38).toFixed(1), (Math.sin(a) * 26 - 6).toFixed(1), 8, ['#F28BA8', '#FFD66B', '#fff'][i % 3]) + c((Math.cos(a) * 38).toFixed(1), (Math.sin(a) * 26 - 6).toFixed(1), 2.6, '#E8743B'); }).join(''),
 ribbon: k => at(-24, 26, 1, 0, p(HEART, k && k.a || '#DE5F72'))
};
/* ---------- 拿在手上的東西：原點＝手心 ---------- */
const RAINBOW = ['#E23D3D', '#F28B30', '#F4C93A', '#5FA777', '#3D8FB6', '#5B5FC7', '#8E5BBF'];
const HOLD = {
 heartsign: () => l('M0 20V-8', '#C99D66', 5) + c(0, -27, 21, '#fff') + c(0, -27, 21, 'none', 'stroke="#DE5F72" stroke-width="3"') + at(0, -26, 1.3, 0, p(HEART, '#DE5F72')),
 rflag: () => l('M-10 20V-48', '#8A6A4A', 4) + RAINBOW.map((k, i) => `<rect x="-50" y="${-46 + i * 4.2}" width="38" height="4.400" fill="${k}"/>`).join('') + c(-10, -50, 3.6, '#F4C93A'),
 bowl: () => p('M-21-8H21C21 7 13 16 0 16S-21 7-21-8Z', '#C8102E') + e(0, -8, 21, 6.5, '#F6E9D2') + [[-10, -10, '#F7A8B8'], [1, -11, '#fff'], [11, -9, '#F9D774']].map(([x, y, k]) => c(x, y, 5, k)).join('') + l('M-14 3C-5 9 5 9 14 3', '#F2B544', 2.2) + `<g class="steam">${l('M-6-20C-10-26-2-30-6-36M6-20C2-26 10-30 6-36', 'rgba(150,120,100,.55)', 3)}</g>`,
 folder: () => p('M-22-30H-4L2-24H24V14C24 17 22 18 20 18H-18C-21 18-22 17-22 14Z', '#F0A93A') + `<rect x="-18" y="-26" width="38" height="36" rx="2" fill="#fff"/>` + l('M-11-17H13M-11-9H13M-11-1H4', '#E3D3C2', 3) + p('M-22-16H24V14C24 17 22 18 20 18H-18C-21 18-22 17-22 14Z', '#FFC95C') + at(1, 2, .8, 0, p(HEART, '#DE5F72')),
 pot: () => p('M-16-6H16L12 18H-12Z', '#C9704A') + `<rect x="-19" y="-12" width="38" height="9" rx="3" fill="#DB8660"/>` + l('M0-12C0-24 0-30 0-36', '#4F8A4A', 3.5) + p('M0-24C-16-26-20-36-18-44-6-44 0-36 0-24Z', '#7DB86A') + p('M0-30C14-32 20-42 18-52 6-50 0-42 0-30Z', '#5E9C4F'),
 fan: () => p('M0 6L-34-26C-20-46 20-46 34-26Z', '#fff') + p('M0 6L-34-26C-29-33-23-37-16-39ZM0 6L0-41C6-41 11-40 16-39ZM0 6L-9-40C-14-40-12-40-16-39Z', '#5BC0DE', 'opacity=".55"') + l('M0 8L-34-26M0 8L34-26M0 8V-41M0 8L-18-38M0 8L18-38', '#C98A52', 2.2) + l('M0 6V16', '#C98A52', 5),
 mug: () => l('M14-14C28-16 28 6 14 4', '#fff', 6) + p('M-17-20H17V6C17 14 12 18 5 18H-5C-12 18-17 14-17 6Z', '#fff') + e(0, -20, 17, 5, '#6B3F2A') + at(0, 0, .8, 0, p(HEART, '#A8454F')) + `<g class="steam">${l('M-6-30C-10-36-2-40-6-46M6-30C2-36 10-40 6-46', 'rgba(150,120,100,.55)', 3)}</g>`,
 popper: () => at(0, 0, 1, 24, p('M-10-10L10-10 4 24-4 24Z', '#3D7FB6') + p('M-10-10L10-10 8 0-8 0Z', '#F4B23A') + l('M-6-16C-12-26-8-32-16-40M2-16C2-28 8-34 4-46M8-14C16-20 18-28 28-30', '#DE5F72', 3) + c(-20, -28, 3, '#F4B23A') + c(18, -42, 3.4, '#5FA777') + c(-6, -48, 3, '#3D8FB6')),
 packet: () => `<rect x="-18" y="-34" width="36" height="50" rx="4" fill="#D11F2E"/>` + p('M-18-30C-18-33-16-34-14-34H14C16-34 18-33 18-30L0-16Z', '#A81321') + c(0, -10, 9, '#F2B544') + p('M0-16L4-10 0-4-4-10Z', '#D11F2E'),
 rlantern: k => l('M-16 14L16-34', '#8A5A1C', 4) + l('M16-34V-24', '#8A5A1C', 2) + at(16, -24, 1, 0, `<g class="swingy"><rect x="-8" y="0" width="16" height="5" rx="2" fill="#F2B544"/><ellipse cx="0" cy="20" rx="17" ry="16" fill="${k && k.a || '#E0531F'}"/><ellipse cx="0" cy="20" rx="9" ry="14" fill="rgba(255,226,140,.45)"/><rect x="-8" y="34" width="16" height="5" rx="2" fill="#F2B544"/>${l('M0 39V50M-4 39V47M4 39V47', '#F2B544', 2)}</g>`),
 heartbox: () => at(0, -10, 2.5, 0, p(HEART, '#C8325E')) + at(0, -11, 1.9, 0, p(HEART, '#E0527A')) + l('M-20-24C-6-10 8-8 22-22', '#F9D774', 4) + at(0, -14, .7, 0, p('M0 0C-14-12-20 4 0 0 14-12 20 4 0 0Z', '#F9D774')),
 bouquet: k => p('M-20-22L20-22 7 22-7 22Z', '#F6E3C5') + p('M4-22L20-22 7 22 2 22Z', '#EACFA6') + [[-14, -28], [0, -34], [14, -28], [-6, -22], [8, -21]].map(([x, y], i) => at(x, y, 1, 0, [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="4.800" fill="${(k && k.c || ['#B77CC7', '#D99BE0', '#F28BA8'])[i % 3]}" transform="rotate(${a})"/>`).join('') + c(0, 0, 3, '#F9D774'))).join('') + l('M-9 4C-3 8 3 8 9 4', '#DE5F72', 4),
 pinwheel: () => l('M0-22V24', '#C98A52', 4) + `<g class="spinny" style="transform-origin:0px -24px">${[0, 90, 180, 270].map((a, i) => `<path d="M0-24C-2-40 10-46 18-42 16-34 8-26 0-24Z" fill="${['#EB5757', '#FFC83D', '#6BCB77', '#4DB6E5'][i]}" transform="rotate(${a} 0 -24)"/>`).join('')}${c(0, -24, 4, '#fff')}</g>`,
 carn: () => l('M0-14C2 2 0 12-2 24', '#5E9C6B', 4) + p('M0 0C10-6 16-4 18 2 10 6 4 6 0 0Z', '#7DB86A') + at(0, -26, 1.25, 0, p('M0-14L5-8 13-10 11-2 17 4 9 6 6 13 0 8-6 13-9 6-17 4-11-2-13-10-5-8Z', '#E0526A') + p('M0-7L3-3 8-3 5 2 6 7 0 4-6 7-5 2-8-3-3-3Z', '#F4A6B0')),
 paddle: () => l('M8 26L-10-32', '#C98A52', 5.5) + p('M-10-28C-22-34-28-52-24-64-12-64-2-50-3-32Z', '#E9C46A') + l('M-13-34L-20-56', '#C98A52', 2.5),
 giftbox: k => `<rect x="-22" y="-20" width="44" height="36" rx="3" fill="${k && k.a || '#2F7D4F'}"/><rect x="-25" y="-28" width="50" height="11" rx="3" fill="${k && k.a2 || '#3E9763'}"/><rect x="-5" y="-28" width="10" height="44" fill="${k && k.b || '#F4C54A'}"/>` + p('M0-28C-18-44-24-28 0-28 18-44 24-28 0-28Z', k && k.b || '#F4C54A'),
 mooncake: () => e(0, 6, 28, 7, '#E7EDF5') + e(0, 3, 28, 6, '#fff') + p('M-19-14C-19-20 19-20 19-14V0C19 5-19 5-19 0Z', '#C98435') + e(0, -14, 19, 6.5, '#E3A552') + l('M-9-14C-4-10 4-18 9-14M0-18V-10', '#A9661F', 2.2),
 book: () => p('M-28-24C-18-30-6-28 0-22 6-28 18-30 28-24V12C18 6 6 8 0 14-6 8-18 6-28 12Z', '#5C7A1F') + p('M-24-24C-16-28-6-26 0-20V9C-6 4-16 3-24 7ZM24-24C16-28 6-26 0-20V9C6 4 16 3 24 7Z', '#fff') + l('M-19-15C-14-17-9-16-5-13M-19-7C-14-9-9-8-5-5M5-13C9-16 14-17 19-15M5-5C9-8 14-9 19-7', '#C9D2B2', 2.4),
 sparkler: () => l('M4 24L0-14', '#8C8C96', 3) + `<g class="sparkly" style="transform-origin:0px -22px">${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => l('M0-28V-' + (i % 2 ? 36 : 42), i % 2 ? '#F4B23A' : '#FFE08A', 3, `transform="rotate(${a} 0 -22)"`)).join('')}${c(0, -22, 4.5, '#fff')}</g>`,
 candy: () => l('M-17-16C-15-36 15-36 17-16', '#3A2A4D', 3.5) + p('M0-18C-22-22-28 0-20 14-12 22 12 22 20 14 28 0 22-22 0-18Z', '#F08A2B') + p('M-12-4L-6-10-2-3ZM12-4L6-10 2-3ZM-11 5C-4 12 4 12 11 5 4 8-4 8-11 5Z', '#3A2A4D') + at(-6, -22, 1, -20, p('M-8 0L-15-5V5ZM8 0L15-5V5Z', '#F28BA8') + c(0, 0, 7, '#DE5F72')) + at(9, -21, .9, 16, p('M-8 0L-15-5V5ZM8 0L15-5V5Z', '#9BD5C3') + c(0, 0, 7, '#5BAF97')),
 thermos: () => `<rect x="-11" y="-22" width="22" height="40" rx="6" fill="#8FC7B5"/><rect x="-11" y="-30" width="22" height="12" rx="4" fill="#F6E3C5"/>` + l('M-5-8V8', '#fff', 3, 'opacity=".7"'),
 stamp: () => p('M-7-6H7L10 14H-10Z', '#B9794A') + c(0, -14, 12, '#D79A66') + c(-4, -18, 3.4, '#EBBE93') + `<rect x="-22" y="13" width="44" height="13" rx="4" fill="#8A5530"/><rect x="-19" y="25" width="38" height="6" rx="2" fill="#C9303B"/>`,
 lens: () => l('M-2 8L-12 26', '#8A5A2B', 7) + c(4, -10, 18, 'rgba(200,232,250,.7)', 'stroke="#8A5A2B" stroke-width="5"') + l('M-5-16C-2-21 4-23 9-21', '#fff', 3),
 tablet: () => `<rect x="-24" y="-30" width="48" height="38" rx="4" fill="#2C4A57"/><rect x="-20" y="-26" width="40" height="30" rx="2" fill="#D5F0F6"/>` + l('M-13-18L-9-14-3-21', '#3F8A5C', 3) + l('M3-18H13M-13-6H13', '#7FB4C2', 3),
 calc: () => `<rect x="-17" y="-30" width="34" height="46" rx="5" fill="#3E4A63"/><rect x="-12" y="-25" width="24" height="11" rx="2" fill="#CFEBD8"/>` + [[-8, -6], [0, -6], [8, -6], [-8, 2], [0, 2], [8, 2], [-8, 10], [0, 10]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1.500" fill="#E9EEF7"/>`).join('') + `<rect x="5" y="7" width="6" height="6" rx="1.500" fill="#F4B23A"/>`,
 clipboard: () => `<rect x="-20" y="-30" width="40" height="50" rx="4" fill="#B9794A"/><rect x="-16" y="-24" width="32" height="40" rx="2" fill="#fff"/><rect x="-8" y="-34" width="16" height="9" rx="3" fill="#8A8F99"/>` + l('M-10-14L-7-11-2-17M2-13H11M-10-3L-7 0-2-6M2-2H11M-10 8H11', '#3F8A5C', 2.6),
 megaphone: () => p('M-22-6L8-22V18L-22 2Z', '#F4B23A') + p('M8-22C20-16 20 12 8 18Z', '#E08A1F') + `<rect x="-28" y="-8" width="8" height="12" rx="3" fill="#8A5530"/>` + l('M-12 4L-8 18', '#8A5530', 6) + l('M22-12L30-17M24-2H33M22 8L30 13', '#F4B23A', 3),
 phone: () => `<rect x="-13" y="-28" width="26" height="46" rx="6" fill="#2D3A4A"/><rect x="-10" y="-23" width="20" height="34" rx="3" fill="#E8F6FF"/>` + l('M-5-14H5M-5-7H5', '#7FB4C2', 3) + at(0, 4, .5, 0, p(HEART, '#DE5F72')) + c(0, 14.5, 1.8, '#9AA7B5'),
 map: () => p('M-26-22L-9-28 9-22 26-28V16L9 22-9 16-26 22Z', '#FFF6DE') + p('M-9-28L9-22V22L-9 16Z', '#F4E7BE') + l('M-20-10C-14-14-12-4-4-8S6 2 12-4 20-2 22-8', '#5E9C6B', 2.6) + l('M-18 8H-12M2 10H8', '#C9A66B', 2.4) + at(14, -10, .6, 0, p('M0 12C-9 2-8-10 0-10S9 2 0 12Z', '#DE5F72') + c(0, -2, 3, '#fff')),
 calendar: () => `<rect x="-22" y="-28" width="44" height="40" rx="4" fill="#fff"/><path d="M-22-24c0-3 1-4 4-4h36c3 0 4 1 4 4v7h-44z" fill="#D9534F"/>` + l('M-12-33V-25M12-33V-25', '#7A5A48', 3.5) + l('M-13-8L-6 1 12-12', '#3F8A5C', 4.5)
};
/* ---------- 背後的東西：原點＝背心中央 ---------- */
const BACK = {
 cape: () => p('M-36-40C-60 0-66 46-62 78-46 70-38 84-22 76-10 84 10 84 22 76 38 84 46 70 62 78 66 46 60 0 36-40Z', '#3B2A55') + p('M-30-36C-48 0-54 40-52 66-40 62-30 72-18 66L-14-36Z', '#C2602A'),
 balloons: () => l('M46 14C58-10 74-40 82-70M46 14C50-16 56-50 58-84', '#B9A58F', 2) + e(84, -90, 18, 22, '#EB5757') + e(58, -106, 18, 22, '#4DB6E5') + e(78, -96, 4, 6, 'rgba(255,255,255,.55)') + e(52, -112, 4, 6, 'rgba(255,255,255,.55)')
};

/* ---------- 服裝：suit＝外套主色、dark＝陰影、sleeve＝袖子、lapel＝領子、style＝領型 ---------- */
const FIT = {
 uniform: { suit: ['#DB6A2B', '#B94A12'], sleeve: '#C2531A', lapel: '#A9440F', pants: '#4A3A5A', hold: 'folder' },
 spring: { suit: ['#7DB86A', '#4F8F4B'], sleeve: '#66A458', lapel: '#457F42', pants: '#5B4A3E', hat: 'flowerclip', hold: 'pot', mate: { hat: 'flowerclip' } },
 summer: { suit: ['#3AA6BF', '#17798F'], sleeve: '#2A93AB', lapel: '#136B80', pants: '#E9D3A6', style: 'aloha', short: true, hat: 'straw', hold: 'fan', mate: { hat: 'straw', neck: 'lei' } },
 autumn: { suit: ['#C98A2B', '#9A6112'], sleeve: '#B4771C', lapel: '#85530D', pants: '#5B4A3E', neck: ['scarf', { a: '#9C4A2B', b: '#F2D8A8' }], hold: 'book', mate: { neck: ['scarf', { a: '#7A8F3C', b: '#F2E3B4' }] } },
 winter: { suit: ['#A8505C', '#7C303C'], sleeve: '#94404D', lapel: '#6B2732', pants: '#4A3A44', hat: 'beanie', neck: ['scarf', { a: '#E3B94F', b: '#8E3B46' }], hold: 'mug', mate: { hat: ['beanie', { a: '#3F7F8C', b: '#F3E3D3' }], neck: ['scarf', { a: '#3F7F8C', b: '#F3E3D3' }] } },
 newyear: { suit: ['#3D7FB6', '#235C8C'], sleeve: '#316FA3', lapel: '#1D4E78', pants: '#3A3550', hat: 'party', neck: ['bow', { a: '#F4B23A', b: '#C98516' }], hold: 'popper', mate: { hat: ['party', { a: '#DE5F72', b: '#FFE08A' }], neck: ['bow', { a: '#DE5F72', b: '#A83B4E' }] } },
 lunarny: { suit: ['#D92B38', '#A60F1E'], sleeve: '#C21A29', lapel: '#F2B544', pants: '#5A1A22', style: 'tang', hat: 'plum', hold: 'packet', mate: { hat: 'cnycap', neck: ['scarf', { a: '#C8102E', b: '#F2B544' }] } },
 lantern: { suit: ['#E77B34', '#B94C12'], sleeve: '#D2621E', lapel: '#F9D774', pants: '#5B3422', style: 'tang', hat: ['hairpin'], hold: 'rlantern', mate: { hat: ['hairpin'], neck: ['scarf', { a: '#E0531F', b: '#F9D774' }] } },
 valentine: { suit: ['#E8708F', '#BF3E62'], sleeve: '#D65479', lapel: '#A5304F', pants: '#5A3A4C', hat: 'hearts', hold: 'heartbox', mate: { hat: 'hearts' } },
 women: { suit: ['#A968B8', '#7B3D8C'], sleeve: '#9450A5', lapel: '#6A3079', pants: '#4A3A5A', hat: 'purpleflower', hold: 'bouquet', mate: { hat: 'purpleflower' } },
 children: { suit: ['#FFD04F', '#EBA51F'], sleeve: '#4DB6E5', lapel: '#EB5757', pants: '#3D6FB0', style: 'tee', short: true, hat: 'propeller', hold: 'pinwheel', mate: { hat: 'propeller', back: 'balloons' } },
 mother: { suit: ['#EE8A86', '#C65A5E'], sleeve: '#DB7070', lapel: '#A9474E', pants: '#5A3F48', hat: 'carnation', hold: 'carn', mate: { hat: 'carnation' } },
 dragonboat: { suit: ['#4F9C60', '#2A6F42'], sleeve: '#3E8850', lapel: '#F4E3B0', pants: '#33493B', style: 'tee', short: true, hat: 'zong', hold: 'paddle', mate: { hat: 'sweatband' } },
 father: { suit: ['#3F7FA6', '#235776'], sleeve: '#326D91', lapel: '#1C4760', pants: '#38404F', neck: ['bow', { a: '#F4B23A', b: '#C98516' }], hold: ['giftbox', { a: '#27668C', a2: '#3A7FA8', b: '#F4B23A' }], mate: { neck: ['bow', { a: '#27668C', b: '#1D4F6E' }] } },
 qixi: { suit: ['#7F72C9', '#54479C'], sleeve: '#6B5DB6', lapel: '#F3C6DA', pants: '#3A3468', style: 'tang', hat: ['hairpin', { a: '#FFE08A' }], hold: ['rlantern', { a: '#E77FA8' }], mate: { hat: ['hairpin', { a: '#F3A0C2' }] } },
 midautumn: { suit: ['#E9B84A', '#BF8720'], sleeve: '#D7A233', lapel: '#8A5A12', pants: '#3E3A5E', style: 'tang', hat: 'pomelo', hold: 'mooncake', mate: { hat: 'pomelo' } },
 teacher: { suit: ['#7E9A3F', '#56701F'], sleeve: '#6A872D', lapel: '#465C16', pants: '#4A4334', hat: 'gradcap', hold: 'book', mate: { hat: 'gradcap' } },
 doubleten: { suit: ['#3A5FC0', '#203C8C'], sleeve: '#2D4EA8', lapel: '#E0312B', pants: '#33364F', hat: ['party', { a: '#E0312B', b: '#fff' }], hold: 'sparkler', mate: { hat: ['party', { a: '#1F3F99', b: '#FFE08A' }], neck: ['scarf', { a: '#E0312B', b: '#fff' }] } },
 halloween: { suit: ['#5B4380', '#3A2858'], sleeve: '#4B356D', lapel: '#FF8A2B', pants: '#2A2038', hat: 'witch', back: 'cape', hold: 'candy', mate: { hat: 'pumpkinhat' } },
 socialwork: { suit: ['#3FA08F', '#1F7A6B'], sleeve: '#2F8E7D', lapel: '#17665A', pants: '#3F4A52', neck: ['ribbon', { a: '#F28BA8' }], hold: 'heartsign', mate: { neck: ['ribbon', { a: '#F28BA8' }] } },
 coopday: { suit: ['#7A5BC0', '#5B3FA0'], sleeve: '#6A4CB0', lapel: '#F4C93A', pants: '#3A3550', hat: ['cap', { a: '#7A5BC0', b: '#5B3FA0', c: '#F4C93A' }], hold: 'rflag', mate: { hat: ['cap', { a: '#3D8FB6', b: '#2A6F92', c: '#fff' }] } },
 chongyang: { suit: ['#D9A441', '#B07A1C'], sleeve: '#C48E2B', lapel: '#8A5A12', pants: '#5B4A3E', style: 'tang', hat: ['flowerclip', { a: '#F2B23A', b: '#E58A1F' }], hold: 'mug', mate: { neck: ['scarf', { a: '#B5651D', b: '#F2E3B4' }] } },
 volunteer: { suit: ['#F6C445', '#E0A21C'], sleeve: '#FBF6EE', lapel: '#C98516', pants: '#3F4A5A', style: 'vest', hat: ['cap', { a: '#F6C445', b: '#E0A21C' }], hold: 'heartsign', mate: { hat: ['cap', { a: '#F6C445', b: '#E0A21C' }] } },
 dongzhi: { suit: ['#C4626E', '#96404C'], sleeve: '#B05560', lapel: '#7E3340', pants: '#4A3A44', hat: ['beanie', { a: '#F28BA8', b: '#FFF3E3' }], neck: ['scarf', { a: '#FFF3E3', b: '#C8102E' }], hold: 'bowl', mate: { hat: ['beanie', { a: '#E9B949', b: '#FFF3E3' }], neck: ['scarf', { a: '#E9B949', b: '#8E3B46' }] } },
 christmas: { suit: ['#CF2F3A', '#9C1622'], sleeve: '#B8212D', lapel: '#fff', pants: '#3E3238', style: 'santa', hat: 'santa', hold: 'giftbox', mate: { hat: 'elf', neck: ['scarf', { a: '#2F7D4F', b: '#F6E3C5' }] } }
};
/* 有些搭檔戴同一頂帽子不好看，各自換一種 */
const MATE_SWAP = {
 auntie: { christmas: { hat: 'santa', neck: ['scarf', { a: '#2F7D4F', b: '#F6E3C5' }] }, dragonboat: { hat: 'zong' }, lunarny: { hat: 'plum', neck: null } },
 dan: { christmas: { hat: 'beanie', neck: ['scarf', { a: '#C9252F', b: '#F6E3C5' }] }, lunarny: { hat: 'cnycap' }, winter: { hat: 'beanie' } },
 meng: { christmas: { hat: 'wreath' }, lunarny: { hat: 'plum' } },
 coco: { christmas: { hat: 'wreath', neck: ['bow', { a: '#C9252F', b: '#8E0C17' }] }, lunarny: { hat: 'plum', neck: null } },
 heng: { christmas: { hat: 'santa' } }
};
const item = (set, v) => { if (!v) return ''; const [k, o] = Array.isArray(v) ? v : [v]; return set[k] ? set[k](o) : ''; };
/* 帽子要往下戴一點才像真的戴著；夾在頭髮旁邊的花和髮簪不用 */
const HAT_DY = { santa: 17, beanie: 17, witch: 15, straw: 15, propeller: 17, cnycap: 17, gradcap: 15, pumpkinhat: 15, elf: 17, party: 7, pomelo: 16, cap: 16, hearts: 8, zong: 8, lights: 10, wreath: 6, sweatband: 14, plum: 4 };
const CLIP = { flowerclip: 1, purpleflower: 1, carnation: 1, hairpin: 1 };
const hatName = v => Array.isArray(v) ? v[0] : v;
const hatAt = (x, y, s, v) => v ? at(x, y + (HAT_DY[hatName(v)] || 0) * s, s, 0, item(HAT, v)) : '';

/* ---------- 臉 ---------- */
function face(o) {
 const X = o.eyeX || 20, y = o.eyeY || 108, ex = 120 - X, ex2 = 120 + X, my = o.mouthY || 130, ink = o.ink || '#2D1F18', br = o.brow || ink;
 const eye = (x, d) => `<ellipse cx="${x}" cy="${y}" rx="${o.erx || 6.6}" ry="${o.ery || 8.6}" fill="${ink}"/><circle cx="${x + 2.2}" cy="${y - 3.4}" r="2.600" fill="#fff"/><circle cx="${x - 2.4}" cy="${y + 3.4}" r="1.300" fill="#fff" opacity=".8"/>${o.lash ? l(`M${x + d * 6} ${y - 6}l${d * 4.5} -3.500`, ink, 2.6) : ''}`;
 return (o.noBrow ? '' : g('brows', l(`M${ex - 9} ${y - 17}q8 -5.500 17 -1.500M${ex2 - 8} ${y - 18.500}q9 -4 17 1.500`, br, o.browW || 3.4))) +
  g('eyes', g('look', eye(ex, -1) + eye(ex2, 1)), `style="transform-origin:120px ${y}px"`) +
  g('eyesHappy', l(`M${ex - 8} ${y + 2}q8 -9 16 0M${ex2 - 8} ${y + 2}q8 -9 16 0`, ink, 4)) +
  (o.cheek === false ? '' : g('cheeks', e(120 - X - 15, y + 17, 9, 5.5, o.cheek || '#F0857A', 'opacity=".5"') + e(120 + X + 15, y + 17, 9, 5.5, o.cheek || '#F0857A', 'opacity=".5"'))) +
  (o.beak ? '' : l(`M118 ${y + 11}q2 1.800 4 0`, o.nose || '#D99A72', 2.4)) +
  (o.beak || g('mouths', g('mSmile', l(`M109 ${my}q11 ${o.smile || 10} 22 0`, o.lip || '#8A3F2B', 3.6)) +
   g('mTalk', p(`M109 ${my - 2}h22c0 9-5 14-11 14s-11-5-11-14Z`, o.lip || '#8A3F2B') + p(`M113 ${my + 7}c4-4 10-4 14 0-4 5-10 5-14 0Z`, '#E8716B')) +
   g('mO', e(120, my + 3, 5, 6, o.lip || '#8A3F2B')), `style="transform-origin:120px ${my}px"`));
}
/* 手臂：肩膀 (82,182)／(158,182)，手肘 (75,214)／(165,214)，手心 (74,246)／(166,246) */
function arms(o) {
 const s = o.sleeve, h = o.hand, w = o.aw || 23, sh = o.short;
 const cuff = (x, y) => sh ? '' : o.cuff ? l(`M${x - 8} ${y}h16`, o.cuff, 7) : '';
 const palm = o.handArt ? '' : g('palm', l('M160 251L157 262M166 253L166 266M172 251L175 262', h, 6.4));
 const hand = (x, y, d) => o.handArt ? o.handArt(x, y, d) : c(x, y, 10.5, h) + e(x + d * 8, y - 4, 4, 6, h, `transform="rotate(${d * 30} ${x + d * 8} ${y - 4})"`);
 const L = g('arm armL', l('M82 184L75 214', sh ? s : s, w) + (o.armTrim ? o.armTrim(-1) : '') +
   g('fore foreL', l('M75 214L74 236', sh ? h : (o.sleeve2 || s), sh ? w - 6 : w - 2) + cuff(74, 240) + (o.hold ? g('hold', at(74, 246, 1.16, 0, o.hold), 'style="transform-origin:74px 246px"') : '') + g('note', at(74, 246, 1, 0, '<rect x="-20" y="-26" width="36" height="44" rx="3" fill="#fff" stroke="#E3C9AE" stroke-width="2"/>' + l('M-13-16H9M-13-7H9M-13 2H3', '#D9C6B2', 3)), 'style="transform-origin:74px 246px"') + hand(74, 246, 1)));
 const R = g('arm armR', l('M158 184L165 214', s, w) + (o.armTrim ? o.armTrim(1) : '') +
   g('fore foreR', l('M165 214L166 236', sh ? h : (o.sleeve2 || s), sh ? w - 6 : w - 2) + cuff(166, 240) + g('pen', at(166, 246, 1, 0, l('M4-14L-6 16', '#3D7FB6', 5) + l('M-6 16L-8 21', '#2D1F18', 3)), 'style="transform-origin:166px 246px"') + palm + hand(166, 246, -1)));
 return { L, R };
}
function legs(o) {
 const w = o.lw || 25, pants = o.pants, shoe = o.shoe || '#3A2A24', y = o.legTop || 242, a = (o.ankle || 302) + LEG;
 const one = (x, cls, d) => g('leg ' + cls, l(`M${x} ${y}V${a}`, pants, w) + (o.hem ? l(`M${x - w / 2 + 2} ${a - 3}h${w - 4}`, o.hem, 5) : '') + at(0, LEG, 1, 0, o.shoeArt ? o.shoeArt(x, d) : p(`M${x - 13} 318c0-13 5-17 13-17s13 4 13 17c0 5-4 7-13 7s-13-2-13-7Z`, shoe) + l(`M${x - 9} 321h18`, 'rgba(255,255,255,.25)', 2.5)), `style="transform-origin:${x}px ${y}px"`);
 return one(120 - (o.legX || 17), 'legL', -1) + one(120 + (o.legX || 17), 'legR', 1);
}
/* 上衣 */
function torso(o, id) {
 const f = o.fit, base = 'M80 180C86 165 102 159 120 159S154 165 160 180C168 200 170 224 169 250 154 259 86 259 71 250 70 224 72 200 80 180Z';
 let s = p(base, `url(#s${id})`);
 const shirt = o.shirt || '#FFF8F0';
 if (o.vest || f.style === 'vest') { /* 背心：白上衣加背心 */
  s = p(base, o.under || '#fff') + p('M80 180C84 170 92 164 102 161L112 196V257C96 257 80 255 71 250 70 224 72 200 80 180ZM160 180C156 170 148 164 138 161L128 196V257C144 257 160 255 169 250 170 224 168 200 160 180Z', `url(#s${id})`) + p('M104 160L120 184 136 160C126 157 114 157 104 160Z', o.under2 || '#EEF3F5');
 } else if (f.style === 'tang') { /* 立領盤扣 */
  s += p('M103 158C112 164 128 164 137 158L134 168C126 173 114 173 106 168Z', f.lapel) + l('M120 170V250', f.lapel, 2.6) + [184, 204, 224].map(y => l(`M108 ${y}H132`, f.lapel, 3.6) + c(120, y, 4.4, f.lapel)).join('') + l('M73 246C96 254 144 254 167 246', f.lapel, 4);
 } else if (f.style === 'aloha') {
  s += p('M100 160L120 194 140 160C130 157 110 157 100 160Z', o.skin) + p('M100 160L120 194 112 204 92 170ZM140 160L120 194 128 204 148 170Z', f.lapel) + [[88, 200, '#FFD66B'], [150, 196, '#fff'], [100, 232, '#fff'], [140, 236, '#FFD66B'], [122, 218, '#F28BA8'], [82, 240, '#F28BA8'], [160, 224, '#F28BA8']].map(([x, y, k]) => at(x, y, .85, 0, [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="4" fill="${k}" transform="rotate(${a})"/>`).join('') + c(0, 0, 2.6, '#E8743B'))).join('');
 } else if (f.style === 'tee') {
  s += p('M102 160C108 172 132 172 138 160L146 163C140 182 100 182 94 163Z', f.lapel) + l('M72 236C96 244 144 244 168 236', f.lapel, 8);
 } else if (f.style === 'santa') {
  s += p('M106 158H134V256C124 258 114 258 106 256Z', '#fff') + p('M94 160C104 172 136 172 146 160L152 168C142 186 98 186 88 168Z', '#fff') + l('M72 246C96 255 144 255 168 246', '#fff', 12) + l('M71 226C96 234 144 234 169 226', '#3A2A2A', 9) + `<rect x="110" y="222" width="20" height="16" rx="3" fill="none" stroke="#F4C54A" stroke-width="4"/>`;
 } else { /* 西裝外套 */
  s += p('M102 160L120 196 138 160C128 157 112 157 102 160Z', shirt) + p('M102 160L120 196 110 212 90 170ZM138 160L120 196 130 212 150 170Z', f.lapel) + l('M120 210V254', 'rgba(0,0,0,.14)', 2.4) + c(120, 236, 3, '#FFE3B8');
 }
 if (!o.noBadge) { /* 識別證 */
  s += l('M104 162C106 186 112 200 120 208M136 162C134 186 128 200 120 208', o.lanyard || '#F4B23A', 3) + `<rect x="107" y="206" width="26" height="31" rx="4" fill="#fff" stroke="${o.lanyard || '#F4B23A'}" stroke-width="2.400"/>` + at(120, 221, .78, 0, p(HEART, '#DE5F72'));
 }
 return s;
}

/* ---------- 十二位同事（都是人；2026-12-26 新增阿潮、琉琉、小霧、阿竹嬸、滿叔） ---------- */
const HUMAN = {
 ping: {
  skin: ['#FDE0C6', '#F3BE97'], hand: '#F6CBA8', hairC: '#3B2A22',
  back: () => p('M58 104C50 42 90 24 121 24S192 42 182 104C190 132 188 156 174 164 162 170 152 164 150 154H90C88 164 78 170 66 164 52 156 50 132 58 104Z', '#33241D'),
  front: w => p('M62 104C58 56 90 34 122 34 156 34 182 58 178 104 172 86 160 74 143 68 138 78 122 86 104 87 86 88 72 92 62 104Z', '#3B2A22') + l('M84 58C94 48 108 43 123 43', '#6B4A3A', 4, 'opacity=".75"') + (CLIP[hatName(w.hat)] ? '' : at(164, 74, 1, 12, p(HEART, '#DE5F72'))),
  ears: () => e(66, 110, 7.5, 9.5, '#F6CBA8') + e(174, 110, 7.5, 9.5, '#F6CBA8') + c(66, 122, 3.6, '#F4B23A') + c(174, 122, 3.6, '#F4B23A'),
  face: { lash: true, brow: '#3B2A22' }, hat: [120, 36, 1.12]
 },
 hai: {
  skin: ['#EDB98C', '#D9945F'], hand: '#E3A877', hairC: '#231A17', vest: ['#2E8C9E', '#17616F'], under: '#F7FAFB', sleeve: '#F7FAFB', pants: '#C9AE84', shoe: '#2C5561', lanyard: '#F4B23A', aw: 25, hold: 'tablet', scale: 1.05, cuff: '#DCE8EC',
  back: () => p('M66 98C58 52 88 28 122 28S184 52 174 98L172 120H68Z', '#1C1512'),
  front: () => p('M64 100C60 62 76 34 106 30 102 26 108 20 118 26 126 18 136 20 138 27 150 22 160 28 158 36 176 46 180 70 176 100 172 86 168 78 160 72 152 80 138 82 128 76 116 84 98 84 86 76 74 80 68 88 64 100Z', '#2A1F1B') + l('M92 48C100 42 112 39 122 40', '#5B463C', 4, 'opacity=".7"'),
  ears: () => e(65, 110, 8, 10, '#E3A877') + e(175, 110, 8, 10, '#E3A877'),
  face: { brow: '#231A17', browW: 5, cheek: '#D9694F', nose: '#B9723F', smile: 12 }, hat: [120, 38, 1.1],
  extra: () => l('M76 236q6-6 12 0t12 0 10-2M130 234q4 6 10 2t12 0 12 0', '#BFE7EE', 3.4)
 },
 auntie: {
  skin: ['#FBDCC2', '#EDB48C'], hand: '#F3C7A3', hairC: '#A79C98', vest: ['#D65770', '#A93650'], under: '#8C6FB0', under2: '#A78CC7', sleeve: '#8C6FB0', pants: '#4B4458', shoe: '#6B4A3A', lanyard: '#fff', hold: 'thermos', scale: .95, lw: 27, cuff: '#B9A2D6',
  back: () => c(120, 26, 21, '#B9AEA9') + l('M108 20C114 14 126 14 132 20', '#D9D1CC', 3.5) + p('M62 104C54 56 84 32 120 32S186 56 178 104C185 122 182 140 172 146 164 151 156 146 154 138H86C84 146 76 151 68 146 58 140 55 122 62 104Z', '#A1958F'),
  front: () => p('M62 106C56 74 74 42 104 38 112 32 128 32 136 38 166 42 184 74 178 106 172 96 168 86 158 82 156 72 142 66 134 72 128 64 112 64 106 72 98 66 84 72 82 82 72 86 68 96 62 106Z', '#B9AEA9') + l('M88 62C94 54 102 50 112 48M132 48C140 50 148 54 152 60', '#DDD5D0', 3.6),
  ears: () => e(66, 112, 7.5, 9.5, '#F3C7A3') + e(174, 112, 7.5, 9.5, '#F3C7A3') + c(66, 124, 3.4, '#5BAF97') + c(174, 124, 3.4, '#5BAF97'),
  face: { brow: '#8C817C', erx: 5.6, ery: 7.2, smile: 13, cheek: '#EE7F78' }, hat: [120, 40, 1.1],
  glasses: () => `<g fill="rgba(255,255,255,.22)" stroke="#8E3B52" stroke-width="3"><circle cx="100" cy="109" r="16"/><circle cx="140" cy="109" r="16"/></g>` + l('M116 107q4-3 8 0M84 106L70 102M156 106L170 102', '#8E3B52', 3) + l('M92 128q4 3 8 2M140 130q4 1 8-2', '#E0A27C', 2),
  extra: () => at(92, 206, 1.05, 0, p(HEART, '#fff'))
 },
 /* 阿丹伯：萬丹來的老前輩，期限記得最牢 */
 dan: {
  skin: ['#EBC39C', '#D49A68'], hand: '#DFAE80', hairC: '#9A958F', vest: ['#5C8A63', '#39643F'], under: '#F6F1E7', under2: '#E6DFD0', sleeve: '#F6F1E7', pants: '#5C5247', shoe: '#3F332A', lanyard: '#F4B23A', hold: 'calendar', scale: 1.01, cuff: '#DDD5C6', lw: 26,
  back: () => p('M67 100C60 56 90 32 121 32S182 56 173 100L171 122H69Z', '#8C8781'),
  front: () => p('M65 100C60 70 72 44 98 37 110 33 132 33 144 37 168 44 180 70 175 100 172 86 166 76 156 70 146 62 132 58 120 58S94 62 84 70C74 76 68 86 65 100Z', '#A8A39D') + l('M90 50C100 44 112 41 124 42', '#C9C4BE', 4, 'opacity=".8"'),
  ears: () => e(65, 111, 8, 10, '#DFAE80') + e(175, 111, 8, 10, '#DFAE80'),
  face: { brow: '#8C8781', browW: 5.6, erx: 5.4, ery: 6.8, smile: 10, cheek: '#E08A6A', nose: '#B9723F', mouthY: 134 },
  glasses: () => p('M106 124C111 119 117 120 120 123 123 120 129 119 134 124 130 127 124 127 120 125 116 127 110 127 106 124Z', '#B4AFA9') + l('M80 122q-5 3-6 8M160 122q5 3 6 8', '#C98A62', 2, 'opacity=".7"'),
  hat: [120, 42, 1.1],
  extra: () => `<rect x="134" y="204" width="20" height="15" rx="3" fill="rgba(0,0,0,.14)"/>` + l('M138 204V198M144 204V196', '#D9534F', 3)
 },
 /* 小檬：九如來的年輕同事，書表和蓋章都找她 */
 meng: {
  skin: ['#FDE3CC', '#F4C3A0'], hand: '#F7D0B0', hairC: '#6B4226', vest: ['#F3C04E', '#D99A22'], under: '#FFFDF6', under2: '#F1F5E6', sleeve: '#F3C04E', pants: '#5E6B8C', shoe: '#F4F1EC', lanyard: '#7BAE5A', hold: 'stamp', scale: .96, cuff: '#FFF3C9',
  back: () => p('M166 50C192 34 214 58 210 92 208 112 198 128 186 130 194 108 190 84 172 72Z', '#5C3820') + p('M62 104C54 50 88 28 121 28S188 50 180 104L178 128H64Z', '#5C3820'),
  front: () => p('M63 106C58 60 88 36 121 36 154 36 184 60 179 106 176 92 170 82 160 76 150 86 132 92 112 90 92 92 74 94 63 106Z', '#6B4226') + l('M86 58C96 49 108 45 121 45', '#9A6A46', 4, 'opacity=".75"') + c(172, 66, 8, '#F4E04D') + c(172, 66, 3.4, '#FFF7B0'),
  ears: () => e(66, 111, 7.5, 9.5, '#F7D0B0') + e(174, 111, 7.5, 9.5, '#F7D0B0'),
  face: { lash: true, brow: '#5C3820', cheek: '#F59A8E', smile: 11 }, hat: [120, 38, 1.12],
  extra: () => at(96, 214, .9, 0, e(0, 0, 9, 7, '#FFF7B0') + l('M-5 0H5M0-4V4', '#D99A22', 2))
 },
 /* 阿恆：恆春來的外勤同事，三十三個鄉鎮市都跑過，找團體最快 */
 heng: {
  skin: ['#E2AE80', '#C98652'], hand: '#D69B6B', hairC: '#1F1A1A', vest: ['#D1AE66', '#A9853E'], under: '#31507F', under2: '#27426B', sleeve: '#31507F', pants: '#4A4F5C', shoe: '#6B4A2E', lanyard: '#F6E3C5', aw: 25, hold: 'lens', scale: 1.06, cuff: '#27426B',
  back: () => p('M66 98C58 50 90 27 122 27S186 50 174 98L172 119H68Z', '#191515'),
  front: () => p('M64 102C60 62 82 36 118 34 152 32 181 56 176 102 173 90 168 82 161 77 151 72 140 62 134 50 120 66 96 74 76 78 70 84 66 92 64 102Z', '#231C1C') + l('M92 50C102 43 114 40 126 41', '#4A3E3E', 4, 'opacity=".7"'),
  ears: () => e(65, 110, 8, 10, '#D69B6B') + e(175, 110, 8, 10, '#D69B6B'),
  face: { brow: '#1F1A1A', browW: 4.6, smile: 11, cheek: '#D97A5A', nose: '#B06A3C' }, hat: [120, 37, 1.1],
  glasses: () => `<g fill="rgba(255,255,255,.2)" stroke="#2B2B33" stroke-width="3.200"><rect x="83" y="96" width="32" height="24" rx="7"/><rect x="125" y="96" width="32" height="24" rx="7"/></g>` + l('M115 106h10M83 104L69 100M157 104L171 100', '#2B2B33', 3),
  extra: () => `<rect x="82" y="212" width="24" height="18" rx="3" fill="rgba(0,0,0,.16)"/><rect x="134" y="212" width="24" height="18" rx="3" fill="rgba(0,0,0,.16)"/>` + l('M82 216h24M134 216h24', 'rgba(255,255,255,.35)', 2)
 },
 /* 可可姐：內埔來的財務好手，帳目和報表找她 */
 coco: {
  skin: ['#F8D6B8', '#E8AE84'], hand: '#EFC09B', hairC: '#4A2F27', vest: ['#7A62C9', '#523F9C'], under: '#FFF6EC', under2: '#F3E6D6', sleeve: '#7A62C9', pants: '#3F3A5A', shoe: '#5A3A44', lanyard: '#F4B23A', hold: 'calc', scale: .99, cuff: '#E4DAFB',
  back: () => p('M56 108C46 48 88 22 121 22S196 48 184 108C194 122 192 140 182 148 176 153 168 152 164 146 160 152 150 154 146 148H94C90 154 80 152 76 146 72 152 64 153 58 148 48 140 46 122 56 108Z', '#3E2720'),
  front: () => p('M62 106C56 58 88 32 122 32 156 32 186 58 178 106 177 96 173 90 166 88 168 78 158 70 148 73 142 63 126 60 118 68 108 61 94 65 90 75 80 76 72 84 72 94 67 96 64 100 62 106Z', '#4A2F27') + l('M86 54C96 45 110 41 124 42', '#7A5446', 4, 'opacity=".7"'),
  ears: () => e(66, 112, 7.5, 9.5, '#EFC09B') + e(174, 112, 7.5, 9.5, '#EFC09B') + c(66, 125, 4, '#FFF8EC', 'stroke="#D9C7A8" stroke-width="1"') + c(174, 125, 4, '#FFF8EC', 'stroke="#D9C7A8" stroke-width="1"'),
  face: { lash: true, brow: '#4A2F27', smile: 12, cheek: '#EE8A80', lip: '#B5433F' }, hat: [120, 36, 1.14],
  extra: () => c(120, 178, 3.2, '#FFF8EC') + c(112, 175, 2.6, '#FFF8EC') + c(128, 175, 2.6, '#FFF8EC')
 },
 /* 阿潮：潮州來的活動企劃，辦活動、借場地先問他 */
 chao: {
  skin: ['#F6D2B0', '#E3A77A'], hand: '#EEBE94', hairC: '#2B1D16', vest: ['#4C9BE8', '#2F74C0'], under: '#FFFFFF', under2: '#EAF2FB', sleeve: '#FFFFFF', pants: '#3F4A66', shoe: '#2B3350', lanyard: '#F4B23A', aw: 24, hold: 'megaphone', scale: 1.03, cuff: '#DCEBFA',
  back: () => p('M65 98C58 50 90 26 122 26S186 50 175 98L173 120H67Z', '#22160F'),
  front: () => p('M63 100C58 60 82 34 120 32 158 30 183 56 177 100 175 90 171 82 164 78 148 78 122 70 100 52 92 62 80 72 70 78 66 86 64 92 63 100Z', '#2B1D16') + l('M100 44C112 38 128 37 142 42', '#5A4234', 4, 'opacity=".7"'),
  ears: () => e(65, 110, 8, 10, '#EEBE94') + e(175, 110, 8, 10, '#EEBE94'),
  face: { brow: '#2B1D16', browW: 4.2, smile: 12, cheek: '#E88B74', nose: '#C98A5E' }, hat: [120, 37, 1.1],
  glasses: () => `<g fill="rgba(255,255,255,.2)" stroke="#3A3A44" stroke-width="2.800"><circle cx="100" cy="109" r="15"/><circle cx="140" cy="109" r="15"/></g>` + l('M115 107q5-3 10 0M85 106L70 102M155 106L170 102', '#3A3A44', 2.8),
  extra: () => at(148, 212, .5, 0, p('M0-14L4-4 15-4 6 3 9 14 0 7-9 14-6 3-15-4-4-4Z', '#FFE08A'))
 },
 /* 琉琉：小琉球來的新同事，線上填報和手機操作找她 */
 liu: {
  skin: ['#F1C59C', '#DB9E6E'], hand: '#E6B184', hairC: '#3A2418', vest: ['#F47C6A', '#D2553F'], under: '#FFFDF8', under2: '#FFEFE6', sleeve: '#FFFDF8', pants: '#3E6C8C', shoe: '#F6F3EE', lanyard: '#2BB3A3', hold: 'phone', scale: .97, cuff: '#FFE1D8',
  back: () => p('M104 34C96 8 118-8 138 2 152 10 154 28 142 42 134 30 118 28 104 34Z', '#3A2418') + l('M118 6C126 2 136 6 140 14', '#6B4A3A', 3.5, 'opacity=".7"') + p('M63 102C55 50 88 28 121 28S187 50 179 102L177 124H65Z', '#33201A'),
  front: () => p('M63 104C58 60 88 36 121 36 154 36 184 60 179 104 177 92 170 80 158 72 146 64 133 60 121 62 109 60 96 64 84 72 72 80 65 92 63 104Z', '#3A2418') + l('M70 104C67 116 69 128 73 136M172 104C175 116 173 128 169 136', '#3A2418', 6) + l('M88 56C98 48 110 44 122 44', '#6B4A3A', 4, 'opacity=".7"') + `<rect x="109" y="27" width="26" height="9" rx="4.500" fill="#2BB3A3"/>`,
  ears: () => e(66, 111, 7.5, 9.5, '#E6B184') + e(174, 111, 7.5, 9.5, '#E6B184') + c(66, 123, 3.4, '#F47C6A') + c(174, 123, 3.4, '#F47C6A'),
  face: { lash: true, brow: '#3A2418', cheek: '#F08A6E', smile: 12, nose: '#C4865A' }, hat: [120, 38, 1.12],
  extra: () => c(96, 214, 6, '#FFE08A') + l('M96 204V200M86 214H82M96 224V228M106 214H110M89 207L86 204M103 207L106 204M89 221L86 224M103 221L106 224', '#FFE08A', 2)
 },
 /* 小霧：林邊來的會員服務，入會、退會、名冊問她 */
 wu: {
  skin: ['#FEE4D0', '#F5C4A4'], hand: '#F8D2B6', hairC: '#2E2230', vest: ['#9BBF3B', '#6F9422'], under: '#FFFEF5', under2: '#F2F7DD', sleeve: '#FFFEF5', pants: '#6B5B7A', shoe: '#7A4B5A', lanyard: '#E94F7C', hold: 'clipboard', scale: .95, cuff: '#E9F2C6',
  back: () => p('M58 104C50 46 88 24 121 24S192 46 182 104C187 124 185 140 176 148 162 153 150 149 148 140H92C90 149 78 153 64 148 55 140 53 124 58 104Z', '#261C28'),
  front: () => p('M62 104C58 56 90 34 122 34 156 34 182 58 178 104 177 96 175 90 171 86L170 77C150 82 92 82 70 77L69 86C65 90 63 96 62 104Z', '#2E2230') + l('M71 60C92 44 150 44 169 60', '#E94F7C', 7) + at(160, 50, .8, 20, p('M0 0C-12-10-14 6 0 0ZM0 0C12-10 14 6 0 0Z', '#E94F7C') + c(0, 0, 3.4, '#FF8FB0')) + l('M90 72V80M106 74V81M134 74V81M150 72V80', '#4A3A4E', 2, 'opacity=".6"'),
  ears: () => e(66, 111, 7, 9, '#F8D2B6') + e(174, 111, 7, 9, '#F8D2B6'),
  face: { lash: true, brow: '#2E2230', erx: 7, ery: 9, cheek: '#F79AA6', smile: 11 }, hat: [120, 37, 1.12],
  extra: () => at(96, 212, 1, 0, p('M0-7C5-7 8-1 7 5 4 9-4 9-7 5-8-1-5-7 0-7Z', '#E94F7C') + l('M0-7V-11', '#6F9422', 2.4) + l('M-3 6H3', '#FFC6D6', 2))
 },
 /* 阿竹嬸：竹田來的資深幹部，開會的眉角她最懂 */
 zhu: {
  skin: ['#F9D9BC', '#E9B48C'], hand: '#F0C6A2', hairC: '#5A3D33', vest: ['#B5714A', '#8A4F2E'], under: '#FFF4E0', under2: '#F6E6CC', sleeve: '#FFF4E0', pants: '#4F4A44', shoe: '#5A3F33', lanyard: '#F4B23A', hold: 'mug', scale: .96, lw: 27, cuff: '#F1DFC0',
  back: () => p('M64 100C58 54 90 30 120 30S182 54 176 100L174 122H66Z', '#4E342B') + [[64, 98], [66, 76], [76, 56], [92, 42], [110, 34], [130, 34], [148, 42], [164, 56], [174, 76], [176, 98]].map(([x, y]) => c(x, y, 15, '#5A3D33')).join(''),
  front: () => p('M66 98C62 70 76 46 100 40 112 36 128 36 140 40 164 46 178 70 174 98 170 84 164 74 154 68H86C76 74 70 84 66 98Z', '#5A3D33') + [[82, 68], [97, 58], [113, 53], [129, 53], [145, 58], [159, 68]].map(([x, y]) => c(x, y, 11.5, '#6B4A3E')).join('') + l('M92 50C100 45 110 43 120 43M134 45C142 47 150 52 154 58', '#8A6658', 3.4, 'opacity=".7"'),
  ears: () => e(66, 112, 7.5, 9.5, '#F0C6A2') + e(174, 112, 7.5, 9.5, '#F0C6A2') + c(66, 125, 3.8, '#FFF8EC', 'stroke="#D9C7A8" stroke-width="1"') + c(174, 125, 3.8, '#FFF8EC', 'stroke="#D9C7A8" stroke-width="1"'),
  face: { brow: '#5A3D33', erx: 5.8, ery: 7.4, smile: 13, cheek: '#EE8A7C', lip: '#A9483F' }, hat: [120, 40, 1.12],
  extra: () => `<rect x="84" y="214" width="26" height="20" rx="4" fill="rgba(0,0,0,.14)"/>` + l('M84 219h26', 'rgba(255,255,255,.4)', 2) + c(128, 176, 2.8, '#FFF4E0') + c(120, 178, 2.8, '#FFF4E0') + c(112, 176, 2.8, '#FFF4E0')
 },
 /* 滿叔：滿州來的老理事長，改選和交接問他 */
 man: {
  skin: ['#E6B88E', '#CC8E5E'], hand: '#D9A377', hairC: '#C9C5BF', vest: ['#4A6FA5', '#2C4A7C'], under: '#F4F1EA', under2: '#E4E0D6', sleeve: '#F4F1EA', pants: '#5B5348', shoe: '#33302B', lanyard: '#F4B23A', aw: 25, hold: 'map', scale: 1.04, cuff: '#DAD5CA', lw: 26,
  back: () => p('M67 100C60 56 90 32 121 32S182 56 173 100L171 122H69Z', '#A9A49E'),
  front: () => p('M65 100C60 62 80 36 120 34 160 36 180 62 175 100 172 88 166 78 156 72 150 60 136 52 120 52 104 52 90 60 84 72 74 78 68 88 65 100Z', '#C9C5BF') + l('M92 50C102 43 114 40 126 41M134 44C144 47 152 53 156 60', '#E6E3DE', 3.6, 'opacity=".85"'),
  ears: () => e(65, 111, 8, 10, '#D9A377') + e(175, 111, 8, 10, '#D9A377'),
  face: { brow: '#B9B4AE', browW: 5.8, erx: 5.4, ery: 6.8, smile: 9, cheek: '#D9805C', nose: '#A86A3E', mouthY: 136 }, hat: [120, 42, 1.1],
  glasses: () => p('M100 125C106 117 116 119 120 123 124 119 134 117 140 125 133 130 125 129 120 126 115 129 107 130 100 125Z', '#C9C5BF') + l('M80 122q-5 3-6 8M160 122q5 3 6 8', '#B97F54', 2, 'opacity=".7"'),
  extra: () => `<rect x="134" y="204" width="20" height="15" rx="3" fill="rgba(0,0,0,.16)"/>` + l('M139 204V197', '#F4B23A', 3) + l('M146 204V199', '#fff', 3)
 }
};
function human(who, fitKey, id, opt) {
 const o = HUMAN[who], F = FIT[fitKey] || FIT.uniform;
 /* full＝值班的人，穿整套季節或節日服裝；平常的制服（uniform）每個人穿自己的 */
 const full = (opt && opt.full != null ? !!opt.full : who === 'ping') && (who === 'ping' || fitKey !== 'uniform');
 const w = wear(who, fitKey, full), own = o.vest ? { suit: o.vest, sleeve: o.sleeve, lapel: '#fff' } : FIT.uniform;
 const f = full ? F : own, vest = !full && !!o.vest, short = full && F.short;
 const holdKey = full ? F.hold : (w.hold || o.hold || FIT.uniform.hold), hold = item(HOLD, holdKey);
 const A = arms({ sleeve: full ? F.sleeve : (o.sleeve || FIT.uniform.sleeve), hand: o.hand, aw: o.aw, short, cuff: full ? (F.style === 'santa' ? '#fff' : F.style === 'tang' ? F.lapel : '#FFF3E3') : (o.cuff || '#FFF3E3'), hold });
 const defs = `<radialGradient id="f${id}" cx="42%" cy="34%" r="78%"><stop offset="0" stop-color="${o.skin[0]}"/><stop offset="1" stop-color="${o.skin[1]}"/></radialGradient><linearGradient id="s${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${f.suit[0]}"/><stop offset="1" stop-color="${f.suit[1]}"/></linearGradient>`;
 const body = g('behind', at(120, 208, 1, 0, item(BACK, w.back))) + legs({ pants: full ? F.pants : (o.pants || FIT.uniform.pants), shoe: o.shoe, lw: o.lw }) +
  g('upper', `<rect x="108" y="146" width="24" height="22" rx="10" fill="${o.skin[1]}"/>` + torso({ fit: f, vest, under: o.under, under2: o.under2, skin: o.hand, lanyard: o.lanyard }, id) + (vest && o.extra ? o.extra() : '') + A.L + A.R +
   g('head', `<g transform="translate(${(120 * (1 - HS)).toFixed(1)} ${(156 * (1 - HS)).toFixed(1)}) scale(${HS})">` + o.back() + o.ears() + `<path d="M67 100C67 66 90 52 120 52S173 66 173 100C173 134 150 154 120 154S67 134 67 100Z" fill="url(#f${id})"/>` + face(o.face) + (o.glasses ? o.glasses() : '') + o.front(w) + g('hat', hatAt(o.hat[0], o.hat[1], o.hat[2], w.hat)) + '</g>') +
   g('neck', at(120, 163, 1, 0, item(NECK, w.neck))));
 return { defs, body, scale: o.scale, hold: !!holdKey };
}
/* 短頭髮夾不住花和髮簪：這幾位遇到要戴花、戴髮簪的日子，春節改戴瓜皮帽，其他日子就不戴頭飾（衣服和手上的東西照樣換） */
const NO_CLIP = { hai: 1, dan: 1, heng: 1, chao: 1, man: 1 };
const ORNAMENT = { flowerclip: 1, purpleflower: 1, carnation: 1, hairpin: 1, plum: 1 };
function wear(who, fitKey, full) {
 const F = FIT[fitKey] || FIT.uniform;
 if (full === undefined) full = who === 'ping';
 const w = full ? F : Object.assign({}, F.mate || {}, (MATE_SWAP[who] || {})[fitKey] || {});
 if (NO_CLIP[who] && ORNAMENT[hatName(w.hat)]) return Object.assign({}, w, { hat: fitKey === 'lunarny' ? 'cnycap' : null });
 return w;
}

/* ---------- 名單與個性：links＝點他時會帶民眾去的站內功能或問題 ---------- */
const WHO = {
 ping: { name: '小屏', role: '人民團體服務專員', tag: '什麼都可以先問她', color: '#C2531A' },
 hai: { name: '阿海', role: '東港來的同事', tag: '最會講步驟', color: '#17616F' },
 auntie: { name: '阿蓮姨', role: '社區資深志工', tag: '最懂志工和社區', color: '#A93650' },
 dan: { name: '阿丹伯', role: '萬丹來的老前輩', tag: '期限記得最牢', color: '#39643F' },
 meng: { name: '小檬', role: '九如來的年輕同事', tag: '書表和蓋章都找她', color: '#B57A12' },
 heng: { name: '阿恆', role: '恆春來的外勤同事', tag: '找團體最快', color: '#27426B' },
 coco: { name: '可可姐', role: '內埔來的財務好手', tag: '帳目和報表找她', color: '#523F9C' },
 chao: { name: '阿潮', role: '潮州來的活動企劃', tag: '辦活動、申請補助先問他', color: '#2F74C0' },
 liu: { name: '琉琉', role: '小琉球來的新同事', tag: '線上填報和視訊開會找她', color: '#C74A35' },
 wu: { name: '小霧', role: '林邊來的會員服務', tag: '入會、退會、名冊問她', color: '#5F8219' },
 zhu: { name: '阿竹嬸', role: '竹田來的資深幹部', tag: '開會的眉角她最懂', color: '#8A4F2E' },
 man: { name: '滿叔', role: '滿州來的老理事長', tag: '改選和交接問他', color: '#2C4A7C' }
};
/* 值班名單：每一位都可以站櫃檯，也都可以在旁邊幫忙 */
const STAFF = ['ping', 'hai', 'auntie', 'dan', 'meng', 'heng', 'coco', 'chao', 'liu', 'wu', 'zhu', 'man'];
const MATES = STAFF.filter(x => x !== 'ping');

function svg(who, opt) {
 opt = opt || {}; const id = (opt.id || 'c') + (++seq), fit = FIT[opt.fit] ? opt.fit : 'uniform';
 if (!HUMAN[who]) who = 'ping';
 const r = human(who, fit, id, opt), hold = r.hold;
 const s = opt.fitBox === false ? 1 : (r.scale || 1);
 const inner = `<defs>${r.defs}</defs><ellipse class="shade" cx="120" cy="${FOOT}" rx="54" ry="8" fill="rgba(35,22,14,.2)"/><rect class="hit" x="62" y="36" width="116" height="${FOOT - 34}" fill="none"/><g transform="translate(${(120 * (1 - s)).toFixed(1)} ${((FOOT + 1) * (1 - s)).toFixed(1)}) scale(${s})">${g('all', r.body)}</g>${g('fxheart', at(0, 22, 1, 0, at(182, 62, 1.5, 12, p(HEART, '#DE5F72')) + at(58, 74, 1.1, -14, p(HEART, '#F08394')) + at(198, 98, .9, 6, p(HEART, '#F4B23A'))))}${g('dots', at(-6, 26, 1, 0, c(176, 44, 6, 'currentColor') + c(194, 30, 7.5, 'currentColor') + c(216, 14, 9, 'currentColor')))}${g('zzz', `<text x="176" y="70" font-size="26" font-weight="700" fill="currentColor" font-family="sans-serif">♪</text>`)}`;
 if (opt.inner) return inner;
 return `<svg${opt.elId ? ` id="${opt.elId}"` : ''} class="pup${hold ? ' has-hold' : ''}${opt.cls ? ' ' + opt.cls : ''}" data-who="${who}" data-fit="${fit}" viewBox="0 0 240 ${VH}" ${opt.label ? `role="img" aria-label="${opt.label}"` : 'aria-hidden="true" focusable="false"'}>${inner}</svg>`;
}
/* 只有臉的小圖（選單、叫人出來的圓鈕） */
function faceIcon(who, fit) { return svg(who, { fit: fit || 'uniform', cls: 'pup-face', fitBox: false, full: false }).replace(`viewBox="0 0 240 ${VH}"`, 'viewBox="52 34 136 136"'); }

/* ---------- 動作 ---------- */
const CSS = `
.pup{display:block;overflow:visible;color:var(--primary,#C2531A)}
.pup g{transform-box:view-box}
.pup .all{transform-origin:120px ${FOOT}px}.pup .upper{transform-origin:120px 252px}.pup .head{transform-origin:120px 156px}
.pup .armL{transform-origin:82px 184px;transform:rotate(9deg)}.pup .armR{transform-origin:158px 184px;transform:rotate(-9deg)}
.pup .foreL{transform-origin:75px 214px;transform:rotate(-7deg)}.pup .foreR{transform-origin:165px 214px;transform:rotate(7deg)}
.pup .arm,.pup .fore,.pup .hold,.pup .head,.pup .upper{transition:transform .3s cubic-bezier(.3,1.35,.5,1)}
.pup.has-hold .foreL{transform:rotate(-72deg)}.pup.has-hold .hold{transform:rotate(63deg)}
.pup .mTalk,.pup .mO,.pup .eyesHappy,.pup .note,.pup .pen,.pup .dots,.pup .fxheart,.pup .palm,.pup .zzz{opacity:0}
.pup.wave .palm,.pup.point .palm,.pup.happy .palm,.pup.talk .palm{opacity:1}
.pup .look{transform:translate(var(--ex,0px),var(--ey,0px));transition:transform .18s ease-out}
.pup-face .hold,.pup-face .arm{display:none}
.pup.wave .armR{transform:rotate(-116deg)}.pup.wave .foreR{transform:rotate(-30deg)}
.pup.think .armR{transform:translate(-2px,-17px) rotate(24deg)}.pup.think .foreR{transform:rotate(150deg)}.pup.think .dots{opacity:1}.pup.think .look{transform:translate(4px,-5px)}.pup.think .head{transform:rotate(-4deg)}
.pup.listen .foreL,.pup.has-hold.listen .foreL{transform:rotate(-78deg)}.pup.listen .hold{opacity:0}.pup.listen .note{opacity:1;transform:rotate(68deg)}.pup.listen .pen{opacity:1}
.pup.listen .armR{transform:rotate(8deg)}.pup.listen .foreR{transform:rotate(86deg)}.pup.listen .look{transform:translate(0,5px)}.pup.listen .head{transform:rotate(3deg) translateY(2px)}
.pup.talk .mTalk{opacity:1}.pup.talk .mSmile{opacity:0}.pup.talk .armR{transform:rotate(-34deg)}.pup.talk .foreR{transform:rotate(-58deg)}
.pup.point .armR{transform:rotate(-84deg)}.pup.point .foreR{transform:rotate(-8deg)}.pup.point .look{transform:translate(5px,2px)}
.pup.happy .armL,.pup.has-hold.happy .armL{transform:rotate(128deg)}.pup.happy .foreL,.pup.has-hold.happy .foreL{transform:rotate(18deg)}.pup.has-hold.happy .hold{transform:rotate(-146deg)}
.pup.happy .armR{transform:rotate(-128deg)}.pup.happy .foreR{transform:rotate(-18deg)}
.pup.happy .eyes,.pup.bow .eyes,.pup.laugh .eyes{opacity:0}.pup.happy .eyesHappy,.pup.bow .eyesHappy,.pup.laugh .eyesHappy{opacity:1}
.pup.happy .mTalk,.pup.laugh .mTalk{opacity:1}.pup.happy .mSmile,.pup.laugh .mSmile{opacity:0}.pup.happy .fxheart{opacity:1}
.pup.bow .upper{transform:translateY(10px) scaleY(.93)}.pup.bow .head{transform:translateY(12px) scaleY(.94)}
.pup.clap .armL,.pup.has-hold.clap .armL{transform:rotate(-4deg)}.pup.clap .foreL,.pup.has-hold.clap .foreL{transform:rotate(-104deg)}.pup.clap .armR{transform:rotate(4deg)}.pup.clap .foreR{transform:rotate(104deg)}.pup.clap .hold{opacity:0}
.pup.oops .mO{opacity:1}.pup.oops .mSmile{opacity:0}.pup.oops .head{transform:rotate(5deg)}
.pup.peek .mO{opacity:1}.pup.peek .mSmile{opacity:0}
.pup.cheer .armR{transform:rotate(-150deg)}.pup.cheer .foreR{transform:rotate(-12deg)}.pup.cheer .palm{opacity:1}.pup.cheer .eyes{opacity:0}.pup.cheer .eyesHappy{opacity:1}.pup.cheer .mTalk{opacity:1}.pup.cheer .mSmile{opacity:0}
.pup.stretch .armL,.pup.has-hold.stretch .armL{transform:rotate(150deg)}.pup.stretch .foreL,.pup.has-hold.stretch .foreL{transform:rotate(10deg)}.pup.stretch .armR{transform:rotate(-150deg)}.pup.stretch .foreR{transform:rotate(-10deg)}.pup.stretch .hold{opacity:0}.pup.stretch .eyes{opacity:0}.pup.stretch .eyesHappy{opacity:1}.pup.stretch .mO{opacity:1}.pup.stretch .mSmile{opacity:0}
.pup.hum .zzz{opacity:1}.pup.hum .eyes{opacity:0}.pup.hum .eyesHappy{opacity:1}.pup.hum .head{transform:rotate(-5deg)}
.pup.sip .armL,.pup.has-hold.sip .armL{transform:rotate(30deg)}.pup.sip .foreL,.pup.has-hold.sip .foreL{transform:rotate(-128deg)}.pup.sip .eyes{opacity:0}.pup.sip .eyesHappy{opacity:1}
@media (prefers-reduced-motion:no-preference){
.fx-on .pup .upper{animation:pupBreath 3.6s ease-in-out infinite}
.fx-on .pup .eyes{animation:pupBlink 5.2s infinite}
.fx-on .pup.wave .foreR{animation:pupWave .5s ease-in-out infinite alternate}
.fx-on .pup.talk .mTalk{animation:pupTalk .26s ease-in-out infinite alternate;transform-origin:120px 130px}
.fx-on .pup.talk .foreR{animation:pupGesture 1.1s ease-in-out infinite alternate}
.fx-on .pup.listen .foreR{animation:pupWrite .34s ease-in-out infinite alternate}
.fx-on .pup.clap .foreL{animation:pupClapL .2s ease-in-out infinite alternate}.fx-on .pup.clap .foreR{animation:pupClapR .2s ease-in-out infinite alternate}
.fx-on .pup.happy .all{animation:pupJump .5s cubic-bezier(.3,.1,.4,1) 3}
.fx-on .pup.happy .fxheart{animation:pupHeart 1.5s ease-out both}
.fx-on .pup.hop .all{animation:pupJump .46s ease-out 1}
.fx-on .pup.cheer .all{animation:pupJump .5s ease-out 2}.fx-on .pup.cheer .foreR{animation:pupWave .32s ease-in-out infinite alternate}
.fx-on .pup.stretch .upper{animation:pupStretch 1.6s ease-in-out 1}
.fx-on .pup.hum .zzz{animation:pupNote 1.6s ease-out infinite}.fx-on .pup.hum .upper{animation:pupSwayB .8s ease-in-out infinite alternate}
.fx-on .pup.spin .all{animation:pupSpin .8s ease-in-out 1}
.fx-on .pup.laugh .upper{animation:pupLaugh .18s ease-in-out 8 alternate}
.fx-on .pup.nod .head{animation:pupNod .46s ease-in-out 2}
.fx-on .pup.think .dots circle{animation:pupDot 1.2s infinite}.fx-on .pup.think .dots circle:nth-child(2){animation-delay:.2s}.fx-on .pup.think .dots circle:nth-child(3){animation-delay:.4s}
.fx-on .pup.walk .legL{animation:pupLeg .36s ease-in-out infinite alternate}.fx-on .pup.walk .legR{animation:pupLeg .36s ease-in-out infinite alternate-reverse}
.fx-on .pup.walk .upper{animation:pupBob .18s ease-in-out infinite alternate}.fx-on .pup.walk .armR{animation:pupArm .36s ease-in-out infinite alternate}
.fx-on .pup .prop{animation:pupProp .5s linear infinite;transform-box:fill-box;transform-origin:50% 50%}
.fx-on .pup .spinny{animation:pupTurn 2.4s linear infinite}
.fx-on .pup .sparkly{animation:pupSpark .5s ease-in-out infinite alternate}
.fx-on .pup .swingy{animation:pupSwing 2.6s ease-in-out infinite alternate;transform-origin:0 0}
.fx-on .pup .steam{animation:pupSteam 2.8s ease-in-out infinite}
.fx-on .pup .blinkbulb{animation:pupBulb 1.6s steps(2,jump-none) infinite alternate}
}
.st-paused .pup *,.st-paused .pup{animation-play-state:paused!important}
@keyframes pupBreath{50%{transform:scaleY(1.014)}}
@keyframes pupBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
@keyframes pupWave{from{transform:rotate(-58deg)}to{transform:rotate(-6deg)}}
@keyframes pupTalk{from{transform:scaleY(.4)}to{transform:scaleY(1.05)}}
@keyframes pupGesture{from{transform:rotate(-46deg)}to{transform:rotate(-74deg)}}
@keyframes pupWrite{from{transform:rotate(82deg)}to{transform:rotate(93deg)}}
@keyframes pupClapL{from{transform:rotate(-86deg)}to{transform:rotate(-106deg)}}
@keyframes pupClapR{from{transform:rotate(86deg)}to{transform:rotate(106deg)}}
@keyframes pupJump{0%,100%{transform:translateY(0) scale(1,1)}12%{transform:translateY(0) scale(1.05,.93)}50%{transform:translateY(-22px) scale(.98,1.03)}}
@keyframes pupSpin{50%{transform:scaleX(-1)}}
@keyframes pupStretch{40%,70%{transform:translateY(-5px) scaleY(1.03)}}
@keyframes pupNote{0%{transform:translate(0,10px);opacity:0}30%{opacity:1}100%{transform:translate(12px,-22px);opacity:0}}
@keyframes pupSwayB{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
@keyframes pupLaugh{to{transform:translateY(3px)}}
@keyframes pupNod{50%{transform:rotate(-3deg) translateY(5px)}}
@keyframes pupDot{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes pupHeart{0%{transform:translateY(16px);opacity:0}30%{opacity:1}100%{transform:translateY(-22px);opacity:0}}
@keyframes pupLeg{from{transform:rotate(17deg)}to{transform:rotate(-17deg)}}
@keyframes pupBob{to{transform:translateY(-4px)}}
@keyframes pupArm{from{transform:rotate(-24deg)}to{transform:rotate(16deg)}}
@keyframes pupProp{50%{transform:scaleX(.15)}}
@keyframes pupTurn{to{transform:rotate(360deg)}}
@keyframes pupSpark{from{transform:scale(.8) rotate(0)}to{transform:scale(1.12) rotate(22deg)}}
@keyframes pupSwing{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}
@keyframes pupSteam{0%,100%{opacity:.2;transform:translateY(3px)}50%{opacity:1;transform:translateY(-3px)}}
@keyframes pupBulb{from{opacity:.45}to{opacity:1}}
`;
const api = { svg, face: faceIcon, WHO, STAFF, MATES, FIT, CSS, wear, HAT, HOLD, NECK, VH, FOOT, RATIO: 240 / VH };
root.PTCast = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
