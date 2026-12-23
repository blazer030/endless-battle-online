## Context

戰鬥畫面分五段做，第一段（`battle-sprites-on-stage`）與站位補充（`battle-stage-spacing`）已封存。這是第二段：兩場之間的流程。

標記：〔使用者〕＝在對話紀錄裡核對到使用者自己打的原話；〔設計判〕＝EBO-design 的判斷，使用者沒有單獨看過；〔Claude〕＝寫提案的 session 自己定的，使用者沒看過。時間是台灣時間。

使用者的決定（已在紀錄裡核對）：

| 決定 | 原話 |
| --- | --- |
| 行進、背景分層視差 | 12/11 04:12「其實是有點想有點剪紙感，然後背景他是有兩層，會一直往前走，背景會有前後的移動速度會有點不同會有滾動視差的感覺」 |
| 場間就是行進找怪；膠著也照行進 | 12/13 13:52「5 還是行進吧，就是等那5秒就是在移動找怪的感覺」 |
| 走速等細節交給我們 | 12/13 13:52「6 這個你們決定就好」 |
| 行進中不放倒數牌 | 12/13 14:14「2 行進中不用顯示倒數牌」 |
| 逃跑後鏡頭追過去 | 12/13 14:21「我覺得可以再走回來，或是透過背景移動讓他感覺像是視角移到主角逃跑的位子後，再繼續走」；14:27「鏡頭追過去」 |
| 住宿共用一張床加 ZZZ | 12/13 13:52「4 喝藥要，住宿感覺可以大家通用一個像是在床上睡覺或是在旅館睡覺，有ZZZ，就不用還要每個職業都有一個」 |
| 床的圖 | 12/23 18:58（在 EBO-design）「可以，定案」 |
| 通用三層背景 | 12/23 18:18（在 EBO-design）「新產一個通用的吧」；18:52「通用背景可以」 |
| 先做完戰鬥畫面 | 12/23 23:50「先把戰鬥畫面做完再處理後面好了，我以為好了」 |
| 下一隻怪物的進場 | 12/24 00:08「快速滑進來」（不改後端）；12/24 在 EBO-design 看過三案小樣後「丙好了」（主 session 讀過紀錄後轉述） |

現況（已讀程式確認）：

- 事件帶 `atSeconds`，`frontend/src/game/battlePlayback.ts` 照後端的時間軸排程播出；場間長度來自 `interval` 事件的 `waitSeconds`（後端 `BattleTiming.FightIntervalSeconds` 5）。打倒事件之後 0.5 秒（一個動作）是 `interval` 或 `rest`，再 5 秒是下一個遭遇，遭遇後 1 秒（`EncounterLeadSeconds`）開打。
- 前端 `FightIntervalMilliseconds`（2 000）跟場間無關：只用在 `useStageMarks.ts` 的膠著墨章停留時間，以及 `AdventureStage.css` 逃跑與塵土動畫的長度（`--adventure-fight-interval-duration`）。
- 倒數牌是 `AdventureStage.tsx` 的 `NextFightPlate`，資料是 `stageModel.ts` 的 `nextFight`（`interval` 事件與 `stageAfterMove` 會設）。
- 背景是 `AdventureScreen.tsx` 用 `useContentArtUrl("battlefields", placeId)` 取的單張圖，當 `.adventure-stage` 的 `background-image`。
- 舞台是 React DOM，沒有 Pixi；主角與怪物的格與位移是 `heroPose.ts`、`monsterPose.ts` 裡時間的純函式。
- NPC 事件與它的 `interval` 在同一個時間點，所以 NPC 那 5 秒就是整段場間。

## Design Source

- 來源：成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）「戰鬥演出」頁，板 `AdventureSticker`。行進、各狀態是 v203（定案表 `design-adventure-sticker-final-2026-12-13.md`）加上 2026-12-23 交接 `design-battle-segments-2-5-2026-12-23.md` 的改動；怪物進場定案在 v246（版本 1798043231-7c1e，2026-12-24 由 EBO-design 回報）。
- 快取：`.spectra/design-cache/battle-march-and-interval/AdventureSticker.dc.html`（2026-12-24 從 `.design-work/fit/project/` 複製；`.spectra/` 被 git 忽略，不進 commit）。板上主角與怪物是舊小樣圖，圖以清單現用的為準。
- 座標：舞台寬 390；地面線 624 高時 y 294、780 高時 y 390；主角 x 104。下表除了標〔使用者〕的以外都是〔設計判〕。板上的時間以每個情境開頭算，下表已換成「從該事件播出起算」。

| 項目 | 數值 |
| --- | --- |
| 走速 | 64 px／秒 |
| 視差倍率 | 遠山 0.12、中景 0.35、地面 1；沒有雲層 |
| 三層縮放 | 同一個 s＝地面線 y ÷ 742（742＝地面圖的站立線） |
| 三層上抬 | 遠山 0.09 × 原圖高 × s、中景 0.05 × 原圖高 × s、地面 0 |
| 位移 | x＝−((((d × 倍率) mod 寬) ＋ 寬) mod 寬)；寬讀實際圖檔 |
| 行走格 | 只用行走格（程式的格 2）；相位＝走過的距離 ÷ 30；起伏 dy＝−4 × \|sin(相位·π)\| × k；前傾＝(0.02 ＋ 0.06 × sin(2·相位·π)) × k；k＝min(1, 1.4 × 速度 ÷ 64) |
| 打倒後 | 1.3 秒起步、加速 0.5 秒、等速走到收到遭遇為止 |
| 收到遭遇 | 背景與走路 0.5 秒線性減速到停（多走 16px） |
| 怪物進場（v246 丙案，使用者選定；公式為設計判） | t＝遭遇播出後的秒數。起點 x＝390 ＋ 4 ＋ 待機格左伸 × 0.5，終點＝平常站位，距離 D＝起點 − 終點；v＝clamp(t ÷ 0.5)、w＝clamp((t − 0.5) ÷ 0.2)、E＝easeInOutCubic；x＝終點 ＋ D × (1 − v)² − 10 × E(v) × (1 − E(w)) |
| 怪物進場的時間點 | 0～0.5 衝進來（背景與走路同時減速到停）；0.5 衝過站位 10px（往主角方向）；0.5～0.7 退回站位；0.7～1.0 靜止；1.0 第一個動作 |
| 怪物進場的傾斜 | 弧度、以腳底為軸、負＝往主角那邊倒：−0.09 × sin(π × clamp(t ÷ 0.42)) ＋ 0.07 × sin(π × clamp((t − 0.42) ÷ 0.28)) |
| 怪物進場的其他 | 用待機格；名牌跟著 x 滑、不跟著傾斜；浮空高度不變；沒有塵土 |
| 膠著 | 事件時雙方後退（easeOut 0.3 秒，後退量照 `battle-stage-spacing`，不用板上的 22）、墨章約 1.4 秒；1.4 秒怪物淡出 0.4 秒、主角起步，後退量 0.5 秒內收回 |
| 逃跑：主角 | 0～0.12 轉身（待機格朝左、小跳 6px）；0.12～1.02 行走格朝左 easeIn 跑出（位移 −(主角 x ＋ 80)＝−184、前傾 −0.08）；煙塵 0.12／0.34／0.56 各一團、每團 0.6 秒；1.4～2.3 從左邊 easeOut 滑回、起伏 4px；2.3 待機格朝左；2.45 轉右（小跳 6px、0.12 秒）；2.6 起步 |
| 逃跑：背景速度關鍵格（速度比 × 64） | (0.7, 0) (1.0, −3) (1.8, −3) (2.3, 0) (2.6, 0) (3.1, 1)；往回共 230.4px、最快 192 px／秒；怪物跟著地面往右退，2.1 起 0.4 秒淡出 |
| 倒下 | 受擊格 → 落點後 0.34 秒倒下格；落點後 1.6 秒主角淡出、床淡入，各 0.35 秒 |
| 自動住宿 | 事件時待機格淡出、床淡入 0.35 秒 |
| 床 | 圖 390×255（含白邊）；縮放 0.44；anchor (.4128, .9294) 對在 (主角 x − 24＝80, 地面線) |
| ZZZ | 三個 Z，Cinzel 15／19／23px，深褐色加白色外光；left 64（板上寫死 84，站位改了沒跟著移，EBO-design 說改 64）；地面線上 96；每個 1.8 秒一輪、彼此錯開 0.6 秒；往右上飄 (18, −34)、縮放 0.8→1.2 |
| 住宿牌、膠著墨章、掉落字、升級字 | 樣子照現行，不動 |

素材（都在 `.design-work/work/battlemock/`，git 忽略）：

| 素材 | 來源檔 | 尺寸 |
| --- | --- | --- |
| 通用三層 | `generic/out/bg-far.webp`、`bg-mid.webp`、`bg-ground.webp` | 1914×822，站立線 742 |
| 中央平原三層 | `sticker/out/codex/far.webp`、`mid.webp`、`ground.webp` | 1825×821（mid 1824×822），站立線 742 |
| 床 | `sticker/out/codex/extra/bed-rim.webp` | 390×255 |

## Goals / Non-Goals

**Goals:**

- 兩場之間主角行進、背景三層視差，走到實際收到遭遇為止。
- 拿掉「下一場」倒數牌。
- 下一隻怪物收到遭遇後從右邊滑入，不改後端。
- 住宿（自動、倒下後）換成床與 ZZZ。
- 逃跑後鏡頭追過去；膠著後照常行進。
- 行進、進場、床的時間都是 `frontend/src/game/` 的純函式，常數集中在 `frontend/src/motion/timings.ts`。

**Non-Goals:**

- 寵物的正式演出與離場動作（第三段）、任務掛牌（第四段）、技能特效（第五段）。任務達成的紅緞帶這次不動，留到第四段。
- 不改後端：不提早決定或回傳下一隻怪物（使用者選「快速滑進來」），`BattleTiming` 不動，API 與 OpenAPI 不變。
- 不刪 R2 上 21 張 `battlefields` 水彩背景，也不動清單與 `tools/assets` 的 `battlefields` 類別；只是冒險頁舞台不再取用。
- 不為其餘 20 個地點各做三層背景。
- 不加 Pixi 畫布；舞台仍是 React DOM。
- NPC 的呈現（名牌與台詞的樣子）不改，也不做 NPC 圖。
- 喝藥、掉落飄字、升級字已在遊戲裡，不動。

## Decisions

### 行進的速度與距離是事件與時間的純函式，放 src/game

新增 `frontend/src/game/march.ts`：跟 `heroPose`、`monsterPose` 同一種做法——每播一個事件更新一個小狀態（一串「時間 → 速度」關鍵格與起算的距離），任何時刻的速度是關鍵格之間的線性內插，距離是速度的積分（分段梯形，能精確算）。React 每幀讀出距離交給三層背景與主角的起伏。不用 CSS 動畫跑背景，因為距離要跨場累積、逃跑時要倒退、遭遇晚到時要一直走。

替代方案：CSS `animation` 無限捲動＋`animation-play-state`。否決：加減速、倒退、跟主角起伏同步都做不到，也無法測。

### 走到實際收到遭遇為止，不照場間秒數排

〔設計判，EBO-design 12/24 回報〕打倒後 1.3 秒起步、加速 0.5 秒、等速走；遭遇或 NPC 播出那一刻才開始 0.5 秒減速。`interval` 事件的 `waitSeconds` 不參與行進的計算，網路慢時主角繼續走。板上「兩場之間剛好走 224px」因此不成立：正常情況從起步到停下走 268.8px（計算值，見規格的表）。

### 前端的 FightIntervalMilliseconds 拿掉，後端的 5 秒不動

〔Claude〕前後端「不一致」其實不是同一件事：後端的 5 秒是真正的場間，前端靠事件的 `atSeconds` 與 `waitSeconds` 就照 5 秒播了；前端的 2 秒常數只是膠著墨章與逃跑動畫的長度，名字取錯。這次把它拆成各自的常數（膠著墨章 1 400、逃跑各段照 Design Source），刪掉 `FightIntervalMilliseconds` 與 CSS 的 `--adventure-fight-interval-duration`。後端不用動。

### 三層背景是設計素材，放 frontend/src/assets/adventure

〔Claude〕`docs/art/README.md` 的內容圖 `battlefields` 是「每個地點一張 1024×1024」的類別，走 R2 與清單。三層背景目前只有兩套（通用、中央平原），是 1914×822 上下的橫條，規格與鍵都不一樣；為它新增內容圖類別要改 `tools/assets`、清單與 `content-assets` 規格，對兩套圖不划算。所以當設計素材，用 `pnpm cli design adventure <名稱> <來源圖>` 轉進 git：

- `march-generic-far`、`march-generic-mid`、`march-generic-ground`
- `march-central-plain-far`、`march-central-plain-mid`、`march-central-plain-ground`
- `rest-bed`

查找寫在 `frontend/src/render/`（`marchLayers(placeId)`：地點 1 回中央平原那套，其餘回通用）。之後各地點都有自己的三層時，再另開變更搬成內容圖。

替代方案：新增內容圖類別 `battlefield-layers`。現在否決，理由如上。

### 冒險頁不再顯示 battlefields 單張背景

〔Claude〕使用者說「通用背景可以」，主 session 整理為「中央平原用自己的三層，其餘地點用通用」。舞台拿掉 `useContentArtUrl("battlefields", …)`；R2 的 21 張圖、清單條目、佔位圖與 `content-assets` 規格都留著（別的地方之後可能用到，刪除要另外問使用者）。這 21 張之後用在哪裡沒討論過，列在 Open Questions。

### 倒數牌整個拿掉，等待只剩住宿牌

〔使用者〕`NextFightPlate`、`stageModel` 的 `nextFight`、`NextFightFadeInMilliseconds` 與相關樣式都刪掉。移動後或回到冒險頁時還有剩餘秒數：是住宿就顯示住宿牌與床，是場間（或不知道是哪一種）就不顯示牌子、主角行進。「等待結束立刻要求下一批」的規則不變，仍靠 `battlePlayback` 的剩餘秒數，不靠牌子。

### 下一隻怪物收到遭遇才進場：衝過頭再退回（丙案）

〔使用者：「快速滑進來」「丙好了」〕〔設計判：公式〕遭遇播出時怪物從 x＝394 ＋ 0.5 × 待機格左伸衝進來，0.5 秒時衝過站位 10px，0.7 秒退回站定，一前一後傾斜；名牌與影子跟著位移，名牌不傾斜。位移與傾斜算在 `monsterPose.ts`（位移跟撲擊同一個管道，傾斜是新的輸出），常數放 `timings.ts`。要保住的是三個時間點（0.5 衝過 10px、0.7 站定、1.0 前靜止）與一前一後的傾斜。

甲案（0.5 秒 ease-out cubic）與乙案（0.7 秒）使用者沒選，不做。

### 進場期間不套「各格不超出 386」的夾限

〔Claude〕`battle-stage-spacing` 的夾限（每格中心 ≤ 386 − 0.5 × 右伸）是給站定之後的格用的；進場從右緣外開始，本來就在夾限之外，煞車時往後仰也會讓圖的上半略往右。規格寫明進場的 0.7 秒內不套夾限，0.7 秒起照舊。衝過頭的 10px 是往主角方向（x 變小），不會碰右緣；最窄的中心距是 1035 的 183（`battle-stage-spacing` 的數字），衝過 10 後仍有 173，不會碰到主角。

### 每一個播出的遭遇都演進場

〔Claude〕小樣沒涵蓋遭遇晚到與一次補播多場。定為：進場從「那個遭遇播出的那一刻」起算，每個播出的遭遇都演——晚到時主角一直走到它播出；一個回應帶多場時，各場照自己的時間播、各演一次。沒有播出的戰鬥（只在戰報寫摘要）不演。理由：進場只有 0.7 秒，落在遭遇後 1 秒的空檔裡，不會拖慢補播；規則單一也好測。

### 床取代主角與影子，何時換由 src/game 決定

`stageModel` 多一個「床是否顯示」的狀態（自動住宿從事件起、倒下從倒下事件後 1 825 毫秒起、回到住宿中的舞台立刻顯示）；淡入淡出 350 毫秒由 CSS 做。ZZZ 是 CSS 動畫，文字用 `--font-number`（Cinzel），顏色用 `theme.css` 既有變數。倒下後的住宿不再一直躺著（原規格「a rest after a defeat keeps the down frame」被取代）。

### 逃跑後接住宿時，先演完跑回來再上床

〔Claude〕後端在逃跑事件後 0.5 秒就可能送出 `rest`（HP 低於住宿門檻），板上沒演這個組合。定為：逃跑照常演到主角回到原位轉身（事件後 2.6 秒），那時不起步、直接換成床；住宿牌仍在 `rest` 事件播出時就出現。

### NPC 維持停著到下一個遭遇

〔Claude〕板上 NPC 之後還有 5 秒行進，但後端 NPC 那 5 秒就是整段場間（NPC 事件與 `interval` 同一刻）。定為：NPC 播出時 0.5 秒減速停下，名牌與台詞照現行顯示到下一個遭遇、NPC 或住宿播出為止，中間不再起步。板上的「名牌晚 0.6 秒出現、3.5 秒後收起再走」不做。

### 住宿結束與剛進頁面

〔設計判〕住宿結束：床淡出 0.35 秒換回待機格，原地遭遇、不補走路。剛進冒險頁或換地點後還沒播任何事件：直接等速走。

### expand → migrate → contract

1. expand：加 `march.ts`、三層背景查找與素材、床的狀態，舊的倒數牌與單張背景還在。
2. migrate：舞台改畫三層與行進、床、怪物進場、逃跑與膠著的新時間。
3. contract：刪 `NextFightPlate`、`nextFight`、`FightIntervalMilliseconds`、`NextFightFadeInMilliseconds` 與對應樣式、舞台上的 `battlefields` 取用。

每一步結束 `pnpm check` 都要綠。

## Implementation Contract

**行為**（規格是準則，這裡是摘要）：

- 兩場之間沒有倒數牌；主角用行走格原地踏步，三層背景照 0.12／0.35／1 的倍率往左捲，直到下一個遭遇、NPC 或住宿播出。
- 遭遇播出：背景 0.5 秒減速停下，怪物從右緣外衝進來，0.5 秒衝過站位 10px、0.7 秒退回站定，1 秒時開打。
- 住宿：主角與影子換成床加 ZZZ；倒下的先倒下格、1.825 秒後換床。
- 逃跑：跑出左邊 → 背景往回 230.4px → 主角滑回、轉身 → 起步（或上床）。
- 膠著：墨章 1.4 秒 → 怪物淡出、主角起步。

**介面**（名稱可在實作時微調，但職責不變）：

- `frontend/src/game/march.ts`：`restingMarch`（剛進舞台＝等速走）、`playOnMarch(march, event, nowMilliseconds)`、`marchAt(march, nowMilliseconds) → { speed, distance }`、`layerShift(distance, ratio, width)`、`walkPose(distance, speed) → { bob, lean }`。不得 import React、Pixi、GSAP、DOM。
- `frontend/src/game/monsterPose.ts`：遭遇事件起的進場 `monsterEntrance(standingX, idleLeftReach, elapsedMilliseconds) → { displacement, tilt }`，位移併入既有的怪物位移，傾斜是怪物姿勢的新欄位；進場期間略過單格夾限。
- `frontend/src/game/stageModel.ts`：拿掉 `nextFight`；加床的狀態；`stageAfterMove` 在不是住宿時回 `initialStageState`。
- `frontend/src/render/`：`marchLayers(placeId) → { far, mid, ground }`（圖的網址）。
- `frontend/src/motion/timings.ts`：`MarchSpeedPixelsPerSecond` 64、`MarchRampMilliseconds` 500、`MarchStartAfterDefeatMilliseconds` 1 300、`StandOffSealMilliseconds` 1 400、`MonsterEntranceRushMilliseconds` 500、`MonsterEntranceSettleMilliseconds` 200、`MonsterEntranceOvershootPixels` 10、`MonsterEntranceLeanRadians` 0.09 與 `MonsterEntranceLeanMilliseconds` 420、`MonsterEntranceRecoilRadians` 0.07 與 `MonsterEntranceRecoilMilliseconds` 280、`BedFadeMilliseconds` 350、`BedAfterDefeatMilliseconds` 1 825、`ZzzCycleMilliseconds` 1 800，以及逃跑各段的時間；刪 `FightIntervalMilliseconds`、`NextFightFadeInMilliseconds`。視差倍率與縮放基準 742 放 `frontend/src/game/stageLayout.ts` 或 `march.ts`。

**失敗情況**：三層與床是打包進前端的設計素材，沒有載入失敗的替代圖；圖還沒解碼完時舞台露出既有的底色。遭遇一直沒來（斷線）時主角持續行進，連線狀態照現行的「Loading and connection states」顯示，這次不改。

**驗收**：

- `frontend/src/game/march.test.ts` 逐列對上規格「Marching between fights」「The view follows an escaping hero」「The stage background is three layers that scroll with the march」的表。
- `monsterPose.test.ts`、`heroPose.test.ts`、`stageModel.test.ts`、`battlePlayback.test.ts`、`AdventureStage.test.tsx`、`AdventureScreen.test.tsx` 照規格更新；原本斷言「下一場」牌的測試改成斷言沒有牌子。
- `cd frontend && pnpm check` 與 `./scripts/check.sh` exit 0。
- 主 session 實機確認：624 與 780 兩種高度，逐格看打倒→行進→進場、膠著、逃跑、倒下→床、自動住宿、住宿結束、NPC、換地點。

**範圍**：只動 `frontend/` 與 `docs/art/README.md`。硬規則：內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由都**不涉及**；`content-manifest.json` 不動（三層不是內容圖）。前端規則：狀態與時間推導只在 `src/game`；常數在 `timings.ts`；顏色用 `theme.css` 變數；不新增 Pixi `Application`；樣式（位置、淡入淡出、ZZZ 飄動）不寫測試，只在實機確認；不加任何操作說明文字。沒有取代 docs/superpowers 的舊裁定。

## Risks / Trade-offs

- [每幀由 React 更新三層位移與主角起伏，低階手機可能掉幀] → 位移只寫 CSS 變數（`transform`），不重排版；實機確認時看 624 高的手機尺寸，卡頓就改成 `requestAnimationFrame` 直接寫 style、不經 React state。
- [624 高時三層縮放後的圖高約 325（估計值：822 × 294 ÷ 742），比舞台圖高 334 少幾 px] → 底部那段在狀態框後面；實機確認時量地面層底緣是否露出底色，露出就讓地面層多延伸或鋪地面色。
- [怪物進場的公式只在設計稿上看過，沒進過遊戲；大型怪（1035）距離長、衝得更快] → 實機確認時逐格看 1001 與 1035 的進場。
- [正常場間走 268.8px 而不是板上的 224px] → 設計已改成「走到收到事件為止」，距離本來就不固定。
- [逃跑接住宿、NPC 不再起步是我定的，板上沒有] → 列在 Open Questions，實機確認時請使用者看。
- [三層背景捲動的樣子使用者只看過靜態疊圖] → 實機確認後請使用者看一次。

## Open Questions

- 原本 21 張水彩背景之後用在哪裡（沒討論過；這次只是舞台不取用）。
- 逃跑後接住宿、NPC 那 5 秒不走路、每個播出的遭遇都演進場、進場期間不套 386 夾限、三層當設計素材——這五項是 Claude 的決定，待使用者確認。
- ZZZ 的顏色對應哪個 `theme.css` 變數：板上是「深褐色加白色外光」，實作時取最接近的既有變數（預期 `--umber-deep` 與 `--white`），不新增色碼；若沒有夠接近的，回報主 session 請 EBO-design 指定。
