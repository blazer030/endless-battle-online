## Summary

主規格只寫程式遵守的規則：把規則規格裡描述正式內容長什麼樣的條文、表格與情境拿掉，以正式內容為前提的情境改成自帶前提。接續 drop-content-listing-specs（已封存），不改任何行為。

## Motivation

- 使用者 2026-12-26 的決定：主規格「改成只寫規則」；測試不釘正式內容，也不釘它的結構；載入器只檢查資料結構，不檢查內容規劃。
- 讀正式內容的測試已全部移除（remove-official-content-tests），規格裡寫著「正式內容必須是某個值」的條文與情境已經沒有任何測試守著，內容一改就會和規格不一致。
- drop-content-listing-specs 封存後，另外 6 份規格還有 8 處引用指向已不存在的規格。

## Proposed Solution

規格差異由腳本從現行主規格產生，只做下面四種動作（24 份規格、44 條修改、7 條移除）：

1. **整條移除（7 條）**——整條都在描述正式內容或一次性的轉換／匯入歷史：
   - bag-capacity「Earlier bag items become tickets」
   - battle-turn-flow「Existing skills carry a provisional role and cooldown」
   - character-stats「Content written for the seven stats is converted by value」
   - equipment-drops「The official content drops no equipment」（整份規格只有這一條，封存後刪掉資料夾）
   - monster-experience「The import script fills experience from the same-level value of the old formula」
   - region-liberation「The official content carries draft stars and demonstration liberation missions」
   - skill-effects「Original skills are imported as combinations」
2. **刪掉條文裡描述正式內容的句子或表格**——例如職業成長表、職業傷害權重表與「只有 job-18 是 Both」、熟練度費用與前置的正式數值、「正式內容每個地點一顆蛋、掉落率 112」、藥水的正式數值、已移除道具與配方的編號清單。規則本身（欄位要有什麼、載入器拒絕什麼）原文保留。
3. **刪掉只斷言正式內容的情境**——例如「Official jobs load with the table's values」「The official eggs」「Region eggs are not sold」「No capture item or pet egg on the racks」「Only the new skills have strikes」「The official missions grant no skill for now」「Keys stay as plain items」。每條規則刪完仍至少留一個情境。
4. **把以正式內容為前提的情境改成自帶前提**——後台讀寫各職業技能、試算表匯出匯入、職業 API 的欄位等情境，把「with the official content」「of the released content」換成情境自己寫明的前提，斷言不變。

被移除規格的 8 處引用都落在上面 2、3 類刪掉的句子與情境裡，一併消失。

測試端只改註解：引用被移除或改名的條文、情境標題的註解改指仍存在的規則，或直接寫出測的行為。

## Non-Goals

- 不改產品程式碼、內容檔與測試的斷言；載入器現有的檢查一條都不動。
- admin-console、balance-report、content-draft 的草稿與發布條文裡的「official content」是指「正式內容目錄」這個機制，不是描述內容，保留。
- 例子裡借用正式編號或名稱當示意、但前提自己寫全的（例如 game-api-contract 的職業對照表、balance-report 的參考角色例子），保留。
- monster-baseline「A later place never has a lower level 1 baseline」整條是內容規劃的準則（Lv 1 基準、1.5 倍），例子與兩個情境都拿正式內容當對象。這條留不留在主規格由使用者決定，這次不動。
- combat-formulas 裡「normal attack 是 Both 的職業，加權成長總和不得超過同階單面職業」這句是否屬於內容規劃，這次不判斷、原文保留。

## Alternatives Considered

- 把被刪的表格搬到另一份「內容現況」文件：否決。內容的正本是內容檔，另抄一份只會再次不同步；機制成品已由內容檔產生對照頁。
- 逐條手寫規格差異：否決。44 條裡多數只差一兩句，手抄整條容易改到別的字；用腳本從主規格取原文再套用刪改，封存前可用差異工具逐條比對。

## Impact

- Affected specs：adventure-screen、bag-capacity、battle-turn-flow、character-stats、combat-formulas、combat-stat-weights、companions-screen、content-draft、equipment-drops（移除後整份刪除）、game-api-contract、honour-screen、item-use、job-change、job-mastery-rewards、job-proficiency-levels、missions、monster-experience、public-game-data、region-eggs、region-liberation、shop、skill-effects、skill-learning、skill-strikes
- Affected code：只有測試註解。已知引用到被移除或改名標題的檔案：backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs、backend/EndlessBattle.Tests/Domain/Adventure/EquipmentDropTests.cs、backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs、backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs、backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
