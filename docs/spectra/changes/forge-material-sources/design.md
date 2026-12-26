## Context

- 配方清單 `GET /api/forge/recipes` 現在每筆只有成品的名稱、分類、數量與材料的名稱、數量。鐵舖進場讀角色、背包、配方清單三樣。
- 掉落有兩種：地點的掉落表（`world.json` 的 `places[].drops`，共 360 筆）與怪物自己的掉落（211 隻裡 21 隻有）；怪物在哪個地點、哪個小地區出現在 `encounters.json`。
- 商店有七家，一家一個等級；道具的 `shopSellable` 與 `shopLevel` 決定在哪家賣。勳章所的兌換在 `honour-shop.json`，有的給道具、有的給傭兵。
- 地點的推薦等級會跟著玩家在那個大陸選的星數平移（`PlaceRecommendation.RangeOf`），世界清單 `GET /api/world` 回的是平移後的範圍。
- 合成只有成功的那幾次收錢（規格 `forge`「Synthesizing from a recipe」），材料每次都扣。
- 換頁由 `GameScreen` 管：每個設施都從城鎮展開、收回城鎮，目前不能從一個設施直接到另一個，也不能指定開到哪一件。
- 地圖 `AdventureMap` 是獨立元件，只需要世界清單與移動的 API；冒險畫面一掛上就會開始掛機。
- 內容現況：167 張配方裡有 52 張做不出來，因為 52 種材料（44 種是裝備）沒有任何來源。主 session 查過，不是 2026-12-26 刪 113 項材料造成的。怎麼補是內容上的決定，不在這個變更。

## Design Source

- 來源：成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）板 `ForgeFit`，版本 1798225161-00c0，2026-12-26 取得。
- 快取：不另存到 `.spectra/design-cache/`；板子原始檔是 `.design-work/fit/src/ForgeFit.dc.html`（git 忽略），補丁在 `.design-work/work/uxfix/patch-forge.py`。
- 看畫面（在 `.design-work` 下，`$S` 是 `../.claude/skills/ebo-canvas/scripts`）：`python3 $S/canvas.py play ForgeFit -c fit/src -o ff -s "this.startView = '<原本的值>'=>this.startView = 'recipeMoon'"`（先看原始檔裡 `startView` 現在的值）；狀態名：`recipeMoon`、`recipeLong`、`recipeChain`、`recipeFrom`、`recipeCard`（配方卡）、`refineNone1`、`refineNone`、`refineMerge`（精鍊卡）。
- 顏色、圖、字型以板子為準；下表只列尺寸（390 寬舞台上的 px）。

| 項目 | 數值 |
| --- | --- |
| 成品能力 | 名稱＋數值 13px，一行放不下就換行；最多 9 項 |
| 裝備那一行 | 12px：`需要 …　N 孔　精鍊上限 +N` |
| 材料列 | 圖 30、品名、右上「持有/需要」 |
| 來源按鈕 | 高 28、間距 6 |
| 次數、花費、印章 | 併成一塊：左邊兩行、右邊印章 |

- 稿裡的配方清單是舊的 193 條、任務前置的例子也是舊資料，只當版面參考；等級是 1 星的推薦等級，實作用含星數的（見決策）。
- 換頁（到地圖、商店、勳章所再回來）稿只寫規則、沒有畫；勳章所那顆按鈕稿沒有單獨測過；手機實機沒試。

## Goals / Non-Goals

**Goals:**

- 在配方卡上看得到做出來的東西有什麼能力、每種材料去哪拿，並且一按就到。
- 沒有精鍊石時知道下一步。

**Non-Goals:**

- 不補那 52 種沒有來源的材料（內容決定，另外處理）；卡片照實寫「目前沒有取得方式」。
- 不改配方清單頁（每列的寫法、可做幾次）、鑲嵌卡、精鍊石合成卡本身。
- 不改商店、勳章所、地圖從城鎮進去時的行為。
- 任務獎勵不算來源（目前沒有任務內容）。
- 有精鍊石時的精鍊卡清單不變。

## Decisions

### 來源在後端算，規則放 Domain

哪個道具在哪裡掉、哪裡賣、能不能換、有沒有配方，是從內容算出來的規則，放 Domain 的純函式（輸入內容定義，輸出來源），用假資料測；Application 帶入角色選的星數，Api 只轉成回應。前端不讀內容檔、也不用 `/api/content`。

### 材料來源直接放在配方清單的每個材料上

同一種材料在多張配方會重複，但契約最簡單、前端不用再對表。主 session 的決定；回應太大（實機量到明顯變慢）再改成另外一張表，改之前先回報。

### 精鍊石總覽另開一支 API

`GET /api/forge/refine-stones`，鐵舖進場時跟另外三樣一起讀。精鍊卡要知道「沒有持有的精鍊石」有哪幾種、加多少，背包資料給不了。不塞進配方清單，因為它不是配方。

### 推薦等級用含星數的下限

跟地圖面板上看到的一致（設計 session 的建議）。玩家換了星數後要重新讀鐵舖才會變，這次不處理即時更新。

### 從鐵舖點地點只開地圖，不進冒險畫面

稿寫「開冒險畫面＋地圖」。但冒險畫面一掛上就開始掛機，只是看一眼地點就會打起來，也跟「沒前往就回鐵舖」不合。所以只單獨開地圖；按了「前往」移動成功才進冒險畫面。這是主 session 的決定，使用者看提案時可以改。

### 地圖上的結算也帶離開期間報告

移動、換星數、解放都會先結算沒在看的那段時間，但回應不帶報告。以前地圖只從冒險畫面開，進場時已結算過所以沒事；現在可以從鐵舖直接開地圖，離開 8 小時回來先進鐵舖再按「前往」，那 8 小時照樣算進角色，摘要與升級彈窗卻不會出現（EBO-dev 讀程式發現，主 session 查證 `WorldService.SettleThenAsync` 與 `MoveResponse` 屬實）。做法沿用使用道具的規則：三支回應多帶 `offline`（形狀同 `POST /api/inventory/use` 的 `offline`），前端一律交給 `KeptOfflineReport`，下次進冒險畫面時跳。不在鐵舖或地圖上當場跳，避免同一份摘要有兩個出現的地方。這是主 session 的決定，使用者看結果時可以改。

### 到來源與回來都不經過城鎮

`GameScreen` 要能記住「從鐵舖去了哪裡、回來要回到哪張卡」。鐵舖在離開期間怎麼保留狀態（留著不卸載，或記下帳簿、書籤、卡片、捲動位置再還原）由實作決定，結果要符合規格「Opening a source outside the forge」。同一時間只能有一個 Pixi `Application` 的硬規則照舊：鐵舖的帳簿用 Pixi，留著不卸載時要確認沒有兩個同時存在。

換頁的轉場稿沒有畫：不播從城鎮展開的圓形動畫，直接換；要加淡入淡出的話時間放 `timings.ts`。

### 從鐵舖來的時候，返回鈕一律回鐵舖

商店與勳章所在這種情況下返回鈕寫「鐵舖」，不管卡片、菜單開著沒有，按了就回鐵舖；不能從這裡走到店列表或櫃檯。稿只寫「返回回到鐵舖同一張卡」，其餘是主 session 補的。

### 沒有裝備條件寫「需要 無」

稿沒有畫這種情形，比照商店購買卡的寫法。

## Implementation Contract

**行為**

- 來源的計算照規格 `forge`「Item sources」；配方清單與精鍊石總覽照「Recipe list」「Refine stone catalogue」。
- 配方卡、來源按鈕、精鍊卡、結果彈窗、載入照規格 `forge-screen` 的對應條文。
- 離開鐵舖去來源、回來、以及三個目的地畫面的行為照 `forge-screen`「Opening a source outside the forge」、`shop-screen`「Arriving from the forge」、`honour-screen`「Arriving from the forge」、`adventure-screen`「Map opened from another screen」。

**資料形狀**

- `GET /api/forge/recipes` 每筆多 `result`（`bonus`、`requires`、`holes`、`refineMax`、`stone`，沿用商店貨品與背包既有的回應型別）；每個材料多 `sources`：`drops`（`placeId`、`placeName`、`areaId`、`subPlace`、`recommendedMinimum`）、`shop`（`level`、`price`）或 null、`honour`（`exchangeId`）或 null、`recipeId` 或 null。
- `GET /api/forge/refine-stones` → `stones`：`itemId`、`name`、`level`、`kind`、數值範圍（沿用背包精鍊石的型別）、`drops`。
- 前端在 API 邊界轉成 VO；「前 3 個＋其他 N 處」、花費文字、精鍊卡沒有精鍊石時要列哪些列與順序，寫成 `src/game` 的純函式。

- 移動、換星數、解放的回應多 `offline`（規格 `battle-pacing`「Moving, changing stars and liberating report the adventure they settled」），沿用 `OfflineReportResponse` 與結算摘要的既有型別。

**失敗**

- 精鍊石總覽讀取失敗與另外三樣相同（共用的讀取失敗彈窗）。
- 目的地畫面讀取失敗時，共用彈窗的離開鈕回鐵舖。
- 沒有新的錯誤代碼。

**驗收**

- 規格差異的每個情境與例表每一列都有測試：來源計算用假資料在 Domain 測；API 用 `TestContent`；卡片文字與按鈕、換頁與回來用元件測試（攔 API）。尺寸與樣式不寫測試。
- `./scripts/check.sh` exit 0（含 OpenAPI 與 `schema.ts` 最新）。
- 實機：390×624、390×780 對照板子狀態；實際走一次「配方卡 → 商店買一件 → 回鐵舖持有數變了」「配方卡 → 地圖 → 關閉 → 回同一張卡，Network 沒有冒險請求」「配方卡 → 地圖 → 前往 → 留在冒險」「配方卡 → 勳章所 → 回來」「精鍊卡 → 去合成」；沒有來源的材料顯示「目前沒有取得方式」。

**範圍**

- 在內：上述。不在內：見 Non-Goals。

**硬規則**

- 規則在 Domain、Api 不計算；測試不讀正式內容驗規則；前端狀態規則在 `src/game`、顏色用 `theme.css` 變數、時間常數在 `timings.ts`；產生檔不手改；同時只有一個 Pixi `Application`。

## Risks / Trade-offs

- 這是四項裡最大的一個：動到換頁的骨架與四個畫面。任務照「後端 → 卡片 → 換頁」切，每一段結束都能建置、測試全綠。
- 換頁稿沒有畫也沒有試過，實作後的實機確認是主要驗收手段。
- 52 張配方做不出來的問題在卡片上會被看見（寫「目前沒有取得方式」）；內容沒補之前這是實情。
- 配方清單回應變大（材料來源重複），見決策。
