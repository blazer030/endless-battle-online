## Why

使用者 2026-12-26 定的測試原則：測試不釘正式內容，也不釘正式內容的結構；結構的保證放在解析器（內容載入器、codec、格式器），用假資料測「正確的讀得對、有問題的會報錯」。第一步（`tests-off-official-content`，已封存）把 Api／Application／Domain／Infrastructure 的測試移開了，剩下兩塊還在讀或手抄正式內容：

- `backend/EndlessBattle.Tests/Content/`：45 個檔、382 個測試（2026-12-26 量測），幾乎都在斷言正式內容的編號、筆數、數值與文字。內容一調就紅，也驗不出內容本身對不對。
- 後端以外：admin、frontend、tools/content-sheet 各有測試讀正式內容或把它手抄進測試（使用者 2026-12-26：「可以一起清」）。

## What Changes

- 刪除 `backend/EndlessBattle.Tests/Content/` 整個資料夾。其中 20 個檔用正式的技能或怪物跑戰鬥情境，等於順便驗了規則——刪之前逐一確認那條規則已有假資料的測試，沒有的先補一條假資料版本再刪。
- admin：`src/test/officialContent.ts` 與用它的三個測試（`SkillEffect`、`SkillStrike`、`ItemStoneRefineKey`）改用測試內自建的假資料，涵蓋所有零件種類；刪 `officialContent.ts`。
- frontend：`jobTexts.test.ts`、`HallPage.test.tsx`、`src/test/honourContent.ts`（與用它的 `honour.test.ts`）手抄的正式內容改成自建的假資料，只留在驗規則或顯示邏輯的斷言。
- tools/content-sheet：`cli.test.ts`、`tables.test.ts`、`contentFile.test.ts` 改成在暫存資料夾自建假的內容檔，不讀 `backend/content`，不釘檔案數或數值。
- `scripts/test-rules.tsv`：拿掉上述檔案的例外；後端規則的例外只剩 `Infrastructure/JsonGameContentTests.cs`（那一條「正式內容通過載入器」）；新增一條 tools 的規則（測試不得讀 repo 的 `backend/content`，在暫存資料夾自己寫的假內容不算）。

## Non-Goals

- 不改主規格。約六十份規格還列著內容編號與數值（最多的是 central-continent-monsters、magic-kingdom-monsters 與各職業技能），怎麼處理另外跟使用者談、另開變更；這次刪掉測試後，那些情境暫時沒有對應的測試，是預期的。
- 不加任何檢查內容規劃的載入器檢查（使用者 2026-12-26：載入器只檢查資料結構；「商店不賣寵物蛋」這類是內容規劃，不是程式面的）。
- 不改正式內容、不改產品程式的行為。補假資料測試時若發現規則本身有缺陷，停下來回報，不在這裡修。
- admin 的 `ReportPage`、`JobListPage` 測試裡自編回應用到的 `job-6` 這類編號只是假資料的名字，不算讀或手抄正式內容，不動。
- `tools/assets` 的測試本來就在暫存資料夾自建內容，不動。

## Impact

- Affected specs: none
- Affected code:
  - backend/EndlessBattle.Tests/Content（刪除）
  - backend/EndlessBattle.Tests 其他資料夾（補假資料的規則測試）、backend/EndlessBattle.Tests/TestContent
  - admin/src/test/officialContent.ts、admin/src/content/skills/SkillEffect.test.tsx、admin/src/content/skills/SkillStrike.test.tsx、admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/jobTexts.test.ts、frontend/src/ui/companions/HallPage.test.tsx、frontend/src/test/honourContent.ts、frontend/src/game/honour.test.ts
  - tools/content-sheet/src/cli.test.ts、tools/content-sheet/src/tables.test.ts、tools/content-sheet/src/contentFile.test.ts
  - scripts/test-rules.tsv
