## Context

以下都是讀程式得到的現況（2026-12-09，develop `2763b33`）。

**時間常數（`backend/EndlessBattle.Domain/Battle/BattleTiming.cs`）**

| 常數 | 值 | 用在哪裡 |
| --- | --- | --- |
| `EncounterLeadSeconds` | 1 | 遭遇後 1 秒才第一個動作 |
| `ActionSeconds` | 0.5 | 每個動作 |
| `FightIntervalSeconds` | 5 | 兩場之間、NPC 遭遇之後（`AdventureSimulator` 的 `IntervalEvent`） |
| `RestWaitSeconds` | 10 | 活著住宿（`Rest/Hotel.cs` 的 `Hotel.Rest`） |
| `RestWaitWhenDeadSeconds` | 20 | 被打倒後住宿（同上，`defeated` 為 true） |

住宿只有一條路徑：`AdventureSimulator` 的 `SettleRest` 呼叫 `Hotel.Rest`，觸發條件在 `Adventure/RestRules.cs`（死亡、HP 低於門檻、裝了主動技能且 SP 低於門檻）。它在兩個時機發生：開打前就符合條件（先住宿、這一輪不打），或打完後符合條件（接在那一場後面，取代 5 秒間隔）。沒有另外的「休息」路徑；旅館頁訂房是加成，不是等待。傭兵的戰鬥在 `MercenarySimulator`，不用這些等待。

**伺服器怎麼結算**

- `AdventureSimulator.Run` 的主迴圈是 `while (cursor < totalSeconds)`：只要還有時間就開新的一場，已開打的整場算完，連同後面的間隔或住宿。`CatchUpWindowSeconds = 30` 決定輸出哪些事件。
- `AdventureService.AdvanceAsync`：`LastSettledAt = from + ConsumedSeconds`，也就是最後一段等待**結束**的時刻（通常在未來）；`SavedWait` 存那段等待的種類與秒數。`now <= LastSettledAt` 時回空結果、不寫入。`WaitSecondsLeft = max(0, LastSettledAt − now)`。
- 呼叫 `AdvanceAsync` 的有五處：`/api/adventure/advance`、`/api/adventure/offline`（`AdventureEndpoints.cs`），以及先結算再做事的 `CharacterService.UpdateSettingsAsync`、`InventoryService`（膠囊、能力藥水、密藥）、`WorldService`（移動）。`SkillService.SetSlotsAsync` 沒有。
- 平衡報告（`BalanceReportService`）直接呼叫 `AdventureSimulator.Run`，不讀事件。

**前端怎麼播（`frontend/src/game/battlePlayback.ts`、`frontend/src/ui/useAdventureLoop.ts`）**

- `enqueue`：`batchStart = max(收到的時刻, timelineEnd)`，事件排在 `batchStart + atSeconds`；`timelineEnd = batchStart + 最後事件時刻 + 收尾等待`。
- `tick` 每幀 `takeDue`；`timelineEndsAt` 走完就送下一個請求（同一個結尾只送一次），10 秒輪詢是備援。進場與回前景送 `enterAdventure`（offline），之後送 `advance`。分頁在背景時不送。
- 請求失敗或 409：等下一輪輪詢（最多 10 秒）。
- 回應沒有事件、還要等：`resumeWait` 接上倒數；但佇列裡有摘要行時不接（現有的洞），而且回應沒有事件、沒有摘要、也不用等時，`enqueue` 直接返回，`timelineEnd` 還是 0，要等 10 秒輪詢才有下一個請求（現在不會發生，因為只要過了結算點就一定有戰鬥可算）。
- 摘要行（`frontend/src/game/battleLog.ts`）：`離開期間戰鬥 N 場（勝 W）、獲得經驗 E、金錢 M`，加任務進度、捕捉寵物、升級，不列掉落。數字是回應 `summary` 的整段合計。主規格沒有這一行的需求。

## Goals / Non-Goals

**Goals:**

- 看著時一次請求一場，畫面播完才要下一場；沒有被略過的場次，換技能、改設定下一場生效。
- 沒在看時由伺服器照時間結算，三種等待乘 1.5，不回報事件。
- 兩種節奏怎麼切換都不能比一直看著打得多，也不能重複拿同一段時間。
- 進場、回到前景不重播過去的戰鬥。
- 資料庫與 API 欄位不變。

**Non-Goals:**

- WebSocket／SSE、補償請求往返時間、從中途接著播。
- 傭兵戰鬥的節奏、離線彈窗與升級彈窗、學技能前先結算、摘要行內容。
- 倍率做成可調設定；重估平衡數字。

## Decisions

### Supersedes：伺服器照時鐘開打、只回報開打不到 1 秒的那一場

這份提案的第一版（commit `4452f0a`）讓伺服器繼續照時鐘開打，只回報開打不到 1 秒的那一場，前端再把事件對齊伺服器時間。使用者 2026-12-09 改成「一次請求進行一場戰鬥，播完才發下一次請求」，並加上離線等待 1.5 倍。第一版的這些決定作廢：

- 「只回報還沒有動作發生的那一場」（1 秒門檻）、「回報的起點從請求時刻往回算」：改成只回報請求開打的那一場，沒有門檻。
- 「前端照伺服器的時間排事件」：不需要；每一場都在請求當下開打，從收到時播就是對的。
- 「換技能前端先走輪詢那條路」：不需要；離線結算沒有事件要播。
- 待決定的三題：摘要行不列掉落（使用者：照現況）；「看著時被略過的場次」的措辭——看著時不再有被略過的場次，只有請求失敗拖太久才會有（見「請求失敗與 409」），沿用同一行；1 秒門檻取消。

保留的：進場與回到前景不重播、換技能先結算、只有摘要的回應也要接上倒數、補摘要行規格、API 欄位不變。

### 等待從它開始的時刻算起，兩種節奏共用同一段等待

一段等待（間隔、住宿、戰敗後住宿）有一個開始時刻與基本秒數（5／10／20）。

- 看著：過了「開始＋基本秒數」就能開打（由 advance 請求觸發）。
- 沒在看：到了「開始＋基本秒數 × 1.5」伺服器視為開打。

存檔不用改：`LastSettledAt` 照舊是「開始＋基本秒數」（看著時最早能開打的時刻），`SavedWait.WaitSeconds` 是基本秒數，所以離線開打的時刻＝`LastSettledAt + (倍率 − 1) × SavedWait.WaitSeconds`。沒有存等待的角色（舊資料、剛被送回起始地區）離線開打的時刻就是 `LastSettledAt`。`waitSecondsLeft` 的意思不變：距離「看著時能開打」還有幾秒。

切換的結果直接從這個定義得出，不用另外記「現在是哪種節奏」：

| 等待 | 開始 | 何時有請求 | 結果 |
| --- | --- | --- | --- |
| 戰敗後住宿（20） | 第 3 秒 | 第 11 秒進場 | 沒有事件，`waitSecondsLeft` 12，倒數完（第 23 秒）advance 開打 |
| 戰敗後住宿（20） | 第 3 秒 | 第 27 秒進場 | offline 沒有東西可結算、`waitSecondsLeft` 0，畫面立刻送 advance，第 27 秒開打 |
| 戰敗後住宿（20） | 第 3 秒 | 第 40 秒進場 | 離線在第 33 秒開打一場（進摘要），之後照那一場的等待算 |
| 住宿（10） | 第 3 秒 | 看到第 8 秒離開，沒再回來 | 第 18 秒離線開打（3 + 15），不是 13 |
| 間隔（5） | 第 1.5 秒 | 第 8 秒才送到 advance | 沒超過 9.0，第 8 秒開打，不補場次 |

不能被利用的理由：不管請求怎麼送，下一場最早只能在「上一段等待開始＋基本秒數」開打，這就是一直看著的速度；每開一場，等待的開始時刻就往後移，同一段時間不會被算兩次。同一角色的並行請求照舊由版本鎖擋下（409）。

考慮過的替代做法：離開當下把剩餘等待換算成 1.5 倍（要知道「什麼時候離開」，伺服器不知道）；進場時把離線等待已經過的部分折算回來（規則變複雜，差別最多幾秒）。都不採用。

### 沒在看的時間照離線節奏結算，不回報事件

每次結算（任何會結算的請求）先做這一步：從離線開打的時刻起，照 `while (還沒到現在)` 開場，每場後面的等待用 1.5 倍；開打時刻早於現在的整場算完（可能打到現在之後），連同後面的等待。這些戰鬥都不輸出事件，只進 `summary`，`eventsCoverAll` 為 false。24 小時上限、禁區通行證到期的處理照舊。

做完之後：`LastSettledAt`＝最後一場結束（或住宿開始）＋基本秒數，`SavedWait`＝那段等待（基本秒數）。它可能在現在之前（已經等超過基本秒數、還沒到 1.5 倍），也可能在未來（最後一場還沒打完或基本等待還沒過完）。

時間軸例子（一擊必殺的角色，一場 1.5 秒；時間從上一場開打起算，上一場第 1.5 秒結束，`LastSettledAt` 6.5、離線開打 9.0）：

| 下一個請求 | 伺服器做的事 | 回應 |
| --- | --- | --- |
| advance，第 6.6 秒（正常看著） | 不用離線結算；等待已過，第 6.6 秒開打 | 那一場的事件，`eventsCoverAll` true，`waitSecondsLeft` 6.5 |
| advance，第 4 秒（太早） | 什麼都不做、不寫入 | 沒有事件，`waitSecondsLeft` 2.5 |
| advance，第 8 秒（晚到 1.5 秒） | 沒到 9.0，不用離線結算；第 8 秒開打 | 同第一列 |
| advance，第 12 秒（晚到超過離線等待） | 離線：第 9.0 秒開打、10.5 結束，`LastSettledAt` 15.5；等待還沒過，不開打 | 沒有事件，摘要 1 場，`waitSecondsLeft` 3.5 |
| advance，第 16 秒 | 離線：同上一場（下一場要到 18.0）；15.5 已過，第 16 秒開打 | 摘要 2 場（1 場離線＋這一場）、`eventsCoverAll` false、這一場的事件 |
| offline，第 16 秒（進場） | 離線：同上一場；不開打 | 沒有事件，摘要 1 場，`waitSecondsLeft` 0 → 畫面立刻送 advance |
| offline，20 分鐘後 | 離線：9.0、18.0、27.0…每 9 秒一場 | 沒有事件，摘要約 133 場（看著約 184 場，72%） |

### advance 開打一場；offline 與其他「先結算」只結算離線的部分

`AdventureService` 分成兩個入口：

- **結算（暫名 `SettleAsync`）**：只做上一節。`/api/adventure/offline`、改設定、用道具、移動、換技能用這個。回應沒有事件。
- **推進（`AdvanceAsync`）**：先做同樣的結算，之後若「現在 ≥ `LastSettledAt`」而且角色在這裡能打（禁區要有還沒到期的通行證），就在請求當下開一次遭遇，用基本秒數的等待。`/api/adventure/advance` 用這個。

「一次遭遇」照模擬器現有的一輪：

- 開打前就符合住宿條件 → 只有住宿（這一輪不打），等 10 或 20 秒；
- 遇到 NPC → NPC 事件與 5 秒間隔；
- 否則一場戰鬥整場算完，打完符合住宿條件就接住宿，不然接 5 秒間隔。

回報的事件就是這一次遭遇的全部事件，時刻從請求時刻起算（遭遇在第 0 秒）。之後 `LastSettledAt`＝請求時刻＋這次遭遇的長度＋基本等待。等待還沒過完時不開打，只回 `waitSecondsLeft` 與 `waitEvent`。

為什麼 offline 不順便開第一場：

- 「在看」的定義就變成「有 advance 請求」，一個端點一種節奏；其他四個先結算的呼叫端要的正是「只結算、不開打」，共用同一個入口。
- offline 回應的 `summary` 與離線彈窗就只含離開期間，不會混進一場正要播的戰鬥。
- 代價：進場時若剛好不用等（約四分之一的機會，離開時間落在基本等待與 1.5 倍之間），要多送一次 advance；畫面多等一次請求往返的時間，不顯示任何東西。其餘情況本來就要先倒數再送 advance，請求數相同。

考慮過讓 offline 也開打（少一次請求）：摘要會多算一場、其他呼叫端又要另一種模式，不採用。

進場時離線的最後一場可能還沒打完（結束時刻在現在之後）：那一場照舊進摘要，剩下的時間併在倒數裡（倒數可能從 8、9 開始而不是 5）。這是現有行為（回城鎮幾秒又進來就是這樣），不從中途接著播。

### 倍率是 Domain 的一個常數

`BattleTiming.IdleWaitMultiplier = 1.5`，三種等待共用。現有五個時間常數都在 `BattleTiming`，內容檔（`backend/content/*.json`）沒有放節奏設定的地方；做成可調設定要加內容檔欄位、載入、後台編輯與驗證，這次不做。之後要調只改這一個數字（測試的期望值由常數算出）。

事件與 `SavedWait` 裡的等待秒數一律是基本秒數（5／10／20）；乘 1.5 只發生在模擬器推進離線時間的時候。這樣畫面的倒數牌與 `waitSecondsLeft` 不用知道倍率。

### 模擬器的介面

`AdventureSimulator` 現在只有「模擬一段時間」一個入口，事件用 30 秒窗口取捨。改成（名稱由實作決定，行為要由 Domain 測試釘住）：

- 模擬一段時間時可以指定等待倍率（預設 1），以及要不要輸出事件（取代 30 秒窗口；`CatchUpWindowSeconds` 移除）。回傳值要能得到「最後一段等待開始的時刻」，讓 `AdventureService` 算出 `LastSettledAt`。
- 另有「只做一次遭遇」的入口，與迴圈共用同一段程式（先做結構性的抽取）。
- 一次推進若同時有離線的部分與開打的一場，兩段的結果（摘要、掉落、升級、任務進度、捕捉、補給、角色）要接起來：第二段從第一段的結果開始。合併寫在 Domain。

平衡報告用預設（倍率 1、看著的節奏），呼叫方式與基準數字不變；它估的是「一直看著」的效率，離線大約是它的七成。這一點寫在報告的說明或註解裡即可，不改報告內容。

### 前端：播完才要下一場，往返時間不補償

現有的播放模型已經是這樣：事件從收到的時刻排起，`timelineEndsAt` 走完才送下一個請求。伺服器改成請求當下才開打之後，這個模型就不會落後。要改的只有三處：

1. **只有摘要的回應也要接上倒數。** `resumeWait` 不再被摘要行擋住。
2. **進場回應沒有事件、也不用等時，立刻送 advance。** 只對 offline 的回應這樣做；advance 的回應沒有事件又不用等（禁區通行證到期）時交回輪詢，不會連續送。
3. **409 在 1 秒後重送**（新常數放 `frontend/src/motion/timings.ts`），其餘失敗照舊等 10 秒輪詢並顯示「連線不穩」。

請求往返的時間：伺服器的等待從它處理請求的時刻起算，畫面從收到回應的時刻起算，所以畫面一定比伺服器晚（晚一次下行的時間），送出的下一個請求不會太早；一場的實際週期是「戰鬥＋等待＋一次往返」。不補償（提早送或扣掉往返都會讓畫面再度依賴時鐘對齊）。萬一請求還是早到（計時誤差），伺服器回剩餘秒數，現有的 `resumeWait` 會接著等再送。

10 秒輪詢的角色只剩備援：請求失敗後的重試、禁區通行證到期後等玩家處理。長戰鬥播放中輪詢送到伺服器的 advance 會落在等待結束之前，回空結果，沒有影響。

### 請求失敗與 409

以前畫面落後 30 秒，請求失敗被緩衝遮住；現在失敗會直接看到畫面停住。

- 409（別的請求正在寫同一個角色，例如同時存設定）：1 秒後重送。上一場的間隔有 2.5 秒寬限（5 → 7.5），來得及。
- 其他失敗（斷線、逾時 8 秒）：等 10 秒輪詢。這通常已超過離線等待，伺服器會照離線節奏補上一兩場進摘要，戰報出現一行「離開期間戰鬥 1 場…」。這是唯一「看著卻有場次沒播」的情況，措辭沿用同一行。

### 換技能欄位：後端先結算，前端不改

`SkillService.SetSlotsAsync` 驗證通過後先呼叫結算（只結算離線的部分），再用結算後的角色寫入，寫法比照 `CharacterService.UpdateSettingsAsync`。驗證不過不結算。

看著時這次結算通常什麼都不做（結算點在未來），新技能從下一次 advance 開的那一場生效。它要擋的是對不齊的時候（剛回前景、請求失敗之後）用新技能回頭算舊時間。

前端不用像冒險設定面板那樣先 `settle()`：離線結算沒有事件要播，角色數字會在下一次 advance 的回應更新；少一次請求。冒險設定面板現有的 `settle()` 不動（它送的是 advance，等待已過時會開一場，照常播）。

### 摘要行照現況補規格，不改內容

進場的戰報只剩這一行，照 `battleLog.ts` 的現況寫成需求「Battle log line for battles that were not played」，不列掉落。數字是回應 `summary` 的合計；advance 同時帶離線場次與一場事件時（只在請求失敗拖太久之後），合計含正在播的那一場，照現況不另外扣。

### API 欄位不變

`events`、`summary`、`eventsCoverAll`、`waitSecondsLeft`、`waitEvent`、`offline`、`levelUp` 的型別不變。意思的變化：`events` 只會是「這次請求開的那一次遭遇」，時刻從請求起算；offline 的 `events` 一律是空的。不用重產 OpenAPI 與 `schema.ts`。

## Implementation Contract

**行為**

- `POST /api/adventure/advance`：離線結算 → 等待已過且能打就開一次遭遇（事件從第 0 秒起、`LastSettledAt`＝請求時刻＋遭遇長度＋基本等待）→ 否則回剩餘等待。沒有離線場次也沒開遭遇時不寫入。
- `POST /api/adventure/offline`、改冒險設定、用先結算的道具、移動、`PUT /api/skills/slots`：只做離線結算，不開遭遇，沒有事件。
- 離線結算：第一場在 `LastSettledAt + 0.5 × 存下來的等待秒數`，之後每場的等待乘 `IdleWaitMultiplier`；結束後 `LastSettledAt`＝最後等待開始＋基本秒數。
- 冒險畫面：一批事件與收尾等待播完才送下一個 advance；進場與回前景不出現過去戰鬥的明細；只有摘要也接倒數；進場不用等就立刻 advance；409 一秒後重送。

**介面**

- `BattleTiming.IdleWaitMultiplier`（1.5）。
- `AdventureSimulator`：等待倍率與是否輸出事件的輸入、一次遭遇的入口、兩段結果的合併；`CatchUpWindowSeconds` 移除，`AdventureRun.cs` 的註解跟著改。
- `AdventureService`：`AdvanceAsync`（推進）與新的結算入口；`AdvanceResult` 不變。`SkillService` 建構子多收 `AdventureService`。
- `BattlePlayback.resumeWait` 不被摘要行擋住；`useAdventureLoop` 加上「進場不用等就送 advance」與 409 的重送；`timings.ts` 加 409 重送的毫秒數。

**驗收**

- Domain：倍率下的開場時刻（一擊必殺 65 秒 7 場：2.5、11.5…56.5）、三種等待各自乘 1.5、一次遭遇的三種形狀、不輸出事件時摘要照算。
- Application／Api：上面兩張表的每一列各一條測試；交替送 offline 與 advance 的場數不超過一直看著；offline 與四個先結算的呼叫端（設定、道具、移動、技能欄位）都不開遭遇；通行證到期不開打；24 小時上限照舊。
- 前端：`battlePlayback.test.ts`、`useAdventureLoop.test.tsx`、`AdventureScreen.test.tsx` 釘住三處修改與「一請求一場」的請求順序。
- `./scripts/check.sh` exit code 0；平衡基準不變；實機項目見 tasks。

**範圍**

- 做：proposal 的 Affected code。
- 不做：資料庫、OpenAPI、離線彈窗與升級彈窗元件、`MercenarySimulator`、`LearnAsync`、`AdventureSkillSlot.tsx`、`AdventureSettings.tsx`、平衡報告的內容。

## Risks / Trade-offs

- **離線效率降到約七成**，熟練度練滿天數等估算跟著變 → 這是使用者要的；重估由主 session 另外處理，機制成品要更新。
- **請求失敗時畫面會停住最多 10 秒，並出現一行「離開期間戰鬥 1 場」** → 409 已改 1 秒重送；一般失敗要不要也縮短見 Open Questions。
- **進場約四分之一的機會多一次請求**，畫面空一次往返的時間 → 接受。
- **進場倒數含離線最後一場剩下的時間**，可能比 5 秒長 → 現有行為，接受。
- **既有測試綁著 30 秒窗口與「一次回應多場」**（`AdventureSimulatorTests` 15 處、`AdventureServiceTests`、`AdventureEndpointsTests`、前端的畫面測試）→ 任務先做結構性抽取，再逐條改行為；只改與事件範圍、場次時刻有關的斷言。
- **用 API 直接送 advance 的腳本拿得到看著的節奏** → 與現況相同（現在所有時間都是這個節奏），不處理。
- **往返時間不補償**，網路慢時看著的效率略低於平衡報告的數字 → 接受；差距是每場一次往返。
- **一次推進要接兩段模擬**（離線＋一場），合併寫錯會漏算或重算 → Domain 測試釘住「兩段接起來等於分兩次請求」。

## Open Questions

給使用者決定，預設照建議做：

1. **一般的請求失敗（非 409）要不要也快一點重試？**
   - A（建議）：照舊等 10 秒輪詢。斷線時不狂送請求；代價是恢復後戰報會有一行摘要。
   - B：失敗後 2 秒重試一次，再失敗才交回輪詢。
2. **倍率要不要現在就做成後台可調？** 建議先用常數；要調再開變更。
3. **平衡報告要不要多一欄離線效率？** 建議不加，先在說明註明「看著的節奏，離線約七成」。
