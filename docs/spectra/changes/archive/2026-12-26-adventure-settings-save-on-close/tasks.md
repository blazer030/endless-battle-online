## 1. 按下只改畫面

- [x] 1.1 按 ＋／− 後數值立刻改變，面板開著時不結算、不送設定（規格「Adventure settings sheet」情境「A press sends nothing」）。先在 frontend/src/ui/adventure/AdventureSettings.test.tsx 寫失敗測試 `AdventureSettings_Press_ChangesTheValueAndSendsNothing`（自動住宿 HP 30 按 ＋ → 顯示 35%，`settle` 與 `updateSettings` 都沒被呼叫），再改 `AdventureSettings` 的按鈕處理。現有測試 `AdventureSettings_PressAdvancesFirstThenSendsTheWholeSettings`、`AdventureSettings_PlaysTheBattlesAdvancedBeforeSaving`、`AdventureSettings_AdvanceConflict_StillSaves`、`AdventureSettings_BeforeOfflineSettles_WaitsForItInsteadOfAdvancing` 驗的是「先結算再送整份設定」，這一項先不刪，在 1.2 把觸發點從按下改成關閉。步進與上下限的測試（`AdventureSettings_LimitsDisableTheButtons` 與「Steps」例子）維持通過。

## 2. 關閉時存一次

- [x] 2.1 [after: 1.1] 有改動時關閉面板會先結算、再送一次整份設定，回應回來才關（情境「Closing saves once」）。先寫失敗測試 `AdventureSettings_Close_SavesOnceWithEveryChange`（存好的值 自動用藥 HP 15、自動住宿 HP 30、逃跑 HP 20；自動用藥 HP 按 ＋ 七次、逃跑 HP 按 − 一次、按 × → `settle` 一次、之後 `updateSettings` 一次，內容是 50／30／15，其餘欄位不變；回應前 `onClose` 沒被呼叫、回應後呼叫一次並以回應的角色呼叫 `onCharacterChange`），再實作。同時把 1.1 提到的四條舊測試改成由關閉觸發（先結算後送出、結算的戰鬥照常進播放佇列、結算衝突仍然存、離線結算未完成時等它而不是另外結算），測試名稱跟著改成描述關閉；`AdventureSettings_SavedValueSurvivesReopeningAndTheNextSave` 改成「存好後重開顯示新值，下一次關閉送出的其餘欄位仍是存好的值」。
- [x] 2.2 [after: 2.1] 點暗處關閉走同一條路；沒有改動（含改了又改回原值）時直接關、不送請求（情境「Closing without a change sends nothing」）。先寫失敗測試 `AdventureSettings_CloseWithoutAChange_SendsNothing`（自動住宿 HP 30 按 ＋ 再按 −、點暗處 → `onClose` 立刻呼叫，`settle` 與 `updateSettings` 都沒被呼叫），再實作。
- [x] 2.3 [after: 2.1] 存失敗時面板不關、五個門檻回到上次存好的值並顯示失敗彈窗（情境「A failed save reverts」）。把 `AdventureSettings_FailedSave_RevertsAndShowsTheFailure` 改成：逃跑 HP 20→30、自動用藥 HP 15→25、按 ×、請求沒到伺服器 → 面板還在、兩個值回到 20% 與 15%、彈窗「連線失敗」、`onClose` 沒被呼叫；帶已知原因代碼時顯示 `settingsErrorMessage` 的文字。先讓它失敗再實作。
- [x] 2.4 [after: 2.1] 存的等待照共用規則：0.2 秒內回應不出墨點、超過 0.45 秒才出（規格「Waiting and failures」情境「A quick save shows no ink dots」）。把現有驗「按一下的等待」的測試改成由關閉觸發；沒有這條測試就新增 `AdventureSettings_QuickSaveOnClose_ShowsNoInkDots`。面板標題區的註解「按一下就存」改成現況。

## 3. 驗證

- [x] 3.1 [after: 2.2, 2.3, 2.4] 實機確認：`cd frontend && pnpm dev` 開冒險畫面，開設定連按 ＋ 七次，每一下數值立刻變；Network 面板在按的期間沒有請求，按 × 後只有一次結算與一次設定更新；重新整理後數值是剛才存的。結果寫在回報裡。
- [x] 3.2 [after: 3.1] `./scripts/check.sh` exit code 0。

## 4. 審查後補的修正

- [x] 4.1 設定面板開著時，背後的控制項（地點列、回城鎮、技能格、設定齒輪）滑鼠與鍵盤都操作不到，所以改過的值不會因為從背後離開而不見（規格「Adventure settings sheet」情境「The controls behind the sheet cannot discard a change」）。現況（Codex 審查 2026-12-26，主 session 已對照程式確認）：`AdventureSheet` 的暗幕只擋得住點擊，鍵盤 Tab 仍能走到 `AdventureScreen` 的地圖、技能格與回城鎮鈕，按下去會把面板換掉或卸載而不經過關閉時的存檔。先寫失敗測試 `AdventureScreen_SettingsOpen_ControlsBehindAreInert`（開設定、改一個值後，舞台上面板以外的控制項都在帶 `inert` 的容器裡，或以同等方式驗證不可聚焦、不可啟動），再實作；做法由實作決定（背後容器加 `inert`，或面板內鎖住焦點），但不可改成「卸載時偷偷存檔」。地圖與技能欄位面板用同一個 `AdventureSheet`，一併套用沒有壞處，但不是這一項的驗收條件。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
