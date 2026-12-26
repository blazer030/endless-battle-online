## Why

後端有 26 個測試檔（`EndlessBattle.Tests` 的 `Api`、`Application`、`Domain`、`Infrastructure`）載入正式內容 `backend/content` 來驗規則、驗回應怎麼組、驗轉換。每次增刪技能、調職業或怪物數值，這些與內容無關的測試就跟著壞。使用者 2026-12-24：「怎麼會有這樣的測試，我要加一個技能會拿掉一個技能都要去改」「如果是要驗轉換器是否正常，表單應該要是要用 mock 的」「拿真實資料做測試都有點問題」。

## What Changes

只改測試，不改產品程式、不改規格、不改正式內容。

- 驗規則、驗回應、驗轉換的測試改用假資料：`EndlessBattle.Tests/TestContent`、`Support` 的 `TestJobs`／`TestItems`／`TestSkills`／`CustomContent`，或在測試裡直接建紀錄。規格範例用到的數字（例：戰士起始 HP 350、SP 60，成長力量 2～3）由測試自己建一個帶同樣數字的職業或道具，斷言不變。
- 需要 API 主機的測試不再把 `Content:Directory` 指到 `backend/content`；缺的資料補進 `TestContent` 或用 `CustomContent` 做一份暫時的內容資料夾。
- admin 測試（`Api/Admin/*`）的 `AdminContentDirectories` 改用 `TestContent` 當正式內容的來源。
- 留下來讀正式內容的只有「結構檢查」：載入成功、讀寫往返逐字相同（`CodecRoundTrip`）、檔案格式（`ContentFileFormatterTests`）。這些不釘筆數、名稱或數值。
- 對正式內容本身的不變量（例：商店不賣寵物蛋與 Capture 道具）若目前是透過 API 或服務測的，改成直接讀內容的結構檢查，放到 `EndlessBattle.Tests/Content`。
- 純粹釘正式內容筆數與數值、沒有對應規則的測試（`Infrastructure/OfficialContentSnapshotTests`、`Domain/Jobs/JobDamageDominantAttackKindTests.DominantAttackKind_OfTheOfficialJobs`、`Infrastructure/RemovedPlaceAndItemFieldsTests.OfficialKeys_StayAsPlainItems` 的名稱與費用表）刪除；刪之前確認同一條規則已有假資料的測試，沒有就先補。

## Non-Goals

- `EndlessBattle.Tests/Content` 現有 43 個檔（釘技能、怪物、道具內容的測試）這次不動；它們怎麼縮成結構檢查、內容規格（各職業技能、各大區怪物）怎麼處理，等使用者決定後另開變更。
- 不改 `docs/spectra/specs`；規格範例維持原樣，只是測試不再靠正式內容湊出那些數字。
- 不動 `frontend`、`admin`、`tools/content-sheet` 的測試；最後一項任務只查證它們有沒有讀正式內容並回報。
- 不順手重構產品程式或測試輔助類別的既有介面；需要新的輔助方法時加在 `Support`。

## Impact

- Affected specs: none
- Affected code:
  - New: (none)
  - Modified: backend/EndlessBattle.Tests/Api、backend/EndlessBattle.Tests/Application、backend/EndlessBattle.Tests/Domain、backend/EndlessBattle.Tests/Infrastructure、backend/EndlessBattle.Tests/Support、backend/EndlessBattle.Tests/TestContent、backend/EndlessBattle.Tests/Content（只新增搬過來的結構檢查）
  - Removed: backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
- Compatibility: no capability-level observable behavior changes
