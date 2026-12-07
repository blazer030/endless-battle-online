## 1. 能力值的通用寫入

- [x] 1.1 `BaseStats.With(BaseStat stat, int value)` 回傳只改了那一項的新值，其他項不變（給「能力敏感度取自 Domain 的能力定義」用，不改任何規則）。先寫失敗測試 `BaseStatsTests.With_ReplacesOnlyTheGivenStat`（對 `Enum.GetValues<BaseStat>()` 每一項：`With(stat, 99).Of(stat)` 是 99、其餘各項等於原值），再實作。驗證：該測試與 `dotnet test --filter-class "*BaseStatsTests"` 通過。

## 2. 職業對照（後端，新欄位與舊欄位並存）

- [x] 2.1 [after: 1.1] 報告多一個 `matchups`：有怪物的每個地區 × 每個初階職業各一筆，帶 `winRate`、`damagePerSecond`、`roundsSurvived`，量法照設計「職業對照用滿血單挑量勝率、每秒傷害、能撐幾回合」（規格 Adventure results per place）；`BalanceReportOptions` 多 `DuelsPerMonster`（預設 100）、`assumptions` 多 `duelsPerMonster`。舊的 `adventures` 先留著。依序各寫一條失敗測試再實作（`BalanceReportServiceTests`，用 TestContent、小的場數）：`Matchups_WinRateIsOneAndRoundsSurvivedIsAbsentAgainstAHarmlessMonster`、`Matchups_DamagePerSecondIsTotalDamageOverTotalBattleSeconds`、`Matchups_RoundsSurvivedIsMaxHealthOverAverageLossPerRound`、`Matchups_ReferenceCharacterStartsAtThePlacesRecommendedMinimum`。驗證：這四條與既有 `BalanceReportServiceTests` 全部通過。
- [x] 2.2 [after: 2.1] 每筆 `matchups` 多 `expPerHour`，值等於同一格帶技能冒險模擬的每小時經驗（設計「每小時經驗沿用冒險模擬」）。先寫失敗測試 `Matchups_ExpPerHourMatchesTheAdventureSimulationWithSkills`（跟舊 `adventures` 同一格的 `WithSkills.ExpPerHour` 相等），再實作。驗證：該測試通過。
- [x] 2.3 [after: 2.2] `matchups` 改成涵蓋所有階級的職業（設計「職業對照包含進階職業」）：先確認 `CharacterFactory.Create` 能否建立進階職業的參考角色，不行就在報告服務裡組，不改 Domain 的建角規則。先寫失敗測試 `Matchups_EveryJobOfEveryTierHasOneEntryPerPlace`（TestContent 需要時補一個進階職業），再實作。驗證：該測試通過；`wearLevels` 的列數不變。
- [x] 2.4 [after: 2.3] 技能照規格 Skills in the report 套用在 `matchups`：先寫失敗測試 `Matchups_FollowASkillChangeOnlyForJobsWithThatSkill` 與 `Matchups_SkillLevelOptionChangesTheResults`，再補實作（若 2.1 已滿足則兩條測試直接綠，照實記錄）。驗證：兩條測試通過。

## 3. 能力敏感度（後端）

- [x] 3.1 [after: 2.4] 報告多一個 `sensitivities`：每個職業 × `BaseStat` 每一項各一筆，算法照設計「能力敏感度取自 Domain 的能力定義」與規格 Stat sensitivity（加 `max(1, 進位(裸點 × 10%))`、裝備沿用、只重跑單挑、各地區平均、算不出來為 null）；`assumptions` 多 `statIncrease`。依序各寫一條失敗測試再實作：`Sensitivities_OneEntryPerJobAndBaseStat`（筆數＝職業數 × `Enum.GetValues<BaseStat>().Length`）、`Sensitivities_DamageChangeIsTheAverageRelativeChangeOverPlaces`、`Sensitivities_StatTheRulesDoNotUseReportsZeroChange`、`Build_SameInputGivesTheSameReport`（既有，確認仍綠且涵蓋新欄位）。驗證：`dotnet test --filter-class "*BalanceReportServiceTests"` 全部通過。

## 4. 基準（後端）

- [x] 4.1 基準的存取（設計「基準存成 repo 裡的檔案」）：Application 的 `IBalanceBaselineStore`（讀、存「存檔時間＋兩種技能等級的報告」）與 Infrastructure 的檔案實作，路徑來自 `Admin:BaselineFile`（`appsettings.json` 預設 `../balance-baseline/report.json`）。先寫失敗測試 `FileBalanceBaselineStoreTests.Load_ReturnsNullWhenTheFileIsMissing`、`SaveThenLoad_ReturnsTheSameBaseline`（暫存資料夾），再實作並註冊 DI。驗證：兩條測試通過。
- [x] 4.2 [after: 3.1, 4.1] `PUT /admin/reports/baseline` 與 `GET /admin/reports/baseline?skillLevel=`（規格 Report baseline）：PUT 用正式內容算兩份報告、覆寫基準、回存檔時間；GET 回存檔時間與那一份報告，沒有基準 404；計算放 `ContentReportService`，endpoint 只呼叫，掛在 `/admin` 群組。先寫失敗的 Testcontainers API 測試（`AdminReportTests`）：`Baseline_GetWithoutASavedBaselineReturnsNotFound`、`Baseline_PutThenGetReturnsTheOfficialReportAndSaveTime`、`Baseline_StaysTheSameAfterTheOfficialContentChanges`，測試主機的 `Admin:BaselineFile` 指到暫存位置，不寫到 repo。驗證：三條測試通過；`dotnet build` 後 `backend/openapi/EndlessBattle.Api_admin.json` 有這兩個路徑與 `matchups`、`sensitivities`。

## 5. 後台報告頁

- [x] 5.1 [after: 4.2] `cd admin && pnpm generate:api` 重新產生 `admin/src/api/schema.ts`（不手改），`admin/src/api/report.ts` 多讀基準（404 視為沒有基準）與存基準兩個函式。先寫失敗測試（`admin/src/api` 既有測試檔的寫法；沒有就新增 `report.test.ts`）：`fetchBaseline returns missing on 404`、`saveBaseline sends PUT /admin/reports/baseline`，再實作。驗證：`pnpm vitest run src/api` 通過、`tsc -b` 通過。
- [x] 5.2 [after: 5.1] `compare.ts` 提供樞紐表資料（設計「報告頁改成樞紐表並可跟基準比」）：`matchupTable(report, metric, against?)` 一列一個地區、一格一個職業，並標出每列最高的格子；`sensitivityTable(report, metric, against?)` 一列一個職業、一格一項能力，格式為帶正負號的百分比（勝率是百分點）、null 顯示空白、`roundsSurvived` 為 null 顯示「∞」；跟 `against` 不同的格子帶 `before`。先在 `compare.test.ts` 各寫失敗測試再實作：`matchupTable pivots places by jobs for one metric`、`matchupTable marks the best cell of each row`、`matchupTable marks cells that differ from the compared report`、`sensitivityTable formats signed percentages and absent values`。舊的 `adventureTable` 先留著。驗證：`pnpm vitest run src/report/compare.test.ts` 通過。
- [ ] 5.3 [after: 5.2] 報告頁照規格 Report comparison：分頁為職業對照、能力敏感度、穿戴等級；兩個新分頁各有指標選擇；對照對象可選「正式內容」或「基準」，沒有基準時「基準」停用且不顯示錯誤；「存成基準」先確認再送出，成功後顯示存檔時間並可選基準。先在 `ReportPage.test.tsx` 各寫失敗測試再實作：`shows the win rate pivot by default and switches metric`、`compares with the baseline when chosen`（顯示「60% → 75%」並帶 `data-changed`）、`disables the baseline choice when none is saved`、`saves the baseline after confirmation`；既有「草稿與正式不同的格子標出來」的測試改用新表後仍要綠。驗證：`pnpm vitest run src/report` 通過；用 `pnpm dev`＋Development 的 API 開 `http://localhost:5174` 的報告頁，三個分頁都有資料。樣式不寫測試。

## 6. 拿掉舊欄位、量測、存第一份基準

- [x] 6.1 [after: 5.3] 量 `BalanceReportService.Build` 在正式內容、Release、本機跑一次的時間（設計「場數與執行時間」）：不超過 15 秒就維持場數；超過就新增 `SensitivityDuelsPerMonster` 調低敏感度場數直到通過。把量到的秒數、總場數與最後的場數補記進 design.md 的「場數與執行時間」；同時量 `AdminReportTests` 整個類別的時間，超過 60 秒就照 design.md 的風險一節讓測試主機調小場數。驗證：design.md 有實測數字；`dotnet test --filter-class "*AdminReportTests"` 通過。
- [ ] 6.2 [after: 6.1] 報告不再有 `adventures`、不帶技能的結果與金錢、場數等欄位（設計「拿掉不帶技能的結果與金錢欄位」）：刪掉 `AdventureRow`、`AdventureResult` 與只為它們存在的程式，把只測舊欄位的測試刪掉或改寫成對 `matchups` 的等價斷言（`Matchups_ExpPerHourMatchesTheAdventureSimulationWithSkills` 改成直接跟 `AdventureSimulator` 的結果比），`dotnet build` 與 `pnpm generate:api` 重新產生文件與 `schema.ts`，後台刪掉 `adventureTable`、`adventureMetrics` 與對應測試。這是行為性變更（API 形狀改變），單獨 commit。驗證：`grep -rn "adventures\|withoutSkills\|nextTierHours" backend/openapi/EndlessBattle.Api_admin.json admin/src` 沒有結果；後端測試與 `cd admin && pnpm check` 通過。
- [ ] 6.3 [after: 6.2] 用現行公式、正式內容存第一份基準：以 Development 啟動 API，對 `PUT /admin/reports/baseline` 送一次請求，產生 `backend/balance-baseline/report.json` 並 commit。驗證：檔案存在、JSON 內有存檔時間與兩份報告，每份的 `matchups` 筆數＝有怪物的地區數 × 職業數（預期 21 × 12＝252，實際數字以內容為準並寫在 commit 訊息外的回報裡）；報告頁選「基準」時沒有任何格子被標記。
- [ ] 6.4 [after: 6.3] `./scripts/check.sh` exit code 0。
