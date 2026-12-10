## 1. 怪物的 experience 欄位（先加欄位，戰鬥還不使用）

- [x] 1.1 現有怪物補上 `experience`（需求「Existing monsters start from the same-level value of the old formula」；設計「現有怪物的初始值」）。`scripts/import-wog45.py` 的怪物輸出加上這個欄位（同一條式子）；`backend/content/monsters.json` 不重跑整個匯入（腳本已過時，重跑會改到其他內容），改用同一條式子只替每隻怪補欄位。完成時：461 隻怪都有 `experience`，史萊姆（Lv 2、物理 19、魔法 15）是 13，NPC 是 0；`git diff backend/content` 只有 `monsters.json`、每隻怪只多一個 `experience`，其他內容逐字不變。驗證：把 diff 摘要（變動檔案數、增刪行數）寫進回報；另把腳本的怪物輸出（指到暫存目錄重跑）與內容檔的 `experience` 逐隻比對一致。
- [x] 1.2 `MonsterDefinition` 有必填的 `Experience`，載入時檢查（需求「Monster experience in the content is validated」；設計「經驗是怪物內容的必填欄位 experience」）。先寫失敗測試 `GameContentTests.怪物缺 experience 載入失敗`、`怪物 experience 為負載入失敗`（訊息含怪物 id 與 `experience`）、`正式內容每隻怪的 experience 等於初始值式子`（用需求的例子表與全部正式怪物比對），再改 `MonsterDefinition`、`JsonGameContent` 的怪物載入，並補 `backend/EndlessBattle.Tests/TestContent/monsters.json` 與測試裡手建的怪物。`MonsterFormula.Baseline` 用同一條式子填 `Experience`。這一步結束時戰鬥仍用舊算式，全部測試綠。 [after: 1.1]

## 2. 經驗改用固定值

- [x] 2.1 打倒怪物的基礎經驗＝怪物的 `experience`（需求「A defeated monster gives its fixed experience」；設計「打倒時的經驗不擲骰、不看玩家等級」「RewardFormulas 的介面」）。先寫失敗測試：`RewardFormulasTests.打倒的經驗就是內容的數字`（`Experience(monster)` 沒有玩家等級與亂數參數），以及 API 層級或 `AdventureSimulatorTests.不同等級打倒同一隻怪經驗相同`（Lv 1 與 Lv 300 的角色、沒有倍率，獎勵事件的 `experience` 都等於怪物的 `experience`）。再改 `RewardFormulas.Experience` 與 `AdventureSimulator`、`MercenarySimulator` 的呼叫端；刪掉 `RewardFormulasTests` 裡驗證舊加乘（等級比、×1.3、×2.5、×0.6、擲骰範圍）的測試。 [after: 1.2]
- [x] 2.2 沒打倒時的部分經驗（需求「Surviving the round limit gives partial experience」；設計「沒打倒時的部分經驗」）。先寫失敗測試 `RewardFormulasTests.超限的部分經驗`，用需求例子表的五列（1000／300／300→160、傷害 900→160、150→40、0→0、13／32／32→2），加一條怪物 HP 0 回 0。再改 `RewardFormulas.TimeoutExperience(monster, damageDealt)` 與兩個呼叫端。 [after: 2.1]
- [x] 2.3 倍率與折扣照舊（需求「Multipliers and discounts apply to the base experience」；設計「倍率與折扣的順序不變」）。寫或更新測試：`AdventureSimulatorTests.經驗密藥乘在固定經驗上`（倍率 1.5、經驗 1000 → 1500；超限不乘）、`MercenarySimulatorTests.傭兵經驗照折扣`（50%、1000 → 500；超限的部分經驗也折）。若現有測試已涵蓋，改成用固定數字斷言並在回報註明是哪幾條。 [after: 2.2]
- [x] 2.4 固定種子測試的預期值（設計「擲骰順序少一擲」）。經驗不再擲骰後，勝場的擲骰變成金錢 → 掉落。逐一修正因此改變預期值的測試（冒險、離線結算、傭兵、API 測試中比對金錢、掉落、升級成長的）；每一類在回報裡寫明「改了哪些斷言、為什麼是少一擲造成的」。經驗的斷言一律改成由怪物的 `experience` 推得的確定值，不留「大於 0」這種寬鬆斷言。完成時 `cd backend && dotnet test` 全綠。 [after: 2.3]

## 3. 後台與試算表

- [x] 3.1 後台怪物紀錄帶 `experience`（需求「Monster records carry experience」）。先寫後端失敗測試 `AdminContentTests.怪物紀錄讀寫保留 experience`（讀出後原樣存回，草稿檔該怪物仍是原數字、其他欄位不變）、`怪物 experience 為負存檔被拒`（錯誤的 `field` 是 `experience`）。再改 `MonsterRecord` 與它的轉換、檢查；`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api_admin.json`，`cd admin && pnpm generate:api` 重新產生 `admin/src/api/schema.ts`（不手改）。 [after: 1.2]
- [x] 3.2 後台怪物表單可以編輯經驗（需求「The monster form edits experience」）。先寫 `MonsterConverter.test.ts`（DTO 的 `experience` 轉成 VO、存檔時轉回）與 `MonsterFormModal.test.tsx`（編輯時顯示現值、改成 20 存檔送出 20；新增時留空顯示必填、不送出）的失敗測試，再改 `admin/src/content/monsters/` 的 `MonsterVo.ts`、`MonsterConverter.ts`、`monsterFormValues.ts`、`MonsterFormModal.tsx`，標籤「經驗」。`cd admin && pnpm check` 通過。 [after: 3.1]
- [x] 3.3 試算表互轉保留新欄位。用新的內容檔跑 `cd tools/content-sheet && pnpm cli export` 再 `pnpm cli import`，確認怪物工作表有 `experience` 欄、`backend/content/*.json` 逐字不變（`git diff --stat backend/content` 沒有輸出）；更新 `tools/content-sheet` 測試資料中的怪物，`pnpm check` 通過。把指令與結果寫進回報。 [after: 1.2]

## 4. 收尾

- [x] 4.1 全 repo 搜尋確認舊算式沒有殘留：`RewardFormulas` 沒有收玩家等級的經驗函式；`TimeoutLevelFactor` 這類只為舊算式存在的常數若不再使用就刪掉。把搜尋指令與結果寫進回報。 [after: 2.4]
- [x] 4.2 實機確認（需求「A defeated monster gives its fixed experience」）。本機起 API 與前端，用一個低等級角色與一個高等級角色各打同一地區數場，攔 `fetch` 比對獎勵事件的 `experience` 與 `backend/content/monsters.json` 中該怪物的數字相同；戰報的「獲得經驗」顯示同一個數字。由主 session 執行。 [after: 4.1, 3.2]
- [x] 4.3 `./scripts/check.sh` exit code 0。 [after: 4.1, 3.2, 3.3]

## 5. 審查後的修正（2026-12-10）

- [ ] 5.1 正式內容的經驗可以手調（需求「The import script fills experience from the same-level value of the old formula」的情境「A hand-tuned value is accepted」）。`JsonGameContentTests.正式內容每隻怪的experience等於初始值式子` 會在第一次調某隻怪的經驗時讓 `check.sh` 失敗，與這個變更的目的相反：刪掉這條對正式內容的比對，初始值式子的例子表（13、9000、167670）改成測 `MonsterFormula` 的基準怪物或保留為式子本身的測試；加一條 `JsonGameContentTests.怪物experience可以不等於初始值式子`（測試內容裡一隻怪的經驗與式子不同，載入成功且數字照內容）。
- [ ] 5.2 後台存怪物時缺 `experience` 被拒（需求「Monster records carry experience」）。比照 `AdminMonsterTests` 裡缺 `level` 的那條，加 `怪物紀錄缺 experience 存檔被拒`：拿掉欄位 → 400、錯誤的 `field` 是 `experience`。預期直接通過（通用的必填檢查），通過就照實回報是補測試。
- [ ] 5.3 重存平衡報告基準（設計「範圍」）。用正式內容跑一次「存為基準」（`PUT /admin/reports/baseline`，或既有測試／腳本使用的同一條路徑），把新的 `backend/balance-baseline/report.json` 提交；回報裡寫幾個地區的「經驗／時」前後對照。 [after: 5.1]
- [ ] 5.4 `./scripts/check.sh` exit code 0。 [after: 5.1, 5.2, 5.3]

## 實機紀錄（2026-12-10，主 session）

- 本機 API（5062），三個測試角色在同一地區（place 1）用 `POST /api/adventure/advance` 逐場打，比對獎勵事件的 `experience` 與 `backend/content/monsters.json`：
  - Lv 17（原 Lv 1）術士與 Lv 62 的角色各約 9 場，遇到同樣的怪（monster-1＝13、monster-3＝6、monster-51＝9、monster-9＝69、monster-226＝12）數字都與內容檔相同，兩個角色彼此相同；0 筆不符。
  - 另一個 Lv 17（原 Lv 1）盜賊 13 場，每場角色經驗的增加量＝獎勵事件的 `experience`＝內容檔的數字。
- 測試角色幾天沒上線，第一次請求先結算離線：8,999 場共 164,148 經驗（平均每場約 18），Lv 1 → 17。所以沒有量到真正 Lv 1 的單場，最低是 Lv 17。
- 沒做：戰報畫面上「獲得經驗」的顯示（前端這次沒有改動，沒有登入畫面去看）；超限的部分經驗與傭兵只由測試涵蓋。
- 另外獨立比對：`monsters.json` 461 隻除了多出 `experience` 之外與改動前逐欄相同；434 隻非 NPC 等於初始值式子、27 隻 NPC 是 0。

