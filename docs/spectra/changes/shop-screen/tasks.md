## 1. 後端：商店規格與依店列出商品

- [x] 1.1 補 `shop` 規格「Buying an item」的現況測試（規則不變）。
  - 先逐條情境對照既有測試，對照結果寫在本任務的實作紀錄：`ShopTests`（`BuyCost_IsPriceTimesQuantity`、`CanBuy_RejectsInOrder`、`CanBuy_RejectsWhenBagWouldDiscard`）、`EconomyServiceTests`（`Buy_DeductsMoneyAndAddsToBag`、`Buy_StacksConsumables`、`Buy_RejectsWhenBagFull`、`Buy_RejectsNotForSaleAndPoorAndBadQuantity`、`Buy_ConflictWritesNothing`、`Buy_RollsBackMoneyWhenBagWriteFails`）、`EconomyEndpointsTests`（`Buy_DeductsMoneyAndAddsToBag`、`Buy_RefusesWhenWeaponCategoryFull`、`Economy_RequiresAuthentication`）。
  - 缺的先寫。預期要新增（既有測試已涵蓋就只記對照）：
    - `EconomyServiceTests.Buy_FillsStackThenOpensSlot`：持有 95 個未強化，買 10 → 99＋6；
    - `EconomyEndpointsTests.Buy_AnyShopLevel`：Lv1 角色買 shopLevel 7 的道具成功；
    - `EconomyServiceTests.Buy_IgnoresRequirements`：力量不足照樣買得到。
  - 這些描述現況，應該直接綠；若有紅的，停下回報，代表規格與現況不符。
  - 驗證：`cd backend && dotnet test --filter-class "*EconomyServiceTests"`、`"*EconomyEndpointsTests"`、`"*ShopTests"` 全綠。
  - 實作紀錄：對照結果——買裝備：`Buy_DeductsMoneyAndAddsToBag`（服務與 API）；拒絕順序表 7 列：`ShopTests.CanBuy_RejectsInOrder`、`CanBuy_RejectsWhenBagWouldDiscard`；寫入失敗：`Buy_ConflictWritesNothing`、`Buy_RollsBackMoneyWhenBagWriteFails`。新增 `Buy_FillsStackThenOpensSlot`（95＋10）、`Buy_IgnoresRequirements`（力量 5 買要 10 的鐵劍；不另加裝備，避免改動平衡報告的店等級）、`Buy_AnyShopLevel`（TestContent 新增 Lv7 補給 `test-dragon-tonic`，`JsonGameContentTests` 的道具順序與 admin 道具數 35 跟著更新）。三條直接綠，規格與現況一致。
- [x] 1.2 新增 `GET /api/shop/{level}`（需求「Shop goods」；design「商店 API 依店一次拿全部分類」「商品欄位跟背包道具一致，詳情卡共用」）。
  - 先寫失敗測試：
    - `EconomyEndpointsTests.ShopGoods_ListsEveryCategoryInContentOrder`：`TestContent/items.json` 補一個 Lv1 道具與一個 Lv1 身體裝備，驗證全分類、依內容順序、`contentOrder` 正確、不含其他等級與不可買的；
    - `ShopGoods_CarriesItemFields`：補給的 `consumable`／`supplyHealthPoints`、捕捉器的 `amount`、裝備的 `holes`／`refineMax`；
    - `ShopGoods_RejectsLevelOutOfRange`：0 與 8 → `INVALID_LEVEL`；
    - `Economy_RequiresAuthentication` 加 `GET /api/shop/1`；
    - `EconomyServiceTests.List_RejectsLevelOutOfRange` 改呼叫新的 `List(level)`。
  - 實作：`IGameContent.ItemsForShop(level)` 與 `JsonGameContent`、`ShopService.List(level)`、`ShopEndpoints` 新路由與 `ShopItemResponse` 新欄位。
  - 舊路由 `GET /api/shop?category&level` 這次先留著（舊商店子頁還在用，見 5.2），它的回應欄位也照舊。
  - `dotnet build` 會重產 `backend/openapi/`。
  - 驗證：`cd backend && dotnet test --filter-class "*EconomyEndpointsTests"` 全綠。[after: 1.1]
  - 實作紀錄：TestContent 既有的 Lv1 可買品已跨武器、頭部、道具三類（test-axe 不賣、test-capture-net 在 Lv2），不另加道具（加 Lv1 裝備會動到平衡報告）；欄位測試的捕捉器改讀 `/api/shop/2`。內容順序在 `ShopService.List(level)` 用 `AllItems` 的位置算，不加 `IGameContent` 方法。新回應型別叫 `ShopGoodsItemResponse`（舊路由還在用 `ShopItemResponse`，6.2 一起刪）；`frontend`／`admin` 的 `schema.ts` 同一個 commit 重產（admin 沒有變化）。拿掉新路由時 5 條測試紅、加回後綠。

## 2. 前端資料與純函式

- [x] 2.1 前端讀得到一家店的商品（需求「Shop goods」；design「商品欄位跟背包道具一致，詳情卡共用」）。
  - `cd frontend && pnpm generate:api` 重產 `src/api/schema.ts`；`admin/src/api/schema.ts` 若有變化也重產，並跑 admin 的 `pnpm check`。
  - 先寫失敗測試 `client.test.ts` 的 `getShopGoods_ConvertsToInventoryItems`：轉成背包 `InventoryItem` 同形的 VO（數量 1、`refineLevel` 0、`sockets` 空、`elixir`／`stone`／`key` 為 null、`refineRanges` 空、`contentOrder` 照帶），呼叫 `GET /api/shop/{level}`。
  - 再加 `api.getShopGoods(level)`。舊的 `getShop` 這次先留著。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 1.2]
  - 實作紀錄：`schema.ts` 已在 1.2 重產。轉換寫在 `inventoryData.ts` 的 `ShopGoodsConverter`，背包編號 0、`refineBonus` 全 0；測試替身（`AdventureScreen`、`useAdventureLoop`、`App`）補 `getShopGoods`。
- [x] 2.2 商店頁的純模型 `src/game/shop.ts`（需求「Shop list」「Entering and leaving the shop screen」「Menu page」「Purchase card」「Purchase feedback」「Shop screen layout」；design「店資料放前端」「回饋與失敗文字」）。先在 `src/game/shop.test.ts` 寫失敗測試，再實作：
  - 店資料表 7 列（店名、店長、三句台詞，照 `shop-screen` 規格的表）；
  - `shopRevealOrigin`（圓心範例表三列）；
  - `menuTop`（624→356、780→384）；
  - `bookmarkCategories`（依商品分類照武器→頭部→身體→手部→腳部→道具→材料，只列有的；規格書籤表的 Lv1、Lv2、Lv7 三種情況）；
  - 清單列：效果列「物攻 +280、魔攻 +100・1 孔」、道具沿用 `effectRow`、材料沒有；條件列「需要 力量 211、智力 85」與紅字判斷（照 `detailRequirements` 對基礎能力）；價錢紅字（價錢 > 金錢）；
  - 數量：裝備固定 1，可疊的 1～99，−、+、+10 的停用；合計與錢不夠；
  - 提示文字「買了 X，放進背包」與「 ×N」；
  - 失敗文字：`BAG_FULL` 帶分類名，其他原因沿用 `inventory.ts` 的文字。
  - 驗證：`cd frontend && pnpm check` 全綠。
  - 實作紀錄：規格的圓心範例照設計稿公式重算（624 → (259.0, 329.5)、700 → (266.7, 367.3)，原本兩列算錯）。書籤順序用 `shopCategories`（飾品、魔石、精鍊石也有位置，目前內容沒有）。道具效果列直接用 `effectRow` 的文字；跟 ShopFit 的兩處文字差異（千分位、擴充券說法），使用者 2026-12-03 決定照稿改（a1aa338，背包共用，加 `bag-screen` delta spec）；同時決定一起修 `bonusText` 負值「+-100」（073083b）。
- [x] 2.3 翻書狀態機（需求「Menu book」；design「翻書模組自己管一個 Application」）：在 `src/game/book.ts` 先寫失敗測試 `src/game/book.test.ts`，再實作（鐵舖之後共用）。
  - closed → opening → open → closing → closed，翻頁 open → turning → open；
  - 動畫中忽略開、闔、換分類；
  - 初始化失敗時開書直接到 open、闔書直接到 closed；
  - 各階段對應的台詞：開書句、闔書句、平常的招呼、翻開時隱藏。
  - 驗證：`cd frontend && pnpm check` 全綠。

## 3. 設計素材

- [x] 3.1 商店頁的設計素材與色票（design「Design Source」「硬規則」）。
  - 從 `.spectra/design-cache/shop-screen/ShopFit.dc.html` 的新比例覆寫段與它引用的 HomeJ 規則，列出要用的素材（7 張店面背景、7 個店長立繪、菜單封面與內頁、紙頁、書籤四色、皮扣帶、購買印章、× 鈕、櫃檯與後板、對話框、相框、錢袋）。
  - 用 `cd tools/assets && pnpm cli design shop <名稱> <來源圖>` 轉到 `frontend/src/assets/shop/`，在本任務的實作紀錄記下每張的實際大小。單張超過 200 KB 的調 `--max-width`；分類圖示沿用 `frontend/src/assets/bag/icon-*.webp`。
  - 新色碼加進 `src/ui/theme.css`；Pixi 會用到的鍵加進 `src/render/palette.ts`，數值要跟 CSS 一致（`theme.test.ts` 會比對）。
  - `docs/art/README.md` 補商店素材清單。
  - 驗證：`cd frontend && pnpm check` 全綠（含 `theme.test.ts`）。
  - 實作紀錄：新轉 19 張（大小見 `docs/art/README.md`）：`street` 168 KB（720 寬 206 KB 超過，改 660）、`shop-1`～`7` 147～173 KB、`keeper-1`～`7` 76～139 KB、`menu-cover` 122 KB、`menu-inside` 82 KB、`strap` 9 KB、`item-frame` 1 KB。對話框、印章、錢袋、彈窗紙、× 鈕、紙頁、木條、木台、四色書籤跟既有檔案逐位元相同，沿用不另轉。色票在 5.x 寫 CSS 時照實際用到的補進 `theme.css`（設計稿裡有不少舊版商店的樣式不會用到），Pixi 用到的色在 4.1 補 `palette.ts`。

## 4. PixiJS 翻書模組

- [x] 4.1 共用翻書模組（需求「Menu book」；design「翻書模組自己管一個 Application」）。
  - 在 `src/render/` 寫開書、闔書、翻一頁，沿用設計稿帳簿的做法：
    - 封面貼圖用 canvas 2D 畫名牌（等字型載入），紙頁收在封面不透明範圍內，封面與紙頁共用轉軸；
    - 整頁 390×H、透視中心 y＝H/2，書從 `menuTop` 的位置開始；
    - 結束時先讓 DOM 內頁出來，畫布多蓋兩幀再收。
  - 時長放 `src/motion/timings.ts`。
  - 模組在呼叫端掛載時建立一個 `Application`、卸載時銷毀；建立失敗時回報，呼叫端改用狀態機的直接切換。
  - `Application` 一律透過 `src/render/pixiHost.ts` 的 `createPixiHost` 建立（回傳 `{ application, dispose }`，失敗回 null），翻書模組不直接 `new Application`；之後改全域共用只改這個函式。
  - 測試（jsdom 沒有 WebGL）：
    - `bookFlip_FailsGracefullyWithoutWebGL`：建立失敗時回報、不丟例外；
    - `bookFlip_DestroysApplicationOnDispose`：用假的 Application 驗證卸載時銷毀。
  - 動畫本身在 5.3 與 6.4 實機逐格確認。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.3]
  - 實作紀錄：`src/render/pixiHost.ts`（`createPixiHost`，銷毀時 `texture: false`，貼圖留在 Assets 快取）、`src/render/bookFlip.ts`（`play("open"|"close")`、`turn()`、`resize`、`dispose`；動畫中途卸載時等待的 Promise 也會結束）、`src/render/shopMenuCover.ts`（封面名牌貼圖，字色由畫面傳入 CSS 變數的值，所以 `palette.ts` 不用加色）。時長 8 個常數放 `timings.ts`。

## 5. 商店頁

- [x] 5.1 商店頁的進出、讀取與店列表（需求「Entering and leaving the shop screen」「Loading the shop screen」「Shop list」「Scroll hints」「Facilities open the old tabbed screen」；design「打開時讀角色與背包，進店讀商品」）。
  - 先寫失敗測試 `src/ui/shop/ShopScreen.test.tsx` 與 `GameScreen.test.tsx`：
    - 「商店街」打開商店頁、不出現舊外殼；圓心照 `shopRevealOrigin`；
    - 「市集」收回後城鎮停在市集，並帶回最新角色；
    - 打開時讀角色與背包；讀取中金錢不寫字；讀取失敗顯示一句加「再試一次」，按了重讀；
    - 列表 7 張卡有 Lv、店名、店長名字，沒有商品數與價格；
    - 列表在區內捲動，捲動提示在頂端只出下緣（`useScrollHints`）。
  - 實作 `frontend/src/ui/shop/` 的 `ShopScreen` 與店列表，`GameScreen` 的 revealed 加上 `shop`（第 1 段、`shopRevealOrigin`）。
  - 店列表的背景與立繪在打開商店街時預載（`src/ui/stage/screenImages.ts`）。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 2.2, 3.1]
  - 實作紀錄：`ShopScreen` 6 條＋`GameScreen` 2 條（ShopStreetOpensTheShopScreen、BackFromShopShowsTheMarketWithTheLatestCharacter）；舊對照表拿掉「市集→商店街」，ReturnToTown 等兩條改走公會前「鐵舖」。列表讀取失敗的句子定為「角色的資料讀不到。」（設計稿沒寫）。預載 `shopImages()` 收 `assets/shop/` 全部。
- [x] 5.2 進店、菜單與書頁（需求「Inside a shop」「Menu book」「Menu page」「Loading the shop screen」「Scroll hints」「Shop screen layout」）。
  - 先寫失敗測試：
    - 點卡片放大後進店，有店長、招呼語、金錢、菜單名牌「Lv 2 鐵砧鍛冶屋」；「商店街」回列表；
    - 進店讀 `getShopGoods(level)`，同一次打開讀過的店不重讀；
    - 開書時台詞換成開書句、翻開後對話框隱藏、闔書句；
    - 書籤照該店分類、第一個選中，換書籤顯示該分類商品；
    - 清單列的品名、價錢、效果列、條件列與紅字；
    - 讀取中 6 列空白列、沒有書籤；讀取失敗「商品的資料讀不到。」加「再試一次」，按了重讀；
    - 皮扣帶闔上。
  - 翻書用 4.1 的模組；測試環境走狀態機的直接切換。
  - 版位照 Design Source（菜單 `menuTop`、書頁各區 top／bottom）。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 4.1, 5.1]
  - 實作紀錄：`ShopMenu.test.tsx` 10 條（含商品清單捲動提示）。翻書包成 `src/render/shopMenuBook.ts`（`MenuBook`／`MenuBookFactory`，`ShopScreen` 的 `createMenuBook` 可換成不播動畫的替身）；店長與對話框位置照 ShopFit 的 kpos／bpos 放在 `src/ui/shop/shopLayout.ts`；顏色新增 `--shop-*`。實機（390×624／700／780）確認：進店、開書、翻頁、闔書都有動畫，菜單 top 356／384，主控台沒有錯誤。
- [x] 5.3 購買卡與購買回饋（需求「Purchase card」「Purchase feedback」；design「回饋與失敗文字」）。
  - 先寫失敗測試：
    - 點一列打開購買卡，再點同一列或「×」關閉；
    - 裝備列出兩件有的所有能力與差值（「物攻 +50」「▲13」，用 `bonusDifferences`）、條件紅字但印章可按、沒有條件寫「無」；
    - 道具顯示效果列與數量列（−、+、+10、上下限停用），裝備沒有數量列；
    - 合計超過金錢時紅字、印章停用、不送請求；
    - 成功：送 `buy(itemId, quantity)`，購買卡關閉、重讀角色、金錢更新、提示「買了 300HP回復劑 ×5，放進背包」停 2.4 秒；
    - 失敗：等待墨點、`BAG_FULL` 彈窗「哎呀，武器的格子已經滿了……」，確定後購買卡還在；
    - 關閉商店把最新角色交回。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 5.2]
  - 實作紀錄：`ShopPurchase.test.tsx` 11 條（含購買卡捲動淡出）。購買卡 `PurchaseCard`、選取狀態在 `MenuPage`（換書籤就收起）、購買流程與提示、等待墨點、失敗彈窗在 `ShopScreen`。沒穿同部位裝備時差值照背包頁算成對 0 的 ▲。實機買 50HP回復劑 ×5：金錢扣 40、卡片關閉、提示出現，主控台沒有錯誤。
  - 驗證後修正：購買卡能力值原本寫死 `+{value}`，負值顯示成「+-100」，跟背包詳情卡不一致；`signed` 搬到 `game/format.ts` 改名 `formatSigned`、`Difference` 抽成 `ui/bag/Difference.tsx` 共用（♻️ 單獨 commit），再加 `PurchaseCard_NegativeBonusKeepsItsSign`（修前紅）與 `formatSigned` 單元測試後改用。

## 6. 舊外殼與收尾

- [x] 6.1 舊外殼拿掉商店子頁（需求「Facilities open the old tabbed screen」；design「舊外殼拿掉商店子頁」）。
  - 先把 `ShopAndForgeScreen.test.tsx`、`AdventureScreen.test.tsx`、`GameScreen.test.tsx` 改成新情境：
    - 「鐵舖」打開時只有鍛造、沒有「商店」子頁；
    - `town-screen` 情境裡原本「從市集開商店街」的，改成「從公會前開鐵舖」。
  - 確認測試紅了，再刪掉商店子頁、`getShop` 的使用與 `SubPage` 的 `"shop"`；`GameScreen` 的 `facilityViews` 拿掉 `shop`。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 5.3]
  - 實作紀錄：背包分頁只剩一個「鍛造」分頁（保留分頁列，對應規格的 bag sub-page forge）；`SubPage`／`initialPage`／`initialBagPage` 與 `facilityViews` 的子頁拿掉。只給舊商店用的程式一併刪除：`bagWidgets` 的 `Requirements`、`maxBuyQuantity`、`MinShopLevel`／`MaxShopLevel`、舊外殼讀職業名稱（`AdventureScreen_LoadsOnlyJobNames` 改成 `LoadsNoCharacterOptions`）、對應 CSS。未知代碼的測試改走鍛造的精鍊。
- [x] 6.2 刪掉舊的商店清單路由（需求「Shop goods」的 Old route is gone）。
  - 先寫失敗測試 `EconomyEndpointsTests.ShopGoods_OldRouteIsGone`：`GET /api/shop?category=Weapon&level=1` 不再回商品清單。
  - `Buy_OnlyShopSellableByLevel` 改用新路由；`Economy_RequiresAuthentication` 拿掉舊路徑。
  - 再刪後端舊路由與只有它用的程式；重產 `backend/openapi/` 與 `schema.ts`，刪前端的 `getShop` 與 `ShopItemVo`。前後端同一個 commit，重產後舊型別就不存在了。
  - 驗證：後端 `dotnet test --filter-class "*EconomyEndpointsTests"` 與前端 `pnpm check` 全綠。[after: 6.1]
  - 實作紀錄：`ShopGoods_OldRouteIsGone` 刪路由前紅（回 200）、刪後綠（404）。一起刪的只有舊路由用到的 `ShopItemResponse`、`ShopService.List(category, level)`、`IGameContent.ItemsForShop`（含 `JsonGameContent` 實作與它的內容測試）；前端刪 `getShop`、`ShopItemVo`、`ShopItemConverter`、`makeShopItem` 與測試替身裡的 `getShop`。admin 的 `schema.ts` 沒有變化。
- [x] 6.3 `ShopAndForgeScreen` 改名為 `ForgeScreen`（結構性變更，單獨以 ♻️ refactor commit）。
  - 一起改的：元件、檔案、CSS class 前綴、測試檔，以及 `AdventureScreen`／`GameScreen` 的引用。
  - 改名前後 `cd frontend && pnpm check` 都要綠。[after: 6.2]
  - 實作紀錄：CSS 前綴改成 `forge-screen`，不用 `forge`——`ForgePage.css` 已有 `forge__holes` 等同名 class。`ShopAndForgeApi` 改成 `ForgeScreenApi`（`ForgeApi` 已被鍛造用掉）。改名前後 `pnpm check` 都是 1418 條全綠。
- [x] 6.4 文件與實機對照。
  - `.claude/skills/ebo-canvas` 的板子表加 ShopFit。
  - `CLAUDE.md` 遊戲前端第 6 條改成「同一時間只有一個 Pixi `Application`：各畫面掛載時建立、卸載時銷毀；Pixi `Text` 一律明確指定 `resolution: window.devicePixelRatio`」（design「翻書模組自己管一個 Application」）。
  - 用 `cd frontend && pnpm dev` 與 API 跑起來，在內建瀏覽器以 390×624、390×700、390×780 截圖，對照 `.design-work/shots/sf2-<state>.png`：店列表、進店、菜單翻開（逐格看開書與換書籤的畫面）、Lv5 武器捲動、購買卡（武器、道具）、錢不夠、成功提示、背包滿、讀取失敗。
  - 每一處差異記在本任務的實作紀錄並修正；跟設計衝突的停下討論。[after: 6.3]
  - 實作紀錄：以 390×624／700／780 對照店列表、進店（Lv1、Lv5）、菜單翻開、換書籤、Lv5 武器捲動、武器與道具購買卡、錢不夠，版位與內容都與稿一致（菜單上緣在 700 高為 369.6，介於 624 的 356 與 780 的 384 之間）。菜單店名列的金錢沒有白底紙條——`sf2-menu1.png`（11:59）比快取定稿（12:15）舊，定稿明寫不套，照定稿。內建瀏覽器沒有焦點時 `requestAnimationFrame` 會停，翻書畫布偶爾晚收；實測第二次 rAF 逾時，不是程式問題。成功提示在 5.3 實測過；背包滿、讀取失敗沒有在實機造出來，由 `ShopPurchase.test.tsx`、`ShopMenu.test.tsx` 涵蓋。另發現既有的 `bonusText` 把負值寫成「+-100」（龍鱗秘庫逆天之斧的魔防，稿也照這樣），背包共用，不在本變更修。
  - 審查後修正（使用者 2026-12-03 決定「改 13px」）：店長對話框 ShopFit 是 12px，違反內文 ≥ 13px，改 13px；寬 190 時 21 句台詞有 4 句多一行孤字，寬改 200（文字區 134px）後換行與稿上 12px／190 完全相同，七家店右緣最多 359 仍在舞台內。EBO-design 已改成 v60，並指出稿上三句闔書台詞本來就有換行（「謝謝光臨，／下次再來喔！」「路上小心，／別逞強。」「用的時候可別／炸到自己唷～」），實作漏了：補上 `\n` 與 `white-space: pre-line`，實機確認照稿換行。Lv2 招呼原句在 13px／200 與稿上 12px／190 都剩「臉。」單獨一行，使用者選改短成「哼，要買就挑把結實的，別讓鐵砧丟臉。」（規格表一併改），EBO-design 已改成 v61（兩行）。
- [x] 6.5 `./scripts/check.sh` exit code 0。[after: 6.4]
  - 實作紀錄：check.sh exit 0（後端 2068、前端 1418、admin 144、tools/assets 71、tools/content-sheet 25 條全綠，API 文件與型別為最新）。
  - 驗證後補測試：`ShopInterior_LowLevelCharacterEntersTheTopShop`（Lv1 進 Lv7）、`MenuBook_DisposedWhenLeavingTheShop` 與 `MenuBook_DisposedWhenReadyAfterLeaving`（暫時拿掉 dispose 時兩條都紅）、`ShopGoods_ContentOrderCountsItemsOfOtherShops`（Lv2 的捕捉器編號 24，篩選後序號會是 0）、`Buy_MissingField_RequestInvalid`、`Economy_Returns404_WithoutCharacter` 加買。
  - 驗證後依使用者決定：預載照 design.md（城鎮只載店列表的商店街、店面、店長；打開商店街才載菜單、櫃檯等店裡的圖，0ecd71c）；design.md 改成進店建立、離店銷毀 Pixi；`shop` 規格「Entry fields」範例改成測試資料的數值（Lv1 補給 50 HP／25 SP、Lv2 捕捉器 amount 2）。
- [x] 6.6 道具效果列照 ShopFit 改寫並修負值（需求 `bag-screen`「Item details」；使用者 2026-12-03 驗證後決定）。
  - 先改 `bagText.test.ts` 範例（補給「HP +1,500、SP +300」、擴充券「背包任一分類 +5 格」、固定魔石「物攻 +5、魔防 -2」）與 `bonusText` 負值測試、`MenuPage_NegativeBonusKeepsItsSign`，看它們紅。
  - `effectRow` 補給加千分位、擴充券改寫；`bonusText` 改用 `formatSigned`。背包詳情卡與商店菜單共用。
  - 驗證：`cd frontend && pnpm check` 全綠。[after: 6.5]
  - 實作紀錄：a1aa338（效果文字）、073083b（負值）；改前新測試紅、改後全綠。
