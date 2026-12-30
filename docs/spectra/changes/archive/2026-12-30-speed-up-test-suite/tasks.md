## 1. 建立可比較的量測

- [x] 1.1 依設計「先量測，保留失敗訊號」，先寫 CheckTiming_PreservesExitCode，讓假子命令依序成功、回傳 17、再記一個執行標記。實作 scripts/check.sh 階段計時，驗證輸出包含前兩段名稱、秒數及原本結束碼，腳本回傳 17 且第三段沒執行。全成功時驗證回傳 0 及原本條件分支。
- [x] 1.2 [after: 1.1] 先寫 TimingSummary_ListsSlowTestsWithoutInventingMissingResults，用 xUnit、Vitest 的固定範例驗證排序、同名不同檔、失敗與缺資料。加入可選報告，分開列出最慢案例、測試檔與各階段時間。對照原始結果建立改動前的案例清單、環境及耗時紀錄，標明未完成的階段。

## 2. 用小型假資料驗證平衡報告

- [x] 2.1 [after: 1.2] 先以 Reports_ResolveTheRealBuilder 驗證正式註冊能取得真實產生器，再抽出單份及多配點報告的介面，沿用 BalanceReportService。以結構性變更單獨提交，前後以同一批小型報告比對輸出，確認正式參數不變。
- [x] 2.2 [after: 2.1] 依設計「讓假資料有獨立答案」，先寫 Baseline_RoundTripsEveryProfileWithoutSimulation，給兩種等級和五種配點各自獨立的已知數字。僅在測試工廠注入假報告產生器，透過 EndlessBattle.Tests 的 Testcontainers API 測試儲存、逐組讀回並核對時間與來源。確認十組都能識別，對調兩組會失敗，實際冒險呼叫為零。
- [x] 2.3 [after: 2.2] 先寫 Report_UsesOnlyTheRequestedContentAndOptions，固定其他選項，分別改來源、技能等級與配點，改用測試資料中可辨識的值。以 Testcontainers 執行 AdminReportTests，核對舊基準、內容變更後舊值、缺基準、錯誤參數與無效草稿，確認無額外模擬。
- [x] 2.4 [after: 2.1] 先寫 DuelTotals_HandlesZeroAndKnownTotals，依 design 的手算表驗證零分母與正常數值。對組裝列、經驗換算與敏感度抽出可個別驗證的入口，保留正式演算法。抽取部分以結構性變更單獨提交，前後以既有 DPS、存活回合與經驗驗證比對結果。
- [x] 2.5 [after: 2.4] 先寫 Matchups_CoversEligiblePairsOnceWithoutAdventure，使用含無怪地點的假資料核對各階級職業與合格地點逐組恰好一列。移轉只需職業、配點、技能、單挑或敏感度的案例，逐項比對舊斷言涵蓋範圍並驗證不會呼叫冒險。
- [x] 2.6 [after: 2.3, 2.5] 先寫 Report_OneEncounterUsesRealSkillsAndExperience，以一個職業與一個有效地點跑真實組裝和戰鬥，核對技能、單挑及每小時經驗。固定時間與種子獨立重跑驗證可重現性。用 BalanceReportServiceTests 與 Testcontainers 的 AdminReportTests 確認整條路徑與基準讀寫分開涵蓋，再移除重複的全套計算。

## 3. 縮短其他耗時測試

- [x] 3.1 [after: 1.2] 依設計「優先縮減管理後台的重複畫面操作」，先以 SkillValues_PreserveEffectsAndStrikes 驗證小型 DTO 的轉換與預期欄位。僅移轉 SkillEffect、SkillStrike 中無關介面互動的重複案例。以後台 Vitest 驗證欄位顯示、切換、連動及儲存請求仍由實際畫面涵蓋，核對案例對應表。
- [x] 3.2 [after: 3.1] 先以現有技能上限升到 11 級與 JobForm_SavesProficiencyRequirements 重現慢操作。縮小查詢範圍並等待欄位就緒。以 SkillListPage、JobListPage 在原時限下驗證複製前級、非法加成拒絕儲存、第二個條件職業可選及送出內容，記錄三次時間與失敗情形。
- [x] 3.3 [after: 1.2] 依設計「前端環境與圖片工具各自量測」，先寫 TestEnvironments_RunEachCaseOnce 比對分流前後的測試識別與執行次數。只將確認不使用瀏覽器的邏輯檔移到 Node，隔離 jsdom 設定。以遊戲前端 Vitest 驗證 DOM、Canvas 與純邏輯案例都各跑一次，若無效益保留原設定並記錄結果。
- [x] 3.4 [after: 1.2] 依設計「前端環境與圖片工具各自量測」，先寫 RowSpan_DecodesOnceForManyRows，核對透明列、左右邊界及單次解碼。只在立繪測試內重用同張圖的像素，以圖片工具 pnpm check 驗證頭頂、落腳、位元組一致與超過品質限制拒絕的案例，記錄各自耗時。

## 4. 比對與驗收

- [x] 4.1 [after: 2.6, 3.2, 3.3, 3.4] 先用 CoverageComparison_RejectsUnmappedCases 確認遺漏、重複與新增跳過都會被報出。完成改動前後對照表，依 design 在同條件下列出代表案例三次耗時與中位數、受影響測試群時間、模擬次數和失敗案例。只採納通過斷言且有實測改善的批次。
- [x] 4.2 [after: 4.1] 在未放寬時限、未跳過階段的條件下驗證 SQL、Compose、API 型別、後端、遊戲前端、後台及兩套工具。記錄實際結束碼與分段結果，驗收條件為 ./scripts/check.sh exit code 0。
