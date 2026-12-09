## Problem

使用者 2026-12-09 回報：「我在冒險頁設定技能，不會馬上生效，可能要過個幾場戰鬥才會」「我看戰鬥至少會要過 2、3 輪才會停」。

冒險畫面播的戰鬥比伺服器實際結算的進度晚大約 30 秒（約三場）。換技能只影響伺服器之後才結算的戰鬥，而畫面還有三場左右早就結算好的戰鬥排著要播，所以看起來要過幾場才生效。

使用者的決定（2026-12-09）：「那反而應該是要第一次進來不應該給過去 30 秒的？不過其實過去的沒看到好像就算了，就當做離線結算就好了」——進場不重播過去的戰鬥，過去的都算離線結算，畫面從現在開始。

## Root Cause

1. **伺服器回報「最後 30 秒內開打」的整場事件。** `backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs` 的 `CatchUpWindowSeconds = 30`，`keepEvents = cursor >= windowStart` 以整場為單位取捨；`/api/adventure/offline` 與 `/api/adventure/advance` 都呼叫同一個 `AdventureService.AdvanceAsync`（`backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs`），窗口相同。這些事件發生的時刻都在請求時刻之前。
2. **前端把收到的事件接在自己的時間線後面，從收到那一刻開始播。** `frontend/src/game/battlePlayback.ts` 的 `enqueue` 用 `batchStart = Math.max(receivedAtMilliseconds, this.timelineEnd)`；進場那一批從「現在」開始播 30 秒前的戰鬥，播完才要下一批（`frontend/src/ui/useAdventureLoop.ts` 的 `timelineEndsAt` 走完就 `poll()`）。伺服器的結算點（`last_settled_at`）這時已經落後畫面的時間線 30 秒，下一批又是 30 秒份的戰鬥，落後量就此固定。
3. **落後只會增加、不會減少。** 每一批都從收到的時刻起算，請求往返的時間每場累加一次；請求失敗重試、409 等下一輪（10 秒）也都直接加進落後量，上限是那 30 秒的窗口（超過的進摘要）。
4. **換技能不先結算。** `backend/EndlessBattle.Application/Skills/SkillService.cs` 的 `SetSlotsAsync` 只驗證後寫入；改冒險設定（`CharacterService.UpdateSettingsAsync`）與用膠囊、能力藥水、密藥（`InventoryService`）都會先 `adventure.AdvanceAsync` 把經過的時間用舊狀態結算掉。換技能時若還有沒結算的時間，那段時間會用新技能回頭算。

## Proposed Solution

（除了「不重播過去」是使用者的決定，其餘做法是 Claude 定的，使用者可改；依據與取捨在 design.md。）

1. **伺服器只回報「剛開打」的那一場。** 事件只給開打時刻在請求時刻前 1 秒內的戰鬥——也就是還沒有任何一個動作發生的那一場（遭遇後 1 秒才第一個動作，`BattleTiming.EncounterLeadSeconds`）。更早開打的一律只進摘要，包含請求當下打到一半的那一場，以及禁區通行證早已到期之前的戰鬥。兩個端點用同一條規則。
2. **進場（與回到前景）畫面從現在開始。** 回應沒有事件時，舞台照現有「接著倒數」的做法顯示剩餘等待（`waitSecondsLeft`、`waitEvent`），戰報只多一行摘要；打到一半的那一場不播，剩下的時間併在倒數裡，下一場準時開打。
3. **前端照伺服器的時間播。** 一批事件的收尾等待結束在「收到後 `waitSecondsLeft` 秒」，其餘事件往前推；已經過了時間的事件立刻播。請求往返的時間不再逐場累加，穩定狀態下畫面與伺服器的差距只有一次請求的時間。
4. **換技能先結算。** `PUT /api/skills/slots` 驗證通過後先結算再寫入（比照改設定）；冒險畫面的技能欄位選單存檔前先走輪詢那條路結算一次（比照冒險設定面板），讓用舊技能打的戰鬥進得了播放佇列。
5. **補上摘要行的規格。** 戰報的「離開期間戰鬥 N 場…」一行現在沒有規格，這次它變成進場時唯一的戰報內容，照現況補寫。

## Non-Goals (optional)

- 換技能後丟掉播放佇列：做完上面幾點，佇列裡最多只有正在播的那一場，沒有東西可丟。
- WebSocket／SSE：落後不是傳輸造成的，是回報了過去的戰鬥又從收到時才開始播。
- 進場時從中途接著播打到一半的那一場（要重建當下的血量與狀態）。
- 調整輪詢間隔（10 秒）、離線結算彈窗的門檻（10 分鐘）與內容、升級彈窗。
- 學技能、升技能等級前先結算（`SkillService.LearnAsync`）：這次只處理使用者回報的換欄位。
- 摘要行多列掉落或升級明細：列為待使用者決定，見 design.md「Open Questions」。

## Success Criteria

- 進冒險畫面（離開幾秒到幾小時都一樣）：戰報沒有任何一場離開期間的戰鬥明細，舞台顯示等待倒數，倒數結束後播的第一場就是伺服器當下才開打的那一場。
- 在冒險畫面換技能欄位：正在播的那一場照原樣打完，下一場遭遇就用新的技能。
- 連續看 30 分鐘後，畫面遭遇出現的時刻與伺服器該場開打時刻的差距仍在一次請求往返的時間內（不隨場數增加）。
- 離開超過 10 分鐘再進來，離開期間彈窗與之後的升級彈窗照舊出現，數字與改動前相同。
- 分頁切到背景再回來，不重播背景期間的戰鬥。
- 平衡報告的基準數字不變。
- `./scripts/check.sh` exit code 0。

## Impact

- Affected specs:
  - `adventure-catch-up`：移除「Only the last 30 seconds are reported as events」，新增取代它的「Only a battle that has just begun is reported as events」；修改「Entering the adventure settles and reports the time away」
  - `battle-pacing`：新增「The adventure screen plays events at the server's time」；修改「The adventure screen resumes a wait it did not see begin」
  - `adventure-screen`：新增「Battle log line for battles that were not played」；修改「Settling on entry and polling」「Skill slot sheet」
  - `skill-learning`：新增「Changing skill slots settles the adventure first」
- Affected code:
  - Modified: backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs、backend/EndlessBattle.Domain/Adventure/AdventureRun.cs、backend/EndlessBattle.Application/Adventure/AdventureService.cs、backend/EndlessBattle.Application/Skills/SkillService.cs、backend/EndlessBattle.Application/Balance/BalanceReportService.cs（只有呼叫參數有變時）、backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs、backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs、backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs、backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs、frontend/src/game/battlePlayback.ts、frontend/src/game/battlePlayback.test.ts、frontend/src/ui/useAdventureLoop.test.tsx、frontend/src/ui/adventure/AdventureScreen.tsx、frontend/src/ui/adventure/AdventureScreen.test.tsx、frontend/src/ui/adventure/AdventureSkillSlot.tsx、frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - New: 無
  - Removed: 無
- API：回應欄位與型別都不變（`events`、`eventsCoverAll`、`waitSecondsLeft`、`waitEvent` 的意思照舊，只是 `events` 涵蓋的範圍變小），`backend/openapi` 與 `schema.ts` 不用重產；`game-api-contract` 不用改。
- 資料庫：不變。
