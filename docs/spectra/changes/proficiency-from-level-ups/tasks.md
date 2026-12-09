## 1. 升級給熟練度（Domain）

- [ ] 1.1 `LevelUp.Apply` 每升一級把熟練度加到現職並回報在 `LevelUpEvent.Proficiency`（設計「每升一級給 400 熟練度，數字放在 Domain 一處」「封頂在升級當下算，升級事件帶實際加上的量」；需求「Every level-up adds proficiency to the current job」）。先寫失敗測試 `LevelUpTests.每升一級加四百熟練度`，再寫 `一次升三級加一千二`，綠了才進下一項。呼叫端傳入現職目前的熟練度、上限與倍率。
- [ ] 1.2 封頂逐級套用、多的不轉給別的職業（需求「Proficiency points stop at the total of the five costs」）。先寫 `LevelUpTests.差一百練滿只加一百`、`練滿後升級加零`、`ProficiencyLevelTests.舊存檔超過合計讀成合計`。
- [ ] 1.3 `JobExperience` 倍率乘在升級給的熟練度上（設計「倍率看升級當下有沒有 JobExperience 加成」；需求「Elixir and lodging of the same kind multiply」）。先寫 `LevelUpTests.倍率表`（1、1.1、1.5、1.65 → 400、440、600、660），再寫 `AdventureSimulatorTests.密藥在開打前到期的升級只給四百`。
- [ ] 1.4 冒險戰鬥不再因為打倒怪物給熟練度，`RewardEvent` 沒有 `JobExperience`，`AdvanceSummary.JobExperience` 改名 `Proficiency` 並等於這段期間升級實際加上的量（需求「Only the last 30 seconds are reported as events」）。先寫 `AdventureSimulatorTests.打二十場沒升級熟練度不變`、`事件窗口外的升級也算進摘要的熟練度`。`JobGain` 只剩 `JobId`、`Proficiency`。
- [ ] 1.5 傭兵戰鬥造成的升級給熟練度、用戰鬥時刻的倍率，`MercenaryRun` 回報這次加上的量；同一次結算冒險的起始熟練度＝原值＋傭兵加上的量（設計「四種升級來源都給熟練度」）。先寫 `MercenarySimulatorTests.傭兵戰鬥升級加四百熟練度`、`AdventureServiceTests.傭兵與冒險同次結算合計封頂`（Testcontainers）。
- [ ] 1.6 任務獎勵與經驗膠囊造成的升級給熟練度，用請求當下的倍率。先寫 `MissionRewardsTests.任務經驗升級加熟練度`、`ConsumableUseTests.膠囊升兩級加八百`，再寫 API 測試確認寫進 `character_job_proficiency`（Testcontainers）。
- [ ] 1.7 一次結算裡的熟練度等級加成仍用結算開始時的值（設計「一次結算裡的熟練度等級加成沿用結算開始時的值」）：寫一條 `AdventureSimulatorTests.結算中途跨過熟練度等級不改這次的加成` 把現況釘住，不改實作。
- [ ] 1.8 轉職後升級的熟練度給新職業、舊職業不變（需求「A job change only changes the job」）。先寫 API 測試 `JobChangeTests.轉職後升級熟練度給新職業`。

## 2. 技能只花金幣

- [ ] 2.1 結構性變更（單獨 commit，前後測試都綠）：把 `SkillService` 裡「用哪個職業的技能點」的判斷集中成一個方法，行為不變，為下一項鋪路。
- [ ] 2.2 學習與升級只扣金幣，請求不收 `jobId`（設計「技能點拿掉，學習與升級只扣金幣」；需求「Learning raises a skill by one level」）。先寫 API 測試 `SkillLearnTests.學第一級只扣金幣`、`升下一級只扣金幣`。
- [ ] 2.3 學過的技能不論現職都能升、沒學過要現職有教（設計「沒學過要現職有教，學過不看職業」；需求「A learned skill can be upgraded in any job」「Jobs choose their skills」）。先寫 `SkillLearnTests.轉職後升級以前學的技能`、`沒學過的別職技能回 WRONG_JOB`、`沒有職業教的已學技能可以升`。
- [ ] 2.4 拒絕原因與順序（需求「Learning rejections and their order」）：先寫 `SkillLearnTests.拒絕原因表`（照 spec 的表逐列）與 `拒絕不改資料`；從 `ErrorCodes` 與學習流程移除 `NOT_ENOUGH_PROFICIENCY`，學習不再回 `NOT_LEARNED`、`JOB_UNKNOWN`（`NOT_LEARNED` 在技能欄位仍保留）。
- [ ] 2.5 技能總覽拿掉技能點欄位（需求「Skill overview lists the current job's skills and other learned skills」「Job list and skill overview report conditions as status」）。先寫 `SkillOverviewTests.沒有技能點欄位`、`金幣不夠時 canLearn 為 false`。
- [ ] 2.6 總覽的 `jobs` 改列「教過已學技能的職業」（設計「技能總覽的其他職業改成「教過已學技能的職業」」；需求「Skill overview lists the jobs that teach learned skills」；移除「Upgrading a learned skill with a previous job's skill points」「Skill overview lists each held job's skills」對應的舊測試）。先寫 `SkillOverviewTests.沒有熟練度紀錄的舊職業仍列出已學技能`、`沒學過技能的舊職業不列出`。
- [ ] 2.7 精通技能的規則不再提技能點（需求「Jobs define five level bonuses and an optional mastery skill」「A job at proficiency level 5 grants its mastery skill」）：更新內容檢查（只檢查金幣為 0）與 `學精通技能回 WRONG_JOB` 的測試斷言。

## 3. 心得書

- [ ] 3.1 心得書加現職熟練度、封頂、不吃倍率，`UseOutcome.SkillPoints` 改名 `Proficiency`（設計「心得書改給現職熟練度，練滿時拒絕使用」；需求「A proficiency book adds proficiency to the current job」）。先寫 `ConsumableUseTests.心得書加熟練度`、`心得書不吃倍率`、`差一百練滿只加一百`。
- [ ] 3.2 現職練滿時拒絕使用並回 `PROFICIENCY_FULL`、不消耗道具（代碼加進 `ErrorCodes`）。先寫 API 測試 `InventoryUseTests.練滿時心得書被拒絕且還在背包`。
- [ ] 3.3 心得書使用前先結算冒險（需求「Character-changing items settle the adventure first」）。先寫 `InventoryUseTests.心得書在未結算的升級之後才加`。
- [ ] 3.4 使用回應帶 `proficiency`、沒有 `skillPoints`（需求「Using an item reports the proficiency it added」）。先寫 `InventoryUseTests.回應的熟練度`（心得書、膠囊升兩級、能力藥三列）。

## 4. 內容與資料庫

- [ ] 4.1 `skills.json` 每一級拿掉 `proficiency`，Domain 技能等級定義拿掉對應欄位，載入時遇到這個鍵失敗（需求「Every level is set separately up to the maximum level」）。先寫 `GameContentTests.技能等級帶 proficiency 載入失敗`，再改正式內容與 `TestContent`。
- [ ] 4.2 怪物拿掉 `jobExperience`：`monsters.json`、`MonsterDefinition`、`RewardFormulas.JobExperience`、`MonsterFormula`、`MonsterCodec`、`scripts/import-wog45.py`、`TestContent`；載入時遇到這個鍵失敗（設計「怪物的 jobExperience 欄位整個拿掉」；需求「Content files use complete names」）。先寫 `GameContentTests.怪物帶 jobExperience 載入失敗`、`正式內容沒有被移除的鍵`。
- [ ] 4.3 新增 `backend/db/ddl/V000000031__drop_job_skill_points.sql`（`ALTER TABLE character_job_proficiency DROP COLUMN skill_points;`），`docker compose up -d` 套用，`./scripts/check-sql.sh` 通過（設計「資料庫刪掉 skill_points 欄位」）。
- [ ] 4.4 `./scripts/scaffold-db.sh` 重新產生 model（不手改），`IJobProficiencyRepository` 只剩 `ListAsync` 與 `AddAsync(characterId, jobId, proficiencyDelta)`，`JobProficiency` 只剩 `JobId`、`Proficiency`。驗證：`dotnet test --filter-class "*JobProficiencyRepositoryTests"`（Testcontainers）通過。
- [ ] 4.5 `tools/content-sheet`：用新的內容檔跑 `pnpm cli export` 再 `import`，確認沒有 `jobExperience`、`proficiency` 欄且內容檔逐字不變；更新測試資料，`cd tools/content-sheet && pnpm check` 通過。

## 5. API 契約

- [ ] 5.1 戰鬥事件與摘要的欄位（設計「API 欄位」；需求「Complete field names in the game API」）：`reward` 沒有 `jobExperience`、`levelUp` 有 `proficiency`、`summary` 有 `proficiency`、角色的 `proficiencies[]` 沒有 `skillPoints`。先寫 API 測試 `AdventureAdvanceTests.升級事件帶熟練度`、`CharacterTests.熟練度清單沒有技能點`。
- [ ] 5.2 `dotnet build` 重新產生 `backend/openapi` 兩份文件，`cd frontend && pnpm generate:api`、`cd admin && pnpm generate:api` 重新產生兩份 `schema.ts`（不手改）；驗證：`./scripts/check.sh` 的 API 文件與型別檢查通過。

## 6. 後台

- [ ] 6.1 `MonsterRecord` 與怪物表單拿掉職業經驗，`SkillRecord` 與技能表單拿掉每一級的技能點（`ProficiencyRequired`）（需求「Structured fields are edited item by item」）。先寫後端 `AdminContentTests.存檔後怪物沒有 jobExperience、技能等級沒有 proficiency`，再寫 admin 的 `MonsterConverter`、`SkillConverter` 測試；存檔錯誤沿用 `{field, message}`。`cd admin && pnpm check` 通過。

## 7. 遊戲前端：資料與文字

- [ ] 7.1 `src/api` 的轉換層讀新欄位（`adventureData`、`skillData`、`characterData`、`inventoryData`），`src/game` 的型別拿掉技能點與 `jobExperience`。先改各 `*Data.test.ts` 的測試資料讓它失敗，再改轉換。
- [ ] 7.2 戰報文字（設計「戰報與結算的文字」；需求「Battle log reports proficiency with the level-up」）。先寫 `battleLog.test.ts` 三條：勝場只有經驗與金錢、升級帶 `熟練度 +400`、練滿的升級不提熟練度。
- [ ] 7.3 離線結算的熟練度列讀 `summary.proficiency`（需求「Offline summary popup」）。先改 `offlineSummary.test.ts`：熟練度 0 不出現、800 顯示 `+800`。
- [ ] 7.4 背包：心得書說明 `效果 熟練度 +N`、使用結果 `熟練度 +N`、`PROFICIENCY_FULL` 顯示 `熟練度已滿`（需求「Item details」「Using an item shows the proficiency it added」）。先寫 `bagText.test.ts`、`inventory.test.ts` 對應測試。
- [ ] 7.5 技能頁的資料與文字（需求「Skills page job switcher」「Skill cards」「Learning from the skills page」）：`characterScreen.ts` 拿掉技能點、職業清單顯示 `已學 L 招`、花費列只有金錢、不足原因只有前置與金錢、學習請求不帶職業。先寫 `characterScreen.test.ts` 與 `SkillsPage.test.tsx` 對應測試。版面先維持現況、只拿掉技能點的元素。

## 8. 遊戲前端：版面（等設計稿）

- [ ] 8.1 **依賴 EBO-design 的設計稿**（design.md「Design Source」尚未填）：設計稿到了先用 `/spectra-ingest` 把版本號與數值表補進 design.md，再照稿調整技能頁切換列與職業清單、技能卡花費列、戰報升級行、離線結算、背包心得書的版面。驗證：以 390×624 與 390×780 實機截圖對照設計稿；樣式不寫測試。

## 9. 驗證

- [ ] 9.1 全 repo 搜尋確認沒有殘留（不含 `docs/`、migration 歷史檔）：指技能點的 `skillPoints`／`SkillPoints`／`skill_points`／`enoughProficiency`／`NOT_ENOUGH_PROFICIENCY` 與怪物的 `jobExperience` 都搜不到；戰鬥用 SP（`SkillCostKind.SkillPoints`、`ReduceSkillPointsEffect`、補給 SP）與 `BuffKind.JobExperience` 保留。把搜尋指令與結果寫進回報。
- [ ] 9.2 平衡報告的基準沒有因為這次變更改變（報告不含熟練度）；若有變動，回報原因後才更新基準。驗證：`dotnet test --filter-class "*BalanceReport*"` 通過。
- [ ] 9.3 實機：新角色打到升級，戰報升級行出現 `熟練度 +400`、角色頁熟練度增加；技能頁沒有技能點、學一招只扣金幣；用心得書加熟練度；喝技能熟練手冊後升級給 600。逐項截圖。
- [ ] 9.4 `./scripts/check.sh` exit code 0。
