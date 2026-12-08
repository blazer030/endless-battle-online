## Why

職業熟練度現在是一條 0～3,500 的數字，只拿來當進階的門檻，練滿估計只要 6～8 小時，之後就沒有用途。使用者要加強職業特色：熟練度改成每個職業 Lv 1～5，練滿一個職業是幾天的目標，進階改成看熟練度等級而不是角色等級。這是「熟練度等級／每級被動與奧義／轉職保留能力」三段裡的第一段，後兩段都要先有熟練度等級才能做。

## What Changes

- 每個職業的熟練度分成 Lv 0～5：等級由累積的熟練度點數算出來，每一級要多少點寫在職業內容 `proficiencyLevelCosts`（五個數字）。一階、二階是 4,000／6,000／9,000／13,000／18,000（合計 50,000）。待在同一個職業可以一路練到 Lv 5，不用轉走再轉回。
- 熟練度點數累積到 Lv 5 的合計值就不再增加；技能點照舊繼續拿。
- **BREAKING** 轉職條件改成只看熟練度等級：職業內容的 `unlockLevel`、`proficiencyRequired` 拿掉，改成 `proficiencyRequirements`（一份「職業＋需要的熟練度等級」清單，可以列多個職業）。現有 8 個二階職業改成「上一階職業 Lv 3」；角色 Lv 150 的條件拿掉。能力需求照舊。
- **BREAKING** 轉職被拒的原因代碼：`LEVEL_TOO_LOW`、`PARENT_PROFICIENCY_TOO_LOW` 不再用於轉職，改成每個沒達到的職業各一個 `PROFICIENCY_LEVEL_TOO_LOW:<jobId>`。
- **BREAKING** `GET /api/jobs` 每個職業改回熟練度等級、這一級的進度與每個條件職業的達成狀態，拿掉 `unlockLevel`、`proficiencyRequired`、`levelMet`、`parentProficiencyMet`、`proficiencyPercent`；`GET /api/public/jobs` 的解鎖等級與需要的熟練度改成 `proficiencyRequirements`。
- 後台職業表單與內容試算表改成編輯五個等級門檻與轉職條件清單。
- 遊戲畫面：角色頁的登記卡、職業清單、職業詳情改成「熟練度 Lv N」加一條這一級的進度條（練滿寫 `Lv Max`、整條金色），轉職條件列與鎖住的小籤改寫熟練度等級，轉職被拒的文字改成「○○熟練度未達 Lv N」。依 EBO-design 的稿 v131（使用者 2026-12-08 確認）。建角介紹冊沒有顯示解鎖條件，不用改。
- 取代的舊規則：轉職條件沿用 WOG 的「角色等級＋上一階熟練度」（裁定彙整 docs/superpowers/specs/2026-10-22-wog-remake-rulings.md 沒有專條，現行規則在主規格 `job-change` 的「Job change conditions」）。

## Non-Goals

- 每級的被動加乘與練滿的奧義（第二段）、轉職回 1 等與保留能力（第三段）。
- 新職業：三階 8 個職業的名單未定，這次不加；三階用的門檻（8,000／12,000／18,000／26,000／36,000）等加職業時再填。
- 每隻怪給多少熟練度：不動，怪物重調跟地圖一起做。
- 技能學習用的技能點與「拔掉技能點」的改版。
- 現有存檔的換算：點數原樣保留，不寫資料 migration。

## Capabilities

### New Capabilities

- `job-proficiency-levels`: 熟練度點數怎麼換成 Lv 0～5、每級門檻放在職業內容、點數的上限與內容檢查。

### Modified Capabilities

- `job-change`: 轉職條件改看熟練度等級清單與新的原因代碼；職業清單回熟練度等級、進度與條件狀態。
- `game-api-contract`: 職業清單的條件狀態欄位改成每個條件職業的 `met`，拿掉 `levelMet`、`parentProficiencyMet`。
- `public-game-data`: 公開職業清單的解鎖等級與需要的熟練度改成 `proficiencyRequirements`。
- `content-draft`: 職業紀錄多了等級門檻與轉職條件清單，沒有解鎖等級與需要的熟練度。
- `admin-console`: 職業表單編輯五個等級門檻與轉職條件清單。
- `character-screen`: 登記卡、職業清單、職業詳情與轉職失敗文字改成熟練度等級的呈現。

## Impact

- Affected specs: 新增 `job-proficiency-levels`；修改 `job-change`、`game-api-contract`、`public-game-data`、`content-draft`、`admin-console`。`character-screen`。
- Affected code:
  - Domain：backend/EndlessBattle.Domain/Jobs（JobChange.cs、JobProficiencyDisplay.cs，新增熟練度等級的計算）、backend/EndlessBattle.Domain/Content/JobDefinition.cs、backend/EndlessBattle.Domain/ErrorCodes.cs
  - Application：backend/EndlessBattle.Application/Jobs（JobService.cs、PublicJobService.cs）、backend/EndlessBattle.Application/Adventure/AdventureService.cs、backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs、backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - Infrastructure：backend/EndlessBattle.Infrastructure/Content（JobCodec.cs、JsonGameContent.cs）、backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - Api：backend/EndlessBattle.Api/Endpoints（JobEndpoints.cs、PublicEndpoints.cs、Contracts.cs）、backend/openapi（產生檔）
  - Tests：backend/EndlessBattle.Tests（含 TestContent/jobs.json）
  - content：backend/content/jobs.json
  - frontend：frontend/src/api（characterData.ts、publicData.ts、schema.ts 產生檔）、frontend/src/game（jobPages.ts、jobBook.ts、skills.ts）、frontend/src/ui/character
  - admin：admin/src/content/jobs、admin/src/api/schema.ts（產生檔）
  - tools/content-sheet：職業工作表的欄位
  - db：不涉及（`job_proficiency` 的欄位不變）
