## Problem

使用者 2026-12-09 回報：「我在冒險頁設定技能，不會馬上生效，可能要過個幾場戰鬥才會」「我看戰鬥至少會要過 2、3 輪才會停」。

冒險畫面播的戰鬥比伺服器實際結算的進度晚大約 30 秒（約三場）。換技能只影響伺服器之後才結算的戰鬥，而畫面還有三場左右早就結算好的戰鬥排著要播，所以看起來要過幾場才生效。

使用者的決定（2026-12-09，依序）：

1. 「那反而應該是要第一次進來不應該給過去 30 秒的？不過其實過去的沒看到好像就算了，就當做離線結算就好了」——進場不重播過去的戰鬥。
2. 「如果畫面開著的狀況下，我發一次 request 就是進行一場戰鬥，播完我才發下一次的 request」——看著的時候，一次請求打一場。
3. 「我覺得可以考慮離線掛機，場跟場之間的等待時間是 1.5 倍或 2 倍」「我想讓住宿和戰敗的等待時間也都是 1.5 倍」——沒在看的時候由伺服器照時間結算，三種等待都乘 1.5。「在看」只算冒險頁開著且分頁在前景。

第 2、3 點取代這份提案原本的做法（伺服器照時鐘開打、只回報開打不到 1 秒的那一場）。

## Root Cause

1. **伺服器照時鐘開打，再回報「最後 30 秒內開打」的整場事件。** `backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs` 的主迴圈是 `while (cursor < totalSeconds)`，`CatchUpWindowSeconds = 30`，`keepEvents = cursor >= windowStart` 以整場為單位取捨。回報的戰鬥都發生在請求時刻之前。`/api/adventure/offline` 與 `/api/adventure/advance` 都呼叫同一個 `AdventureService.AdvanceAsync`（`backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs`）。
2. **前端把收到的事件接在自己的時間線後面，從收到那一刻開始播。** `frontend/src/game/battlePlayback.ts` 的 `enqueue` 用 `batchStart = Math.max(receivedAtMilliseconds, this.timelineEnd)`。進場那一批從「現在」開始播 30 秒前的戰鬥，播完才要下一批，那時伺服器又已經照時鐘打完 30 秒份。
3. **落後只會增加。** 每一批都從收到的時刻起算，請求往返的時間每場累加；失敗重試、409 等下一輪也都加進去，直到超過 30 秒窗口的部分掉進摘要。
4. **換技能不先結算。** `backend/EndlessBattle.Application/Skills/SkillService.cs` 的 `SetSlotsAsync` 只驗證後寫入；改冒險設定（`CharacterService.UpdateSettingsAsync`）、用膠囊等道具（`InventoryService`）、移動（`WorldService`）都會先把經過的時間結算掉。

根本的問題是「誰決定一場戰鬥什麼時候開打」：現在是伺服器的時鐘，畫面只能事後追著播。

## Proposed Solution

（第 1、2 點與 1.5 倍是使用者的決定；其餘細節是 Claude 定的，使用者可改，依據在 design.md。）

1. **看著時：一次請求開打一場。** `POST /api/adventure/advance` 在「上一段等待已經過完」時，於請求當下開打一場，整場算完，回報這一場的全部事件與之後的等待；等待還沒過完就只回剩餘秒數。畫面播完這一場、走完等待，才送下一次請求。請求往返的時間加在兩場之間，不補償。看著時不會有被略過的場次，換技能、改設定下一場就生效。
2. **沒在看時：伺服器照時間結算，等待乘 1.5。** 兩場之間 5 → 7.5 秒、住宿 10 → 15 秒、戰敗後 20 → 30 秒。這段時間的戰鬥一律不回報事件，只進摘要。倍率放 `BattleTiming` 一個常數。
3. **等待從它開始的時刻算起，兩種節奏共用同一段等待。** 看著時過了基本秒數就能開打，沒在看時過了 1.5 倍才開打。中途切換不重算、不延長：最早開打的時刻永遠不早於「等待開始＋基本秒數」，所以怎麼切換都打不過「一直看著」的速度。
4. **`POST /api/adventure/offline`（進場、回到前景）只結算離線的部分，不開打。** 回應沒有事件；還要等就顯示倒數，不用等就立刻送 advance 開第一場。移動、改設定、用道具、換技能前的「先結算」也是只結算離線的部分。
5. **換技能先結算。** `PUT /api/skills/slots` 驗證通過後先結算離線的部分再寫入（比照改設定的後端做法）；前端不用改。
6. **前端收尾。** 只有摘要的回應也要接上倒數（現有的洞）；進場回應不用等時立刻要第一場；409 改成 1 秒後重送（10 秒輪詢只當備援）。
7. **補上摘要行的規格。** 戰報的「離開期間戰鬥 N 場…」現在沒有規格，照現況補寫，不列掉落。

## Non-Goals (optional)

- WebSocket／SSE：一次請求一場之後，畫面與伺服器不會再有落差，不需要換傳輸方式。
- 從中途接著播離線期間打到一半的那一場（要重建當下的血量與狀態）；那一場進摘要，剩下的時間併在倒數裡。
- 補償請求往返的時間（提早送請求或讓伺服器扣掉）。
- 傭兵戰鬥的節奏：照舊，不乘 1.5。
- 離線結算彈窗的門檻（10 分鐘）與內容、升級彈窗。
- 學技能、升技能等級前先結算（`SkillService.LearnAsync`）。
- 摘要行多列掉落或升級明細。
- 把倍率做成內容檔或後台可調的設定（先用常數，見 design.md）。
- 重估熟練度練滿天數等平衡數字：離線變慢的影響由主 session 另外處理。

## Success Criteria

- 看著冒險頁連續 10 分鐘：每一次帶事件的 advance 回應剛好一場（或一次住宿），`eventsCoverAll` 都是 true，戰報沒有摘要行；下一次 advance 都在上一場的事件與等待播完之後才送出。
- 在冒險頁換技能欄位或改設定：正在播的那一場照原樣打完，下一場就用新的。
- 進冒險頁（離開幾秒到幾小時都一樣）、分頁從背景回來：戰報沒有離開期間任何一場的明細，只多一行摘要（有戰鬥時）；舞台顯示倒數或立刻開第一場。
- 離開 20 分鐘的場數約為一直看著的七成（一擊必殺的角色：看著一場 6.5 秒、離線一場 9 秒，20 分鐘約 184 場對 133 場，約 72%）；實測與算式相符。
- 住宿與戰敗後的等待：看著 10／20 秒，離線 15／30 秒。
- 交替送 offline 與 advance、進出頁面，任何一段時間的場數都不超過一直看著的場數。
- 平衡報告的基準數字不變（報告用看著的節奏）。
- `./scripts/check.sh` exit code 0。

## Impact

- Affected specs:
  - `adventure-catch-up`：修改「Advance simulates the elapsed time」「Entering the adventure settles and reports the time away」「The summary counts automatic rests」；移除「Only the last 30 seconds are reported as events」，新增「Only the encounter a request opens is reported as events」「Time without a watching request is settled at the idle pace」
  - `battle-pacing`：修改「Time between fights」「The wait before the next fight is reported」「The adventure screen resumes a wait it did not see begin」；移除「Offline settlement uses the same timing」，新增「Idle waits are one and a half times as long」「The adventure screen asks for one encounter at a time」
  - `inn`：修改「Automatic rest」
  - `adventure-screen`：新增「Battle log line for battles that were not played」；修改「Settling on entry and polling」
  - `skill-learning`：新增「Changing skill slots settles the adventure first」
- Affected code:
  - Modified: backend/EndlessBattle.Domain/Battle/BattleTiming.cs、backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs、backend/EndlessBattle.Domain/Adventure/AdventureRun.cs、backend/EndlessBattle.Application/Adventure/AdventureService.cs、backend/EndlessBattle.Application/Skills/SkillService.cs、backend/EndlessBattle.Application/Characters/CharacterService.cs、backend/EndlessBattle.Application/Inventory/InventoryService.cs、backend/EndlessBattle.Application/World/WorldService.cs、backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs、backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs、backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs、backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs、backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs、frontend/src/game/battlePlayback.ts、frontend/src/game/battlePlayback.test.ts、frontend/src/ui/useAdventureLoop.ts、frontend/src/ui/useAdventureLoop.test.tsx、frontend/src/ui/adventure/AdventureScreen.test.tsx、frontend/src/motion/timings.ts
  - New: 無
  - Removed: 無
- API：回應欄位與型別都不變（`events`、`summary`、`eventsCoverAll`、`waitSecondsLeft`、`waitEvent`、`offline`、`levelUp`），`backend/openapi` 與 `schema.ts` 不用重產；`game-api-contract` 不用改。
- 資料庫：不變（`last_settled_at` 與存下來的等待意思照舊）。
- 遊戲平衡：沒在看時的效率降到約七成；熟練度練滿天數等估算要另外重估。
