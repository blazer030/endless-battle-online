## Context

冒險頁要從舊外殼換成 AdventureFit 的新畫面，分兩個變更：這個變更只補後端資料，下一個變更 `adventure-screen` 才套畫面。這樣舊的冒險頁在兩個變更之間照常運作，後端也能先各自驗證。

現況（2026-12-05 讀程式確認）：

- `AdventureService.AdvanceAsync` 結算上次結算到現在的時間（最多 24 小時），事件只留最後 30 秒開始的場次，其餘彙總成 `AdvanceSummary`。除了 `POST /api/adventure/advance`，移動（`WorldService.MoveAsync`）、改冒險設定（`CharacterService`）、喝密藥（`InventoryService`）也先呼叫它結算。
- `AdvanceSummary` 有場數、勝敗、膠著、逃跑、經驗、金錢、熟練度、升級數、施放數、進背包的掉落件數、用掉的補給數、任務進度次數、捕捉數；沒有住宿的次數與花費，也沒有道具清單、任務名稱、捕捉的怪物名稱。
- `AdventureService.StoreDropsAsync` 已經拿得到每一件掉落放不放得進背包（`DropApplier.Apply` 的 `Discarded`），`StoreMissionProgressAsync` 已經比對結算前後的任務進度，`AdventureRun.Captured` 有這次捕到的寵物。
- `GET /api/world`（`WorldService.GetAsync`）每個地點回小地區、推薦等級、禁區、鑰匙數、通行到期；沒有怪物。
- `EncounterEvent` 有怪物 id、名稱、HP，沒有等級；帶寵物時有寵物名稱與怪物 id，沒有這一場的代擋量（`PetCombatant.Guard`），只有每次代擋後的 `GuardAfter`。
- 遇敵規則（`MonsterPool.Candidates`）：擲 0～100，遇敵率 `Meet` 不高於擲出值的怪物入選，所以 `Meet` 0 的怪物每次都入選。內容 461 隻怪物裡 `Meet` 0 的有 278 隻（實測 `backend/content/monsters.json`）。

使用者的決定（2026-12-04、12-05）：地點面板列怪物，只分「常見」「稀有」，不做「精英」；每次進冒險頁打一支 API 做離線結算，離開超過 10 分鐘才跳摘要；技能冷卻數字與推薦等級校正這次不做。

硬規則：會動到產生檔 `frontend/src/api/schema.ts`，一律用 `pnpm generate:api` 產生、不手改；`backend/openapi/EndlessBattle.Api.json` 由 `dotnet build` 產生。不涉及內容檔、資料表、scaffold 產生檔、admin 路由。不需要 migration。

## Goals / Non-Goals

**Goals:**

- 提供 `adventure-screen` 需要、目前沒有的資料：離開期間報告、各小地區的怪物清單、怪物等級、寵物這一場的代擋量。
- 既有的 `POST /api/adventure/advance` 回應只增不減，舊冒險頁不用改就能繼續運作。

**Non-Goals:**

- 不改前端的畫面、遊戲狀態與轉換層（`frontend/src/api/adventureData.ts`、`worldData.ts` 等）；新欄位由 `adventure-screen` 接上。
- 不做技能剩餘冷卻回合（內容 76 招沒有一招有冷卻，使用者決定之後有需要再補）。
- 不調整 `world.json` 的推薦等級，也不改「推薦／偏難／偏易」的判定（等平衡完成後再調，已記在 `.spectra/todos.json`）。
- 不做「精英」分類。
- 不處理延後清單「改設定、喝密藥時先結算的那段戰鬥不會播放」：那段時間照舊在當下結算掉，不會出現在下一次 offline 的報告裡。
- 不把 10 分鐘門檻放進後端或 `GET /api/public/settings`。

## Decisions

### offline 與 advance 共用同一次結算

`POST /api/adventure/offline` 呼叫同一個 `AdventureService.AdvanceAsync`，結算規則一行都不分岔；差別只在回應多一個 `offline`。`AdvanceResult` 多一個離開期間報告（下一節），兩個端點各自決定要不要輸出。

替代方案：另寫一個只回摘要、不回事件的結算方法。否決，因為進冒險頁之後還是要有最後 30 秒的事件才能馬上開始播放，分兩支會變成進頁面要連打兩次、而且第二次沒有東西可播。

### 離開期間報告的欄位

`AdvanceResult.Offline` 是一筆 Application 層的紀錄，由 `AdventureService` 在既有的寫入流程裡順手組出來：

- `AwaySeconds`：`now − LastSettledAt` 的整秒數（無條件捨去、不小於 0、不受 24 小時上限影響）。
- `Capped`：經過時間超過 `AdventureSimulator.MaxSimulatedSeconds`。
- `LevelBefore`：讀到角色時的等級（傭兵帶回的升級也算在這次結算裡）。
- `Items`、`DiscardedItems`：從 `StoreDropsAsync` 已有的掉落順序與 `Discarded` 旗標彙總，傭兵與角色的掉落一起算；`summary.drops` 的定義不變（只算角色自己進背包的件數，裁定彙整第 6 條）。
- `Missions`：結算前（`KillCounter.Track` 的結果）與結算後（`AdventureRun.Missions`）逐一比對，目標進度有增加的才列。
- `Captured`：`AdventureRun.Captured` 依怪物彙總，名稱取內容裡的怪物名稱。

什麼都沒結算的三種情況（沒有經過時間、角色被送出已移除的地區、時鐘倒退）回空的報告。

### 10 分鐘門檻放前端

後端只回 `awaySeconds`，要不要跳摘要由前端比對自己的常數（`adventure-screen` 會把它放在 `frontend/src/motion/timings.ts`）。門檻是呈現上的決定，不是遊戲規則，之後要調不必動後端。

### advance 保留補算能力

使用者 2026-12-05 確認：advance 不用再處理離線結算，離線結算由專用的端點負責，端點叫 `POST /api/adventure/offline`。做法：離開期間的報告只有 offline 會回；`adventure-screen` 進頁面與分頁回到前景一律先打 offline，advance 只在輪詢時用。advance 本身的結算行為與回應不拿掉——移動、改設定、喝密藥都靠同一個 `AdvanceAsync` 先結算，輪詢失敗重試時兩次輪詢也可能隔很久，拿掉補算會丟進度；差別在 advance 不帶報告、畫面不靠它做離線摘要。

### 住宿的三個數字放進推進摘要

`AdventureSimulator.Run` 在每次自動住宿時累計次數、花費與扣經驗的次數（不論事件有沒有保留），放進 `AdvanceSummary` 的 `Rests`、`RestCost`、`RestPenalties`。放在摘要而不是離開期間報告，是因為它跟場數、經驗一樣是模擬器數出來的數字，advance 也用得到。

### 常見與稀有的判定放 Domain

新增 `PlaceMonsters`（`backend/EndlessBattle.Domain/World/`）：給一個地點的怪物（`IGameContent.MonstersOf` 的結果，已含全域怪物）、地點 id 與小地區（可為 null），回傳排序好的清單，每筆帶 `MonsterFrequency`（`Common`／`Rare`）。「屬不屬於這個小地區」沿用 `MonsterPool` 現有的判斷，不另寫一份；NPC 與任務怪排除。`WorldService` 只負責對每個地點與小地區呼叫它。

門檻用「`Meet` 等於 0 才是常見」：`Meet` 0 的怪物每次遇敵都在候選裡，`Meet` 大於 0 的要擲到才出現。設計稿（AdventureFit 產生器）用的也是同一條。

### 遭遇事件多帶怪物等級與寵物代擋量

`EncounterEvent` 多 `MonsterLevel`（內容的等級）與 `PetGuard`（帶寵物時是 `PetCombatant.Guard`，沒帶是 null）；`EncounterEventResponse` 對應多 `monsterLevel`、`petGuard`。每場寵物重新建立、代擋量不帶到下一場，所以放在遭遇事件上就是這一場代擋量條的上限。

## Implementation Contract

**行為**

- `POST /api/adventure/offline`（需要登入、掛在既有的 `/api/adventure` 群組）：結算與 advance 相同；回應 `AdventureOfflineResponse` 含 advance 回應的全部欄位（`events`、`summary`、`eventsCoverAll`、`character`、`mercenary`、`areaPassExpiresAt`）加上 `offline`。
- `offline` 的形狀：

```json
{
  "awaySeconds": 3600,
  "capped": false,
  "levelBefore": 9,
  "items": [{ "itemId": "item-12", "name": "鐵礦石", "quantity": 2 }],
  "discardedItems": 0,
  "missions": [{ "missionId": "mission-3", "title": "草原清掃", "progress": 10, "required": 10, "targetsMet": true }],
  "captured": [{ "monsterId": "monster-9", "name": "飛兔", "quantity": 1 }]
}
```

- `summary`（advance 與 offline）多 `rests`、`restCost`、`restPenalties`。
- `GET /api/world`：每個地點與每個小地區多 `monsters`，每筆 `{ "monsterId", "name", "level", "frequency" }`，`frequency` 是字串 `Common` 或 `Rare`（API 已用 `JsonStringEnumConverter`）。
- `encounter` 事件多 `monsterLevel`（整數）與 `petGuard`（整數或 null）。
- `POST /api/adventure/advance` 的回應沒有 `offline`，其餘欄位照舊。

**失敗情況**

- offline 沒有角色：404 `CHARACTER_NOT_FOUND`；角色在結算期間被別的請求改過：409 `CONCURRENT_UPDATE`；未登入：401。都沿用 advance 現有的處理，不新增錯誤代碼。
- 內容裡已經沒有的怪物（捕捉清單）或任務：名稱用 id 代替，不丟例外（比照傭兵戰報對被移除怪物的處理）。

**驗收**

- 三份規格差異裡的每個情境都有對應的測試（Domain、Application 或 Api 層，Api 測試用 Testcontainers）。
- `backend/openapi/EndlessBattle.Api.json` 有 `/api/adventure/offline`、`OfflineReportResponse`（或同義名稱）與上述新欄位；`frontend/src/api/schema.ts` 由 `pnpm generate:api` 重新產生。
- `./scripts/check.sh` exit code 0；前端的測試不需要為了新欄位改斷言（轉換層只取用它認得的欄位），如果型別檢查因為產生的型別而失敗，只修到通過為止、不接新欄位。

**範圍**

- 在範圍內：Domain（模擬器的住宿計數、`PlaceMonsters`、遭遇事件欄位）、Application（`AdvanceResult.Offline`、`WorldService` 的怪物清單）、Api（offline 端點、回應型別）、測試、兩個產生檔。
- 不在範圍內：前端畫面與轉換層、內容檔、資料表、admin、技能冷卻、推薦等級。

## Risks / Trade-offs

- [`GET /api/world` 變大] 每個小地區都帶怪物清單，回應會比現在大很多（現在沒有量過；461 隻怪物分進 21 個地點、最多各 4 個小地區，整個地點都會出現的怪物會重複出現在每個小地區）→ 實作完用正式內容量一次回應大小，寫進任務的驗證；地圖只在打開時讀一次，不在輪詢路徑上。如果超過 200 KB 再回報，改成地點層只列一次、小地區只列 id。
- [offline 與 advance 同時送出] 兩個請求依角色版本排隊，後到的 409；前端現在對 409 的處理是忽略、等下一次輪詢 → `adventure-screen` 要保證 offline 回來之前不啟動輪詢。
- [改設定、喝密藥吃掉離開時間] 這兩個動作先結算但不回報，之後的 offline 只看得到那之後的時間 → 列為 Non-Goal，延後清單原條目保留。
