'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-own-contact-priority');
test('自己的地址和電話紀錄是本人副本，不是協會會址',()=>{
 for(const q of ['我在一般協會裡，就想跟協會要一份我自己的地址跟電話紀錄，別人的不用。人家收件了，大概要幾天決定給不給？','我想跟這個一般協會要一份自己留在會裡的連絡電話跟家裡地址紀錄。其他人的不用，會方收件後最晚幾天要決定？']){
  const x=route(q);a.match(x?.summary??'',/你本人的聯絡資料副本。受理後 15 日內作成准駁/);
  a.match(x.summary,/最多再延 15 日，須書面通知原因/);
 }
});
test('僅更正仍用三十天，不把第三人名冊或會址改成私人副本',()=>{
 const x=route('一般協會裡我只要更正自己的舊電話，受理後多久？');
 a.match(x?.summary??'',/30 日內/);
 a.equal(route('一般協會改的是章程中載明的會址門牌，並非某會員的地址。要等多久？'),null);
 a.notEqual(route('普通協會要給我所有會員的地址電話紀錄副本，多久可以拿到？')?.category,'一般協會｜本人聯絡資料副本');
});
