const t=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-float-cash.js');
t('cash payment includes exactly ten thousand on ordinary expenses but not one dollar over',()=>{
  a.match(route('商業同業公會週轉金已依法設置，平常買東西剛好一萬塊能付現嗎？').summary,/10,000 元.*可以由週轉金付現/);
  a.match(route('商業同業公會週轉金已核，普通日常支出金額不是一萬零一元，更正是整整一萬元，能用現金嗎？').summary,/10,000 元.*可以由週轉金付現/);
  a.match(route('商業同業公會已合法設置週轉金，但這筆日常開支從剛好一萬元更正為一萬零一元，還可以付現嗎？該怎麼付？').summary,/10,001 元.*不能付現.*劃線抬頭支票/);
});
t('separates float size, disbursement and private accounts',()=>{
  const q='商業同業公會的日常開支一筆正好一萬元，付現行不行？理事會已通過，但準備交財務人員保管的週轉金總共是十萬零一元，可以嗎？不走週轉金的會費能不能放在會計個人戶？';
  const x=route(q);a.match(x.steps[0][1],/10,000 元本身符合.*總額超限/);a.match(x.steps[1][1],/100,001 元.*不可/);a.match(x.steps[2][1],/不可以.*個人/);
  a.match(route('屏東縣商業會的週轉金總額100,000元，可以請理事會通過嗎？').summary,/100,000 元.*未超過.*理事會/);
});
t('does not turn licensed public fundraising cash or social association cash into the commercial rule',()=>{
  a.equal(route('商業同業公會這筆公益勸募所得一萬可以放週轉金付現嗎？'),null);
  a.equal(route('一般協會日常開支一萬零一週轉金能付現嗎？'),null);
  a.match(route('商業同業公會的日常開支用週轉金付現有限額嗎？').summary,/含剛好 10,000 元/);
});
