const t=require('node:test'),a=require('node:assert/strict'),r=require('./cooperative-stock-exit').coopShareOffset;
const primary='普通合作社社員缺繳認購股金，我對合作社剛好有已到期貨款債權，我能自己用這筆貨款抵掉沒繳的股款嗎？';
t('shareholder may not offset receivables against subscribed unpaid shares',()=>{
 a.match(r(primary)?.summary??'',/^不能/);
 a.match(r('入了普通合作社的股還有一筆錢沒繳，社裡也正好欠我一筆送貨錢，我不用問社裡可不可以把兩份帳自己打平？')?.summary??'',/^不能/);
 a.match(r('不是用應得股息；是我這個社員對合作社自己的到期貨款。普通合作社還有我認購的股款未收，能直接主張用貨款扣抵嗎？')?.summary??'',/^不能/);
});
t('cooperative rather than shareholder can apply established dividends and surplus',()=>{
 const mixed=r('同間普通合作社兩件：一是我有8千股款未繳，對合作社有等額貨款能不能自己抵；二是合作社已確定我有4千應得股息及當年可領結餘，合作社本身能否用這些撥充我欠繳的股款？');
 a.match(mixed?.summary??'',/^不能.*撥充，可以/);
 const y=r('只改一項：不是我拿貨款抵，是普通合作社決定把依法已屬我可領的股息撥充我尚欠的股款，這也被第18條一律禁止嗎？');
 a.match(y?.summary??'',/^可以.*第19條/);
});
t('scope does not guess on share refund, capital reduction or credit cooperatives',()=>{
 for(const s of ['普通合作社每股面額多少？','信合社欠繳股款拿貨款抵銷','普通合作社解散後用股金抵銷貨款','普通合作社要減資，股款欠繳能否抵銷貨款？'])a.equal(r(s),null);
});
