## 1. 推進摘要的住宿計數

- [x] 1.1 規格「The summary counts automatic rests」、設計「住宿的三個數字放進推進摘要」（Domain）：`AdvanceSummary` 多 `Rests`、`RestCost`、`RestPenalties`，`AdventureSimulator.Run` 每次自動住宿都累計，事件窗口外的也算。一次一條，先寫失敗測試再實作，測試放 `AdventureSimulatorTests`：`Run_RestsOutsideEventWindow_AreCountedInSummary`（窗口外的收費住宿計入次數與金額、事件裡沒有住宿事件）→ `Run_RestPaidWithExperience_CountsPenalty`（付不起時 `RestCost` 0、`RestPenalties` 1）→ `Run_FreeRests_CountWithoutCost`（Lv 100 以下次數有算、金額 0）。完成時三條都綠、既有的 `AdventureSimulatorTests` 不改斷言而全綠。
- [x] 1.2 [after: 1.1] `summary` 回應多 `rests`、`restCost`、`restPenalties`（`AdvanceSummaryResponse`）。先在 `AdventureEndpointsTests`（Testcontainers）寫失敗測試 `Advance_SummaryIncludesRestCounts`：推進 10 秒後 `summary.rests`、`summary.restCost`、`summary.restPenalties` 都是數字，且 `rests` 等於同一個回應裡 `rest` 事件的數量（10 秒都在事件窗口內，每次住宿都有事件）；再補上對應。完成時該測試綠。

## 2. 遭遇事件的新欄位

- [x] 2.1 [after: 1.1] 規格「Encounter events carry the monster level」、設計「遭遇事件多帶怪物等級與寵物代擋量」的怪物等級：`EncounterEvent` 多 `MonsterLevel`，`encounter` 回應多 `monsterLevel`。先寫 `AdventureSimulatorTests` 的 `Run_Encounter_CarriesMonsterLevel`（內容等級 3 的怪物，遭遇事件等級 3），再寫 `BattleEventResponsesTests` 的 `From_Encounter_IncludesMonsterLevel`；實作讓兩條轉綠。
- [x] 2.2 [after: 2.1] 規格「Encounter events carry the pet's guard for the fight」、設計「遭遇事件多帶怪物等級與寵物代擋量」的代擋量：帶寵物時遭遇事件的 `PetGuard` 等於這一場寵物的代擋量、沒帶時為 null，`encounter` 回應多 `petGuard`。先寫 `AdventureSimulatorTests` 的 `Run_EncounterWithPet_CarriesPetGuard`（第一次代擋事件的 `GuardAfter` 等於 `PetGuard` 減那一下的傷害）與 `Run_EncounterWithoutPet_HasNoPetGuard`，再寫 `BattleEventResponsesTests` 的 `From_Encounter_IncludesPetGuard`；實作讓三條轉綠。

## 3. 世界清單的怪物

- [x] 3.1 規格「The world lists the monsters of each place and sub place」的分類與排序、設計「常見與稀有的判定放 Domain」：新增 Domain 的 `PlaceMonsters`，輸入一個地點的怪物、地點 id 與小地區（可為 null），輸出排序好的清單與 `MonsterFrequency`（遇敵率 0 為 `Common`，其餘 `Rare`）；NPC 與任務怪不列；常見在前、再依等級、再依內容順序；小地區歸屬沿用 `MonsterPool` 的判斷，不重寫一份。測試放新檔 `PlaceMonstersTests`，一次一條：`For_SubPlace_ListsItsMonstersAndGlobalOnes`（用規格範例的 A～G 六隻，驗小地區 0、1 與整個地點三份清單的內容與順序）→ `For_ExcludesNpcsAndMissionMonsters` → `For_EncounterRateAboveZero_IsRare`（遇敵率 0 與 1 各一隻）。完成時三條都綠。
- [x] 3.2 [after: 3.1] 規格「The world lists the monsters of each place and sub place」的 API：`GET /api/world` 每個地點與小地區多 `monsters`（`monsterId`、`name`、`level`、`frequency`），沒有小地區的地點清單放在地點上。先寫 `WorldServiceTests` 的 `GetAsync_ListsMonstersOfEachPlaceAndSubPlace`，再寫 `WorldEndpointsTests`（Testcontainers）的 `World_ListsMonstersWithFrequency`（回應的 `frequency` 是字串 `Common` 或 `Rare`）；實作讓兩條轉綠。另外用正式內容（`backend/content`）量一次 `GET /api/world` 的回應大小，把數字寫在任務完成的回報裡；超過 200 KB 就停下回報，不自行改回應形狀。

## 4. 離開期間報告與 offline 端點

- [ ] 4.1 [after: 1.1, 2.2] 設計「離開期間報告的欄位」的前三項：`AdvanceResult` 多離開期間報告，含 `AwaySeconds`（整秒、不小於 0、不受 24 小時上限影響）、`Capped`、`LevelBefore`。測試放 `AdventureServiceTests`，一次一條：`AdvanceAsync_AfterAnHour_ReportsAwaySeconds`（3600）→ `AdvanceAsync_BeyondTheCap_ReportsCappedWithFullAwaySeconds`（上次結算 108000 秒前：`AwaySeconds` 108000、`Capped` true）→ `AdvanceAsync_NoTimeElapsed_ReportsEmptyOffline` → `AdvanceAsync_LevelsGained_ReportsLevelBefore`。完成時四條都綠、既有的 `AdventureServiceTests` 不改斷言而全綠。
- [ ] 4.2 [after: 4.1] 設計「離開期間報告的欄位」的道具：報告的 `Items` 依道具彙總這次進背包的掉落（角色與傭兵一起，依第一次掉落的順序），`DiscardedItems` 是背包滿丟掉的件數；`summary.drops` 的數字不變。先寫 `AdventureServiceTests` 的 `AdvanceAsync_Drops_AreGroupedByItemInFirstDropOrder`（規格範例：五件掉落、三件放得下 → 鐵礦石 ×2、香菇 ×1、丟掉 2）再實作；完成時該測試綠。
- [ ] 4.3 [after: 4.2] 設計「離開期間報告的欄位」的任務與捕捉：`Missions` 只列這次結算中擊殺進度有增加的任務（`progress`、`required` 是各目標的合計，`targetsMet` 表示每個目標都滿），`Captured` 依怪物彙總並保持捕捉順序；內容裡已經沒有的怪物名稱用 id 代替。先寫 `AdventureServiceTests` 的 `AdvanceAsync_MissionProgress_ListsOnlyAdvancedMissions`（規格情境：15→17/30、8→10/10、另一個沒進度）→ `AdvanceAsync_CapturedPets_AreGroupedByMonster`（飛兔、史萊姆、飛兔 → 飛兔 ×2、史萊姆 ×1）再實作；完成時兩條都綠。
- [ ] 4.4 [after: 4.3, 1.2] 規格「Entering the adventure settles and reports the time away」、設計「offline 與 advance 共用同一次結算」：新增 `POST /api/adventure/offline`，呼叫同一個 `AdventureService.AdvanceAsync`，回應是 advance 的全部欄位加 `offline`（`awaySeconds`、`capped`、`levelBefore`、`items`、`discardedItems`、`missions`、`captured`）。回應裡沒有「要不要顯示」的旗標（設計「10 分鐘門檻放前端」）；advance 的結算與回應不動、回應沒有 `offline`（設計「advance 保留補算能力」）。測試放 `AdventureEndpointsTests`（Testcontainers），一次一條：`Offline_AfterAnHour_ReturnsAdvanceFieldsAndOfflineReport` → `Offline_TwiceAtTheSameMoment_ReturnsEmptyOffline` → `Offline_WithoutCharacter_Returns404CharacterNotFound` → `Advance_HasNoOfflineField`。完成時四條都綠、既有的 `AdventureEndpointsTests` 不改斷言而全綠。

## 5. 產生檔與總檢查

- [ ] 5.1 [after: 4.4, 3.2, 2.2] API 文件與前端型別跟上：`dotnet build` 產生的 `backend/openapi/EndlessBattle.Api.json` 有 `/api/adventure/offline`、離開期間報告的型別、`summary` 的三個住宿欄位、`encounter` 的 `monsterLevel` 與 `petGuard`、世界清單的 `monsters`；在 `frontend` 跑 `pnpm generate:api` 重新產生 `src/api/schema.ts`（不手改）。驗證：`cd frontend && pnpm check` exit code 0，前端的畫面、遊戲狀態與轉換層沒有為了接新欄位而修改（`git diff --stat frontend/src` 只有 `api/schema.ts`；若型別檢查逼得要改別的檔，只改到通過並在回報中列出）。
- [ ] 5.2 [after: 5.1] `./scripts/check.sh` exit code 0（執行時不接 `; echo`，以實際 exit code 判斷）。

## 實作紀錄

- 3.2：正式內容（`backend/content`，21 個地點）的 `GET /api/world` 回應 95,997 bytes（約 94 KiB），低於 200 KB；地點層 375 筆、小地區 712 筆怪物。
