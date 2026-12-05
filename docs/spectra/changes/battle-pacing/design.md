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
- 不改 API 的欄位；只有 `atSeconds` 的數值變。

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

`FightIntervalSeconds = 5`、`RestWaitSeconds = 10`、`RestWaitWhenDeadSeconds = 20`。住宿的 10／20 秒是住宿事件本身的等待（取代 5／15），住宿後直接判斷下一場，不另外再加 5 秒——照現況 `continue` 的寫法；這是 Claude 對「有住宿的話 10 秒，死掉的話 20 秒」的解讀。NPC 遭遇後一樣隔 5 秒。

### 離線結算用同一套時間

`POST /api/adventure/offline` 與 `POST /api/adventure/advance` 都經 `AdventureService` 呼叫同一個 `AdventureSimulator.Run`，沒有另一條估算場數的路。離開期間能打幾場，就是照每場的動作數、開場延遲、5 秒間隔與住宿 10／20 秒一場一場算出來的；不得用「平均每場幾秒」之類的捷徑。平衡報告（`BalanceReportService`）也走同一個結算，數字會跟著變。使用者 2026-12-05：「記得 offline 的計算也要考慮動作和時間進來」。

### 前端的動作長度

`frontend/src/motion/timings.ts` 的 `AdventureRoundMilliseconds`（800）改名為 `AdventureActionMilliseconds`（500），CSS 變數 `--adventure-round-duration` 跟著改名；`SkillSealGlowMilliseconds` 仍等於它。出手、被打、技能牌、傷害數字、印章發光都跟著變成 0.5 秒。比一個動作長的效果（怪物倒下淡出 1 秒、名牌 0.6 秒、逃跑 2 秒、掉落飄字、緞帶 3 秒、寵物退場）不動。改名是結構性變更，單獨 commit；改數值是行為變更。

播放不用改：`battlePlayback` 照 `atSeconds` 排程，後端時間變了，畫面自然跟著變慢。

### 硬規則

- 規則 1（遊戲規則只寫在 Domain）：時間的算法都在 `EndlessBattle.Domain`，前端只有動畫長度。
- 內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由：不涉及（API 欄位不變，OpenAPI 文件與 `schema.ts` 不用重產）。

## Implementation Contract

**行為**

- 一場戰鬥的事件時間：遭遇 0 秒；第一回合 1 秒開始；之後每個動作比前一個動作晚 0.5 秒，跨回合也是。
- 例（主角放一招、主角先攻、怪物後攻、寵物出手，兩回合）：技能 1.0、主角攻擊 1.5、怪物攻擊 2.0、寵物 2.5；第二回合的 `RoundEvent` 3.0，之後照樣往後排。
- 第一下就打倒：遭遇 0、`RoundEvent` 1.0、攻擊 1.0、`DefeatEvent` 1.0，`DurationSeconds` 1.5；下一場遭遇在 6.5 秒。
- 住宿事件的 `waitSeconds` 是 10 或 20，下一個事件在那之後。
- 冒險頁：出手與被打的動畫 0.5 秒；怪物出現後 1 秒才被打。
- 離線結算：離開一段時間回來，報告的場數是照上面的時間一場一場排進那段時間的場數。

**介面**

- `BattleTiming`：`ActionSeconds = 0.5`、`EncounterLeadSeconds = 1`、`FightIntervalSeconds = 5`、`RestWaitSeconds = 10`、`RestWaitWhenDeadSeconds = 20`；移除 `SecondsPerRound`。
- `BattleOutcome.DurationSeconds`（double）。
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

## Risks / Trade-offs

- **掛機收益下降**：一場從大約 3 秒變成 8 秒以上（估計值；依回合數與技能數而定，量法是同一個種子、同一段時間比較 `summary.fights`）。使用者已接受，之後調經驗與掉落。平衡報告若用場次估算每小時收益，數字會跟著變。
- **30 秒事件窗口只裝得下大約三場**（估計值）：輪詢每 10 秒一次，窗口仍大於輪詢間隔，不會漏播；長時間離開回來時能播的場次變少，離線摘要不受影響。
- **膠著的一場變很長**：40 回合、每回合至少 2 個動作，至少 41 秒；會超過 30 秒窗口，但窗口看的是開打時間，整場事件仍會送出。前端播放會延後下一批，這是現有行為。
- **既有測試大量寫死時間**：`WogBattle*Tests`、`AdventureSimulatorTests`、`AdventureServiceTests` 裡用 0.8、0.4、2、5、15 算出的時間都要改；改的時候只動時間，不動其他斷言，用來證明結果沒變。
