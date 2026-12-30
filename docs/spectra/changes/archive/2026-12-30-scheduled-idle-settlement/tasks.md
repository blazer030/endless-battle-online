## 1. 取消仍存檔（缺陷修正，先做）

開始前先讀 design 的「使用者定的」與「主 session 定的（列給使用者，可以改）」：前者不能改，後者有疑慮先回報主 session。

- [x] 1.1 請求被取消時，已算完的那一段照樣存檔（adventure-catch-up「A finished pass is stored even when its request was cancelled」）。修缺陷兩條測試：先寫 API 層級的失敗測試（Testcontainers；角色有 7200 秒沒在看的時間，`offline` 的請求在模擬進行中被取消，下一次 `offline` 沒有那 7200 秒可補），再寫最小重現（直接呼叫 `AdventureService`，取消權杖在讀完資料後取消，角色的結算點有前進）。讓模擬進行中取消的方法（例如測試用的亂數來源在第一次擲骰時取消）由你決定並在回報裡說明。兩條一起轉綠；讀資料階段被取消時什麼都不存也要有一條測試。

## 2. 最後一次玩家操作與離開上限

- [x] 2.1 新增 `characters.last_seen_at`：寫 `backend/db/ddl/V000000047__add_character_last_seen_at.sql`（`DATETIME(6) NOT NULL`，既有資料列填 `last_settled_at`；不用 `DROP`／`TRUNCATE`）→ `docker compose up -d` → `./scripts/scaffold-db.sh`。完成時 `./scripts/check-sql.sh` 通過、後端 build 無警告，Domain 的 `Character` 有 `LastSeenAt` 並由 Repository 讀寫（先寫一條 Testcontainers 測試：存入再讀出的 `LastSeenAt` 相同）。產生檔不手改。
- [x] 2.2 [after: 2.1] 玩家的請求更新 `LastSeenAt`、排程用的結算不更新（「Offline time is capped at 24 hours」第一段）。先寫失敗測試：任何已登入的遊戲 API 請求（挑 `GET /api/characters/me`、`advance`、一個城鎮的動作）都把它設成請求時刻，已存的時刻不到 60 秒時可以不寫（情境「A player in town is not away」）；由 Api 的端點過濾器呼叫 Application 的用例；沒東西可結算時也照樣存、只更新那一欄、不動角色版本（「Advance simulates the elapsed time」的情境「A request before the wait is over」「No time elapsed」改成只寫這個時刻）；不更新的那條留到 5.1 一起驗。
- [x] 2.3 [after: 2.2] 上限改從最後一次玩家操作算起（「Offline time is capped at 24 hours」與情境「Thirty hours offline」「A watching player is never capped」）。先寫失敗測試（情境「The limit does not move while catching up」：超過離開上限的請求在補完前不改最後一次玩家操作的時刻；規格例子：最後一次操作與結算點都在 108000 秒前，只模擬前 86400 秒、後 21600 秒捨棄、結算點是請求時刻、`capped` 為 true），再改 `AdventureService` 與 `AdventureSimulator` 的起訖點算法（design「24 小時上限改從最後一次玩家操作算起」；「Time without a watching request is settled at the idle pace」改成受離開上限與一段的長度限制，該條原有的情境都要仍然通過）。現有測「只模擬最後 86400 秒」的測試要改成新規則，改了哪些在回報列出。傭兵時間軸（`MercenarySimulator` 用同一個上限回溯）跟著改成不超過離開上限，並對照 `docs/spectra/specs/mercenaries/spec.md`：已確認該規格沒有不符的條文。region-liberation「Every place is entered without a key or a pass」的情境「A long stay is settled in full」跟著改成前 86400 秒。

## 3. 一次最多四小時

- [x] 3.1 [after: 2.3] 結構性變更：把 `AdventureService.SettleAsync` 裡「讀資料→模擬→寫入」的一次結算抽成可重複呼叫的一段，行為不變，前後測試都綠；單獨以結構性變更 commit。
- [x] 3.2 [after: 3.1] 一段最多 14400 秒（「A settlement advances at most four hours at a time」）。常數 `AdventureSimulator.MaxSettledSecondsPerPass` 放 Domain。先寫失敗測試：情境「A pass stops after four hours」；再寫「A short absence is one pass」。
- [x] 3.3 [after: 3.2] `advance` 與各先結算的動作一段一段補到當下、每段各自一個交易（情境「A move after ten hours settles everything first」：36000 秒落後的角色移動，存了三段後才套用移動）。先寫這條失敗測試（Testcontainers），再實作；請求在段與段之間被取消時不再開始下一段（接 1.1 的行為，補一條測試）。

## 4. 待交付的離開期間報告

- [x] 4.1 [after: 3.3] （已完成：清單與存法見 design「動工前對照後補的決定」）先讀 `LevelUpReport`、`OfflineReport`、`AdvanceSummary` 與 `docs/spectra/specs/level-up-popup/spec.md`，列出跨多次結算要保存哪些資料才能組出同樣的回應，把清單與資料表欄位的存法回報主 session，確認後再寫 migration。這一項的完成是那份回報，不寫程式。
- [x] 4.2 [after: 4.1] 新增 `character_away_reports`：`backend/db/ddl/V000000048__create_character_away_reports_table.sql` → `docker compose up -d` → `./scripts/scaffold-db.sh`；Application 的 Repository 介面與 Infrastructure 的實作（轉換只在 Infrastructure）。先寫 Testcontainers 測試：存入、累加、讀出、清除。
- [x] 4.3 [after: 4.2] 每一段結算把結果併入待交付的報告，含傭兵戰報（「Gains settled between reports are kept for the next report」第一段；情境「Changing a skill slot keeps the gains for later」「The mercenary's fights from several passes」）。先寫失敗測試，再實作；什麼都沒結算時不建立報告也要有測試。
- [x] 4.4 [after: 4.3] 交付的回應回報整份並清掉待交付的報告，`advance` 與轉生也算（同一條的第二、三段；情境「Using an item delivers the pending report」「An advance that settles a missed fight leaves nothing pending」「A rebirth delivers the pending report」；期間轉職、換傭兵、道具已從內容移除各一條測試；`awaySeconds`、`levelBefore`、`items`、`discardedItems`、`missions` 與升級回報的新定義見「Entering the adventure settles and reports the time away」）。先寫失敗測試，再實作。
- [x] 4.5 [after: 4.4] `offline` 一次只補一段並回 `caughtUp`（「Entering the adventure settles and reports the time away」；情境「Ten hours away take three requests」「Away longer than the cap」「Nothing to settle」「Returning after an hour」）。先寫「Ten hours away take three requests」的失敗測試；`caughtUp` 為 false 時不清報告。用道具、移動、換星數、解放、轉生的回應的 `offline.caughtUp` 一律為 true，各補一條斷言。`dotnet build` 後更新 `backend/openapi/EndlessBattle.Api.json`，`cd frontend && pnpm generate:api` 更新 `schema.ts`（都不手改）。

- [x] 4.6 [after: 4.5] 入住時刪舊住宿的門檻（inn「Old stays are removed when booking」的新情境「A stay that unsettled time still needs is kept」）：先寫失敗測試，再改刪除門檻為「入住時刻 − 86400 秒」與角色結算點兩者較早的。

- [x] 4.7 [after: 4.5] `POST /api/adventure/catch-up`（adventure-catch-up「Returning to the game settles the time away」）：先寫失敗測試——情境「Ten hours away are settled on returning」與「A character that never departed」（還沒出發過的角色不會開始冒險）；回應與 `offline` 同形、照同樣的規則交付待交付的報告。更新 OpenAPI 與 `schema.ts`（產生）。

## 5. 排程、閘門與紀錄

- [x] 5.1 [after: 4.5] 同一個角色同時只有一份結算（「One settlement at a time for a character」）：Application 的 `ICharacterSettlementGate`、Infrastructure 的行程內實作（單例）。先寫失敗測試：情境「A retry does not simulate the same time twice」（兩個並行的 `offline`，那段時間只模擬一次、都不回 409）；不同角色互不等待也要有一條。
- [x] 5.2 [after: 5.1] 排程用例（scheduled-settlement「The server settles idle time on a schedule」「One character's failure does not stop the round」；scheduled-settlement 情境「A watching player is left alone」（結算點距現在不到 60 秒的角色不結算，常數放 Domain）；adventure-catch-up 情境「The schedule stops at the away limit」「Two scheduled passes then a return」「What the schedule settled is reported on return」「The schedule skips a character being settled」；pets「Hunger lowers satiety only」的情境「The schedule does not make the pet hungry」）。Application 新增一個用例：列出要結算的角色、各結算一段、不開遭遇、不更新 `LastSeenAt`、不擲寵物飢餓、結果併入待交付的報告、單一角色失敗記警告後繼續。每個情境先寫失敗測試再實作（Testcontainers，直接呼叫用例，不靠計時）。
- [x] 5.3 [after: 5.2] Api 的背景服務依 `Adventure:IdleSettlement:Enabled` 與 `Adventure:IdleSettlement:IntervalSeconds` 定期呼叫 5.2 的用例（情境「The schedule is turned off」）。`appsettings.json` 預設啟用、300 秒；測試主機關閉。先寫測試：關閉時不註冊或不執行；啟用時用可控制的計時觸發一輪。背景服務裡不寫遊戲規則。
- [x] 5.4 [after: 5.2] 結算紀錄（design「結算紀錄經由 Application 的介面輸出」；scheduled-settlement「Every settlement pass is recorded」）：Application 的 `ISettlementLog`、Api 以 `ILogger`（Information，類別不在 `Microsoft.AspNetCore` 底下）實作。先寫測試：排程的一段記一筆（角色編號、來源、秒數、毫秒、是否還有剩）、沒結算時不記、內容不含帳號名稱與角色名稱。

## 6. 前端

- [x] 6.1 [after: 4.5] `offline` 回應的轉換加上 `caughtUp`（Converter.toVo；缺欄位照現有規則報錯）。先寫轉換的失敗測試。
- [x] 6.2 [after: 6.1] 進冒險頁時 `caughtUp` 為 false 就立刻再打，直到 true；期間維持讀取中的畫面並顯示「結算離開期間的冒險」；離開期間彈窗與升級彈窗只用 `caughtUp` 為 true 的回應判斷（adventure-screen「Loading and connection states」的兩個新情境）。狀態放 `src/game` 的純 TS 物件，先寫那裡的失敗測試，再接畫面；文字是否出現可以測，樣式不寫測試。新的時間常數（若需要）放 `src/motion/timings.ts`。

- [x] 6.3 [after: 4.7, 6.1] 進遊戲就結算（title-and-character-creation「Load the character before entering」的兩個新情境）：讀到角色後打 `catch-up` 直到 `caughtUp` 為 true 才顯示歡迎回來，期間墨點下顯示「結算離開期間的冒險」，失敗照讀取失敗處理。狀態放 `src/game`，先寫那裡的失敗測試再接畫面。
- [x] 6.4 [after: 6.3] 城鎮回報離開期間（town-screen「The time away is reported on arriving in the town」三個情境）：進城鎮時符合條件就由主角回報一次、之後接升級回報；沿用冒險頁的對話步驟與卡片元件，不新做視覺。先寫失敗測試。動工前先對照 `docs/spectra/specs/level-up-popup/spec.md` 與冒險頁現有的回報流程，若沿用上有做不到的地方，停下回報主 session。
- [x] 6.5 [after: 6.3] 長時間隱藏回到歡迎回來（title-and-character-creation「A long time hidden returns to the welcome」、adventure-screen「Settling on entry and polling」的新情境與改過的情境）：隱藏 600 秒以上再顯示時關掉目前畫面、重走開啟的讀取流程；少於 600 秒不變。常數放 `src/motion/timings.ts`。先寫失敗測試（用假時鐘）。

## 7. 收尾

- [x] 7.1 [after: 5.3, 5.4, 6.2, 6.4, 6.5] 本機實機確認並截圖（逐格記錄讀取中、結算中文字、歡迎回來、城鎮回報各出現了什麼）：把測試角色的 `last_settled_at`、`last_seen_at` 調到 10 小時前後重新整理頁面，看到三次 `catch-up`、歡迎回來、城鎮上主角回報整段；長時間隱藏後回到歡迎回來。另外：把一個測試角色的 `last_settled_at`、`last_seen_at` 調到 10 小時前，進冒險頁，網路面板看到三次 `offline` 後進場、離開期間彈窗顯示整段；啟用排程、間隔調短後等一輪，API 紀錄出現來源為排程的一行。把觀察到的每次耗時寫進回報。測試帳密只放在暫存檔、不印出。
- [x] 7.2 [after: 7.1] `./scripts/check.sh` exit code 0。

## 8. 審查後的修正（2026-12-30）

- [x] 8.1 待交付報告用 Infrastructure 自己的儲存形狀，讀不懂的記警告後丟棄（adventure-catch-up「Gains settled between reports are kept for the next report」）。驗證：讀固定 JSON 字串的測試、壞資料不讓請求失敗的測試。
- [x] 8.2 最外層交易結束後清追蹤：兩段結算之間有別的請求改了同一列，第二段的掉落仍寫進去。驗證：重現的測試先失敗後通過。
- [x] 8.3 最後操作時間只往後寫。驗證：較舊的寫入後到，時間不變。
- [x] 8.4 轉職後交付的升級回報只報後面職業的熟練度（level-up-popup「Responses that gain levels carry a level-up report」的轉職情境）。
- [x] 8.5 報告在套用改動的交易裡取出，移動、換星數、解放、用道具、轉生與同時的 `offline` 不會各報一次。
- [x] 8.6 `capped` 跟著報告存，只捨棄時間的那一段也留下報告。
- [x] 8.7 城鎮展開期間設施不能按（town-screen「The time away is reported on arriving in the town」）。
- [x] 8.8 補測試：排程 59／60 秒、換技能欄位後的收穫、在城鎮的玩家仍被排程結算、整輪失敗後下一輪照常。
- [x] 8.9 開啟流程的請求最多送 3 次（title-and-character-creation「Load the character before entering」的三個新情境）。
- [x] 8.10 [after: 8.9] 修正後 `./scripts/check.sh` exit code 0，並在本機重做實機確認。
