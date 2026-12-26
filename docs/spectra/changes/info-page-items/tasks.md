## 1. 公開 API

- [ ] 1.1 公開清單的判斷（design.md「哪些道具公開」；規格 public-game-data「Public item data for the information page」）：Application 裡算出「拿得到的」（七個條件反覆套用到不再增加）與公開清單（再加內容配方的材料、勳章兌換的代價），公開大區沿用怪物分頁的集合。一次一個失敗測試（`EndlessBattle.Tests`，用 `TestContent/` 或測試內建立的內容）：`Which_items_are_public`（例子表八列）、`Boxes_and_derived_recipes`。來源用 Domain 現有的算法（`ItemSourceFinder`、`RefineStoneRecipes.Of`），不另寫一份；若要讓 `ItemSourceFinder` 多給怪物與機率而得改它的形狀，先以結構性變更單獨 commit、鐵舖清單的測試前後全綠。
- [ ] 1.2 [after: 1.1] `GET /api/public/info/items` 不用 token 回公開清單，照分類再照內容順序（design.md「回應的形狀」）：基本欄位與 `sellPrice`（`Shop.SellPrice`；商店不收的是 null）、能力欄位（沿用現有回應型別）、`weaponSkill` 的 `rows`（`SkillSummary.RowsOf`）、`sources`（商店、怪物掉落、地點掉落、配方、勳章所、寶箱、`unreleasedDrop`；分母用怪物分頁抽出的 Domain 函式）、`usedIn`。先寫 `Info_items_are_readable_without_a_token`、`Sources_of_an_item`、`An_item_that_only_unreleased_places_drop`、`A_medal_has_no_sell_price`、`What_an_item_is_used_for`、`A_weapon_skill_carries_its_rows`，再實作；endpoint 只轉型別。做完量正式內容下的公開件數、沒有取得方式的件數與回應大小並回報；超過 1 MB 就停下回報。
- [ ] 1.3 [after: 1.2] 產生 OpenAPI 與 `frontend/src/api/schema.ts`（不手改）；資訊頁道具的 client 與 Converter（DTO→VO）用假資料先寫測試再實作。

## 2. 網址與分頁

- [ ] 2.1 `src/game/infoPath.ts` 擴充到道具分頁，照 design.md「網址」（規格 info-page「Item addresses of the information page」的例子表六列）：分類代碼的寫法、預設值不寫進網址。先寫 Vitest（純函式），職業與怪物原有的測試保持通過。
- [ ] 2.2 [after: 1.3, 2.1] 上方列出現第三個分頁「道具」（規格 info-page「Item list of the information page」情境「The tab opens the section」；design.md「讀取與失敗」）：資料第一次需要才請求；需要資料才能判斷的網址修正在資料到了之後用 `replaceState` 做。先寫 Testing Library：`The tab opens the section`、`Item addresses`。

## 3. 道具分頁

- [ ] 3.1 [after: 1.3] `src/game` 的道具資料整理（純 TS，假資料先寫測試）：能力標籤（design.md「能力標籤」；規格例子表「abilities to tags」十一列，能力名稱取遊戲裡道具顯示現有的那一份——先找到現有的名稱來源再重用，找不到共用的就回報、不另取名）、沒有能力時的取得方式那一行（例子表五列）、取得方式的比對、分類件數、搜尋、60 件分段與「再顯示 N 件」的 N、明細的來源分組與標題文字。
- [ ] 3.2 [after: 2.2, 3.1] 道具清單（規格 info-page「Item list of the information page」；design.md「清單」與 Design Source 的數值表）：篩選面板（搜尋、取得方式、分類與件數、搜尋時的件數）、道具列、再顯示、兩種沒有結果的文字、讀取中、讀取失敗＋重試；圖只透過 `contentAssets`（`items`），缺圖用佔位圖。規格每個情境一條 Testing Library 測試，一次一個；樣式不寫測試。
- [ ] 3.3 [after: 3.2] 道具明細視窗（規格 info-page「Item detail window of the information page」；design.md「明細視窗」）：沿用 `InfoWindow`（寬 820、手機標題「道具」）、標題區、能力／裝備條件／附帶技能（沒有內容不出現）、取得方式各組依序、可以做成。規格每個情境一條測試，一次一個。
- [ ] 3.4 [after: 3.3] 明細互連（規格 info-page「Details of the information page link to each other」；design.md「明細之間互連」）：道具列與怪物列換視窗內容並加瀏覽紀錄、‹ 退回、後面的清單與上方列選中的分頁不變、✕ 回到後面清單的網址、地點列到怪物分頁的大區、重新整理後後面是網址所屬分頁的清單；怪物明細的掉落列改成按鈕（道具不在公開清單、資料未到或失敗時不能點）；另一個分頁的資料在需要時才載、只載一次。規格七個情境各一條測試。

## 4. 驗證

- [ ] 4.1 [after: 3.4] 實機對照稿（`.spectra/design-cache/info-page-items/InfoFit.dc.html` 與 `.design-work/shots/info-items.png`、`info-detail.png`）並截圖，1280 與 390（另抽 360、768）：清單、五種取得方式、換分類、搜尋、搜尋不到、再顯示；商店道具、掉落道具、配方道具、沒有取得方式的道具各一件的明細；從配方材料連點三層再用 ‹ 退回；從道具點到怪物、從怪物掉落點回道具；直接開明細網址、重新整理、瀏覽器上一頁；沒有整頁橫向捲動；職業與怪物分頁照常。回報沒驗到的項目、公開件數、沒有取得方式的件數、回應大小、自行對應的色碼。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
