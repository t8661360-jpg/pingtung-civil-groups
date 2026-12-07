const assert=require('assert');const {route}=require('./commercial-chamber-join.js');
for(const q of ['商業同業公會未加入商業會會有罰則嗎','商業同業公會一定要加入商業會會員嗎','商業公會沒加入商業會會怎樣','同業公會不加入商業會有處分嗎','商業同業公會可以不加入商業會嗎','商業公會要不要加入縣商業會'])assert(route(q),q);
for(const q of ['公司沒加入商業同業公會會被罰嗎','公司可以直接加入商業會嗎','商業同業公會加入商業會要派幾位代表','工業同業公會要加入工業會嗎','商業同業公會會費沒繳會怎樣','沒有公會的行號要加入商業會嗎','商業同業公會不得拒絕公司入會嗎'])assert(!route(q),q);
console.log('commercial-chamber-join OK');
