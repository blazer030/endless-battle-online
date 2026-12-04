## Context

城鎮公會前的「鐵舖」名牌現在打開舊外殼（`AdventureScreen`）的「背包」分頁。這個分頁只剩 `ForgeScreen` 裡的 `ForgePage`：三個分頁（精鍊、鑲嵌、合成），用下拉選單、單選鈕、數量鈕操作，結果是一行文字。精鍊分頁下面另有「精鍊石合成」與「異類合成」兩塊。

後端（`ForgeEndpoints`、`ForgeService`、`Domain/Forge`）有這些路由：

- `POST /api/forge/refine`：精鍊。下一級成功率 101 − 10n %，失敗只碎石頭；用安全精鍊石時改碎它。
- `POST /api/forge/socket`：鑲嵌。孔最多 4，同一件不能鑲同一種魔石。
- `POST /api/forge/unsocket`：拆下。用 `item-1378`，24% 回收；擲之前先檢查魔石分類放不放得下。
- `POST /api/forge/drill`：鑽孔。用 `item-3361`，8%。
- `POST /api/forge/merge-stones`：同類合成。2 顆換高一級，可一次多組。
- `POST /api/forge/merge-cross`：異類合成。兩種同級（Lv2 起）各扣一顆，隨機得一顆低一級的第三種。目前只回背包。
- `GET /api/forge/recipes`：配方清單。含任務前置，見 `recipe-prerequisites`。
- `POST /api/forge/synthesize`：配方合成。每次獨立擲，材料照次數扣，只有成功的次數收 1,000；錢與背包都以全部成功檢查。

這些規則都有測試：`RefineTests`、`SocketTests`、`StoneMergeTests`、`SynthesisTests`、`ForgeServiceTests`、`ForgeEndpointsTests`，但沒有規格。

內容的實測數字：

- 配方 193 條，依成品分類：魔石 105、武器 27、手部 14、頭部 11、身體 11、飾品 11、腳部 8、材料 5、消耗品 1。
- 23 條要先完成任務。
- 精鍊石 180 個，18 種 × 10 級；魔石 151 種。
- 飾品的精鍊上限都是 0。

前面七個新內頁都是從城鎮圓形展開的 `RevealLayer`，由 `GameScreen` 管理。商店頁已做出共用的 PixiJS 翻書模組：

- `src/render/bookFlip.ts`：開書、闔書、翻頁；
- `src/render/pixiHost.ts`：建立與銷毀 `Application`；
- `src/game/book.ts`：翻書的狀態機。

商店另有包裝 `src/render/shopMenuBook.ts`。

## Design Source

- 來源：新成品「EBO 新比例畫面」https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `ForgeFit`，板子名「鐵舖（新比例 390×624～780）」。
  - v64：8 處功能缺口處理完。
  - v66：結果回饋三案。
  - v68：2026-12-04 使用者選 B，另外 7 點照建議定稿；板子只剩 B，A／C 拿掉，原因寫在說明區「未採用」。
- 產生器：`.design-work/work/forgefit/build.py`（配方讀 `recipes.json`、道具讀 `items.json`、任務名讀 `missions.json`）。未採用的 A／C 留在 `build-v66.py`（對應成品 v66）。
- 快取：`.spectra/design-cache/forge-screen/ForgeFit.dc.html`（git 忽略）。
- 狀態 `startView` 可以切到這些畫面：
  - 帳簿架：`shelf`、`shelfSocket`、`shelfSyn`、`shelfLoading`
  - 精鍊：`refine`、`refineCard`、`refineSafe`、`refineNone`、`refineMax`
  - 鑲嵌：`socket`、`socketCard`、`socketPick`、`socketRemove`、`socketAcc`
  - 合成：`synStone`、`synWeapon`、`synArmor`、`synOther`、`recipeCard`、`recipeOne`、`recipeLocked`
  - 精鍊石：`synRs`、`mergeSame`、`mergeCross`、`mergeNone`、`mergeTop`
  - 結果彈窗：`resWin`、`resLose`、`resSafe`、`resSocket`、`resRemoveBack`、`resRemove`、`resDrill`、`resDrillLose`、`resSyn`、`resSynMany`、`resSynZero`、`resSame`、`resCross`
  - 錯誤：`waitDots`、`ngNet`、`ngFull`、`ngMoney`、`ngStale`
  - 讀取：`loading`、`loadFail`
- 截圖：`.design-work` 底下 `zsh work/forgefit/shots.sh <state>`、`shots-fb.sh`（三種高度並排）。
- 點擊流程測試：`work/forgefit/test-flow-b.js`、`test-fb.js`。

| 項目 | 值 |
| --- | --- |
| 舞台 | 寬 390，高 H＝624／700／780 |
| 展開圓心 | (1209k − p, 452k + 19)，k＝H/844，p＝min(1295k − 195, 1512k − 390)；624→(166.0, 353.2)、700→(138.7, 393.9)、780→(115.5, 436.7) |
| 固定區 | y 0～336：鐵匠立繪、對話框 224×110、left 162、13px（`pre-line`）；櫃檯後緣木條 284～336；金錢紙條 top 318（右側） |
| 帳簿架 | 三本以舞台中線為準一起縮放 s＝0.76 + (H − 624)/156 × 0.24；中間那本 222s × 340s，上緣 344 + (H − 624)/156 × 39；書名紙籤 17px 不縮，釘在封面高 76%；三個點 top H − 18；左右滑超過 40px 換本 |
| 帳簿封面 | 精鍊（咖啡、鐵鎚鐵砧）、鑲嵌（綠、寶石）、合成（紅、坩堝）；紙頁闔著時縮在封面不透明範圍內：精鍊 [4.8, 5.2, 4.1, 1.5]、鑲嵌 [5.7, 3.3, 4.1, 2.5]、合成 [6.2, 5, 4.8, 2.5]（上、右、下、左 %）；闔著的位置 (195 − 111s, 上緣, 222s, 340s) |
| 翻開整頁 | 390×H；書籤 y 0～120（四色輪替，同商店）；書名列 top 96；清單 top 150～bottom 76；操作卡 top 150～bottom 74；皮扣帶右下 |
| 裝備格子 | 一列 5 格、間距 8，格寬 (350 − 4 − 32)/5；「裝」20×20 11px；標籤（+N、上限、孔數、無孔）11px |
| 配方列 | 成品 46 格框，數量角標 11px；品名 15px；材料一行 12px／行高 17，最多兩行，項目間「・」，不夠的紅字；鎖定一行 12px；右欄成功率與可做 12px |
| 操作卡 | 三段：標頭（圖、名稱、副標）、卡內捲動（上下捲動箭頭與 24px 淡出）、固定頁尾（印章、數量）；624 時印章與數量都在畫面內；卡內列 12～15px |
| 結果彈窗 | CharacterFit v39 紙框；標題思源宋體 19px 900、字距 .3em，失敗紅字；主圖 63×63（小 44），右上印章 36×36 轉 −8°、18px，失敗灰階；步驟「+1 → +2」：舊值 15px、新值 24px 綠；圓點 12px（綠＝成功、空心＝失敗），最多 20 顆、寬 250 換行；明細列兩欄 52px + 1fr、12／13px；下一次一行 12px；按鈕兩顆等寬 |
| 等待／失敗 | 沿用 CharacterFit v39 共用元件（`ActionWait`、`FailurePopup`） |
| 讀取中 | 金錢不寫字（淡色塊）；帳簿照樣能翻開，書頁 6 列淡色空列、沒有書籤 |
| 讀取失敗 | 書頁中間「鐵舖的資料讀不到。」＋「再試一次」紅印章 92×92 |
| 素材 | 都沿用 EBO DEMO 鐵舖，沒有新產：工坊背景、鐵匠洛岡、三本帳簿封面、封面內側、紙頁、4 色書籤、皮扣帶、紅印章、黃銅 × 鈕、櫃檯與木條、對話框、金幣、格框、孔的寶石、分類圖示 |

色碼、陰影與其他細節，照快取檔裡 ForgeFit 的新比例覆寫段，以及它引用的 HomeJ 規則（`.fgk`、`.fg-*`、`.fk-*`、`.pf-*`、`.pop-*`、`.ih-*`）。

## 功能對照

2026-12-03 對照時，舊畫布的帳簿設計有 8 處對不上。使用者決定「跟設計有關的都先請設計重新調整」，EBO-design 在 v64 處理：

1. 異類合成：精鍊石卡上切「同類／異類」，可選組數，結果寫「種類隨機」。
2. 同類合成可以一次多組。
3. 配方 193 條分成 6 個文字書籤，頁內捲動。
4. 23 條任務前置的配方變淡，寫出任務名，不能合成。
5. 精鍊卡只列持有的下一級精鍊石。
6. 回饋：使用者要求「做完整一點」，v66 畫了三案，2026-12-04 選 B——結果彈窗加「再一次」。
7. 操作完卡片不關。
8. 背包滿時彈窗說出是哪一類；讀取中顯示淡色空列；讀取失敗寫一句話，加「再試一次」。

2026-12-04 使用者照建議定稿的 7 點：

- a. 精鍊帳簿不列飾品。
- b. 工具名照 `items.json`：分離魔石LV1、劣質打孔石。
- c. 配方材料只寫名字，不放圖示。
- d. 原本的一行提示移到書頁標頭列；回饋改成 B 後，以 B 的彈窗為準。
- e. 異類合成由 API 回傳得到的精鍊石。
- f. 精鍊石合成不收錢；配方合成要付得起全部次數。
- g. 鐵匠對話框 13px。

第 9 項（舊外殼收掉鍛造、補 `forge` 規格、素材進 git）照商店頁的做法。

## Goals / Non-Goals

**Goals:**

- 照 ForgeFit（回饋 B）做出鐵舖頁。三種高度的版位、捲動提示、讀取、失敗、結果彈窗都照稿。
- 配方帶成品分類；異類合成回傳得到的精鍊石。
- 翻書沿用商店的共用模組，帳簿只另寫封面與包裝。
- 補 `forge` 規格，現有鍛造規則都有測試。
- 舊外殼拿掉背包分頁與舊鍛造頁。

**Non-Goals:**

- 改鍛造規則：成功率、消耗、費用、孔數上限都不動，也不動裁定彙整。
- 配方材料的圖示（多半沒有圖，使用者決定只寫名字）。
- 冒險頁換新設計（舊外殼還留冒險與技能分頁）。
- 全域共用一個 PixiJS `Application`（沿用商店頁「同一時間只有一個」的做法）。

## Decisions

### 配方清單加成品分類

`RecipeResponse` 加 `resultCategory`，值是成品道具的 `category`（ItemCategory 的字串，跟 `InventoryItemResponse.category` 一樣）。前端依它分到 6 個書籤：魔石＝Stone，武器＝Weapon，防具＝Head／Body／Hand／Foot，飾品＝Accessory，其他＝其餘分類。

- 替代方案「前端用成品 id 查內容」：新畫面不用 `/api/content`（記憶「新畫面不用 /api/content」），前端也沒有道具表。

### 異類合成回傳得到的精鍊石

`ForgeService.MergeCrossKindAsync` 改回傳 `MergeCrossResult(IReadOnlyList<ObtainedItem> Obtained, InventoryView Inventory)`。`Obtained` 是擲出的結果依道具合併計數，照內容順序排。

回應改成 `MergeCrossResponse(bool Success, IReadOnlyList<ObtainedItemResponse> Obtained, InventoryResponse Inventory)`，其中 `ObtainedItemResponse(string ItemId, string Name, int Quantity)`。`success` 照舊一律 true。

- 替代方案「前端比對前後背包」：已滿 99 的格子會另開新格，同一種精鍊石可能分散在好幾格，算差值容易錯（使用者 2026-12-04 選 API 回傳）。

### 其他結果由前端從回應算

這些結果不改 API，前端從回應算：

- 精鍊擲出的能力＝同一件道具（以 `inventoryId` 找，身上或背包）精鍊加成的前後差值。
- 鑲嵌的效果＝回應裡那個孔的 `rolled`。
- 鑽孔的孔數＝前後 `holes`。
- 拆下＝回應的 `recovered`。
- 配方合成＝`successes`、`attempts`、`cost`，加上配方的材料與成品。

這些算法寫成 `src/game/` 的純函式，輸入動作、前後背包與回應，輸出結果彈窗的內容（標題、成敗、印章、步驟、明細列、圓點、得到的道具），並寫單元測試。

### 「再一次」照卡上目前的選擇

結果彈窗的「再精鍊／再鑽孔／再合成」重做同一個動作，參數取自卡片當下的狀態。卡片已經用回應的背包更新過，所以精鍊石會換成新的下一級、次數或組數會降到新上限。

「下一次」那行與停用原因，由跟卡片同一套純函式算，保證按鈕上的字跟卡上的數字一致。

鑲嵌、拆下的孔位已經變了，沒有「再一次」。

### 卡片不關、就地更新

每個動作回來後，用回應的背包換掉舊的，卡片照新背包重算：

- 選中的道具以 `inventoryId` 記住（同商店與舊鍛造頁）。
- 精鍊石以道具 id 記住；精鍊後改選新下一級的第一顆持有的石頭。
- 選中的精鍊石用完時，卡片關閉。

配方合成會改變金錢，所以動作回來後重讀角色；關閉鐵舖時把最新角色交回城鎮（同商店）。

### 打開時一次讀角色、背包、配方

鐵舖頁打開時同時讀三樣：角色（金錢）、背包（含身上裝備）、配方。讀取中帳簿照樣能翻開，書頁顯示 6 列淡色空列；任一樣失敗，書頁顯示「鐵舖的資料讀不到。」加「再試一次」，按了三樣重讀。

### 帳簿翻書沿用共用模組

新增 `src/render/forgeLedgerBook.ts`（同 `shopMenuBook.ts` 的形狀），用 `createBookFlip` 播開書、闔書、翻頁：

- 三本帳簿各自的封面貼圖、內側與紙頁收縮比例，照 Design Source。
- 闔著的位置照帳簿架的縮放算。

封面上沒有字（書名是 DOM 的紙籤），不用 canvas 畫名牌。

`Application` 進入帳簿架時建立、關閉鐵舖時銷毀，透過 `createPixiHost`；PixiJS 起不來時，狀態機直接切換（`src/game/book.ts` 已支援）。

帳簿架左右滑換本、點旁邊那本換本，寫成 `src/game/` 的純函式（目前第幾本、滑動距離判斷，40px 門檻）。

### 鐵匠台詞與帳簿名稱放前端

三本帳簿的名稱、鐵匠的三句招呼與開書、闔書句，寫在 `src/game/` 的鐵舖模型（同商店頁的店資料）。

### 舊外殼拿掉背包分頁

`AdventureScreen` 的 `Tab` 拿掉 `"bag"`，只剩冒險與技能。`GameScreen` 的 `facilityViews` 拿掉 `forge`，`revealed` 加上 `forge`（第 2 段，公會前）。

刪除 `ForgeScreen`、`ForgePage` 和它們的 CSS、測試，以及只有它們用的程式：`bagWidgets` 裡只給鍛造用的元件，`game/forge.ts` 裡新畫面不再用的函式。新畫面要用的保留或搬進新模型。

### 失敗文字

失敗走 `useActionFeedback`：

- `BAG_FULL`：「哎呀，（分類）的格子已經滿了……」。分類依放進背包的東西——拆下是魔石，配方合成是成品的分類名稱，精鍊石合成是精鍊石。
- `NOT_ENOUGH_MONEY`：「金錢不足」。
- `ITEM_NOT_FOUND`：「找不到這件道具」。
- 連線失敗：共用的「連線失敗」。
- 其他代碼用既有的原因文字（`src/game/reasons.ts`）。

前端先擋做不了的動作（印章停用），不送請求。

### 硬規則

- 內容檔、資料表、migration、scaffold 產生檔、admin 路由：不涉及。
- `frontend/src/api/schema.ts`：只用 `pnpm generate:api` 重產，不手改。`admin/src/api/schema.ts` 若因共用型別有變也重產。
- 遊戲規則只在 Domain：異類合成的結果仍由 `StoneMerge.CrossKindPrevious` 擲；Application 只負責合併計數，Api 只轉成回應。
- 內容圖（裝備、精鍊石、魔石、配方成品）只透過 `src/render/contentAssets.ts` 取，缺圖用分類佔位圖。設計素材放 `frontend/src/assets/forge/`，已有的沿用（書籤、紙頁、錢袋、寶石、分類圖示）。
- 顏色只寫在 `theme.css`；Pixi 用到的從 `palette.ts` 取。
- 時長放 `src/motion/timings.ts`；CSS keyframe 的時長寫在鐵舖頁的 CSS（同背包頁、商店頁）。

## Implementation Contract

**行為：**

- 公會前「鐵舖」打開鐵舖頁，「公會前」收回公會前。
- 三本帳簿可以滑、可以點，翻開成整頁、換書籤、用皮扣帶闔上。
- 精鍊、鑲嵌、拆下、鑽孔、配方合成、同類與異類合成，都能在卡上操作。結果跳出結果彈窗，可以「再一次」；錯誤跳出共用的失敗彈窗。
- 讀取中、讀取失敗照稿。
- 舊外殼只剩冒險與技能。

**介面：**

- `GET /api/forge/recipes` 每條多一個 `resultCategory`：

  ```json
  [{ "id": "recipe-1", "resultItemId": "item-308", "resultName": "鋼鐵圓桌盾", "resultCategory": "Hand",
     "resultQuantity": 1, "materials": [{ "itemId": "item-125", "name": "圓桌盾", "quantity": 1 }],
     "successRate": 100, "costPerAttempt": 1000, "requiredMission": null }]
  ```

  （範例的名稱與分類是示意，以內容檔為準。）
- `POST /api/forge/merge-cross` 回 `{ "success": true, "obtained": [{ "itemId": "…", "name": "…", "quantity": 2 }], "inventory": { … } }`。
- 其他鍛造路由不變。
- 前端：
  - `RecipeVo` 多 `resultCategory`；
  - `api.mergeCrossStones` 回 `{ obtained: ObtainedItemVo[], inventory: InventoryVo }`；
  - 鐵舖頁的純模型在 `src/game/`：帳簿、台詞、圓心、縮放、書籤、格子、各卡數字、結果彈窗內容、「再一次」與原因、失敗文字；
  - 帳簿翻書在 `src/render/forgeLedgerBook.ts`。

**失敗模式：**

- 讀不到角色、背包或配方：書頁顯示一句加「再試一次」。
- 動作失敗：共用失敗彈窗，卡片照舊。
- PixiJS 起不來：直接切到結果，不擋操作。

**驗收：**

- 後端：
  - `RefineTests`、`SocketTests`、`StoneMergeTests`、`SynthesisTests`、`ForgeServiceTests`、`ForgeEndpointsTests` 對照 `forge` 規格每個情境，含新增的成品分類與異類合成回傳；
  - `cd backend && dotnet test --filter-class "*ForgeEndpointsTests"` 全綠。
- 前端：
  - `src/game/` 鐵舖模型的單元測試：圓心與縮放範例表、書籤表、可做次數、各卡停用與原因、結果彈窗內容、「再一次」；
  - `src/ui/forge/` 的畫面測試：進出、讀取、帳簿架、三種內頁、各卡操作、結果彈窗、「再一次」、失敗；
  - `GameScreen`／`AdventureScreen` 測試對照 `town-screen` 情境。
- 實機在 390×624、700、780 對照 ForgeFit 截圖。
- `./scripts/check.sh` exit 0。

**範圍：**

- 包含：上面列的畫面、兩處 API 調整、舊外殼調整、規格補測試、素材、文件。
- 不包含：鍛造規則變動、配方材料圖示、冒險頁、全域 Pixi Application。

## Risks / Trade-offs

- **畫面大、狀態多**：三種內頁、四種卡、十種結果。
  - 規則與文字都放 `src/game/` 的純函式，先寫單元測試；畫面測試只測接線與操作流程。
  - 任務依帳簿切開，每段都能單獨驗證。
- **魔石書籤 105 列**：清單只在書頁內捲動，不做虛擬清單。105 是實測（`recipes.json`）。實機若捲動卡頓再評估。
- **結果彈窗擋住連續操作**：方案 B 讓連續精鍊每次只按一下「再精鍊」。使用者看過 A 與 C 後選了 B。
- **精鍊擲出值靠前後差值算**：同一筆 `inventoryId` 的精鍊加成只會在這次成功時改變，差值就是這次擲出的值。測試釘住身上與背包裡兩種情況。
- **舊程式刪除範圍**：`bagWidgets` 與 `game/forge.ts` 有沒有別處在用，刪之前用編譯器與搜尋確認，記在任務的實作紀錄。
