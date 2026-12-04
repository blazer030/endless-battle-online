## Why

冒險頁是最後一個還在舊外殼的畫面，新設計（AdventureFit）需要幾項 API 目前沒有的資料：地點面板要列每個小地區會出現的怪物、怪物名牌要顯示等級、寵物要畫代擋量條，回到冒險頁時要跳「離開期間」摘要。這個變更先把資料補齊，舊的冒險頁照常運作；套新畫面是下一個變更 `adventure-screen`。

使用者 2026-12-05 的決定：每次進冒險頁打一支專用的 API 做離線結算，離開超過 10 分鐘才跳摘要（門檻由前端判斷）；原本的 `POST /api/adventure/advance` 只負責輪詢，不必再帶離線摘要。

## What Changes

- 新增 `POST /api/adventure/offline`：結算上次結算到現在的時間（規則與 advance 完全相同），回應除了 advance 的全部欄位，另外帶 `offline`（離開期間的報告）：離開秒數、是否被 24 小時上限截掉、結算前的等級、進背包的道具清單（名稱與數量）、背包滿丟掉的件數、有進度的任務（名稱、進度、是否打滿）、捕到的寵物（名稱與數量）。
- 推進摘要（`summary`）多三個數字：自動住宿次數、住宿花的金錢、付不起而扣經驗的次數；advance 與 offline 都有。
- `GET /api/world` 的每個地點與每個小地區多一份「會出現的怪物」清單：名稱、等級、常見或稀有。遇敵率（`meet`）為 0 的是常見，其餘是稀有；NPC 與任務怪不列；整個地點都會出現的怪物與全域怪物列進每個小地區。
- 遭遇事件（`encounter`）多怪物等級，以及帶著寵物時這一場的代擋量（代擋量條的上限）。
- 重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`；前端的轉換層與畫面這次不改。
- 沒有推翻裁定彙整的條目：「推進 API 模擬到現在的所有戰鬥，只輸出最後 30 秒的事件、單次最多 24 小時」照舊，offline 沿用同一套。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `adventure-catch-up`: 新增進冒險頁專用的 offline 端點與離開期間報告；推進摘要多住宿的三個數字。
- `monster-encounters`: 世界清單列出每個地點、小地區會出現的怪物與常見／稀有；遭遇事件帶怪物等級。
- `pets`: 遭遇事件帶這一場的寵物代擋量。

## Impact

- Affected specs: `adventure-catch-up`、`monster-encounters`、`pets`（都是修改）
- Affected code:
  - Modified:
    - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
    - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
    - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
    - backend/EndlessBattle.Domain/World/MonsterPool.cs
    - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
    - backend/EndlessBattle.Application/Adventure/AdventureService.cs
    - backend/EndlessBattle.Application/World/WorldService.cs
    - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
    - backend/EndlessBattle.Api/Endpoints/Contracts.cs
    - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
    - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
    - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
    - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
    - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
    - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
    - backend/openapi/EndlessBattle.Api.json
    - frontend/src/api/schema.ts
  - New:
    - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
    - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
    - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - Removed: (none)
- 層與資料夾：Domain、Application、Api、Tests、frontend（只有產生檔 schema.ts）。不碰 Infrastructure、content、db、admin。
