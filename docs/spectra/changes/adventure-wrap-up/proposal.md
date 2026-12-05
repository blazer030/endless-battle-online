## Problem

冒險頁換新設計後留下四個小問題（使用者 2026-12-05 決定先收尾）：

1. 同一場掉落多件時，舞台上飄起來的道具名稱疊在一起，也看不出數量。
2. 主角逃跑後，主角的影子留在原地直到下一場遭遇。
3. 在背包使用經驗膠囊、能力藥水、密藥時，使用前先結算的那段冒險整個被丟掉：離線幾小時後先進背包喝藥，之後進冒險頁不會跳「離開期間」摘要。
4. 住宿或倒下的等待中離開冒險頁再回來（或打開網頁），舞台是空的、沒有倒數牌；等待中換地圖而這次移動沒有新事件時，後端也回不出等待的原因。

## Root Cause

1. `frontend/src/game/stageModel.ts` 的掉落提示只帶名稱，同一件道具各算一筆；`frontend/src/ui/adventure/AdventureStage.css` 的飄字起點相同，只靠 `nth-child` 左右錯開二十幾像素，上下兩件只差約一行字高。
2. 主角影子是 `.adventure-hero` 的兄弟元素，沒有跟 `playerEscaped` 連動。
3. `backend/EndlessBattle.Application/Inventory/InventoryService.cs` 使用前呼叫 `AdvanceAsync`，只取 `.Character`；使用道具的回應（`UseItemResponse`）沒有離開期間的報告，而結算已經把 `LastSettledAt` 推到現在之後，冒險頁再結算時什麼都沒有。
4. 角色只存 `last_settled_at`（下一場最早開始的時刻），不存等待的原因；`POST /api/adventure/offline` 與 `POST /api/adventure/advance` 的回應也不帶剩餘秒數與等待事件，只有移動的回應有。

## Proposed Solution

1. 掉落提示：同一次獎勵裡同一種道具合併成一筆並加總數量，數量大於 1 顯示「名稱 ×N」；每一筆照它在這次獎勵裡的順序排在固定的位置，互不重疊，位置不因別筆消失而跳動。
2. 主角逃跑時影子跟著主角一起消失，下一場遭遇時回來。
3. 使用道具前的結算若產生了離開期間的報告，放進使用道具的回應；前端把它留在 `src/game/` 的遊戲狀態裡，下次進冒險頁時照「離開期間」摘要的既有條件（10 分鐘以上、有戰鬥或傭兵戰報）跳出來，看過就清掉。那段戰鬥的逐步事件不補播（跟移動一樣）。（使用者 2026-12-05 選的做法 A；「只留在前端、重新整理網頁就沒了」是 Claude 的決定。）
4. 角色多存一筆「目前等待的原因」（戰鬥間隔／住宿／倒下後住宿，連同畫出住宿牌需要的資料），結算寫入 `last_settled_at` 時一起寫。`offline`、`advance` 與移動的回應都回剩餘秒數與等待事件：這次結算有就用這次的，沒有就用存下來的。冒險頁收到沒有新事件、但還有剩餘秒數的回應時，顯示對應的牌並從剩餘秒數倒數，倒下的主角維持倒下。（使用者 2026-12-05 選的做法 A：資料庫加欄位。）

## Non-Goals (optional)

- 不補播使用道具前結算的那段戰鬥事件，背包頁也不多顯示結算文字（做法 B、C 未選）。
- 離開期間的報告不存進資料庫；重新整理網頁後不保留。
- 不改等待的秒數、不改結算規則、不改經驗與掉落。
- 怪物不會逃跑，逃跑時怪物與怪物影子照舊留著。
- 帶寵物時主角影子的位置偏移另外處理（只在實作時順手發現才修，不列入驗收）。

## Success Criteria

- 一次獎勵掉落「鐵礦石、鐵礦石、毒蜂的針」時舞台顯示「鐵礦石 ×2」與「毒蜂的針」兩筆，兩筆的位置不重疊。
- 主角逃跑的畫面上沒有主角影子。
- 離開 2 小時後先在背包使用密藥，再進冒險頁，會跳出涵蓋那 2 小時的「離開期間」摘要一次。
- 倒下後還剩 12 秒時離開冒險頁再回來，舞台顯示倒下的主角與從 12 倒數的住宿牌。
- `./scripts/check.sh` exit 0。

## Impact

- Affected specs: `adventure-screen`、`battle-pacing`、`item-use`
- Affected code:
  - Modified: `backend/EndlessBattle.Domain/Adventure/`、`backend/EndlessBattle.Domain/Characters/`、`backend/EndlessBattle.Application/Adventure/`、`backend/EndlessBattle.Application/Inventory/`、`backend/EndlessBattle.Application/World/`、`backend/EndlessBattle.Infrastructure/Persistence/`（scaffold 產生檔與 Repository）、`backend/EndlessBattle.Api/Endpoints/`、`backend/openapi/`、`backend/EndlessBattle.Tests/`、`frontend/src/api/`、`frontend/src/game/`、`frontend/src/ui/adventure/`、`frontend/src/ui/bag/`、`frontend/src/ui/GameScreen.tsx`
  - New: `backend/db/ddl/V000000026__add_character_adventure_wait.sql`
  - Removed: 無
