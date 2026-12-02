const assert=require('node:assert/strict');
const {ordinaryCoopMemberRecords:answer}=require('./association-filing-two-checks');
const qs=['普通合作社員本人想看資產負債表和大會決議，不涉及退股或公開名冊，可以嗎？','更正，光是普通社員想查資產負債表，不談退股或照會名冊，也不問改章程。','更正，我是普通社員，不問上班薪資、不想貼名冊，只問資產負債表及社員大會決議。','我們一般合作社的社員自己想看去年財報，可以怎樣約查？','普通社員想看資產負債表，合作社不讓我看，怎麼辦？'];
for(const q of qs){const a=answer(q);assert.ok(a,q);assert.match(a.title,/不必是監事/);}
for(const q of ['協會會員想查去年決算和大會紀錄','信用合作社社員本人想看資產負債表','普通合作社監事想查帳及每一張原始發票','普通社員想看去年財報，還要申請退股','普通社員不是要查資產負債表，只想改章程'])assert.equal(answer(q),null,q);
for(const q of [
 '普通合作社社員想帶走去年資產負債表與社員大會通過的決議，可否用手機拍？',
 '普通社員想兩份資料：社員大會通過的決議跟資產負債表，不是要退股。可以用手機拍下來嗎？',
 '我是合作社社員，想看去年資產負債表、社員大會通過的決議、能不能拍照備存？不是要辦退社。'
]){
 const r=answer(q);
 assert.match(r.summary,/查閱不等於可直接拍照/);
 assert.match(r.summary,/決議可從該次大會紀錄查閱/);
 assert.doesNotMatch(r.summary,/^可以。/);
}
assert.match(answer('更正，只問普通社員能否看去年資產負債表、社員大會決議，不想退股也不問改章程。').title,/查閱/);
