## Context

戰鬥事件的 `atSeconds` 是伺服器結算用的真實時間：`AdventureSimulator` 用它決定一段時間內打幾場，前端 `battlePlayback` 照它播放。現況（`backend/EndlessBattle.Domain/Battle/BattleTiming.cs`、`WogBattle.cs`）：

- 一回合固定 0.8 秒。喝補給、逃跑、雙方出手前的技能都在回合開頭同一瞬間；先攻在回合開頭、後攻晚 0.4 秒、寵物晚 0.76 秒；回合結束的技能與持續傷害和寵物同一瞬間；連打的每一下平均分在 0.4 秒內。
- 遭遇事件和第一回合同一瞬間，所以第一下就打倒時，怪物一出現就倒下。
- 一場佔 `Rounds × 0.8` 秒，場與場隔 2 秒；自動住宿等 5 秒、倒下後 15 秒（`Hotel.Rest`）。
- 前端 `AdventureRoundMilliseconds = 800`，出手、被打、技能牌、印章發光都用它當長度。

使用者 2026-12-05 試玩後的要求（原話要點）：「動作之間還是要有些停頓，不然一下就把整場對戰跑完」「一個動作可能可以用 0.5 秒的時間計算」「我是比較傾向動作愈多 時間就會愈長」「開始對戰到第一步出手也要一點點延遲」「正常打完也會有 5 秒的間隔，有住宿的話 10 秒，死掉的話 20 秒」「掛機的戰鬥場次少是可以透過調整經驗和掉落改善，所以我覺得問題不大」。

## Goals / Non-Goals

**Goals:**

- 一場戰鬥裡每個動作各佔 0.5 秒，照發生的順序一個接一個；動作多的回合比較長。
- 遭遇後 1 秒才有第一個動作。
- 場與場隔 5 秒；住宿等 10 秒、倒下後 20 秒。
- 冒險頁以一個動作為長度的動畫改成 0.5 秒，第一下就打倒時看得到怪物出現再倒下。
- 擲骰順序與結果完全不變。

**Non-Goals:**

- 不調經驗、金錢、掉落（結算變慢造成的收益下降，之後另外處理）。
- 不改傭兵的結算（`MercenarySimulator` 不用 `BattleTiming`）。
- 不改 30 秒的事件窗口、24 小時上限、輪詢間隔。
- 不做精靈圖動作、技能冷卻顯示、推薦等級校正。
- 既有事件的欄位不改，只有 `atSeconds` 的數值變；新增一種間隔事件。

## Decisions

### 戰鬥內用一個往前走的時鐘，每個動作佔 0.5 秒

`WogBattle.Run` 內用一個時鐘取代「回合開頭＋固定位移」。時鐘從開場延遲開始；每記下一個「動作」事件，事件的 `AtSeconds` 是當下的時鐘，然後時鐘加 `BattleTiming.ActionSeconds`（0.5）。`RoundEvent` 的時間是那一回合開始時的時鐘，不佔時間。

算一個動作（各佔 0.5 秒）：

| 事件 | 說明 |
| --- | --- |
| `PotionEvent` | 回合開頭喝補給 |
| `EscapeEvent` | 逃跑成功 |
| 出手前、回合結束時記下的每一個 `SkillEvent` | 主角與怪物都算；沒有留下事件的常駐技能不算 |
| 持續傷害的每一個 `SkillEvent` | 該回合有才算 |
| 一次出手（`AttackEvent`） | 連打是一個技能、整次出手算一個動作：各下平均分在這 0.5 秒內（3 下＝+0、+0.167、+0.333），下一個動作仍晚 0.5 秒；被暈眩那一次（`Stunned`）也算一個 |
| `PetGuardEvent` | 取代怪物那一下的 `AttackEvent`，就是那一下 |
| `PetAttackEvent` | 寵物出手 |

不佔時間（和前一個動作同一個時間）：命中後觸發的技能（嗜血）的 `SkillEvent`、`DefeatEvent`、之後的報酬／升級／任務／捕捉事件。`TimeoutEvent` 的時間是最後一個動作結束時的時鐘。

使用者 2026-12-05 確認：連打算一個動作（「是一個技能」）、暈眩算一個動作。連打各下平均分在 0.5 秒內是 Claude 的決定（沿用現況在半回合內平均分的做法，畫面仍看得出打了幾下）。

取代的舊裁定：v2 設計文件（`docs/superpowers/specs/2026-10-21-wog-remake-design.md`）「前端以固定節奏播放（1 回合約 0.8 秒）」；裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）「逃跑……`EscapeEvent` 的時刻是該回合開頭，推進時間計入那一回合」——逃跑仍在回合開頭、喝完補給後判定，但改成佔一個動作的時間，不再計入一整個固定回合。

### 開場延遲 1 秒

`BattleTiming.EncounterLeadSeconds = 1`。遭遇事件在 0 秒，第一回合的 `RoundEvent` 與第一個動作在 1 秒。使用者只說「一點點延遲」，1 秒是 Claude 的決定：0.5 秒在輪詢回來、怪物圖淡入時仍可能看不到。NPC 遭遇沒有戰鬥，不加開場延遲。

### 一場的長度由 `BattleOutcome` 帶回

`BattleOutcome` 加 `DurationSeconds`：最後一個動作結束時的時鐘（含開場延遲）。`AdventureSimulator` 的 `cursor` 改成加 `outcome.DurationSeconds + BattleTiming.FightIntervalSeconds`，不再用 `Rounds × SecondsPerRound`。`SecondsPerRound` 與 `WogBattle` 的兩個位移常數刪除。報酬等事件的時間維持「最後一個戰鬥事件的時間」（現況 `fightEnd` 的算法不變）。

### 間隔與住宿

`FightIntervalSeconds = 5`、`RestWaitSeconds = 10`、`RestWaitWhenDeadSeconds = 20`。

一場結束後（報酬與升級都算完）：角色的狀態符合住宿條件（`RestRules.ShouldRest`）時，住宿從戰鬥結束那一刻開始，不先等 5 秒；否則等 5 秒才有下一個遭遇。住宿等完直接判斷下一場，也不再加 5 秒。所以打完到下一隻怪物出現：一般 5 秒、要住宿 10 秒、倒下 20 秒——這就是使用者說的「正常打完 5 秒、有住宿 10 秒、死掉 20 秒」。NPC 遭遇後一樣隔 5 秒。

Supersedes：本文件原先寫「一場之後固定加 5 秒，住宿的 10／20 秒另計」（倒下會變成 25 秒）。2026-12-05 EBO-design 出「下一場」倒數牌時定為「倒下直接進 20 秒的休息牌」，對照使用者原話後改成上面的算法；已完成的任務 2.1、2.2 由任務 6.1 補正。

### 等下一場的 5 秒由後端說

使用者 2026-12-05：「打倒後的 5 秒可以像住宿或死掉會有一個提示做倒數」。加一種事件 `IntervalEvent(AtSeconds, WaitSeconds)`：`AdventureSimulator` 每次套用 5 秒間隔時發一個，`AtSeconds` 是那一場結束的時刻（遭遇時間＋`DurationSeconds`；NPC 遭遇則是遭遇的時刻），`WaitSeconds = 5`。接著要住宿時沒有間隔，也就沒有這個事件。事件跟著它那一場一起取捨（30 秒窗口以整場為單位）。前端不自己推算間隔（硬規則 1）。API 事件多一種，OpenAPI 文件與 `frontend/src/api/schema.ts` 要重產（`dotnet build`、`pnpm generate:api`）。

### 移動後等待還在，倒數也要還在

使用者 2026-12-05 回報：「如果在倒下的時候換地圖，倒數的畫面就沒了，不過還是會在那邊等」。原因：後端移動時先結算、只改地點，角色的 `LastSettledAt` 仍在未來，等待照常；前端移動成功時把舞台重設成初始狀態並丟掉還沒播的事件，休息牌與「下一場」牌一起不見。另外移動本身的那次結算可能又打了一場（輪詢每 10 秒一次），這場的事件前端從來沒收到，它的長度與之後的等待同樣是一段空白。

決定（Claude 的決定，已告知使用者）：

- 等待不因移動縮短或重算——否則移動可以用來跳過倒下的 20 秒。
- 移動的回應多帶「還要等多久」：到下一場遭遇可以開始的秒數（`LastSettledAt − now`，不小於 0），以及移動那次結算的最後一個事件若是間隔或住宿，就把那個事件一起帶回（沿用既有的事件回應格式）。秒數的計算放 Domain／Application，endpoint 只轉出去。
- 前端移動後照舊清舞台、丟掉沒播的戰鬥，但秒數大於 0 時把等待放回舞台：事件用移動回應帶的，沒有就用移動前最後收到的那個間隔或住宿事件（播過或還在佇列裡都算），倒數從回應的秒數開始；兩邊都沒有就顯示「下一場」。倒下的住宿主角維持倒下。
- 移動的那次結算打的場次仍然不播（照 adventure-screen 既有規則），報酬已在角色資料裡。

不在這次範圍：倒下時回城鎮再進冒險頁（離線結算沒有事件可回，舞台同樣沒有倒數）。要顯示正確的牌需要後端記住等待的原因，另外處理。

### 離線結算用同一套時間

`POST /api/adventure/offline` 與 `POST /api/adventure/advance` 都經 `AdventureService` 呼叫同一個 `AdventureSimulator.Run`，沒有另一條估算場數的路。離開期間能打幾場，就是照每場的動作數、開場延遲、5 秒間隔與住宿 10／20 秒一場一場算出來的；不得用「平均每場幾秒」之類的捷徑。平衡報告（`BalanceReportService`）也走同一個結算，數字會跟著變。使用者 2026-12-05：「記得 offline 的計算也要考慮動作和時間進來」。

### 前端的動作長度

`frontend/src/motion/timings.ts` 的 `AdventureRoundMilliseconds`（800）改名為 `AdventureActionMilliseconds`（500），CSS 變數 `--adventure-round-duration` 跟著改名；`SkillSealGlowMilliseconds` 仍等於它。出手、被打、技能牌、傷害數字、印章發光都跟著變成 0.5 秒。比一個動作長的效果（怪物倒下淡出 1 秒、名牌 0.6 秒、逃跑 2 秒、掉落飄字、緞帶 3 秒、寵物退場）不動。改名是結構性變更，單獨 commit；改數值是行為變更。

播放不用改：`battlePlayback` 照 `atSeconds` 排程，後端時間變了，畫面自然跟著變慢。

### 硬規則

- 規則 1（遊戲規則只寫在 Domain）：時間的算法都在 `EndlessBattle.Domain`，前端只有動畫長度。
- 硬規則「`src/api/schema.ts` 是產生檔」：新事件要重產，不手改。
- 遊戲前端規則 3、7：倒數牌的顏色用 `theme.css` 既有變數（照休息牌的做法），淡入時長放 `timings.ts`。
- 內容檔、資料表、scaffold 產生檔、admin 路由：不涉及。

## Implementation Contract

**行為**

- 一場戰鬥的事件時間：遭遇 0 秒；第一回合 1 秒開始；之後每個動作比前一個動作晚 0.5 秒，跨回合也是。
- 例（主角放一招、主角先攻、怪物後攻、寵物出手，兩回合）：技能 1.0、主角攻擊 1.5、怪物攻擊 2.0、寵物 2.5；第二回合的 `RoundEvent` 3.0，之後照樣往後排。
- 第一下就打倒：遭遇 0、`RoundEvent` 1.0、攻擊 1.0、`DefeatEvent` 1.0，`DurationSeconds` 1.5；間隔事件在 1.5（等 5 秒）；下一場遭遇在 6.5 秒。
- 倒下：住宿事件在戰鬥結束那一刻、等 20 秒，沒有間隔事件；下一場遭遇在戰鬥結束後 20 秒。
- 冒險頁：間隔事件出現時顯示「下一場」倒數牌 5→1，下一個遭遇、NPC 或住宿出現時消失。
- 住宿事件的 `waitSeconds` 是 10 或 20，下一個事件在那之後。
- 冒險頁：出手與被打的動畫 0.5 秒；怪物出現後 1 秒才被打。
- 離線結算：離開一段時間回來，報告的場數是照上面的時間一場一場排進那段時間的場數。

**介面**

- `BattleTiming`：`ActionSeconds = 0.5`、`EncounterLeadSeconds = 1`、`FightIntervalSeconds = 5`、`RestWaitSeconds = 10`、`RestWaitWhenDeadSeconds = 20`；移除 `SecondsPerRound`。
- `BattleOutcome.DurationSeconds`（double）。
- `IntervalEvent(AtSeconds, WaitSeconds)`；API 事件 `type` 與欄位照既有 `RestEvent` 的回應寫法（`waitSeconds`）。
- 前端 `AdventureActionMilliseconds = 500`。

**不變的東西（驗收時要證明）**

- 同一個亂數種子下，`WogBattle.Run` 的勝負、回合數、每個事件的種類與數值、事件順序都和改之前一樣，只有 `AtSeconds` 不同。
- 同一個種子、同一段時間，`AdventureSimulator` 每一場的結果與改之前的同一場相同（場數變少是因為時間不夠，不是結果變了）。

**驗收**

- 後端測試：見 tasks.md 各項列的測試；`./scripts/check.sh` exit 0。
- 實機：出發後看一場戰鬥，怪物出現後約 1 秒才第一次出手，每個動作之間看得出停頓，打倒後約 5 秒才有下一隻。

**範圍**

- 做：`BattleTiming`、`WogBattle`、`BattleOutcome`、`AdventureSimulator`、相關測試、前端動作長度、裁定彙整補註。
- 不做：見 Non-Goals。

### 前端播放要把等待的時間算進去

`battlePlayback.enqueue` 原本讓下一批接在上一批最後一個事件後 1 秒（`RestAfterBatchSeconds`）。後端每一批的時間從上一批結算到的時刻算起，而一批的最後通常是間隔或住宿事件，它的等待落在兩批之間，所以等待在畫面上被壓成 1 秒（原本就有，倒數牌出現後才看得出來；EBO-dev 2026-12-05 實機發現）。改成：一批最後是間隔或住宿事件時，這一批的結尾是該事件的時間加它的 `waitSeconds`。同一張倒數牌遇到新的間隔事件要重新從頭數。

## Design Source

AdventureFit v85（新比例成品 Y1nSuzweihhZm9NQEbZSts，板「冒險（新比例 390×624～780）」；EBO-design 2026-12-05 回報）。快取檔：`.spectra/design-cache/battle-pacing/AdventureFit.dc.html`（請 EBO-design 放入；沒有檔案時以下列數值為準，不得猜其他數值）。

「下一場」倒數牌：

- 深色底同休息牌 `rgba(30,18,8,.78)`、黃銅細框 `#C9A464`、圓角 8。
- 由左到右：沙漏圖示 16、「下一場」思源宋體 900 14px `#F0CF8A`（letter-spacing .12em）、倒數數字 Cinzel 700 24px `#FFF2D6`，每秒 5→1。
- 位置：主角與怪物中間。中心 x 195、寬 112（內容決定，x 139～251）、高 40；top＝地面線 − 34（舞台高 624 → 260、700 → 307、780 → 356）。
- 時機：一場結束那一刻出現（0.3 秒淡入、往上移 4px），下一隻怪物出現時消失；接著要住宿時直接換成休息牌；倒下不出這張牌。
- 打倒、膠著、逃跑、NPC 遭遇之後都是同一張牌、同一個標題。

一起改的：任務達成／捕捉成功緞帶的中心從舞台正中改到 x 240（x 135～345，top 不變＝地面線 − 174），避開主角頭上的「升級！」。休息牌的倒數是 10／20（數字本來就來自事件的 `waitSeconds`）。

## Risks / Trade-offs

- **掛機收益下降**：一場從大約 3 秒變成 8 秒以上（估計值；依回合數與技能數而定，量法是同一個種子、同一段時間比較 `summary.fights`）。使用者已接受，之後調經驗與掉落。平衡報告若用場次估算每小時收益，數字會跟著變。
- **30 秒事件窗口只裝得下大約三場**（估計值）：輪詢每 10 秒一次，窗口仍大於輪詢間隔，不會漏播；長時間離開回來時能播的場次變少，離線摘要不受影響。
- **膠著的一場變很長**：40 回合、每回合至少 2 個動作，至少 41 秒；會超過 30 秒窗口，但窗口看的是開打時間，整場事件仍會送出。前端播放會延後下一批，這是現有行為。
- **既有測試大量寫死時間**：`WogBattle*Tests`、`AdventureSimulatorTests`、`AdventureServiceTests` 裡用 0.8、0.4、2、5、15 算出的時間都要改；改的時候只動時間，不動其他斷言，用來證明結果沒變。
