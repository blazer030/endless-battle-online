## 1. 結構整理（行為不變，單獨 commit）

- [x] 1.1 共用元件（設計「書開著時返回鈕停用」「讀取失敗的台詞與重試」的結構部分）：旅館返回鈕改用 `BackButton`；任務板讀取失敗的「再試一次」改用 `title/Seal` 的 `<Seal label="再試一次">`（保留 `missions-board__retry` 定位）；`.inn__back:disabled { opacity: 0.45; cursor: default; }` 收進 `InnScreen.css`，刪掉 `HonourScreen.css`、`MissionsScreen.css` 各自相同的停用規則。行為不變：改前改後 `cd frontend && pnpm vitest run src/ui/inn src/ui/missions src/ui/honour` 都綠，以結構性變更單獨 commit。

## 2. 失敗文字照規格

- [x] 2.1 「Shared failure popup」修缺陷（設計「共用失敗文字 failureText」）：先寫兩條失敗測試——最小重現 `failureText` 單元測試（`null`→「連線失敗」、只有不認得代碼→「連線失敗」、`["UNKNOWN","BAG_FULL","NOT_ENOUGH_MONEY"]`→「背包已滿」）與畫面層級 `BagScreen_FailurePopupShowsOnlyTheFirstKnownReason`（再加一條斷線顯示「連線失敗」）；再新增 `failureText`，背包、`purchaseFailureText`、`forgeFailureText` 改用它、商店斷線傳 `null`，刪掉 `errorMessage`；驗證：`cd frontend && pnpm vitest run src/game src/ui/bag src/ui/shop src/ui/forge` 全綠，`grep -rn "errorMessage(" frontend/src` 無結果。

## 3. 共用等待墨點

- [x] 3.1 [after: 1.1] 旅館「Room detail and booking」（設計「四個內頁的動作改經 useActionFeedback().run」）：先寫失敗測試 `InnScreen_SlowBookingShowsTheWaitingInkDots`（`bookInn` 懸著，0.44 秒沒有、0.45 秒有 `role="status"`「等待中」；回應後墨點收掉才關卡片、瑪莎才說話），再讓 `InnScreen.book` 經 `feedback.run`、放 `ActionWait`、`booking` 由 `phase` 推得；驗證：`pnpm vitest run src/ui/inn` 全綠。
- [x] 3.2 同伴「Companion actions use the shared waiting」（設計「同伴把 run 放在 useKeeperPage」）：先寫失敗測試 `StablePage_SlowFeedingShowsTheWaitingInkDots` 與 `HallPage_QuickHiringShowsNoInkDots`，再讓 `useKeeperPage.perform` 經 `feedback.run`、回傳 `feedback`、`busy` 由 `phase` 推得，`StablePage`、`HallPage` 各放 `ActionWait`；驗證：`pnpm vitest run src/ui/companions` 全綠。
- [x] 3.3 [after: 1.1] 勳章所「Exchanging from the sheet」：先寫失敗測試 `HonourScreen_SlowExchangeShowsTheWaitingInkDots`（墨點出現、印章沒有 `honour-sheet__seal--busy`、莉瑟台詞在墨點收掉後），再讓 `HonourScreen.exchange` 經 `feedback.run`、放 `ActionWait`，失敗重讀清單與成功重讀角色在 `run` 之後；`HonourSheet` 拿掉 `--busy` 與 `aria-busy`，刪 `.honour-sheet__seal--busy` 與 `@keyframes honour-busy`；驗證：`pnpm vitest run src/ui/honour` 全綠。
- [x] 3.4 [after: 1.1] 任務板「Accept, abandon and complete from the sheet」：先寫失敗測試 `MissionsScreen_SlowAcceptShowsTheWaitingInkDots`，再讓 `MissionsScreen.send` 經 `feedback.run`、放 `ActionWait`，完成結果與新角色在 `run` 交回後套用、失敗重讀任務板在之後發；`MissionSheet` 拿掉 `--busy` 與 `aria-busy`，刪 `.missions-sheet__seal--busy` 相關規則；驗證：`pnpm vitest run src/ui/missions` 全綠，`grep -rn "seal--busy\|honour-busy" frontend/src` 無結果。

## 4. 錢不夠重讀角色

- [x] 4.1 [after: 2.1, 3.1, 3.2] 「Money is reloaded after NOT_ENOUGH_MONEY」（設計「錢不夠重讀角色放在 run 之後」）：先寫失敗測試 `ShopScreen_NotEnoughMoneyReloadsTheMoney`、`ForgeSynthesis_NotEnoughMoneyReloadsTheMoney`、`CharacterScreen_LearningWithoutEnoughMoneyReloadsTheMoney`（拒絕後金錢換成重讀值、`onCharacterChange` 收到新角色），再在三處 `run` 交回後重讀角色；旅館與同伴的重讀移到 `run` 之後（既有測試保持綠）；驗證：`pnpm vitest run src/ui/shop src/ui/forge src/ui/character src/ui/inn src/ui/companions` 全綠。

## 5. 讀取失敗與返回鈕

- [x] 5.1 [after: 3.2] 同伴「Companions load failure」與「Deploy place list load failure」（設計「讀取失敗的台詞與重試」）：先寫失敗測試 `StablePage_LoadFailureUsesTheEntranceLine`、`HallPage_PlaceListFailureCanRetry`，再把 `stableLoadFailed` 改成入口那句、新增 `placesLoadFailed`（巴頓「嘖，冒險地的清單一時翻不到……」標失敗）與羊皮紙裡的「再試一次」；驗證：`pnpm vitest run src/ui/companions src/game` 全綠。
- [x] 5.2 [after: 4.1] 商店「Loading the shop screen」與「Back button while the menu book is open」（設計「書開著時返回鈕停用」）：先寫失敗測試 `ShopScreen_ListLoadFailureNamesTheShoppingStreet`（「商店街的資料讀不到。」）與 `ShopInterior_BackDisabledWhileTheMenuIsOpen`，再改文字並在 `book.phase !== "closed"` 時傳 `disabled`；驗證：`pnpm vitest run src/ui/shop` 全綠。
- [x] 5.3 [after: 4.1] 鐵舖「Loading the forge screen」與「Back button while a ledger is open」：先寫失敗測試 `smithLine` 單元（`closed`＋讀取失敗→「嘖，帳簿一時找不到……」）、`ForgeScreen_SmithTellsTheLoadFailure`、`ForgeScreen_BackDisabledWhileALedgerIsOpen`，再給 `smithLine` 加 `loadFailed` 參數、帳簿不是闔著時返回鈕 `disabled`；驗證：`pnpm vitest run src/ui/forge src/game` 全綠。

## 6. 讀屏宣告

- [x] 6.1 [after: 3.3, 3.4, 5.1, 5.2, 5.3] 「Loading and failures are announced」（設計「讀屏宣告」）：先寫失敗測試 `LoadingStatus` 的 `BagScreen_AnnouncesLoading`（讀取中恰有一個 `role="status"`「讀取中」、讀完消失）與 `KeeperSay_FailedLineIsAnAlert`，再新增 `ui/feedback/LoadingStatus.tsx`（＋`.css`），在旅館、同伴入口、獸欄、傭兵所、勳章所、任務板、角色、背包、商店列表、商品頁、鐵舖的讀取中放一個（角色頁拿掉原本的 `aria-label="讀取中"`），`KeeperSay`、勳章所櫃檯泡泡依 `failed` 切成 `role="alert"`，角色頁讀取失敗與旅館失敗台詞加 `role="alert"`；驗證：`cd frontend && pnpm vitest run` 全綠。

## 7. 樣式規則

- [x] 7.1 [after: 6.1] 「Popup button colours」與「Disabled controls look」（設計「彈窗按鈕顏色與停用兩級照設計規則」）：`.popup__button` 改 `--paper` 底、`--ink` 字、`--umber` 細框，`.popup__button--confirm` 拿掉紅底只留版位；停用一級（0.45＋grayscale 0.85）與二級（只有 0.45）照設計列的選擇器改，`.job-detail__change`、`.forge-card__modes` 不再換色；`MergeCard` 的「同類」「異類」包 `<span>`、停用只淡 span、原因小字不淡（`ForgeMerge` 既有測試保持綠）。照「樣式不寫測試」，驗證：`grep -rn "opacity: 0.3[58]\|opacity: 0.4[02]\?;\|grayscale(0.[56])" frontend/src/ui` 在停用規則裡沒有結果，並在 8.1 實機確認。
- [x] 7.2 [after: 7.1] 「CSS 規則與小毛病」：10 條 `:active`（`.inn-sheet__close`、`.companions-door`、`.hall-note`、`.job-switch__button`、`.shop-interior__menu`、`.shop-menu__strap`、`.shop-purchase__close`、`.bag__sort-menu button`、`.bag__grid .bag-cell--expand`、`.bag-detail__close`）改成 `:not(:disabled):active`；`.seal.inn__retry-seal` 靜止加 `rotate(-4deg)`；`.job-list__tier` 兩條 hover 加 `:not(:disabled)`。照「樣式不寫測試」，驗證：`grep -n ":active" frontend/src/ui/{inn,companions,character,shop,bag}/*.css` 每條都帶 `:not(:disabled)`，並在 8.1 實機確認。

## 8. 收尾

- [x] 8.1 [after: 2.1, 3.1, 3.2, 3.3, 3.4, 4.1, 5.1, 5.2, 5.3, 6.1, 7.1, 7.2] 瀏覽器實機確認（逐格看畫面）：DevTools 調慢網路，旅館入住、獸欄餵果實、勳章所兌換、任務板接取出墨點且印章不閃爍；商店菜單、鐵舖帳簿打開時返回鈕半透明不能按；旅館重試印章角度；失敗彈窗、學會技能、轉職、鐵舖單鈕結果的「確定」是淺色；停用的紅鈕灰階、一般鈕只變淡、鐵舖「已是最高級」小字不淡；驗證：截圖。
- [x] 8.2 [after: 8.1] `./scripts/check.sh` exit code 0。
