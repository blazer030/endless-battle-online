## Context

冒險頁（`adventure-screen`、`battle-pacing` 已封存）留下四個小問題，使用者 2026-12-05 決定先收尾。現況（讀程式確認，未實機重現）：

- 掉落：`DropResult(ItemId, Name, Quantity, Discarded)`，模擬器每件都是 Quantity 1，同一種道具可能出現兩筆；前端 `stageModel` 的掉落提示只有名稱；`useStageMarks` 讓第 n 件延後 n × `DropFloatIntervalMilliseconds` 出現、各留 3 秒；`AdventureStage.css` 的 `.adventure-drops span` 起點相同、用 `nth-child` 左右錯開。
- 逃跑：只有主角會逃（`EscapeEvent`），`stageModel` 設 `playerEscaped`，`.adventure-hero--escaping` 讓主角跑出去；主角影子 `.adventure-shadow--hero` 是兄弟元素、沒有狀態。
- 使用道具：`ConsumableUse.SettlesFirst`（經驗膠囊、能力藥水、密藥）為真時 `InventoryService` 先 `AdvanceAsync`，只取 `Character` 與 `SettledAt`。前端只有冒險頁會呼叫 `offline`／`advance`。
- 等待：`AdventureWait.SecondsLeft(settledUntil, now)`、`AdventureWait.Closing(events)` 只有移動（`WorldService`）在用；角色只存 `last_settled_at`。等待中再結算時 `AdventureService` 走「沒有經過時間」的分支，回空事件。前端收到空事件不動舞台，離開冒險頁後 `playback.lastWait` 也沒了。

## Goals / Non-Goals

**Goals:**

- 掉落名稱看得清楚、看得出數量。
- 逃跑後影子不留在原地。
- 背包使用道具不再吞掉「離開期間」摘要。
- 任何時候進冒險頁，還在等待就看得到正確的牌與倒數。

**Non-Goals:**

- 不補播使用道具前結算的戰鬥事件；背包頁不加結算文字。
- 離開期間的報告不進資料庫。
- 不改等待秒數、結算規則、經驗與掉落。
- 不處理帶寵物時主角影子的位置。

## Decisions

### 掉落提示在前端合併同種道具

合併放在 `src/game/` 建掉落提示的地方：同一個獎勵事件裡沒被丟棄的掉落依道具編號合併、數量相加，順序照第一次出現的順序。提示帶名稱、數量、在這次獎勵裡的序號。後端事件與戰報不改（戰報照舊逐筆寫「獲得 名稱 ×N」）。位置由序號決定（CSS 變數），不用 `nth-child`，所以別筆消失時不會跳位。相鄰兩筆同時在畫面上時文字框不得重疊；實際的錯開方式（上下階梯或左右）由實作決定，在 430 寬（舞台 1.1 倍）下實機確認。樣式不寫測試，合併與「名稱 ×N」的文字寫測試。

### 主角影子跟著逃跑狀態

`playerEscaped` 為真時主角影子加上逃跑狀態並淡出，時長沿用主角逃跑動畫用的同一個變數；下一場遭遇、住宿、NPC 把 `playerEscaped` 設回假時影子回來。樣式不寫測試，只測影子有沒有那個狀態。

### 使用道具的回應帶離開期間的報告，前端保留到進冒險頁

`InventoryService` 使用前的結算改成取得跟 `POST /api/adventure/offline` 同一份離開期間的報告與結算摘要（同一個計算，不另寫一套），放進 `ItemUseResult` 與 `UseItemResponse` 的新欄位 `offline`（沒有先結算的道具為 `null`）。前端轉成 Vo 後交給 `GameScreen` 層保存的一個純 TS 狀態（放 `src/game/`），冒險頁進場時取出：

- 保存的那份符合既有的摘要條件（離開 10 分鐘以上、有戰鬥或傭兵戰報）才保存，不符合就丟掉。門檻判斷用冒險頁現有的同一個函式。
- 已經有一份保存著、又來一份符合條件的：保留離開時間較長的那一份（不合併；連喝兩瓶藥時第二次的離開時間幾乎是 0，不會符合條件）。
- 冒險頁進場的 `offline` 回應自己也符合條件時，先顯示保存的那份，關掉後再顯示這次的；不符合時只顯示保存的那份。顯示過就清掉。
- 登出時清掉。

不存資料庫：重新整理網頁會遺失這份摘要，使用者接受的是「下次進冒險頁照常跳摘要」，這個限制是 Claude 的決定，已告知使用者。

### 等待的原因存在角色上

新增 migration `V000000026__add_character_adventure_wait.sql`，在 `characters` 加可為空的欄位記錄目前等待的種類與畫出牌子需要的資料（至少：種類 interval／rest、住宿是否因倒下、住宿牌會顯示的其他欄位——以 `RestEvent` 與前端住宿牌實際用到的為準，實作時先讀 `RestEvent` 與 `stageAfterMove` 再定欄位）。只加欄位，不用 `DROP`、`TRUNCATE`。照專案流程：加 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 寫測試與程式。

- 寫入：`AdventureService` 每次結算寫 `LastSettledAt` 時，一併寫入這次結算最後的等待（`AdventureWait.Closing(events)` 的來源事件；被 30 秒視窗濾掉的也要算，以整段結算真正的最後一個等待為準）。結算沒有經過時間（還在等待中）時不改。
- 讀出：Domain 提供從存下來的資料還原等待事件的函式（規則放 Domain）。`AdvanceResult` 與 `MoveResult` 的等待事件＝這次結算回報的事件裡的最後一個等待；沒有就用存下來的；剩餘秒數為 0 時兩者都不回。
- 舊資料欄位是空的：剩餘秒數仍照 `LastSettledAt` 回，等待事件為空，前端照既有規則顯示「下一場」牌。

### offline 與 advance 的回應也回等待

`AdvanceResponse` 與 `AdventureOfflineResponse` 加 `waitSecondsLeft`（數字）與 `waitEvent`（可為空），意義與 `MoveResponse` 相同。前端 `AdvanceVo` 加同名欄位。冒險頁：回應沒有任何事件且 `waitSecondsLeft > 0` 時，比照移動後的處理——`playback.waitUntil`、舞台用 `stageAfterMove(waitEvent, secondsLeft)` 顯示牌子與倒下的主角；有事件時照舊播放，不看這兩個欄位。進場時若同時要跳離開期間摘要，倒數照常在背後進行。

### 掉落提示不分格，從同一處等速飄起

**Supersedes**: adventure-wrap-up / 掉落提示在前端合併同種道具（只取代其中「位置由序號決定」的部分；合併與「名稱 ×N」不變）

2026-12-05 實作後發現：位置由序號決定時，一次交出很多筆會往下排到狀態框後面；改成位置循環使用也不行——飄字會往上掃過別的格子，在狀態框以上的空間裡沒有任何格距能避免交疊（EBO-dev 實機與推導確認）。改成全部從同一處出現、依固定間隔一筆接一筆、上升段等速，速度要讓前一筆在下一筆出現前已升過一個字高以上；筆數再多也不往下長。提示不再帶序號或位置。

## Implementation Contract

- **行為**：
  - 一次獎勵裡同種道具合併成「名稱 ×N」（N 為 1 時只有名稱），各筆從同一處依序等速飄起、同時在畫面上的互不重疊、都在狀態框上方。
  - 主角逃跑後主角影子不可見，直到下一場遭遇、住宿或 NPC。
  - `POST /api/inventory/use` 的回應多 `offline`：使用前有先結算時是跟 `POST /api/adventure/offline` 的 `offline` 同形狀的報告（含結算摘要需要的欄位，形狀以現有 `AdventureOfflineResponse` 的 `offline` 與 `summary` 為準，實作時決定是一個物件帶兩者或兩個欄位，兩支 API 用同一組 DTO）；沒有先結算的道具為 `null`。
  - `POST /api/adventure/offline`、`POST /api/adventure/advance` 的回應多 `waitSecondsLeft`、`waitEvent`；`PUT /api/world/location` 的 `waitEvent` 在這次移動沒有新事件時改回存下來的等待。
  - 冒險頁進場或回到前景：還在等待就顯示對應的牌並倒數，倒下後住宿顯示倒下的主角；有保存的離開期間報告就跳摘要一次。
- **資料**：`characters` 新增的欄位只由結算寫入；scaffold 產生檔不得手改；Application 與 Domain 只看 Domain 型別。OpenAPI 與 `frontend/src/api/schema.ts` 重新產生。
- **失敗時**：使用道具失敗照舊（不保存任何報告）。存下來的等待資料無法還原（空或不認得的值）時當成沒有，回 `waitEvent: null`，不報錯。
- **驗收**：tasks 各項列的測試；`./scripts/check.sh` exit 0；實機確認四個情境（見 tasks 第 5 組）。
- **範圍**：只動提案 Impact 列的地方。不改旅館、傭兵、掉落機率、戰報文字。

## Risks / Trade-offs

- 離開期間報告只留在前端記憶體：喝藥後重新整理或關掉網頁就看不到那份摘要。要完全不漏得把報告存進資料庫，這次不做。
- 30 秒視窗：最後的等待事件可能不在回報的事件裡，所以寫入時要用整段結算的最後一個等待，不能只看回報的事件；測試要涵蓋長時間結算。
- 使用道具的結算改走離開期間報告的計算，要確認對角色狀態的結果與原本 `AdvanceAsync` 完全相同（`item-use` 既有測試不得改斷言）。
- 加欄位後 `check.sh` 的 scaffold／model 檢查與 Testcontainers 測試都會用到新 migration。
