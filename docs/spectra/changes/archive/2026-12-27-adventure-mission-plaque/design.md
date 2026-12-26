## Context

「戰鬥畫面更新」五段裡的第四段。前三段（戰鬥圖上舞台、行進、寵物演出）已封存；第五段（技能特效外觀）另開變更。這一段跟其他段沒有相依。

現況（主 session 開檔確認）：

- 冒險中任務只有 `MissionProgressEvent`：打倒任務怪那一刻才有，欄位是 `missionId`、`title`、`monsterId`、`monsterName`、`progress`、`required`（只是那一個目標）、`requiresDelivery`、`completed`（擊殺目標都滿）、`skillTooLow`。只交道具的委託、擊殺已滿還要交付的委託，冒險中沒有任何事件。
- 前端 `frontend/src/game/stageModel.ts` 的 `missionAchieved`（`completed && !requiresDelivery && !skillTooLow`）成立時，舞台出紅緞帶 3 秒（`RibbonMilliseconds`、`useStageMarks.ts` 的 `ribbon`、`AdventureStage.css` 的 `.adventure-ribbon`）。解放任務（`missionId` 以 `liberation:` 開頭）擊殺打滿也走同一條緞帶。
- 緞帶的圖 `frontend/src/assets/adventure/ribbon.webp` 與 `--adventure-ribbon-*` 變數，地圖的地點名稱（`.adventure-map__ribbon`）也在用，**不能刪**。
- 結算回應已有「請求完成後的現況」的前例：`AreaStars`，由 `backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs` 讀、`AdventureEndpoints` 帶進 `AdvanceResponse` 與 `AdventureOfflineResponse`。移動、用道具等回應內嵌 `AdventureOfflineResponse`。
- 任務板的資料由 Domain 的 `MissionBoard.Build` 組出 `MissionBoardView.Active`（`MissionEntry` 有 `Ready`、`ExpiresAt`，每日任務的目標是該週期擲出的），`MissionService` 的私有方法 `BoardAsync` 負責讀紀錄、背包、寵物、技能。
- 任務板手邊單子的算法在 `frontend/src/game/missions.ts`：`progressRatio`、`displayTitle`、`actionLabel`、`handSlip`（第一項目標、其餘幾項、比例、蓋章）。
- 同時進行的委託上限 3 張（`MissionRules.MaxActive`）。
- 冒險頁是舊樣式頁面：顏色用 `theme.css` 的變數（遊戲前端第 3 條），不用 Tailwind 與新的共用元件。

硬規則：遊戲規則只在 Domain、Api 不計算；`schema.ts` 與 OpenAPI 用產生的；`src/game` 不 import React；動畫時長放 `timings.ts`；顏色不寫死；新畫面不用別頁的 API（使用者的偏好）。不動資料表、內容檔、admin。

## Design Source

- 來源：EBO-design 的定案表（2026-12-13）§6.1 與第二～五段交接筆記（2026-12-23）第 3 節；板子是「EBO 設計」戰鬥演出頁的 AdventureSticker。
- 快取：`.spectra/design-cache/adventure-mission-plaque/`
  - `design-adventure-sticker-final-2026-12-13.md`（§6.1 是完整數值）
  - `design-battle-segments-2-5-2026-12-23.md`（第 3 節；兩份不同時以這份為準）
  - `AdventureSticker.dc.html`（外觀與動態；板上的主角與怪物是舊小樣圖，只看掛牌）
- 使用者定的只有「放右上、點了往下展開」與「框和小三角之間不能有線」；尺寸與樣子是設計的判斷，使用者看過板子同意。

| 項目 | 數值 |
| --- | --- |
| 掛牌（收合） | right 12、top 56，62×30、圓角 15，在齒輪正下方；底與陰影同地點膠囊（`av-loc`） |
| 掛牌內容 | 左：捲軸圖示 18（向量）；右：每張委託一條細條 30×4、間隔 3，最多 3 條，照比例填色 |
| 可回報 | 那一條變金 #D9A520；掛牌右上角紅色勾章 16（向量） |
| 清單（展開） | right 12、top 92、寬 252；上緣小三角 right 26、底寬 14、高 6 |
| 清單的紙 | 框與小三角同一塊不透明 #FFFCF4；陰影用 `drop-shadow(0 3px 6px rgba(70,50,20,.26))` 包住整體，交界不能出現線（不要用 box-shadow） |
| 列第 1 行 | 標題 Noto Serif TC 700 13、過長截斷；每日任務前 7px 紅點；右邊「n / m」Cinzel 700 13，可回報時 #A87A10 |
| 列第 2 行 | 第一項目標 11px＋「＋N 項」；進度條高 5 |
| 蓋章 | 在 n / m 左邊，28px、直書，「達成」或「可交」（同任務板手邊單子） |
| 列分隔 | 虛線 |
| 推進 | 事件播到後 0.08 秒：掛牌 1→1.14→1、0.35 秒；綠色「+1」Cinzel 700 16、#3E6B22，從掛牌左邊出現，淡入 0.1、停 0.5、淡出 0.35，同時上飄 18 |
| 金框 | 掛牌外圈 4px，明暗週期 0.3 秒，1.2 秒內漸弱 |
| 加成計時列 | 有掛牌時右邊讓出 76 |

表上沒有的看快取的定案表 §6.1；那裡也沒寫的停下來問。

## Goals / Non-Goals

**Goals:**

- 冒險中隨時看得到每張手邊委託的進度與能不能回報。
- 進度在「打倒那一下」推進，不提前洩漏還沒播到的戰果。
- 紅緞帶拿掉。

**Non-Goals:**

- 在冒險頁回報、放棄、接任務。
- 解放任務的任何新提示。
- 改戰報文字、離開期間彈窗、任務板頁與 `/api/missions`。
- 換成新的共用 UI 元件（冒險頁還沒改版）。

## Decisions

### 結算回應帶手邊委託，不借用任務板 API

`AdvanceResponse` 與 `AdventureOfflineResponse` 各加 `ActiveMissions`（JSON `activeMissions`），做法比照 `AreaStars`：Application 新增 `ActiveMissionsReader`，用請求完成後的角色讀紀錄、背包、攜帶寵物、已學技能，交給 Domain 組出與任務板 `Active` 相同的內容；端點只呼叫與轉成回應。內嵌 `AdventureOfflineResponse` 的回應（移動、用道具等）自動帶到。

`MissionService.BoardAsync` 已經做同樣的讀取：把「讀資料→`MissionBoard.Build`」抽成 `ActiveMissionsReader` 與 `MissionService` 共用的一處（結構性變更，單獨 commit，行為不變），不要複製一份。Reader 只讀，不清過期紀錄（`MissionBoard.Current` 已經會略過過期的）。

回應的欄位用新的精簡型別（規格 `missions` 的表），不重用 `MissionResponse`：掛牌用不到說明、獎勵、條件、委託人。

不採用「前端另外打 `/api/missions`」：使用者的偏好是各頁用自己的 API，而且那樣每次結算要多一個請求。

每次結算多幾次讀取（任務紀錄、背包、寵物、技能）。請 EBO-dev 量一次 advance 的回應時間前後差並寫進回報；明顯變慢（估計值：多於 10 毫秒，沒量過）就停下回報。

### 掛牌每次結算都更新，不只進頁時一次

設計建議第一版只用進頁時的快照。改成每次結算都帶：這樣冒險中掉到交付道具會變「可交」、多目標任務的其他目標也對得上，而且後端做法相同、沒有多的規則。這是主 session 的決定，使用者 2026-12-27 已知情。

### 進度跟著播放走：事件設定絕對值，回應在播完時取代

回應到的時候戰鬥還沒播，直接換上新的委託現況會提前洩漏。規則（規格「Mission plaque follows the fights being played」）：

- 開頁後第一個回應立刻套用。
- 之後的回應在它的事件播完時套用；沒有事件要播就立刻套用。
- 播到 `MissionProgressEvent` 時，把那張委託、那個 `monsterId` 的進度設成事件的 `progress`（只增不減），符合 `missionAchieved` 就標成可回報。用絕對值而不是加 1，第一個回應已經含這些擊殺時才不會重複計算。

這些都是純計算，放 `frontend/src/game/missionPlaque.ts`（不 import React）：輸入現在顯示的委託、回應的委託、事件、現在時間，輸出要顯示的列與「這一刻要不要彈、要不要閃金框」。每日任務過了 `expiresAt` 就從輸出拿掉；時間由呼叫端傳入。

### 重用任務板手邊單子的算法

比例、標題去「[每日]」、第一項目標與「＋N 項」、蓋章，都用 `missions.ts` 現有的 `progressRatio`、`displayTitle`、`objectiveRows`／`handSlip`、`actionLabel`。它們現在吃完整的 `Mission` 型別：把參數型別縮成實際用到的欄位（結構性變更，單獨 commit，任務板的測試不改且全綠），讓 `activeMissions` 的項目也能傳進去。不要另寫一份算法。

「n / m」用比例的分子與分母（擊殺數＋交付數＋寵物與技能各算 1）。這是主 session 的決定：設計稿只寫「n / m」，示意都是單一擊殺目標。

### 可回報就閃金框，不分是擊殺還是交付

設計寫的是「達成時閃金框」。定成：畫面開著時，任何一張從不可回報變成可回報都閃一次（最後一擊，或回應套用後交付道具夠了）；一進頁就已經可回報的不閃。

### 掛牌是按鈕、清單的列不能按

掛牌用 `<button>`，`aria-expanded` 表示開合，名稱「任務 N」。外觀 62×30，可按範圍往外補到至少 44 高（不改外觀與位置）。清單的列只是顯示。展開後不自動收合，戰鬥照常播。

### 拿掉緞帶，圖與變數留著

移除舞台的 `ribbon` 標記、`.adventure-ribbon` 樣式、`RibbonMilliseconds` 與相關測試；`ribbon.webp` 與 `--adventure-ribbon-*` 因為地圖在用，保留。`missionAchieved` 的判斷搬到掛牌的模型用。解放任務擊殺打滿不再有舞台提示（使用者 2026-12-27：「不另做提示」）。

### 顏色放 theme.css、時間放 timings.ts

掛牌的紙色、金色、綠色、陰影加成 `--adventure-plaque-*` 變數（比照 `--adventure-ribbon-*`），CSS 不寫色碼。彈跳 0.35 秒、延遲 0.08 秒、「+1」三段時間、金框 1.2 秒與週期 0.3 秒加進 `frontend/src/motion/timings.ts`，照 `AdventureStage.tsx` 現有的做法用行內 CSS 變數帶進樣式。

## Implementation Contract

**行為**

- 兩個結算端點與內嵌結算的回應都有 `activeMissions`，內容照規格 `missions`「Adventure settlements carry the active missions」。
- 冒險頁的掛牌照規格 `adventure-screen` 的「Mission plaque」「Mission plaque list」「Mission plaque follows the fights being played」。
- 紅緞帶不再出現；戰報文字、離開期間彈窗不變。

**資料形狀**

```
activeMissions: [{
  id, title, daily,
  kills: [{ monsterId, monsterName, count, progress }],
  deliver: [{ itemId, name, quantity, owned }],
  deliverPet: { monsterId, name, carried } | null,
  requiredSkill: { skillId, name, level, met } | null,
  ready, expiresAt
}]
```

空的時候是 `[]`，不是 null。

**失敗**

- 讀手邊委託沒有新的錯誤代碼；讀不到就是結算本身失敗，照現有的失敗處理。
- 設計稿沒寫到的數值、advance 明顯變慢、抽共用讀取時發現 `MissionService` 的行為會變：停下回報。

**驗收**

- 後端：規格 `missions` 五個情境各有測試（端點層級用 `TestContent` 的任務，不讀正式內容）。
- 前端：規格 `adventure-screen` 三條新條文的情境各有測試（模型用 Vitest、畫面用 Testing Library）；外觀與動畫不寫測試。
- `./scripts/check.sh` exit 0。
- 主 session 實機：接三張委託進冒險，看收合、展開、推進、達成、可交、每日紅點；解放任務打滿沒有緞帶；390×624 與 390×780 都不擋到角色與狀態框。

**範圍**

- 在內：`backend` 的 Api、Application、Domain（任務的讀取與回應）、產生檔；`frontend` 的 `src/game`、`src/ui/adventure`、`src/motion/timings.ts`、`src/ui/theme.css`、`src/api`。
- 不在內：資料表與 migration、內容檔、admin、任務板頁、戰報、離開期間彈窗、`tools`、部署設定、其他頁面。

## Risks / Trade-offs

- [每次結算多幾次資料庫讀取] → 量回應時間；必要時之後改成只在有變動時讀，這次不做。
- [展開的清單在 624 高時會蓋住怪物名牌與怪物上半] → 設計已知，是玩家自己打開的；不自動收合。
- [掛牌 62×30 比建議的可按大小小] → 可按範圍補到 44 高。
- [第一個回應立刻套用，若它帶著要播的事件，進度會比畫面早一步] → 只發生在剛進頁那一次；事件用絕對值，不會重複計算。
- [沒在手機實機看過] → 驗收時用 390 寬的瀏覽器看；手機等部署。

## Open Questions

（無）
