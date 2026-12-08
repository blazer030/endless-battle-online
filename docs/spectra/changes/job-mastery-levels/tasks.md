## 1. 熟練度等級的計算（Domain；design「等級由累積點數算出來，不另存等級」「點數封頂在五級的合計」）

- [x] 1.1 熟練度點數換成等級（規格 job-proficiency-levels「Proficiency points give a level from 0 to 5」的例子表七列）：在 Domain 新增一個由「累積點數＋五個門檻」算出等級、這一級已累積的點數、下一級要的點數（Lv 5 時沒有）的計算。先寫失敗測試 `ProficiencyLevel_FollowsTheTable`（表上每一列），再寫剛好通過的實作。完成時測試通過、沒有其他行為改變。
- [x] 1.2 [after: 1.1] 封頂（同規格「Proficiency points stop at the total of the five costs」）：同一個計算提供「這次獎勵實際能加多少熟練度」與「存檔超過合計值時讀成合計值」。先寫失敗測試 `ProficiencyGain_StopsAtTheTotal`（49,990＋30 → 加 10；50,000＋30 → 加 0；62,000 讀成 50,000、Lv 5）。

## 2. 職業內容帶門檻與條件（expand：新舊欄位並存）

- [x] 2.1 [after: 1.1] 內容檔與載入（規格 job-proficiency-levels「Job content carries level costs and proficiency requirements」）：`JobDefinition` 加 `ProficiencyLevelCosts` 與 `ProficiencyRequirements`（職業 id＋等級），`JsonGameContent` 讀 `proficiencyLevelCosts`、`proficiencyRequirements` 並檢查例子表「rejected job content」六列（每列一條載入失敗測試，訊息含職業 id）；`backend/content/jobs.json` 與 `EndlessBattle.Tests/TestContent/jobs.json` 的 12 個職業填 4000／6000／9000／13000／18000，一階空清單、二階填「`parentId` 那個職業 Lv 3」；測試 `Load_OfficialJobsCarryProficiencyRequirements`（戰士沒有條件、狂戰士要 job-6 Lv 3）。這一步舊欄位 `unlockLevel`、`proficiencyRequired` 仍保留在內容與程式裡，行為不變。
- [x] 2.2 [after: 2.1] 後台職業紀錄（規格 content-draft「Editable content kinds」的兩個新情境）：`JobRecord` 與 `JobCodec` 加兩個新欄位，讀寫草稿時原樣保留；存檔時套用 2.1 的檢查，違反時回 400、草稿不變。先寫 API 測試 `GetJob_CarriesLevelCostsAndRequirements`、`PutJob_UnknownRequirementJobIsRefused`（admin 內容 API 的測試類別，沿用現有做法）。舊欄位這一步仍在紀錄裡。

## 3. 熟練度封頂（行為）

- [x] 3.1 [after: 1.2, 2.1] 結算時熟練度加到合計值為止、技能點照加（規格 job-proficiency-levels「Proficiency points stop at the total of the five costs」的兩個結算情境）：先寫需要資料庫的 API 測試（Testcontainers，`EndlessBattle.Tests` 的冒險結算測試類別）`Advance_ProficiencyStopsAtTheTotal`——角色現職熟練度 49,990、技能點 100，結算拿到的職業經驗超過 10 時，熟練度是 50,000、技能點增加全部的量；再一條 `Advance_NoProficiencyAtTheTotal`。封頂量由 1.2 的 Domain 計算決定，repository 只寫入算好的結果；傭兵那條時間軸合併進來的熟練度（`AdventureService.MergeJobGains`）一樣受限。

## 4. 轉職條件改看熟練度等級（行為）

- [x] 4.1 [after: 2.1] `JobChange.Evaluate` 改用條件清單（規格 job-change「Job change conditions」）：先改寫 Domain 測試成例子表「rejection reasons」的列（`SAME_JOB`；術士轉騎士 → `PROFICIENCY_LEVEL_TOO_LOW:job-6`；兩個條件＋能力需求 → `PROFICIENCY_LEVEL_TOO_LOW:job-7`、`STAT_TOO_LOW:strength`，順序照規格），再改實作：角色等級不再是條件、每個沒達到的條件各回一個代碼。`ErrorCodes` 新增 `PROFICIENCY_LEVEL_TOO_LOW:` 的組法、移除 `ParentProficiencyTooLow`（`LevelTooLow` 保留，任務接取還在用）。
- [x] 4.2 [after: 4.1] `POST /api/jobs/change` 的 API 測試（Testcontainers）：`ChangeJob_ParentBelowRequiredLevelIsRefused`（戰士 18,999 點轉狂戰士 → 400、`PROFICIENCY_LEVEL_TOO_LOW:job-6`、仍是戰士）、`ChangeJob_EligibleAtLowCharacterLevel`（5 等、19,000 點 → 200）、`ChangeJob_RequiresEveryListedJob`（測試內容加一個要兩個職業的職業）。既有以 Lv 150／3,500 寫的轉職測試改成新條件。

## 5. API 回等級與條件狀態（expand）

- [x] 5.1 [after: 1.2, 4.1] `GET /api/jobs` 加新欄位（規格 job-change「Job list reports every job with its proficiency」的三個新情境、game-api-contract「Job list and skill overview report conditions as status」的情境「A job reports which conditions are met」）：`proficiency`（封頂後）、`proficiencyLevel`、`proficiencyInLevel`、`proficiencyForNextLevel`（Lv 5 時 null）、`proficiencyRequirements`（`jobId`、`name`、`level`、`currentLevel`、`met`）；`eligible` 照新條件。先寫 API 測試 `Jobs_ReportProficiencyLevelAndProgress`（12,450 點 → Lv 2、2,450、9,000；沒當過的職業 0／0／0／4,000）、`Jobs_LevelFiveHasNoNextLevel`、`Jobs_RequirementsCarryTheCharactersLevels`。舊欄位這一步照舊回。`dotnet build` 產生新的 OpenAPI，`pnpm generate:api` 更新 `frontend/src/api/schema.ts`。
- [x] 5.2 [after: 2.1] `GET /api/public/jobs` 加 `proficiencyRequirements`（`jobId`、`name`、`level`）（規格 public-game-data「Public job list with skills」的新情境）：先寫 API 測試 `PublicJobs_CarryProficiencyRequirements`（狂戰士一項 job-6／戰士／3、戰士空清單）。舊欄位這一步照舊回。

## 6. 後台與試算表改用新欄位（migrate）

- [x] 6.1 [after: 2.2] 後台職業表單（規格 admin-console「Structured fields are edited item by item」的兩個新情境）：五個等級門檻輸入（標 Lv 1～Lv 5）、轉職條件清單（每列選職業與 1～5 的等級，可增刪）；拿掉解鎖等級與需要的熟練度輸入；職業清單頁若有這兩欄一併換成新條件的摘要。先寫 vitest `JobForm_SavesProficiencyRequirements`、`JobForm_SavesLevelCosts`；`pnpm generate:api` 更新 `admin/src/api/schema.ts`。
- [x] 6.2 [after: 2.1] `tools/content-sheet` 的職業工作表：`proficiencyLevelCosts` 與 `proficiencyRequirements` 匯出後再匯入，`jobs.json` 逐字不變（先確認工具對陣列與巢狀清單的現有處理方式，新欄位沿用；需要子表就比照 `statRequirements`）。驗證：`pnpm cli export` 再 `pnpm cli import` 後 `git diff backend/content/jobs.json` 沒有差異，並有一條 vitest 涵蓋這兩個欄位的來回。

## 7. 遊戲畫面改用新欄位（migrate；design「熟練度用一條進度條，練滿寫 Lv Max」與 Design Source）

- [x] 7.1 [after: 5.1, 5.2] 前端資料轉換：`frontend/src/api/characterData.ts` 與 `publicData.ts` 把新欄位轉成 VO（`JobChoiceVo` 多熟練度等級、這一級的進度、條件清單；介紹冊的職業資料多條件清單），先寫轉換測試（缺欄位或型別不對時照現有做法報錯）。這一步畫面還用舊欄位，顯示不變。
- [x] 7.2 [after: 7.1] 登記卡（規格 character-screen「Registration card and portrait」）：`熟練度 Lv N`＋右邊 `inLevel / forNextLevel`＋一條這一級的進度條，資料取 `GET /api/jobs` 的現職那一筆；Lv 5 寫 `Lv Max`、右邊留空、整條金色。先寫 `src/game` 的失敗測試（12,450 點 → `Lv 2`、`2,450 / 9,000`、27%；1,260 點 → `Lv 0`、31%；Lv 5 → `Lv Max`、沒有數字、滿）再改畫面；畫面測試對應情境「Card values」「Proficiency at level 5」「Proficiency at level 0」。尺寸與顏色照 design.md 的 Design Source（樣式不寫測試）。
- [x] 7.3 [after: 7.2] 職業清單每列（規格 character-screen「Job list」）：`熟練 Lv N`（固定寬 42）接一條進度條、沒有數字；鎖住的列標籤一律 `條件未達`，小籤是前兩個沒達成的條件（熟練度條件寫 `<職業名> Lv <需要的等級>`，再來才是能力名稱）。測試對應情境「Locked Class II job」「Two unmet proficiency requirements」「A row at level 5」與例子表四列；兩個條件的職業用測試資料（正式內容沒有）。
- [x] 7.4 [after: 7.3] 職業詳情（規格 character-screen「Job detail」）：資訊框的熟練度同登記卡的呈現；`轉職條件` 每項一列 `<職業名>熟練度 Lv N`＋右邊 `目前 Lv N`（5 級寫 `目前 Lv Max`），沒有角色等級那列；`還有 N 項條件未達成` 的 N 照新條件算。測試對應情境「Locked advanced job」「A met requirement at level 5」「Two requirements, one met」「Detail proficiency at level 5」。
- [x] 7.5 [after: 7.4] 轉職被拒的文字（規格 character-screen「Job change from the job detail」情境「Server rejection」）：`PROFICIENCY_LEVEL_TOO_LOW:<jobId>` 顯示 `<職業名>熟練度未達 Lv <等級>`（從目標職業的 `proficiencyRequirements` 找），找不到對應職業時照沒有已知原因處理（`連線失敗`）；`LEVEL_TOO_LOW`、`PARENT_PROFICIENCY_TOO_LOW` 的文字拿掉。完成時角色頁不再讀 `unlockLevel`、`proficiencyRequired`、`levelMet`、`parentProficiencyMet`、`proficiencyPercent`，`frontend/src/game/skills.ts` 的 `FullProficiency` 與 `proficiencyPercent` 沒有使用者（有就一併移除）；建角介紹冊的職業資料（`jobBook.ts`）改帶 `proficiencyRequirements`、不再帶舊欄位。
- [x] 7.6 [after: 7.5] 實機確認（用瀏覽器預覽，舞台高 624 與 780）：登記卡的字與條都有出來（設計稿曾遇到立繪陰影讓 Chrome 漏畫登記卡上半的字）、清單各列條的起點對齊、Lv Max 的條與字是金色、兩種高度沒有整頁捲動。回報截圖位置；需要練滿的資料時用本機測試帳號調整熟練度點數。

## 8. 移除舊欄位（contract）

- [x] 8.1 [after: 6.1, 6.2, 7.5] 內容與後端拿掉 `unlockLevel`、`proficiencyRequired`：`jobs.json`（正式與測試）、`JobDefinition`、`JobCodec`、`JobRecord`、`JsonGameContent`；載入含這兩個欄位的內容時的行為照專案對未知欄位的現有做法（先確認是拒絕還是忽略，並在測試裡釘住）。規格 job-proficiency-levels 的官方內容情境、content-draft 的「no `unlockLevel` or `proficiencyRequired`」成立。
- [x] 8.2 [after: 8.1] API 拿掉舊欄位：`GET /api/jobs` 不再有 `unlockLevel`、`proficiencyRequired`、`levelMet`、`parentProficiencyMet`、`proficiencyPercent`，`GET /api/public/jobs` 不再有解鎖等級與需要的熟練度；刪除 `JobProficiencyDisplay`。API 測試斷言這些欄位不存在；重新產生 OpenAPI 與兩份 `schema.ts`，前端與後台 `pnpm check` 通過。
- [x] 8.3 [after: 8.2] 結構性整理（單獨以結構性變更 commit，前後測試都綠）：清掉只為舊欄位存在的型別、測試資料與註解（例如 `JobChangeCheck` 的舊屬性、前端 fixtures 的舊欄位）。

## 9. 收尾

- [ ] 9.1 [after: 3.1, 4.2, 7.6, 8.3] `./scripts/check.sh` exit code 0。
