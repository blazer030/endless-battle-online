## Context

冒險頁是第九個、也是最後一個換成新比例（390×624～780）的畫面。現在「出發」會打開舊外殼 `AdventureScreen`（375×667）：頂欄、地點鈕（開 `WorldPanel`）、「設定」（開 `SettingsPanel`）、Pixi 對戰舞台（`PixiStage`＋`StageRenderer`）、`BattleLog`，底部分頁「冒險／技能」（技能分頁是只剩技能欄位的 `SkillsScreen`）。

可以沿用的純模型（`frontend/src/game/`）：`BattlePlayback`（把回應排進佇列、依時間交出、尚未播出的增量從已確認的角色扣回）、`stageModel`（事件 → 舞台狀態與效果）、`battleLog`（事件 → 戰報行，四種 kind，最多 200 行）、`world`（等級標籤、禁區通行、移動原因文字）、`settings`、`skills`。輪詢在 `useAdventureLoop`（每 10 秒、背景不輪詢、409 忽略）。共用元件：`RevealLayer`、`StageFrame`、`useActionFeedback`＋`ActionWait`、`FailurePopup`、`LoadingStatus`、`HiddenAlert`、`TownBonuses`。

前置變更 `adventure-screen-api` 提供：`POST /api/adventure/offline`（advance 的全部欄位＋`offline`）、`summary` 的住宿數字、`GET /api/world` 的 `monsters`、`encounter` 的 `monsterLevel` 與 `petGuard`。`GET /api/skills` 已經有每個職業的技能與數值列（`SkillOverviewVo.jobs`），技能欄位用得到的資料都在。

使用者的決定：

- 2026-12-04：戰鬥演出只做示意（共用一張主角圖、一張怪物圖，攻擊與被打有一點效果）；地點面板列怪物（常見／稀有）；冒險設定與技能欄位按了就存；回來時跳離線摘要彈窗、這次做完整；稿子沒畫的功能全部保留；狀態框顯示金錢。
- 2026-12-05：怪物要面向主角；戰報不放回合數；技能冷卻數字不做；推薦等級不校正；每次進冒險頁打 `POST /api/adventure/offline` 做離線結算、離開超過 10 分鐘才跳；advance 不再負責離線結算。

## Design Source

- 來源：新成品「EBO 新比例畫面」https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `AdventureFit`，板子名「冒險（新比例 390×624～780）」，v80（2026-12-05 取得；v74 初稿，v76 改怪物朝向、拿掉回合數與冷卻、換上示意圖，v78 離線摘要補「付不起住宿」一列，v80 離線摘要上半部固定不捲動）。
- 產生器：`.design-work/work/adventurefit/build.py`（地點讀 `world.json`、怪物讀 `monsters.json`、技能讀 `skills.json`）；說明區的文字是設計的規則全文。
- 快取：`.spectra/design-cache/adventure-screen/AdventureFit.dc.html`（git 忽略）。
- 看稿：`python3 .claude/skills/ebo-canvas/scripts/canvas.py play AdventureFit -c fit/src -o av -s "this.startView = 'fight';=>this.startView = '<狀態>';"`，再 `canvas.py shot av --size 1990x1000`（三種高度並排）。
- 狀態 `startView`：
  - 主畫面：`fight`、`open`、`tip`、`logDrop`、`logTrig`、`buff`、`moved`
  - 舞台上：`loading`、`unstable`、`levelup`、`dead`、`rest`、`escape`、`timeout`、`potion`、`pet`、`petOut`、`npc`、`npcQuiet`、`mission`、`capture`、`drop`
  - 禁區：`passOn`、`passEnd`、`temple`
  - 地圖：`map`、`mapPanel`、`mapSub`、`mapOther`、`mapTemple`、`mapPass`、`mapKey`、`mapNoKey`、`mapExpired`、`mapLoading`、`mapFail`
  - 冒險設定：`settings`、`setSpecial`、`setOdd`
  - 技能欄位：`slot2`、`slot4`、`slot5`
  - 離線摘要：`offShort`、`offFull`、`offMax`
  - 等待與錯誤：`waitDots`、`ngNet`

| 項目 | 值 |
| --- | --- |
| 舞台 | 寬 390，高 H＝624／700／780 |
| 展開圓心 | (300, H − 114)，TownFit 出發羅盤的中心（羅盤 left 226、寬 148、離底 40）；沿用共用 `RevealLayer` 的時長（`RevealMilliseconds`），「城鎮」收回同一點 |
| 戰報 | 高 LH＝160 + (H − 624)/156 × 60（160／189／220），離底 12，left／right 12；一行 13px、行距 1.45、行間 6；上下緣淡出 28px、不加箭頭 |
| 狀態框 | 高 134，戰報上方間隔 8，top＝H − 12 − LH − 8 − 134（310／357／406），left／right 12 |
| 狀態框上排 | 名字欄寬 106：名字 16px、職業＋Lv 13px、金幣＋金錢 13px（第三行）；右邊 HP／SP／EXP 三條，條高 15、數字 11px 寫在條內靠右 |
| 技能列 | 五顆 48 的印章，1～3 主動、4～5 被動，中間一條分隔線；印章寫技能名前兩字，空的寫「空」；觸發時發金光；提示泡泡寫技能名 Lv＋一句條件 |
| 舞台圖 | 從 0 到 SH＝狀態框 top + 24（334／381／430）；背景 cover、貼下緣；地面線＝SH − 40（294／341／390） |
| 角色 | 主角框 132×132（示意圖 676×919 等比縮小、朝右）、怪物框 124×118（示意圖 730×830 等比縮小、朝左）、寵物 62（CompanionsFit 通用剪影），都對齊地面線；帶寵物時主角左移 12 |
| 上方 | 返回 (8, 12)；地點條置中 top 12、高 34（禁區多一行時 46）；設定齒輪 right 10 top 9；加成圖示列 top 56（禁區多一行時 68） |
| 示意演出 | 主角出手：前衝 34px；怪物被打：閃白、往右後退 9px、HP 條白色掉血段、傷害數字往上飄；怪物出手：往左撲 26px；主角被打：抖、閃紅、頭上傷害數字。升級不播攻擊動作，喝藥不出被打的數字 |
| 倒下 | 主角灰階，以腳底為軸躺平：translate(58px, −40px) rotate(−90deg)；右邊深色牌「倒下了」＋大數字倒數＋「休息後回到 …」 |
| 掉落 | 道具名金字深邊 14px，逐一飄起，間隔 0.45 秒 |
| 緞帶 | 任務達成、捕捉成功用地圖面板同一條紅緞帶，3 秒淡出 |
| 膠囊 | 「連線不穩，稍後自動重試」深紅＋三個閃點；「已前往 …」深色、3 秒；都在狀態框上方 |
| 地圖 | 木桌＋世界地圖，上方大陸捲軸分頁（地圖區 top 92）；圖釘顏色：推薦 #2F7A6A、偏難 #C9473A、偏易 #9A8462、禁區 #6A4E8A；面板高＝H × 0.5 + 80（392／430／470），打開時地圖不縮放、把選中的地點平移到面板上方那段的中間；名牌 Lv 範圍、「目前所在」、常見／稀有標籤 11px |
| 地點面板 | 紅緞帶地點名、等級範圍與標籤（禁區改通行狀態，同一行）、小地區卡 2×2、怪物清單在面板內捲動、右下紅色「前往」；沒有小地區的地點不畫 2×2 |
| 冒險設定 | 羊皮紙面板；四張卡：攻擊方式（三選一）、自動用藥 HP／SP、自動住宿 HP／SP、逃跑 HP；−1 的量條變斜線、字灰色 |
| 技能欄位 | 同一張羊皮紙；上面目前那張（金框）＋紅色「卸下」；下面依職業分組的卡片，卡上「欄位 N」黃標；區內捲動、上下淡出 |
| 離線摘要 | CharacterFit 的紙框彈窗；上方固定段高 160（標題、離開多久、虛線、戰鬥場數、勝／敗／膠著／逃跑四格），不捲動（使用者 2026-12-05 的要求）；「確定」淺色、寬 150、高 36、固定在底部；內容多時彈窗 top 24～bottom 24，只有固定段以下（升級、獲得、花費、道具、任務、捕捉、傭兵）在區內捲動，可見高 324／400／480（H 624／700／780），上下緣 30px 淡出（同技能欄位；在最頂端時上緣不淡出、捲到底時下緣不淡出）；內容少時彈窗縮成內容高並置中 |
| 戰報顏色 | 一般＝墨色、淡色 #9A8462、掉落 #7A5208 粗體、觸發 #9A2A1E 粗體 |
| 等待／失敗 | 沿用共用元件（`ActionWait`、`FailurePopup`）；按鈕等待時不變灰 |
| 素材 | 新的只有兩張示意圖：主角 `adv-hero-proxy`（blob 9f56ef5a04781515b7b43d578a2ba157）、怪物 `adv-monster-proxy`（blob 229c545dac973c5e733f856f74c37aa9）；其他沿用 EBO DEMO：21 張戰鬥背景（已在 R2）、世界地圖與木桌、捲軸分頁、面板花紋框、紅緞帶、小地區卡、羊皮紙、主動／被動印章底、齒輪、金幣、紅印章、通用寵物剪影 |

色碼、陰影、動畫曲線與其他細節照快取檔裡 AdventureFit 的樣式（`.av-*`、`.m-*`、`.po-*`、`.pop-off`）與它引用的 HomeJ、TownFit、ForgeFit 共用規則。

## 功能對照

設計稿與程式的差異在 2026-12-04、12-05 逐項跟使用者確認過：

| 項目 | 結論 |
| --- | --- |
| 戰鬥演出 | 只做示意，共用兩張圖；精靈圖動作之後另案 |
| 稿子沒畫的狀態（讀取、連線不穩、升級、倒下、住宿、逃跑、膠著、喝藥、寵物、NPC、任務、捕捉、禁區通行） | 全部保留，設計已補畫 |
| 地點面板的怪物 | 後端補清單，常見／稀有 |
| 技能冷卻數字 | 不做，設計已拿掉 |
| 戰報回合數 | 不做，設計已拿掉（程式本來就沒有） |
| 設定與技能欄位 | 按了就存 |
| 離線摘要 | 進冒險頁打 offline，離開 10 分鐘以上才跳 |
| 金錢 | 放狀態框（會花錢的只有 Lv 100 以上的自動住宿；每場會賺錢） |
| 推薦等級 | 不校正，照 API 給的標籤顯示 |

規劃時加上的一列：離線摘要「花費」段的「付不起住宿／經驗減少 N 次」（`summary.restPenalties`）。付不起時扣 20% 經驗，不寫出來玩家看不出經驗為什麼少了；設計 v78 已補上（在「住宿 N 次」與「用掉恢復道具」之間，紅字與住宿金額同色，沒發生就不畫）。

## Goals / Non-Goals

**Goals:**

- 「出發」打開新比例的冒險頁，功能與舊外殼相同或更多，舊外殼完全移除。
- 純模型沿用，畫面重寫；舞台改成 DOM 與 CSS 動畫。
- 延後清單裡冒險頁的前端項目一併處理。

**Non-Goals:**

- 不做各職業、各怪物自己的圖與精靈圖動作（之後的戰鬥演出另案；候選是 2D 骨骼或 3D 先渲染）。
- 不做技能冷卻數字、戰報回合數、推薦等級校正。
- 不做戰鬥歷程。
- 不改後端；需要的資料都由 `adventure-screen-api` 提供。
- 不處理喝密藥時先結算的那段戰鬥（從背包頁喝，當下不在冒險頁）；延後清單那一條改寫成只剩密藥。
- 不改其他畫面的規格文字（`character-screen`、`missions-screen` 的情境裡提到「舊外殼不出現」，舊外殼移除後仍然成立）。

## Decisions

### 舞台改用 DOM，移除 Pixi 對戰舞台

新稿的示意演出只有位移、閃色、數字飄起與幾張牌子，設計稿本身就是 CSS 動畫；用 DOM 照稿做最直接，名牌、牌子、緞帶的字也不用再處理 Pixi 文字解析度。`PixiStage`、`StageRenderer`、`render/effects`、`stageLayout`、`StageErrorBoundary` 一併刪除；之後真正的戰鬥演出不論選 2D 骨骼或先渲染，都會重寫這一層，現在留著沒有用處。`pixiHost` 與商店、鐵舖的翻書不受影響。

替代方案：保留 Pixi 舞台改版位。否決，因為現有效果（斬擊、光束、衝擊）稿子裡沒有，等於整份重寫，還要多處理硬規則「同一時間只有一個 Pixi Application」。

### 舞台狀態與效果留在 stageModel

`stageModel` 繼續負責「事件 → 舞台狀態／效果」，畫面只把狀態與效果轉成 class 與元素。調整：`StageState` 加 SP、怪物等級、寵物代擋量與上限、NPC（名字與台詞）、休息牌（倒下或住宿、倒數秒數、付費文字）；`StageEffect` 換成新稿用到的種類（主角出手、怪物出手、傷害數字、技能牌、升級、逃跑、膠著、喝藥、寵物代擋與退場、掉落飄字、任務與捕捉緞帶），稿子沒有的（`slash`、`beam`、`impactBurst`、`plate` 等）刪掉。動畫時長放 `frontend/src/motion/timings.ts`。

### 進頁面先打 offline，回來前不輪詢

`useAdventureLoop` 改成兩段：掛載時與分頁從隱藏回到可見時送 `api.enterAdventure()`（`POST /api/adventure/offline`），成功後才啟動（或恢復）每 10 秒的 advance；offline 失敗（409 以外）顯示連線不穩，下一輪重送 offline。兩種回應都交給同一個 `BattlePlayback.enqueue`。這樣 offline 與 advance 不會同時在路上而互相 409。

### 移動後丟掉舊回應

延後清單「移動前送出的輪詢在移動後才回來」：`useAdventureLoop` 維護一個世代號，移動成功時加一；回應回來時世代號已變就整包丟棄。移動成功同時清空 `BattlePlayback` 的佇列與舞台（延後清單「移動後舊怪物的血條留著」）。

### 離線摘要的門檻與內容放純模型

新增 `frontend/src/game/offlineSummary.ts`：輸入 offline 回應的 VO，輸出「要不要顯示」與各段的列（標題時間、勝敗、升級、獲得、花費、道具、任務、捕捉、傭兵）。門檻 `OfflineSummaryMinimumSeconds = 600` 放 `frontend/src/motion/timings.ts`。「離開 10 分鐘以上但 0 場戰鬥、也沒有傭兵戰報」不跳（例如通行證早就到期），因為彈窗沒有東西可寫；這一條是規劃時加的判斷，使用者只說了 10 分鐘門檻。

### 按了就存：先推進再送設定

冒險設定每按一次就存。後端存設定前會先結算到現在，但只回角色、不回事件，這段戰鬥不會出現在戰報（延後清單「改設定時先結算的那段戰鬥不會播放」）。做法：按下時先結算一次（事件照常排進佇列），回來後才送 `updateSettings`；兩步包在同一次 `useActionFeedback().run` 裡，畫面只擋一次。結算走輪詢的同一個出口（`useAdventureLoop` 交出的 `settle`），送哪個請求只由輪詢決定：有請求在路上就等它、離開期間還沒結算就送 offline、結算過才送 advance。回 409 視同成功繼續送設定；其他失敗就當這次存檔失敗。失敗時數值退回、跳失敗彈窗。

替代方案：改後端讓設定回應帶摘要。否決，前端先推進就能解決，不必動 API。

技能欄位（`setSkillSlots`）後端不會先結算，直接送；成功後用回應的 `SkillOverviewVo` 更新技能列。

### 技能欄位的候選來自技能總覽的職業清單

候選＝`SkillOverviewVo.jobs` 各職業裡 `level ≥ 1`、`slotType` 與欄位相符、而且不是目前這一格的技能，依職業分組；卡上的「發動」「消耗」列取該技能 `rows` 裡 `Trigger`、`Cost` 兩種。技能列提示泡泡的一句條件取 `SkillOverviewVo.skills` 的 `summary`。送出前用現有的 `validateLoadout` 檢查。

### 加成圖示列沿用城鎮的元件

`TownBonuses` 直接用在冒險頁（位置由外層決定）；需要的話把它與城鎮無關的名稱或樣式抽成共用，行為不變，這部分單獨以結構性變更 commit。

### 文字與常數放前端

牌子、緞帶、膠囊、設定數值的字、空清單的字、離線摘要各段的標題都寫在 `frontend/src/game/`（`adventureScreen.ts`、`offlineSummary.ts`、`settings.ts`、`world.ts`）；禁區通行那一行的判斷從畫面搬到 `game/world.ts`（延後清單「通行倒數的判斷寫在畫面裡」），文字改成稿子的「通行證已到期」。

### 硬規則

- 顏色只加在 `frontend/src/ui/theme.css`，其他檔不寫色碼；稿子的色碼對不到現有變數時才新增變數。
- 狀態只在 `frontend/src/game/` 的純 TS 物件；React state 只放畫面開關（哪個面板開著、選了哪個地點）。
- 動畫時長、輪詢間隔、門檻放 `frontend/src/motion/timings.ts`。
- 兩張示意圖是設計素材，用 `tools/assets` 的 `design` 指令轉成 `frontend/src/assets/adventure/*.webp`；戰鬥背景照舊從 `contentAssets` 取。
- `frontend/src/api/schema.ts` 不手改。
- 不涉及內容檔、資料表、scaffold 產生檔、admin 路由；不需要 migration。
- 樣式（位置、顏色、z-index）不寫測試，改在實機對照時確認。

## Implementation Contract

**行為**（細節以 `specs/adventure-screen/spec.md` 為準）

- 城門口「出發」→ 冒險頁從 (300, H − 114) 圓形展開；「城鎮」收回，城鎮拿到最新角色。`GameScreen` 的 `revealed` 加 `adventure`（第 0 段），`View` 不再有 `shell`。
- 進頁面與回到前景先送 offline，再輪詢 advance；離開 600 秒以上且有戰鬥或傭兵戰報才跳「離開期間」。
- 舞台、狀態框、技能列、戰報、地圖、冒險設定、技能欄位照規格與 Design Source。
- 移動、設定、技能欄位的等待與失敗走 `useActionFeedback`、`ActionWait`、`FailurePopup`。

**介面**

- `ApiClient` 新增 `enterAdventure(): Promise<AdventureOfflineVo>`（`POST /api/adventure/offline`）；`AdventureOfflineVo` 含 `AdvanceVo` 的全部欄位與 `offline`（`awaySeconds`、`capped`、`levelBefore`、`items`、`discardedItems`、`missions`、`captured`）。
- `AdvanceSummary` 多 `rests`、`restCost`、`restPenalties`；`EncounterEvent` 多 `monsterLevel`、`petGuard`；`WorldPlace` 與 `SubPlace` 多 `monsters`（`monsterId`、`name`、`level`、`frequency`：`Common`／`Rare`）。轉換都在 `frontend/src/api/` 的 Converter 裡，缺欄位時丟 `ParseError`（比照現有欄位）。
- `offlineSummary(vo)` 回傳 `null`（不顯示）或各段的列；`adventureRevealOrigin(stageHeight)` 回傳 `{ x: 300, y: stageHeight − 114 }`（形狀比照 `forgeRevealOrigin`）。

**失敗情況**

- offline／advance 失敗（409 以外）：膠囊「連線不穩，稍後自動重試」，下一輪重送，不跳彈窗。
- 世界清單讀取失敗：地圖顯示「地圖的資料讀不到。」＋「再試一次」。
- 移動、設定、技能欄位失敗：失敗彈窗，數值退回；文字是「連線失敗」或該原因代碼的文字（移動沿用 `moveReasonText`，設定沿用 `settingsErrorMessage` 的對照）。
- 技能總覽讀不到時技能列顯示空白印章，點了不開面板；下一次進頁面再讀。

**驗收**

- 規格每個情境都有測試（純模型在 `frontend/src/game/*.test.ts`，畫面在 `frontend/src/ui/adventure/*.test.tsx`、`GameScreen.test.tsx`、`useAdventureLoop.test.tsx`），或依「不是測試對象」的理由註明（純樣式）。
- 舊外殼相關檔案刪除後 `grep -rn "AdventureScreen\b\|WorldPanel\|SettingsPanel\|SkillsScreen\|PixiStage\|StageRenderer" frontend/src` 只剩新的 `ui/adventure` 內容。
- 實機對照：`docker compose up -d`、API 以 Development 執行、`pnpm dev`，在 390×624、390×700、390×780 三種高度逐一對照設計稿的狀態；過場與演出要逐格看。
- `./scripts/check.sh` exit code 0。

**範圍**

- 在範圍內：`frontend` 的冒險頁、相關純模型與轉換層、`GameScreen`、兩份文件（延後清單、`CLAUDE.md` 的結構與舊畫面說明）。
- 不在範圍內：後端、內容檔、其他畫面的行為、戰鬥演出的正式素材。

## Risks / Trade-offs

- [畫面很大] 一個畫面含舞台十多種狀態、地圖、兩張面板與彈窗 → 任務依區塊切開，每一塊各自有測試與實機對照；純模型先做。
- [示意演出的時間軸] 事件之間的間隔由 `BattlePlayback` 決定（一回合 0.8 秒），CSS 動畫要在下一個事件前播完 → 出手與被打的時長寫進 `timings.ts`，由事件間隔推算、不寫死在樣式裡；實機逐格確認連續出手不會疊在一起。
- [每按一次設定送兩個請求] 多一次 advance → 按鈕本來就被等待層擋住不能連按；advance 本來每 10 秒也會送，負擔可以接受。
- [offline 失敗時沒有摘要] 重送成功的那次才算離開時間；如果第一次其實已經在伺服器結算成功但回應丟了，重送的 `awaySeconds` 會很小、摘要不會出現 → 接受，戰鬥成果不會少，只是少一次摘要。
- [刪掉 Pixi 舞台] 之後的戰鬥演出要重做這一層 → 使用者已決定演出之後另外處理，這裡不保留舊實作。
