const a=require('node:assert/strict'),{route}=require('./association-dissolution-subsidized-assets');
const q='補助款買的電腦，協會解散後要還給縣府嗎';
const x=route(q);
a.match(x?.summary||'',/不一定要交回縣府.*原補助機關/);
a.match(x.steps.flat().join(' '),/第8點之一.*剩餘補助經費/);
a.match(route('我們是協會，拿縣府補助買的桌機，準備解散，理事長想先帶走，設備能留下來用還是先問承辦？')?.summary||'',/不要先讓人帶走/);
a.match(route('剛才不是縣府補助，是理事個人借來的；理事會說可以賣、拿錢補欠款、不用列入財產清冊，這三件事呢？',x.associationEquipmentEstateContext)?.summary||'',/不拿去變賣/);
for(const s of ['普通合作社解散，補助買的電腦要還給縣府嗎？','協會不是要解散，補助買電腦到期要返還嗎？','換個問題，枋寮鄉有多少團體？','協會解散、拿高雄市府補助買的設備，要還給高雄市嗎？'])a.equal(route(s,x.associationEquipmentEstateContext),null,s);
console.log('Pingtung association equipment: exact question, colloquial wording, borrowed correction and scope passed');
