const assert=require('assert');const {route}=require('./commercial-chamber-join.js');
for(const q of ['公司沒加入商業同業公會會被罰嗎','行號不加入公會會怎樣','開公司沒入公會要罰多少','商號未加入商業公會有處分嗎','公司不參加同業公會會罰錢嗎'])assert(/1,500元/.test((route(q)||{}).summary||''),q);
for(const q of ['工廠公司沒加入工業公會會罰嗎','公司沒繳公會會費會被罰嗎','建築師公司沒加入公會會怎樣','公司要加入商業公會嗎','商業同業公會未加入商業會會有罰則嗎']){const a=route(q);assert(!a||a.category!=='商業團體｜公司、行號未加入公會',q)}
console.log('company penalty OK');
