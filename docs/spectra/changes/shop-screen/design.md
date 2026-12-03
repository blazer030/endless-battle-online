## Context

城鎮市集的「商店街」紙籤現在打開舊外殼（`AdventureScreen`）的「背包」分頁，停在 `ShopAndForgeScreen` 的「商店」子頁：選分類、選 Lv、文字清單、數量、購買。後端：

- `GET /api/shop?category&level`：列出一個分類、一個等級的商品；`ShopService.List` 檢查等級 1～7（`INVALID_LEVEL`），呼叫 `IGameContent.ItemsForShop(category, level)`。
- `POST /api/shop/buy`：`Shop.CanBuy` 依序檢查 `NOT_FOR_SALE`、`INVALID_QUANTITY`、`NOT_ENOUGH_MONEY`、`BAG_FULL`。不看商店等級，也不看能力需求；金錢與背包在同一筆交易寫入。

目前商品共 321 項，只有七類：武器 119、身體 61、腳 45、頭 42、手 38、道具 12、材料 4。Lv5 武器最多，28 項；Lv7 只有 9 把武器。道具是補給藥、捕捉器、背包擴充券；材料沒有效果資料；商品裡沒有附帶技能的武器，也沒有限定職業的裝備。

前面六個新內頁（旅館、同伴、勳章所、任務板、角色、背包）都是從城鎮圓形展開的 `RevealLayer`，由 `GameScreen` 管理。展開時舊外殼不會掛載，所以舊外殼冒險頁戰鬥舞台的 PixiJS `Application`（`PixiStage`／`StageRenderer`）也不會存在。

設計來源是舊畫布 HomeJ 的「商店街」（`shopVals()`、`spBook`，7 家店、店長、櫃檯菜單、PixiJS 翻書）。使用者 2026-12-03 做完功能對照後，EBO-design 畫成新比例的 ShopFit v57，使用者已定稿。

## Design Source

- 來源：新成品「EBO 新比例畫面」https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `ShopFit`，2026-12-03 v57（EBO-design 回報，使用者定稿）。產生器 `.design-work/work/shopfit/build.py`（商品直接讀 `backend/content/items.json`）。
- 2026-12-03 v60（使用者決定照內文 ≥ 13px 改）：店長對話框 13px、寬 200（原 12px、190），`white-space: pre-line`，兩段式闔書台詞照稿裡的換行折行。
- 快取：`.spectra/design-cache/shop-screen/ShopFit.dc.html`（git 忽略）。狀態 `startView`：list、shopLoading、shop1、shop4、shop7、menu1、menu1Use、menu1Mat、menu2Body、menu4Use、menu5、menu7、buyWeapon、buyBody、buyStack、buyTicket、buyShort、buyRed、bought、waitDots、ngNet、ngFull、loading、loadFail。
- 截圖：`.design-work/shots/sf2-<state>.png`（`cd .design-work && zsh work/shopfit/shots.sh <state>`，三種高度並排）。點擊流程測試：`.design-work/work/shopfit/test-flow.js`。

| 項目 | 值 |
| --- | --- |
| 舞台 | 寬 390，高 H＝624／700／780 |
| 展開圓心 | (195 + 86.5k, 420k + 19)，k＝H/844（624→(259.0, 329.5)、700→(266.7, 367.3)、780→(274.9, 407.2)） |
| 店列表卡 | 高 100、間距 40；右欄寬 190 垂直置中：Lv 紅籤 11px、店名 20px、店長名字 12px；店長頭部超出卡片上緣 52px；第一張卡上方留 46px |
| 店列表捲動提示 | 上下緣各 40px 淡出；箭頭：上 top 80、下 bottom 12 |
| 店內固定區 | y 0～336：店長立繪高 410、中線 x 100、頂端 46；對話框 190×100，尾巴尖端在高度 51%；櫃檯後板 y 284～336；金錢牌 top 318（右側） |
| 櫃檯上的菜單 | 222×315 不縮放；top＝356 + (H − 624) × 0.1795（624→356、780→384）；封面 Lv 11px（Cinzel 700）、店名（思源宋體 900） |
| 翻開整頁 | 390×H；書籤 y 0～120（每個 46×120，平常垂 62、選中 90，四色輪替）；店名列 top 96；清單 top 150～bottom 76；購買卡 top 150～bottom 74；皮扣帶右下 bottom 20 |
| 清單列 | 每列高 64；圖示 46；品名與價錢一行（價錢前有錢袋小圖），下一行效果（綠 `#2F7A6A`）與條件（不符時紅） |
| 清單捲動提示 | 上下緣各 40px 淡出；箭頭 x 195，上 top 156、下 bottom 82 |
| 購買卡捲動提示 | 卡內中段 24px 淡出 |
| 購買卡 | 差值 ▲／▼ 11px（▲ 綠、▼ 紅、相同「—」）；能力名 13px；數量 −、+、+10；合計；購買紅印章；停用印章灰、不給按下回饋 |
| 成功提示 | bottom 106、13px、停 2.4 秒 |
| 等待／失敗 | 沿用 CharacterFit v39 共用元件：按下先擋點擊，0.45 秒沒回才出三墨點、至少停 0.3 秒；失敗彈窗紅蠟「！」＋一行紅字＋確定 |
| 讀取中 | 金錢牌與書頁金錢留位置不寫字（淡色塊）；書頁 6 列淡色空白列在閃、沒有書籤；菜單照樣能打開 |
| 讀取失敗 | 書頁中間「商品的資料讀不到。」14px `#9A2416`＋「再試一次」紅印章 92×92 |
| PixiJS 翻書 | 沿用鐵舖帳簿的 bpInit／bpBook／bpTurn／bpBend：整頁 390×H、透視中心 y＝H/2；書從櫃檯上菜單的位置開始；畫布 `renderer.resize(390, H)` |
| 素材 | 7 張店面背景、7 個店長立繪、菜單封面與內頁、紙頁、書籤四色、皮扣帶、購買印章、× 鈕、櫃檯與後板、對話框、相框、錢袋；分類圖示用背包已有的 `frontend/src/assets/bag/icon-*.webp` |

色碼、陰影、字型與其他細節，照快取檔裡 ShopFit 的新比例覆寫段，加上它引用的 HomeJ 規則（`.spp`、`.shp`、`.mnu`、`.fgk`）。

## 功能對照

使用者 2026-12-03 的決定：

1. 先請 EBO-design 畫新比例的 ShopFit，回來再開變更（已完成，v57 定稿）。
2. 高等級的店不鎖，照後端現況。「商店等級門檻」記在 `.spectra/todos.json`，當作未來可做。
3. 店列表卡不顯示商品數與價格範圍（設計已調整）。API 改成一次拿一家店全部分類的商品，欄位補到跟背包道具一致。
4. 店名、店長、台詞放前端。
5. 翻書用 PixiJS 做，整理成共用模組給鐵舖帳簿用。
6. 回饋：成功出一行提示；失敗用共用的等待與失敗彈窗；背包滿說出是哪一類滿了。
7. 店面背景、店長立繪、菜單等轉成設計素材進 git（`frontend/src/assets/shop/`）；商品圖照舊走 R2 與分類佔位圖。
8. 舊外殼拿掉商店子頁、城鎮「商店街」進新頁；補 `shop` 規格描述現有購買規則並補測試。

ShopFit 跟需求有兩處不同，使用者定稿時照稿：店名下面留 12px 的店長名字；店列表也有捲動提示。

## Goals / Non-Goals

**Goals:**

- 照 ShopFit v57 做出商店頁，三種高度的版位、捲動提示、讀取與失敗狀態都照稿。
- 商店 API 一次給一家店的全部商品，帶詳情卡要用的欄位。
- PixiJS 翻書做成共用模組，商店先用，鐵舖之後接。
- 補 `shop` 規格，現有購買規則都有測試。

**Non-Goals:**

- 依角色等級或其他條件鎖高等級的店（記在 `.spectra/todos.json`）。
- 賣出（在背包頁，`bag-actions`）。
- 鐵舖換新設計（之後另一個變更；這次只把翻書模組做成能共用）。
- 戰鬥舞台跟翻書共用同一個 PixiJS `Application` 物件（見「翻書模組自己管一個 Application」）。

## Decisions

### 商店 API 依店一次拿全部分類

新增 `GET /api/shop/{level}`，回傳這一級全部分類、可在商店買的道具，依內容順序排。`ShopService.List(level)` 與 `IGameContent.ItemsForShop(level)` 拿掉分類參數。舊的 `GET /api/shop?category&level` 等舊商店子頁刪掉後再刪。

先加新的、再刪舊的，是因為重產 `schema.ts` 會讓還在用舊路徑的舊商店子頁編譯失敗。

- 替代方案「保留分類＋等級」：進一家店最多要打 7 次，換書籤還得等讀取，翻頁動畫會被等待卡住。
- 替代方案「一支 API 回 7 家店全部商品」：店列表已經不需要商品摘要，進店才讀就夠了，不用一開始就多載 321 項。

### 商品欄位跟背包道具一致，詳情卡共用

商品回應帶 `itemId`、`name`、`category`、`consumable`、`price`、`bonus`、`requires`、`holes`、`refineMax`、`supplyHealthPoints`、`supplyManaPoints`、`amount`、`contentOrder`，名稱跟 `InventoryItemResponse` 一樣。

前端轉換器把商品轉成跟背包 `InventoryItem` 同形的 VO：數量 1、未精鍊、沒有鑲嵌、密藥／魔石／精鍊石範圍／鑰匙都是空的。這樣 `bagText` 的 `effectRow`、`bonusDifferences`、`detailRequirements` 都能直接用。

商品目前沒有附帶技能、限定職業、密藥、魔石、鑰匙，所以這些欄位不帶；之後內容有了再加。

- 替代方案「直接回 `InventoryItemResponse`」：裡面有背包編號、精鍊、鑲嵌等商品沒有的欄位，容易被誤用。

### 店資料放前端

7 家店的店名、店長名字、三句台詞，以及背景與立繪的素材鍵，寫在 `frontend/src/game/shop.ts`，以等級對應；後端只認等級。這跟旅館瑪莎的台詞一樣，是畫面上的文字（使用者決定）。

### 翻書模組自己管一個 Application

翻書寫成 `frontend/src/render/` 的共用模組：輸入封面貼圖、內頁 DOM 的位置與尺寸、舞台高度；提供開書、闔書、翻一頁三個動作，完成時回呼。進店時建立一個 PixiJS `Application`，離店（回店列表或關閉商店頁）時銷毀；還沒建好就離店的，建好時直接銷毀。

硬規則「整個 app 只有一個 Pixi `Application`」的照做方式：戰鬥舞台的 `Application` 只在舊外殼冒險頁掛載時存在，新內頁展開時舊外殼不掛載（`GameScreen` 的 town／revealed 與 shell 互斥），所以任何時候最多一個。測試會檢查商店關閉後 `Application` 已銷毀。

- 替代方案「抽一個全域 Application 給戰鬥舞台與翻書共用」：要改 `StageRenderer` 的生命週期，範圍超出商店頁；等冒險頁換新、戰鬥舞台也搬進新內頁（城鎮與冒險頻繁來回、15 格精靈圖重複上傳）時再評估。
- 預留切換點（使用者 2026-12-03 決定）：翻書模組不自己 `new Application`，由 `src/render/pixiHost.ts` 的 `createPixiHost(host 元素, 尺寸)` 建立並回傳 `{ application, dispose }`；建立失敗回傳 null。之後改全域共用只改這個函式，翻書模組與商店頁不動。測試注入假的建立函式。
- 硬規則措辭（使用者 2026-12-03 同意）：`CLAUDE.md` 遊戲前端第 6 條「整個 app 只有一個 Pixi `Application`」改成「同一時間只有一個 Pixi `Application`：各畫面掛載時建立、卸載時銷毀」，`Text` 的 `resolution` 規定不變。

翻書的狀態機（closed → opening → open → closing → closed，動畫中不接受點擊；PixiJS 起不來直接跳到結果）寫成 `src/game/` 的純函式並寫單元測試。PixiJS 本身在 jsdom 裡跑不了，所以畫面只做實機確認。

封面名牌上的 Lv 與店名用 canvas 2D 畫進貼圖，跟設計稿一樣，等字型載入後再畫。如果改用 Pixi `Text`，要照規則指定 `resolution: window.devicePixelRatio`。

### 打開時讀角色與背包，進店讀商品

商店頁打開時讀角色（金錢、基礎能力）與背包（身上的裝備，用來比較）；進店時讀那家店的商品，同一次打開裡，讀過的店不重讀。買成功後用回應的背包換掉舊的、重讀角色，關閉時把最新的角色交回城鎮。

### 回饋與失敗文字

成功提示：「買了 X，放進背包」，數量大於 1 時在品名後加「 ×N」，停 2.4 秒（`timings.ts`）。失敗走 `useActionFeedback`：

- `BAG_FULL`：「哎呀，（分類）的格子已經滿了……」，分類取商品的分類名稱（同勳章所）。
- 其他原因用 `inventory.ts` 既有的原因文字（金錢不足、數量不正確、商店沒有販售這個品項）。
- 連線失敗用共用的「連線失敗」。

錢不夠時前端先擋：合計紅字、印章停用，不送請求。

### 舊外殼拿掉商店子頁

`ShopAndForgeScreen` 拿掉「商店」子頁與 `getShop`／`buy` 的使用，只剩鍛造；「鐵舖」照舊打開這裡。之後把它改名為 `ForgeScreen`，以結構性變更單獨 commit。`GameScreen` 的「商店街」改成新畫面，返回市集（第 1 段）。

### 硬規則

- 內容檔、資料表、scaffold 產生檔、admin 路由：不涉及（沒有新資料表或欄位，沒有 migration）。
- `frontend/src/api/schema.ts`：只用 `pnpm generate:api` 重產，不手改；`admin/src/api/schema.ts` 若因共用型別有變也重產。
- 內容圖（商品）只透過 `src/render/contentAssets.ts`，缺圖用分類佔位圖；設計素材放 `frontend/src/assets/shop/`。
- 顏色只寫在 `theme.css`；Pixi 端從 `palette.ts` 取。
- 動畫與提示時長放 `src/motion/timings.ts`；CSS keyframe 的時長寫在商店頁的 CSS（同背包頁）。

## Implementation Contract

**行為：**

- 市集「商店街」打開商店頁，「市集」返回市集。
- 店列表 7 張卡都能進。
- 進店後菜單可以翻開、換書籤、闔上；點商品打開購買卡，可以比較、看條件、調數量、購買。
- 成功出提示，失敗出彈窗；讀取中、讀取失敗都照稿。
- 舊外殼的背包分頁只剩鍛造。

**介面：**

- `GET /api/shop/{level}`（1～7）→ 200 `ShopGoodsItemResponse[]`，依內容順序：

  ```json
  [{ "itemId": "item-224", "name": "300HP回復劑", "category": "Consumable", "consumable": "Supply",
     "price": 14, "bonus": { "attack": 0 }, "requires": { "strength": 0 },
     "holes": 0, "refineMax": 0, "supplyHealthPoints": 300, "supplyManaPoints": 0,
     "amount": 0, "contentOrder": 218 }]
  ```

  （`bonus`、`requires` 是既有 `StatBonusResponse`、`EquipmentRequirementResponse` 的全部欄位，範例省略。）等級超出 1～7 → 400 `INVALID_LEVEL`。
- `POST /api/shop/buy` 不變。
- 舊路由 `GET /api/shop?category&level` 刪除。
- 前端 `api.getShopGoods(level): Promise<InventoryItem[]>`；舊的 `getShop(category, level)` 與 `ShopItemVo` 刪除。
- `src/game/shop.ts`：
  - 店資料表；
  - `shopRevealOrigin(stageHeight)`；
  - `menuTop(stageHeight)`；
  - 書籤分類（依商品的分類，照固定順序）；
  - 清單列文字（效果列、條件列、紅字判斷）；
  - 數量上下限；
  - 提示文字、失敗文字；
  - 翻書狀態機在 `src/game/book.ts`（鐵舖共用）。
- 翻書模組（`src/render/`）：建立／銷毀 Application、開書、闔書、翻頁、完成回呼、初始化失敗回報。

**失敗模式：**

- 讀不到角色或背包：店列表顯示一句加「再試一次」。
- 讀不到商品：書頁顯示「商品的資料讀不到。」加「再試一次」。
- 購買失敗：彈窗，購買卡不關。
- PixiJS 起不來：直接切到結果，不擋操作。

**驗收：**

- 後端：
  - `ShopTests`、`EconomyServiceTests`、`EconomyEndpointsTests` 對照 `shop` 規格每個情境（含新增的疊加、任何等級可買、不擋能力、`GET /api/shop/{level}` 全分類與欄位、舊路由不在）。
  - `cd backend && dotnet test --filter-class "*EconomyEndpointsTests"` 全綠。
- 前端：
  - `src/game/shop.test.ts`（圓心範例表、菜單位置、書籤表、紅字、數量、提示文字、狀態機）；
  - `src/ui/shop/ShopScreen.test.tsx`（進出、列表、進店、台詞、書籤、購買卡、成功與失敗、讀取）；
  - `ShopAndForgeScreen`／`GameScreen` 測試對照 `town-screen` 情境。
- 實機在 390×624、700、780 對照 ShopFit 截圖。
- `./scripts/check.sh` exit 0。

**範圍：**

- 包含：上面列的畫面、API、舊外殼調整、規格補測試、素材、文件。
- 不包含：等級門檻、賣出、鐵舖新畫面、全域 Pixi Application。

## Risks / Trade-offs

- **翻書是正式前端第一次用 PixiJS 做轉場** → 照設計稿帳簿試出來的坑：紙頁收在封面不透明範圍內、封面與紙頁共用轉軸、結束時先讓 DOM 內頁出來、畫布多蓋兩幀再收。實機逐格截圖確認（記憶「實機確認要逐格看畫面」）。
- **14 張大圖（背景＋立繪）的下載量** → 估計值，尚未量測；用 `tools/assets` 的 `design` 指令轉 WebP 後看實際大小。店列表的 7 張背景與 7 個立繪，打開商店街時預載；城鎮只預載店列表要的部分。若單張超過 200 KB，再調 `--max-width`。
- **Lv5 武器 28 列** → 清單只在書頁內捲動；不做虛擬清單。28 列是實測（items.json），不需要虛擬化。
- **硬規則「一個 Application」靠畫面互斥成立** → 測試釘住離店時一定銷毀（`MenuBook_DisposedWhenLeavingTheShop`、`MenuBook_DisposedWhenReadyAfterLeaving`）；之後如果新內頁要跟舊外殼並存，要改成全域共用。
