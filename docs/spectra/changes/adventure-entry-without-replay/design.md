## Context

以下都是讀程式得到的現況（2026-12-09，develop `50d1edc`）。

**伺服器怎麼結算（`backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs`）**

- 時間線常數在 `backend/EndlessBattle.Domain/Battle/BattleTiming.cs`：遭遇後 1 秒才第一個動作（`EncounterLeadSeconds`）、每個動作 0.5 秒、兩場之間 5 秒、住宿 10 或 20 秒。
- 主迴圈是 `while (cursor < totalSeconds)`，註解寫「只要還有可用時間就開新的一場，開打的戰鬥一律打完（可能超過可用時間）」。所以請求當下打到一半的那一場會整場算完，連同它後面的 5 秒間隔或住宿；事件的時刻可以超過現在。
- `keepEvents = cursor >= windowStart`（`windowStart = totalSeconds - 30`）以整場為單位決定要不要輸出事件；`eventsCoverAll` 只在有戰鬥被略去時是 false。窗口只影響「輸出哪些事件」，戰鬥照樣算、亂數照樣擲。
- 回傳的 `ConsumedSeconds`（`cursor`）≥ 可用時間：最後一場與它的收尾等待都算完了。`ClosingWait` 記整段最後的間隔或住宿，不論事件有沒有保留。

**伺服器怎麼存、怎麼回（`backend/EndlessBattle.Application/Adventure/AdventureService.cs`、`AdvanceResult.cs`、`backend/EndlessBattle.Domain/Adventure/AdventureWait.cs`、`SavedWait.cs`）**

- `LastSettledAt = until < now ? now : from.AddSeconds(run.ConsumedSeconds)`：結算點落在最後一場的收尾等待結束的時刻，通常在未來；通行證在現在之前到期時直接記成現在。`SavedWait` 存整段最後的等待。
- 下一次請求若 `now - LastSettledAt <= 0`，直接回空結果、不寫入。
- `WaitSecondsLeft = max(0, LastSettledAt - 現在)`，每個回應都有；`WaitEvent` 是這次事件收尾的等待，沒有事件時用存下來的那個。
- `/api/adventure/offline` 與 `/api/adventure/advance` 都呼叫 `AdvanceAsync`（`backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs`），差別只有前者多回 `offline` 報告。窗口相同。
- 結算開始時讀一次技能（`EquippedSkills.LoadAsync`），整段不變。

**前端怎麼播（`frontend/src/game/battlePlayback.ts`、`frontend/src/ui/useAdventureLoop.ts`、`frontend/src/ui/adventure/AdventureScreen.tsx`）**

- `enqueue`：`batchStart = max(收到的時刻, timelineEnd)`，事件排在 `batchStart + atSeconds`；有摘要時把第一個事件往前移到 `batchStart`。`timelineEnd = batchStart + 最後事件時刻 + 收尾等待`。
- 每幀 `takeDue`；`timelineEndsAt` 走完就立刻送下一個請求，10 秒輪詢只是備援。進場與分頁回到前景送 `enterAdventure`（offline），其餘送 `advance`。
- 回應沒有事件、還要等時，`received` 呼叫 `playback.resumeWait`，用 `stageAfterMove(waitEvent, waitSecondsLeft)` 讓舞台接著倒數（`frontend/src/game/stageModel.ts`）。這條路現在就在用：回城鎮幾秒又進冒險，那一場還沒過完，回應是空的，舞台顯示剩餘秒數——秒數可以超過 5（含那一場剩下的時間）。
- `resumeWait` 在佇列裡有傭兵戰報以外的項目時不接（`pending.some(kind !== "mercenary")`）；摘要行算在內。所以「只有摘要、沒有事件」的回應現在不會顯示倒數，`timelineEnd` 只接 1 秒（`RestAfterBatchSeconds`）。
- 摘要行文字在 `frontend/src/game/battleLog.ts`：`離開期間戰鬥 N 場（勝 W）、獲得經驗 E、金錢 M`，有的話加 `，任務進度 +K`、`，捕捉寵物 P 隻`、`，升了 L 級`，句號結尾。**沒有列掉落。**主規格沒有這一行的需求。
- 離開期間彈窗（`AdventureScreen.tsx` 的 `offlineSummary`，門檻 600 秒）與之後的升級彈窗只讀回應的 `summary`、`offline`、`levelUp`，都是整段合計，不看 `events`。

**為什麼會落後、為什麼不會追上**

進場那一批是 30 秒前到現在的戰鬥，從收到那一刻開始播，播完才要下一批；這時伺服器的結算點已經在畫面時間線的 30 秒之前，下一批又是 30 秒份。之後每一批都從收到時起算，請求往返的時間每場再加一次；落後量只增不減，直到超過 30 秒窗口的部分掉進摘要。

**哪些操作會先結算**

- 改冒險設定：`CharacterService.UpdateSettingsAsync` 先 `adventure.AdvanceAsync` 再寫設定；冒險畫面的設定面板（`AdventureSettings.tsx`）在送出前另外 `await settle()`（走輪詢那條路），讓那次結算的事件進播放佇列。
- 用膠囊、能力藥水、密藥：`InventoryService` 在 `ConsumableUse.SettlesFirst` 時先 `adventure.AdvanceAsync`。
- 換技能欄位：`SkillService.SetSlotsAsync` 沒有。前端只有冒險畫面的技能欄位選單（`AdventureSkillSlot.tsx`）會呼叫 `setSkillSlots`；角色頁沒有換欄位的入口（全專案只有這一處呼叫）。

**平衡報告**

`backend/EndlessBattle.Application/Balance/BalanceReportService.cs` 也呼叫 `AdventureSimulator.Run`，但不讀 `Events`、`EventsCoverAll`；窗口不影響戰鬥結果與亂數序列。

## Goals / Non-Goals

**Goals:**

- 進場、回到前景都不重播過去的戰鬥，畫面從現在開始。
- 穩定狀態下畫面與伺服器的差距不超過一次請求的時間，而且不會隨時間累積。
- 換技能欄位後，下一場開打的戰鬥就用新技能；換之前的時間用舊技能算。
- 離開期間彈窗、升級彈窗、摘要數字都不變。

**Non-Goals:**

- 換技能後丟掉播放佇列（做完後佇列最多只有正在播的那一場）。
- WebSocket／SSE、縮短輪詢間隔。
- 從中途接著播打到一半的那一場。
- 學技能、升技能等級前先結算。
- 摘要行的內容（見 Open Questions）。

## Decisions

### 只回報還沒有動作發生的那一場

事件只給「開打時刻在請求時刻前 1 秒內」的戰鬥。1 秒就是 `BattleTiming.EncounterLeadSeconds`：遭遇後 1 秒才有第一個動作，所以被回報的那一場只有遭遇已經發生，前端補播時只是怪物晚一點出現，不會有一串動作同時跳出來。常數放在 Domain 一處，直接引用 `EncounterLeadSeconds`。

兩個端點共用這條規則（`AdvanceAsync` 本來就是同一個）。看著畫面時，前端在等待結束的那一刻送請求，伺服器收到時那一場才開打了「一次請求上行的時間」，遠小於 1 秒，照常回報；進場時最後一場多半已經開打超過 1 秒，回應就沒有事件。

考慮過的替代做法：

- 窗口留寬一點（例如 3～5 秒），讓晚到的請求也看得到那一場：進場時有一半機會看到打到一半的那一場的前幾個動作一次跳出來，等於還是在重播過去；不採用。
- 進場用 0 秒、輪詢用寬窗口：要讓兩個端點帶不同參數，而寬窗口在輪詢時一樣會讓動作成串跳出；不採用。
- 伺服器不改、前端自己丟掉過去的事件：白送 30 秒事件，而且規格還是寫 30 秒；不採用。

代價：請求從送出到伺服器取時間超過 1 秒時（網路很慢、失敗重試、409 等下一輪），那一場不播、只出現在摘要行，畫面直接接上倒數。這是「寧可少看一場、不要落後」的取捨，使用者可改常數。

### 回報的起點從請求時刻往回算，不從模擬結束的時刻

現在的窗口是 `totalSeconds - 30`，`totalSeconds` 用的是傳給模擬器的 `to`；禁區通行證到期時 `to` 是到期時刻而不是現在。照搬的話，通行證幾小時前就到期的角色進場，會收到到期前最後一場的事件——那是幾小時前的戰鬥。改成由 `AdventureService` 把「請求時刻 − 1 秒」交給模擬器當回報起點；通行證早已到期時沒有任何一場符合，全部進摘要。

### 進場時打到一半的那一場不播，剩餘時間併進倒數

伺服器已經把那一場整場算完、結算點在它的收尾等待之後。三個選擇：

1. 從頭播那一場：落後量＝它已經打了多久（最多一整場加住宿），之後不會自己追上。
2. 從中途接著播：要把舞台狀態（雙方血量、護盾、狀態）快轉到現在，新增一套只為進場用的邏輯。
3. 不播，舞台顯示 `waitSecondsLeft` 的倒數，戰果進摘要。

選 3。落後量是 0，下一場準時開打，而且用的是已經存在的路徑（回城鎮幾秒又進來就是這樣顯示）。不自然的地方：倒數的秒數含那一場剩下的時間，「下一場」可能從 8 或 9 開始數而不是 5；住宿的倒數同理。極端情況（一場打到 40 回合上限）倒數會有幾十秒。

### 只有摘要的回應也要接上倒數

`resumeWait` 現在遇到佇列裡有摘要行就不接等待，舞台會空著、1 秒後又送請求。改成摘要行與傭兵戰報一樣不擋：回應沒有事件、`waitSecondsLeft > 0` 時一律接上倒數，摘要行照常寫進戰報。這個情況以前只在「最後一場後面的住宿超過 30 秒窗口」時出現，這次之後是進場的常態。

### 前端照伺服器的時間排事件

一批事件的收尾等待結束在「收到的時刻 + `waitSecondsLeft`」；其他事件依 `atSeconds` 與收尾等待結束時刻的差往前推。換句話說，事件的播放時刻＝收到的時刻 +（`atSeconds` − 這批已經過去的秒數），已經過去的秒數＝（收尾等待的 `atSeconds` + `waitSeconds`）− `waitSecondsLeft`。算出來早於現在的事件立刻播。

為了不讓順序亂掉，每個事件的時刻不早於前一個已排進佇列的舞台事件（含先前批次還沒播的）。`timelineEnd` 取收尾等待結束的時刻。

這樣請求往返的時間不再每場累加：每一批都對齊伺服器的結算點，畫面與伺服器只差一次回應下行的時間。現有「有摘要時把第一個事件往前移」的 `offset` 邏輯由這條規則取代。回應的事件不是以間隔或住宿收尾時（目前的模擬器不會產生，保留為保險），照現在的做法從收到的時刻排。

不對齊的話，光靠縮小伺服器的窗口會變成：落後量每場加一點，累積超過 1 秒就有一場掉進摘要，每幾分鐘發生一次。

### 換技能欄位比照改設定：後端先結算，前端先走輪詢那條路

- 後端：`SkillService.SetSlotsAsync` 驗證通過後呼叫 `adventure.AdvanceAsync`，再用結算後的角色寫入（`UpdateSettingsAsync` 的做法：推進自己提交，之後的寫入另一筆交易，撞版本回 409）。驗證不過不結算。`AdventureService` 不依賴 `SkillService`，沒有循環依賴。
- 前端：`AdventureSkillSlot` 多收一個 `settle`，存檔前 `await settle()`，跟 `AdventureSettings` 一樣從 `AdventureScreen` 的 `settleRef` 來。這樣用舊技能打的戰鬥（如果有）走 `useAdventureLoop.send` 進播放佇列；之後後端那次結算通常是空的。409 照樣往下存，其他失敗當成存檔失敗。

兩邊都做的理由與設定相同：只做後端，那次結算的事件沒有人播；只做前端，規則就靠畫面遵守。

畫面與伺服器對齊之後，換技能時結算點通常在未來，這次先結算多半什麼都不做，新技能從下一場生效。先結算是為了對不齊的時候（請求失敗後、剛回前景）不會用新技能回頭算舊時間。

角色頁沒有換欄位的入口，不用改。

### API 欄位不變

`events`、`summary`、`eventsCoverAll`、`waitSecondsLeft`、`waitEvent`、`offline`、`levelUp` 的型別與意思都不變；`eventsCoverAll` 仍是「沒有戰鬥被略去」。`PUT /api/skills/slots` 的回應不變。不用重產 OpenAPI 與 `schema.ts`，`game-api-contract` 不改。

### 摘要行照現況補規格，不改內容

進場的戰報從「摘要＋最後 30 秒的明細」變成只有摘要行，這一行現在沒有規格，照 `battleLog.ts` 的現況寫成需求「Battle log line for battles that were not played」。看著畫面時偶爾被略去的一場也用同一行（開頭仍是「離開期間」）；要不要另外措辭、要不要列掉落，留給使用者決定。

## Implementation Contract

**行為**

- `POST /api/adventure/offline`、`POST /api/adventure/advance`：`events` 只含開打時刻 ≥ 請求時刻 − 1 秒的戰鬥（連同它後面的間隔或住宿）；其餘只進 `summary`，`eventsCoverAll` 為 false。`waitSecondsLeft`、`waitEvent`、`offline`、`levelUp`、角色資料與寫入資料庫的內容與改動前完全相同。
- `PUT /api/skills/slots`：驗證 → 結算到現在（舊欄位）→ 寫入新欄位；回應形狀不變。
- 冒險畫面：進場與回前景不出現過去戰鬥的明細；沒有事件時顯示倒數（含只有摘要的情況）；事件照伺服器時間播；換欄位前先結算。

**介面**

- `AdventureSimulator.Run` 多一個「從哪個時刻起回報事件」的輸入（建議放在既有選用參數之後，預設＝`to` 往回 1 秒，測試與 `BalanceReportService` 不用改呼叫）；`AdventureService` 傳 `now` 往回 1 秒。常數改名表達新意思（例如 `ReportedStartSeconds`），值取 `BattleTiming.EncounterLeadSeconds`；`AdventureRun.cs` 的註解跟著改。
- `SkillService` 建構子多收 `AdventureService`。
- `BattlePlayback.enqueue(response, receivedAtMilliseconds)` 簽章不變，內部改用 `response.waitSecondsLeft` 對齊；`resumeWait` 不再被摘要行擋住。
- `AdventureSkillSlot` 的 props 多 `settle: () => Promise<void>`。

**驗收**

- 後端：Domain、Application、Api 三層各有測試釘住「1 秒內才回報」「打到一半不回報且 `waitSecondsLeft` 正確」「通行證早已到期不回報」；`PUT /api/skills/slots` 有「先結算」「驗證不過不結算」「沒有可結算的時間不寫等待」的測試；同一個種子下 `summary`、角色、掉落與改動前相同（既有測試不改斷言就通過的部分即是證明，另加一條平衡報告基準不變）。
- 前端：`battlePlayback.test.ts` 釘住對齊、不累積、順序、只有摘要時接倒數；`AdventureScreen.test.tsx` 釘住進場不出現明細；`AdventureSkillSlot.test.tsx` 釘住先結算再存。
- `./scripts/check.sh` exit code 0；實機項目見 tasks。

**範圍**

- 做：上列檔案。
- 不做：資料庫、OpenAPI、離線彈窗與升級彈窗的元件、輪詢間隔、`LearnAsync`、角色頁。
- 與進行中的 `refresh-skills-after-mastery` 都會碰 `AdventureScreen.tsx`（它改技能總覽重讀，這次改傳 `settle` 給技能欄位選單）；它已經 commit 在 develop，這次直接在其上修改。

## Risks / Trade-offs

- **請求慢於 1 秒時那一場不播** → 規則明確、常數一處可調；被略去的一場會在戰報留下摘要行，實機測試時看得出來。實機驗證要在 NAS 或加延遲的環境看一次（NAS 目前不能部署時，用瀏覽器的網路節流代替）。
- **進場倒數的秒數含打到一半那一場剩下的時間**，看起來比 5 秒長 → 已是現有行為（快速來回城鎮），接受。
- **對齊後事件可能立刻播**（遭遇晚一點出現）→ 只會是還沒有動作的那一場，最多晚 1 秒。
- **既有測試綁著 30 秒**（`AdventureSimulatorTests`、`AdventureServiceTests` 用 `CatchUpWindowSeconds` 算斷言；前端測試假設事件從收到時起排）→ 任務裡先做結構性調整（加參數、行為不變）再改行為，逐一更新斷言。
- **`SetSlotsAsync` 多一次結算**：請求變慢一點，且可能與輪詢的結算撞版本回 409 → 前端先 `settle()`（會等在路上的請求），之後後端那次通常是空的；409 時畫面照現有的失敗流程還原。
- **`refresh-skills-after-mastery` 尚未封存** → 兩者改的需求不同（它改「Mastery skills in the skill slot sheet and the skill rail」，這次改「Skill slot sheet」），delta 不衝突。

## Open Questions

給使用者決定，預設照建議做：

1. **摘要行要不要列掉落？** 進場後離開不到 10 分鐘只有這一行，沒有掉落（掉落已進背包）。改動前也只有最後 30 秒那幾場看得到掉落。
   - A（建議）：不改，先照現況。
   - B：`offline` 回應有 `items`，進場的摘要行後面加「，獲得道具 N 件」或列出名稱；輪詢被略去的場次沒有這份資料，只能不列。
   - C：把離開期間彈窗的門檻從 10 分鐘調低。
2. **看著畫面時被略去的那一場，摘要行開頭要不要換掉「離開期間」？** 建議不改（很少出現）；要改的話另訂一句（例如「連線延遲，略過戰鬥 N 場…」）。
3. **回報的門檻 1 秒要不要放寬？** 建議先用 1 秒，實機在慢網路下若常常略過再調。
