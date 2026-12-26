## Why

後端有 26 個測試檔（`EndlessBattle.Tests` 的 `Api`、`Application`、`Domain`、`Infrastructure`）載入正式內容 `backend/content` 來驗規則、驗回應怎麼組、驗轉換。每次增刪技能、調職業或怪物數值，這些與內容無關的測試就跟著壞。使用者 2026-12-24：「怎麼會有這樣的測試，我要加一個技能會拿掉一個技能都要去改」「如果是要驗轉換器是否正常，表單應該要是要用 mock 的」「拿真實資料做測試都有點問題」。

## What Changes

只改測試，不改產品程式、不改規格、不改正式內容。

- 驗規則、驗回應、驗轉換的測試改用假資料：`EndlessBattle.Tests/TestContent`、`Support` 的 `TestJobs`／`TestItems`／`TestSkills`／`CustomContent`，或在測試裡直接建紀錄。規格範例用到的數字（例：戰士起始 HP 350、SP 60，成長力量 2～3）由測試自己建一個帶同樣數字的職業或道具，斷言不變。
- 需要 API 主機的測試不再把 `Content:Directory` 指到 `backend/content`；缺的資料補進 `TestContent` 或用 `CustomContent` 做一份暫時的內容資料夾。
- admin 測試（`Api/Admin/*`）的 `AdminContentDirectories` 改用 `TestContent` 當正式內容的來源。
- 使用者 2026-12-26：「我覺得測試不適合拿來盯內容或結構」「要的話應該是要有一個 parser，我只要保證那個parser 出來的結果是正確的，並在有問題的結構也會正常報錯就好」。所以正式內容的結構也不用測試去釘：解析器（內容載入器、各種 codec、格式器）的正確性用假資料測——正確的讀得對、有問題的會報錯。
- 讀正式內容的只留一條「正式內容通過載入器」（主 session 的決定：讓改錯的內容在 check.sh 就被載入器擋下；不斷言任何編號、筆數、數值）。讀寫往返與格式檢查改成只跑 `TestContent`。
- 透過 API 或服務在驗正式內容不變量的測試（例：商店不賣寵物蛋）刪除；那條不變量若該存在，是載入器的檢查，由假資料測試保證。這次不新增載入器規則，缺的只回報。
- 純粹釘正式內容筆數與數值的測試（`Infrastructure/OfficialContentSnapshotTests`、`Domain/Jobs/JobDamageDominantAttackKindTests.DominantAttackKind_OfTheOfficialJobs`、`Infrastructure/RemovedPlaceAndItemFieldsTests.OfficialKeys_StayAsPlainItems`）刪除；刪之前確認同一條規則已有假資料的測試，沒有就先補。

## Non-Goals

- `EndlessBattle.Tests/Content` 現有 43 個檔（釘技能、怪物、道具內容的測試）這次不動；它們要刪除、對應的內容規格（各職業技能、各大區怪物）要改成不列內容數值，另開變更。
- 不改 `docs/spectra/specs`；規格範例維持原樣，只是測試不再靠正式內容湊出那些數字。
- 不動 `frontend`、`admin`、`tools/content-sheet` 的測試；最後一項任務只查證它們有沒有讀正式內容並回報。
- 不順手重構產品程式或測試輔助類別的既有介面；需要新的輔助方法時加在 `Support`。

## Impact

- Affected specs: none
- Affected code:
  - New: (none)
  - Modified: backend/EndlessBattle.Tests/Api、backend/EndlessBattle.Tests/Application、backend/EndlessBattle.Tests/Domain、backend/EndlessBattle.Tests/Infrastructure、backend/EndlessBattle.Tests/Support、backend/EndlessBattle.Tests/TestContent
  - Removed: backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
- Compatibility: no capability-level observable behavior changes
