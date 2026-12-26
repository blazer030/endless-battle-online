## Context

「戰鬥畫面更新」五段裡的第三段（第一段 battle-sprites-on-stage、第二段 battle-march-and-interval 已封存）。

現況（主 session 2026-12-26 開檔確認）：

- 舞台是 React DOM＋CSS（`frontend/src/ui/adventure/AdventureStage.tsx`、`AdventureStage.css`）。主角與怪物的格與位移由 `src/game/heroPose.ts`、`monsterPose.ts` 的純函式算，畫面只照結果畫。寵物沒有這樣的函式：用 `assets/companions/pet-silhouette.webp`，靠 CSS class（`adventure-pet--attacking`、`--guarding`、`--idle`、`--retired`）播動畫，名字與血條在 `adventure-pet-plate`。
- 寵物的持續狀態在 `src/game/stageModel.ts` 的 `StageState`（`petName`、`petMonsterId`、`petOnField`、`petIdle`、`petDefeated`、`petHp`、`petHpMax`）；`petEnter`、`petIdle`、`petDefeat` 不產生一次性提示（`StageCue`），只有 `petAttack`、`petHeal` 與打在寵物身上的 `damage` 有。
- 後端（`backend/EndlessBattle.Domain/Battle/WogBattle.cs`，只讀程式、沒有實際跑一場）：
  - 登場有兩個時機：寵物自己的步驟（佔一個動作）；主角技能叫出來。兩種之後怪物都要到下一個動作才出手（EBO-dev 實跑確認，見 Decisions「不做一登場就擋」）。
  - `petDefeat` 緊接在打倒牠的事件後面、同一個 `atSeconds`。
  - 叫回：`petDefeat` → 主角的 `skill`（`triggered`、`triggerKind` `PetRevived`）→ `petEnter`，三筆同一個 `atSeconds`；那回合寵物不再行動，怪物剩下的出手改打主角。
  - 每個動作佔 0.5 秒，下一個動作最早在 0.5 秒後開始。
- 戰鬥圖清單每筆已有 `frameReach`（每格左伸、右伸）、`idleHeight`、`hover`、`anchorY`，不用補量、不用重新匯入。

## Design Source

- Source：畫布「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）戰鬥演出頁的 PetStage「寵物演出：可以播放（真正的怪物圖）」，版本 1798282145-68f0；數值稿是 EBO-design 的共用筆記 `design-pet-stage-2026-12-26.md`（2026-12-26 取得）。
- Cache：`.spectra/design-cache/pet-stage-performance/design-pet-stage-2026-12-26.md`（數值稿的副本）。畫布是 claude.ai 成品，沒有 .dc.html；要看動作請開畫布。
- 使用者的決定（原話，2026-12-26 在 EBO-design）：「動作可以」「只放血條」。較早定的：寵物用怪物自己的圖並縮小（「其實寵物應該就是怪物……變寵物的話就會縮小一點」、大小選「右：再小一點」）、站位 44 可以跟主角重疊、每場結束就離開（「說錯了，每場戰鬥結束才對，所以他不會跟著主角在那邊走走走」「離開的部份ok」）、12/12 同意的方向（站主角身後、未登場虛線空位、從上方落下、擋的時候跳到主角前面、不動時趴扁變灰、倒下淡出）。
- 稿子演得到的動作與時間視為定案。**稿子沒演、使用者沒看過，是 EBO-design 與主 session 擬的**（實機看過後可能調整）：連續挨打的接法；怪物技能的直接傷害也跳出來擋；持續傷害打倒後的叫回（扣血後 405ms 起光柱）；叫回沒播完就收掉；沒有專屬圖的怪物用通用圖；被反射打到時不跳去擋、在原本的動作上播受擊（被反射打倒就倒在當下的位置，叫回的光柱照「不在站位」算）；暈眩的怪物出手落空時寵物不動；擋的時候沒打中（照樣跳出去，停住與跳回的時間同挨打，不退、不抖、不閃，不播受擊格，MISS 放在挨打數字的位置）。打贏後離開從倒下事件起算（見下）EBO-design 已確認與稿子同義。

Key values（G＝地面線；k、站位 P 的算法在規格「The pet is drawn with its monster's battle sprite」）：

| 項目 | 數值 |
| --- | --- |
| 腳底 | 中心 x＝P，高度 G − 6 |
| 影子 | 48×12，中心 G − 4，`rgb(var(--adventure-shadow-rgb) / .2)`，跟著 x 移動（沒有這個變數就新增，數值照主角影子） |
| 血條 | 外框 44×10、條 40×6，中心 x＝P，頂邊 G＋1；底 #EFE3C6、框 rgb(58 36 16 / .85)、圓角 3；>50% #6FC24A、>25% #E8B838、其餘 #D8553A；扣血先留白 0.2 秒再用 0.45 秒縮完 |
| 空位 | 虛線橢圓 48×13，中心 (P, G＋2)，線寬 2.4，#5A3A1C，透明度 .4～.7 呼吸（2.4 弧度／秒） |
| 待機 | 800ms 一輪，寬 ∓3%、高 ±4% |
| 登場 500ms | 0～225 從上方 140 落下（easeIn，寬 .88、高 1.14，前 45ms 淡入）；225～500 彈 14、壓扁再回復；落地煙從 225 起 450ms |
| 物理出手 500ms | 0～125 原地壓扁（寬 1.16、高 .82）；125～225 跳到怪物站位 − 78，弧高 46，撲擊格；225 命中，停到 300；300～500 跳回，弧高 28，待機格 |
| 魔法出手 500ms | 原地，施法格，往後傾 3；225 命中 |
| 擋 500ms | 0～150 跳到 x 164，弧高 24；停到 310；310～500 跳回，弧高 14 |
| 受擊 | 225 起 320ms：受擊格，退 12、抖 ±5，白閃 |
| 這回合不動 | 寬 1.07、高 .86，呼吸 1600ms 一輪 ±2%；`grayscale(.7) brightness(.82)`；一滴汗 8px |
| 回血 | 綠字 18px，中心 max(36, P)；七個綠十字往上飄 50，700ms |
| 倒下 600ms | 命中起算：0～150 受擊格白閃 → 倒下格；330～540 淡出；300 起一團煙 |
| 叫回 | 倒下縮成 450ms（0～112 受擊格 → 倒下格；248～405 淡出；225 起煙）；光柱 34×170，起點見規格；光柱起 150 後寵物從小長出來，375 長滿，500 結束；光柱約 700ms 收完 |
| 打贏後離開 700ms | 0～154 原地跳 16 → 轉左，跳兩下（弧高 14）移到畫面外，後 45% 淡出 |
| 跳字 | 頭頂 T＝G − 6 −（idleHeight＋hover）× k。被打的數字中心 x 164（持續傷害在 P），字頂 T − 20，大小照主角受擊；暈眩牌中心 max(29, P)，頂 T − 18，樣式照現行 |

色碼都要成為 `theme.css` 的變數（建議 `--adventure-pet-bar-high`／`-mid`／`-low`、`--adventure-pet-bar-back`、`--adventure-pet-slot`），其他地方不寫死。

## Goals / Non-Goals

**Goals:**

- 寵物的格、位移、縮放、前後層與可見性由 `src/game` 的純函式決定，像主角與怪物一樣可以用時間點測試。
- 每種演出只靠現有事件就能分辨，不改後端。

**Non-Goals:**

- 任務掛牌、技能特效外觀、寵物技能名上舞台、中毒與沉默的舞台標示。
- 同伴頁等其他頁面的寵物圖。

## Decisions

### 寵物的姿勢由純函式算

新增 `frontend/src/game/petPose.ts`，比照 `monsterPose.ts`：輸入是寵物目前的動作（種類、開始時間、必要參數如怪物站位、是不是接叫回）與現在時間，輸出格、x／y 位移、縮放變形、透明度、是否在主角前面。CSS 的 `adventure-pet--*` 動畫與 `PetRetireMilliseconds`、`PetHopSeconds` 拿掉。理由：位置與時間要能測，而且連續挨打、叫回被打斷都要看「目前播到哪」。

### 登場、不動、倒下、離場要有一次性提示

`petEnter`、`petDefeat` 與戰鬥結束現在只改 `StageState`。這次要讓它們帶出開始時間（`StageCue` 或等價的做法，由實作決定），並在整批事件裡往前看一筆來分辨「叫回」。`stageCuesForBatch` 已經是看整批排先後的地方。

### 打贏後離開從倒下事件起算

數值稿寫「怪物倒下（命中）後 600ms 開始、700ms 走完、1300ms 接上行進」。現行行進是倒下事件後 1300ms 起步（`MarchStartAfterDefeatMilliseconds`），所以這裡定為事件後 600ms 開始、1300ms 走完。這是主 session 對稿子的解讀，實機看起來不對再調。

### 叫回可以跟後面的動作重疊，沒播完就收掉

倒下 450ms 加光柱 500ms 會超過一個動作（500ms）。那段時間寵物不行動也不會被打，光柱在站位當背景演出；只要寵物的下一個動作（出手、挨打、這回合不動、離場）開始，剩下的直接收掉。

### 寵物用通用怪物圖當替代

清單沒有、或載入失敗時用 `assets/adventure/generic-monster-battle-sprite`，同一套縮放與站位規則。沿用怪物在舞台上的做法（`useBattleSprite`）。

### 不做一登場就擋

主 session 原本讀 `WogBattle.cs` 以為怪物選目標的那一刻會讓寵物登場並立刻挨打。EBO-dev 用假資料實跑 4000 場（5917 次登場）沒有一次如此：寵物自己的步驟登場佔一個動作；主角技能叫出來（`cast.PetEntries`）時怪物也要到下一個動作才出手。所以稿子的「一登場就擋」不做，登場只有落下與叫回兩種。

### 實跑後補的四條（主 session 的決定，使用者沒看過）

- 倒下、叫回、離場各照自己的時間演完，回合事件不打斷（倒下到下一回合最短只有 0.25 秒）。
- 寵物連續出手（一個動作內打兩下以上）比照怪物撲擊：留在怪物前面接著打，最後一下打完才跳回。
- 被反射的傷害跟著寵物那一下在 225ms 落地；被反射打倒就倒在怪物前面，叫回的光柱照「不在站位」算（落地後 300ms）。
- 打在寵物身上的反射數字用白字，不管事件有沒有標 `trueDamage`；主角被反射維持現況。

### 依賴 actions-finish-on-target

使用者 2026-12-26：「反射的數字應該也要顯示」→ 主角、寵物、怪物被反射都跳白字。同日決定一招的每一下都打同一個對象、倒下也打完（變更 actions-finish-on-target，後端）：寵物被打到 0 HP 後同一招剩下的幾下仍打在牠身上，倒下事件在最後一下之後，叫回也在那之後。所以任務 3.3 之後（擋、連續挨打、倒下、叫回、離場）要等 actions-finish-on-target 做完再做；倒下從「倒下事件前一筆」的落地時間起算。

## Implementation Contract

- 行為：規格 adventure-screen 的五條新增與四條修改。位置與時間以規格為準，外觀數值以上面 Key values 為準。
- `src/game/petPose.ts` 不得 import React、Pixi、DOM；時間常數放 `src/motion/timings.ts`；顏色只在 `theme.css`。
- 驗收：
  - `cd frontend && pnpm check` 通過；規格每個情境在 `src/game` 或元件測試有對應（樣式類的除外）。
  - 實機（主 session 做）：帶寵物打一場，逐格確認登場、出手、擋、不動、倒下、打贏離開；三種舞台高度；一隻大型、一隻會飛、一隻沒有專屬圖的寵物。
- 不在範圍：後端、API、其他頁面。

## Risks / Trade-offs

- 叫回、連續挨打在實戰中不常出現，實機不一定碰得到；以測試為主，實機碰到再看。
- 大型怪當寵物時撲擊格可能短暫超出左緣（稿子估最多約 30），可接受。
- 寵物出手停在怪物前面時腳會被怪物名牌蓋到一點（稿子已知）。
