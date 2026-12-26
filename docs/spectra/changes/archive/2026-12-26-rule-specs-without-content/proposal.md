## Summary

主規格不存正式內容的抄本與一次性的匯入歷史：把規格裡照抄內容檔的數值表、編號清單拿掉，以正式內容為前提的情境改成自帶前提。內容怎麼規劃、數值怎麼推算的決定留在規格。接續 drop-content-listing-specs（已封存），不改任何行為。

## Motivation

- 使用者 2026-12-26 的決定：規格不存「所有怪物 Lv 1 的能力值」這類內容的抄本；但「能力值怎麼由地區、種族、定位推算出來」這類規劃的決定，雖然沒寫在程式裡、也不需要測試去驗，可以寫在規格。
- 讀正式內容的測試已全部移除（remove-official-content-tests），照抄內容的表格與清單沒有任何測試守著，內容一改規格就過期，而且不會有人發現。
- drop-content-listing-specs 封存後，另外 6 份規格的條文還有 8 處引用指向已不存在的規格。

## Proposed Solution

規格差異由腳本從現行主規格產生（18 份規格、39 條修改、4 條移除、1 條新增），只做下面四種動作：

1. **整條移除（4 條）**——整條都是一次性的轉換／匯入歷史，或照抄內容的編號清單：
   - bag-capacity「Earlier bag items become tickets」
   - battle-turn-flow「Existing skills carry a provisional role and cooldown」
   - character-stats「Content written for the seven stats is converted by value」（其中仍有效的三條規則——精鍊石可擲 HP 上限、擲骰順序、載入拒絕已移除的能力鍵——原文搬到同一份規格的新條文「Refine stones roll maximum HP and removed stat keys are refused」）
   - skill-effects「Original skills are imported as combinations」
2. **刪掉條文裡照抄內容的句子或表格**——職業成長表、職業傷害權重表與「只有 job-18 是 Both」、藥水的正式數值、已移除道具與配方的編號清單。規則本身（欄位要有什麼、載入器拒絕什麼）原文保留。
3. **刪掉只斷言內容抄本的情境**——例如「Official jobs load with the table's values」「Only the new skills have strikes」「The official missions grant no skill for now」（列的是已移除任務的編號）。每條規則刪完仍至少留一個情境。
4. **把以正式內容為前提的情境改成自帶前提**——後台讀寫各職業技能、試算表匯出匯入、職業 API 的欄位等情境，把「with the official content」「of the released content」換成情境自己寫明的前提，斷言不變。

對已移除規格的 8 處引用：落在上面 1～3 類的隨句子消失；落在要保留的條文裡的（equipment-drops、region-eggs），只拿掉那段引用，其餘原文保留。

測試端只改註解：引用被移除或改名的條文、情境標題的註解改指仍存在的規則，或直接寫出測的行為。

## Non-Goals

- 不改產品程式碼、內容檔與測試的斷言；載入器現有的檢查一條都不動。
- **內容規劃的決定留在規格，不寫測試、不由載入器檢查**：怪物 Lv 1 基準與 1.5 倍（monster-baseline）、怪物不掉裝備（equipment-drops）、每個地點一顆地區蛋與掉落機率（region-eggs）、商店不賣地區蛋（shop）、勳章所不放捕捉器與寵物蛋（honour-screen）、職業熟練度費用與二階職業的前置（job-proficiency-levels）、每個職業五級加成與奧義（job-mastery-rewards）、解放星數與示範任務的推算（region-liberation）、怪物經驗的起始公式（monster-experience）。這些條文這次不動，也不逐條加上「不寫測試」的標記；之後 verify 遇到時記為依測試範圍排除。
- admin-console、balance-report、content-draft 的草稿與發布條文裡的「official content」是指「正式內容目錄」這個機制，保留。
- 例子裡借用正式編號或名稱當示意、但前提自己寫全的，保留。

## Alternatives Considered

- 連內容規劃的決定一起清掉（這個提案的前一版）：否決。使用者指出規格可以記「怎麼推算」，那些決定在內容檔裡看不出來，規格是少數記著的地方。
- 把被刪的表格搬到另一份「內容現況」文件：否決。內容的正本是內容檔，另抄一份只會再次不同步。
- 逐條手寫規格差異：否決。多數條文只差一兩句，手抄整條容易改到別的字；用腳本從主規格取原文再套用刪改，封存前可用差異工具逐條比對。

## Impact

- Affected specs：adventure-screen、bag-capacity、battle-turn-flow、character-stats、combat-formulas、combat-stat-weights、companions-screen、content-draft、equipment-drops、game-api-contract、item-use、job-change、missions、public-game-data、region-eggs、skill-effects、skill-learning、skill-strikes
- Affected code：只有測試註解。已知引用到被移除或改名標題的檔案：backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs、backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs、backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs、backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
