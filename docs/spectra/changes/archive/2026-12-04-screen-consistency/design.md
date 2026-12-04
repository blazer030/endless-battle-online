## Context

2026-12-04 盤點新設計各畫面（城鎮、旅館、同伴、勳章所、任務板、角色、背包、商店、鐵舖）的等待、失敗、讀取、返回鈕與停用，使用者逐項決定。現況重點：

- 共用等待：`useActionFeedback()` 回傳 `phase` 與 `run(send)`，`ActionWait` 依 `phase` 擋點擊、0.45 秒後出墨點（`action-feedback` 規格）。角色、背包、商店、鐵舖已用；旅館（`InnScreen.book` 的 `booking`）、同伴（`useKeeperPage.perform` 的 `busy`）、勳章所（`HonourScreen.exchange` 的 `busy`＋`honour-sheet__seal--busy`）、任務板（`MissionsScreen.send` 的 `busy`＋`missions-sheet__seal--busy`）各自處理。
- 失敗文字：`action-feedback` 規定斷線或沒有認得的原因顯示「連線失敗」、否則只顯示第一個認得的原因。角色頁（`learnFailureText`、`jobChangeFailureText`）照做；背包（`BagScreen` 呼叫 `errorMessage`）、商店（`purchaseFailureText`）、鐵舖（`forgeFailureText` 退回 `errorMessage`）用 `game/inventory.ts` 的 `errorMessage`：空原因給 `GenericErrorText`、多個原因用「、」串接、不認得的代碼經 `errorText` 變成 `GenericErrorText`。
- 錢不夠重讀：旅館與同伴在 `NOT_ENOUGH_MONEY` 時重讀角色；商店購買、鐵舖合成、角色頁學技能不重讀。勳章所兌換不花錢，不涉及。
- 讀取失敗：舊四頁由 NPC 說、新四頁用「X的資料讀不到。」；米菈入口與獸欄頁兩句不同；商店列表寫「角色的資料讀不到。」但同時讀背包；任務板重試鈕自寫 `<button class="seal">`；派駐清單（`HallPage.openPlaces`）失敗借用動作失敗台詞且沒重試；鐵舖讀取失敗只有翻開帳簿才看得到。
- 返回鈕：共用 `companions/BackButton`（class `.inn__back`，樣式在 `InnScreen.css`，沒有停用樣式）；旅館自寫同 class 的按鈕；勳章所與任務板各寫一次 `opacity: 0.45` 的停用規則；商店店內菜單打開時返回鈕的 `onClick` 直接不動作、外觀沒變；鐵舖帳簿打開時返回鈕沒擋。
- 讀屏：失敗有 `role="alert"`、`role="status"`、`aria-live`、沒標示四種；讀取中只有角色頁有 `aria-label="讀取中"`（沒有 role）。
- 彈窗按鈕：`Popup` 預設的「確定」是 `.popup__button--confirm`（紅底），共用失敗彈窗、`LearnedPopup`、`JobChangedPopup`、鐵舖結果彈窗（沒有「再一次」時）都用它；淺色鈕 `.popup__button` 是 `--umber-deep` 字、`--umber` 0.4 內框。
- 停用樣子：透明度 0.3～0.45 六種、灰階 0～0.85 四種；`.job-detail__change` 與 `.forge-card__modes` 用換顏色表示停用，鐵舖同類／異類的原因小字在停用按鈕裡會跟著變淡。EBO-design 2026-12-04 訂了按鈕規則（已寫進 `.claude/skills/ebo-design-rules`「按鈕」一節）。
- 10 條 `:active` 沒寫 `:not(:disabled)`；旅館重試印章靜止 −3°、按下 −4°；職業列表 `.job-list__tier` 的 hover 沒排除停用。

硬規則：只改遊戲前端 `frontend/src/`；顏色只用 `theme.css` 變數（這次不新增顏色）；動畫與時長常數在 `src/motion/timings.ts`（不新增）；樣式不寫測試，只在畫面確認；不涉及內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由。

## Goals / Non-Goals

**Goals:**

- 四個內頁的玩家動作走共用等待；勳章所與任務板印章閃爍刪除。
- 背包、商店、鐵舖的失敗文字符合 `action-feedback` 規格。
- 所有可能被 `NOT_ENOUGH_MONEY` 拒絕的動作都在背景重讀角色。
- 讀取失敗台詞、重試鈕、派駐清單與鐵舖的讀取失敗、書開著時的返回鈕、返回鈕停用樣式、讀屏標示照使用者決定統一。
- 彈窗按鈕顏色與停用兩級照設計規則。
- 修掉 10 條 `:active`、旅館重試印章角度、職業列表 hover。

**Non-Goals:**

- 舊四頁的失敗改用彈窗；NPC 位置與角色頁布局（記在 `.spectra/todos.json`，之後先改設計稿）。
- CharacterFit、ForgeFit 板子更新（EBO-design 另行處理）；背包排序鈕維持藏起來。
- 標題登入／註冊、建角出發、冒險頁、打開畫面的佔位樣子、返回鈕顏色與層級、城鎮加成隱藏、商店與鐵舖印章樣式合併。
- 後端與 API。

## Decisions

### 四個內頁的動作改經 useActionFeedback().run

每頁（同伴是每個 keeper 頁）呼叫一次 `useActionFeedback()`，請求包進 `feedback.run(...)`，舞台根節點最後放 `<ActionWait feedback={feedback} />`，`run` 交回後才套用成功或失敗。原本的 `booking`／`busy` 狀態改成 `feedback.phase !== "idle"` 推得，只留在事件處理裡擋重複觸發，不再用來停用按鈕：等待時印章、動作鈕、關閉與返回鈕都維持原樣（跟商店、鐵舖、背包一樣），點擊由 `ActionWait` 擋住，鍵盤連按由 `run` 本身擋下。`HonourSheet`、`MissionSheet` 拿掉 `--busy` class 與 `aria-busy`，`HonourScreen.css` 的 `.honour-sheet__seal--busy`、`@keyframes honour-busy` 與 `MissionsScreen.css` 的 `.missions-sheet__seal--busy` 相關規則刪除。替代方案「保留 busy 樣式再疊墨點」不採用。

### 同伴把 run 放在 useKeeperPage

`useKeeperPage` 內呼叫 `useActionFeedback()`，`perform` 改成 `feedback.run(action)` 後依結果套用，`speak()` 與 `alive` 在交回後判斷；hook 多回傳 `feedback`，`busy` 保留、值改由 `phase` 推得。`StablePage`、`HallPage` 各放 `ActionWait`。

### 共用失敗文字 failureText

`game/inventory.ts` 新增 `failureText(reasons: readonly string[] | null): string`：`null`（沒連到伺服器）或沒有任何認得的代碼時回「連線失敗」；否則回第一個認得代碼的 `reasonText`。「認得」＝`fixedReasonTexts` 有、或是 `STAT_TOO_LOW:`／`MISSING_TOOL:` 前綴、或 `errorText` 表有。背包改呼叫 `failureText(ApiError ? reasons : null)`；`purchaseFailureText`、`forgeFailureText` 的退回改成 `failureText`，商店改傳 `null` 表示斷線。`errorMessage` 沒有其他使用者後刪除。替代方案「改 `errorMessage` 本身」會讓名稱與行為不符，不採用。

### 錢不夠重讀角色放在 run 之後

商店購買、鐵舖合成、角色頁學技能失敗且原因含 `NOT_ENOUGH_MONEY` 時，在 `run` 交回並顯示失敗彈窗後另外 `api.getMyCharacter()`，讀到就更新畫面上的角色並交回遊戲畫面（`onCharacterChange`），讀不到維持原樣。不包進 `run`，不延長擋點擊層。旅館、同伴照舊，但同樣移到 `run` 之後。

### 讀取失敗的台詞與重試

- `game/companions.ts` 的 `stableLoadFailed` 改回 `MiraLoadFailedGreeting`（「咦，獸欄的名簿一下子找不到了……」）。
- 商店列表讀取失敗字改成「商店街的資料讀不到。」。
- 任務板 `MissionBoard` 的重試改用 `title/Seal` 的 `<Seal label="再試一次">`，保留 `missions-board__retry` class 定位。
- 派駐清單：新增事件 `placesLoadFailed`，巴頓說「嘖，冒險地的清單一時翻不到……」（標成失敗），派駐羊皮紙裡顯示 `<Seal label="再試一次">`，按下再呼叫 `openPlaces`（照舊清空清單、重讀）。
- 鐵舖：`smithLine` 多一個參數 `loadFailed: boolean`；`moment === "closed"` 且讀取失敗時回「嘖，帳簿一時找不到……」，其他時刻不變。

### 書開著時返回鈕停用

`BackButton` 已有 `disabled` prop。商店店內在 `book.phase !== "closed"` 時、鐵舖在帳簿不是闔著（`moment !== "closed"`）時傳 `disabled`。`.inn__back:disabled { opacity: 0.45; cursor: default; }` 寫在 `InnScreen.css` 的共用規則，勳章所、任務板各自的同樣規則刪除（它們的 z-index 規則保留）。旅館改用 `BackButton`（結構性變更，行為不變，單獨 commit）。

### 讀屏宣告

- `KeeperSay` 依 `line.failed` 給 `role="alert"`，否則 `role="status"`；勳章所櫃檯泡泡依 `greeting.failed` 同樣切換；角色頁讀取失敗區塊加 `role="alert"`；旅館泡泡在讀取失敗、訂房失敗、錢不夠、門檻存檔失敗的台詞時加 `role="alert"`（其他維持 `aria-live="polite"`）。
- 新增 `ui/feedback/LoadingStatus.tsx`：`<LoadingStatus />` 輸出看不見的 `<span role="status">讀取中</span>`（隱藏寫法同 `.bag-dialog__status`，樣式放 `ui/feedback/LoadingStatus.css`）。旅館、同伴入口、獸欄、傭兵所、勳章所、任務板、角色、背包、商店列表、商店商品頁、鐵舖在讀取中各放一個；角色頁原本的 `aria-label="讀取中"` 拿掉，避免重複。

### 彈窗按鈕顏色與停用兩級照設計規則

- `.popup__button`（淺色）改成 `--paper` 底、`--ink` 字、`--umber` 細框；`.popup__button--confirm` 只留寬 150 置中的版位、拿掉紅底，所以共用失敗彈窗、`LearnedPopup`、`JobChangedPopup`、鐵舖單鈕結果彈窗的「確定」都變淺色；`.popup__button--go` 維持紅底。兩顆鈕的排法（淺左紅右）現況已符合，不改。
- 停用一級（opacity 0.45＋grayscale 0.85）：`.seal`、`.forge-seal`、`.shop-purchase__seal`、`.skill-card__learn`（已符合）、`.stable-fruit`（0.38＋0.6 改）、`.job-detail__change`（換色改成一級）、`.bag-button--primary`、`.forge-result__buttons .popup__button--go`。
- 停用二級（只有 opacity 0.45）：`.bag-button`（0.4＋灰階 0.5 改）、`.bag-dialog__stepper`、`.inn-threshold`、`.shop-purchase__quantity`、`.forge-card__count`（0.35 改）、`.rename-field__ok`、`.create-back`、`.forge-card__row`、`.forge-card__safe`（0.42 改）、`.create-stat`（0.3 改）、`.forge-card__modes`（換色改成文字 0.45）；其餘已是 0.45 的不動。
- `.companions-button`（含 `--muted`、`--quiet`）與 `.companions-head__pen` 只會在等待時停用；照「等待時按鈕維持原樣」改成不停用後，它們的 `:disabled` 規則一併刪除。
- 鐵舖同類／異類：`MergeCard` 把「同類」「異類」包進 `<span>`，停用時只有這個 span 變淡，原因小字 `<small>` 維持 `--umber-faded` 不淡。
- 照「樣式不寫測試」，以 grep 與實機截圖驗證。替代方案「照各板子原本的數值」不採用：使用者要統一。

### CSS 規則與小毛病

10 條 `:active` 改成 `:not(:disabled):active`：`.inn-sheet__close`、`.companions-door`、`.hall-note`、`.job-switch__button`、`.shop-interior__menu`、`.shop-menu__strap`、`.shop-purchase__close`、`.bag__sort-menu button`、`.bag__grid .bag-cell--expand`、`.bag-detail__close`。`.seal.inn__retry-seal` 靜止加 `rotate(-4deg)`。`.job-list__tier` 的 hover 選擇器加 `:not(:disabled)`。照「樣式不寫測試」只在畫面確認，另以 grep 驗證。

## Implementation Contract

**行為**

- 四個內頁按下送出動作後整個舞台立刻不能點；回應超過 0.45 秒出現名稱「等待中」的墨點，至少停 0.3 秒；結果與 NPC 台詞在墨點收掉後才出現；勳章所、任務板印章等待時不壓下、不閃爍。
- 背包、商店、鐵舖的失敗彈窗：斷線或不認得的原因顯示「連線失敗」；有認得的原因只顯示第一個。
- 旅館入住、同伴雇用與餵果實、商店購買、鐵舖合成、角色頁學技能被 `NOT_ENOUGH_MONEY` 拒絕後，畫面上的金錢換成重讀到的值。
- 讀取失敗：獸欄頁米菈說「咦，獸欄的名簿一下子找不到了……」；商店列表顯示「商店街的資料讀不到。」；任務板「再試一次」是共用印章；派駐清單讀不到時巴頓說「嘖，冒險地的清單一時翻不到……」、羊皮紙裡有「再試一次」；鐵舖讀不到時帳簿闔著的鐵匠說「嘖，帳簿一時找不到……」。
- 商店菜單或鐵舖帳簿不是闔著時，返回鈕停用且半透明。
- 讀取失敗與失敗台詞以 `role="alert"` 宣告；讀取中有名稱「讀取中」的 `role="status"`。
- 單鈕彈窗的「確定」是淺色；停用一律 0.45，有顏色的再灰階，原因小字不淡。

**介面**

- `failureText(reasons: readonly string[] | null): string`（`game/inventory.ts`），取代 `errorMessage`。
- `smithLine(ledgerIndex, moment, loadFailed)`。
- `useKeeperPage` 回傳多 `feedback: ActionFeedback`。
- `LoadingStatus` 元件，無 props。

**失敗**

- 背景重讀角色、勳章所清單、任務板失敗時安靜維持原樣。
- 畫面在等待中卸載時，`run` 交回後不套用結果（照舊 `alive`）。

**驗收**

- 每條規格情境對應一條測試（見 tasks）；修缺陷的第 2 項有 API 層級（畫面）與最小重現（`failureText` 單元）兩條測試。
- `grep -rn "seal--busy\|honour-busy\|errorMessage(" frontend/src` 無結果。
- 10 條 `:active` 用 `grep -n ":active" <檔案>` 確認都帶 `:not(:disabled)`。
- 瀏覽器實機確認並截圖；`./scripts/check.sh` exit 0。

**範圍**

- 只改上列畫面的 UI、`game/` 的文字函式與測試；`action-feedback` 的 `ActionWait`、`useActionFeedback`、`FailurePopup` 不改。

## Risks / Trade-offs

- [成功台詞晚出現] 回應慢時台詞與資料要等墨點淡出才出現 → 與其他新畫面一致，接受。
- [既有測試時間點] 回應 0.45 秒內回來時 `run` 不等計時器，多數既有測試不受影響；懸著的測試要多推進時間 → 實作時逐條修。
- [「連線失敗」範圍變大] 不認得的伺服器代碼也顯示「連線失敗」，可能誤導 → 這是 `action-feedback` 既有規格，照規格；新代碼要記得補文字。
- [變更項目多] 12 項分屬多頁 → tasks 依畫面與主題切開，各自可單獨驗證與 commit。
