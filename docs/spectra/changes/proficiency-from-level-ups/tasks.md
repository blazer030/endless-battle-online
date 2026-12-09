## 1. 升級給熟練度（Domain）

- [x] 1.1 `LevelUp.Apply` 每升一級把熟練度加到現職並回報在 `LevelUpEvent.Proficiency`（設計「每升一級給 400 熟練度，數字放在 Domain 一處」「封頂在升級當下算，升級事件帶實際加上的量」；需求「Every level-up adds proficiency to the current job」）。先寫失敗測試 `LevelUpTests.每升一級加四百熟練度`，再寫 `一次升三級加一千二`，綠了才進下一項。呼叫端傳入現職目前的熟練度、上限與倍率。
- [x] 1.2 封頂逐級套用、多的不轉給別的職業（需求「Proficiency points stop at the total of the five costs」）。先寫 `LevelUpTests.差一百練滿只加一百`、`練滿後升級加零`、`ProficiencyLevelTests.舊存檔超過合計讀成合計`。
- [x] 1.3 `JobExperience` 倍率乘在升級給的熟練度上（設計「倍率看升級當下有沒有 JobExperience 加成」；需求「Elixir and lodging of the same kind multiply」）。先寫 `LevelUpTests.倍率表`（1、1.1、1.5、1.65 → 400、440、600、660），再寫 `AdventureSimulatorTests.密藥在開打前到期的升級只給四百`。
- [x] 1.4 冒險戰鬥不再因為打倒怪物給熟練度，`RewardEvent` 沒有 `JobExperience`，`AdvanceSummary.JobExperience` 改名 `Proficiency` 並等於這段期間升級實際加上的量（需求「Only the last 30 seconds are reported as events」）。先寫 `AdventureSimulatorTests.打二十場沒升級熟練度不變`、`事件窗口外的升級也算進摘要的熟練度`。`JobGain` 只剩 `JobId`、`Proficiency`。
- [x] 1.5 傭兵戰鬥造成的升級給熟練度、用戰鬥時刻的倍率，`MercenaryRun` 回報這次加上的量；同一次結算冒險的起始熟練度＝原值＋傭兵加上的量（設計「四種升級來源都給熟練度」）。先寫 `MercenarySimulatorTests.傭兵戰鬥升級加四百熟練度`、`AdventureServiceTests.傭兵與冒險同次結算合計封頂`（Testcontainers）。
- [x] 1.6 任務獎勵與經驗膠囊造成的升級給熟練度，用請求當下的倍率。先寫 `MissionRewardsTests.任務經驗升級加熟練度`、`ConsumableUseTests.膠囊升兩級加八百`（從升級事件的 `Proficiency` 合計驗證），再寫 API 測試確認寫進 `character_job_proficiency`（Testcontainers）。
- [x] 1.7 一次結算裡的熟練度等級加成仍用結算開始時的值（設計「一次結算裡的熟練度等級加成沿用結算開始時的值」）：寫一條 `AdventureSimulatorTests.結算中途跨過熟練度等級不改這次的加成` 把現況釘住，不改實作。
- [x] 1.8 轉職後升級的熟練度給新職業、舊職業不變（需求「A job change only changes the job」）。先寫 API 測試 `JobChangeTests.轉職後升級熟練度給新職業`。

## 2. 技能只花金幣

- [x] 2.1 結構性變更（單獨 commit，前後測試都綠）：把 `SkillService` 裡「用哪個職業的技能點」的判斷集中成一個方法，行為不變，為下一項鋪路。
- [x] 2.2 學習與升級只扣金幣，請求不收 `jobId`（設計「技能點拿掉，學習與升級只扣金幣」；需求「Learning raises a skill by one level」）。先寫 API 測試 `SkillLearnTests.學第一級只扣金幣`、`升下一級只扣金幣`。
- [x] 2.3 學過的技能不論現職都能升、沒學過要現職有教（設計「沒學過要現職有教，學過不看職業」；需求「A learned skill can be upgraded in any job」「Jobs choose their skills」）。先寫 `SkillLearnTests.轉職後升級以前學的技能`、`沒學過的別職技能回 WRONG_JOB`、`沒有職業教的已學技能可以升`。
- [x] 2.4 拒絕原因與順序（需求「Learning rejections and their order」）：先寫 `SkillLearnTests.拒絕原因表`（照 spec 的表逐列）與 `拒絕不改資料`；從 `ErrorCodes` 與學習流程移除 `NOT_ENOUGH_PROFICIENCY`，學習不再回 `NOT_LEARNED`、`JOB_UNKNOWN`（`NOT_LEARNED` 在技能欄位仍保留）。
- [x] 2.5 技能總覽拿掉技能點欄位（需求「Skill overview lists the current job's skills and other learned skills」「Job list and skill overview report conditions as status」）。先寫 `SkillOverviewTests.沒有技能點欄位`、`金幣不夠時 canLearn 為 false`。
- [x] 2.6 總覽的 `jobs` 改列「教過已學技能的職業」（設計「技能總覽的其他職業改成「教過已學技能的職業」」；需求「Skill overview lists the jobs that teach learned skills」；移除「Upgrading a learned skill with a previous job's skill points」「Skill overview lists each held job's skills」對應的舊測試）。先寫 `SkillOverviewTests.沒有熟練度紀錄的舊職業仍列出已學技能`、`沒學過技能的舊職業不列出`。
- [x] 2.7 精通技能的規則不再提技能點（需求「Jobs define five level bonuses and an optional mastery skill」「A job at proficiency level 5 grants its mastery skill」）：更新內容檢查（只檢查金幣為 0）與 `學精通技能回 WRONG_JOB` 的測試斷言。

## 3. 心得書移除

- [x] 3.1 拿掉消耗品種類 `ProficiencyBook`（設計「心得書功能移除，種類 ProficiencyBook 整個拿掉」；需求「No item gives proficiency or skill points」）。先寫失敗測試 `JsonGameContentTests.道具帶 ProficiencyBook 載入失敗`（訊息含 `items.json` 與道具 id），再拿掉 `ConsumableKind.ProficiencyBook`、`ConsumableUse` 的分支、`UseOutcome.SkillPoints`、`JsonGameContent` 的 `usesAmount` 判斷；測試內容的 `test-job-notes` 與用到它的測試（`InventoryServiceTests`、`ConsumableUseTests`、`JsonGameContentTests` 的清單）一併移除。
- [x] 3.2 正式內容（設計「任務要交的三本改成材料，其餘 21 本移除」）：先寫 `JsonGameContentTests.正式內容沒有心得書種類`（沒有 `ProficiencyBook`、21 個被移除的 id 不是道具、沒有怪物掉落它們、`item-1855`／`item-1859`／`item-1860` 是材料、任務 258～260 的交付道具都存在），再改 `backend/content/items.json` 與 `monsters.json`（只刪瘟疫殭屍、墓地亡靈、幽靈史萊姆掉心得書的那一筆）。改完用 `git diff --stat` 確認只動到這兩個檔、`missions.json` 沒變。
- [x] 3.3 留下的三本不能用、任務照常收：先寫 API 測試 `InventoryUseTests.材料心得書回 NOT_USABLE 且還在背包`、`MissionCompleteTests.交兩本舞者心得書完成任務 258`（用正式內容或在測試內容加對應的材料與任務）。
- [x] 3.4 存檔裡被移除的道具不列出（設計「存檔裡被移除的道具沿用既有做法」）：先確認有沒有既有測試涵蓋 `InventoryRepository.ToEntry` 對未知道具回 null；沒有就補一條 `InventoryRepositoryTests.內容沒有的道具不列出`（Testcontainers）。不改實作。
- [x] 3.5 本機資料檢查（不改資料）：對本機資料庫查 `character_inventory` 裡 24 本心得書各有幾列，回報數字；有角色持有留下的三本時，開背包確認它們出現在材料分頁、材料分頁超過容量時畫面與 API 沒有出錯。發現問題先回報，不自行處理。
- [x] 3.6 `scripts/import-wog45.py`：`d_type` 6 的道具裡三本任務用的輸出成材料，其餘用 `gaps.exclude` 排除、不輸出它們的掉落；拿掉 `gaps.note` 裡心得書加目前職業的說明。驗證：腳本的既有測試或 `--dry-run` 輸出裡沒有 `ProficiencyBook`。
- [x] 3.7 `POST /api/inventory/use` 回應拿掉 `skillPoints`（設計「API 欄位」）。先寫 API 測試 `InventoryUseTests.回應沒有技能點欄位`。

## 4. 內容與資料庫

- [x] 4.1 `skills.json` 每一級拿掉 `proficiency`，Domain 技能等級定義拿掉對應欄位，載入時遇到這個鍵失敗（需求「Every level is set separately up to the maximum level」）。先寫 `GameContentTests.技能等級帶 proficiency 載入失敗`，再改正式內容與 `TestContent`。
- [x] 4.2 怪物拿掉 `jobExperience`：`monsters.json`、`MonsterDefinition`、`RewardFormulas.JobExperience`、`MonsterFormula`、`MonsterCodec`、`scripts/import-wog45.py`、`TestContent`；載入時遇到這個鍵失敗（設計「怪物的 jobExperience 欄位整個拿掉」；需求「Content files use complete names」）。先寫 `GameContentTests.怪物帶 jobExperience 載入失敗`、`正式內容沒有被移除的鍵`。
- [x] 4.3 新增 `backend/db/ddl/V000000031__drop_job_skill_points.sql`（`ALTER TABLE character_job_proficiency DROP COLUMN skill_points;`），`docker compose up -d` 套用，`./scripts/check-sql.sh` 通過（設計「資料庫刪掉 skill_points 欄位」）。
- [x] 4.4 `./scripts/scaffold-db.sh` 重新產生 model（不手改），`IJobProficiencyRepository` 只剩 `ListAsync` 與 `AddAsync(characterId, jobId, proficiencyDelta)`，`JobProficiency` 只剩 `JobId`、`Proficiency`。驗證：`dotnet test --filter-class "*JobProficiencyRepositoryTests"`（Testcontainers）通過。
- [x] 4.5 `tools/content-sheet`：用新的內容檔跑 `pnpm cli export` 再 `import`，確認沒有 `jobExperience`、`proficiency` 欄且內容檔逐字不變；更新測試資料，`cd tools/content-sheet && pnpm check` 通過。

## 5. API 契約

- [x] 5.1 戰鬥事件與摘要的欄位（設計「API 欄位」；需求「Complete field names in the game API」）：`reward` 沒有 `jobExperience`、`levelUp` 事件有 `proficiency`、`summary` 有 `proficiency`、角色的 `proficiencies[]` 沒有 `skillPoints`。先寫 API 測試 `AdventureAdvanceTests.升級事件帶熟練度`、`CharacterTests.熟練度清單沒有技能點`。
- [x] 5.2 升級回報在 Domain 加總（設計「升級回報放在會升級的回應上」；需求「Responses that gain levels carry a level-up report」）。先寫 `LevelUpReportTests.沒升級是 null`、`三級的成長與熟練度相加`、`練滿時熟練度為零`，再寫 `跨過熟練度等級帶前後等級`、`這次練滿帶奧義名稱`、`職業沒有奧義時名稱為 null`、`早已練滿前後都是五`；`AdventureSimulatorTests.事件窗口外的升級也在回報裡`、`MercenarySimulatorTests.傭兵造成的升級併進回報`。熟練度等級用 `ProficiencyLevel.Of`，奧義由職業的 `MasterySkillId` 查名稱。
- [x] 5.3 四個回應帶 `levelUp`：`POST /api/adventure/advance`、`/offline`、`/api/inventory/use`（頂層只算道具給的、結算那段在 `offline.levelUp`）、`/api/missions/complete`，欄位照規格的表（含 `jobId`、`jobName`、`proficiencyLevelBefore`、`proficiencyLevelAfter`、`masterySkillName`）。先寫 API 測試 `AdventureOfflineTests.升三級的回報等於角色前後的差`、`InventoryUseTests.膠囊的回報與結算的回報分開`、`MissionCompleteTests.獎勵升級帶回報`，並比對 `levelUp.proficiency` 與 `summary.proficiency`、`levelAfter − levelBefore` 與 `levelsGained` 一致。Api 只轉欄位。
- [x] 5.4 `dotnet build` 重新產生 `backend/openapi` 兩份文件，`cd frontend && pnpm generate:api`、`cd admin && pnpm generate:api` 重新產生兩份 `schema.ts`（不手改）；驗證：`./scripts/check.sh` 的 API 文件與型別檢查通過，`ConsumableKind` 的列舉沒有 `ProficiencyBook`。 [after: 5.5]
- [x] 5.5 戰鬥的 `levelUp` 事件多帶 `jobName`、`proficiencyLevelBefore`、`proficiencyLevelAfter`、`masterySkillName`（設計「同一場戰鬥的升級合成一格，固定分行」；需求「Complete field names in the game API」）。這是補已完成的 1.1：`LevelUpEvent` 當時只加了 `Proficiency`。先寫 `LevelUpTests.事件帶熟練度等級前後`（3,800 加 400 → 0、1）、`這一級練滿帶奧義名稱`（49,800 → 200、4、5、不屈）、`練滿後的事件前後都是五且沒有奧義`、`職業沒有奧義時名稱為 null`，再寫 API 測試 `AdventureAdvanceTests.升級事件帶職業與熟練度等級`（照規格 scenario「A level-up event that completes the job」）。等級用 `ProficiencyLevel.Of`、奧義由職業的 `MasterySkillId` 查名稱，跟 5.2 的升級回報共用同一段計算；Api 只轉欄位。[after: 5.2]

## 6. 後台

- [x] 6.1 `MonsterRecord` 與怪物表單拿掉職業經驗，`SkillRecord` 與技能表單拿掉每一級的技能點（`ProficiencyRequired`）（需求「Structured fields are edited item by item」）。先寫後端 `AdminContentTests.存檔後怪物沒有 jobExperience、技能等級沒有 proficiency`，再寫 admin 的 `MonsterConverter`、`SkillConverter` 測試；存檔錯誤沿用 `{field, message}`。`cd admin && pnpm check` 通過。
- [x] 6.2 後台道具表單拿掉 `ProficiencyBook`（`admin/src/content/items/ItemVo.ts`、`itemLabels.ts`；設計「心得書功能移除，種類 ProficiencyBook 整個拿掉」）。先改 `ItemConverter` 或表單的測試（種類清單沒有「熟練手冊」），再改程式；草稿目錄有帶這個種類的舊檔時回報後再處理。`cd admin && pnpm check` 通過。

## 7. 遊戲前端：資料與文字

- [x] 7.1 `src/api` 的轉換層讀新欄位（`adventureData`、`skillData`、`characterData`、`inventoryData`、任務的轉換），`src/game` 的型別拿掉技能點、`jobExperience`、`ProficiencyBook`，加上升級回報（四個回應的 `levelUp`，null 轉成沒有）。先改各 `*Data.test.ts` 的測試資料讓它失敗，再改轉換。
- [x] 7.2 戰報文字（設計「戰報與結算的文字」「同一場戰鬥的升級合成一格，固定分行」；需求「Battle log reports proficiency with the level-up」）。先寫 `battleLog.test.ts`：勝場只有經驗與金錢、不提熟練度；再逐列寫規格例子「level-up entries」的六列——連續的 `levelUp` 事件合成一筆，回傳等級行（`升級！Lv 10`／`升級！Lv 3 → 15`）、成長的兩組項目（`HP`、`SP` 一組，四項能力一組，0 不列，千分位）、`熟練度 +N`（合計 0 時沒有）、熟練度等級行（跨級才有；練滿寫 `Max`、有奧義接 `，習得奧義「不屈」`、並標成練滿）；再寫 `兩場各自升級是兩筆`。合併與文字都放 `src/game/`，現有的 `describeGrowth` 改成回傳項目（它只有這一處用到）。[after: 5.5, 7.1]
- [x] 7.3 離線結算拿掉等級行與熟練度列（需求「Offline summary popup」）。先改 `offlineSummary.test.ts`：升三級的回應沒有 `Lv 9 → 12`、沒有熟練度列，「獲得」只有經驗與金錢。
- [x] 7.4 背包拿掉心得書（需求「Item details」）：`inventory.ts`、`bagText.ts` 移除 `ProficiencyBook` 與「技能點」文字，`itemUseResultLines` 不再有技能點那一行、膠囊那一行不再接「，升級了！」（需求「Item actions」「Opening a box shows a result popup」）；材料沒有效果列與「使用」。先改 `bagText.test.ts`、`inventory.test.ts`、`bag.test.ts` 對應的測試資料。
- [x] 7.5 技能頁的資料與文字，照設計稿 v138（design.md「Design Source」的表；需求「Skills page job switcher」「Skill cards」「Learning from the skills page」）：`characterScreen.ts` 拿掉技能點、職業清單顯示 `現職` 或 `已學 L 招`、花費列只有金錢、不足原因只有前置與金錢、學習請求不帶職業；切換列拿掉技能點與分隔線、空位不放東西。先寫 `characterScreen.test.ts` 與 `SkillsPage.test.tsx` 對應測試；樣式不寫測試，以 390×624 與 390×780 實機截圖對照 `.design-work/shots/cf2-skills*.png`。

## 8. 升級彈窗與戰報的升級分頁

- [x] 8.1 戰報的升級改成自己的種類並加「升級」分頁（設計「戰報的升級行有自己的種類與分頁」；需求「Battle log」）。先寫 `battleLog.test.ts`：升級那一筆是 `level` 種類、不論幾行都只算一筆（200 筆上限照筆算）；`logLinesForTab` 選 `level` 只剩升級、選 `trigger` 沒有升級、選 `all` 都在。再寫 `AdventureLog.test.tsx`：四個分頁依序是 全部／掉落／觸發／升級，點「升級」只列升級那幾筆，每一筆的各行各自成行。[after: 7.2]
- [x] 8.2 升級彈窗元件（需求「Level-up popup」；設計「升級彈窗的出現時機」）：冒險、背包、任務共用，證書紙、一個「確定」，按外面也關；把回報轉成顯示用資料的函式放 `src/game/`（不 import React、Pixi）。先寫 `src/game` 的測試：規格「proficiency section」例子的六列逐列對；成長 0 的格子是 `+0` 且標成淡色。再寫元件測試：三級的回報顯示 `Lv 9 → 12`、六格與 `戰士熟練度`、`獲得 +1,200`、`等級 Lv 1 → Lv 2`；按「確定」關閉。[after: 7.1]
- [x] 8.3 冒險畫面（需求「Level-up popup follows the offline summary」「An offline report from using an item is shown on entering the adventure」）：「離開期間」彈窗關掉後，那份回報有 `levelUp` 才開升級彈窗；留存的回報帶著自己的 `levelUp`，兩份連著時順序是 結算一 → 升級一 → 結算二 → 升級二；沒有「離開期間」彈窗或一般結算（`advance`）都不開。先寫 `AdventureScreen` 的測試：規格這兩條需求的 scenario 各一條（結算後開、沒升級不開、短暫離開不開、看著戰鬥不開、留存回報帶升級的順序）。[after: 8.2]
- [x] 8.4 背包（需求「Level-up popup after an item gives levels」）：使用成功且頂層 `levelUp` 不是 null 時開升級彈窗、不出提示；是 null 時照舊提示、不開彈窗，`offline.levelUp` 跟著留存的離線結算走。先寫 `BagScreen` 的測試三條（對應規格三個 scenario）。[after: 8.2]
- [x] 8.5 任務板（需求「Level-up popup after completing a mission」）：完成任務有回報時，等待層拿掉後開在任務單上，任務單的「升到 LvN」不動。先寫 `MissionsScreen` 的測試一條。[after: 8.2]
- [x] 8.6 一場連升多級在舞台與戰報只算一次（設計「同一場戰鬥的升級合成一格，固定分行」；需求「Battle log reports proficiency with the level-up」「Level-up entries carry an icon and a band」）。先寫 `src/game` 的測試（`battlePlayback`／`stageModel` 對應的測試檔）：Lv 3 的角色一場後接 12 個 `levelUp` 事件，舞台只有一個升級演出、狀態欄的等級從 3 直接到 15、沒有中間的等級，摘要扣掉已播出的級數仍正確（`skippedGain` 照事件數算）。再寫 `AdventureLog.test.tsx`：播放中加進來的升級那一筆帶「剛加進來」標記、原本就在的沒有；依序點「升級」「觸發」「全部」後沒有任何一筆帶標記；掉落與觸發行沒有 icon。[after: 8.1]

## 9. 遊戲前端：版面

- [x] 9.1 升級彈窗、離線結算與戰報分頁的版面照設計稿 v139、v140（design.md「Design Source」的表與示意狀態；需求「Level-up popup」「Offline summary popup」「Battle log」）：升級彈窗的紙、標題、等級、六格兩欄、熟練度段、按鈕；離線結算拿掉等級列與熟練度列後其餘不變；戰報四個分頁（升級那一格的樣式在 9.2）。色碼一律用 `theme.css` 的變數（數值相同的既有變數優先，沒有才新增）。樣式不寫測試；驗證：390×624 與 390×780 實機截圖對照 `.design-work/shots/cmp-lv1.png`、`cmp-lvtab.png`、`cmp-lvtab780.png`、`av-offFull.png`、`cmp-baglv.png`，五個示意狀態（lvFull、lvMastery、lvMaxed、lvBoost、膠囊升級）各一張。[after: 8.1, 8.3, 8.4, 8.5]
- [x] 9.2 戰報升級那一格的版面照設計稿 v142、v143（design.md「Design Source」的「戰報的升級行」兩張表；需求「Level-up entries carry an icon and a band」「Battle log reports proficiency with the level-up」）：用 `cd tools/assets && pnpm cli design <分類> <名稱> .design-work/out/lv-arrow.png` 把金箭頭轉進 `frontend/src/assets/`；一格一個底帶、一個 18×18 icon，四種行的字色與字重、成長行兩組只在組間換行；`theme.css` 新增 `--adventure-log-level`、`--adventure-log-level-mastery`、`--adventure-log-level-band-rgb`、`--adventure-log-level-icon-shadow-rgb`（升級彈窗的「習得奧義」改用 `--adventure-log-level-mastery`）；`timings.ts` 新增 `LEVEL_LINE_BAND_MS = 600`、`LEVEL_LINE_ICON_POP_MS = 400`，動畫只在剛加進來的那一格播一次、`prefers-reduced-motion: reduce` 不播。樣式不寫測試；驗證：390×624 與 390×780 實機截圖對照 `.design-work/shots/cmp-lvfinal.png`、`cmp-lvrows780.png`、`cmp-lvrows624.png`，並逐格截圖確認動畫只播一次（剛出現、0.25 秒、結束後、切分頁回來）。[after: 8.6, 9.1]

## 10. 驗證

- [x] 10.1 全 repo 搜尋確認沒有殘留（不含 `docs/`、migration 歷史檔）：指技能點的 `skillPoints`／`SkillPoints`／`skill_points`／`enoughProficiency`／`NOT_ENOUGH_PROFICIENCY`、怪物的 `jobExperience`、`ProficiencyBook`、`PROFICIENCY_FULL` 都搜不到；戰鬥用 SP（`SkillCostKind.SkillPoints`、`ReduceSkillPointsEffect`、補給 SP）與 `BuffKind.JobExperience` 保留。把搜尋指令與結果寫進回報。
- [x] 10.2 平衡報告的基準沒有因為這次變更改變（報告不含熟練度）；若有變動，回報原因後才更新基準。驗證：`dotnet test --filter-class "*BalanceReport*"` 通過。
- [x] 10.3 `README.md` 功能列表拿掉心得書；`tools/content-sheet` 用新內容再跑一次 `export`／`import` 確認逐字不變。
- [x] 10.4 實機（逐項截圖，過場逐格看）：新角色打到升級，戰報多一格升級（`升級！Lv N`、成長、`熟練度 +400` 各一行，有 icon 與底帶，剛出現時動畫播一次、切分頁回來不重播）、出現在「升級」分頁、不在「觸發」分頁、沒有跳彈窗，角色頁熟練度增加；低等級角色到高等級地點一場連升多級時戰報只有一格 `升級！Lv a → b`、舞台只演一次；跨過熟練度等級那一場多一行 `{職業}熟練度 Lv x → Lv y`；離開超過 10 分鐘回來，「離開期間」沒有等級行與熟練度列、關掉後跳升級彈窗且數字等於角色前後的差；跨過熟練度等級時彈窗有「等級 Lv x → Lv y」；用經驗膠囊升級只跳升級彈窗、沒有提示條，沒升級時提示沒有「升級了」；完成有經驗獎勵的任務升級時彈窗開在任務單上；技能頁沒有技能點、學一招只扣金幣；喝技能熟練手冊後升級給 600；留下的三本心得書在材料分頁、沒有「使用」。
- [ ] 10.5 `./scripts/check.sh` exit code 0。

## 11. 審查後的修正

審查（2026-12-09，後端與前端各一份）沒有 blocker；下列是測試沒釘住的接線與殘留。每一條先確認「把實作改壞時新測試會失敗」再收。

- [x] 11.1 任務完成與膠囊的熟練度寫入再封頂一次，並補測試（需求「Every level-up adds proficiency to the current job」；設計決定「封頂在升級當下算，升級事件帶實際加上的量」）：API 測試「現職已練滿的角色完成任務升級 → `levelUp.proficiency` 0、資料庫熟練度不變」「現職已練滿的角色用膠囊升級 → 同上」；熟練度的寫入（任務、道具兩條路徑）比照 `AdventureService`，在鎖內對讀到的現值用 `ProficiencyLevel.Gain` 再封一次，資料庫不會超過五級門檻合計。
- [x] 11.2 任務與膠囊路徑的倍率接線補測試（需求「Elixir and lodging of the same kind multiply」；設計決定「倍率看升級當下有沒有 JobExperience 加成」）：API 測試「熟練密藥生效中完成任務升一級 → 600」「住宿 ×1.10 生效中用膠囊升一級 → 440」「密藥加住宿 → 660」（任一路徑）。把 `MissionService` 傳的倍率改成 1、或 `LevelUpProficiencyService.ReadAsync` 不看住宿時，這些測試要失敗。 [after: 11.1]
- [x] 11.3 傭兵戰鬥用「戰鬥時刻」的倍率補測試（需求「Elixir and lodging of the same kind multiply」）：`MercenarySimulatorTests` 加一條——密藥在兩場傭兵戰鬥之間到期，前一場造成的升級拿 600、後一場拿 400；再一條傳入住宿拿 440。把 `fightAt` 改成 `now` 時要失敗。
- [ ] 11.4 `summary.levelsGained` 含傭兵戰鬥造成的升級（設計決定「API 欄位」：摘要與 `levelUp` 回報的數字一致）：有傭兵升級的結算，`summary.levelsGained` 等於 `levelUp.levelAfter − levelUp.levelBefore`；改掉 `AdventureServiceTests.傭兵與冒險同次結算合計封頂` 裡 `LevelsGained == 1` 的斷言並補一條 API 測試比對兩者。先讀前端與戰報摘要行（「升了 N 級」）用到 `levelsGained` 的地方，確認改後文字仍正確。
- [x] 11.5 膠囊在結算之後才讀熟練度的順序補測試（需求「Responses that gain levels carry a level-up report」）：未結算的戰鬥會讓熟練度跨過一級門檻時，膠囊回報的 `proficiencyLevelBefore` 是結算後的等級。把 `ReadAsync` 移到結算之前時要失敗。 [after: 11.1]
- [ ] 11.6 冒險畫面把升級組交給舞台的接線補測試（需求「Battle log reports proficiency with the level-up」；任務 8.6 的補強）：在 `AdventureScreen` 層，Lv 3 的角色一場接 12 個 `levelUp` 事件，舞台的「升級！」只出現一次、狀態欄 Lv 3 直接變 15、HP／SP 補滿。把播放項目的處理退回只取 `kind === "event"` 時要失敗。
- [ ] 11.7 `levelUpRows` 的測試資料改成像真的 API（需求「Battle log reports proficiency with the level-up」）：熟練度跨級發生在中間某一個事件（之前的事件 before＝after＝起始等級）；加一列「奧義在第一個事件、後面的事件是 0、5→5、null」（game-api-contract 的情境 A level-up event that completes the job）；補「兩場各自升級」的文字斷言（`升級！Lv 3 → 5` 與 `升級！Lv 6`），經由實際分組的路徑；`battleLog` 裡單一事件的 `levelUp` 分支若在播放中走不到就刪掉，連同只測它的測試。
- [ ] 11.8 戰報列的 key 穩定補測試（需求「Level-up entries carry an icon and a band」；設計風險「戰報列的 key 不穩定時動畫會重播」）：`AdventureLog` 加入新行前後，同一筆升級的 `<li>` 是同一個 DOM 節點。把 key 改成陣列索引時要失敗。
- [ ] 11.9 後台表單補「沒有這個欄位」的斷言（需求「Structured fields are edited item by item」）：一般怪物表單沒有「職業經驗」輸入、技能等級表單沒有「所需熟練度」輸入。
- [ ] 11.10 清掉殘留（結構性，一個 commit）：過期註解與文字——`Api/Endpoints/Contracts.cs` 的 JobId 與「以前當過的職業」註解、`InventoryService` 的「技能點」、`MasterySkill` 的「金幣或技能點」、`RewardFormulas` 留下的孤兒註解、`JsonGameContent` 錯誤訊息裡的「心得書」、`SkillOverview` 註解、`SkillEndpointsTests` 的「技能點」、`BattleEvents` 與 `BattleEventResponses` 重複的 `Proficiency` 註解、`frontend/src/api/client.ts` 的 jobId 註解、`characterScreen.ts`／`skillOverview.ts` 註解與 `SkillsPage` 的 `aria-label="當過的職業"`；已用不到的 `NOT_LEARNED` 對應與 `LearnConditionText.notLearned`；前端沒人讀的 VO 欄位（`ItemUseVo.levelsGained`、`OfflineReport.levelBefore`，若 11.4 後仍沒人讀）；`LearnCheck.Teaches` 改名成表達「職業允許（有教或已學）」的名字；`MissionService`、`InventoryService` 裡裝 `LevelUpProficiency` 的變數 `levelUps` 改名。
- [ ] 11.11 把會藏住漏傳的預設參數拿掉（結構性，一個 commit；設計決定「四種升級來源都給熟練度」）：`LevelUp.Apply`、`AdventureSimulator.Run`、`MercenarySimulator.Run`、`MissionRewards.Apply`、`UseContext` 的熟練度、倍率、奧義名稱參數改成必填，呼叫端（含測試）明確傳值。 [after: 11.5]
- [ ] 11.12 `./scripts/check.sh` exit code 0（在機器負載低的時候跑；`AdminReportTests.Baseline_PutThenGet…` 若仍只因逾時失敗，回報該次的負載與單跑結果）。 [after: 11.10, 11.11]
