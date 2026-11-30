(function(root){
'use strict';
const refs=[
 {title:'個人資料保護法第4、5、6、8、9、11、19、20條',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021'},
 {title:'個人資料保護法施行細則第7、8條：委託及監督',source:'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050022'}
];
const insurance={title:'志願服務法第16條：意外事故保險',source:'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=D0050131&flno=16'};
function route(q,prior){
 let t=String(q??'').normalize('NFKC').replace(/\s/g,'');
 if(!t||t.length>430)return null;
 const reset=/^(?:換題|換一題|換個問題|另問|新問題|跟上題無關)[,:，：]*/;
 if(reset.test(t)){prior=null;t=t.replace(reset,'');}
 t=t.replace(/(?:不是|並非|不問)(?:普通|一般)?(?:公所|衛生所|醫院|公家機關|政府機關)(?=$|[,，。;；]|而是)/g,'');
 if(/醫院|診所|學校|學籍|信用合作社|銀行|候選人|會員選舉|簽到簿|捐款人/.test(t)&&!/不是.{0,4}(?:醫院|診所)/.test(t))return null;
 const follow=!!prior&&/^(?:補充|更正|那|所以|如果|這批)/.test(t);
 const visit=/訪視|家訪|到宅|關懷(?:訪|據點|長者|個案)|送餐|共餐(?:名單|名冊)/.test(t);
 const facts=/名單|名冊|個資|資料|地址|住址|電話|姓名|獨居|照片|身分證/.test(t);
 const health=/病史|病歷|用藥|處方|診斷|醫療(?:紀錄|資料)|健檢|健康檢查|身心障礙資料/.test(t);
 const operations=/群組|群聊|公開|共享|轉傳|提供|傳給|同意|能不能留|可不可以留|可以留|留著|要看|保留|留存|保存|刪除|刪掉|撤.{0,4}權|停權|存取|誰能看|都看|存放|離隊|退休|載入|外包/.test(t);
 const org=/協會|社團|社會團體|長者|老人|志工|服務對象|個案/.test(t);
 if(!(visit&&(facts||health)&&org&&operations||follow&&operations&&(facts||health||/志工|外包|原本的群/.test(t))))return null;
 const handling=/已(?:經)?(?:把.{0,10})?(?:貼|轉傳|外流|分享到|丟到|放進|傳到)|剛才.{0,5}(?:貼|傳)|他們已經看|已下載|轉寄出去/.test(t)&&!/(?:還沒|未曾|沒有)(?:貼|傳|放|分享)/.test(t);
 const access=/群組|群聊|共享|志工|新人|外包|退休|離隊|權限|都看|存取/.test(t);
 const end=/離隊|退休|刪除|刪掉|可以留|留著|保留|留存|保存|終止|不做|不再|停止|結案|退出/.test(t);
 const outsourced=/外包|廠商|承攬|委外|代管|委託案件/.test(t)&&!/不是(?:外包)?廠商|不涉及委外/.test(t);
 const wantInsurance=/保險|投保|保單/.test(t);
 const needHealth=health||!!(follow&&prior.health);
 const steps=[];
 if(handling)steps.push(['先停止擴散，不要只撤貼文就當作結束','關閉共用連結、移除不應有的權限並停止轉傳，清查發生時間、看得到的人、檔案及是否被下載。把必要的事實及紀錄留在受管控的地方，不再複製整批個資。由團體主管或個資窗口儘速依現行規定及委辦契約評估通知、通報與補救。']);
 steps.push(['只收訪視需要的，先說明用途','姓名、聯絡方式、地址、獨居狀況或可識別的照片，都是可能識別人的資料。先逐欄確認是否為聯繫、派案、安全等實際必要，按規定告知蒐集目的、使用對象、期間及權利，並確認合法依據。能用案件代碼或去識別統計，就不用附身分或完整地址。']);
 if(needHealth)steps.push(['病史、病歷與用藥應另分級，不貼共用群','涉及病歷、醫療或健康檢查等第6條資料，原則不得任意蒐集、處理或利用，先核對是否有法定例外。採當事人書面同意仍須符合法定條件及必要範圍，不表示所有人可以取得或可另作宣傳。若只為一般關懷，先不要收整份病歷或用藥清單；有需要才讓有職務且受過訓練的人安全查閱必要資訊。']);
 if(access)steps.push(['按工作授權，而不是入群就能看到整批','現任有需要的人只能看自己必要的案件及欄位；未完成必要訓練、未分派的人不給原始資料，志工離隊、退休或角色變更就撤權並依規處理手上的副本。共用群如只用來排班可用代碼或不具識別性的訊息，原始資料另放在能控管權限、留存使用紀錄的地方。']);
 if(outsourced)steps.push(['外包不是一律可以取得資料','先確認廠商的委託目的與必要性；只給履約最低範圍，契約訂明用途、存取、資安與事故回報，定期監督。委託結束要依規返還及刪除其保存的資料，不能把廠商直接加入有整批原始資料的群組。']);
 if(wantInsurance)steps.push(['投保與訪視名單分開','若為志工意外事故保險，由志願服務運用單位按規定處理。和保險人核對真正必須的被保險人欄位，從受管控的正式管道送交；投保並非分享服務對象名冊或病史的通用理由。']);
 if(end)steps.push(['服務終止後先核留存依據，非全部永遠保存','特定目的消失或期限到時，依第11條刪除或停止處理、利用；仍有法定、業務必要留存或另有適法依據的部分，記明理由、期限、限制權限並定期檢視。不能用可能還有用途當理由讓舊群組永久存取，也不要在未結案或有爭議時隨意刪改依法須留的原件。']);
 const leaving=!wantInsurance&&!outsourced&&/離隊|退出|退休/.test(t)&&/留|保留|保存|還能.{0,8}看/.test(t);
 const title=handling?'訪視個資已分享：先停止擴散、清查範圍':leaving?'離隊志工不應繼續查閱或留用舊訪視資料':'訪視名冊與健康資料，不要整批貼共用群組';
 const summary=handling?'先停止群組裡的公開或共用、撤除不必要的權限，別再轉傳；不要把原始資料全刪。由團體的權責人員核對洩露範圍和依法該採取的通知與補救。':leaving?'離隊後不應繼續從群組讀取或留下完整名冊供私人使用。由運用單位撤權並依規處理舊副本，團體依法須留的原件另行管控。':'不要把完整訪視資料放進所有志工、外包商都看得到的群組。先用目的、必要欄位和工作角色分層，敏感資料另查法定依據；沒工作的角色不應有存取權。';
 return {direct:true,category:'社區服務｜訪視個資與存取',title,summary,steps,refs:wantInsurance?[...refs,insurance]:refs,questionState:{focus:'compound'},visitPrivacyContext:{health:needHealth}};
}
root.verifiedCommunityVisitPrivacy=route;
if(typeof module==='object'&&module.exports)module.exports={route};
})(typeof window==='object'?window:{});
