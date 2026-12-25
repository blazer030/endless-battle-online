## Context

背包現在只能從詳情卡一件一件賣：`POST /api/shop/sell` 帶一個 `inventoryId` 與 `quantity`，規則在 `Shop.CanSell`／`Shop.SellPrice`（Domain），用例在 `ShopService.SellAsync`。前端 `BagScreen` 的 `sell(quantity)` 賣目前選中的那一件，確認視窗是 `SaleDialog`。

2026-12-26 的畫面盤點把「賣東西只能一個一個賣」列為每次玩都會碰到的問題。EBO-design 出了批次賣出的稿，使用者 2026-12-26 在設計 session 認可（原話「可以」，主 session 已讀該 session 紀錄確認）。

道具的「強化過」沿用現有定義：`InventoryEnhancement.IsEnhanced(entry, item)`（精鍊過、有鑲嵌、或比原本多打了孔），前端是 `BagItem.enhanced`。

## Design Source

- 來源：成品「EBO 設計」（Y1nSuzweihhZm9NQEbZSts）板 `BagFit`，版本 1798221106-7e0b（seq 249），2026-12-26 取得。
- 快取：沒有 `.dc.html` 可存，`.spectra/design-cache/bag-batch-sell/` 不建立；板子原始檔在 `.design-work/work/bagfit/`。看畫面：在 `.design-work` 下執行 `zsh work/bagfit/shots.sh msSome msAskLossy msAskMany`；狀態名 `ms0`（剛進入）、`msSome`（選了幾件）、`msMat`（材料分類）、`msMedal`（勳章分類）、`msBig`（選很多）、`msAsk1`、`msAskLossy`（含強化過的裝備）、`msAskMany`（清單要捲）、`msNet`（連線失敗）。點擊行為的參考：`work/bagfit/test-batchsell.js`。
- 顏色、字級、圖片以板子為準；下表只列位置與尺寸。座標是 390 寬舞台上的 px，H 是舞台高。

| 項目 | 數值 |
| --- | --- |
| 「批次賣出」按鈕（進入後同一位置變「全選」／「全不選」） | 木台左上，left 92、top 326、高 30 |
| 批次模式的上半部（紙娃娃、補給欄、能力面板） | 透明度 .4、不能點 |
| 「＋」擴充格 | 批次模式下隱藏 |
| 格子區的 bottom | 平常 12，批次模式 78 |
| 選取記號 | 格子右上 18px 圓圈，選中打勾 |
| 不能賣的格子 | 透明度 .38、停用 |
| 分類吊牌的選取數 | 吊牌右上，該分類選了幾格 |
| 底列 | left 92、right 14、bottom 14、高 58；內容：已選 N 件、金額、「取消」、「賣出」（金色，沒選時停用） |
| 確認視窗 | 寬 340；清單 max-height H − 292、在視窗內捲動；下方「共 N 件」「獲得 N 金錢」、「取消」與「確定賣出」（紅） |

## Goals / Non-Goals

**Goals:**

- 一次選多件賣掉，確認時看得到每一樣、總件數與總金額。
- 不會因為全選而誤賣強化過的裝備。
- 伺服器端全部成功或全部不賣。

**Non-Goals:**

- 不改單件賣出的畫面與 `POST /api/shop/sell`。
- 不做「鎖定道具」、依稀有度或等級篩選、自動賣出。
- 不改賣價公式（`floor(price × 0.5 × quantity)`）與哪些道具可賣的規則。
- 不處理背包格子沒有名稱、圖示相同的問題（使用者 2026-12-26：道具整理後產圖解決）。
- 否決的做法：前端連續呼叫多次 `POST /api/shop/sell`。中途失敗會變成賣了一半，也會變成 N 次來回。

## Decisions

### 新增 `POST /api/shop/sell-batch`，不改現有的 `/api/shop/sell`

請求 `{ "sales": [{ "inventoryId": 12, "quantity": 1 }, …] }`，回應與 `/api/shop/sell` 相同（整個背包）。單件賣出的契約不動，前端兩條路各用各的。

### 全部成功或全部不賣

在同一個 `unitOfWork` 裡先檢查全部，任何一筆不合就整批拒絕、什麼都不改。每一筆用現有的 `Shop.CanSell` 檢查。回報的原因代碼是**第一筆不合的那一筆**的代碼（照請求裡的順序），不逐筆回報——畫面只需要一句話。

整批層級的拒絕（主 session 的決定，可改）：`sales` 缺少、是空的，或同一個 `inventoryId` 出現兩次 → `REQUEST_INVALID`。

原本另訂「超過 500 筆拒絕」，審查後取消：背包擴充沒有上限（`BagExpansion.Expand`），玩家選得到超過 500 格，畫面卻沒有對應的限制。筆數本來就受背包實際格數限制（不存在的編號、重複的編號都會被拒絕）。相對地，一次請求的扣除要一起寫進資料庫，不能每筆各存一次。

### 金額逐筆取整再相加

總金額＝每筆各自 `Shop.SellPrice(item, quantity)` 的總和，和連續單件賣出的結果一致。畫面上的金額用同一個算法（`sellPrice` 逐筆相加），不是先加總再取整。

### 全選只選目前分類，略過強化過的裝備

EBO-design 的決定，使用者看稿時認可。
「強化過」＝`BagItem.enhanced`。要賣強化過的得自己點。強化過的在確認視窗排最前、標紅字「精鍊與鑲嵌不會補償」。該分類沒有可選的（全是強化過或不能賣的）時「全選」停用。已經全選時按鈕字樣是「全不選」，只取消目前分類的選取。

### 畫面上不能選的格子

勳章（伺服器回 `NOT_FOR_SALE`）與售價 0 的道具在批次模式下變淡、停用。售價 0 的道具伺服器其實允許賣（得 0 金錢），這裡只是不讓它混進批次；單件賣出照舊。身上的裝備與補給欄本來就不在格子裡。

### 被伺服器拒絕時重新讀背包

主 session 的決定，可改。稿子上「道具數量已變動」是示意文字。做法：`ITEM_NOT_FOUND` 或 `INVALID_QUANTITY` 時失敗彈窗顯示「道具數量已變動」，同時重新讀背包，已經不存在的選取拿掉、數量超過現有的降到現有數量；視窗與其餘選取保留。其他情況（連不上、其他代碼）顯示「連線失敗」或該代碼既有的文字，選取原樣保留、不重讀。

## Implementation Contract

**行為**

- 後端：`POST /api/shop/sell-batch` 收 `sales`（每筆 `inventoryId`、`quantity`），全部合規就扣道具、加錢、回整個背包；否則 HTTP 400 帶原因代碼、什麼都不改。規則（檢查、算錢）寫在 Domain（`Shop`），Api 只轉資料。
- 前端：批次模式的狀態（選了哪些、各幾個、金額、全選的對象）是 `src/game/batchSale.ts` 的純函式與資料，React 只持有它的回傳值；`BagScreen` 負責切換模式，底列與確認視窗各一個元件。

**資料形狀**

- 請求：`{ sales: [{ inventoryId: number, quantity: number }] }`；回應：與 `GET /api/inventory` 相同。
- `ApiClient.sellBatch(sales: { inventoryId: number; quantity: number }[]): Promise<InventoryVo>`。
- 選取：`inventoryId → quantity` 的對照；點一疊＝整疊，確認視窗可把可堆疊的降到 1 以上（降不到 0，要拿掉就回去取消勾選）。

**失敗**

- 見上面兩條決定；所有失敗都走共用失敗彈窗，等待用共用墨點（`action-feedback`）。

**驗收**

- 規格 `bag-actions`「Selling several items at once」與 `bag-screen`「Batch sale mode」「Batch sale dialog」的每個情境都有測試（樣式與位置不寫測試，實機對照板子）。
- `./scripts/check.sh` exit 0；OpenAPI 與 `schema.ts` 由指令產生。
- 實機：390×780 與 390×624 各走一次「進入→選三類各幾件→全選→確認→賣出」，對照 `msSome`、`msAskLossy`、`msAskMany`。

**範圍**

- 在內：上述 API、背包批次模式與確認視窗、對應的錯誤文字。
- 不在內：見 Non-Goals。

**硬規則**

- 遊戲規則只在 Domain；`schema.ts` 與 `backend/openapi` 是產生檔，用 `dotnet build` 與 `pnpm generate:api` 更新，不手改。
- 不涉及內容檔、資料表、scaffold、admin 路由。
- 顏色用 `theme.css` 的變數；新圖（按鈕、勾選記號若是圖）由 EBO-design 提供到 `frontend/src/assets/bag/`，沒有圖就先問，不自己畫。
- 遊戲狀態放 `src/game/`，不 import React。

## Risks / Trade-offs

- 批次模式蓋掉了詳情卡，選取時看不到道具能力；格子目前又沒有名稱（圖示多半相同）。確認視窗會列出名稱，是這個風險的緩解；根本解法是道具圖，另案處理。
- 全選略過強化過的裝備，玩家可能以為「全選」漏選；吊牌上的選取數與確認視窗的件數可以對照。
- 新圖還沒確認有沒有：開工前先向 EBO-design 要素材清單。
