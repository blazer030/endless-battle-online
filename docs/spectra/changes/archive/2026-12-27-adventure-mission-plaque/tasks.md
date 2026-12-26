## 1. 後端：結算回應帶手邊委託

- [x] 1.1 「結算回應帶手邊委託，不借用任務板 API」的結構性準備：把 `MissionService.BoardAsync` 裡「讀紀錄、背包、攜帶寵物、已學技能→`MissionBoard.Build`」抽成 `ActiveMissionsReader` 與 `MissionService` 共用的一處，行為不變。驗證：現有任務相關測試不改、全綠；單獨一個 commit（♻️ refactor）。
- [x] 1.2 [after: 1.1] 規格「Adventure settlements carry the active missions」之 advance：先寫失敗的端點測試（用 `TestContent` 的任務）——進行中的委託進度 3/5，打贏一場任務怪後回應的 `activeMissions` 是 `progress` 4、`count` 5、`ready` false；再讓 `POST /api/adventure/advance` 帶 `activeMissions`（欄位照 design「資料形狀」）。再各一條測試一次一條轉綠：只交道具且背包已夠的委託 `ready` true 且事件裡沒有任務事件；掉落補滿交付後 `owned` 與 `ready` 跟著變。
- [x] 1.3 [after: 1.2] 同一條規格之 offline 與邊界：先寫失敗測試——沒有委託時 `POST /api/adventure/offline` 的 `activeMissions` 是空清單；過了重置的每日任務不列出；讀取不改任何任務紀錄。再讓 offline 回應（含內嵌它的移動、用道具回應）帶 `activeMissions`。重新產生 `backend/openapi/EndlessBattle.Api.json` 與 `frontend/src/api/schema.ts`（`pnpm generate:api`）。量一次 advance 回應時間的前後差寫進回報。

## 2. 前端：掛牌的模型

- [x] 2.1 [after: 1.3] 「重用任務板手邊單子的算法」的結構性準備：把 `frontend/src/game/missions.ts` 的 `progressRatio`、`displayTitle`、`objectiveRows`、`actionLabel`、`handSlip` 的參數型別縮成實際用到的欄位，讓 `activeMissions` 的項目也能傳入；行為不變。驗證：任務板現有測試不改、全綠；單獨一個 commit（♻️ refactor）。
- [x] 2.2 [after: 2.1] 規格「Mission plaque」的比例與細條：先寫失敗測試，照 Example「Progress ratio」五列；再在 `frontend/src/game/missionPlaque.ts` 做出掛牌的顯示資料（每張委託的比例、是否可回報、是否有勾章；空清單時沒有掛牌）。
- [x] 2.3 [after: 2.2] 規格「Mission plaque list」的列：先寫失敗測試——進行中的列（「新人入門1」「3 / 5」「擊敗 史萊姆」、沒有章）、蓋章四種情況、每日多目標（紅點、「討伐令」「3 / 13」「擊敗 史萊姆 ＋2 項」）；再做列的資料。
- [x] 2.4 [after: 2.3] 規格「Mission plaque follows the fights being played」與「進度跟著播放走：事件設定絕對值，回應在播完時取代」「可回報就閃金框，不分是擊殺還是交付」：一次一條測試——播到事件才從 3/5 變 4/5 且給出「彈一下、+1」；最後一擊變可回報並給出金框；擊殺滿但要交付不算可回報；回應套用後交付夠了變「可交」並給出金框；`liberation:` 的事件不改任何東西；每日任務到 `expiresAt` 就消失；進頁時已可回報不閃。

## 3. 前端：畫面

- [x] 3.1 [after: 2.4] 「掛牌是按鈕、清單的列不能按」＋規格「Mission plaque」「Mission plaque list」的畫面：先寫失敗的 Testing Library 測試——沒有委託時沒有掛牌；有兩張時按鈕名稱「任務 2」；按一下展開（`aria-expanded` true）、播一場戰鬥仍開著、再按一下收合；列不是按鈕。再做 `MissionPlaque.tsx`／`.css`，外觀照 Design Source 的表與快取的 AdventureSticker 板（紙與小三角交界不能有線、可按範圍至少 44 高、加成計時列讓出 76）。「顏色放 theme.css、時間放 timings.ts」：色用 `--adventure-plaque-*` 變數，時間加進 `timings.ts`。
- [x] 3.2 [after: 3.1] 把掛牌接進冒險頁（`掛牌每次結算都更新，不只進頁時一次`）：先寫失敗測試——第一個回應立刻顯示；之後的回應要等事件播完才套用；播到任務事件時掛牌出現彈跳與「+1」的標記。再接上 `AdventureStage` 的播放。
- [x] 3.3 [after: 3.2] 「拿掉緞帶，圖與變數留著」＋規格「Battle presentation」與「The battle screen shows NPC encounters」的修改：先把現有「任務達成出緞帶」的測試改成「一般任務與解放任務達成時舞台上都沒有緞帶」，看它失敗；再移除 `ribbon` 標記、`.adventure-ribbon` 樣式與 `RibbonMilliseconds`。`ribbon.webp` 與 `--adventure-ribbon-*` 保留（地圖在用），確認地圖的地點名稱樣子沒變。

## 4. 收尾

- [x] 4.1 [after: 3.3] 在 390×624 與 390×780 各截一張收合與展開的畫面，確認掛牌不擋角色與狀態框，截圖路徑寫進回報；列出與 AdventureSticker 板的差異。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
